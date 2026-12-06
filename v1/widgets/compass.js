// 컴퍼스 원 그리기: 컴퍼스를 벌린 만큼(반지름)으로 원을 그리고, 지름을 그어 보기 — 지름 = 반지름 두 개
// params: { r: 3 }  (cm, 1~6)
import { h } from './index.js';
export function mount(el, { r = 3 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, '컴퍼스를 벌리고(＋ −) 원을 그려 봐. 그다음 지름을 그어 봐.');
  const pic = h('div'), out = h('div', { class: 'wz-goal' }), row = h('div', { class: 'wz-row' });
  let rad = r, dia = false, tries = 0;
  const btn = (t, f) => { const b = h('button', { class: 'wz-btn' }, t); b.onclick = () => { f(); draw(); }; row.append(b); };
  btn('− 좁히기', () => { rad = Math.max(1, rad - 1); dia = false; });
  btn('＋ 벌리기', () => { rad = Math.min(6, rad + 1); dia = false; });
  btn('📏 지름 긋기', () => { dia = true; tries++; });
  root.append(msg, pic, out, row); el.append(root);
  const draw = () => {
    const s = 22, cx = 170, cy = 150, R = rad * s;
    pic.innerHTML = `<svg viewBox="0 0 340 300" width="100%" style="max-width:340px">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="#6fe0b8" fill-opacity=".3" stroke="#1b1f3b" stroke-width="3"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#ff8aa8" stroke-width="5"/>
      ${dia ? `<line x1="${cx - R}" y1="${cy + 3}" x2="${cx + R}" y2="${cy + 3}" stroke="#4db3ff" stroke-width="5" stroke-dasharray="8 4"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="5" fill="#1b1f3b"/><text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="14">ㅇ</text>
      <text x="${cx + R / 2}" y="${cy - 8}" text-anchor="middle" font-size="15" fill="#d4536a">${rad}cm</text></svg>`;
    out.innerHTML = `반지름 <b>${rad}cm</b>${dia ? ` · 지름 <b>${rad * 2}cm</b> = ${rad} + ${rad}` : ''}`;
    if (dia) { msg.textContent = '지름은 원의 중심을 지나서 반지름 두 개를 이은 거야. 다른 크기로도 해 봐!'; speak(`지름은 ${rad * 2}센티미터, 반지름의 두 배`); }
    if (tries >= 2) onDone();
  };
  draw();
  return { destroy() { root.remove(); } };
}
