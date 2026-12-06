// 디딤(①) 조작 위젯 입구. 앱은 mountWidget 만 쓴다.
// 약속: mount(el, params, { onDone, speak }) → { destroy() }
//  - onDone(): 아이가 원리를 한 번 '해 봤을 때' 부른다(다음 슬라이드 버튼 열기 등)
//  - speak(text): 앱의 읽어 주기(없으면 조용히)
// 모양은 widgets.css 의 .wz-* 클래스(앱이 한 번 불러온다).
const LOADERS = {
  pairHunt: () => import('./pairHunt.js'),
  rectBuild: () => import('./rectBuild.js'),
  ruleMachine: () => import('./ruleMachine.js'),
  fracZoom: () => import('./fracZoom.js'),
  samePieces: () => import('./samePieces.js'),
  cutPaste: () => import('./cutPaste.js'),
  roundGate: () => import('./roundGate.js'),
  areaOverlap: () => import('./areaOverlap.js'),
  foldTurn: () => import('./foldTurn.js'),
  cubeStack: () => import('./cubeStack.js'),
  levelBars: () => import('./levelBars.js'),
  // 문해 (M2L)
  pieceJoin: () => import('./pieceJoin.js'),
  tapWords: () => import('./tapWords.js'),
  sortCards: () => import('./sortCards.js'),
  // 초1 (M7-2)
  tenMake: () => import('./tenMake.js'),
  // 초3 (M7-2)
  compass: () => import('./compass.js'),
  // 초4 (M7-2)
  angleDial: () => import('./angleDial.js'),
  turnFlip: () => import('./turnFlip.js'),
  // 초6 (M7-2)
  fitCount: () => import('./fitCount.js'),
  circleSlice: () => import('./circleSlice.js'),
  percentGrid: () => import('./percentGrid.js'),
  shareBeads: () => import('./shareBeads.js'),
};
export const WIDGETS = Object.keys(LOADERS);
export async function mountWidget(name, el, params = {}, opts = {}) {
  const load = LOADERS[name];
  if (!load) throw new Error('없는 위젯: ' + name);
  const mod = await load();
  const o = { onDone: () => {}, speak: () => {}, ...opts };
  let done = false;
  const onDone = () => { if (!done) { done = true; o.onDone(); } };
  return mod.mount(el, params, { onDone, speak: o.speak });
}
// 위젯 안에서 쓰는 작은 도구
export function h(tag, attrs = {}, html = '') {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => (k === 'class' ? (e.className = v) : e.setAttribute(k, v)));
  e.innerHTML = html;
  return e;
}
