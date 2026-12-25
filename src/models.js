// The prototype in 3D, built from the team's photos. 1 unit = 10 cm, so the cabin is 4 x 3 x 4.
import { THREE, damp, ease, clamp, calm } from './stage.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- Drawn textures ----------
export function drawn(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); paint(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.redraw = (fn) => { fn(g, w, h); t.needsUpdate = true; };
  return t;
}
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pine = drawn(512, 128, (g, w, h) => {
  g.fillStyle = '#d9b27c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${120 + rnd() * 40},${72 + rnd() * 26},${30 + rnd() * 16},${0.05 + rnd() * 0.2})`; g.lineWidth = 0.6 + rnd() * 2.2;
    const y = rnd() * h, a = rnd() * 6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + a, w * 0.6, y - a, w, y + a * 0.4); g.stroke();
  }
  for (let i = 0; i < 2; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = 'rgba(110,62,26,.55)'; g.beginPath(); g.ellipse(x, y, 7, 4, 0, 0, 7); g.fill(); }
});
const ply = drawn(64, 256, (g, w, h) => {      // recycled plywood shows its layers on the edge
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#8a5f38' : '#c79a62'; g.fillRect(i * w / 8, 0, w / 8, h); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,34,14,${rnd() * 0.16})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 10 + rnd() * 50); }
});
const quiltTop = drawn(512, 384, (g, w, h) => {
  g.fillStyle = '#2b62c4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4a86dc'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 34, 22 + rnd() * 16, rnd(), 0, 7); g.fill(); }
  for (const [x, y, c] of [[90, 80, '#f4c542'], [420, 90, '#ef6f4a'], [110, 300, '#ef6f4a'], [400, 300, '#f4c542'], [250, 60, '#fff']]) {
    g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 13 : 30; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill();
  }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.setLineDash([8, 8]); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); } for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(0, i * h / 3); g.lineTo(w, i * h / 3); g.stroke(); }
});
const quiltEdge = drawn(512, 64, (g, w, h) => {
  g.fillStyle = '#1d3f94'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 26; x++) { g.fillStyle = (x + y) % 3 ? '#f2b53c' : '#fbe3a2'; g.beginPath(); g.ellipse(10 + x * 20 + (y % 2) * 10, 12 + y * 20, 7.5, 6, 0, 0, 7); g.fill(); }
}, [2, 1]);
const stripes = drawn(64, 256, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#fbfbf7' : '#5f8389'; g.fillRect(0, i * h / 12, w, h / 12 + 1); } });
const boardHoles = drawn(660, 220, (g, w, h) => {
  g.fillStyle = '#f3f4f2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#dcdedb'; g.fillRect(0, h * 0.47, w, h * 0.06);
  g.fillStyle = '#4b4f55'; for (let x = 0; x < 58; x++) for (const y of [16, 27, 48, 59, 70, 81, 92, 128, 139, 150, 161, 172, 193, 204]) g.fillRect(14 + x * 11, y, 4, 4);
  g.strokeStyle = '#d2473d'; g.lineWidth = 2; for (const y of [8, 185]) { g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); } g.strokeStyle = '#3568c9'; for (const y of [37, 214]) { g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); }
});
const foil = drawn(128, 128, (g, w, h) => { for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#a9afb8' : '#e9edf2'; g.fillRect(0, i * 4, w, 4); } });

// ---------- Materials ----------
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
export const M = {
  pine: std('#ffffff', { map: pine, roughness: 0.78 }), ply: std('#ffffff', { map: ply, roughness: 0.8 }), plank: std('#c39768', { map: pine, roughness: 0.85 }),
  steel: std('#c9d0da', { metalness: 0.9, roughness: 0.28 }), dark: std('#15181f', { roughness: 0.5 }), white: std('#f6f8fb'), pcb: std('#0f7a4f', { roughness: 0.45 }), pcb2: std('#12664a', { roughness: 0.45 }),
  gold: std('#d9ab4a', { metalness: 0.9, roughness: 0.3 }), green: std('#3fa35b'), foil: std('#ffffff', { map: foil, metalness: 0.75, roughness: 0.34 }), kapton: std('#e08a1e', { roughness: 0.35, metalness: 0.2 }),
  mint: std('#8fcfc4', { roughness: 0.95 }), cream: std('#f6efe4', { roughness: 0.95 }), stripes: std('#ffffff', { map: stripes, roughness: 0.92 }), pink: std('#f29bb2', { roughness: 0.9 }),
  quilt: std('#ffffff', { map: quiltTop, roughness: 0.92 }), quiltEdge: std('#ffffff', { map: quiltEdge, roughness: 0.92 }),
  pvc: new THREE.MeshPhysicalMaterial({ color: '#d7ecff', transparent: true, opacity: 0.17, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.2 }),
  sticker: new THREE.MeshBasicMaterial({ color: '#6d6fb4', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
  navy: std('#0e2f5e'), blue: std('#2e5fa8'), sky: std('#a9c4e2'), red: std('#d5382d'), yellow: std('#f5c04a'),
};
const WIRE = { red: '#d83a32', black: '#1b1d24', blue: '#3557d6', yellow: '#f0bf32', orange: '#ec7a2c', white: '#eceff3', brown: '#7b4a2c', green: '#2f9d62', maroon: '#8b2238' };
const wireMat = Object.fromEntries(Object.entries(WIRE).map(([k, c]) => [k, std(c, { roughness: 0.5 })]));

// ---------- Small builders ----------
const add = (parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
const box = (p, w, h, d, mat, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
const soft = (p, w, h, d, r, mat, x, y, z) => add(p, new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z);
const rod = (p, r1, r2, h, mat, x, y, z, seg = 20) => add(p, new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
const ball = (p, r, mat, x, y, z) => add(p, new THREE.SphereGeometry(r, 28, 20), mat, x, y, z);
export const wire = (p, pts, color, r = 0.022) => add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((a) => V(...a))), 40, r, 7), typeof color === 'string' ? wireMat[color] : color);

// ---------- Components (each one can also be shown alone, close up) ----------
export function makeDisplay() {
  let text = '';
  const tex = drawn(256, 110, (g, w, h) => { g.fillStyle = '#1a0505'; g.fillRect(0, 0, w, h); });
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
  tex.show = (s) => {
    if (s === text) return; text = s;
    tex.redraw((g, w, h) => {
      g.fillStyle = '#1a0505'; g.fillRect(0, 0, w, h); let x = 24;
      for (const ch of s) {
        if (ch === '.') { g.fillStyle = '#ff4335'; g.beginPath(); g.arc(x - 11, 90, 5.5, 0, 7); g.fill(); continue; }
        const on = SEG[ch] ?? '', L = 44, T = 9, q = { a: [0, 0, 1], d: [0, 72, 1], g: [0, 36, 1], f: [0, 0, 0], b: [L, 0, 0], e: [0, 36, 0], c: [L, 36, 0] };
        for (const k in q) { const [dx, dy, hz] = q[k]; g.fillStyle = on.includes(k) ? '#ff4335' : '#34100e'; g.shadowColor = '#ff4335'; g.shadowBlur = on.includes(k) ? 9 : 0; hz ? g.fillRect(x + dx + 4, 14 + dy, L - 6, T) : g.fillRect(x + dx - 3, 14 + dy + 7, T, 32); }
        g.shadowBlur = 0; x += 76;
      }
    });
  };
  return tex;
}
export function thermostat() {      // W1209, facing +z
  const g = new THREE.Group();
  soft(g, 1.0, 0.8, 0.04, 0.02, M.pcb, 0, 0, 0);
  box(g, 0.36, 0.3, 0.3, M.dark, 0.14, 0.15, 0.17);
  box(g, 0.4, 0.15, 0.17, M.green, -0.26, 0.3, 0.1); for (let i = 0; i < 4; i++) rod(g, 0.03, 0.03, 0.02, M.steel, -0.4 + i * 0.095, 0.385, 0.1);
  const tex = makeDisplay(); tex.show('37.4');
  box(g, 0.46, 0.2, 0.12, M.white, -0.08, -0.26, 0.08);
  const face = add(g, new THREE.PlaneGeometry(0.42, 0.17), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), -0.08, -0.26, 0.142, false);
  face.castShadow = false;
  for (let i = 0; i < 3; i++) { box(g, 0.08, 0.08, 0.05, M.steel, -0.2 + i * 0.13, -0.08, 0.045); rod(g, 0.022, 0.022, 0.07, M.dark, -0.2 + i * 0.13, -0.08, 0.08).rotation.x = Math.PI / 2; }
  box(g, 0.12, 0.14, 0.14, M.white, -0.42, -0.12, 0.08); box(g, 0.1, 0.26, 0.04, M.dark, 0.4, -0.08, 0.04);
  for (const [x, y] of [[-0.44, 0.34], [0.44, 0.34], [-0.44, -0.34], [0.44, -0.34]]) rod(g, 0.045, 0.045, 0.05, M.gold, x, y, 0).rotation.x = Math.PI / 2;
  const led = add(g, new THREE.SphereGeometry(0.028, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b2f', toneMapped: false }), -0.26, 0.12, 0.05, false);
  g.userData = { display: tex, led };
  return g;
}
export function probe(coil = true) {
  const g = new THREE.Group();
  if (coil) wire(g, [[-0.9, 0.5, 0], [-0.5, 0.75, 0.1], [0, 0.3, 0.1], [-0.35, 0, 0], [0.1, -0.12, 0], [0.42, 0, 0]], 'black', 0.03);
  const tip = rod(g, 0.045, 0.045, 0.36, M.steel, 0.6, 0.02, 0); tip.rotation.z = Math.PI / 2; ball(g, 0.045, M.steel, 0.78, 0.02, 0);
  return g;
}
export function heater() {
  const g = new THREE.Group(); const fins = M.foil.clone(); fins.emissive = new THREE.Color('#ff5a1f'); fins.emissiveIntensity = 0;
  soft(g, 0.52, 1.0, 0.14, 0.03, fins, 0, 0, 0);
  box(g, 0.44, 0.14, 0.1, M.kapton, 0, 0.55, 0);
  wire(g, [[-0.12, 0.6, 0], [-0.16, 0.9, 0.02], [-0.1, 1.25, 0]], 'blue', 0.03); wire(g, [[0.12, 0.6, 0], [0.18, 0.92, 0.02], [0.12, 1.25, 0]], 'blue', 0.03);
  g.userData = { fins };
  return g;
}
export function mic() {      // INMP441, the round board
  const g = new THREE.Group();
  rod(g, 0.26, 0.26, 0.04, M.dark, 0, 0, 0, 36);
  const can = box(g, 0.17, 0.05, 0.13, M.gold, 0, 0.04, 0.02); can.castShadow = false;
  rod(g, 0.018, 0.018, 0.012, M.dark, 0, 0.068, 0.02);
  for (const s of [-1, 1]) for (let i = -1; i < 2; i++) { rod(g, 0.022, 0.022, 0.05, M.gold, i * 0.095, 0.002, s * 0.18); rod(g, 0.011, 0.011, 0.24, M.gold, i * 0.095, -0.12, s * 0.18); }
  return g;
}
export function pico() {
  const g = new THREE.Group();
  soft(g, 1.02, 0.03, 0.42, 0.012, M.pcb, 0, 0, 0);
  box(g, 0.14, 0.06, 0.16, M.steel, -0.47, 0.04, 0);
  box(g, 0.15, 0.03, 0.15, M.dark, -0.08, 0.03, 0); soft(g, 0.24, 0.05, 0.24, 0.015, M.steel, 0.28, 0.035, 0);
  box(g, 0.07, 0.035, 0.05, M.white, -0.24, 0.03, -0.08); box(g, 0.1, 0.02, 0.07, M.dark, -0.1, 0.025, -0.14);
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const p = add(g, pinGeo, M.gold, -0.475 + i * 0.05, 0.003, s * 0.185, false); p.castShadow = false; }
  const led = add(g, new THREE.SphereGeometry(0.016, 8, 6), new THREE.MeshBasicMaterial({ color: '#7dff9a', toneMapped: false }), -0.36, 0.03, 0.09, false);
  g.userData = { led };
  return g;
}
const pinGeo = new THREE.BoxGeometry(0.026, 0.04, 0.034);
export function breadboard(full = true) {
  const g = new THREE.Group(); const holes = std('#ffffff', { map: boardHoles, roughness: 0.55 });
  const b = add(g, new THREE.BoxGeometry(1.65, 0.1, 0.55), [M.white, M.white, holes, M.white, M.white, M.white]); b.position.y = 0.05;
  if (!full) return g;
  const p = pico(); p.scale.setScalar(0.62); p.position.set(-0.28, 0.14, 0); g.add(p);
  const m = mic(); m.scale.setScalar(0.42); m.position.set(0.56, 0.17, 0); g.add(m);
  [['maroon', 0.02, -0.12, 0.5, -0.09, 0.42], ['brown', -0.05, 0.12, 0.6, 0.09, 0.38], ['orange', -0.14, 0.12, 0.52, 0.1, 0.55], ['white', -0.2, -0.12, 0.6, -0.1, 0.34], ['red', -0.3, 0.13, 0.55, -0.1, 0.62]].forEach(([c, x1, z1, x2, z2, h]) => wire(g, [[x1, 0.12, z1], [x1 + 0.06, h * 0.8, z1 * 1.5], [(x1 + x2) / 2, h, z1 * 2.2], [x2 - 0.03, h * 0.7, z2 * 1.4], [x2, 0.15, z2]], c, 0.014));
  g.userData = { led: p.userData.led };
  return g;
}
export function adapter() {
  const g = new THREE.Group();
  soft(g, 0.62, 0.42, 0.9, 0.06, M.dark, 0, 0.21, 0); box(g, 0.03, 0.2, 0.04, M.steel, -0.1, 0.24, -0.5); box(g, 0.03, 0.2, 0.04, M.steel, 0.1, 0.24, -0.5);
  add(g, new THREE.PlaneGeometry(0.4, 0.24), new THREE.MeshBasicMaterial({ map: drawn(256, 154, (c, w, h) => { c.fillStyle = '#e9eef6'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a1430'; c.font = '700 74px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('12 V', w / 2, 102); }) }), 0, 0.424, 0.1, false).rotation.x = -Math.PI / 2;
  wire(g, [[0, 0.2, 0.45], [0.1, 0.12, 0.8], [0.6, 0.08, 1.0], [0.9, 0.08, 0.6]], 'black', 0.035); rod(g, 0.05, 0.05, 0.22, M.dark, 0.93, 0.08, 0.5).rotation.x = Math.PI / 2;
  return g;
}
export function quilt() {      // the padded blanket under the doll, folded in layers
  const g = new THREE.Group(); const side = [M.quiltEdge, M.quiltEdge, M.quilt, M.quiltEdge, M.quiltEdge, M.quiltEdge];
  for (let i = 0; i < 3; i++) { const geo = new THREE.BoxGeometry(2.9 - i * 0.05, 0.16, 2.42 - i * 0.04, 24, 2, 18); puff(geo, 0.05, i); add(g, geo, side, 0, 0.09 + i * 0.16, 0); }
  return g;
}
function puff(geo, amount, k) {
  const p = geo.attributes.position; geo.computeBoundingBox(); const b = geo.boundingBox;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = x / b.max.x, v = z / b.max.z, edge = Math.max(Math.abs(u), Math.abs(v));
    if (y > 0) p.setY(i, y + amount * (Math.abs(Math.cos(u * 6.2) * Math.cos(v * 4.6)) - 0.4) - 0.05 * edge ** 6);
    p.setX(i, x + Math.sin(z * 5 + k) * 0.018); p.setZ(i, z + Math.sin(x * 4 + k * 2) * 0.018);
  }
  geo.computeVertexNormals();
}
export function bunny() {      // the toy that stands in for the baby. Lies on its back, head to +x
  const g = new THREE.Group();
  const body = add(g, new THREE.CapsuleGeometry(0.3, 0.42, 6, 24), M.stripes, -0.28, 0.27, 0); body.rotation.z = Math.PI / 2; body.scale.set(0.82, 1, 1.05);
  const skirt = add(g, new THREE.CylinderGeometry(0.3, 0.43, 0.42, 28), M.stripes, -0.62, 0.25, 0); skirt.rotation.z = -Math.PI / 2; skirt.scale.set(0.66, 1, 1);
  const head = new THREE.Group(); head.position.set(0.42, 0.36, 0); g.add(head);
  ball(head, 0.46, M.mint, 0, 0, 0).scale.set(1, 0.84, 1.1);
  ball(head, 0.4, M.cream, -0.06, 0.13, 0).scale.set(0.98, 0.7, 1.08);
  for (const s of [-1, 1]) {
    ball(head, 0.05, M.dark, 0.0, 0.405, s * 0.17).scale.set(1.25, 0.4, 0.9); const lash = add(head, new THREE.TorusGeometry(0.06, 0.01, 6, 14, Math.PI), M.dark, 0.05, 0.4, s * 0.17, false); lash.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
    ball(head, 0.045, M.pink, -0.12, 0.37, s * 0.27).scale.y = 0.35;
    const ear = add(head, new THREE.CapsuleGeometry(0.15, 0.4, 6, 18), M.mint, 0.62, -0.06, s * 0.25); ear.rotation.z = Math.PI / 2; ear.rotation.y = -s * 0.14; ear.scale.z = 1.0; ear.scale.x = 0.62;
    const inner = add(head, new THREE.CapsuleGeometry(0.085, 0.32, 6, 14), M.cream, 0.62, 0.02, s * 0.25, false); inner.rotation.copy(ear.rotation); inner.scale.x = 0.55;
    const arm = add(g, new THREE.CapsuleGeometry(0.095, 0.3, 6, 14), M.stripes, -0.16, 0.24, s * 0.42); arm.rotation.set(s * 0.95, 0, Math.PI / 2 - 0.2); ball(g, 0.1, M.cream, -0.28, 0.2, s * 0.57);
    const leg = add(g, new THREE.CapsuleGeometry(0.1, 0.26, 6, 14), M.cream, -0.94, 0.17, s * 0.17); leg.rotation.z = Math.PI / 2; ball(g, 0.13, M.mint, -1.13, 0.2, s * 0.18).scale.set(0.8, 1.15, 0.85);
  }
  ball(head, 0.035, M.pink, -0.11, 0.425, 0).scale.set(0.8, 0.6, 1.4);
  const smile = add(head, new THREE.TorusGeometry(0.045, 0.009, 6, 14, Math.PI), M.pink, -0.18, 0.41, 0, false); smile.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  const mouth = add(head, new THREE.SphereGeometry(0.06, 16, 12), M.red, -0.2, 0.39, 0, false); mouth.scale.set(1, 0.3, 1); mouth.visible = false;
  g.userData = { head, body, mouth, smile };
  return g;
}
export function pvcRoll() {
  const g = new THREE.Group(); const m = M.pvc.clone(); m.opacity = 0.34;
  const roll = add(g, new THREE.CylinderGeometry(0.34, 0.34, 2.6, 40, 1, true), m, 0, 0.34, 0); roll.rotation.z = Math.PI / 2;
  for (let i = 1; i < 4; i++) { const r = add(g, new THREE.CylinderGeometry(0.34 - i * 0.07, 0.34 - i * 0.07, 2.6, 36, 1, true), m, 0, 0.34, 0, false); r.rotation.z = Math.PI / 2; }
  const sheet = new THREE.PlaneGeometry(2.6, 2.2, 10, 24); sheet.rotateX(-Math.PI / 2); const p = sheet.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getZ(i) * 2.2) * 0.03 + 0.03); sheet.computeVertexNormals();
  add(g, sheet, m, 0, 0, 1.1); return g;
}
export function planks() {
  const g = new THREE.Group(); soft(g, 2.6, 0.14, 0.62, 0.02, M.plank, 0, 0.07, 0.42); const b = soft(g, 2.6, 0.14, 0.62, 0.02, M.plank, 0.12, 0.07, -0.34); b.rotation.y = 0.05;
  const c = soft(g, 2.3, 0.2, 0.2, 0.02, M.pine, 0, 0.24, 0.1); c.rotation.y = 0.35; for (let i = 0; i < 4; i++) { const s = screw(); s.position.set(-1.05 + i * 0.7, 0.14, 0.42); g.add(s); }
  return g;
}
export function screw() { const g = new THREE.Group(); rod(g, 0.045, 0.03, 0.03, M.steel, 0, 0.012, 0, 14); rod(g, 0.018, 0.006, 0.26, M.steel, 0, -0.13, 0, 8); box(g, 0.06, 0.008, 0.012, M.dark, 0, 0.028, 0); return g; }

// ---------- The whole incubator, in parts that can fly in ----------
export function incubator() {
  const root = new THREE.Group(); const parts = {};
  const part = (name, from, delay = 0) => { const g = new THREE.Group(); root.add(g); parts[name] = { g, from: V(...from), delay, v: 0, goal: 0, wait: 0 }; return g; };
  const W = 4, D = 3, H = 4, C = 0.24;

  const base = part('base', [0, -1.6, 0]);
  for (let i = 0; i < 2; i++) soft(base, W, 0.12, D / 2 - 0.02, 0.015, M.plank, 0, 0.06, -D / 4 + i * D / 2);
  for (const z of [-1, 1]) box(base, W - C * 2, 0.16, C * 0.7, M.pine, 0, 0.2, z * (D / 2 - C / 2)); for (const x of [-1, 1]) { const r = box(base, D - C * 2, 0.16, C * 0.7, M.pine, x * (W / 2 - C / 2), 0.2, 0); r.rotation.y = Math.PI / 2; }

  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => { const g = part('col' + i, [x * 1.2, 3.2, z * 1.2], i * 0.14); box(g, C, H - 0.12, C, M.ply, x * (W / 2 - C / 2), 0.12 + (H - 0.12) / 2, z * (D / 2 - C / 2)); });

  const beams = [part('beam0', [0, 2.4, 2], 0), part('beam1', [0, 2.4, -2], 0.12), part('beam2', [-2, 2.4, 0], 0.24), part('beam3', [2, 2.4, 0], 0.36)];
  const by = H - 0.14; box(beams[0], W - C * 2, 0.26, C * 0.75, M.pine, 0, by, D / 2 - C / 2); box(beams[1], W - C * 2, 0.26, C * 0.75, M.pine, 0, by, -D / 2 + C / 2);
  for (const [i, x] of [[2, -1], [3, 1]]) { const b = box(beams[i], D - C * 2, 0.26, C * 0.75, M.pine, x * (W / 2 - C / 2), by, 0); b.rotation.y = Math.PI / 2; }

  const spots = (y, name) => { const g = part(name, [0, 0, 0]); g.userData.screws = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const face of ['x', 'z']) { const s = screw(); const h = new THREE.Group(); h.add(s); h.position.set(x * (W / 2 - (face === 'x' ? 0 : C / 2)), y + (face === 'x' ? 0.05 : -0.05), z * (D / 2 - (face === 'z' ? 0 : C / 2))); if (face === 'x') h.rotation.z = -x * Math.PI / 2; else h.rotation.x = z * Math.PI / 2; g.add(h); g.userData.screws.push(s); } return g; };
  spots(0.2, 'screwsLow'); spots(by, 'screwsTop');

  // PVC: a slightly wrinkled sheet on every side
  const sheet = (w, h) => { const g = new THREE.PlaneGeometry(w, h, 14, 14); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const e = (1 - Math.abs(p.getX(i) * 2 / w) ** 4) * (1 - Math.abs(p.getY(i) * 2 / h) ** 4); p.setZ(i, (Math.sin(p.getX(i) * 3.1 + p.getY(i) * 2) * 0.018 - 0.02) * e); } g.computeVertexNormals(); return g; };
  const front = part('pvcFront', [0, 0, 2.4], 0), back = part('pvcBack', [0, 0, -2.4], 0.14), left = part('pvcLeft', [-2.4, 0, 0], 0.28), right = part('pvcRight', [2.4, 0, 0], 0.42), roof = part('pvcTop', [0, 2, 0], 0.56);
  const pane = (g, w, h, x, y, z, ry = 0, rx = 0) => { const m = add(g, sheet(w, h), M.pvc, x, y, z, false); m.rotation.set(rx, ry, 0); m.renderOrder = 3; return m; };
  pane(front, W, H - 0.12, 0, H / 2 + 0.06, D / 2 + 0.012); pane(back, W, H - 0.12, 0, H / 2 + 0.06, -D / 2 - 0.012, Math.PI); pane(left, D, H - 0.12, -W / 2 - 0.012, H / 2 + 0.06, 0, -Math.PI / 2); pane(right, D, H - 0.12, W / 2 + 0.012, H / 2 + 0.06, 0, Math.PI / 2); pane(roof, W, D, 0, H + 0.012, 0, 0, -Math.PI / 2);
  // flower and butterfly prints on the back sheet, as on the real one
  const wing = new THREE.CircleGeometry(0.085, 14);
  [[-1.3, 3.1], [-0.55, 3.3], [0.4, 3.2], [1.3, 3.35], [-0.9, 2.5], [0.1, 2.45], [0.85, 2.65], [1.45, 2.4], [-1.45, 1.9], [0.95, 1.85]].forEach(([x, y], i) => { const n = i % 2 ? 2 : 5; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + i, r = 0.075; const w = add(back, wing, M.sticker, x + Math.cos(a) * r, y + Math.sin(a) * r, -D / 2 + 0.01, false); w.renderOrder = 2; } });
  // outlet holes opposite the heater
  for (let i = 0; i < 6; i++) { const r = add(right, new THREE.TorusGeometry(0.075, 0.016, 8, 20), M.white, W / 2 + 0.02, 3.2 - (i % 2) * 0.34, -0.5 + Math.floor(i / 2) * 0.5, false); r.rotation.y = Math.PI / 2; }

  const pins = part('pins', [0, 0, 0], 0.75); const sg = new THREE.BoxGeometry(0.15, 0.018, 0.022); const list = [];
  for (const y of [0.2, by]) for (const z of [-1, 1]) for (let i = 0; i < 9; i++) list.push([-1.6 + i * 0.4, y, z * (D / 2 + 0.02), 0]);
  for (const x of [-1, 1]) for (let i = 0; i < 6; i++) list.push([x * (W / 2 + 0.02), by, -1.1 + i * 0.44, Math.PI / 2]); for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 8; i++) list.push([x * (W / 2 - 0.12), 0.6 + i * 0.4, z * (D / 2 + 0.02), 0]);
  const inst = new THREE.InstancedMesh(sg, M.steel, list.length); const o = new THREE.Object3D(); list.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, i % 3 ? 0.06 : -0.1); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }); pins.add(inst);

  const cham = part('chamber', [0, 2.2, 0], 0); const wall = pane(cham, D - 0.3, 3.0, -1.22, 2.1, 0, Math.PI / 2); wall.material = M.pvc.clone(); wall.material.opacity = 0.24; box(cham, 0.05, 0.05, D - 0.4, M.pine, -1.22, 3.6, 0); box(cham, 0.05, 0.05, D - 0.4, M.pine, -1.22, 0.62, 0);

  const heat = part('heater', [-1.6, 1.4, 0], 0.15); const h1 = heater(); h1.position.set(-1.6, 1.35, 0); h1.rotation.y = Math.PI / 2; heat.add(h1);
  wire(heat, [[-1.6, 2.58, 0.1], [-1.55, 3.1, 0.4], [-1.0, 3.45, 1.0], [-0.42, 3.62, 1.12]], 'blue', 0.026); wire(heat, [[-1.6, 2.58, -0.1], [-1.5, 3.2, 0.3], [-0.9, 3.55, 0.95], [-0.3, 3.62, 1.12]], 'blue', 0.026);

  const th = part('thermostat', [0, 1.6, 1.4], 0.3); const t1 = thermostat(); t1.position.set(0, 3.2, 1.16); t1.scale.setScalar(0.95); th.add(t1);
  wire(th, [[-0.36, 3.55, 1.2], [-0.4, 3.95, 1.25], [-0.55, 4.12, 1.0], [-0.9, 4.1, 0.2]], 'red', 0.02); wire(th, [[-0.27, 3.55, 1.2], [-0.26, 3.98, 1.28], [-0.45, 4.14, 1.0], [-0.85, 4.12, 0.1]], 'brown', 0.02);
  const pr = part('probe', [0, 1.4, 0.6], 0.5); wire(pr, [[-0.42, 3.08, 1.24], [-0.75, 2.8, 1.3], [-0.6, 2.0, 1.2], [0.1, 1.5, 0.95], [0.62, 1.42, 0.72]], 'black', 0.026); const tip = rod(pr, 0.036, 0.036, 0.3, M.steel, 0.78, 1.4, 0.64); tip.rotation.set(0.35, 0, Math.PI / 2 - 0.1);

  const q = part('quilt', [0, 3.6, 0]); const q1 = quilt(); q1.position.set(0.3, 0.26, 0); q.add(q1);
  const bb = part('baby', [0, 3.2, 0], 0.35); const b1 = bunny(); b1.scale.setScalar(1.02); b1.position.set(0.28, 0.78, 0.5); bb.add(b1);
  const br = part('board', [0, 2.6, 0], 0.1); const b2 = breadboard(); b2.position.set(0.4, 0.8, -0.72); br.add(b2);
  const ad = part('adapter', [-2, 0.6, 0]); const a1 = adapter(); a1.position.set(-3.3, 0, 0.9); a1.rotation.y = 0.5; ad.add(a1); wire(ad, [[-2.2, 0.1, 1.1], [-2.12, 0.6, 0.6], [-2.1, 3.0, 0.2], [-1.9, 4.05, 0.15], [-0.9, 4.1, 0.2]], 'black', 0.03);

  // warm air: enters from the chamber, rises, crosses and leaves through the holes
  const N = 170, air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffb066', transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }), N);
  air.frustumCulled = false; air.renderOrder = 2; root.add(air); air.visible = false;
  const path = new THREE.CatmullRomCurve3([V(-1.6, 0.6, 0), V(-1.6, 1.8, 0), V(-1.55, 3.3, 0), V(-0.9, 3.5, 0), V(0.4, 3.1, 0), V(1.3, 2.2, 0), V(0.9, 1.5, 0), V(-0.2, 1.7, 0), V(0.5, 2.7, 0), V(2.1, 3.05, 0)]);
  const seeds = Array.from({ length: N }, () => [rnd(), (rnd() - 0.5) * 1.9, (rnd() - 0.5) * 0.4]);
  const cool = new THREE.Color('#8fc2ff'), hot = new THREE.Color('#ff8a3a'), mixC = new THREE.Color();

  const api = {
    root, parts, display: t1.userData.display, led: t1.userData.led, picoLed: b2.userData.led, baby: b1, heater: h1, heat: 0, air: 0, cry: 0, airNow: 0,
    // turn parts on by name; anything not named flies out
    show(names, instant) {
      const want = new Set(names.flatMap((n) => GROUPS[n] || [n]));
      for (const k in parts) { const p = parts[k]; const g = want.has(k) ? 1 : 0; if (g !== p.goal) { p.goal = g; p.wait = g ? p.delay : 0; } if (instant || calm) { p.v = g; p.wait = 0; } }
    },
    tick(dt, t) {
      for (const k in parts) {
        const p = parts[k]; if (p.wait > 0) { p.wait -= dt; continue; }
        p.v = clamp(p.v + Math.sign(p.goal - p.v) * dt / 0.95); if (Math.abs(p.goal - p.v) < 0.012) p.v = p.goal;
        p.g.visible = p.v > 0; const e = ease(p.v); p.g.position.copy(p.from).multiplyScalar(1 - e); p.g.scale.setScalar(e > 0.999 ? 1 : 0.55 + 0.45 * e);
        const s = p.g.userData.screws; if (s) s.forEach((m, i) => { const q2 = ease(clamp(p.v * 2.2 - i / s.length * 1.2)); m.position.y = (1 - q2) * 0.75; m.rotation.y = (1 - q2) * 22; m.visible = q2 > 0.02; });
        if (s || k === 'pins') { p.g.position.set(0, 0, 0); p.g.scale.setScalar(k === 'pins' ? 1 + (1 - e) * 0.12 : 1); }
      }
      h1.userData.fins.emissiveIntensity = damp(h1.userData.fins.emissiveIntensity, api.heat * 0.85, 3, dt);
      api.airNow = damp(api.airNow, api.air, 2.5, dt); air.visible = api.airNow > 0.02;
      if (air.visible) { for (let i = 0; i < N; i++) { const [a, z, j] = seeds[i]; const u = (a + t * 0.055) % 1; path.getPoint(u, o.position); o.position.z += z * (u < 0.24 ? 0.5 : 1); o.position.y += j * (u < 0.24 ? 0.3 : 1); o.rotation.set(0, 0, 0); o.scale.setScalar(Math.sin(Math.PI * u) ** 0.4 * (0.6 + a * 0.8) * api.airNow); o.updateMatrix(); air.setMatrixAt(i, o.matrix); air.setColorAt(i, mixC.copy(hot).lerp(cool, clamp(u * 1.15 - 0.15))); } air.instanceMatrix.needsUpdate = true; if (air.instanceColor) air.instanceColor.needsUpdate = true; }
      const u = b1.userData, c = api.cry; u.mouth.visible = c > 0.3; u.smile.visible = c <= 0.3; const sob = calm ? 0 : Math.sin(t * 9) * c;
      u.head.rotation.x = sob * 0.05; u.body.scale.z = 1.05 + (calm ? 0 : Math.sin(t * (2 + c * 5)) * 0.022); if (c > 0.3) u.mouth.scale.set(1 + sob * 0.3, 0.3, 1 + sob * 0.35);
    },
  };
  return api;
}
export const GROUPS = {
  cols: ['col0', 'col1', 'col2', 'col3'], top: ['beam0', 'beam1', 'beam2', 'beam3'], pvc: ['pvcFront', 'pvcBack', 'pvcLeft', 'pvcRight', 'pvcTop', 'pins'], warm: ['chamber', 'heater', 'thermostat', 'probe'],
  frame: ['base', 'col0', 'col1', 'col2', 'col3', 'beam0', 'beam1', 'beam2', 'beam3', 'screwsLow', 'screwsTop'],
};
export const ALL = ['frame', 'pvc', 'warm', 'quilt', 'baby', 'board', 'adapter'];
export { box, soft, rod, ball, add, V, std, wireMat };
