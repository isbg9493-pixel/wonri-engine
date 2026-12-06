// 초5 2학기 엔진 전용 유형 — 5칸 계단 ③드릴·④응용 재료
// 원리: 기준 잡기(울타리·문지기) · 부분의 부분 = 겹친 넓이 · 위치·방향 무시하기 · 10×10 판 · 층 × 바닥 · 평평하게 맞추기
import { josa } from '../template.js';
import { mc, nOpts, opts, fOpts, fracHTML, randInt, pick, gcd, table, svgText as T, COL, shuffle } from '../render/kit2.js';

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const simp = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const dec = (x) => String(Math.round(x * 1e6) / 1e6);

// 수직선 위 범위 그림: 시작·끝 점(● 포함, ○ 안 포함)
function rangeLine(a, b, incA, incB, from, to) {
  const W = 520, pad = 30, x = (v) => pad + ((v - from) / (to - from)) * (W - 2 * pad);
  let s = `<line x1="${pad - 10}" y1="40" x2="${W - pad + 10}" y2="40" stroke="${COL.INK}" stroke-width="3"/>`;
  for (let v = from; v <= to; v++) s += `<line x1="${x(v)}" y1="33" x2="${x(v)}" y2="47" stroke="${COL.INK}" stroke-width="2"/>` + T(x(v), 72, v, { size: 15 });
  if (a != null && b != null) s += `<line x1="${x(a)}" y1="40" x2="${x(b)}" y2="40" stroke="${COL.BERRY}" stroke-width="8"/>`;
  [[a, incA], [b, incB]].forEach(([v, inc]) => { if (v != null) s += `<circle cx="${x(v)}" cy="40" r="9" fill="${inc ? COL.BERRY : '#fff'}" stroke="${COL.INK}" stroke-width="3"/>`; });
  return svg(W, 84, s);
}

// 넓이 겹치기 그림: 세로로 b칸 중 a칸, 가로로 d칸 중 c칸 → 겹친 칸
function overlap(a, b, c, d, { cell = 0 } = {}) {
  const S = 240, cw = S / b, ch = S / d;
  let s = '';
  for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) {
    const inA = i < a, inC = j < c;
    const f = inA && inC ? COL.BERRY : inA ? COL.SUN : inC ? COL.SKY : '#fff';
    s += `<rect x="${4 + i * cw}" y="${4 + j * ch}" width="${cw}" height="${ch}" fill="${f}" fill-opacity="${inA && inC ? 1 : 0.55}" stroke="${COL.INK}" stroke-width="1.5"/>`;
  }
  return svg(S + 8, S + 8, s + `<rect x="4" y="4" width="${S}" height="${S}" fill="none" stroke="${COL.INK}" stroke-width="3"/>`);
}

// 직육면체(쌓기나무) 겨냥도: 가로 a, 세로 b, 높이 c
function cuboid(a, b, c, { u = 26 } = {}) {
  const dx = u * 0.5, dy = u * 0.4, W = a * u + b * dx + 20, H = c * u + b * dy + 20, ox = 10, oy = 10 + b * dy;
  let s = '';
  for (let z = 0; z < c; z++) for (let y = b - 1; y >= 0; y--) for (let x = 0; x < a; x++) {
    const X = ox + x * u + y * dx, Y = oy + (c - 1 - z) * u - y * dy;
    if (y === 0) s += `<rect x="${X}" y="${Y}" width="${u}" height="${u}" fill="${COL.SUN}" stroke="${COL.INK}" stroke-width="1.5"/>`;
    if (z === c - 1) s += `<polygon points="${X},${Y} ${X + dx},${Y - dy} ${X + dx + u},${Y - dy} ${X + u},${Y}" fill="#FFE9A8" stroke="${COL.INK}" stroke-width="1.5"/>`;
    if (x === a - 1) s += `<polygon points="${X + u},${Y} ${X + u + dx},${Y - dy} ${X + u + dx},${Y - dy + u} ${X + u},${Y + u}" fill="#E8C46A" stroke="${COL.INK}" stroke-width="1.5"/>`;
  }
  return svg(W + 10, H + 10, s);
}

const RANGE_WORD = { ge: '이상', le: '이하', gt: '초과', lt: '미만' };

