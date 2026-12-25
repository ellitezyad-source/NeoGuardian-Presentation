// Everything on the 3D stage besides the incubator itself: maps, crowds, other incubators, test equipment, AI layers.
import { THREE, world, onTick, damp, ease, clamp, lerp, calm, label } from './stage.js';
import * as K from './models.js';
const { box, soft, rod, ball, add, V, std, M, drawn, wire } = K;

export const inc = K.incubator();
world.add(inc.root);
onTick((dt, t) => inc.tick(dt, t));

// ---------- Registry: only one extra scene is on the stage at a time ----------
const made = {}, makers = {};
export function prop(name) {
  if (!made[name]) { const p = makers[name](); p.g.visible = false; world.add(p.g); made[name] = { ...p, v: 0, goal: 0, home: p.g.position.clone() }; Object.assign(p, { entry: made[name] }); made[name].api = p; }
  return made[name].api;
}
export function only(...names) {
  for (const n of names) prop(n);
  for (const n in made) made[n].goal = names.includes(n) ? 1 : 0;
}
onTick((dt, t) => {
  for (const n in made) {
    const p = made[n]; if (!p.v && !p.goal) continue;
    p.v = calm ? p.goal : clamp(p.v + Math.sign(p.goal - p.v) * dt / 0.75); if (Math.abs(p.v - p.goal) < 0.02) p.v = p.goal;
    const e = ease(p.v); p.g.visible = p.v > 0.01; p.g.scale.setScalar(0.001 + e); p.g.position.y = p.home.y - (1 - e) * 1.2;
    if (p.g.visible) p.api.tick?.(dt, t);
  }
});
const lit = (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...o });
const glow = (color, k = 1) => std(color, { emissive: color, emissiveIntensity: k });
const dummy = new THREE.Object3D(), tint = new THREE.Color();
const noise = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

// ---------- Egypt ----------
const LAND = [[25, 31.55], [25.9, 31.6], [27.3, 31.3], [28.4, 31.05], [29.1, 30.85], [29.9, 31.2], [30.4, 31.45], [31.1, 31.58], [31.9, 31.5], [32.3, 31.25], [33.1, 31.05], [33.8, 31.1], [34.22, 31.32], [34.9, 29.5], [34.45, 28.3], [34.25, 27.75], [33.6, 28.2], [33.1, 28.9], [32.55, 29.95], [32.7, 29.2], [33, 28.5], [33.6, 27.7], [34, 26.7], [34.5, 25.7], [35.1, 24.6], [35.7, 23.9], [35.6, 23.2], [36.2, 22.6], [36.9, 22], [25, 22]];
const NILE = [[31.4, 22], [32.4, 22.9], [32.9, 24.1], [32.9, 25], [32.6, 25.7], [32.75, 26.15], [31.9, 26.3], [31.2, 27.2], [30.75, 28.1], [31.1, 29.1], [31.25, 30.05]];
const at = ([lon, lat]) => [(lon - 30.9) * 0.62, -(lat - 26.8) * 0.7];
makers.egypt = () => {
  const g = new THREE.Group();
  const s = new THREE.Shape(LAND.map((p) => new THREE.Vector2(at(p)[0], -at(p)[1])));
  const land = add(g, new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), std('#dcb98a', { roughness: 0.95 })); land.rotation.x = -Math.PI / 2;
  const river = (pts, r) => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(at(p)[0], 0.34, at(p)[1]))), 80, r, 8), glow('#2e7fd8', 0.25), 0, 0, 0, false);
  river(NILE, 0.055); river([[31.25, 30.05], [30.8, 30.7], [30.35, 31.45]], 0.04); river([[31.25, 30.05], [31.3, 30.9], [31.8, 31.5]], 0.04);
  const delta = new THREE.Shape([[31.25, 30.05], [30, 31.2], [30.4, 31.45], [31.1, 31.58], [32.1, 31.3]].map((p) => new THREE.Vector2(at(p)[0], -at(p)[1])));
  const green = add(g, new THREE.ShapeGeometry(delta), std('#8fb46a', { roughness: 1 }), 0, 0.335, 0, false); green.rotation.x = -Math.PI / 2;
  // people: small pegs crowded along the Nile and the Delta
  const N = 1100, body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.03, 0.07, 3, 8), std('#ffffff', { roughness: 0.6 }), N), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), std('#ffe3c4'), N);
  const curve = new THREE.CatmullRomCurve3(NILE.map((p) => V(at(p)[0], 0, at(p)[1]))); const spots = [], C = ['#2e5fa8', '#f5c04a', '#f06a60', '#ffffff', '#6e97cc'];
  const [cx, cz] = at([31.25, 30.05]);
  for (let i = 0; i < N; i++) {
    const a = noise(i), b = noise(i + 5000), c = noise(i + 9000); let x, z;
    if (a < 0.36) { const p = curve.getPoint(0.18 + b * 0.8); x = p.x + (c - 0.5) * 0.3; z = p.z + (noise(i + 77) - 0.5) * 0.3; }
    else if (a < 0.62) { const r = Math.sqrt(b) * 0.42; x = cx + Math.cos(c * 6.28) * r; z = cz + Math.sin(c * 6.28) * r; }
    else if (a < 0.95) { const d = Math.sqrt(b), w = (c - 0.5) * 1.25 * d; x = cx + w; z = cz - d * 0.98; }
    else { const e = [[29.9, 31.15], [32.5, 29.98], [34.3, 27.95], [33.8, 27.25], [27.2, 31.2], [34.9, 24.1]][Math.floor(b * 6)]; [x, z] = at(e); x += (c - 0.5) * 0.2; z += (noise(i + 31) - 0.5) * 0.16 + 0.08; }
    spots.push([x, z, noise(i + 123)]); body.setColorAt(i, tint.set(C[i % 5]));
  }
  body.castShadow = true; g.add(body, head);
  // hospitals: tall and bright in the big cities, small and dim far away
  const care = new THREE.Group(); g.add(care); const beds = [];
  for (const [lon, lat, h] of [[31.25, 30.05, 1.7], [29.95, 31.15, 1.25], [31.4, 31.0, 0.8], [31.2, 27.2, 0.55], [32.6, 25.7, 0.42], [32.9, 24.1, 0.34], [33.8, 27.2, 0.26], [27.2, 31.2, 0.2], [28.9, 28.3, 0.15], [25.5, 29.2, 0.13], [30.5, 25.4, 0.15], [34.3, 28.0, 0.22]]) {
    const [x, z] = at([lon, lat]); const m = add(care, new THREE.CylinderGeometry(0.13, 0.13, 1, 20), glow('#ffd98a', h), x, 0, z); beds.push([m, h]);
    const c = new THREE.Group(); box(c, 0.2, 0.07, 0.05, M.red, 0, 0, 0); box(c, 0.07, 0.2, 0.05, M.red, 0, 0, 0); care.add(c); m.userData.cross = c;
  }
  const api = { g, people: 0.35, care: 0, p: 0, c: 0,
    tick(dt, t) {
      api.p = damp(api.p, api.people, 1.6, dt); api.c = damp(api.c, api.care, 2.4, dt);
      for (let i = 0; i < N; i++) { const [x, z, r] = spots[i]; const k = ease(clamp((api.p * 1.12 - i / N) * 14)) * (1 - api.c * 0.55); dummy.position.set(x, 0.36 + (calm ? 0 : Math.abs(Math.sin(t * 1.5 + r * 20)) * 0.012), z); dummy.scale.setScalar(k + 0.0001); dummy.updateMatrix(); body.setMatrixAt(i, dummy.matrix); dummy.position.y += 0.1 * k; dummy.updateMatrix(); head.setMatrixAt(i, dummy.matrix); }
      body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; care.visible = api.c > 0.01;
      for (const [m, h] of beds) { const y = Math.max(0.001, h * api.c); m.scale.y = y; m.position.y = 0.33 + y / 2; m.userData.cross.position.set(m.position.x, 0.33 + y + 0.18, m.position.z); m.userData.cross.scale.setScalar(0.35 + h * 0.7); }
    } };
  return api;
};

