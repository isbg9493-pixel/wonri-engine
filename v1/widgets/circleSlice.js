// 원을 잘라 붙이기: 조각 수를 늘릴수록 엇갈려 붙인 모양이 직사각형(가로 = 원주의 반, 세로 = 반지름)에 가까워진다 — 잘게 잘라 같은 모양 만들기
// params: { r: 5 }
import { h } from './index.js';
export function mount(el, { r = 5 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, '조각 수를 늘려 봐. 붙인 모양이 무엇과 닮아 가지?');
  const box = h('div'), row = h('div', { class: 'wz-row' });
  root.append(msg, box, row); el.append(root);
  const R = 70;
  const draw = (k) => {
    const W = Math.PI * R, sw = W / (k / 2), cx = 90, cy = 90;
    let pie = '', strip = '';
    for (let i = 0; i < k; i++) {
      const a0 = (2 * Math.PI * i) / k, a1 = (2 * Math.PI * (i + 1)) / k;
      pie += `<path d="M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z" fill="${i % 2 ? '#8fd3f5' : '#ffd451'}" stroke="#1b1f3b" stroke-width="1.2"/>`;
      const up = i % 2 === 0, x0 = 200 + Math.floor(i / 2) * sw + (up ? 0 : sw / 2), base = up ? 170 : 170 - R;
      strip += up
        ? `<path d="M${x0},${base} L${x0 + sw / 2},${base - R} L${x0 + sw},${base} Z" fill="#ffd451" stroke="#1b1f3b" stroke-width="1"/>`
        : `<path d="M${x0},${base} L${x0 + sw},${base} L${x0 + sw / 2},${base + R} Z" fill="#8fd3f5" stroke="#1b1f3b" stroke-width="1"/>`;
    }
    box.innerHTML = `<svg viewBox="0 0 ${200 + W + sw + 20} 200" width="100%" style="max-width:520px">${pie}${strip}
      <text x="${200 + W / 2}" y="192" text-anchor="middle" font-size="14">가로 ≈ 원주의 반 (반지름 × 3.14)</text><text x="${200 + W + sw + 4}" y="${170 - R / 2}" font-size="14">세로 = 반지름</text></svg>`;
  };
  [4, 8, 16, 32].forEach((k) => {
    const b = h('button', { class: 'wz-btn' }, `${k}조각`);
    b.onclick = () => {
      row.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); draw(k);
      if (k >= 16) { msg.textContent = `거의 직사각형! 넓이 = (반지름 × 3.14) × 반지름 = 반지름 × 반지름 × 3.14`; speak('거의 직사각형이 됐어'); onDone(); }
      else msg.textContent = '조금 더 잘게 잘라 볼까?';
    };
    row.append(b);
  });
  draw(4);
  return { destroy() { root.remove(); } };
}
