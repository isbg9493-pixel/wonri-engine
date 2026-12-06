// 직사각형 만들기: n칸을 가로 w칸씩 늘어놓아 직사각형이 되는 모양을 모두 찾기 — 곱 = 직사각형, 약수 = 변의 길이
import { h } from './index.js';
export function mount(el, { n = 12 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const pad = h('div', { class: 'wz-row' }), view = h('div'), msg = h('div', { class: 'wz-msg' }), found = h('div', { class: 'wz-found' });
  root.append(h('div', {}, `네모 <b>${n}칸</b>을 가로 몇 칸씩 놓을까?`), pad, view, msg, found); el.append(root);
  const need = new Set(); for (let i = 1; i * i <= n; i++) if (n % i === 0) need.add(Math.min(i, n / i));
  const got = new Set();
  const draw = (w) => {
    const rows = Math.ceil(n / w), c = Math.max(14, Math.min(34, Math.floor(300 / Math.max(w, rows))));
    let s = '';
    for (let k = 0; k < n; k++) { const x = (k % w) * c, y = Math.floor(k / w) * c; s += `<rect x="${x + 2}" y="${y + 2}" width="${c - 2}" height="${c - 2}" rx="3" fill="${n % w ? (Math.floor(k / w) === rows - 1 ? '#ff8aa8' : '#ffd451') : '#6fe0b8'}" stroke="#1b1f3b" stroke-width="1.5"/>`; }
    view.innerHTML = `<svg viewBox="0 0 ${w * c + 4} ${rows * c + 4}" width="${w * c + 4}" height="${rows * c + 4}">${s}</svg>`;
    if (n % w) { msg.textContent = `가로 ${w}칸씩 놓으면 마지막 줄이 ${n % w}칸 모자라. 직사각형이 안 돼.`; return; }
    const key = Math.min(w, n / w);
    const isNew = !got.has(key); got.add(key);
    msg.textContent = `${w} × ${n / w} = ${n} 직사각형!${isNew ? '' : ' (이미 찾은 모양을 돌린 거야)'}`;
    speak(`${w} 곱하기 ${n / w}는 ${n}`);
    if (isNew) found.append(h('span', { class: 'wz-chip' }, `${key} × ${n / key}`));
    if ([...need].every((k) => got.has(k))) { msg.textContent += ` 모든 모양을 찾았어! 변의 길이들이 ${n}의 약수야.`; onDone(); }
  };
  for (let w = 1; w <= n; w++) { const b = h('button', { class: 'wz-btn' }, String(w)); b.onclick = () => draw(w); pad.append(b); }
  msg.textContent = '숫자를 눌러 봐.';
  return { destroy() { root.remove(); } };
}
