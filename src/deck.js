// The slide engine: builds the pages, moves between them, and runs steps inside a page.
import { view, hideLabels, state, onTick, calm, clamp } from './stage.js';
import { inc, only, prop } from './scenes.js';

export const $ = (q, r = document) => r.querySelector(q);
export const $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const slides = [];
export const slide = (s) => slides.push({ steps: 0, layout: 'side', ...s });
export const panel = (title, body, cls = '') => `<div class="panel ${cls}"><h2 class="pill">${title}</h2><div class="in">${body}</div></div>`;

// Set the 3D stage in one line: which incubator parts, which extra scene, which camera view.
export function stage({ parts = [], scene = [], labels = false, heat = 0, air = 0, cry = 0, display = '37.4', place = {}, cam = {}, time } = {}) {
  inc.show(parts); Object.assign(inc, { heat, air, cry }); inc.display.show(display);
  const list = [].concat(scene); only(...list); hideLabels();
  for (const n of list) { const { g, entry } = prop(n), [x, z] = place[n] || [0, 0]; g.position.x = entry.home.x + x; g.position.z = entry.home.z + z; }
  if (labels) for (const n of list) for (const l of prop(n).labels || []) l.show = true;
  view(cam, time);
}

const main = $('#slides'), bar = $('#progress'), menu = $('#menu');
let at = -1, step = 0, leaving = 0;
const visited = {};

function build() {
  const secs = [...new Set(slides.map((s) => s.sec))];
  slides.forEach((s, i) => {
    const el = document.createElement('section'); el.className = `slide ${s.layout}`; el.id = 's-' + s.id; el.innerHTML = s.html; el.setAttribute('aria-hidden', 'true'); el.inert = true;
    main.append(el); for (const r of $$('input[type=range]', el)) r.style.setProperty('--fill', (r.value - r.min) / (r.max - r.min) * 100 + '%'); s.el = el; s.i = i; s.setup?.(el);
  });
  bar.innerHTML = secs.map((n) => `<button data-sec="${n}" title="${n}" aria-label="Go to ${n}"><i></i></button>`).join('');
  $('#menu .grid').innerHTML = secs.map((n, k) => { const l = slides.filter((s) => s.sec === n); return `<button data-sec="${n}"><b>${k + 1}</b><span>${n}</span><small>${l.length} ${l.length > 1 ? 'slides' : 'slide'}</small></button>`; }).join('');
  document.addEventListener('click', (e) => { const b = e.target.closest('button[data-sec]'); if (b) { go(slides.findIndex((s) => s.sec === b.dataset.sec)); toggleMenu(false); } const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });
}
function paintSteps(s) {
  for (const e of $$('[data-step]', s.el)) e.classList.toggle('on', step >= +e.dataset.step);
  for (const e of $$('[data-only]', s.el)) { const on = e.dataset.only.split(',').some((n) => +n === step); e.classList.toggle('on', on); e.inert = !on; }
}
export function go(to, toStep = 0) {
  if (typeof to === 'string') to = slides.findIndex((s) => s.id === to);
  if (typeof to === 'string') to = slides.findIndex((s) => s.id === to);
  to = clamp(to, 0, slides.length - 1); const s = slides[to], old = slides[at]; toStep = clamp(toStep, 0, s.steps);
  const moved = to !== at, back = to < at; step = toStep;
  if (moved) {
    if (old) { old.leave?.(old.el); old.el.classList.remove('active'); old.el.classList.add('gone'); old.el.classList.toggle('back', back); old.el.setAttribute('aria-hidden', 'true'); old.el.inert = true; const e = old.el; setTimeout(() => e.classList.remove('gone', 'back'), 700); }
    at = to; s.el.classList.toggle('back', back); void s.el.offsetWidth; s.el.classList.remove('gone'); s.el.classList.add('active'); s.el.removeAttribute('aria-hidden'); s.el.inert = false; const box = $('.panel .in', s.el); if (box) box.scrollTop = 0;
    document.body.dataset.sec = s.sec; document.body.dataset.slide = s.id; state.paused = false;
    s.enter?.(s.el, visited[s.id]); counts(s.el);
  }
  paintSteps(s); s.step?.(step, s.el, moved); visited[s.id] = true;
  // chrome
  $('#where').textContent = s.sec; $('#count').textContent = `${at + 1} / ${slides.length}`;
  for (const b of $$('button', bar)) { const l = slides.filter((x) => x.sec === b.dataset.sec); const done = l.reduce((a, x) => a + (x.i < at ? 1 : x.i === at ? (step + 1) / (x.steps + 1) : 0), 0) / l.length; b.firstChild.style.transform = `scaleX(${done})`; b.classList.toggle('now', b.dataset.sec === s.sec); }
  $('#prev').disabled = at === 0 && step === 0; $('#next').disabled = at === slides.length - 1 && step === s.steps;
  history.replaceState(null, '', `#${s.id}${step ? '/' + step : ''}`);
}
export const next = () => { const s = slides[at]; if (s.next?.(step)) return; step < s.steps ? go(at, step + 1) : at < slides.length - 1 && go(at + 1); };
export const prev = () => { step > 0 ? go(at, step - 1) : at > 0 && go(at - 1, slides[at - 1].steps); };
export const current = () => ({ slide: slides[at], step });
export function toggleMenu(on = menu.hidden) { menu.hidden = !on; $('#where-btn').setAttribute('aria-expanded', on); if (on) $('button', menu).focus(); }

