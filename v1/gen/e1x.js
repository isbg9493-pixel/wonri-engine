// 초1 엔진 전용 유형 (M7-2) — 5칸 계단 ③드릴·④응용 재료. 유형 id 'x.{이름}'
// 1학년은 글을 막 읽는 단계 → 그림을 크게, 문장은 짧게, say 로 읽어 준다.
// 원리: 수는 차례(몇째) · 하나 더/하나 덜 · 모양은 생김새(굴러가나·쌓이나·뾰족한가) · 더하기 = 모으기, 빼기 = 덜어 내기
//       · 10을 먼저 만들기 · 견주기는 한쪽 끝을 맞추고 · 둘씩 짝 지으면 짝수 · 긴바늘 12는 '정각', 6은 '30분'
import { mc, nOpts, opts, randInt, pick, svgText as T, COL } from '../render/kit2.js';
import { josa } from '../template.js';
const J = (w, j) => w + josa(w, j);

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const so = (ans, ds) => opts(ans, [...new Set(ds.map(String))].filter((x) => x !== ans && !/NaN|undefined|-\d/.test(x)));
const EMO = ['🍎', '🍓', '🐟', '🚗', '⭐', '🐥', '🎈', '🍪'];
const row = (e, n, sz = 34) => `<div class="bigtext" style="font-size:${sz}px;letter-spacing:4px">${e.repeat(n) || '　'}</div>`;
const SH3 = [['상자 모양', '📦', '평평한 면이 있어서 잘 쌓을 수 있어요'], ['둥근기둥 모양', '🥫', '눕히면 굴러가고, 세우면 쌓을 수 있어요'], ['공 모양', '⚽', '어느 쪽으로도 잘 굴러가요']];
const SH2 = [['△ 모양', '뾰족한 곳이 3군데'], ['□ 모양', '뾰족한 곳이 4군데'], ['○ 모양', '뾰족한 곳이 없고 둥글어요']];
const ORD = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];

function clockSVG(h, m) {
  const c = 90, R = 76;
  let g = `<circle cx="${c}" cy="${c}" r="${R}" fill="#fff" stroke="${COL.INK}" stroke-width="4"/>`;
  for (let i = 1; i <= 12; i++) { const a = (i * 30 * Math.PI) / 180; g += T(c + 58 * Math.sin(a), c - 58 * Math.cos(a) + 6, i, { size: 17 }); }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
  g += `<line x1="${c}" y1="${c}" x2="${c + 38 * Math.sin(ha)}" y2="${c - 38 * Math.cos(ha)}" stroke="${COL.INK}" stroke-width="7" stroke-linecap="round"/>`;
  g += `<line x1="${c}" y1="${c}" x2="${c + 62 * Math.sin(ma)}" y2="${c - 62 * Math.cos(ma)}" stroke="${COL.BERRY}" stroke-width="4" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="5" fill="${COL.INK}"/>`;
  return svg(180, 180, g);
}

