// Film, grand challenges, prior solutions, materials
import { slide, panel, stage, $, $$, next } from './deck.js';
import { prop, inc } from './scenes.js';
import { state, calm, label } from './stage.js';
import { ALL } from './models.js';
import { logo } from './logo.js';

// ---------- 1. The film ----------
let film;
slide({ id: 'film', sec: 'Our film', layout: 'film', html: `<div class="cinema"><video src="video/neoguardian-film.mp4" poster="img/film-cover.jpg" preload="auto" playsinline></video><button class="cover" aria-label="Play the film">${logo('big')}<span class="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></span><span class="say">Every cry heard. Every baby guarded.</span></button></div>`,
  setup(el) {
    film = $('video', el); const box = $('.cinema', el);
    $('.cover', el).onclick = () => film.play(); film.onclick = () => (film.paused ? film.play() : film.pause());
    film.onplay = () => { box.classList.add('playing'); document.body.classList.add('watching'); film.controls = true; state.paused = true; };
    film.onpause = () => { state.paused = false; };
    film.onended = () => { box.classList.remove('playing'); document.body.classList.remove('watching'); film.controls = false; next(); };
  },
  space() { film.paused ? film.play() : film.pause(); },
  enter() { stage({ cam: { light: 0.15, dist: 16 } }); },
  leave(el) { film.pause(); film.controls = false; document.body.classList.remove('watching'); $('.cinema', el).classList.remove('playing'); state.paused = false; },
});

// ---------- 2. Grand challenges ----------
const I = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
const eleven = [
  ['Public health', I('<path class="a-beat" d="M24 41C9 31 5 23 7 16c2-7 12-8 17 0 5-8 15-7 17 0 2 7-2 15-17 25z" fill="#D2493A"/><path d="M12 25h7l3-7 5 12 3-5h7" class="a-draw" stroke="#fff"/>'), 1],
  ['Recycling waste', I('<g class="a-spin"><path d="M24 8l8 13M36 28l4 8-15 1M12 36l-4-1 8-14" stroke="#1F7A4D" stroke-width="5"/><path d="M26 23l9 1 1-9zM27 31l-6 6 6 6zM22 18l-9 2 5 8z" fill="#1F7A4D"/></g>'), 1],
  ['Local industry and technology', I('<path d="M5 41V22l11 7v-7l11 7v-7l11 7v12z" fill="#2E5FA8"/><path d="M34 24V9h6v32" fill="#0E2F5E"/><circle class="a-puff" cx="37" cy="7" r="4" fill="#6E97CC"/>'), 1],
  ['Population growth', I('<g fill="#2E5FA8"><circle cx="24" cy="13" r="5"/><path d="M15 34c0-18 18-18 18 0z"/></g><g class="a-pop" fill="#F5C04A"><circle cx="10" cy="19" r="4"/><path d="M3 37c0-15 14-15 14 0z"/><circle cx="38" cy="19" r="4"/><path d="M31 37c0-15 14-15 14 0z"/></g>')],
  ['Pollution', I('<path d="M8 41V20h8v21M22 41V26h8v15" fill="#5B6B86"/><g class="a-puff" fill="#8A97AC"><circle cx="13" cy="13" r="6"/><circle cx="21" cy="9" r="7"/><circle cx="30" cy="15" r="6"/></g>')],
  ['Clean water', I('<path class="a-drop" d="M24 6c8 11 13 17 13 24a13 13 0 01-26 0C11 23 16 17 24 6z" fill="#2E7FD8"/><path d="M17 31a7 7 0 006 6" stroke="#fff"/>')],
  ['Clean energy', I('<g class="a-spin"><g stroke="#C98A00" stroke-width="4"><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"/></g></g><circle cx="24" cy="24" r="9" fill="#F5C04A"/>')],
  ['Dry lands', I('<path d="M3 40c10-12 18-12 24-4 6-6 12-5 18 4z" fill="#E0B56F"/><g class="a-sway"><path d="M24 34V12M24 24h-8v-7M24 28h8v-9" stroke="#1F7A4D" stroke-width="5"/></g>')],
  ['Crowded cities', I('<path d="M4 41V18h11v23M17 41V8h13v33M32 41V22h12v19" fill="#0E2F5E"/><g class="a-blink" fill="#F5C04A"><path d="M8 23h3v4H8zM21 13h3v4h-3zM25 21h3v4h-3zM36 27h3v4h-3z"/></g>')],
  ['Climate change', I('<circle cx="24" cy="26" r="15" fill="#2E7FD8"/><path d="M14 20c6-5 8 3 12 1s5 4 9 2M15 33c4-5 9 1 13-2" stroke="#8FB46A" stroke-width="5"/><path class="a-drop" d="M36 5v11" stroke="#D2493A" stroke-width="5"/>')],
  ['Science and learning', I('<path d="M19 6h10M21 6v13L9 39c-1 3 1 4 3 4h24c2 0 4-1 3-4L27 19V6" stroke="#0E2F5E" stroke-width="3.5"/><path class="a-drop" d="M15 33h18l4 7H11z" fill="#F06A60"/>')],
];
slide({ id: 'challenges', sec: 'Grand challenges', layout: 'wide', steps: 1, html: panel('Egypt’s grand challenges', `<p class="lead center">Egypt works on eleven big problems. <span data-step="1">NeoGuardian works on <b>three</b> of them.</span></p><div class="eleven">${eleven.map(([n, i, ours]) => `<div class="tile ${ours ? 'ours' : ''}">${i}<span>${n}</span></div>`).join('')}</div>`),
  enter() { stage({ scene: 'egypt', cam: { y: 0.4, dist: 22, pitch: 0.9, yaw: 0.2, side: 0, light: 0.2 } }); }, step(n, el) { el.classList.toggle('picked', n > 0); } });

