// 울타리와 문지기: 수를 올림·버림·반올림하면 어느 울타리로 가는지 공이 굴러가며 보여 준다 — 기준 잡기
import { h } from './index.js';
export function mount(el, { n = 236, unit = 10 } = {}, { onDone, speak }) {
  const lo = Math.floor(n / unit) * unit, hi = lo + unit, W = 480, pad = 40;
  const x = (v) => pad + ((v - lo) / (hi - lo)) * (W - 2 * pad);
  const root = h('div', { class: 'wz' }), view = h('div'), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(view, row, msg); el.append(root);
  let ticks = '';
  for (let k = 0; k <= 10; k++) { const v = lo + (unit / 10) * k; ticks += `<line x1="${x(v)}" y1="${k % 5 ? 64 : 56}" x2="${x(v)}" y2="${k % 5 ? 76 : 84}" stroke="#1b1f3b" stroke-width="${k % 5 ? 2 : 3}"/>`; }
  view.innerHTML = `<svg viewBox="0 0 ${W} 120" width="${W}" height="120">
    <rect x="${x(lo) - 6}" y="20" width="12" height="60" fill="#6fe0b8" stroke="#1b1f3b" stroke-width="2"/><rect x="${x(hi) - 6}" y="20" width="12" height="60" fill="#6fe0b8" stroke="#1b1f3b" stroke-width="2"/>
    <line x1="${pad}" y1="70" x2="${W - pad}" y2="70" stroke="#1b1f3b" stroke-width="3"/>${ticks}
    <line x1="${x(lo + unit / 2)}" y1="30" x2="${x(lo + unit / 2)}" y2="70" stroke="#d4536a" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="${x(lo + unit / 2)}" y="24" text-anchor="middle" font-size="14" font-family="Jua,sans-serif" fill="#d4536a">문지기(반)</text>
    <text x="${x(lo)}" y="108" text-anchor="middle" font-size="18" font-family="Jua,sans-serif">${lo}</text><text x="${x(hi)}" y="108" text-anchor="middle" font-size="18" font-family="Jua,sans-serif">${hi}</text>
    <g id="ball" class="wz-move" style="transform:translateX(${x(n)}px)"><circle cx="0" cy="58" r="11" fill="#ff8aa8" stroke="#1b1f3b" stroke-width="2.5"/><text x="0" y="40" text-anchor="middle" font-size="16" font-family="Jua,sans-serif">${n}</text></g></svg>`;
  const ball = view.querySelector('#ball'), tried = new Set();
  const go = (mode) => {
    const to = mode === '올림' ? hi : mode === '버림' ? lo : Math.round(n / unit) * unit;
    ball.style.transform = `translateX(${x(to)}px)`;
    setTimeout(() => { ball.style.transform = `translateX(${x(n)}px)`; }, 1500);
    const why = mode === '올림' ? '조금이라도 넘었으니 위 울타리로!' : mode === '버림' ? '넘친 건 버리고 아래 울타리로!' : `문지기 숫자가 ${Math.floor((n % unit) / (unit / 10))} → ${to === hi ? '5 이상이라 위로' : '4 이하라 아래로'}`;
    msg.textContent = `${mode}: ${n} → ${to} (${why})`; speak(`${mode}하면 ${to}`);
    tried.add(mode); if (tried.size === 3) onDone();
  };
  ['올림', '버림', '반올림'].forEach((m) => { const b = h('button', { class: 'wz-btn' }, m); b.onclick = () => go(m); row.append(b); });
  msg.textContent = `${n}은 ${lo}와 ${hi} 두 울타리 사이에 있어. 세 버튼을 모두 눌러 봐.`;
  return { destroy() { root.remove(); } };
}