export function gen(type) {
  // ---------- 9까지의 수: 몇째 ----------
  if (type === 'ordinal') {
    const n = randInt(5, 9), k = randInt(1, n), e = pick(['🐥', '🐰', '🐢', '🐶']), fromLeft = Math.random() < 0.6;
    const pos = fromLeft ? k : n + 1 - k, ans = ORD[k - 1];
    const cells = [...Array(n)].map((_, i) => (i === pos - 1 ? `<span style="display:inline-block;border:3px solid ${COL.BERRY};border-radius:12px">${e}</span>` : e)).join(' ');
    return mc({
      type, desc: `ordinal:${n}:${pos}:${fromLeft}`, answer: ans,
      text: `동그라미 친 동물은 ${fromLeft ? '왼쪽' : '오른쪽'}에서 몇째일까?`, say: `동그라미 친 동물은 ${fromLeft ? '왼쪽' : '오른쪽'}에서부터 세면 몇째일까?`,
      visual: `<div class="bigtext" style="font-size:32px">${cells}</div>`,
      options: so(ans, [ORD[k] || ORD[k - 2], ORD[Math.max(0, k - 2)], ORD[(n - k)] || ORD[0], ORD[Math.min(8, k + 1)]]),
      hint: `${fromLeft ? '왼쪽' : '오른쪽'} 끝부터 첫째, 둘째, 셋째… 하고 세어 봐.`, hint3: `${fromLeft ? '왼쪽' : '오른쪽'}부터 손가락으로 짚어 가며`,
      sentence: `${fromLeft ? '왼쪽' : '오른쪽'}에서 ${ans}`,
    });
  }
  if (type === 'between') {
    const max = pick([9, 50, 100]), k = randInt(0, 2);
    if (k === 0) { const a = randInt(1, max - 2), ans = a + 1; return mc({ type, desc: `between:${a}~${a + 2}`, answer: ans, text: `<span class="em">${a}</span>와 <span class="em">${a + 2}</span> 사이에 있는 수는?`.replace(`${a}</span>와`, `${a}</span>${josa(String(a), '와')}`), say: `${a}과 ${a + 2} 사이에 있는 수는?`, visual: big(`${a} , □ , ${a + 2}`), options: nOpts(ans, [a, a + 2, a + 3], { min: 0, max: 101 }), hint: '수를 차례로 세어 봐. 가운데 빈 자리!', hint3: `${a} 다음 수`, sentence: `${a}, ${ans}, ${a + 2}` }); }
    const a = randInt(2, max - 1), up = k === 1, ans = up ? a + 1 : a - 1;
    return mc({ type, desc: `between:${a}:${up}`, answer: ans, text: `<span class="em">${a}</span>보다 1 ${up ? '큰' : '작은'} 수는?`, say: `${a}보다 1 ${up ? '큰' : '작은'} 수는?`, visual: big(up ? `${a} → □` : `□ → ${a}`), options: nOpts(ans, [up ? a - 1 : a + 1, a, up ? a + 10 : a - 10].filter((x) => x >= 0), { min: 0, max: 101 }), hint: up ? '하나 더 세면 돼.' : '하나 거꾸로 세면 돼.', hint3: up ? `${a} 다음` : `${a} 바로 앞`, sentence: `${a}보다 1 ${up ? '큰' : '작은'} 수는 ${ans}` });
  }
  // ---------- 여러 가지 모양 ----------
  if (type === 'shape3d') {
    const [nm, e, d] = pick(SH3);
    if (Math.random() < 0.5) return mc({ type, desc: `shape3d:${nm}`, answer: nm, text: `${d}. 어떤 모양일까?`, say: `${d}. 어떤 모양일까?`, visual: big('📦 🥫 ⚽'), options: so(nm, SH3.map((s) => s[0])), hint: '굴러가는지, 쌓을 수 있는지 생각해 봐.', hint3: nm === '공 모양' ? '어느 쪽으로도 굴러가' : nm === '상자 모양' ? '평평한 면만 있어' : '평평한 면 + 둥근 면', sentence: `${d} → ${nm}` });
    const it = pick([['주사위', '상자 모양'], ['필통', '상자 모양'], ['풀', '둥근기둥 모양'], ['음료수 캔', '둥근기둥 모양'], ['구슬', '공 모양'], ['수박', '공 모양']]);
    return mc({ type, desc: `shape3d:obj${it[0]}`, answer: it[1], text: `${J(it[0], '은')} 어떤 모양일까?`, say: `${it[0]}은 어떤 모양일까?`, visual: big('📦 🥫 ⚽'), options: so(it[1], SH3.map((s) => s[0])), hint: `${it[0]}을 떠올려 봐. 굴러가? 쌓여?`, hint3: it[1], sentence: `${it[0]} → ${it[1]}` });
  }
  if (type === 'shape2d') {
    const [nm, d] = pick(SH2);
    return mc({ type, desc: `shape2d:${nm}`, answer: nm, text: `${d}. 어떤 모양일까?`, say: `${d}. 어떤 모양일까?`, visual: big('△ □ ○'), options: so(nm, SH2.map((s) => s[0])), hint: '뾰족한 곳을 세어 봐.', hint3: d, sentence: `${d} → ${nm}` });
  }
  // ---------- 덧셈과 뺄셈 (9까지) ----------
  if (type === 'add9' || type === 'sub9') {
    const e = pick(EMO);
    if (type === 'add9') {
      const a = randInt(1, 6), b = randInt(1, 9 - a), ans = a + b;
      return mc({ type, desc: `add9:${a}+${b}`, answer: ans, text: `<span class="em">${a} + ${b}</span> = ?`, say: `${a} 더하기 ${b}는?`, visual: `${row(e, a)}${row(e, b)}`, options: nOpts(ans, [ans + 1, ans - 1, a, b], { min: 0, max: 18 }), hint: '두 줄을 모아서 모두 세어 봐.', hint3: `${a}에서 ${b}만큼 이어 세기`, sentence: `${a} + ${b} = ${ans}` });
    }
    const a = randInt(3, 9), b = randInt(1, a - 1), ans = a - b;
    return mc({ type, desc: `sub9:${a}-${b}`, answer: ans, text: `<span class="em">${a} − ${b}</span> = ?`, say: `${a} 빼기 ${b}는?`, visual: row(e, ans) + `<div class="bigtext" style="font-size:34px;opacity:.35;text-decoration:line-through">${e.repeat(b)}</div>`, options: nOpts(ans, [ans + 1, ans - 1, a, b].filter((x) => x !== ans), { min: 0, max: 18 }), hint: `${a}개에서 ${b}개를 덜어 내고 남은 걸 세어 봐.`, hint3: `${a}에서 거꾸로 ${b}번`, sentence: `${a} − ${b} = ${ans}` });
  }
  if (type === 'addThree') {
    const a = randInt(1, 9), b = 10 - a, c = randInt(1, 9), order = Math.random() < 0.5 ? [a, c, b] : [a, b, c], ans = 10 + c;
    return mc({ type, desc: `addThree:${order}`, answer: ans, text: `<span class="em">${order.join(' + ')}</span> = ?`, say: `${order.join(' 더하기 ')}는?`, visual: big(`${a} + ${b} = 10 을 먼저!`), options: nOpts(ans, [ans + 1, ans - 1, a + c, ans + 10], { min: 2, max: 30 }), hint: '더해서 10이 되는 두 수를 먼저 찾아.', hint3: `${a} + ${b} = 10, 10 + ${c}`, sentence: `${a} + ${b} = 10, 10 + ${c} = ${ans}` });
  }
  // ---------- 비교하기 ----------
  if (type === 'compareLen') {
    const n = 3, L = [...new Set([...Array(8)].map(() => randInt(2, 9)))].slice(0, n);
    if (L.length < n) return gen(type);
    const names = ['가', '나', '다'], long = Math.random() < 0.5, i = L.indexOf(long ? Math.max(...L) : Math.min(...L)), ans = names[i];
    const sameStart = Math.random() < 0.6;
    const off = names.map(() => (sameStart ? 0 : randInt(0, 3)));
    const g = L.map((l, k) => `${T(18, 34 + k * 44, names[k], { size: 18 })}<rect x="${40 + off[k] * 24}" y="${18 + k * 44}" width="${l * 24}" height="22" rx="8" fill="${[COL.SKY, COL.SUN, COL.LEAF][k]}" stroke="${COL.INK}" stroke-width="2"/>`).join('');
    return mc({ type, desc: `compareLen:${L}:${off}:${long}`, answer: ans, text: `가장 ${long ? '긴' : '짧은'} 것은?`, say: `가, 나, 다 가운데 가장 ${long ? '긴' : '짧은'} 것은?`, visual: svg(40 + 14 * 24, 150, g), options: so(ans, names), hint: sameStart ? '왼쪽 끝이 맞춰져 있어. 오른쪽 끝을 봐.' : '끝이 맞춰져 있지 않아! 막대의 길이 자체를 견줘 봐.', hint3: `${names[i]}의 길이가 가장 ${long ? '길어' : '짧아'}`, sentence: `가장 ${long ? '긴' : '짧은'} 것은 ${ans}` });
  }
  if (type === 'compareMore') {
    const a = randInt(2, 9), b = randInt(2, 9);
    if (a === b) return gen(type);
    const e = pick(EMO), more = Math.random() < 0.5, ans = (more ? a > b : a < b) ? '위' : '아래';
    return mc({ type, desc: `compareMore:${a},${b}:${more}`, answer: ans, text: `위와 아래 중 더 ${more ? '많은' : '적은'} 쪽은?`, say: `위와 아래 중 더 ${more ? '많은' : '적은'} 쪽은 어디일까?`, visual: `${row(e, a, 30)}${row(e, b, 30)}`, options: so(ans, ['위', '아래', '같아요']), hint: '하나씩 짝을 지어 봐. 짝이 없이 남는 쪽이 더 많아.', hint3: `위 ${a}개, 아래 ${b}개`, sentence: `위 ${a}, 아래 ${b} → ${ans}` });
  }
  // ---------- 100까지의 수 ----------
  if (type === 'evenOdd') {
    const n = randInt(2, 30), ans = n % 2 ? '홀수' : '짝수';
    return mc({ type, desc: `evenOdd:${n}`, answer: ans, text: `<span class="em">${n}</span>${josa(String(n), '은')} 짝수일까, 홀수일까?`, say: `${n}은 짝수일까 홀수일까?`, visual: n <= 12 ? row('🍪', n, 28) : big('둘씩 짝 지어 보기'), options: so(ans, ['짝수', '홀수']), hint: '둘씩 짝을 지어 봐. 하나가 남으면 홀수!', hint3: `일의 자리 숫자 ${n % 10}`, sentence: `${n}은 ${ans}` });
  }
  // ---------- 모양과 시각 ----------
  if (type === 'clockHalf') {
    const h = randInt(1, 12), half = Math.random() < 0.5, ans = `${h}시${half ? ' 30분' : ''}`;
    return mc({ type, desc: `clockHalf:${h}:${half}`, answer: ans, text: '몇 시일까?', say: '시계를 보고 몇 시인지 골라 봐.', visual: clockSVG(h, half ? 30 : 0), options: so(ans, [`${h}시${half ? '' : ' 30분'}`, `${h % 12 + 1}시${half ? ' 30분' : ''}`, `${(h + 10) % 12 + 1}시${half ? ' 30분' : ''}`]), hint: half ? '긴바늘이 6을 가리키면 30분. 짧은바늘은 두 숫자 사이에 있어 — 앞 숫자가 시!' : '긴바늘이 12를 가리키면 "몇 시 정각". 짧은바늘이 가리키는 숫자가 시.', hint3: half ? `짧은바늘: ${h}과 ${h % 12 + 1} 사이` : `짧은바늘: ${h}`, sentence: ans });
  }
  throw new Error('e1x: 없는 유형 ' + type);
}

export const TYPES = {
  ordinal: ['sense', 'base'], between: ['sense', 'base'], shape3d: ['shape', 'sameShape'], shape2d: ['shape', 'sameShape'],
  add9: ['sense', 'split'], sub9: ['sense', 'split'], addThree: ['sense', 'easyNum'],
  compareLen: ['logic', 'picture'], compareMore: ['logic', 'picture'], evenOdd: ['sense', 'split'], clockHalf: ['change', 'base'],
};
