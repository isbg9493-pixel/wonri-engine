// 눈금 바꾸기: 분수 막대 조각을 쪼개거나 합쳐도 칠한 크기는 그대로 — 약분·통분 = 몇 배
import { h } from './index.js';
export function mount(el, { n = 2, d = 3, maxD = 24 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const view = h('div'), label = h('div', { class: 'wz-msg', style: 'font-size:28px' }), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(view, label, row, msg); el.append(root);
  let k = 1, moves = 0;
  const draw = () => {
    const D = d * k, N = n * k, W = 480, cw = W / D;
    let s = ''; for (let i = 0; i < D; i++) s += `<rect x="${4 + i * cw}" y="4" width="${cw}" height="70" fill="${i < N ? '#ff8aa8' : '#fff'}" stroke="#1b1f3b" stroke-width="${D > 16 ? 1.5 : 2.5}"/>`;
    s += `<rect x="4" y="4" width="${N * cw}" height="70" fill="none" stroke="#1b1f3b" stroke-width="5"/>`;
    view.innerHTML = `<svg viewBox="0 0 ${W + 8} 78" width="${W + 8}" height="78">${s}</svg>`;
    label.textContent = `${N}/${D}`;
    split.disabled = d * k * 2 > maxD; split3.disabled = d * k * 3 > maxD; join.disabled = k === 1;
  };
  const act = (nk) => { k = nk; moves++; draw(); speak(`${d * k}분의 ${n * k}`); msg.textContent = '조각 수는 바뀌었는데, 칠한 크기(굵은 테두리)는 그대로야!'; if (moves >= 2) onDone(); };
  const split = h('button', { class: 'wz-btn' }, '조각을 둘로 ✂️'), split3 = h('button', { class: 'wz-btn' }, '조각을 셋으로 ✂️'), join = h('button', { class: 'wz-btn' }, '처음으로 🔍');
  split.onclick = () => act(k * 2); split3.onclick = () => act(k * 3); join.onclick = () => act(1);
  row.append(split, split3, join);
  msg.textContent = '조각을 쪼개 봐.'; draw();
  return { destroy() { root.remove(); } };
}
