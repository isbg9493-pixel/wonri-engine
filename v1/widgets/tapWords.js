// 낱말 누르기: 문장에서 정해진 낱말을 눌러 고르기
//  mode 'cut'  — 꾸미는 말을 눌러 지우면 문장 뼈대만 남음 (문장 뼈대 찾기)
//  mode 'find' — 단서 낱말을 찾아 누르면 숨은 뜻이 드러남 (단서 모으기)
// params: { mode, items: [{ t:'키가 작은 동생이 공을 찼다.', pick:[0,1], goal:'동생이 공을 찼다.' }] }  pick = 눌러야 할 낱말 번호(띄어쓰기 기준)
import { h } from './index.js';
export function mount(el, { mode = 'cut', items = [] } = {}, { onDone, speak }) {
  const root = h('div', { class: 'wz' });
  const msg = h('div', { class: 'wz-msg' }), line = h('div', { class: 'wz-row wz-words' }), goal = h('div', { class: 'wz-goal' });
  root.append(msg, line, goal); el.append(root);
  let k = 0;
  const show = () => {
    line.innerHTML = ''; goal.textContent = '';
    if (k >= items.length) { msg.textContent = mode === 'cut' ? '꾸미는 말을 빼도 뜻의 뼈대는 그대로야!' : '단서를 모으면 글에 쓰이지 않은 것도 알 수 있어!'; onDone(); return; }
    const it = items[k], need = new Set(it.pick);
    msg.textContent = mode === 'cut' ? '꾸미는 말을 눌러서 빼 봐. 누가·무엇을·어찌했나만 남기기!' : (it.q || '단서가 되는 낱말을 모두 찾아 눌러 봐.');
    let left = need.size;
    it.t.split(' ').forEach((w, i) => {
      const b = h('button', { class: 'wz-word' }, w);
      b.onclick = () => {
        if (b.classList.contains('ok') || b.classList.contains('cut')) return;
        if (need.has(i)) {
          b.classList.add(mode === 'cut' ? 'cut' : 'ok');
          if (--left === 0) {
            goal.innerHTML = `${mode === 'cut' ? '🦴 뼈대' : '💡 그래서'}: <b>${it.goal}</b>`; speak(it.goal);
            k++; setTimeout(show, 1800);
          }
        } else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); msg.textContent = mode === 'cut' ? '그건 뼈대라서 빼면 안 돼!' : '그 낱말은 단서가 아니야. 다시 찾아봐.'; }
      };
      line.append(b);
    });
  };
  show();
  return { destroy() { root.remove(); } };
}
