// 비로 나누기: 구슬을 한 바퀴마다 형 a개, 동생 b개씩 나눠 주면 — 전체를 (a+b) 묶음으로 나누는 비례배분
// params: { a: 2, b: 3, total: 20 }
import { h } from './index.js';
export function mount(el, { a = 2, b = 3, total = 20 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, `구슬 ${total}개를 형 : 동생 = ${a} : ${b}로 나눠 줘. 한 바퀴에 형 ${a}개, 동생 ${b}개!`);
  const box = h('div', { class: 'wz-bins' }), btn = h('button', { class: 'wz-btn' }, '한 바퀴 나눠 주기'), again = h('button', { class: 'wz-btn' }, '처음부터');
  root.append(msg, box, h('div', { class: 'wz-row' }), btn, again); el.append(root);
  let left, A, B, round;
  const dots = (n, c) => Array.from({ length: n }, () => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${c};border:2px solid #1b1f3b;margin:1px"></span>`).join('');
  const draw = () => { box.innerHTML = `<div class="wz-bin"><b>남은 구슬 ${left}</b><div>${dots(left, '#ddd')}</div></div><div class="wz-bin"><b>형 ${A}</b><div>${dots(A, '#ffd451')}</div></div><div class="wz-bin"><b>동생 ${B}</b><div>${dots(B, '#8fd3f5')}</div></div>`; };
  const reset = () => { left = total; A = 0; B = 0; round = 0; btn.disabled = false; draw(); };
  btn.onclick = () => {
    if (left < a + b) return;
    left -= a + b; A += a; B += b; round++; draw(); speak(`${round}바퀴`);
    if (left === 0) { msg.textContent = `${round}바퀴! ${total} ÷ ${a + b} = ${round} → 형 ${a} × ${round} = ${A}, 동생 ${b} × ${round} = ${B}`; btn.disabled = true; onDone(); }
  };
  again.onclick = reset; reset();
  return { destroy() { root.remove(); } };
}