const born = 16;      // seconds between births in Egypt (CAPMAS, May 2026)
let opened = 0;
slide({ id: 'people', sec: 'Grand challenges', steps: 1, html: panel('Why newborns?', `<div class="swap"><div data-only="0">
    <div class="num"><span data-count="109.5">0</span> <small>million people</small></div><p>live in Egypt (September 2026). About 95% of them live on only 5% of the land, close to the Nile.</p>
    <div class="box row"><div class="cradle" aria-hidden="true">${I('<g class="a-sway"><path d="M8 24h32c0 9-6 14-16 14S8 33 8 24z" fill="#2E5FA8"/><path d="M27 24c0-9 5-14 13-14v14z" fill="#6E97CC"/><circle cx="17" cy="20" r="5" fill="#FFE3C4"/></g><path d="M9 43c8-4 22-4 30 0" stroke="#0A1430" stroke-width="3"/>')}</div><p class="grow">A baby is born in Egypt every <b>16 seconds</b>.<br>Since you opened this page: <b class="babies">0</b></p></div></div>
  <div data-only="1"><div class="num hot">14 <small>of every 1,000</small></div><p class="lead">newborns in Egypt die in their <b>first month</b>. Every small shape is one baby.</p><p>A baby who is born early cannot keep warm alone, and cannot say what is wrong. Small hospitals need care they can pay for.</p><div class="box"><p>Our question: can one cheap incubator keep a baby warm <b>and</b> understand the cry?</p></div></div></div>
  <p class="small">Sources: CAPMAS 2026; CIA World Factbook; UNICEF 2024.</p>`),
  enter() { opened = performance.now(); prop('babies').count = 0; const e = prop('egypt'); e.people = 0; setTimeout(() => { e.people = 1; }, 350); },
  step(n) { if (n) { stage({ scene: 'babies', cam: { y: 0, z: 0.3, dist: 20, pitch: 0.7, yaw: 0.18, side: 0.21, light: 0.25 } }); setTimeout(() => { prop('babies').count = 14; }, 500); } else stage({ scene: 'egypt', cam: { x: 0, y: 0.2, z: 0.4, dist: 16.5, pitch: 0.92, yaw: 0.1, side: 0.21, light: 0.5 } }); },
  tick(dt, t, el) { const s = Math.floor((performance.now() - opened) / 1000 / born); const b = $('.babies', el); if (b.textContent !== '' + s) b.textContent = s; } });

