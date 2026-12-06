// 몇 번 들어갈까: 막대(a)에 작은 조각(b)을 하나씩 채워 넣어 개수를 세기 — 분수÷분수 = 같은 조각으로 맞춰 세기
// params: { a:[3,4], b:[1,8] }  (a ÷ b 가 자연수가 되게)
import { h } from './index.js';
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
export function mount(el, { a = [3, 4], b = [1, 8] } = {}, { onDone, speak }) {
  const L = (a[1] * b[1]) / gcd(a[1], b[1]); // 같은 조각(공통분모)
  const A = (a[0] * L) / a[1], B = (b[0] * L) / b[1], need = A / B;
  const W = 480, cw = W / L;
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, `${a[0]}/${a[1]} 막대에 ${b[0]}/${b[1]} 조각이 몇 번 들어갈까? 단추를 눌러 채워 봐.`);
  const box = h('div'), btn = h('button', { class: 'wz-btn' }, `+ ${b[0]}/${b[1]} 조각 넣기`), again = h('button', { class: 'wz-btn' }, '처음부터');
  root.append(msg, box, h('div', { class: 'wz-row' }), btn, again); el.append(root);
  let n = 0;
  const draw = () => {
    let s = '';
    for (let i = 0; i < L; i++) s += `<rect x="${10 + i * cw}" y="10" width="${cw}" height="44" fill="${i < A ? '#ffe9a8' : '#fff'}" stroke="#1b1f3b" stroke-width="${i % (L / a[1]) === 0 ? 2.5 : 1}"/>`;
    for (let k = 0; k < n; k++) s += `<rect x="${12 + k * B * cw}" y="62" width="${B * cw - 4}" height="34" rx="6" fill="#6fe0b8" stroke="#1b1f3b" stroke-width="2"/><text x="${10 + (k + 0.5) * B * cw}" y="85" text-anchor="middle" font-size="16">${k + 1}</text>`;
    box.innerHTML = `<svg viewBox="0 0 ${W + 20} 106" width="100%" style="max-width:${W + 20}px">${s}</svg>`;
  };
  btn.onclick = () => {
    if (n >= need) return;
    n++; draw(); speak(String(n));
    if (n === need) { msg.textContent = `딱 ${need}번! 같은 조각(1/${L})으로 보면 ${A}조각 ÷ ${B}조각 = ${need}`; btn.disabled = true; onDone(); }
  };
  again.onclick = () => { n = 0; btn.disabled = false; draw(); };
  draw();
  return { destroy() { root.remove(); } };
}