// ---------- A crowd to show a rate: N small shapes, some of them lit ----------
function crowd(cols, rows, gap, geo, base, hot, size) {
  const g = new THREE.Group(), N = cols * rows, m = new THREE.InstancedMesh(geo, std('#ffffff', { roughness: 0.55 }), N); m.castShadow = true; g.add(m);
  const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => noise(a + 11) - noise(b + 11)), rank = []; order.forEach((n, i) => { rank[n] = i; });
  const cur = new Float32Array(N), A = new THREE.Color(base), B = new THREE.Color(hot);
  const api = { g, count: 0, tick(dt, t) {
    for (let i = 0; i < N; i++) { const on = rank[i] < api.count ? 1 : 0; cur[i] = damp(cur[i], on, 3 - rank[i] / N, dt); const x = i % cols, z = Math.floor(i / cols), c = cur[i];
      dummy.position.set((x - (cols - 1) / 2) * gap, size + c * size * 3.2 + (calm ? 0 : Math.sin(t * 1.4 + x * 0.35 + z * 0.5) * size * 0.16), (z - (rows - 1) / 2) * gap); dummy.scale.setScalar(size * (1 + c * 0.5)); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, tint.copy(A).lerp(B, c)); }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
  } };
  return api;
}
const swaddle = () => { const s = new THREE.CapsuleGeometry(0.55, 0.75, 4, 12); s.rotateX(Math.PI / 2); s.scale(1, 0.75, 1); return s; };
const drop = () => new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1 - i / 24); return new THREE.Vector2(Math.max(0, 1.15 * Math.sin(a) * Math.sin(a / 2) ** 1.6), 1.25 * Math.cos(a) + 0.25); }), 24);
makers.babies = () => crowd(40, 25, 0.24, swaddle(), '#dcebfb', '#f0382c', 0.13);
makers.blood = () => crowd(10, 10, 0.78, drop(), '#c3182b', '#f8cfc4', 0.25);

