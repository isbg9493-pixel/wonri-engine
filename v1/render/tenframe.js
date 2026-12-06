// 10칸 틀 그림(문자열). 누르기·소리는 앱(화면) 쪽 일이라 여기엔 없다.
import { icon } from './icons.js';

export function tenFrameHTML({ filled = 0, mini = false, interactive = false, extra = 0 } = {}) {
  const cells = [];
  for (let i = 0; i < 10; i++) {
    const full = i < filled;
    const added = !full && i < filled + extra;
    const inner = full || added ? icon.egg(mini ? 34 : 70, added ? '#FFD45C' : '#FF9EAD') : icon.eggGhost(mini ? 34 : 70);
    const tag = interactive && !full ? 'button' : 'div';
    const label = interactive && !full ? ` aria-label="${i + 1}번째 칸"` : '';
    cells.push(`<${tag} class="tf-cell${full ? ' full' : ''}${added ? ' added' : ''}" data-i="${i}"${label}>${inner}</${tag}>`);
  }
  return `<div class="tenframe${mini ? ' mini' : ''}"><div class="tf-grid">${cells.join('')}</div></div>`;
}
