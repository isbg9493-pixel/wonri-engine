// 짝꿍 찾기: 두 카드를 골라 곱하면 딱 떨어지는 수(100의 배수)가 되는 짝을 모두 찾기 — 쉬운 수로 바꾸기
import { h } from './index.js';
export function mount(el, { cards = [25, 4, 125, 8, 50, 2, 20, 5] } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' }), found = h('div', { class: 'wz-found' });
  const again = h('button', { class: 'wz-btn' }, '다시 섞기');
  root.append(row, msg, found, again); el.append(root);
  let used, sel;
  const reset = () => {
    used = new Set(); sel = null; found.innerHTML = ''; msg.textContent = '두 장을 골라 곱해 봐!';
    row.innerHTML = '';
    cards.map((v, i) => [v, i]).sort(() => Math.random() - 0.5).forEach(([v, i]) => {
      const b = h('button', { class: 'wz-btn', 'data-i': i }, String(v));
      b.onclick = () => pick(i, b);
      row.append(b);
    });
  };
  const pick = (i, b) => {
    if (used.has(i)) return;
    if (sel === null) { sel = [i, b]; b.classList.add('on'); return; }
    if (sel[0] === i) { b.classList.remove('on'); sel = null; return; }
    const [j, bj] = sel; sel = null; bj.classList.remove('on');
    const p = cards[i] * cards[j];
    if (p % 100 === 0) {
      used.add(i); used.add(j);
      [b, bj].forEach((x) => { x.classList.add('ok'); x.disabled = true; });
      found.append(h('span', { class: 'wz-chip' }, `${cards[j]} × ${cards[i]} = ${p}`));
      msg.textContent = `딱 떨어지는 ${p}!`; speak(`${cards[j]} 곱하기 ${cards[i]}는 ${p}!`);
      if (used.size === cards.length) { msg.textContent = '짝꿍을 모두 찾았어! 이런 짝을 먼저 묶으면 계산이 쉬워져.'; onDone(); }
      else if (!canPair()) msg.textContent = '남은 카드끼리는 짝이 안 돼. 다시 섞어 볼까?';
    } else {
      [b, bj].forEach((x) => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); });
      msg.textContent = `${cards[j]} × ${cards[i]} = ${p} … 딱 떨어지지 않네.`;
    }
  };
  const canPair = () => { const r = cards.map((v, i) => [v, i]).filter(([, i]) => !used.has(i)); return r.some(([a], x) => r.some(([b], y) => x < y && (a * b) % 100 === 0)); };
  again.onclick = reset; reset();
  return { destroy() { root.remove(); } };
}
