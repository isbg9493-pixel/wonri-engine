// 뜻 조각 맞추기: 낱말을 글자 조각으로 나누고, 조각을 눌러 뜻을 뒤집은 뒤 낱말 뜻을 고르기 — 뜻 조각 나누기
// params: { words: [{ w:'등산', p:['오를 등','메 산'], m:'산에 오름', x:['산을 그림','산에서 잠'] }] }
import { h } from './index.js';
export function mount(el, { words = [] } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }), stage = h('div', { class: 'wz-col' }), found = h('div', { class: 'wz-found' });
  root.append(msg, stage, found); el.append(root);
  let k = 0;
  const show = () => {
    stage.innerHTML = '';
    if (k >= words.length) { msg.textContent = '조각 뜻만 알면 처음 보는 낱말도 풀 수 있어!'; onDone(); return; }
    const W = words[k];
    msg.textContent = `'${W.w}' 글자 조각을 하나씩 눌러 뜻을 뒤집어 봐.`;
    const row = h('div', { class: 'wz-row' });
    let open = 0;
    [...W.w].forEach((ch, i) => {
      const b = h('button', { class: 'wz-btn wz-tile' }, ch);
      b.onclick = () => {
        if (b.classList.contains('ok')) return;
        b.classList.add('ok'); b.innerHTML = `${ch}<small>${W.p[i] || ''}</small>`; speak(W.p[i] || ch);
        if (++open === W.w.length) ask();
      };
      row.append(b);
    });
    stage.append(row);
    const ask = () => {
      msg.textContent = `조각을 이어 말하면 '${W.p.join(' + ')}' … 그럼 '${W.w}'의 뜻은?`;
      const opts = h('div', { class: 'wz-row' });
      [W.m, ...(W.x || [])].sort(() => Math.random() - 0.5).forEach((t) => {
        const b = h('button', { class: 'wz-btn' }, t);
        b.onclick = () => {
          if (t === W.m) { b.classList.add('ok'); found.append(h('span', { class: 'wz-chip' }, `${W.w} = ${W.m}`)); speak(`${W.w}, ${W.m}`); k++; setTimeout(show, 700); }
          else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); msg.textContent = '조각 뜻을 다시 이어 말해 봐.'; }
        };
        opts.append(b);
      });
      stage.append(opts);
    };
  };
  show();
  return { destroy() { root.remove(); } };
}
