// 10 만들기: 10칸 틀에 빨간 점 a개가 있어. 빈칸을 눌러 파란 점으로 채우면 a + □ = 10 — 10을 먼저 만들면 덧셈이 쉬워진다
// params: { a: 7 }
import { h } from './index.js';
export function mount(el, { a = 7 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, `빨간 점이 ${a}개 있어. 빈칸을 눌러서 10을 만들어 봐!`);
  const grid = h('div'), out = h('div', { class: 'wz-goal' });
  root.append(msg, grid, out); el.append(root);
  let b = 0;
  const draw = () => {
    grid.innerHTML = `<div style="display:grid;grid-template-columns:repeat(5,56px);gap:6px;justify-content:center">${[...Array(10)].map((_, i) =>
      `<button class="wz-cell" data-i="${i}" style="width:56px;height:56px;border:3px solid #1b1f3b;border-radius:12px;background:#fff;font-size:30px">${i < a ? '🔴' : i < a + b ? '🔵' : ''}</button>`).join('')}</div>`;
    out.innerHTML = `<b>${a} + ${b}${a + b === 10 ? ' = 10' : ''}</b>`;
    grid.querySelectorAll('button').forEach((bt) => bt.onclick = () => { const i = +bt.dataset.i; if (i >= a + b && a + b < 10) { b++; draw(); if (a + b === 10) { msg.textContent = `${a}와 ${b}는 10을 만드는 짝꿍! ${a} + ${b} = 10`; speak(`${a} 더하기 ${b}는 10`); onDone(); } } });
  };
  draw();
  return { destroy() { root.remove(); } };
}