// ---------- 3. Prior solutions: two machines beside ours ----------
const list = (cls, l) => `<ul class="list ${cls}">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
slide({ id: 'prior', sec: 'Prior solutions', layout: 'low', steps: 1, html: panel('Two solutions before us', `<div class="cols three">${[
  ['Giraffe OmniBed', 'GE HealthCare', ['Controls heat and humidity', 'Used in real hospitals'], ['149 kg, hard for small hospitals to get', 'Nothing about understanding a cry']],
  ['Web monitoring', 'Aya-Parra and others, 2023', ['Shows the incubator on a web page', 'Tested in a real newborn unit'], ['Watches, but does not warm the baby', 'Knows how loud, not how urgent']],
  ['NeoGuardian', 'our idea', ['Warms the baby <b>and</b> understands the cry', '1,995 L.E., works without internet'], ['No humidity control', 'School prototype, not tested in hospitals']],
].map(([n, by, yes, no], i) => `<div class="box ${i === 2 ? 'us' : ''}" ${i === 2 ? 'data-step="1"' : ''}><h3>${n}</h3><p class="small">${by}</p>${list('', yes)}${list('no', no)}</div>`).join('')}</div><p class="small center">Sources: GE HealthCare brochure; Sensors 2023, 23(12), 5719. The 3D shapes are simple drawings.</p>`),
  step(n) { stage({ parts: n ? ALL.filter((x) => x !== 'adapter') : [], heat: 0.5, scene: ['omni', 'iot'], place: { omni: [-16.4, 0], iot: [-8.5, 0] }, cam: { x: -8.2, y: -1.1, dist: 27, far: 2.35, yaw: 0, pitch: 0.12, side: 0, light: 0.5 } }); } });

// ---------- 4. Materials ----------
const items = {
  pico: ['Raspberry Pi Pico 2 W', 1050, 'The brain. It records the baby and sends the sound.', 'Send data'],
  mic: ['INMP441 microphone', 250, 'The ear. It turns the cry into digital numbers.', 'Cry loudness'],
  w1209: ['W1209 thermostat', 75, 'It reads the temperature and switches the heater on and off.', 'Air temperature'],
  ptc: ['PTC heater', 145, 'It warms the air. When it gets hot, it limits its own heat.', 'Heat'],
  power: ['Power adapter', 100, 'gives a safe 12 volts'],
  board: ['Breadboard', 45, 'joins the parts without soldering'],
  jumpers: ['Jumper wires', 20, 'carry power and signals'],
  blanket: ['Padded baby blanket', 70, 'the mattress; it keeps the heat in'],
  wood: ['Recycled wood', 0, 'the base, columns and beams'],
  pvc: ['Clear PVC sheet', 240, 'the walls; the nurse can see the baby'],
};
const price = (n) => (n ? n.toLocaleString('en-US') + ' L.E.' : 'Free');
slide({ id: 'materials', sec: 'Materials', html: panel('Our materials', `<p class="lead">Ten simple parts make the whole incubator.</p><div class="num"><span data-count="1995">0</span> <small>L.E. in total</small></div><p>The wood is recycled. The electronics, the blanket and the PVC came from normal shops.</p><p>Drag the incubator to turn it.</p>`),
  enter() { stage({ parts: ALL, heat: 0.4, cam: { dist: 13.2, yaw: 0.5, pitch: 0.3, y: 1.8, spin: 1.2, light: 0.55 } }); } });
const named = (key, text, at) => { const p = prop('item-' + key); p.labels ??= [label(p.g, text, at)]; };
const pair = (id, title, keys, labels) => slide({ id, sec: 'Materials', html: panel(title, keys.map((k) => { const [n, cost, what, control] = items[k]; return `<div class="box"><div class="row"><h3 class="grow">${n}</h3><b class="cost">${price(cost)}</b></div><p>${what}</p><label class="slider"><span>${control}</span><input type="range" min="0" max="100" value="55" data-k="${k}"></label></div>`; }).join('')),
  setup(el) { for (const i of $$('input', el)) i.addEventListener('input', () => { prop('item-' + i.dataset.k).k = i.value / 100; }); },
  enter(el) { for (const i of $$('input', el)) { i.value = 55; i.style.setProperty('--fill', '55%'); prop('item-' + i.dataset.k).k = 0.55; } keys.forEach((k, i) => named(k, labels[i], [0, 3.3, 0]));
    stage({ scene: keys.map((k) => 'item-' + k), labels: true, place: { ['item-' + keys[0]]: [-2.5, 0], ['item-' + keys[1]]: [2.5, 0] }, cam: { x: 0.3, y: 1.4, dist: 17.5, far: 1.3, yaw: 0.12, pitch: 0.26, side: 0.21, light: 0.55 } }); } });
pair('part-listen', 'The brain and the ear', ['pico', 'mic'], ['Pico 2 W', 'Microphone']);
pair('part-warm', 'The parts that warm', ['w1209', 'ptc'], ['Thermostat', 'Heater']);
// The six small parts share one slide. They take turns on the stand until somebody taps one.
const small = ['power', 'board', 'jumpers', 'blanket', 'wood', 'pvc'];
slide({ id: 'part-more', sec: 'Materials', html: panel('The other six parts', `<div class="picks">${small.map((k) => { const [n, cost, what] = items[k]; return `<button class="pick6" data-k="${k}"><span><b>${n}</b><small>${what}</small></span><b class="cost">${price(cost)}</b></button>`; }).join('')}</div>`),
  setup(el) { el.pick = (i) => { el.now = i; el.wait = 0; $$('.pick6', el).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const k = small[i]; prop('item-' + k).k = 0.6; stage({ scene: 'item-' + k, cam: { y: 1.45, dist: 11, yaw: 0.35, pitch: 0.3, side: 0.21, light: 0.55 } }); }; $$('.pick6', el).forEach((b, i) => { b.onclick = () => { el.pick(i); el.held = true; }; }); },
  enter(el) { el.held = calm; el.pick(0); }, tick(dt, t, el) { if (!el.held && (el.wait += dt) > 2.4) el.pick((el.now + 1) % small.length); } });