// ---------- Prior solutions (simplified shapes, not exact copies) ----------
const glass = () => { const m = M.pvc.clone(); m.opacity = 0.26; return m; };
function screenTex(w, h, fn) { const t = drawn(w, h, fn); return t; }
makers.omni = () => {
  const g = new THREE.Group(), W = std('#eef3f9', { roughness: 0.35 }), B = std('#7fa6d8', { roughness: 0.4 }), G = std('#8e9bb0', { metalness: 0.5, roughness: 0.35 });
  for (const x of [-1, 1]) { soft(g, 0.22, 0.2, 2.7, 0.08, G, x * 1.1, 0.28, 0); for (const z of [-1, 1]) { const w = rod(g, 0.16, 0.16, 0.12, M.dark, x * 1.1, 0.16, z * 1.15); w.rotation.z = Math.PI / 2; } }
  soft(g, 2.1, 0.2, 0.5, 0.06, G, 0, 0.36, 0); soft(g, 0.8, 1.5, 0.7, 0.12, W, 0, 1.15, 0); for (const y of [1.0, 1.4]) soft(g, 1.5, 0.34, 1.3, 0.06, B, 0, y, 0.1);
  soft(g, 3.5, 0.34, 2.3, 0.14, W, 0, 2.0, 0); soft(g, 3.0, 0.16, 1.9, 0.07, std('#cfe2f7'), 0, 2.24, 0); const b = K.bunny(); b.scale.setScalar(0.8); b.position.set(0, 2.3, 0); g.add(b);
  const gl = glass(); for (const z of [-1, 1]) { const p = add(g, new THREE.BoxGeometry(3.2, 1.0, 0.04), gl, 0, 2.7, z * 1.05, false); p.renderOrder = 3; for (const x of [-0.75, 0.75]) add(g, new THREE.TorusGeometry(0.3, 0.035, 10, 30), B, x, 2.68, z * 1.08, false); } for (const x of [-1, 1]) add(g, new THREE.BoxGeometry(0.04, 1.0, 2.1), gl, x * 1.6, 2.7, 0, false);
  for (const x of [-1, 1]) soft(g, 0.24, 4.0, 0.34, 0.09, W, x * 1.95, 3.1, -0.75);
  const hood = new THREE.Group(); g.add(hood); soft(hood, 4.1, 0.3, 2.0, 0.13, W, 0, 0, 0); add(hood, new THREE.BoxGeometry(3.2, 0.06, 2.05), gl, 0, -0.2, 0, false); const lamp = std('#ff9a5a', { emissive: '#ff6a20', emissiveIntensity: 0 }); soft(hood, 2.2, 0.08, 0.5, 0.03, lamp, 0, -0.18, 0);
  const tex = screenTex(320, 220, (c, w, h) => { c.fillStyle = '#0c1c38'; c.fillRect(0, 0, w, h); c.font = '700 26px sans-serif'; c.fillStyle = '#8fc2ff'; c.fillText('Baby', 20, 42); c.fillText('Air', 20, 112); c.fillText('Humidity', 20, 182); c.fillStyle = '#fff'; c.font = '700 48px sans-serif'; c.textAlign = 'right'; c.fillText('36.8 °C', 300, 50); c.fillText('34.0 °C', 300, 120); c.fillText('60 %', 300, 190); });
  const arm = new THREE.Group(); arm.position.set(2.35, 3.6, 0.1); arm.rotation.y = -0.35; g.add(arm); soft(arm, 1.0, 0.72, 0.1, 0.05, M.dark, 0, 0, 0); add(arm, new THREE.PlaneGeometry(0.9, 0.62), lit('#ffffff', { map: tex }), 0, 0, 0.055, false);
  const l = [label(g, 'Canopy lifts: incubator or open warmer', [0, 5.6, 0]), label(g, 'Touch screen', [2.5, 4.1, 0.1]), label(g, 'Built-in scale', [-1.7, 2.05, 1.2])];
  const api = { g, lift: 0, k: 0, labels: l, tick(dt, t) { api.k = damp(api.k, api.lift, 2.2, dt); hood.position.y = 3.4 + api.k * 1.75; lamp.emissiveIntensity = api.k * 1.6; } }; return api;
};
makers.iot = () => {
  const g = new THREE.Group(), W = std('#eef3f9', { roughness: 0.35 }), gl = glass();
  const bed = new THREE.Group(); bed.position.x = -2.3; g.add(bed); soft(bed, 0.7, 1.3, 0.7, 0.1, W, 0, 0.75, 0); soft(bed, 2.2, 0.16, 1.4, 0.06, std('#8e9bb0'), 0, 0.1, 0); soft(bed, 2.9, 0.36, 1.9, 0.12, std('#a9c4e2'), 0, 1.5, 0); soft(bed, 2.6, 0.12, 1.6, 0.05, W, 0, 1.72, 0); const b = K.bunny(); b.scale.setScalar(0.72); b.position.set(0, 1.76, 0); bed.add(b); add(bed, new THREE.BoxGeometry(2.7, 1.15, 1.7), gl, 0, 2.3, 0, false).renderOrder = 3;
  const box1 = soft(bed, 0.6, 0.38, 0.4, 0.06, M.navy, -0.8, 3.08, 0); const led = ball(bed, 0.045, lit('#63e08a'), -0.62, 3.29, 0.1); rod(bed, 0.018, 0.018, 0.4, M.dark, -1.0, 3.42, 0);
  const cloud = new THREE.Group(); cloud.position.set(0.55, 4.5, 0); g.add(cloud); const cm = std('#ffffff', { roughness: 0.9 }); for (const [x, y, r] of [[-0.55, 0, 0.4], [0, 0.2, 0.55], [0.55, 0.02, 0.42], [0.1, -0.12, 0.45]]) ball(cloud, r, cm, x, y, 0);
  const lap = laptop(); lap.g.position.set(3.0, 0.02, 0.3); lap.g.scale.setScalar(1.05); lap.g.rotation.y = -0.3; g.add(lap.g); soft(g, 3.4, 0.14, 2.3, 0.05, M.pine, 3.0, -0.06, 0.3);
  const p1 = new THREE.CatmullRomCurve3([V(-3.1, 3.4, 0), V(-1.6, 4.8, 0), V(0.4, 4.5, 0)]), p2 = new THREE.CatmullRomCurve3([V(0.6, 4.5, 0), V(2.0, 4.1, 0), V(3.0, 1.9, 0)]); const dots = Array.from({ length: 9 }, (_, i) => { const m = ball(g, 0.075, lit(['#f5c04a', '#8fc2ff', '#f06a60'][i % 3]), 0, 0, 0); m.castShadow = false; return m; });
  let last = -1; const l = [label(g, 'Sensors: temperature, humidity, sound', [-3.1, 3.7, 0]), label(g, 'Hospital Wi-Fi and server', [0.6, 5.4, 0]), label(g, 'Web page', [2.6, 2.5, 0])];
  return { g, labels: l, tick(dt, t) { dots.forEach((m, i) => { const u = (t * 0.22 + i / 9) % 1; (u < 0.5 ? p1 : p2).getPoint(u < 0.5 ? u * 2 : u * 2 - 1, m.position); }); led.visible = calm || Math.sin(t * 5) > -0.3; cloud.position.y = 4.5 + (calm ? 0 : Math.sin(t) * 0.06);
    const k = Math.floor(t * 2); if (k !== last) { last = k; lap.draw((c, w, h) => { page(c, w, h, 'Incubator monitor'); [['#d2493a', 0], ['#2e5fa8', 1], ['#c98a00', 2]].forEach(([col, n]) => { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 50; i++) { const y = 130 + n * 80 + Math.sin((i + k) * 0.35 + n) * 12 + noise(i + k + n * 90) * 12; i ? c.lineTo(30 + i * 9.2, y) : c.moveTo(30, y); } c.stroke(); }); }); } } };
};
function page(c, w, h, title) { c.fillStyle = '#e6eff9'; c.fillRect(0, 0, w, h); c.fillStyle = '#0e2f5e'; c.fillRect(0, 0, w, 58); c.fillStyle = '#fff'; c.font = '700 28px Fredoka, sans-serif'; c.textAlign = 'left'; c.fillText(title, 20, 39); }

