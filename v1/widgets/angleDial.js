// 각도 돌리기: 변 하나를 15°씩(또는 5°씩) 돌려 목표 각을 만들기 — 각 = 돌아간 양, 직각 90°·일직선 180° 기준 잡기
// params: { target: 120 }
import { h } from './index.js';
export function mount(el, { target = 120 } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }, `변을 돌려서 ${target}°를 만들어 봐.`);
  const pic = h('div'), out = h('div', { class: 'wz-goal' }), row = h('div', { class: 'wz-row' });
  const bs = [['↺ 15°', 15], ['↺ 5°', 5], ['↻ 5°', -5], ['↻ 15°', -15]].map(([t, d]) => { const b = h('button', { class: 'wz-btn' }, t); b.onclick = () => turn(d); return b; });
  row.append(...bs); root.append(msg, pic, out, row); el.append(root);
  let deg = 30;
  const turn = (d) => { deg = Math.max(0, Math.min(180, deg + d)); draw(); };
  const draw = () => {
    const cx = 160, cy = 170, r = 140, a = (deg * Math.PI) / 180, ax = cx + r * Math.cos(-a), ay = cy + r * Math.sin(-a);
    const ar = 44, px = cx + ar * Math.cos(-a), py = cy + ar * Math.sin(-a);
    let marks = '';
    for (let t = 0; t <= 180; t += 10) { const k = (t * Math.PI) / 180, l = t % 90 === 0 ? 16 : t % 30 === 0 ? 10 : 5; marks += `<line x1="${cx + (r + 4) * Math.cos(-k)}" y1="${cy + (r + 4) * Math.sin(-k)}" x2="${cx + (r + 4 + l) * Math.cos(-k)}" y2="${cy + (r + 4 + l) * Math.sin(-k)}" stroke="#8a8fa8" stroke-width="2"/>`; }
    pic.innerHTML = `<svg viewBox="0 0 320 200" width="100%" style="max-width:340px">${marks}
      <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#1b1f3b" stroke-width="6" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="#ff8aa8" stroke-width="6" stroke-linecap="round"/>
      ${deg ? `<path d="M${cx + ar} ${cy} A${ar} ${ar} 0 0 0 ${px} ${py}" fill="none" stroke="#d4536a" stroke-width="4"/>` : ''}
      ${deg === 90 ? `<rect x="${cx}" y="${cy - 22}" width="22" height="22" fill="none" stroke="#1b1f3b" stroke-width="2"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="6" fill="#1b1f3b"/></svg>`;
    const tag = deg === 90 ? ' (직각)' : deg === 180 ? ' (일직선)' : deg < 90 ? ' (예각: 직각보다 작아)' : ' (둔각: 직각보다 커)';
    out.innerHTML = `<b>${deg}°</b>${tag}`;
    if (deg === target) { msg.textContent = `${target}° 완성! 직각(90°)에서 ${Math.abs(target - 90)}° ${target >= 90 ? '더' : '덜'} 돌았어.`; speak(`${target}도 완성`); onDone(); }
  };
  draw();
  return { destroy() { root.remove(); } };
}
