// 층 쌓기: 바닥(가로×세로)을 깔고 층을 올리면 쌓기나무 수 = 바닥 × 층 — 쪼개고 붙이기
import { h } from './index.js';
function draw(a, b, c, u = 30) {
  const dx = u * 0.5, dy = u * 0.4, W = a * u + b * dx + 24, H = 4 * u + b * dy + 24, ox = 12, oy = 12 + b * dy + (4 - c) * u;
  let s = '';
  for (let z = 0; z < c; z++) for (let y = b - 1; y >= 0; y--) for (let x = 0; x < a; x++) {
    const X = ox + x * u + y * dx, Y = oy + (c - 1 - z) * u - y * dy, top = z === c - 1 ? '#ffe9a8' : '#ffd451';
    if (y === 0) s += `<rect x="${X}" y="${Y}" width="${u}" height="${u}" fill="#ffd451" stroke="#1b1f3b" stroke-width="1.5"/>`;
    if (z === c - 1) s += `<polygon points="${X},${Y} ${X + dx},${Y - dy} ${X + dx + u},${Y - dy} ${X + u},${Y}" fill="${top}" stroke="#1b1f3b" stroke-width="1.5"/>`;
    if (x === a - 1) s += `<polygon points="${X + u},${Y} ${X + u + dx},${Y - dy} ${X + u + dx},${Y - dy + u} ${X + u},${Y + u}" fill="#e8c46a" stroke="#1b1f3b" stroke-width="1.5"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`;
}
export function mount(el, { a = 4, b = 3, max = 4 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' }), view = h('div'), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(view, row, msg); el.append(root);
  let c = 1;
  const show = () => { view.innerHTML = draw(a, b, c); msg.textContent = `바닥 ${a} × ${b} = ${a * b}개, ${c}층 → ${a * b} × ${c} = ${a * b * c}개`; up.disabled = c >= max; down.disabled = c <= 1; };
  const up = h('button', { class: 'wz-btn' }, '한 층 올리기 ⬆️'), down = h('button', { class: 'wz-btn' }, '한 층 내리기 ⬇️');
  up.onclick = () => { c++; show(); speak(`${c}층, 모두 ${a * b * c}개`); if (c >= 3) onDone(); };
  down.onclick = () => { c--; show(); };
  row.append(up, down); show();
  return { destroy() { root.remove(); } };
}