// ---------- Test equipment ----------
export function laptop() {
  const g = new THREE.Group(); const S = std('#aeb8c6', { metalness: 0.55, roughness: 0.35 });
  soft(g, 2.6, 0.1, 1.7, 0.05, S, 0, 0.06, 0.55); add(g, new THREE.PlaneGeometry(2.3, 0.8), std('#262c3a'), 0, 0.113, 0.35, false).rotation.x = -Math.PI / 2; add(g, new THREE.PlaneGeometry(0.8, 0.45), std('#929db0'), 0, 0.113, 1.06, false).rotation.x = -Math.PI / 2;
  const lid = new THREE.Group(); lid.position.set(0, 0.1, -0.28); lid.rotation.x = -0.22; g.add(lid); soft(lid, 2.6, 1.7, 0.07, 0.04, S, 0, 0.86, -0.04);
  const tex = drawn(512, 330, (c, w, h) => page(c, w, h, 'NeoGuardian')); add(lid, new THREE.PlaneGeometry(2.46, 1.56), lit('#ffffff', { map: tex }), 0, 0.87, 0.004, false);
  return { g, draw: (fn) => tex.redraw(fn) };
}
export function speaker() {
  const g = new THREE.Group(); soft(g, 0.7, 1.05, 0.6, 0.08, M.dark, 0, 0.53, 0); for (const [y, r] of [[0.36, 0.23], [0.78, 0.12]]) { const c = add(g, new THREE.CylinderGeometry(r, r * 0.55, 0.06, 28), std('#59657d', { roughness: 0.4 }), 0, y, 0.29); c.rotation.x = Math.PI / 2; add(g, new THREE.TorusGeometry(r, 0.022, 10, 30), M.yellow, 0, y, 0.31, false); }
  return g;
}
export function rings(color = '#f5c04a', n = 5) {
  const g = new THREE.Group(); const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 60, Math.PI * 0.62), lit(color, { transparent: true, depthWrite: false })); m.geometry.rotateZ(-Math.PI * 0.31); g.add(m); return m; });
  return { g, set(t, reach, on = 1) { list.forEach((m, i) => { const u = (t + i / n) % 1; m.scale.setScalar(0.25 + u * reach); m.material.opacity = (1 - u) * 0.85 * on; m.visible = on > 0.02; }); } };
}
function tablet() { const g = new THREE.Group(); soft(g, 1.5, 1.05, 0.08, 0.05, M.dark, 0, 0, 0); const tex = drawn(480, 330, (c, w, h) => page(c, w, h, 'Nurse')); add(g, new THREE.PlaneGeometry(1.36, 0.93), lit('#ffffff', { map: tex }), 0, 0, 0.046, false); return { g, draw: (fn) => tex.redraw(fn) }; }