export function gen(type) {
  // ---------- 수의 범위와 어림하기 ----------
  if (type === 'rangeIn') {
    const a = randInt(10, 60), w = randInt(3, 6), b = a + w;
    const lo = pick(['ge', 'gt']), hi = pick(['le', 'lt']);
    const inR = (v) => (lo === 'ge' ? v >= a : v > a) && (hi === 'le' ? v <= b : v < b);
    const ins = []; for (let v = a - 3; v <= b + 3; v++) if (inR(v)) ins.push(v);
    const ans = pick(ins);
    const outs = [a - 1, b + 1, a - 2, b + 2]; if (!inR(a)) outs.unshift(a); if (!inR(b)) outs.unshift(b);
    return mc({
      type, desc: `rangeIn:${a}${lo}${b}${hi}:${ans}`, answer: ans,
      text: `<span class="em">${a} ${RANGE_WORD[lo]} ${b} ${RANGE_WORD[hi]}</span>인 수는?`, say: `${a} ${RANGE_WORD[lo]} ${b} ${RANGE_WORD[hi]}인 수를 골라 봐.`,
      visual: rangeLine(a, b, lo === 'ge', hi === 'le', a - 3, b + 3),
      options: opts(ans, outs.filter((v) => !inR(v)).slice(0, 3)),
      hint: '이상·이하는 울타리 기둥도 안(●), 초과·미만은 기둥은 밖(○)!',
      hint3: `${a}${lo === 'ge' ? '은 들어가고' : '은 빠지고'}, ${b}${hi === 'le' ? '는 들어가' : '는 빠져'}.`,
      sentence: `${ans}${josa(ans,'은')} ${a} ${RANGE_WORD[lo]} ${b} ${RANGE_WORD[hi]}`
    });
  }
  if (type === 'rangeCount') {
    const a = randInt(10, 50), b = a + randInt(4, 12);
    const lo = pick(['ge', 'gt']), hi = pick(['le', 'lt']);
    const ans = b - a + 1 - (lo === 'gt' ? 1 : 0) - (hi === 'lt' ? 1 : 0);
    return mc({
      type, desc: `rangeCount:${a}${lo}${b}${hi}`, answer: ans,
      text: `<span class="em">${a} ${RANGE_WORD[lo]} ${b} ${RANGE_WORD[hi]}</span>인 자연수는 모두 몇 개?`, say: `${a} ${RANGE_WORD[lo]} ${b} ${RANGE_WORD[hi]}인 자연수는 몇 개일까?`,
      visual: rangeLine(a, b, lo === 'ge', hi === 'le', a - 1, b + 1),
      options: nOpts(ans, [b - a + 1, b - a, b - a - 1, b - a + 2].filter((v) => v !== ans && v > 0), { min: 1, max: 99 }),
      hint: '울타리 두 기둥이 들어가는지(●) 빠지는지(○)부터 확인해.',
      hint3: `${a}부터 ${b}까지는 ${b - a + 1}개. 빠지는 기둥을 빼면?`,
      sentence: `${b - a + 1}${lo === 'gt' ? ' − 1' : ''}${hi === 'lt' ? ' − 1' : ''} = ${ans}개`
    });
  }
  if (type === 'roundUpDown') {
    const [place, unit] = pick([['십', 10], ['백', 100]]);
    let n = randInt(unit === 10 ? 101 : 1001, unit === 10 ? 989 : 9899);
    if (n % unit === 0) n += randInt(1, unit - 1);
    const mode = pick(['올림', '버림', '반올림']);
    const up = Math.ceil(n / unit) * unit, down = Math.floor(n / unit) * unit, rd = Math.round(n / unit) * unit;
    const ans = mode === '올림' ? up : mode === '버림' ? down : rd;
    const digit = Math.floor((n % unit) / (unit / 10));
    return mc({
      type, desc: `roundUpDown:${n}${mode}${unit}`, answer: ans,
      text: `<span class="em">${n}</span>${josa(n,'을')} <span class="em">${mode}</span>하여 ${place}의 자리까지 나타내면?`, say: `${n}을 ${mode}하여 ${place}의 자리까지 나타내면 얼마일까?`,
      visual: big(`${down} ← ${n} → ${up}`),
      options: opts(ans, [up, down, up + unit, down - unit, Math.round(n / (unit * 10)) * unit * 10].filter((v) => v !== ans && v > 0)),
      hint: mode === '올림' ? '조금이라도 남으면 위 울타리로!' : mode === '버림' ? '남는 건 버리고 아래 울타리로!' : '바로 아래 자리 숫자가 문지기: 5 이상이면 위로, 4 이하면 아래로.',
      hint3: mode === '반올림' ? `문지기 숫자는 ${digit}이야.` : `${down}과 ${up} 사이에 있어.`,
      sentence: `${n} → ${mode} → ${ans}`
    });
  }

  // ---------- 분수의 곱셈 ----------
  if (type === 'fracOfWhole') {
    const b = randInt(3, 9), a = randInt(1, b - 1), k = randInt(2, 9), N = b * k, ans = a * k;
    if (gcd(a, b) !== 1) return gen(type);
    const thing = pick(['사탕', '구슬', '색종이', '쿠키']);
    return mc({
      type, desc: `fracOfWhole:${N},${a}/${b}`, answer: ans,
      text: `${thing} <span class="em">${N}개</span>의 <span class="em">${a}/${b}</span>${josa(a+'/'+b,'은')} 몇 개?`, say: `${thing} ${N}개의 ${b}분의 ${a}는 몇 개일까?`,
      visual: big(`${N} × ${fracHTML(`${a}/${b}`)}`),
      options: nOpts(ans, [k, N - ans, a * b, ans + k], { min: 1, max: 99 }),
      hint: `${N}개를 ${b}묶음으로 똑같이 나누면 한 묶음은?`,
      hint3: `한 묶음 ${k}개, 그중 ${a}묶음`,
      sentence: `${N} ÷ ${b} × ${a} = ${ans}`
    });
  }
  if (type === 'fracTimesFrac') {
    const b = randInt(2, 6), d = randInt(2, 6), a = randInt(1, b - 1), c = randInt(1, d - 1);
    const ans = simp(a * c, b * d);
    return mc({
      type, desc: `fracTimesFrac:${a}/${b}x${c}/${d}`, answer: ans,
      text: `<span class="em">${a}/${b} × ${c}/${d}</span> = ?`, say: `${b}분의 ${a} 곱하기 ${d}분의 ${c}는 얼마일까?`,
      visual: overlap(a, b, c, d),
      options: fOpts(ans, [simp(a + c, b + d), simp(a * c, b + d), simp(a * d, b * c), simp(a * c + 1, b * d)].filter((v) => v !== ans)),
      hint: '정사각형을 세로로, 가로로 나눠서 겹친 칸(빨강)을 세어 봐.',
      hint3: `전체 ${b * d}칸 중 겹친 칸 ${a * c}칸`,
      sentence: `${a}/${b} × ${c}/${d} = ${a * c}/${b * d}${ans !== `${a * c}/${b * d}` ? ` = ${ans}` : ''}`
    });
  }
  if (type === 'fracBigSmall') {
    const n = randInt(6, 30), b = randInt(2, 7), a = randInt(1, 2 * b);
    if (a === b) return gen(type);
    const ans = a < b ? '작다' : '크다';
    return mc({
      type, desc: `fracBigSmall:${n}x${a}/${b}`, answer: ans,
      text: `<span class="em">${n} × ${a}/${b}</span>${josa(a+'/'+b,'은')} ${n}보다 클까, 작을까?`, say: `${n} 곱하기 ${b}분의 ${a}는 ${n}보다 클까 작을까?`,
      visual: big(`${fracHTML(`${a}/${b}`)} ${a < b ? '< 1' : '> 1'}`),
      options: opts(ans, ['크다', '작다', '같다'].filter((v) => v !== ans)),
      hint: '곱하는 수가 1보다 작으면 일부만, 1보다 크면 더 많이!',
      hint3: `${a}/${b}${josa(a+'/'+b,'은')} 1보다 ${a < b ? '작아' : '커'}.`,
      sentence: `${a}/${b} ${a < b ? '< 1 → 원래보다 작아져' : '> 1 → 원래보다 커져'}`
    });
  }

  // ---------- 합동과 대칭 ----------
  if (type === 'congrSide') {
    const sides = shuffle([randInt(4, 9), randInt(5, 11), randInt(6, 13)]);
    const A = ['ㄱㄴ', 'ㄴㄷ', 'ㄱㄷ'], Bn = ['ㄹㅁ', 'ㅁㅂ', 'ㄹㅂ'];
    const i = randInt(0, 2), ans = sides[i];
    return mc({
      type, desc: `congrSide:${sides}:${i}`, answer: ans,
      text: `삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이야(ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ). 변 <span class="em">${Bn[i]}</span>의 길이는?`,
      say: `두 삼각형은 합동이야. 변 ${Bn[i]}의 길이는 몇 센티미터일까?`,
      visual: table([['변', ...A], ['길이(cm)', ...sides]]),
      options: opts(ans, sides.filter((v, j) => j !== i).concat([ans + 1])),
      hint: '겹쳐 보면 짝꿍(대응변)끼리 딱 포개져. 돌아가 있어도 상관없어(방향 무시!).',
      hint3: `${Bn[i]}의 짝꿍은 ${A[i]}`,
      sentence: `${Bn[i]} = ${A[i]} = ${ans}cm`
    });
  }
  if (type === 'symAxes') {
    const [name, n] = pick([['정삼각형', 3], ['정사각형', 4], ['정오각형', 5], ['정육각형', 6], ['직사각형', 2], ['마름모', 2], ['이등변삼각형', 1], ['정팔각형', 8]]);
    return mc({
      type, desc: `symAxes:${name}`, answer: n,
      text: `<span class="em">${name}</span>의 대칭축은 몇 개?`, say: `${name}의 대칭축은 몇 개일까?`,
      visual: big(name),
      options: nOpts(n, [n * 2, n + 1, n - 1, 0].filter((v) => v !== n && v >= 0), { min: 0, max: 16 }),
      hint: '반으로 접어서 딱 겹치는 선을 모두 찾아.',
      hint3: n >= 3 && name.startsWith('정') ? '정다각형은 변의 수만큼 대칭축이 있어.' : '가로·세로·대각선으로 접어 보며 확인해.',
      sentence: `${name}: 대칭축 ${n}개`
    });
  }
  if (type === 'pointSym') {
    const yes = ['평행사변형', '직사각형', '정사각형', '마름모', '정육각형'], no = ['정삼각형', '이등변삼각형', '정오각형', '사다리꼴', '직각삼각형'];
    const ans = pick(yes);
    return mc({
      type, desc: `pointSym:${ans}`, answer: ans,
      text: '반 바퀴(180°) 돌렸을 때 처음 모양과 똑같이 겹치는 도형(점대칭도형)은?', say: '반 바퀴 돌렸을 때 처음 모양과 똑같이 겹치는 도형을 골라 봐.',
      visual: big('↻ 180°'),
      options: opts(ans, shuffle(no).slice(0, 3)),
      hint: '접는 게 아니라 돌리는 거야. 가운데 점을 꾹 누르고 반 바퀴!',
      hint3: '마주 보는 변이 서로 평행하고 길이가 같으면 반 바퀴 돌려도 겹쳐.',
      sentence: `${ans}${josa(ans,'은')} 점대칭도형`
    });
  }

  // ---------- 소수의 곱셈 ----------
  if (type === 'decTimesWhole') {
    const x = randInt(1, 9) / 10 + (randInt(0, 1) ? randInt(1, 4) : 0), n = randInt(2, 9);
    const ans = dec(x * n);
    return mc({
      type, desc: `decTimesWhole:${x}x${n}`, answer: ans,
      text: `<span class="em">${x} × ${n}</span> = ?`, say: `${x} 곱하기 ${n}은 얼마일까?`,
      visual: big(`${x} = ${Math.round(x * 10)} × 0.1`),
      options: opts(ans, [dec(x * n * 10), dec(x * n / 10), dec(x * n + 1), dec(x + n)].filter((v) => v !== ans)),
      hint: `${x}${josa(x,'은')} 0.1이 ${Math.round(x * 10)}개야.`,
      hint3: `0.1이 ${Math.round(x * 10)} × ${n} = ${Math.round(x * 10) * n}개`,
      sentence: `${x} × ${n} = ${ans}`
    });
  }
  if (type === 'decPlace') {
    const A = randInt(11, 49), B = randInt(11, 39), P = A * B;
    const [pa, pb] = pick([[1, 1], [1, 2], [2, 1], [0, 1], [1, 0]]);
    const a = dec(A / 10 ** pa), b = dec(B / 10 ** pb), ans = dec(P / 10 ** (pa + pb));
    return mc({
      type, desc: `decPlace:${a}x${b}`, answer: ans,
      text: `${A} × ${B} = ${P} 이야. 그러면 <span class="em">${a} × ${b}</span> = ?`, say: `${A} 곱하기 ${B}는 ${P}야. 그러면 ${a} 곱하기 ${b}는?`,
      visual: big(`${a} × ${b} ≈ ${Math.round(+a)} × ${Math.round(+b)}`),
      options: opts(ans, [dec(P / 10 ** (pa + pb + 1)), dec(P / 10 ** Math.max(0, pa + pb - 1)), dec(P / 10 ** (pa + pb + 2))].filter((v) => v !== ans)),
      hint: '어림해 봐: 대충 몇 × 몇이지? 답이 그 근처여야 해.',
      hint3: `${a}는 ${A}의 1/${10 ** pa}, ${b}는 ${B}의 1/${10 ** pb} → ${P}의 1/${10 ** (pa + pb)}`,
      sentence: `${a} × ${b} = ${ans}`
    });
  }
  if (type === 'decGrid') {
    const a = randInt(1, 9), b = randInt(1, 9), ans = dec((a * b) / 100);
    return mc({
      type, desc: `decGrid:${a}x${b}`, answer: ans,
      text: `<span class="em">0.${a} × 0.${b}</span> = ? (10×10 판에서 겹친 칸)`, say: `영 점 ${a} 곱하기 영 점 ${b}는 얼마일까?`,
      visual: overlap(a, 10, b, 10),
      options: opts(ans, [dec((a * b) / 10), dec((a + b) / 10), dec((a * b) / 1000)].filter((v) => v !== ans)),
      hint: '100칸 판에서 겹친 칸(빨강)은 몇 칸? 한 칸은 0.01이야.',
      hint3: `겹친 칸 ${a * b}칸 = 0.01이 ${a * b}개`,
      sentence: `0.${a} × 0.${b} = ${ans}`
    });
  }

  // ---------- 직육면체 ----------
  if (type === 'cuboidParts') {
    const [q, ans] = pick([['면은 모두 몇 개?', 6], ['모서리는 모두 몇 개?', 12], ['꼭짓점은 모두 몇 개?', 8], ['한 면과 수직인 면은 몇 개?', 4], ['한 면과 평행한 면은 몇 개?', 1], ['겨냥도에서 보이지 않는 모서리는 몇 개?', 3], ['겨냥도에서 보이지 않는 꼭짓점은 몇 개?', 1]]);
    return mc({
      type, desc: `cuboidParts:${q}`, answer: ans,
      text: `직육면체의 ${q}`, say: `직육면체의 ${q}`,
      visual: cuboid(3, 2, 2, { u: 34 }),
      options: nOpts(ans, [6, 12, 8, 4, 2, 3].filter((v) => v !== ans), { min: 0, max: 20 }),
      hint: '주변 상자(책·지우개)를 손에 들고 세어 봐.',
      hint3: '면 6, 모서리 12, 꼭짓점 8 — 마주 보는 면은 평행, 이웃한 면은 수직',
      sentence: `직육면체의 ${q.replace(/는 모두 몇 개\?|은 모두 몇 개\?|은 몇 개\?|는 몇 개\?/, '')}: ${ans}`
    });
  }
  if (type === 'cubeCount') {
    const a = randInt(2, 5), b = randInt(2, 4), c = randInt(2, 4), ans = a * b * c;
    return mc({
      type, desc: `cubeCount:${a}${b}${c}`, answer: ans,
      text: `쌓기나무를 가로 <span class="em">${a}</span>개, 세로 <span class="em">${b}</span>개로 깔고 <span class="em">${c}</span>층 쌓았어. 쌓기나무는 모두 몇 개?`,
      say: `쌓기나무를 가로 ${a}개, 세로 ${b}개로 깔고 ${c}층 쌓았어. 모두 몇 개일까?`,
      visual: cuboid(a, b, c),
      options: nOpts(ans, [a * b, a + b + c, a * b + c, (a * b) * (c + 1)], { min: 1, max: 200 }),
      hint: '한 층(바닥)에 몇 개인지부터!',
      hint3: `바닥 ${a} × ${b} = ${a * b}개, 그게 ${c}층`,
      sentence: `${a} × ${b} × ${c} = ${ans}개 (층 × 바닥)`
    });
  }

  // ---------- 평균과 가능성 ----------
  if (type === 'avgMissing') {
    const n = randInt(3, 5), m = randInt(6, 20);
    const vals = []; let sum = 0;
    for (let i = 0; i < n - 1; i++) { const v = m + randInt(-4, 4); vals.push(v); sum += v; }
    const last = m * n - sum;
    if (last < 1) return gen(type);
    const who = shuffle(['지호', '서아', '민준', '하린', '도윤', '수빈', '태오']).slice(0, n);
    return mc({
      type, desc: `avgMissing:${vals}:${m}`, answer: last,
      text: `${n}명이 넣은 골의 평균이 <span class="em">${m}골</span>이야. ${who[n - 1]}${josa(who[n - 1], '는')} 몇 골을 넣었을까?`, say: `${n}명이 넣은 골의 평균이 ${m}골이야. 마지막 친구는 몇 골을 넣었을까?`,
      visual: table([['이름', ...who], ['골', ...vals, '?']]),
      options: nOpts(last, [m, last + n, Math.round(sum / (n - 1))].filter((v) => v !== last && v > 0), { min: 0, max: 99 }),
      hint: '평균 × 사람 수 = 모두의 합!',
      hint3: `합은 ${m} × ${n} = ${m * n}, 아는 골의 합은 ${sum}`,
      sentence: `${m * n} − ${sum} = ${last}`
    });
  }
  if (type === 'chanceNum') {
    const [q, ans] = pick([
      ['주사위를 한 번 던질 때 7이 나올 가능성', '0'],
      ['동전을 한 번 던질 때 그림 면이 나올 가능성', '1/2'],
      [`빨간 공만 ${randInt(3, 8)}개 든 주머니에서 빨간 공을 꺼낼 가능성`, '1'],
      [`흰 공 ${(() => { const k = randInt(2, 5); return `${k}개와 검은 공 ${k}`; })()}개가 든 주머니에서 흰 공을 꺼낼 가능성`, '1/2'],
      ['주사위를 한 번 던질 때 짝수가 나올 가능성', '1/2'],
      ['1부터 6까지 쓴 카드에서 한 장 뽑을 때 0이 나올 가능성', '0'],
      ['내일 아침 해가 동쪽에서 뜰 가능성', '1'],
      ['주사위를 한 번 던질 때 6 이하가 나올 가능성', '1'],
    ]);
    return mc({
      type, desc: `chanceNum:${q}`, answer: ans,
      text: `${q}을 수로 나타내면?`, say: `${q}을 수로 나타내면 얼마일까?`,
      visual: big('0 ─── 1/2 ─── 1'),
      options: fOpts(ans, ['0', '1/2', '1'].filter((v) => v !== ans)),
      hint: '불가능 = 0, 반반 = 1/2, 확실 = 1. 이 일이 어디쯤일까?',
      hint3: '일어날 수 있는 경우 중 이 일이 차지하는 넓이를 생각해 봐.',
      sentence: `${ans === '0' ? '불가능' : ans === '1' ? '확실' : '반반'} → ${ans}`
    });
  }
  throw new Error('e5y: 없는 유형 ' + type);
}

export const TYPES = {
  rangeIn: ['sense', 'base'], rangeCount: ['sense', 'base'], roundUpDown: ['sense', 'base'],
  fracOfWhole: ['relation', 'split'], fracTimesFrac: ['area', 'picture'], fracBigSmall: ['area', 'base'],
  congrSide: ['shape', 'ignore'], symAxes: ['shape', 'ignore'], pointSym: ['shape', 'ignore'],
  decTimesWhole: ['area', 'times'], decPlace: ['area', 'times'], decGrid: ['area', 'rect'],
  cuboidParts: ['shape', 'picture'], cubeCount: ['area', 'split'],
  avgMissing: ['logic', 'picture'], chanceNum: ['logic', 'picture'],
};
