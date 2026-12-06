// 접어 볼까, 돌려 볼까: 도형을 반으로 접거나(선대칭) 반 바퀴 돌려(점대칭) 처음 모양과 겹치는지 확인 — 위치·방향 무시하기
import { h } from './index.js';
const SHAPES = {
  '이등변삼각형': [[150, 30], [250, 210], [50, 210]],
  '평행사변형': [[100, 50], [270, 50], [210, 200], [40, 200]],
  '직사각형': [[50, 60], [250, 60], [250, 190], [50, 190]],
  '사다리꼴': [[100, 60], [200, 60], [260, 200], [40, 200]],
};
export function mount(el, { shapes = Object.keys(SHAPES) } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' }), pick = h('div', { class: 'wz-row' }), view = h('div'), row = h('div', { class: 'wz-row' }), msg = h('div', { class: 'wz-msg' });
  root.append(pick, view, row, msg); el.append(root);
  let cur = shapes[0]; const did = new Set();
  const pts = () => SHAPES[cur];
  const box = () => { const xs = pts().map((p) => p[0]), ys = pts().map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
  const same = (A, B) => { const k = (p) => p.map((v) => Math.round(v)).join(','); const s = new Set(A.map(k)); return B.every((p) => s.has(k(p))); };
  const draw = (ghost = null, ok = null) => {
    const P = (q) => q.map((p) => p.join(',')).join(' ');
    view.innerHTML = `<svg viewBox="0 0 300 240" width="300" height="240"><polygon points="${P(pts())}" fill="#ffd451" stroke="#1b1f3b" stroke-width="3"/>
      ${ghost ? `<polygon points="${P(ghost)}" fill="${ok ? '#6fe0b8' : '#ff8aa8'}" fill-opacity=".55" stroke="#1b1f3b" stroke-width="2" stroke-dasharray="6 4"/>` : ''}
      <circle cx="${box()[0]}" cy="${box()[1]}" r="4" fill="#1b1f3b"/></svg>`;
  };
  const act = (kind) => {
    const [cx, cy] = box();
    const g = kind === 'fold' ? pts().map(([x, y]) => [2 * cx - x, y]) : pts().map(([x, y]) => [2 * cx - x, 2 * cy - y]);
    const ok = same(pts(), g); draw(g, ok);
    msg.textContent = `${cur}을(를) ${kind === 'fold' ? '세로 가운데 선으로 접으면' : '가운데 점을 중심으로 반 바퀴 돌리면'} ${ok ? '처음 모양과 딱 겹쳐! ✅' : '처음 모양과 안 겹쳐. ❌'}`;
    speak(ok ? '딱 겹쳐' : '안 겹쳐');
    did.add(cur + kind); if ([...did].length >= 4) onDone();
  };
  shapes.forEach((s) => { const b = h('button', { class: 'wz-btn' }, s); b.onclick = () => { cur = s; draw(); msg.textContent = '접어 보거나 돌려 봐.'; }; pick.append(b); });
  const f = h('button', { class: 'wz-btn' }, '반으로 접기 📄'), t = h('button', { class: 'wz-btn' }, '반 바퀴 돌리기 ↻');
  f.onclick = () => act('fold'); t.onclick = () => act('turn'); row.append(f, t);
  msg.textContent = '도형을 골라 접어 보고, 돌려 봐. (네 번 해 보기)'; draw();
  return { destroy() { root.remove(); } };
}
