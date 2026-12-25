// The one 3D stage behind every slide: painted background, camera, lights, dragging and labels.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const damp = (a, b, k, dt) => (calm ? b : lerp(b, a, Math.exp(-k * dt)));

const canvas = document.getElementById('stage');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('no-3d'); }

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
export const world = new THREE.Group();      // everything a visitor can turn by dragging
scene.add(world);

// ---------- Background: the poster's blue brush strokes, drawn small and stretched so it stays cheap ----------
const paint = {
  target: new THREE.WebGLRenderTarget(480, 270, { depthBuffer: false }),
  scene: new THREE.Scene(),
  camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  uniforms: { t: { value: 0 }, light: { value: 0.2 }, warm: { value: 0 }, aspect: { value: 1.78 } },
};
paint.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: paint.uniforms,
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    varying vec2 v; uniform float t, light, warm, aspect;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*n(p); p = p*2.03+vec2(7.1,3.3); a *= .5; } return s; }
    vec2 swirl(vec2 p, vec2 c, float r, float k){ vec2 d = p-c; float a = k*exp(-dot(d,d)/(r*r)); float s = sin(a), q = cos(a); return c + mat2(q,-s,s,q)*d; }
    void main(){
      vec2 p = vec2(v.x*aspect, v.y);
      p = swirl(p, vec2(.22, .74), .34, 4.2 + .25*sin(t*.11));
      p = swirl(p, vec2(aspect-.30, .30), .42, -4.6 + .3*sin(t*.09));
      p = swirl(p, vec2(aspect*.55, 1.02), .30, 3.0);
      vec2 w = vec2(fbm(p*1.6 + t*.012), fbm(p*1.6 + 9.2 - t*.010));
      float body = fbm(p*2.1 + w*1.9);
      float brush = fbm(vec2(p.x*2.6 + w.x*4.2, p.y*26. + w.y*17.));      // long thin strokes
      float s = clamp(body*1.15 + (brush-.45)*.55, 0., 1.);
      vec3 night = mix(vec3(.018,.035,.095), vec3(.055,.135,.30), s);
      vec3 blue  = mix(vec3(.045,.125,.285), vec3(.23,.42,.68), s);
      vec3 c = mix(night, blue, light);
      c += warm * vec3(.34,.12,.0) * smoothstep(.75, .0, distance(v, vec2(.7,.42))) * (.5+.5*s);
      c *= 1. - .42*smoothstep(.35, .95, distance(v, vec2(.55,.5)));
      gl_FragColor = vec4(c, 1.);
    }`,
})));
paint.target.texture.colorSpace = THREE.SRGBColorSpace;
scene.background = paint.target.texture;

// ---------- Light ----------
const sky = new THREE.HemisphereLight('#dceaff', '#2b3d63', 1.1);
export const key = new THREE.DirectionalLight('#fff4e2', 2.3);
key.position.set(5, 9, 6);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 26 });
key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
const rim = new THREE.DirectionalLight('#7fb0ff', 1.5); rim.position.set(-6, 5, -7);
scene.add(sky, key, rim);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#020714', opacity: 0.42 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

if (renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();
}

// ---------- Camera: each slide asks for a view, and the camera glides there ----------
const DEFAULT = { x: 0, y: 1.7, z: 0, dist: 15, yaw: 0.45, pitch: 0.24, light: 0.35, warm: 0, spin: 0, side: 0.2, far: 1 };
const goal = { ...DEFAULT };
const now = { ...DEFAULT };
let from = { ...DEFAULT };
let clock = 1;
let duration = 1.4;
let turned = 0;
const TAU = Math.PI * 2;
const drag = { yaw: 0, pitch: 0, on: false, x: 0, y: 0, used: false };

export function view(v = {}, seconds = 1.4) {
  now.yaw += turned; turned = 0;                                        // keep what the slow spin has added
  const to = v.yaw ?? DEFAULT.yaw;
  now.yaw = to + (((now.yaw - to + Math.PI) % TAU + TAU) % TAU) - Math.PI;   // and go the short way round
  from = { ...now };
  // a hand-turned model unwinds the short way
  drag.yaw = ((drag.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  Object.assign(goal, DEFAULT, v);
  clock = calm ? 1 : 0; duration = seconds; drag.used = false;
}

export const state = { paused: false, dirty: true, t: 0, frames: 0 };
const labels = [];
let size = { w: 1, h: 1, tall: false };
export function resize() {
  state.dirty = true; for (const l of labels) l.w = undefined;
  size = { w: innerWidth, h: innerHeight, tall: innerWidth / innerHeight < 0.95 };
  document.body.classList.toggle('tall', size.tall);
  camera.aspect = size.w / size.h;
  camera.updateProjectionMatrix();
  paint.uniforms.aspect.value = camera.aspect;
  if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); renderer.setSize(size.w, size.h, false); }
}
addEventListener('resize', resize);

canvas.addEventListener('pointerdown', (e) => { drag.on = true; drag.x = e.clientX; drag.y = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grab'); });
canvas.addEventListener('pointermove', (e) => {
  if (!drag.on) return;
  drag.yaw -= (e.clientX - drag.x) * 0.007; drag.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.004, -0.45, 0.8);
  drag.x = e.clientX; drag.y = e.clientY; drag.used = true;
});
const release = () => { drag.on = false; canvas.classList.remove('grab'); };
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);

// ---------- Labels: page text pinned to points in the 3D scene ----------
const labelBox = document.getElementById('labels');
const spot = new THREE.Vector3();
export function label(parent, text, at = [0, 0, 0], cls = '') {
  const el = document.createElement('div');
  el.className = `tag ${cls}`; el.innerHTML = `<span>${text}</span>`; labelBox.append(el);
  const anchor = new THREE.Object3D(); anchor.position.set(...at); parent.add(anchor);
  const item = { el, anchor, show: false };
  labels.push(item);
  return item;
}
export function hideLabels() { for (const l of labels) l.show = false; }
const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

// ---------- Frame loop ----------
const ticks = new Set();
export const onTick = (fn) => { ticks.add(fn); return () => ticks.delete(fn); };
let last = performance.now();
let odd = 0;

function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
  if (!renderer || (state.paused && !state.dirty)) return;
  state.dirty = false;
  state.t += dt; state.frames++;
  if (clock < 1) clock = Math.min(1, clock + dt / duration);
  const k = ease(clock);
  for (const p in goal) now[p] = lerp(from[p], goal[p], k);
  if (!drag.on && !drag.used) { drag.yaw = damp(drag.yaw, 0, 5, dt); drag.pitch = damp(drag.pitch, 0, 5, dt); }

  const sway = calm ? 0 : Math.sin(state.t * 0.32) * 0.05;
  if (!calm && !drag.on) turned += now.spin * dt * 0.12;
  const yaw = now.yaw + turned + drag.yaw + sway;
  const pitch = clamp(now.pitch + drag.pitch, -0.05, 1.35);
  const dist = now.dist * (size.tall ? 1.45 * now.far : clamp(1.78 / camera.aspect, 1, 1.35));
  camera.position.set(now.x + Math.sin(yaw) * Math.cos(pitch) * dist, now.y + Math.sin(pitch) * dist, now.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(now.x, now.y, now.z);
  // slide the picture sideways so the model sits beside the text, not under it
  const sx = size.tall ? 0 : -now.side * size.w, sy = size.tall ? size.h * 0.24 : size.h * 0.02;
  camera.setViewOffset(size.w, size.h, sx, sy, size.w, size.h);

  for (const fn of ticks) fn(dt, state.t);

  paint.uniforms.t.value = calm ? 0 : state.t;
  paint.uniforms.light.value = now.light; paint.uniforms.warm.value = now.warm;
  if (odd++ % 2 === 0) { renderer.setRenderTarget(paint.target); renderer.render(paint.scene, paint.camera); renderer.setRenderTarget(null); }
  renderer.render(scene, camera);

  for (const l of labels) {
    let on = l.show && shown(l.anchor);
    if (on) {
      l.anchor.getWorldPosition(spot).project(camera);
      on = spot.z < 1;
      if (on) { const x = (spot.x + 1) / 2 * size.w; l.w ??= l.el.firstChild.offsetWidth; const flip = x + l.w + 20 > size.w; if (flip !== l.flip) { l.flip = flip; l.el.classList.toggle('flip', flip); } l.el.style.transform = `translate(${x.toFixed(1)}px, ${((1 - spot.y) / 2 * size.h).toFixed(1)}px)`; }
    }
    if (l.on !== on) { l.on = on; l.el.classList.toggle('on', on); }
  }
}
export function start() { resize(); requestAnimationFrame(frame); }
export { THREE };