// Sorting trays: each ball is one recording. Its colour is the truth, its tray is the AI's answer.
function sorter(list) {
  const N = list.length, m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.115, 18, 14), std('#ffffff', { roughness: 0.35 }), N); m.castShadow = true; m.frustumCulled = false;
  const slots = [0, 0], seat = list.map(([truth, said]) => slots[said]++), red = new THREE.Color('#e0432f'), blue = new THREE.Color('#3f7ad6');
  list.forEach(([truth], i) => m.setColorAt(i, truth ? red : blue));
  const start = (i) => V(-4.6 + (i % 7) * 0.26, 0.13 + (Math.floor(i / 49)) * 0.24, 1.7 - Math.floor((i % 49) / 7) * 0.26), mid = V(0, 1.35, -0.6), end = (i) => { const s = list[i][1], k = seat[i]; return V((s ? 1.15 : 3.35) + (k % 7) * 0.255, 0.2 + Math.floor(k / 49) * 0.23, 1.75 - Math.floor((k % 49) / 7) * 0.255); };
  const S = list.map((_, i) => start(i)), Z = list.map((_, i) => end(i));
  return { m, set(p) { for (let i = 0; i < N; i++) { const u = clamp((p * (N + 9) - i) / 9); const a = ease(clamp(u * 2)), b = ease(clamp(u * 2 - 1)); const P = dummy.position; if (u < 0.5) P.lerpVectors(S[i], mid, a).setY(lerp(S[i].y, mid.y, a) + Math.sin(a * Math.PI) * 0.9); else P.lerpVectors(mid, Z[i], b).setY(lerp(mid.y, Z[i].y, b) + Math.sin(b * Math.PI) * 0.9); dummy.scale.setScalar(u > 0 && u < 1 ? 1 - Math.sin(u * Math.PI) * 0.45 : 1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
export function shuffled(groups, seed = 3) { const l = groups.flatMap(([n, ...v]) => Array.from({ length: n }, () => v)); return l.map((v, i) => [noise(i * 1.7 + seed), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); }
export const AI_CLIPS = shuffled([[41, 1, 1], [3, 1, 0], [18, 0, 1], [60, 0, 0]]);
export const SYS_CLIPS = shuffled([[47, 1, 1], [3, 1, 0], [12, 0, 1], [38, 0, 0]], 9);
makers.sort = () => {
  const g = new THREE.Group(); const lap = laptop(); lap.g.position.set(0, 0, -1.3); lap.g.scale.setScalar(1.1); g.add(lap.g);
  const s = sorter(AI_CLIPS); g.add(s.m); for (const [x, c] of [[1.92, '#e0432f'], [4.12, '#3f7ad6']]) { soft(g, 1.95, 0.08, 1.95, 0.03, std('#e6eff9'), x, 0.04, 1.0); box(g, 1.95, 0.14, 0.05, std(c), x, 0.1, 1.98); } soft(g, 1.95, 0.02, 1.95, 0.01, M.navy, -3.82, 0.01, 0.92);
  const l = [label(g, '122 new recordings', [-3.82, 0.95, 1]), label(g, 'AI says <b>urgent</b>', [1.92, 1.0, 1]), label(g, 'AI says <b>not urgent</b>', [4.12, 1.0, 1])];
  let k = -1; return { g, labels: l, set(p) { s.set(p); const n = Math.round(clamp(p * 131 / 122 - 0.03) * 122); if (n !== k) { k = n; lap.draw((c, w, h) => { page(c, w, h, 'NeoGuardian AI test'); c.fillStyle = '#0a1430'; c.font = '700 96px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText(n, w / 2, 185); c.font = '700 26px sans-serif'; c.fillText('of 122 checked', w / 2, 225); c.fillStyle = '#c8daee'; c.fillRect(56, 262, 400, 20); c.fillStyle = '#2e5fa8'; c.fillRect(56, 262, 400 * n / 122, 20); }); } } };
};
// The real set-up of the last tests: speaker, cabin, laptop
makers.bench = () => {
  const g = new THREE.Group(), sp = speaker(); sp.scale.setScalar(1.3); g.add(sp); const r = rings(); g.add(r.g); r.g.scale.setScalar(0.9);
  const lap = laptop(); lap.g.position.set(5.2, 0, 1.4); lap.g.rotation.y = -0.5; g.add(lap.g);
  const pack = soft(g, 0.42, 0.3, 0.1, 0.04, glow('#f5c04a', 0.5), 0, 0, 0), curve = new THREE.CatmullRomCurve3([V(0.5, 1.2, -0.7), V(1.8, 3.6, 0.2), V(3.6, 3.7, 1), V(5.1, 1.2, 1.2)]);
  sp.position.set(-0.2, 0, 4.9); sp.rotation.y = Math.PI; r.g.position.set(-0.2, 0.9, 4.4); r.g.rotation.y = Math.PI / 2;
  const tape = add(g, new THREE.PlaneGeometry(0.34, 3.0), lit('#ffffff', { map: ruler(3) }), 0.75, 0.02, 3.0, false); tape.rotation.x = -Math.PI / 2;
  const l = [label(g, 'Speaker, 30 cm away', [-0.2, 1.75, 4.9]), label(g, 'Laptop runs the AI', [5.2, 2.2, 1.0])];
  let shown = ''; return { g, labels: l, pack(u) { pack.visible = u > 0 && u < 1; if (pack.visible) curve.getPoint(u, pack.position); }, sound(t, on) { r.set(t, 2.6, on); }, screen(key, fn) { if (key !== shown) { shown = key; lap.draw(fn); } }, page };
};
function ruler(units) { return drawn(64, 100 * units, (c, w, h) => { c.fillStyle = '#f5c04a'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a1430'; for (let i = 0; i <= units * 10; i++) { const y = h - i * 10; c.fillRect(0, y - 1, i % 10 ? 18 : 40, i % 10 ? 1.5 : 3); if (i % 10 === 0 && i) { c.save(); c.translate(52, y + 14); c.rotate(-Math.PI / 2); c.font = '700 17px sans-serif'; c.fillText(i, 0, 0); c.restore(); } } }); }
makers.range = () => {
  const g = new THREE.Group(); const t1 = add(g, new THREE.PlaneGeometry(0.8, 13), lit('#ffffff', { map: ruler(13) }), 0, 0.02, 0.9, false); t1.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
  const m = K.mic(); m.scale.setScalar(2.4); m.rotation.z = -Math.PI / 2 + 0.25; m.position.set(-6.7, 0.75, 0); g.add(m); box(g, 0.5, 0.18, 0.9, M.white, -6.8, 0.09, 0); rod(g, 0.03, 0.03, 0.55, M.steel, -6.85, 0.35, 0);
  const sp = speaker(); sp.rotation.y = -Math.PI / 2; g.add(sp); const r = rings('#f5c04a', 6); g.add(r.g); r.g.rotation.y = Math.PI; const l = [label(g, 'Microphone', [-6.7, 1.7, 0]), label(sp, 'Crying sound', [0, 1.35, 0])];
  return { g, labels: l, set(cm, t, on = 1) { const x = -6.5 + cm / 10; sp.position.x = x + 0.35; r.g.position.set(x, 0.6, 0); r.set(t, cm / 10 + 0.2, on); } };
};

// ---------- The AI model as three floors of glass ----------
makers.layers = () => {
  const g = new THREE.Group(), C = ['#4aa3ff', '#f5c04a', '#f06a60']; const names = ['Layer 1', 'Layer 2', 'Layer 3'], asks = ['Is it a baby crying?', 'How urgent is it?', 'What should we check?'];
  const S = C.map((c, i) => { const f = new THREE.Group(); g.add(f); const m = new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: 0.34, roughness: 0.15, clearcoat: 1, emissive: c, emissiveIntensity: 0.2, depthWrite: false, side: THREE.DoubleSide }); const s = soft(f, 4.4, 0.32, 3.0, 0.12, m, 0, 0, 0); s.castShadow = false;
    const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 12, 10), lit('#ffffff'), 35); for (let k = 0; k < 35; k++) { dummy.position.set((k % 7 - 3) * 0.58, 0.2, (Math.floor(k / 7) - 2) * 0.54); dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); nodes.setMatrixAt(k, dummy.matrix); nodes.setColorAt(k, tint.set('#ffffff')); } f.add(nodes); return { f, m, nodes, c: new THREE.Color(c), l: label(f, `<b>${names[i]}</b> ${asks[i]}`, [2.3, 0.1, 1.4], 'big') }; });
  const bits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), lit('#ffffff'), 60); bits.frustumCulled = false; g.add(bits); const dim = new THREE.Color('#33496f');
  const api = { g, focus: -1, k: [1, 1, 1], labels: S.map((s) => s.l), tick(dt, t) {
    S.forEach((s, i) => { const on = api.focus < 0 || api.focus === i ? 1 : 0; api.k[i] = damp(api.k[i], on, 3, dt); const k = api.k[i]; const solo = api.focus === i; s.f.position.y = damp(s.f.position.y || 4 - i * 1.7, 4.0 - i * 1.7, 4, dt); s.f.position.x = damp(s.f.position.x, solo ? 0.5 : 0, 3, dt); s.m.opacity = 0.1 + k * 0.3; s.m.emissiveIntensity = 0.05 + k * 0.4;
      for (let n = 0; n < 35; n++) { const p = calm ? 0.6 : Math.max(0, Math.sin(t * 2.2 - (n % 7) * 0.5 + Math.floor(n / 7) * 0.7 + i * 1.6)); s.nodes.setColorAt(n, tint.copy(dim).lerp(s.c, p * k)); } s.nodes.instanceColor.needsUpdate = true; });
    for (let i = 0; i < 60; i++) { const u = (noise(i) + (calm ? 0 : t * 0.13)) % 1; dummy.position.set((noise(i + 50) - 0.5) * 3.4 * (1 - u * 0.55), 5.6 - u * 5.7, (noise(i + 90) - 0.5) * 2.2 * (1 - u * 0.55)); dummy.scale.setScalar(Math.sin(u * Math.PI) ** 0.5); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); } bits.instanceMatrix.needsUpdate = true;
  } }; return api;
};
export function heat(c, w, h, cols, rows, kind = 0, shift = 0) {      // a made-up sound picture for the explanation slides
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) { const burst = 0.35 + 0.65 * Math.max(0, Math.sin((x + shift) * [0.55, 0.32, 0.9][kind] + kind)); const f = rows - y, band = Math.max(0, Math.cos(f * [0.9, 0.62, 1.25][kind] + Math.sin((x + shift) * 0.35) * 1.2)) ** 2; const v = clamp(band * burst * (1.15 - f / rows * 0.75) + noise(x * 41 + y * 7 + kind * 999) * 0.16); const k = v < 0.5 ? v * 2 : 1, j = v < 0.5 ? 0 : v * 2 - 1; c.fillStyle = `rgb(${lerp(lerp(12, 46, k), 245, j) | 0},${lerp(lerp(28, 95, k), 192, j) | 0},${lerp(lerp(66, 178, k), 90, j) | 0})`; c.fillRect(x * w / cols, y * h / rows, w / cols + 0.6, h / rows + 0.6); }
}
// A drawn cry: bursts with a rising and falling pitch (kind 0), or its smoother MFCC shape (kind 1)
export function cryPicture(c, w, h, cols, rows, kind) {
  for (let x = 0; x < cols; x++) { const u = x / cols * 4.3 + 0.12, n = Math.floor(u), p = u - n, on = p < 0.74 ? Math.sin(p / 0.74 * Math.PI) ** 0.55 * (0.75 + noise(n + 3) * 0.25) : 0.03, f0 = 4.6 + Math.sin(p / 0.74 * Math.PI) * (2.4 + noise(n) * 1.6);
    for (let y = 0; y < rows; y++) { const r = rows - 1 - y; let v; if (kind) { const s = Math.sin(r * 1.7 + n * 0.8 + Math.sin(u * 5 + r * 0.6) * 1.1) * 0.5 + 0.5; v = r < 2 ? on : s * on * (1.05 - r / rows * 0.75) + 0.12; } else { const k = Math.max(1, Math.round(r / f0)), d = Math.abs(r - k * f0); v = on * Math.max(0, 1 - d / 1.25) * (1.15 - r / rows * 0.95) * (0.8 + 0.35 * Math.cos(k * 1.3)); } paintCell(c, x * w / cols, y * h / rows, w / cols + 0.6, h / rows + 0.6, clamp(v + noise(x * 41 + y * 7) * 0.09)); } }
}
function paintCell(c, x, y, w, h, v) { const k = v < 0.5 ? v * 2 : 1, j = v < 0.5 ? 0 : v * 2 - 1; c.fillStyle = `rgb(${lerp(lerp(12, 46, k), 245, j) | 0},${lerp(lerp(28, 95, k), 192, j) | 0},${lerp(lerp(66, 178, k), 90, j) | 0})`; c.fillRect(x, y, w, h); }
makers.cnn = () => {
  const g = new THREE.Group(); g.position.y = 2.1; const plate = (tex, w, h, x, y, z) => { const m = add(g, new THREE.BoxGeometry(0.06, h, w), [0, 1, 2, 3, 4, 5].map((i) => (i < 2 ? lit('#ffffff', { map: tex }) : M.navy)), x, y, z); return m; };
  const T = [0, 1, 2].map((k) => drawn(200, 200, (c, w, h) => heat(c, w, h, 26, 20, k))); const input = plate(T[0], 2.6, 2.6, -4.2, 0, 0);
  const maps = (n, size, x, step) => Array.from({ length: n }, (_, i) => plate(drawn(90, 90, (c, w, h) => heat(c, w, h, Math.max(5, size * 7 | 0), Math.max(5, size * 7 | 0), (i + 1) % 3, i * 4)), size, size, x + i * step, 0, (i - (n - 1) / 2) * 0.14));
  const a = maps(5, 1.9, -2.2, 0.24), b = maps(7, 1.15, 0.1, 0.18); const nodes = Array.from({ length: 9 }, (_, i) => ball(g, 0.12, lit('#8fc2ff'), 2.5, (i - 4) * 0.36, 0)); const out = [['#e0432f', 0.55], ['#3f7ad6', -0.55]].map(([c, y]) => ball(g, 0.27, std(c, { emissive: c, emissiveIntensity: 0.4 }), 4.1, y, 0));
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(nodes.flatMap((n) => out.flatMap((o) => [n.position, o.position]))), new THREE.LineBasicMaterial({ color: '#8fc2ff', transparent: true, opacity: 0.4 })); g.add(lines);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.62), lit('#f5c04a', { wireframe: true })); g.add(win); const beam = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.7, 4, 1, true), lit('#f5c04a', { transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); beam.rotation.z = -Math.PI / 2; g.add(beam);
  const l = [label(g, 'Sound picture', [-4.2, 1.7, 0]), label(g, 'Filters find patterns', [-1.7, 1.45, 0]), label(g, 'Smaller, cleaner maps', [0.7, 1.05, 0]), label(g, 'Joined together', [2.5, 1.95, 0]), label(g, 'Urgent', [4.1, 1.05, 0]), label(g, 'Not urgent', [4.1, -1.0, 0])];
  const api = { g, labels: l, kind: 0, tick(dt, t) { const u = calm ? 0.4 : (t * 0.22) % 1, row = Math.floor(u * 4), c = u * 4 - row; win.position.set(-4.16, 0.95 - row * 0.63, 0.95 - c * 1.9); beam.position.set(-3.25, win.position.y * 0.6, win.position.z * 0.6); beam.rotation.set(0, 0, -Math.PI / 2);
    nodes.forEach((n, i) => n.scale.setScalar(0.75 + (calm ? 0.3 : 0.5 * Math.max(0, Math.sin(t * 3 + i * 1.3))))); out[0].scale.setScalar(damp(out[0].scale.x, api.kind === 2 ? 0.7 : 1.35, 4, dt)); out[1].scale.setScalar(damp(out[1].scale.x, api.kind === 2 ? 1.35 : 0.7, 4, dt)); }, pick(k) { api.kind = k; T[0].redraw((c, w, h) => heat(c, w, h, 26, 20, k)); } }; return api;
};

// ---------- One component at a time, on a small stand, each with something to try ----------
const show = (name, make, scale, y, fx, rot = [0, 0, 0]) => { makers['item-' + name] = () => { const g = new THREE.Group(); rod(g, 1.75, 1.9, 0.22, M.navy, 0, 0.11, 0, 64); add(g, new THREE.TorusGeometry(1.75, 0.035, 10, 80), glow('#f5c04a', 0.4), 0, 0.22, 0, false).rotation.x = Math.PI / 2; const o = make(); o.scale.setScalar(scale); o.position.y = y; o.rotation.set(...rot); g.add(o); const x = new THREE.Group(); g.add(x); const f = fx(o, x) || {}; const api = { g, k: 0.5, tick(dt, t) { f.tick?.(api.k, t, dt); } }; return api; }; };
show('pico', K.pico, 2.7, 1.5, (o, x) => { const r = rings('#8fc2ff', 5); x.add(r.g); r.g.position.set(1.4, 1.7, 0); return { tick: (k, t) => { o.userData.led.scale.setScalar(k > 0.05 ? 1 + 2.4 * Math.abs(Math.sin(t * 5)) : 0.6); r.set(t * 0.5, 0.4 + k * 2.6, k > 0.05 ? 1 : 0); } }; }, [0.5, 0, 0]);
show('mic', K.mic, 3.6, 1.6, (o, x) => { const r = rings('#f5c04a', 6); x.add(r.g); r.g.rotation.y = Math.PI; r.g.position.set(2.9, 1.7, 0); return { tick: (k, t) => { r.set(t * 0.8, 0.6 + k * 2, k); o.position.y = 1.6 + Math.sin(t * 60) * 0.012 * k; } }; }, [0.9, 0, -0.35]);
show('w1209', K.thermostat, 2.3, 1.55, (o) => ({ tick: (k) => { const T = 35 + k * 5; o.userData.display.show(T.toFixed(1)); const on = T < 36.9 ? true : T >= 37.9 ? false : o.userData.on ?? true; o.userData.on = on; o.userData.led.scale.setScalar(on ? 2.2 : 0.4); } }));
show('ptc', K.heater, 1.75, 1.35, (o, x) => { const l = new THREE.PointLight('#ff7a2a', 0, 8); l.position.set(0, 1.5, 1); x.add(l); const S = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), lit('#ffb066', { transparent: true, depthWrite: false })); x.add(m); return m; }); return { tick: (k, t) => { o.userData.fins.emissiveIntensity = k * 0.6; l.intensity = k * 2.5; S.forEach((m, i) => { const u = (noise(i) + t * 0.22) % 1; m.position.set((noise(i + 30) - 0.5) * 1.3, 0.6 + u * 3.1, (noise(i + 60) - 0.5) * 0.9); m.material.opacity = Math.sin(u * Math.PI) * k; }); } }; });
show('power', K.adapter, 1.9, 0.3, (o, x) => { const S = Array.from({ length: 7 }, () => { const m = ball(x, 0.08, lit('#f5c04a'), 0, 0, 0); m.castShadow = false; return m; }); const c = new THREE.CatmullRomCurve3([[0, 0.2, 0.45], [0.1, 0.12, 0.8], [0.6, 0.08, 1.0], [0.9, 0.08, 0.6]].map((a) => V(a[0] * 1.9, a[1] * 1.9 + 0.36, a[2] * 1.9))); return { tick: (k, t) => S.forEach((m, i) => { c.getPoint((i / 7 + t * 0.35) % 1, m.position); m.visible = k > 0.05; m.scale.setScalar(0.5 + k * 0.8); }) }; });
show('board', () => K.breadboard(false), 2.0, 0.9, (o, x) => { const R = [0.42, 0.34].flatMap((z) => [z, -z]).map((z, i) => { const m = box(x, 3.1, 0.03, 0.05, lit(i < 2 ? '#e0432f' : '#3f7ad6', { transparent: true }), 0, 1.15, z * 1.25); m.castShadow = false; return m; }); const C = Array.from({ length: 14 }, (_, i) => { const m = box(x, 0.04, 0.03, 0.34, lit('#f5c04a', { transparent: true }), -1.4 + i * 0.215, 1.15, i % 2 ? 0.2 : -0.2); m.castShadow = false; return m; }); return { tick: (k) => { x.rotation.copy(o.rotation); [...R, ...C].forEach((m) => { m.material.opacity = k; m.visible = k > 0.03; m.position.y = 1.12 + k * 0.45; }); } }; });
show('jumpers', () => { const g = new THREE.Group(); ['red', 'black', 'yellow', 'orange', 'white', 'blue', 'green', 'maroon'].forEach((c, i) => { const z = (i - 3.5) * 0.16, w = new THREE.Group(); wire(w, [[-0.9, 0, z], [-0.6, 0.75 + noise(i) * 0.25, z], [0.6, 0.75 + noise(i + 4) * 0.25, z], [0.9, 0, z]], c, 0.035); for (const s of [-1, 1]) { box(w, 0.09, 0.2, 0.09, M.dark, s * 0.9, -0.05, z); rod(w, 0.014, 0.014, 0.2, M.gold, s * 0.9, -0.22, z); } g.add(w); }); return g; }, 1.35, 0.95, (o) => ({ tick: (k, t, dt) => o.children.forEach((w, i) => { w.position.y = damp(w.position.y, (1 - ease(clamp(k * 1.6 - i / 8 * 0.6))) * 1.3, 6, dt); }) }));
show('blanket', K.quilt, 0.98, 0.25, (o, x) => { const h = ball(x, 0.42, M.mint, 0, 2, 0); return { tick: (k) => { h.position.y = 2.15 - k * 0.98; o.scale.y = 0.98 * (1.9 - k * 0.85); } }; });
show('wood', K.planks, 1.2, 0.24, (o) => ({ tick: (k, t, dt) => { o.children.forEach((c, i) => { if (i < 3) c.position.y = [0.07, 0.07, 0.24][i] + k * [0, 0.45, 0.95][i]; else c.position.y = 0.14 + k * 0.35; }); } }));
show('pvc', K.pvcRoll, 1.15, 0.35, (o, x) => { const b = K.bunny(); b.scale.setScalar(0.7); b.position.set(0, 0.24, 1.0); x.add(b); return { tick: (k) => { const s = o.children[o.children.length - 1]; s.scale.z = 0.25 + k * 0.9; s.position.z = 1.1 * s.scale.z; o.position.z = -1; } }; });

