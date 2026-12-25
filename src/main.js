import './slides-1.js';
import './slides-2.js';
import './slides-3.js';
import './slides-4.js';
import { start } from './stage.js';
import { run } from './deck.js';
// sliders paint their filled part
document.addEventListener('input', (e) => { const r = e.target; if (r.type === 'range') r.style.setProperty('--fill', (r.value - r.min) / (r.max - r.min) * 100 + '%'); });
start(); run();
