// 같은 조각으로 자르기: 분모가 다른 두 분수를 같은 크기 조각으로 다시 잘라 모으기 — 쪼개고 붙이기
import { h } from './index.js';
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export function mount(el, { a = [1, 3], b = [1, 4] } = {}, { onDone, speak }) {
  const L = a[1] * b[1] / gcd(a[1], b[1]);
  const root = h('div', { class: 'wz' });
  const view = h('div'), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(view, row, msg); el.append(root);
  const bar = (num, den, color, y, label) => {
    const W = 420, cw = W / den; let s = '';
    for (let i = 0; i < den; i++) s += `<rect x="${70 + i * cw}" y="${y}" width="${cw}" height="44" fill="${i < num ? color : '#fff'}" stroke="#1b1f3b" stroke-width="${den > 12 ? 1.5 : 2.5}"/>`;
    return s + `<text x="10" y="${y + 30}" font-size="22" font-family="Jua,sans-serif">${label}</text>`;
  };
  const step = (st) => {
    let s = '';
    if (st === 0) s = bar(a[0], a[1], '#ffd451', 4, `${a[0]}/${a[1]}`) + bar(b[0], b[1], '#6fe0b8', 64, `${b[0]}/${b[1]}`);
    if (st >= 1) { const na = a[0] * L / a[1], nb = b[0] * L / b[1]; s = bar(na, L, '#ffd451', 4, `${na}/${L}`) + bar(nb, L, '#6fe0b8', 64, `${nb}/${L}`); }
    if (st === 2) { const na = a[0] * L / a[1], nb = b[0] * L / b[1]; let t = ''; const cw = 420 / L; for (let i = 0; i < L; i++) t += `<rect x="${70 + i * cw}" y="124" width="${cw}" height="44" fill="${i < na ? '#ffd451' : i < na + nb ? '#6fe0b8' : '#fff'}" stroke="#1b1f3b" stroke-width="1.5"/>`; s += t + `<text x="10" y="154" font-size="22" font-family="Jua,sans-serif">${na + nb}/${L}</text>`; }
    view.innerHTML = `<svg viewBox="0 0 500 ${st === 2 ? 172 : 112}" width="500" height="${st === 2 ? 172 : 112}">${s}</svg>`;
  };
  const cut = h('button', { class: 'wz-btn' }, `둘 다 ${L}조각으로 ✂️`), sum = h('button', { class: 'wz-btn', disabled: '' }, '조각 모으기 ➕');
  cut.onclick = () => { step(1); sum.disabled = false; msg.textContent = `이제 두 막대 조각 크기가 똑같아(1/${L}). 조각 수만 세면 돼!`; speak('이제 조각 크기가 똑같아'); };
  sum.onclick = () => { step(2); const t = a[0] * L / a[1] + b[0] * L / b[1]; msg.textContent = `${a[0]}/${a[1]} + ${b[0]}/${b[1]} = ${t}/${L}`; speak(`모두 ${L}분의 ${t}`); onDone(); };
  row.append(cut, sum); msg.textContent = '조각 크기가 달라서 그냥은 더할 수 없어.'; step(0);
  return { destroy() { root.remove(); } };
}
