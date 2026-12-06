// 초2 엔진 전용 유형 (M7-2) — 5칸 계단 ③드릴·④응용 재료. 유형 id 'x.{이름}'
// 원리: 자리마다 10배(백·천) · 도형은 변과 꼭짓점 수로 · 자 = 1cm가 몇 번 · 100cm = 1m
//       · 몇 배 = 같은 묶음이 몇 번 · 시계 = 긴바늘 한 칸 5분 · 기준을 정해 나누기 · 표 = 세어 정리
import { mc, nOpts, opts, randInt, pick, table, svgText as T, COL } from '../render/kit2.js';
import { josa } from '../template.js';
const J = (w, j) => w + josa(w, j);

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const so = (ans, ds) => opts(ans, [...new Set(ds.map(String))].filter((x) => x !== ans && !/NaN|undefined|-\d/.test(x)));
const clk = (h, m) => `${h}시${m ? ` ${m}분` : ''}`;

// 자: 0부터 n cm, 물건이 s~e
function ruler(s, e, n = 12) {
  const W = 30 + n * 34;
  let g = `<rect x="15" y="60" width="${n * 34 + 10}" height="44" fill="${COL.SUN}" fill-opacity=".35" stroke="${COL.INK}" stroke-width="2"/>`;
  for (let i = 0; i <= n; i++) g += `<line x1="${20 + i * 34}" y1="60" x2="${20 + i * 34}" y2="78" stroke="${COL.INK}" stroke-width="2"/>${T(20 + i * 34, 98, i, { size: 14 })}`;
  g += `<rect x="${20 + s * 34}" y="22" width="${(e - s) * 34}" height="26" rx="6" fill="${COL.BERRY}" stroke="${COL.INK}" stroke-width="2"/>`;
  return svg(W + 10, 110, g);
}
// 아날로그 시계
function clockSVG(h, m) {
  const c = 90, R = 76;
  let g = `<circle cx="${c}" cy="${c}" r="${R}" fill="#fff" stroke="${COL.INK}" stroke-width="4"/>`;
  for (let i = 1; i <= 12; i++) { const a = (i * 30 * Math.PI) / 180; g += T(c + 58 * Math.sin(a), c - 58 * Math.cos(a) + 6, i, { size: 16 }); }
  for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, l = i % 5 ? 4 : 8; g += `<line x1="${c + (R - l) * Math.sin(a)}" y1="${c - (R - l) * Math.cos(a)}" x2="${c + R * Math.sin(a)}" y2="${c - R * Math.cos(a)}" stroke="${COL.INK}" stroke-width="${i % 5 ? 1 : 2}"/>`; }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
  g += `<line x1="${c}" y1="${c}" x2="${c + 38 * Math.sin(ha)}" y2="${c - 38 * Math.cos(ha)}" stroke="${COL.INK}" stroke-width="7" stroke-linecap="round"/>`;
  g += `<line x1="${c}" y1="${c}" x2="${c + 62 * Math.sin(ma)}" y2="${c - 62 * Math.cos(ma)}" stroke="${COL.BERRY}" stroke-width="4" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="5" fill="${COL.INK}"/>`;
  return svg(180, 180, g);
}
const SHAPES = [['삼각형', 3], ['사각형', 4], ['오각형', 5], ['육각형', 6]];
const ITEMS = [['🍎', '빨강', '과일'], ['🍓', '빨강', '과일'], ['🍌', '노랑', '과일'], ['🍋', '노랑', '과일'], ['🚗', '빨강', '탈것'], ['🚌', '노랑', '탈것'], ['🚲', '파랑', '탈것'], ['🧢', '파랑', '옷'], ['👕', '파랑', '옷'], ['🧣', '빨강', '옷']];