// Numbers that count up when a slide opens
function counts(el) {
  for (const n of $$('[data-count]', el)) { const end = +n.dataset.count, dec = (n.dataset.count.split('.')[1] || '').length, t0 = performance.now(); const f = (t) => { const k = calm ? 1 : clamp((t - t0 - 250) / 1100), e = 1 - (1 - k) ** 3; n.textContent = (end * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1 && n.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}

// A small animated film inside a slide: play, pause, replay and a time line you can drag.
export const playerHTML = '<div class="player"><button class="play" aria-label="Pause">❚❚</button><input type="range" min="0" max="1000" value="0" aria-label="Test time line"><button class="again" aria-label="Play again">↻</button></div>';
export function player(el, seconds, draw) {
  const p = { t: 0, on: false, seconds }; const b = $('.play', el), r = $('.player input', el);
  const icon = () => { b.textContent = p.on ? '❚❚' : '▶'; b.setAttribute('aria-label', p.on ? 'Pause' : 'Play'); };
  const paint = () => { r.value = p.t / seconds * 1000; r.style.setProperty('--fill', p.t / seconds * 100 + '%'); draw(p.t, p.t / seconds); };
  p.play = () => { if (p.t >= seconds) p.t = 0; p.on = true; icon(); }; p.pause = () => { p.on = false; icon(); }; p.reset = () => { p.t = 0; paint(); };
  p.end = () => { p.t = seconds; p.pause(); paint(); };
  p.tick = (dt) => { if (p.on) { p.t += dt; if (p.t >= seconds) { p.t = seconds; p.pause(); } } paint(); };
  b.onclick = () => (p.on ? p.pause() : p.play()); $('.again', el).onclick = () => { p.t = 0; p.play(); }; r.oninput = () => { p.t = r.value / 1000 * seconds; p.pause(); paint(); };
  return p;
}
onTick((dt, t) => { const s = slides[at]; s?.tick?.(dt, t, s.el, step); });

export function run() {
  build();
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target.tagName, k = e.key;
    if (k === 'Escape') { e.preventDefault(); return toggleMenu(); }
    if (!menu.hidden) return;
    if (tag === 'INPUT' && /^(Arrow|Home|End|Page)/.test(k)) return;
    if (k === ' ' && slides[at].space) { if (tag !== 'BUTTON') { e.preventDefault(); slides[at].space(); } return; }
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) || (k === ' ' && tag !== 'BUTTON' && tag !== 'SUMMARY')) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (/^[1-9]$/.test(k)) $$('.tabs .btn', slides[at].el)[k - 1]?.click();
    else if (k === 'Home') go(0); else if (k === 'End') go(slides.length - 1);
    else if (k === 'f' || k === 'F') full(); else if (k === 'm' || k === 'M') toggleMenu();
  });
  // after a mouse click the arrow keys should move the slides again, not the slider
  addEventListener('pointerup', (e) => { const n = e.target.closest?.('input[type=range], button'); if (n) setTimeout(() => n.blur(), 0); });
  let x0 = null, y0 = 0; main.addEventListener('touchstart', (e) => { x0 = e.target.closest('input, svg, canvas, .scroll') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  main.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) dx < 0 ? next() : prev(); x0 = null; }, { passive: true });
  $('#next').onclick = next; $('#prev').onclick = prev; $('#where-btn').onclick = () => toggleMenu(); $('#full').onclick = full; menu.onclick = (e) => { if (e.target === menu) toggleMenu(false); };
  const read = () => { const [id, n] = location.hash.slice(1).split('/'); const i = slides.findIndex((s) => s.id === id); go(i < 0 ? 0 : i, +n || 0); };
  addEventListener('hashchange', () => { if (location.hash !== `#${slides[at].id}${step ? '/' + step : ''}`) read(); });
  read();
  // tooltips on charts
  const tip = $('#tip'); addEventListener('pointermove', (e) => { const n = e.target.closest?.('[data-tip]'); tip.classList.toggle('on', !!n); if (n) { tip.innerHTML = n.dataset.tip; tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - tip.offsetWidth - 10)}px, ${Math.max(8, e.clientY - tip.offsetHeight - 14)}px)`; } });
}
function full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