// ---------- Next version: parts that clip onto the same incubator ----------
makers.future = () => {
  const g = new THREE.Group(); const part = (x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); g.add(p); return { p, v: 0, home: V(x, y, z) }; }; const W = std('#f2f6fb', { roughness: 0.3 });
  const light = part(0.4, 3.55, -0.1); soft(light.p, 2.5, 0.12, 1.3, 0.05, W, 0, 0.08, 0); for (let i = 0; i < 4; i++) { const t = rod(light.p, 0.05, 0.05, 2.2, lit('#58a6ff'), 0, 0, -0.45 + i * 0.3); t.rotation.z = Math.PI / 2; t.castShadow = false; } const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 2.5, 4, 1, true), lit('#3f8fff', { transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide })); cone.rotation.y = Math.PI / 4; cone.position.y = -1.3; light.p.add(cone); const pl = new THREE.PointLight('#3f8fff', 0, 7); pl.position.y = -0.9; light.p.add(pl);
  const heart = part(-0.02, 1.4, 0.5); rod(heart.p, 0.13, 0.13, 0.05, W, 0, 0, 0); const hr = add(heart.p, new THREE.SphereGeometry(0.06, 14, 10), glow('#ff4d5a', 1), 0, 0.05, 0); wire(heart.p, [[0, 0, 0], [-0.3, 0.3, -0.4], [-0.6, 0.1, -1.0], [-0.9, -0.3, -1.2]], 'white', 0.018);
  const ox = part(-0.87, 0.98, 0.7); soft(ox.p, 0.2, 0.3, 0.3, 0.06, W, 0, 0.05, 0); const ol = add(ox.p, new THREE.SphereGeometry(0.05, 12, 10), lit('#ff2a2a'), 0, 0.22, 0); wire(ox.p, [[0, 0, 0.1], [-0.2, 0.2, 0.4], [-0.5, -0.3, 0.5], [-0.6, -0.6, 0.3]], 'white', 0.018);
  const band = part(-0.22, 1.05, 0.5); const b1 = add(band.p, new THREE.TorusGeometry(0.33, 0.05, 10, 40), std('#6fd0b0', { emissive: '#2fae86', emissiveIntensity: 0.3 }), 0, 0, 0); b1.rotation.y = Math.PI / 2; b1.scale.set(1, 0.88, 1);
  const alarm = part(1.5, 4.05, 1.0); rod(alarm.p, 0.2, 0.24, 0.12, M.dark, 0, 0.06, 0); const dome = ball(alarm.p, 0.17, std('#ff4b3a', { emissive: '#ff2a1a', emissiveIntensity: 1, transparent: true, opacity: 0.9 }), 0, 0.18, 0); const r = [0, 1].map((k) => { const q = rings('#ff7a6a', 4); q.g.rotation.y = k * Math.PI; alarm.p.add(q.g); q.g.position.y = 0.25; return q; });
  const all = { light, heart, oxygen: ox, breath: band, alarm }; const l = { light: label(light.p, 'Blue-light lamp', [1.3, 0.2, 0.6]), heart: label(heart.p, 'Heart-rate sensor', [0.1, 0.25, 0]), oxygen: label(ox.p, 'Oxygen sensor', [-0.1, 0.35, 0.2]), breath: label(band.p, 'Breathing band', [0, 0.55, 0.4]), alarm: label(alarm.p, 'Emergency alert', [0, 0.6, 0]) };
  const api = { g, on: {}, labelsBy: l, tick(dt, t) { for (const k in all) { const a = all[k]; a.v = calm ? +!!api.on[k] : clamp(a.v + (api.on[k] ? 1 : -1) * dt / 0.9); const e = ease(a.v); a.p.visible = a.v > 0.01; a.p.position.set(a.home.x + (1 - e) * 2.5, a.home.y + (1 - e) * 2.2, a.home.z + (1 - e) * 2); a.p.scale.setScalar(0.3 + 0.7 * e); l[k].show = l[k].want && a.v > 0.95; }
    pl.intensity = light.v * 16; cone.material.opacity = light.v * 0.13; const beat = calm ? 0 : Math.max(0, Math.sin(t * 7)) ** 6; hr.scale.setScalar(1 + beat * 0.7); ol.visible = calm || Math.sin(t * 6) > -0.4; b1.scale.y = 0.88 + (calm ? 0 : Math.sin(t * 2.4) * 0.06); dome.material.emissiveIntensity = 0.6 + (calm ? 0 : Math.max(0, Math.sin(t * 6)) * 2); r.forEach((q) => q.set(t * 0.6, 1.0, alarm.v)); } };
  return api;
};
export { tablet };
