// 밀고 뒤집고 돌리기: 깃발 모양을 밀기·뒤집기·돌리기로 목표 모양과 똑같이 — 옮겨도 모양·크기는 그대로(위치·방향 무시하기)
// params: { goal: { turn: 1, flip: false } } turn = 시계 방향 90° 횟수, flip = 오른쪽으로 뒤집기
import { h } from './index.js';
export function mount(el, { goal = { turn: 1, flip: true } } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, '왼쪽 깃발을 움직여서 오른쪽 목표 모양과 똑같이 만들어 봐.');
  const pic = h('div'), row = h('div', { class: 'wz-row' }), out = h('div', { class: 'wz-goal' });
  let st = { turn: 0, flip: false, x: 0 }, moves = 0;
  const act = {
    '➡️ 밀기': () => { st.x = (st.x + 1) % 3; },
    '↔️ 오른쪽으로 뒤집기': () => { st.flip = !st.flip; st.turn = (4 - st.turn) % 4; },
    '↻ 시계 방향 90°': () => { st.turn = (st.turn + 1) % 4; },
    '↺ 처음으로': () => { st = { turn: 0, flip: false, x: 0 }; },
  };
  for (const [t, f] of Object.entries(act)) { const b = h('button', { class: 'wz-btn' }, t); b.onclick = () => { f(); moves++; draw(); }; row.append(b); }
  root.append(msg, pic, out, row); el.append(root);
  // 깃발: 막대 + 세모 + 점 (뒤집힘이 보이게 비대칭)
  const flag = (cx, cy, s, c) => `<g transform="translate(${cx} ${cy}) rotate(${s.turn * 90}) scale(${s.flip ? -1 : 1} 1)">
    <rect x="-34" y="-40" width="10" height="80" fill="#1b1f3b"/><path d="M-24 -40 L34 -20 L-24 0 Z" fill="${c}" stroke="#1b1f3b" stroke-width="3"/><circle cx="-6" cy="-20" r="5" fill="#fff"/></g>`;
  // 목표: 처음 모양에서 (뒤집기 후) 돌리기 → 표준형으로 비교
  const norm = (s) => (s.flip ? `f${s.turn}` : `n${s.turn}`);
  const G = { turn: goal.turn % 4, flip: !!goal.flip };
  const draw = () => {
    pic.innerHTML = `<svg viewBox="0 0 420 150" width="100%" style="max-width:440px">
      <rect x="4" y="4" width="252" height="142" rx="12" fill="#fff6e3" stroke="#1b1f3b" stroke-width="2"/>
      ${flag(60 + st.x * 70, 75, st, '#ffd451')}
      <rect x="276" y="4" width="140" height="142" rx="12" fill="#effcf5" stroke="#1b1f3b" stroke-width="2" stroke-dasharray="6 4"/>
      ${flag(346, 75, G, '#6fe0b8')}<text x="346" y="142" text-anchor="middle" font-size="14">목표</text></svg>`;
    out.textContent = `움직인 횟수 ${moves}번`;
    if (norm(st) === norm(G)) { msg.textContent = '똑같아! 밀어도 뒤집어도 돌려도 모양과 크기는 그대로야.'; speak('똑같아요. 모양과 크기는 그대로예요.'); onDone(); }
  };
  draw();
  return { destroy() { root.remove(); } };
}