export function gen(type) {
  // ---------- 세 자리 수 · 네 자리 수 ----------
  if (type === 'threeDigit') {
    if (Math.random() < 0.5) {
      const n = randInt(101, 989), st = pick([1, 10, 100]), seq = [0, 1, 2].map((i) => n + st * i), ans = n + st * 3;
      if (ans > 999) return gen(type);
      return mc({ type, desc: `threeDigit:skip${n}+${st}`, answer: ans, text: `뛰어 세어 봐.<br>${seq.join(' → ')} → ?`, say: `${seq.join(', ')} 다음 수는?`, visual: big(`얼마씩 커지지?`), options: nOpts(ans, [n + st * 4, ans + (st === 100 ? 10 : 100), ans - st, ans + 1], { min: 100, max: 1999 }), hint: '바뀌는 자리를 찾아봐. 백·십·일 중 어느 자리가 1씩 커져?', hint3: `${st}씩 커져`, sentence: `${st}씩 뛰어 세면 ${ans}` });
    }
    const n = randInt(111, 999), ds = String(n).split('').map(Number), p = randInt(0, 2);
    if (!ds[p]) return gen(type);
    const ans = ds[p] * 10 ** (2 - p);
    return mc({ type, desc: `threeDigit:place${n}:${p}`, answer: ans, text: `<span class="em">${n}</span>에서 숫자 ${J(String(ds[p]), '이')} 나타내는 값은? (${['백', '십', '일'][p]}의 자리)`, say: `${n}에서 ${['백', '십', '일'][p]}의 자리 숫자 ${ds[p]}는 얼마를 나타낼까?`, visual: table([['백', '십', '일'], ds]), options: nOpts(ans, [ds[p], ds[p] * 10, ds[p] * 100].filter((x) => x !== ans), { min: 1, max: 999 }), hint: '백의 자리 숫자는 100이 몇 개, 십의 자리 숫자는 10이 몇 개.', hint3: `${['100', '10', '1'][p]}이 ${ds[p]}개`, sentence: `${['100', '10', '1'][p]}이 ${ds[p]}개 = ${ans}` });
  }
  if (type === 'fourDigit') {
    const a = randInt(1, 9), b = randInt(0, 9), c = randInt(0, 9), d = randInt(0, 9), n = a * 1000 + b * 100 + c * 10 + d;
    const k = randInt(0, 2);
    if (k === 0) return mc({ type, desc: `fourDigit:make${n}`, answer: n, text: `1000이 ${a}개, 100이 ${b}개, 10이 ${c}개, 1이 ${d}개인 수는?`, say: `천이 ${a}개, 백이 ${b}개, 십이 ${c}개, 일이 ${d}개인 수는?`, visual: table([['천', '백', '십', '일'], [a, b, c, d]]), options: nOpts(n, [a * 1000 + c * 100 + b * 10 + d, d * 1000 + c * 100 + b * 10 + a, n + 1000], { min: 1000, max: 9999 }), hint: '천·백·십·일 자리에 차례로 숫자를 써.', hint3: `${a} ${b} ${c} ${d}`, sentence: `${n}` });
    if (k === 1) { const st = pick([1000, 100, 10]), ans = n + st * 2; if (ans > 9999) return gen(type); return mc({ type, desc: `fourDigit:skip${n}+${st}`, answer: ans, text: `${n}에서 ${st}씩 두 번 뛰어 세면?`, say: `${n}에서 ${st}씩 두 번 뛰어 세면?`, visual: big(`${st}씩`), options: nOpts(ans, [n + st, n + st * 3, ans + (st === 10 ? 100 : 10)], { min: 1000, max: 9999 }), hint: `${st}의 자리 숫자가 하나씩 커져.`, hint3: `${n} → ${n + st} → ?`, sentence: `${n} → ${n + st} → ${ans}` }); }
    const m = n + pick([-1, 1]) * pick([1, 10, 100]); if (m < 1000 || m > 9999 || m === n) return gen(type);
    const ans = n > m ? '>' : '<';
    return mc({ type, desc: `fourDigit:cmp${n},${m}`, answer: ans, text: `<span class="em">${n}</span> ○ <span class="em">${m}</span> — 알맞은 기호는?`, say: `${n}과 ${m}을 비교해 봐.`, visual: big('천의 자리부터 차례로'), options: so(ans, ['>', '<', '=']), hint: '높은 자리부터 비교해. 같으면 다음 자리로!', hint3: '처음으로 다른 자리를 찾아', sentence: `${n} ${ans} ${m}` });
  }
  // ---------- 여러 가지 도형 ----------
  if (type === 'shapeParts') {
    const [nm, k] = pick(SHAPES), what = pick(['변', '꼭짓점']);
    if (Math.random() < 0.35) {
      const [n2, k2] = pick(SHAPES.filter((s) => s[0] !== nm)), ans = k + k2;
      return mc({ type, desc: `shapeParts:${nm}+${n2}`, answer: ans, text: `${nm}과 ${n2}의 ${what}은 모두 몇 개?`.replace(`${nm}과`, J(nm, '과')), say: `${nm}과 ${n2}의 ${what}을 모두 더하면?`, visual: big(`${nm} ${k}개 · ${n2} ?개`), options: nOpts(ans, [k * k2, ans + 1, ans - 1, k + k2 + 2], { min: 1, max: 40 }), hint: `도형 이름의 숫자가 ${what}의 수야.`, hint3: `${k} + ${k2}`, sentence: `${k} + ${k2} = ${ans}` });
    }
    return mc({ type, desc: `shapeParts:${nm}:${what}`, answer: k, text: `${nm}의 ${what}은 몇 개?`, say: `${nm}의 ${what}은 몇 개일까?`, visual: big(nm), options: nOpts(k, [k + 1, k - 1, 0, 2 * k], { min: 0, max: 12 }), hint: '삼·사·오·육 — 이름 속 숫자가 변과 꼭짓점의 수야.', hint3: `${nm} → ${k}`, sentence: `${nm}의 ${what}: ${k}개` });
  }
  // ---------- 길이 재기 ----------
  if (type === 'cmRuler') {
    const s = Math.random() < 0.5 ? 0 : randInt(1, 4), L = randInt(2, 7), e = s + L;
    return mc({ type, desc: `cmRuler:${s}-${e}`, answer: L, text: '빨간 막대의 길이는 몇 cm일까?', say: '자로 잰 빨간 막대의 길이는 몇 센티미터일까?', visual: ruler(s, e), options: nOpts(L, [e, s, L + 1], { min: 1, max: 12 }), hint: s ? '0에서 시작하지 않았어! 1cm가 몇 번 들어가는지 세어 봐.' : '0부터 막대 끝까지 1cm가 몇 번?', hint3: s ? `${e} − ${s}` : `끝 눈금 ${e}`, sentence: `${s}부터 ${e}까지 1cm가 ${L}번 → ${L}cm` });
  }
  if (type === 'mCm') {
    const k = randInt(0, 2);
    if (k === 0) { const m = randInt(1, 5), c = randInt(1, 99), ans = m * 100 + c; return mc({ type, desc: `mCm:to${m}m${c}`, answer: ans, text: `<span class="em">${m}m ${c}cm</span>는 몇 cm?`, say: `${m}미터 ${c}센티미터는 몇 센티미터?`, visual: big('1m = 100cm'), options: nOpts(ans, [m * 10 + c, m + c, m * 1000 + c], { min: 1, max: 9999 }), hint: '1m 안에 1cm가 100개.', hint3: `${m} × 100 + ${c}`, sentence: `${m}m ${c}cm = ${ans}cm` }); }
    if (k === 1) { const n = randInt(101, 599); if (n % 100 === 0) return gen(type); const ans = `${Math.floor(n / 100)}m ${n % 100}cm`; return mc({ type, desc: `mCm:from${n}`, answer: ans, text: `<span class="em">${n}cm</span>는 몇 m 몇 cm?`, say: `${n}센티미터는 몇 미터 몇 센티미터?`, visual: big('100cm = 1m'), options: so(ans, [`${Math.floor(n / 10)}m ${n % 10}cm`, `${Math.floor(n / 100) + 1}m ${n % 100}cm`, `${n % 100}m ${Math.floor(n / 100)}cm`]), hint: '100cm씩 묶어 봐.', hint3: `${n} = ${Math.floor(n / 100) * 100} + ${n % 100}`, sentence: `${n}cm = ${ans}` }); }
    const a = randInt(1, 3), b = randInt(10, 60), c = randInt(1, 3), d = randInt(10, 39), sub = Math.random() < 0.4 && a * 100 + b > c * 100 + d && b >= d;
    const r = sub ? a * 100 + b - (c * 100 + d) : a * 100 + b + c * 100 + d;
    if (r % 100 === 0) return gen(type);
    const ans = `${Math.floor(r / 100)}m ${r % 100}cm`;
    return mc({ type, desc: `mCm:${sub ? 'sub' : 'add'}`, answer: ans, text: `<span class="em">${a}m ${b}cm ${sub ? '−' : '+'} ${c}m ${d}cm</span> = ?`, say: `${a}미터 ${b}센티미터 ${sub ? '빼기' : '더하기'} ${c}미터 ${d}센티미터는?`, visual: big('m는 m끼리, cm는 cm끼리'), options: so(ans, [`${Math.floor(r / 100) + 1}m ${r % 100}cm`, `${Math.floor(r / 100)}m ${(r % 100 + 10) % 100}cm`, `${sub ? a - c : a + c}m ${sub ? b + d : b + d + 10}cm`]), hint: '같은 단위끼리 계산해.', hint3: `m: ${a} ${sub ? '−' : '+'} ${c}, cm: ${b} ${sub ? '−' : '+'} ${d}`, sentence: `= ${ans}` });
  }
  // ---------- 곱셈: 몇 배 ----------
  if (type === 'timesWord') {
    const a = randInt(2, 9), k = randInt(2, 6), it = pick(['연필', '구슬', '사탕', '딱지']), ans = a * k;
    return mc({ type, desc: `timesWord:${a}x${k}`, answer: ans, text: `동생은 ${J(it, '을')} ${a}개 가졌고, 나는 동생의 <span class="em">${k}배</span>를 가졌어. 나는 몇 개?`, say: `동생은 ${it} ${a}개, 나는 동생의 ${k}배야. 나는 몇 개일까?`, visual: big(`${a}개씩 ${k}묶음`), options: nOpts(ans, [a + k, ans + a, ans - a], { min: 1, max: 81 }), hint: `${k}배는 ${a}를 ${k}번 더한 것.`, hint3: `${a} × ${k}`, sentence: `${a}의 ${k}배 = ${a} × ${k} = ${ans}` });
  }
  // ---------- 시각과 시간 ----------
  if (type === 'clockRead') {
    const h = randInt(1, 12), m = randInt(0, 11) * 5, ans = clk(h, m);
    return mc({ type, desc: `clockRead:${h}:${m}`, answer: ans, text: '시계가 나타내는 시각은?', say: '시계를 보고 몇 시 몇 분인지 골라 봐.', visual: clockSVG(h, m), options: so(ans, [clk(h, (m + 5) % 60), clk(m ? Math.floor(m / 5) || 12 : h % 12 + 1, h * 5 % 60), clk(h % 12 + 1, m), clk(h, (60 + m - 10) % 60)]), hint: '짧은바늘로 시, 긴바늘로 분. 긴바늘이 숫자 1을 가리키면 5분!', hint3: `긴바늘 숫자 ${m / 5 || 12} → ${m}분`, sentence: `${ans}` });
  }
  if (type === 'timeAfter') {
    const k = randInt(0, 1);
    if (k === 0) { const h = randInt(1, 10), m = randInt(0, 11) * 5, d = randInt(1, 5) * 10, t = h * 60 + m + d, ans = clk(Math.floor(t / 60), t % 60); return mc({ type, desc: `timeAfter:${h}:${m}+${d}`, answer: ans, text: `<span class="em">${clk(h, m)}</span>에서 <span class="em">${d}분</span> 뒤는 몇 시 몇 분?`, say: `${clk(h, m)}에서 ${d}분 뒤는?`, visual: clockSVG(h, m), options: so(ans, [clk(h, m + d), clk(Math.floor(t / 60) + 1, t % 60), clk(Math.floor(t / 60), (t % 60 + 10) % 60)].filter((x) => !/ [6-9]\d분| \d{3}분/.test(x))), hint: '60분이 되면 1시간이야.', hint3: `${m}분 + ${d}분`, sentence: `${clk(h, m)} + ${d}분 = ${ans}` }); }
    const w = randInt(1, 4), dd = randInt(0, 6), ans = w * 7 + dd;
    return mc({ type, desc: `timeAfter:week${w}d${dd}`, answer: ans, text: `${w}주일 ${dd ? `${dd}일` : ''}은 모두 며칠?`.replace(' 은', '은'), say: `${w}주일 ${dd ? dd + '일' : ''}은 며칠일까?`, visual: big('1주일 = 7일'), options: nOpts(ans, [w * 10 + dd, w + dd, ans + 7], { min: 1, max: 60 }), hint: '1주일은 7일.', hint3: `7 × ${w}${dd ? ` + ${dd}` : ''}`, sentence: `${w}주일${dd ? ` ${dd}일` : ''} = ${ans}일` });
  }
  // ---------- 분류하기 · 표와 그래프 ----------
  if (type === 'classifyCount') {
    const items = [...Array(8)].map(() => pick(ITEMS)), key = randInt(1, 2), val = pick([...new Set(items.map((x) => x[key]))]);
    const ans = items.filter((x) => x[key] === val).length;
    return mc({ type, desc: `classify:${items.map((x) => x[0]).join('')}:${val}`, answer: ans, text: `${key === 1 ? '색깔을' : '종류를'} 기준으로 나누면 '${val}'은 몇 개일까?`, say: `${key === 1 ? '색깔을' : '종류를'} 기준으로 나눌 때 ${val}은 몇 개일까?`, visual: `<div class="bigtext" style="letter-spacing:4px">${items.map((x) => x[0]).join('')}</div>`, options: nOpts(ans, [ans + 1, ans - 1, 8 - ans].filter((x) => x >= 0 && x !== ans), { min: 0, max: 8 }), hint: '하나씩 세면서 표시를 해 두면 두 번 세지 않아.', hint3: `${val}만 골라 세어 봐`, sentence: `${val}: ${ans}개` });
  }
  if (type === 'tableTotal') {
    const names = ['봄', '여름', '가을', '겨울'], v = names.map(() => randInt(2, 9)), tot = v.reduce((s, x) => s + x, 0), i = randInt(0, 3);
    if (Math.random() < 0.5) return mc({ type, desc: `tableTotal:sum${v}`, answer: tot, text: '좋아하는 계절을 조사한 표야. 조사한 학생은 모두 몇 명?', say: '표를 보고 조사한 학생이 모두 몇 명인지 구해 봐.', visual: table([['계절', ...names, '합계'], ['학생 수(명)', ...v, '?']]), options: nOpts(tot, [tot + 1, tot - 1, tot + 10], { min: 1, max: 60 }), hint: '네 칸을 모두 더해.', hint3: v.join(' + '), sentence: `${v.join(' + ')} = ${tot}명` });
    const vv = v.map((x, k) => (k === i ? '?' : x));
    return mc({ type, desc: `tableTotal:miss${v}:${i}`, answer: v[i], text: `좋아하는 계절을 조사한 표야. ${names[i]}을 좋아하는 학생은 몇 명?`.replace(`${names[i]}을`, J(names[i], '을')), say: `합계를 보고 ${names[i]}을 좋아하는 학생 수를 구해 봐.`, visual: table([['계절', ...names, '합계'], ['학생 수(명)', ...vv, tot]]), options: nOpts(v[i], [tot, v[i] + 1, v[i] - 1], { min: 1, max: 60 }), hint: '합계에서 아는 수를 빼.', hint3: `${tot} − ${v.filter((_, k) => k !== i).join(' − ')}`, sentence: `${names[i]}: ${v[i]}명` });
  }
  throw new Error('e2x: 없는 유형 ' + type);
}

export const TYPES = {
  threeDigit: ['sense', 'base'], fourDigit: ['sense', 'base'], shapeParts: ['shape', 'sameShape'],
  cmRuler: ['sense', 'base'], mCm: ['sense', 'base'], timesWord: ['area', 'times'],
  clockRead: ['change', 'base'], timeAfter: ['change', 'base'], classifyCount: ['logic', 'picture'], tableTotal: ['logic', 'picture'],
};
