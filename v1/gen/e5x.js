// 초5 엔진 전용 유형 (열칸숲·몽몽에 없던 것) — 5칸 계단 ③드릴·④응용 재료
// 원리: 쉬운 수로 바꾸기(25×4=100, 99=100−1) · 곱=직사각형 · 규칙 기계(차이=변화) · 같은 조각 · 잘라 붙여 직사각형
import { mc, nOpts, opts, fOpts, fracHTML, randInt, pick, gcd, table, svgText as T, COL } from '../render/kit2.js';

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const simp = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };

// 식 안에서 '먼저 할 부분'에 밑줄
const first = (s) => `<u class="first">${s}</u>`;

export function gen(type) {
  // ---------- 자연수의 혼합 계산 ----------
  if (type === 'mixOrder') {
    const form = randInt(0, 3);
    let text, ans, wrong, hl, why;
    if (form === 0) { // a + b × c
      const a = randInt(2, 20), b = randInt(2, 9), c = randInt(2, 9);
      ans = a + b * c; wrong = (a + b) * c; text = `${a} + ${b} × ${c}`; hl = `${a} + ${first(`${b} × ${c}`)}`; why = `× 먼저: ${b} × ${c} = ${b * c}, 그다음 ${a} + ${b * c}`;
    } else if (form === 1) { // (a + b) × c
      const a = randInt(2, 9), b = randInt(2, 9), c = randInt(2, 9);
      ans = (a + b) * c; wrong = a + b * c; text = `(${a} + ${b}) × ${c}`; hl = `${first(`(${a} + ${b})`)} × ${c}`; why = `괄호 먼저: ${a} + ${b} = ${a + b}, 그다음 × ${c}`;
    } else if (form === 2) { // a − b × c  (양수)
      const b = randInt(2, 6), c = randInt(2, 6), a = b * c + randInt(3, 30);
      ans = a - b * c; wrong = (a - b) * c; text = `${a} − ${b} × ${c}`; hl = `${a} − ${first(`${b} × ${c}`)}`; why = `× 먼저: ${b * c}, 그다음 ${a} − ${b * c}`;
    } else { // a ÷ b × c (왼쪽부터)
      const b = randInt(2, 6), q = randInt(2, 9), c = randInt(2, 5), a = b * q;
      ans = q * c; wrong = c * b === 0 ? ans + 1 : (a % (b * c) === 0 ? a / (b * c) : ans + c); text = `${a} ÷ ${b} × ${c}`; hl = `${first(`${a} ÷ ${b}`)} × ${c}`; why = `÷와 ×는 힘이 같아서 왼쪽부터: ${a} ÷ ${b} = ${q}, × ${c}`;
    }
    return mc({
      type, desc: `mixOrder:${text}`, answer: ans,
      text: `<span class="em">${text}</span> 를 계산하면?`, say: `${text.replace(/×/g, '곱하기').replace(/÷/g, '나누기').replace(/−/g, '빼기').replace(/\+/g, '더하기')} 는 얼마일까?`,
      visual: big(text),
      options: nOpts(ans, [wrong, ans + 10, ans - 1].filter((v) => v > 0), { min: 0, max: 999 }),
      hint: '괄호 → × ÷ → + − 순서. 먼저 할 곳에 밑줄을 그어 봐.', hintVisual: big(hl),
      hint3: why,
      sentence: `${text} = ${ans}`
    });
  }
  if (type === 'easyPair') {
    const [p, q, pr] = pick([[25, 4, 100], [4, 25, 100], [125, 8, 1000], [50, 2, 100], [20, 5, 100]]);
    const n = randInt(3, 19);
    const order = randInt(0, 1);
    const text = order ? `${p} × ${n} × ${q}` : `${n} × ${p} × ${q}`;
    const ans = p * q * n;
    return mc({
      type, desc: `easyPair:${text}`, answer: ans,
      text: `순서를 바꿔 쉽게! <span class="em">${text}</span> = ?`, say: `${text.replace(/×/g, '곱하기')} 는 얼마일까? 짝을 찾아 봐.`,
      visual: big(text),
      options: nOpts(ans, [ans / 10, ans + pr, p * n + q], { min: 1, max: 99999 }),
      hint: `${p} 와 ${q} 는 짝꿍! 곱하면 딱 떨어지는 수가 돼.`, hintVisual: big(`(${first(`${p} × ${q}`)}) × ${n}`),
      hint3: `${p} × ${q} = ${pr}, 그러니까 ${pr} × ${n}`,
      sentence: `${p} × ${q} = ${pr} → ${pr} × ${n} = ${ans}`
    });
  }
  if (type === 'near100') {
    const n = randInt(3, 39);
    const [m, base, d] = pick([[99, 100, -1], [101, 100, 1], [98, 100, -2], [999, 1000, -1]]);
    const ans = n * m;
    const how = d < 0 ? `${n} × ${base} − ${n * -d}` : `${n} × ${base} + ${n * d}`;
    return mc({
      type, desc: `near100:${n}x${m}`, answer: ans,
      text: `<span class="em">${n} × ${m}</span> 를 쉬운 수로 바꿔 계산하면?`, say: `${n} 곱하기 ${m}. ${m}을 ${base}로 바꿔 생각해 봐.`,
      visual: big(`${m} = ${base} ${d < 0 ? '−' : '+'} ${Math.abs(d)}`),
      options: nOpts(ans, [n * base, n * base + n * -d, ans + 10], { min: 1, max: 99999 }),
      hint: `${m}은 ${base}보다 ${Math.abs(d)} ${d < 0 ? '작아' : '커'}. ${n} × ${base} 부터!`,
      hint3: `${how}`,
      sentence: `${n} × ${m} = ${how} = ${ans}`
    });
  }

  // ---------- 약수와 배수: 곱 = 직사각형 ----------
  if (type === 'factorPairs') {
    const n = pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 28, 30, 36]);
    const pairs = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) pairs.push([i, n / i]);
    const ans = pairs.length;
    return mc({
      type, desc: `factorPairs:${n}`, answer: ans,
      text: `네모 <span class="em">${n}칸</span>으로 만들 수 있는 직사각형은 몇 가지? (돌린 모양은 같은 것으로)`,
      say: `네모 ${n}칸을 모두 써서 만들 수 있는 직사각형은 몇 가지일까? 돌린 모양은 같은 걸로 쳐.`,
      visual: big(`${n}칸 = ? × ?`),
      options: nOpts(ans, [ans * 2, ans + 1, ans - 1].filter((v) => v > 0), { min: 1, max: 20 }),
      hint: '1 × ? 부터 시작해서 가로를 하나씩 늘려 봐. 가로가 세로보다 커지면 멈춰!',
      hint3: pairs.map(([a, b]) => `${a} × ${b}`).join(', '),
      sentence: `${n}의 약수 짝: ${pairs.map(([a, b]) => `${a}·${b}`).join(', ')} → ${ans}가지`
    });
  }

  // ---------- 규칙과 대응: 규칙 기계 ----------
  if (type === 'ruleTable' || type === 'ruleReverse' || type === 'ruleWords') {
    const k = randInt(2, 5), m = randInt(0, 6);
    const f = (x) => k * x + m;
    const rule = m ? `○ = □ × ${k} + ${m}` : `○ = □ × ${k}`;
    const tbl = table([['□', 1, 2, 3, 4], ['○', f(1), f(2), f(3), f(4)]]);
    if (type === 'ruleTable') {
      const q = randInt(6, 12), ans = f(q);
      return mc({
        type, desc: `ruleTable:${k},${m},${q}`, answer: ans,
        text: `규칙 기계에 □를 넣으면 ○가 나와. □가 <span class="em">${q}</span>이면 ○는?`, say: `규칙을 찾아서, 네모가 ${q}일 때 동그라미를 구해 봐.`,
        visual: tbl,
        options: nOpts(ans, [f(4) + (q - 4), k * q, ans + k], { min: 0, max: 200 }),
        hint: `□가 1 늘 때 ○는 얼마씩 늘지? (차이 = 변화)`,
        hint3: `○는 □의 ${k}배${m ? `보다 ${m} 커` : ''}. ${rule}`,
        sentence: `${rule} → ${q} × ${k}${m ? ` + ${m}` : ''} = ${ans}`
      });
    }
    if (type === 'ruleReverse') {
      const q = randInt(5, 12), out = f(q);
      return mc({
        type, desc: `ruleReverse:${k},${m},${q}`, answer: q,
        text: `같은 규칙 기계에서 ○가 <span class="em">${out}</span> 나왔어. 넣은 □는?`, say: `동그라미가 ${out}이 나왔다면 네모는 무엇을 넣었을까?`,
        visual: tbl,
        options: nOpts(q, [out - m, Math.round(out / k), q + 2].filter((v) => v > 0), { min: 1, max: 99 }),
        hint: '거꾸로 가 보자: 더한 건 빼고, 곱한 건 나누고.',
        hint3: `${out}${m ? ` − ${m} = ${out - m}` : ''}, ${out - m} ÷ ${k} = ${q}`,
        sentence: `거꾸로: (${out} − ${m}) ÷ ${k} = ${q}`
      });
    }
    // ruleWords
    const wrongs = [m ? `○ = □ + ${k + m}` : `○ = □ + ${k}`, `○ = □ × ${k + 1}${m ? ` − ${k + 1 - m > 0 ? k + 1 - m : 1}` : ''}`, `○ = □ + ${f(1) - 1}`, m ? `○ = □ × ${k}` : `○ = □ × ${k} + 1`]
      .filter((w) => w !== rule && [1, 2, 3, 4].some((x) => { const mm = w.match(/□ ([×+]) (\d+)(?: ([+−]) (\d+))?/); if (!mm) return true; let v = mm[1] === '×' ? x * +mm[2] : x + +mm[2]; if (mm[3]) v = mm[3] === '+' ? v + +mm[4] : v - +mm[4]; return v !== f(x); }));
    return mc({
      type, desc: `ruleWords:${k},${m}`, answer: rule,
      text: '표의 규칙을 식으로 바르게 나타낸 것은?', say: '표를 보고 네모와 동그라미 사이의 규칙을 식으로 나타낸 것을 골라 봐.',
      visual: tbl,
      options: opts(rule, wrongs),
      hint: '□가 1 늘 때 ○가 얼마씩 느는지 보면 × 몇인지 보여.',
      hint3: `늘어나는 수 ${k} → □ × ${k}, 그리고 □=1일 때 ○=${f(1)} 이니까 ${m ? `+ ${m}` : '더할 것 없음'}`,
      sentence: rule
    });
  }

  // ---------- 약분과 통분: 같은 눈금 ----------
  if (type === 'fracCompare') {
    const pairs = [[2, 3, 3, 4], [3, 5, 2, 3], [5, 6, 7, 8], [3, 4, 5, 6], [2, 5, 3, 8], [4, 7, 3, 5], [5, 8, 2, 3], [1, 2, 3, 7], [7, 10, 2, 3]];
    let [a, b, c, d] = pick(pairs);
    if (randInt(0, 1)) [a, b, c, d] = [c, d, a, b];
    const L = a * d, R = c * b, D = b * d / gcd(b, d);
    const ans = L > R ? `${a}/${b}` : `${c}/${d}`;
    return mc({
      type, desc: `fracCompare:${a}/${b},${c}/${d}`, answer: ans,
      text: `<span class="em">${a}/${b}</span> 와 <span class="em">${c}/${d}</span> 중 더 큰 것은?`, say: `${b}분의 ${a} 와 ${d}분의 ${c} 중 어느 것이 더 클까?`,
      visual: big(`${fracHTML(`${a}/${b}`)} &nbsp;?&nbsp; ${fracHTML(`${c}/${d}`)}`),
      options: fOpts(ans, [ans === `${a}/${b}` ? `${c}/${d}` : `${a}/${b}`]),
      hint: '눈금이 다른 자로는 비교가 어려워. 같은 눈금(분모)으로 다시 잘라 봐.',
      hint3: `분모를 ${D}로: ${a * D / b}/${D} 와 ${c * D / d}/${D}`,
      sentence: `${a * D / b}/${D} ${L > R ? '>' : '<'} ${c * D / d}/${D} → ${ans}가 더 커`
    });
  }

  // ---------- 분수의 덧셈과 뺄셈 ----------
  if (type === 'wholeMinusFrac') {
    const d = randInt(3, 9), n = randInt(1, d - 1);
    const ans = simp(d - n, d);
    return mc({
      type, desc: `wholeMinusFrac:${n}/${d}`, answer: ans,
      text: `<span class="em">1 − ${n}/${d}</span> = ?`, say: `1 빼기 ${d}분의 ${n}은 얼마일까?`,
      visual: big(`1 = ${fracHTML(`${d}/${d}`)}`),
      options: fOpts(ans, [`${d - n}/${d + 1}`, `${n}/${d}`, `${Math.max(1, d - n - 1)}/${d}`, `1/${d}`].filter((x) => x !== ans)),
      hint: `1을 같은 조각으로 바꾸면 ${d}/${d}야.`,
      hint3: `${d}/${d} − ${n}/${d} = ${d - n}/${d}`,
      sentence: `1 − ${n}/${d} = ${d - n}/${d}${ans !== `${d - n}/${d}` ? ` = ${ans}` : ''}`
    });
  }

  // ---------- 다각형의 둘레와 넓이 ----------
  if (type === 'perimeter') {
    if (randInt(0, 1)) {
      const w = randInt(3, 15), h = randInt(2, 12), ans = (w + h) * 2;
      return mc({
        type, desc: `perimeter:rect${w}x${h}`, answer: ans,
        text: `가로 <span class="em">${w}cm</span>, 세로 <span class="em">${h}cm</span> 직사각형의 둘레는?`, say: `가로 ${w}센티미터, 세로 ${h}센티미터인 직사각형의 둘레는 몇 센티미터일까?`,
        visual: svg(260, 170, `<rect x="30" y="20" width="170" height="100" fill="${COL.SUN}" fill-opacity=".5" stroke="${COL.INK}" stroke-width="3"/>${T(115, 150, `${w}`)}${T(225, 78, `${h}`)}`),
        options: nOpts(ans, [w * h, w + h, w * 2 + h], { min: 1, max: 300 }),
        hint: '테두리를 한 바퀴 걸어 봐. 가로 두 번, 세로 두 번.',
        hint3: `(${w} + ${h}) × 2`,
        sentence: `(${w} + ${h}) × 2 = ${ans}cm`
      });
    }
    const [k, name] = pick([[3, '정삼각형'], [4, '정사각형'], [5, '정오각형'], [6, '정육각형'], [8, '정팔각형']]);
    const s = randInt(3, 12), ans = k * s;
    return mc({
      type, desc: `perimeter:${k}x${s}`, answer: ans,
      text: `한 변이 <span class="em">${s}cm</span>인 <span class="em">${name}</span>의 둘레는?`, say: `한 변이 ${s}센티미터인 ${name}의 둘레는 몇 센티미터일까?`,
      visual: big(`${name}: 변 ${k}개`),
      options: nOpts(ans, [s * (k - 1), s * (k + 1), s + k], { min: 1, max: 300 }),
      hint: '정다각형은 변의 길이가 모두 같아. 변이 몇 개지?',
      hint3: `${s} × ${k}`,
      sentence: `${s} × ${k} = ${ans}cm`
    });
  }
  if (type === 'trapArea') {
    const a = randInt(2, 9), b = a + randInt(2, 8), h = pick([2, 4, 6, 8, 10].concat((a + b) % 2 === 0 ? [3, 5, 7] : []));
    const ans = ((a + b) * h) / 2;
    const u = 18, ox = 30, oy = 16, W = b * u, A = a * u, H = h * u, off = (W - A) / 2;
    return mc({
      type, desc: `trapArea:${a},${b},${h}`, answer: ans,
      text: `윗변 <span class="em">${a}</span>, 아랫변 <span class="em">${b}</span>, 높이 <span class="em">${h}</span>인 사다리꼴의 넓이는?`,
      say: `윗변 ${a}, 아랫변 ${b}, 높이 ${h}인 사다리꼴의 넓이는 얼마일까?`,
      visual: svg(W + 90, H + 70, `<polygon points="${ox + off},${oy} ${ox + off + A},${oy} ${ox + W},${oy + H} ${ox},${oy + H}" fill="${COL.LEAF}" fill-opacity=".6" stroke="${COL.INK}" stroke-width="3"/>
        <line x1="${ox + off}" y1="${oy}" x2="${ox + off}" y2="${oy + H}" stroke="#d4536a" stroke-width="3" stroke-dasharray="6 5"/>
        ${T(ox + W / 2, oy - 2 + 0, '')}${T(ox + off + A / 2, oy + 24, `${a}`)}${T(ox + W / 2, oy + H + 34, `${b}`)}${T(ox + off - 16, oy + H / 2 + 8, `${h}`, { color: '#d4536a', anchor: 'end' })}`),
      options: nOpts(ans, [(a + b) * h, a * b, a * h + b], { min: 1, max: 400 }),
      hint: '똑같은 사다리꼴을 하나 더 거꾸로 붙이면 평행사변형이 돼!',
      hint3: `평행사변형 밑변 ${a} + ${b} = ${a + b}, 높이 ${h} → 그 반`,
      sentence: `(${a} + ${b}) × ${h} ÷ 2 = ${ans}`
    });
  }
  if (type === 'rhombusArea') {
    const p = pick([4, 6, 8, 10, 12, 14]), q = randInt(3, 12), ans = (p * q) / 2;
    const u = 14, cx = 30 + p * u / 2, cy = 16 + q * u / 2;
    return mc({
      type, desc: `rhombusArea:${p},${q}`, answer: ans,
      text: `두 대각선이 <span class="em">${p}</span>, <span class="em">${q}</span>인 마름모의 넓이는?`, say: `두 대각선의 길이가 ${p}, ${q}인 마름모의 넓이는 얼마일까?`,
      visual: svg(p * u + 90, q * u + 40, `<rect x="30" y="16" width="${p * u}" height="${q * u}" fill="none" stroke="${COL.SOFT}" stroke-width="2" stroke-dasharray="6 5"/>
        <polygon points="${cx},16 ${30 + p * u},${cy} ${cx},${16 + q * u} 30,${cy}" fill="${COL.GRAPE}" fill-opacity=".6" stroke="${COL.INK}" stroke-width="3"/>
        <line x1="30" y1="${cy}" x2="${30 + p * u}" y2="${cy}" stroke="#d4536a" stroke-width="2.5"/><line x1="${cx}" y1="16" x2="${cx}" y2="${16 + q * u}" stroke="#d4536a" stroke-width="2.5"/>
        ${T(30 + p * u * 0.75, cy - 8, `${p}`, { size: 20 })}${T(cx + 16, 16 + q * u * 0.3, `${q}`, { size: 20, anchor: 'start' })}`),
      options: nOpts(ans, [p * q, p + q, ans + p], { min: 1, max: 200 }),
      hint: '마름모를 둘러싼 직사각형을 봐. 마름모는 그 직사각형의 몇 분의 몇일까?',
      hint3: `직사각형 ${p} × ${q} = ${p * q}, 마름모는 그 반`,
      sentence: `${p} × ${q} ÷ 2 = ${ans}`
    });
  }
  throw new Error('e5x: 없는 유형 ' + type);
}

export const TYPES = {
  mixOrder: ['sense', 'easyNum'], easyPair: ['sense', 'easyNum'], near100: ['sense', 'easyNum'],
  factorPairs: ['area', 'rect'],
  ruleTable: ['change', 'diff'], ruleReverse: ['change', 'diff'], ruleWords: ['change', 'diff'],
  fracCompare: ['relation', 'times'], wholeMinusFrac: ['relation', 'split'],
  perimeter: ['shape', 'split'], trapArea: ['shape', 'sameShape'], rhombusArea: ['shape', 'sameShape'],
};
