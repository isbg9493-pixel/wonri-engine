// 규칙 기계: □를 넣어 ○를 모으고 규칙(○ = □ × k + m)을 맞히기 — 차이 = 변화
import { h } from './index.js';
export function mount(el, { k = 3, m = 1 } = {}, { onDone, speak }) {
  const f = (x) => k * x + m;
  const rule = (a, b) => (b ? `○ = □ × ${a} + ${b}` : `○ = □ × ${a}`);
  const root = h('div', { class: 'wz' });
  const pad = h('div', { class: 'wz-row' }), tbl = h('table', { class: 'wz-table' }), msg = h('div', { class: 'wz-msg' }), choose = h('div', { class: 'wz-row' });
  root.append(h('div', {}, '⚙️ □에 넣을 수를 눌러 봐'), pad, tbl, msg, choose); el.append(root);
  const seen = [];
  const render = () => { tbl.innerHTML = `<tr><th>□</th>${seen.map((x) => `<td>${x}</td>`).join('')}</tr><tr><th>○</th>${seen.map((x) => `<td>${f(x)}</td>`).join('')}</tr>`; };
  for (let x = 1; x <= 9; x++) {
    const b = h('button', { class: 'wz-btn' }, String(x));
    b.onclick = () => {
      if (!seen.includes(x)) { seen.push(x); seen.sort((a, c) => a - c); }
      b.classList.add('on'); render(); speak(`${x}을 넣었더니 ${f(x)}이 나왔어`);
      msg.textContent = `${x} → ${f(x)}`;
      if (seen.length >= 3 && !choose.childElementCount) ask();
    };
    pad.append(b);
  }
  const ask = () => {
    msg.textContent = '기계 안의 규칙은 어느 것일까?';
    const opts = [rule(k, m), rule(k + 1, m ? m - 1 : 1), rule(1, f(1) - 1), rule(k, m + 1)];
    [...new Set(opts)].sort(() => Math.random() - 0.5).forEach((r) => {
      const b = h('button', { class: 'wz-btn' }, r);
      b.onclick = () => {
        if (r === rule(k, m)) { b.classList.add('ok'); msg.textContent = `맞아! □가 1 늘 때 ○는 ${k}씩 늘어(× ${k})${m ? `, 처음에 ${m}이 더 붙어 있어` : ''}.`; onDone(); }
        else { b.classList.add('no'); msg.textContent = '표에서 □가 1 늘 때 ○가 얼마씩 느는지 봐.'; }
      };
      choose.append(b);
    });
  };
  render();
  return { destroy() { root.remove(); } };
}
