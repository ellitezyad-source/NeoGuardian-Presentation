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
slide({ id: 'people', sec: 'Grand challenges', steps: 1, html: panel('A fast-growing country', `<div class="swap"><div data-only="0">
    <div class="num"><span data-count="109.5">0</span> <small>million people</small></div><p>live in Egypt (September 2026). About 95% of them live on only 5% of the land, close to the Nile.</p>
    <div class="box row"><div class="cradle" aria-hidden="true">${I('<g class="a-sway"><path d="M8 24h32c0 9-6 14-16 14S8 33 8 24z" fill="#2E5FA8"/><path d="M27 24c0-9 5-14 13-14v14z" fill="#6E97CC"/><circle cx="17" cy="20" r="5" fill="#FFE3C4"/></g><path d="M9 43c8-4 22-4 30 0" stroke="#0A1430" stroke-width="3"/>')}</div><p class="grow">A baby is born in Egypt every <b>16 seconds</b>.<br>Since you opened this page: <b class="babies">0</b></p></div></div>
  <div data-only="1"><h3 class="big">But care is not equal everywhere</h3><p class="lead">The biggest hospitals are in the big cities. Families far away have fewer choices.</p><p>A baby who comes early cannot wait for a long road. Small hospitals need incubators that are <b>cheap</b> and <b>easy to build</b>.</p><p class="small">The tall lights show the idea of big and small centres. They are not measured numbers.</p></div></div>
  <p class="small">Sources: CAPMAS 2026; CIA World Factbook.</p>`),
  enter() { opened = performance.now(); stage({ scene: 'egypt', cam: { x: 0, y: 0.2, z: 0.4, dist: 16.5, pitch: 0.92, yaw: 0.1, side: 0.21, light: 0.5 } }); const e = prop('egypt'); e.people = 0; setTimeout(() => { e.people = 1; }, 350); },
  step(n) { prop('egypt').care = n; }, tick(dt, t, el) { const s = Math.floor((performance.now() - opened) / 1000 / born); const b = $('.babies', el); if (b.textContent !== '' + s) b.textContent = s; } });

slide({ id: 'newborns', sec: 'Grand challenges', steps: 1, html: panel('Babies we lose', `<p class="lead">Every small shape is one baby. Here are <b>1,000</b> babies born in Egypt.</p><div class="row top"><div class="box grow"><div class="num hot">14</div><p>of 1,000 die in their <b>first month</b></p></div><div class="box grow" data-step="1"><div class="num hot">22</div><p>of 1,000 die <b>before age five</b></p></div></div><p>Most of these early deaths happen when a baby is born too soon, too small or sick. Warm, close care saves many of them.</p><p class="small">About 14 and 22 per 1,000 live births, Egypt, 2024. In the whole world, 2.3 million newborns died in 2024 (UNICEF).</p>`),
  enter() { prop('babies').count = 0; stage({ scene: 'babies', cam: { y: 0, z: 0.3, dist: 20, pitch: 0.7, yaw: 0.18, side: 0.21, light: 0.25 } }); }, step(n) { setTimeout(() => { prop('babies').count = n ? 22 : 14; }, 500); } });

slide({ id: 'anemia', sec: 'Grand challenges', steps: 1, html: panel('Children getting weaker', `<p class="lead">Anemia means the blood cannot carry enough oxygen. Here are <b>100</b> children from 6 months to 5 years old.</p><div class="row top"><div class="box grow"><div class="num">27%</div><p>had anemia in <b>2014</b></p></div><div class="box grow" data-step="1"><div class="num hot">43%</div><p>had anemia in <b>2021</b></p></div></div><p data-step="1">The number is going up. A weak start makes every other illness harder, so babies need better care from the first day.</p><p class="small">Exact values: 27.2% and 43%. Pale drops are the children with anemia.</p>`),
  enter() { prop('blood').count = 0; stage({ scene: 'blood', cam: { y: 0.2, dist: 17, pitch: 0.62, yaw: 0.35, side: 0.21, light: 0.3, warm: 0.15 } }); }, step(n) { setTimeout(() => { prop('blood').count = n ? 43 : 27; }, 450); } });

