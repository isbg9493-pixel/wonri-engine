// 겹친 넓이: 세로로 a/b, 가로로 c/d 를 칠하면 겹친 칸이 곱 — 부분의 부분 (소수는 b=d=10)
import { h } from './index.js';
export function mount(el, { a = 2, b = 3, c = 3, d = 4, decimal = false } = {}, { onDone, speak }) {
  const S = 300, cw = S / b, ch = S / d;
  const name = (n, m) => (decimal ? `0.${n}` : `${n}/${m}`);
  const root = h('div', { class: 'wz' }), view = h('div'), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(view, row, msg); el.append(root);
  let st = 0;
  const draw = () => {
    let s = '';
    for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) {
      const A = st >= 1 && i < a, C = st >= 2 && j < c;
      const f = A && C ? '#ff8aa8' : A ? '#ffe38a' : C ? '#bfe6f7' : '#fff';
      s += `<rect x="${4 + i * cw}" y="${4 + j * ch}" width="${cw}" height="${ch}" fill="${f}" stroke="#1b1f3b" stroke-width="${b * d > 40 ? 1 : 1.8}"/>`;
    }
    view.innerHTML = `<svg viewBox="0 0 ${S + 8} ${S + 8}" width="${S + 8}" height="${S + 8}">${s}<rect x="4" y="4" width="${S}" height="${S}" fill="none" stroke="#1b1f3b" stroke-width="3"/></svg>`;
  };
  const b1 = h('button', { class: 'wz-btn' }, `세로로 ${name(a, b)} 칠하기`), b2 = h('button', { class: 'wz-btn', disabled: '' }, `가로로 ${name(c, d)} 칠하기`);
  b1.onclick = () => { st = 1; draw(); b2.disabled = false; msg.textContent = `전체의 ${name(a, b)}을 칠했어(노랑).`; };
  b2.onclick = () => {
    st = 2; draw();
    const val = decimal ? String(Math.round(a * c) / 100) : `${a * c}/${b * d}`;
    msg.textContent = `겹친 칸(분홍) ${a * c}칸 / 전체 ${b * d}칸 → ${name(a, b)} × ${name(c, d)} = ${val}. 1보다 작은 수끼리 곱하면 더 작아져!`;
    speak(`겹친 칸은 ${a * c}칸`); onDone();
  };
  row.append(b1, b2); msg.textContent = '두 번 칠해서 겹친 칸을 찾아 봐.'; draw();
  return { destroy() { root.remove(); } };
}
