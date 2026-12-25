// Small SVG chart helpers. One axis each, thin marks, quiet grid, hover values.
export const URGENT = '#D2493A', CALM = '#2E5FA8';
export function axes({ w = 640, h = 330, x, y, xt = [], yt = [], xl = '', yl = '', l = 52, r = 16, t = 34, b = 48, fx = (v) => v, fy = (v) => v }) {
  const X = (v) => l + (v - x[0]) / (x[1] - x[0]) * (w - l - r), Y = (v) => h - b - (v - y[0]) / (y[1] - y[0]) * (h - t - b);
  const svg = yt.map((v) => `<line class="grid" x1="${l}" x2="${w - r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${l - 9}" y="${Y(v) + 5}" text-anchor="end">${fy(v)}</text>`).join('') + xt.map((v) => `<text class="axis" x="${X(v)}" y="${h - b + 21}" text-anchor="middle">${fx(v)}</text>`).join('') + `<text class="axis" x="${(l + w - r) / 2}" y="${h - 5}" text-anchor="middle">${xl}</text><text class="axis" x="${4}" y="15">${yl}</text>`;
  return { X, Y, svg, w, h, l, r, t, b, wrap: (inner, name = '') => `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}">${svg}${inner}</svg>` };
}
export const line = (pts, color, id = '') => `<path class="line" ${id ? `id="${id}"` : ''} d="M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}" stroke="${color}"/>`;
export const dot = (x, y, color, tip, r = 6) => `<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" ${tip ? `data-tip="${tip}"` : ''}/>`;
export const bar = (x, y, w, h, color, tip) => { const r = Math.min(4, w, h); return `<path class="bar" d="M${x} ${y + h}V${y + r}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}Z" fill="${color}" data-tip="${tip}"/>`; };
export const table = (head, rows) => `<details class="data"><summary>See the numbers</summary><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;