slide({ id: 'need', sec: 'Grand challenges', html: panel('What a baby needs', `<p class="lead">A baby who is born early cannot keep warm alone, and cannot say what is wrong.</p><ul class="list"><li><b>Steady warmth</b>, all day and all night</li><li><b>Someone who hears every cry</b>, even when one nurse has many babies</li><li><b>A price</b> a small hospital can pay</li></ul><p>So we asked: can one cheap incubator keep a baby warm <b>and</b> understand the cry?</p>`),
  enter() { stage({ parts: ALL, heat: 0.6, air: 0.7, cry: 1, cam: { dist: 13.5, yaw: 0.35, pitch: 0.28, y: 1.8, light: 0.45, warm: 0.3 } }); } });

// ---------- 3. Prior solutions ----------
slide({ id: 'prior-1', sec: 'Prior solutions', steps: 2, layout: 'side wider', html: panel('Giraffe OmniBed Carestation', `<p class="lead">Made by GE HealthCare. It is a closed incubator and an open warmer in one machine.</p><button class="btn lift" aria-pressed="false">Lift the canopy</button>
  <div class="box" data-step="1"><h3>What it achieved</h3><ul class="list"><li>Follows the baby’s temperature in steps of 0.1 °C</li><li>Controls humidity from 30% to 95%</li><li>Weighs the baby without moving them</li><li>Alarms, and a link to hospital records</li></ul></div>
  <div class="box" data-step="2"><h3>What it did not</h3><ul class="list no"><li>Heavy: 149 kg, with service every year</li><li>Hard for small, low-income hospitals to get</li><li>Its brochure lists nothing that explains <b>why</b> a baby cries</li></ul></div><p class="small">Source: GE HealthCare brochure. The 3D shape is a simple drawing of the idea.</p>`),
  setup(el) { const b = $('.lift', el); b.onclick = () => { const p = prop('omni'); p.lift = p.lift ? 0 : 1; b.setAttribute('aria-pressed', !!p.lift); b.textContent = p.lift ? 'Close the canopy' : 'Lift the canopy'; }; },
  enter(el) { prop('omni').lift = 0; const b = $('.lift', el); b.setAttribute('aria-pressed', false); b.textContent = 'Lift the canopy'; stage({ scene: 'omni', labels: true, cam: { y: 2.7, dist: 16.5, yaw: 0.5, pitch: 0.16, side: 0.24, light: 0.55 } }); } });
slide({ id: 'prior-2', sec: 'Prior solutions', steps: 2, layout: 'side wider', html: panel('Web-based incubator monitoring', `<p class="lead">A hospital team in Colombia (Aya-Parra and others, 2023) put sensors inside incubators and sent the readings to a web page.</p>
  <div class="box" data-step="1"><h3>What it achieved</h3><ul class="list"><li>Follows temperature, humidity and noise from far away</li><li>Saves alerts with their date, hour and length</li><li>Tested in a real newborn unit: 1,989 readings</li></ul></div>
  <div class="box" data-step="2"><h3>What it did not</h3><ul class="list no"><li>It watches the incubator. It does not warm the baby</li><li>One reading every 10 minutes in the test</li><li>It knows <b>how loud</b> the sound is, not <b>what the cry means</b></li><li>It needs the hospital’s network and server</li></ul></div><p class="small">Source: Sensors 2023, 23(12), 5719.</p>`),
  enter() { stage({ scene: 'iot', labels: true, cam: { y: 2.5, dist: 21, yaw: 0.12, pitch: 0.16, side: 0.24, light: 0.5 } }); } });
const Y = '<td class="yes">✓</td>', N = '<td class="no">✕</td>';
slide({ id: 'prior-gap', sec: 'Prior solutions', layout: 'wide', steps: 1, html: panel('The gap we found', `<div class="scroll"><table class="compare"><thead><tr><th></th><th>Giraffe OmniBed</th><th>Web monitoring</th><th class="us">NeoGuardian</th></tr></thead><tbody>
  <tr><th>Keeps the baby warm by itself</th>${Y}${N}${Y}</tr><tr><th>Controls humidity</th>${Y}<td>measures only</td>${N}</tr><tr><th>Tested in real hospitals</th>${Y}${Y}<td class="no">✕ school prototype</td></tr>
  <tr class="new"><th>Understands how urgent a cry is</th>${N}${N}${Y}</tr><tr><th>Works without internet</th>${Y}<td>needs a network</td>${Y}</tr><tr class="new"><th>Built from low-cost local parts</th>${N}<td>sensors only</td><td class="yes">✓ 1,995 L.E.</td></tr></tbody></table></div><p class="lead center" data-step="1">They are stronger medical machines. But neither one joins <b>warmth</b>, <b>cry understanding</b> and a <b>low price</b>. That is our idea.</p>`),
  enter() { stage({ parts: ALL, heat: 0.5, cam: { side: 0, dist: 19, light: 0.3, spin: 1 } }); }, step(n, el) { el.classList.toggle('picked', n > 0); } });

