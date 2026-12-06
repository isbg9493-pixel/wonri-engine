// 평평하게 맞추기: 높은 막대에서 한 칸을 덜어 낮은 막대에 옮겨 모두 같은 높이로 — 평균은 고르게 맞춘 높이
import { h } from './index.js';
export function mount(el, { vals = [6, 2, 5, 3] } = {}, { onDone, speak }) {
  const n = vals.length, sum = vals.reduce((s, v) => s + v, 0);
  if (sum % n) vals = [...vals.slice(0, -1), vals[n - 1] + (n - (sum % n))];
  const avg = vals.reduce((s, v) => s + v, 0) / n;
  const root = h('div', { class: 'wz' }), view = h('div'), msg = h('div', { class: 'wz-msg' });
  root.append(view, msg); el.append(root);
  let cur = vals.slice(), from = null, moves = 0;
  const u = 26, top = Math.max(...vals) + 1;
  const draw = () => {
    let s = '';
    cur.forEach((v, i) => {
      for (let k = 0; k < v; k++) s += `<rect data-i="${i}" x="${20 + i * 80}" y="${20 + (top - k - 1) * u}" width="56" height="${u - 2}" rx="4" fill="${from === i ? '#ff8aa8' : '#6fe0b8'}" stroke="#1b1f3b" stroke-width="2"/>`;
      s += `<rect data-i="${i}" x="${16 + i * 80}" y="16" width="64" height="${top * u + 8}" fill="transparent"/><text x="${48 + i * 80}" y="${top * u + 48}" text-anchor="middle" font-size="18" font-family="Jua,sans-serif">${v}</text>`;
    });
    s += `<line x1="10" x2="${n * 80 + 20}" y1="${20 + (top - avg) * u - 1}" y2="${20 + (top - avg) * u - 1}" stroke="#d4536a" stroke-width="2" stroke-dasharray="6 4" opacity="${cur.every((v) => v === avg) ? 1 : 0.25}"/>`;
    view.innerHTML = `<svg viewBox="0 0 ${n * 80 + 30} ${top * u + 60}" width="${n * 80 + 30}" height="${top * u + 60}">${s}</svg>`;
    view.querySelectorAll('[data-i]').forEach((r) => (r.onclick = () => tap(+r.dataset.i)));
  };
  const tap = (i) => {
    if (from === null) { if (cur[i] > 0) { from = i; msg.textContent = '이제 낮은 막대를 눌러 한 칸 옮겨.'; } draw(); return; }
    if (i !== from) { cur[from]--; cur[i]++; moves++; }
    from = null; draw();
    if (cur.every((v) => v === avg)) { msg.textContent = `모두 ${avg}칸으로 평평해졌어! 이 높이가 평균 = (${vals.join(' + ')}) ÷ ${n} = ${avg}`; speak(`평균은 ${avg}`); onDone(); }
    else msg.textContent = `옮긴 횟수 ${moves}. 계속 평평하게!`;
  };
  msg.textContent = '높은 막대를 누르고, 낮은 막대를 눌러 한 칸씩 옮겨 봐.'; draw();
  return { destroy() { root.remove(); } };
}
