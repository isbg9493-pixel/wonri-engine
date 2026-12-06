// 잘라 붙여 직사각형: 평행사변형의 왼쪽 삼각형을 잘라 오른쪽에 붙이기 — 같은 모양 만들기
import { h } from './index.js';
export function mount(el, { b = 6, h: ht = 4, slant = 2 } = {}, { onDone, speak }) {
  const u = 40, ox = 20, oy = 20, W = b * u, H = ht * u, S = slant * u;
  const root = h('div', { class: 'wz' });
  const view = h('div'), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(view, row, msg); el.append(root);
  // 평행사변형 = 가운데 몸통(사다리꼴) + 왼쪽 삼각형
  const body = `${ox + S},${oy} ${ox + S + W},${oy} ${ox + W},${oy + H} ${ox + S},${oy + H}`;
  const tri = `${ox + S},${oy} ${ox + S},${oy + H} ${ox},${oy + H}`;
  view.innerHTML = `<svg viewBox="0 0 ${S + W + 2 * ox + 60} ${H + 2 * oy + 40}" width="${S + W + 2 * ox + 60}" height="${H + 2 * oy + 40}">
    <polygon points="${body}" fill="#ffd451" stroke="#1b1f3b" stroke-width="3"/>
    <polygon class="wz-move" id="tri" points="${tri}" fill="#ffd451" stroke="#1b1f3b" stroke-width="3"/>
    <line id="cut" x1="${ox + S}" y1="${oy}" x2="${ox + S}" y2="${oy + H}" stroke="#d4536a" stroke-width="3" stroke-dasharray="7 6" opacity="0"/>
    <text x="${ox + S + W / 2}" y="${oy + H + 30}" text-anchor="middle" font-size="22" font-family="Jua,sans-serif">밑변 ${b}</text>
    <text x="${ox + S + W + 14}" y="${oy + H / 2 + 8}" font-size="22" font-family="Jua,sans-serif" fill="#d4536a">높이 ${ht}</text></svg>`;
  const triEl = view.querySelector('#tri'), cutEl = view.querySelector('#cut');
  const cut = h('button', { class: 'wz-btn' }, '높이 선으로 자르기 ✂️'), move = h('button', { class: 'wz-btn', disabled: '' }, '오른쪽으로 옮기기 ➡️');
  cut.onclick = () => { cutEl.setAttribute('opacity', '1'); triEl.setAttribute('fill', '#ff8aa8'); move.disabled = false; msg.textContent = '높이 선을 따라 삼각형을 잘랐어.'; };
  move.onclick = () => {
    triEl.style.transform = `translateX(${W}px)`; move.disabled = true;
    msg.textContent = `직사각형이 됐어! 가로 ${b}, 세로 ${ht} → 넓이 ${b} × ${ht} = ${b * ht}`;
    speak(`직사각형이 됐어. ${b} 곱하기 ${ht}는 ${b * ht}`); onDone();
  };
  row.append(cut, move); msg.textContent = '평행사변형을 직사각형으로 바꿀 수 있을까?';
  return { destroy() { root.remove(); } };
}