// ---------- 4. Materials ----------
const items = [
  ['pico', 'Raspberry Pi Pico 2 W', '1 board', 1050, 'The small brain. It records the baby, makes its own Wi-Fi and shows the nurse’s page.', 'Send data', 'Move it: faster light, wider Wi-Fi.'],
  ['mic', 'INMP441 microphone', '1 module', 250, 'The ear. It turns the cry into digital numbers, so no noise is added on the wire.', 'Cry loudness', 'Louder cry, stronger waves.'],
  ['w1209', 'W1209 thermostat', '1 module', 75, 'It reads the temperature with a small probe and switches the heater on and off by itself.', 'Air temperature', 'On below 36.9 °C, off at 37.9 °C. Watch the red light.'],
  ['ptc', 'PTC heater', '1 piece, 12 V', 145, 'It warms the air. When it gets hot its resistance goes up, so it limits its own heat.', 'Heat', 'Warm air goes up around it.'],
  ['power', 'Power adapter', '1 piece', 100, 'It changes the wall electricity to a safe 12 volts for the whole project.', 'Current', 'More current, more moving charge.'],
  ['board', 'Breadboard', '1 board', 45, 'It holds the Pico and the microphone and joins them without soldering.', 'Look inside', 'Red and blue: power lines. Yellow: joined holes.'],
  ['jumpers', 'Jumper wires', '25 pieces', 20, 'They carry power and signals between the parts.', 'Plug them in', 'One by one, into place.'],
  ['blanket', 'Padded baby blanket', '1.2 m²', 70, 'The soft blue quilt under the doll. Folded in layers, it works as the mattress and keeps heat from leaving through the wood.', 'Press', 'It gets flat, then springs back.'],
  ['wood', 'Recycled wood', '2 planks', 0, 'Old wood became the base, the columns and the top beams. It cost nothing.', 'Lift the pieces', 'Base planks, beam and screws.'],
  ['pvc', 'Clear PVC sheet', '1.5 m²', 240, 'The clear walls. They keep the warm air in and let the nurse see the baby.', 'Unroll', 'You can still see through it.'],
];
slide({ id: 'materials', sec: 'Materials', html: panel('Our materials', `<p class="lead">Ten simple parts make the whole incubator.</p><div class="num"><span data-count="1995">0</span> <small>L.E. in total</small></div><p>The wood is recycled. The electronics, the blanket and the PVC came from normal shops.</p><p>Drag the incubator to turn it. Press next to meet every part.</p>`),
  enter() { stage({ parts: ALL, heat: 0.4, cam: { dist: 13.2, yaw: 0.5, pitch: 0.3, y: 1.8, spin: 1.2, light: 0.55 } }); } });
let sum = 0;
items.forEach(([key, name, amount, price, what, control, hint], i) => {
  sum += price; const total = sum;
  slide({ id: 'part-' + key, sec: 'Materials', html: panel(name, `<div class="dots" aria-hidden="true">${items.map((_, k) => `<i class="${k === i ? 'now' : k < i ? 'was' : ''}"></i>`).join('')}</div><p class="lead">${what}</p><label class="slider"><span>${control}</span><input type="range" min="0" max="100" value="55"></label><p class="small">${hint}</p><div class="box row bill"><div class="grow"><small>${amount}</small><b>${price ? price.toLocaleString('en-US') + ' L.E.' : 'Free'}</b></div><div class="grow"><small>Total so far</small><b>${total.toLocaleString('en-US')} L.E.</b></div></div>`),
    setup(el) { $('input', el).oninput = (e) => { prop('item-' + key).k = e.target.value / 100; }; },
    enter(el) { const s = $('input', el); s.value = 55; s.style.setProperty('--fill', '55%'); prop('item-' + key).k = 0.55; stage({ scene: 'item-' + key, cam: { y: 1.45, dist: key === 'jumpers' ? 11 : 10, yaw: 0.35, pitch: 0.3, side: 0.21, light: 0.55, spin: 0 } }); } });
});
