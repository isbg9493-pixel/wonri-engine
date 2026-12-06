// 카드 나누기: 문장 카드를 알맞은 상자로 보내기 (지붕/기둥, 사실/의견 등)
// params: { bins: ['🏠 지붕','🏛️ 기둥'], cards: [{ t:'…', b:0, why:'…' }], end:'다 나눴어!' }
import { h } from './index.js';
export function mount(el, { bins = [], cards = [], end = '다 나눴어!' } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, '카드를 하나씩 보고 알맞은 상자 단추를 눌러 봐.');
  const card = h('div', { class: 'wz-card' }), btns = h('div', { class: 'wz-row' }), boxes = h('div', { class: 'wz-bins' });
  root.append(msg, card, btns, boxes); el.append(root);
  const cols = bins.map((name) => { const c = h('div', { class: 'wz-bin' }, `<b>${name}</b>`); boxes.append(c); return c; });
  const deck = cards.slice().sort(() => Math.random() - 0.5);
  let k = 0;
  const show = () => {
    btns.innerHTML = '';
    if (k >= deck.length) { card.textContent = ''; msg.textContent = end; speak(end); onDone(); return; }
    const c = deck[k];
    card.textContent = c.t;
    bins.forEach((name, i) => {
      const b = h('button', { class: 'wz-btn' }, name);
      b.onclick = () => {
        if (i === c.b) { cols[i].append(h('div', { class: 'wz-chip' }, c.t)); msg.textContent = c.why || '맞아!'; k++; show(); }
        else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); msg.textContent = c.why ? '다시 생각해 봐. ' + (c.hint || '') : '다시 생각해 봐.'; }
      };
      btns.append(b);
    });
  };
  show();
  return { destroy() { root.remove(); } };
}
