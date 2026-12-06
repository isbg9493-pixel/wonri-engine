// 초6 엔진 전용 유형 (M7-2) — 5칸 계단 ③드릴·④응용 재료. 유형 id 'x.{이름}'
// 원리: 조각을 다시 나누기 · 같은 조각으로 맞추면 개수 나눗셈 · 같은 배로 키워도 몫은 그대로 · 기준을 1(100)로 보기
//       · 규칙(n각기둥 모서리 = 3n) · 쌓아 세기 · 잘라 붙여 직사각형(원) · 전체를 비의 합으로 나누기
import { mc, nOpts, opts, randInt, pick, gcd, table, svgText as T, COL } from '../render/kit2.js';
import { josa } from '../template.js';
const J = (w, j) => w + josa(w, j);

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
// 분수 글자: '3/4' · '1 3/4'(대분수) · 정수
const red = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
const fr = (n, d) => { const [a, b] = red(n, d); return b === 1 ? String(a) : `${a}/${b}`; };
const mixed = (n, d) => { const [a, b] = red(n, d); if (b === 1) return String(a); const w = Math.floor(a / b); return w ? `${w} ${a % b}/${b}` : `${a}/${b}`; };
const fh = (s) => String(s).replace(/(\d+)\/(\d+)/g, '<span class="frac"><b>$1</b><i>$2</i></span>');
const fo = (ans, ds) => opts(ans, ds.filter((x) => x !== ans && !/NaN|undefined/.test(String(x))), fh);
// 소수: 정수 n / 10^k → 글자 (부동소수 오차 없이)
const dec = (n, k) => { const s = String(Math.abs(n)).padStart(k + 1, '0'); const r = k ? `${s.slice(0, -k)}.${s.slice(-k)}`.replace(/\.?0+$/, '') : s; return (n < 0 ? '-' : '') + r; };
const dOpts = (ans, ds) => opts(ans, [...new Set(ds.map(String))].filter((x) => x !== ans && x !== '0' && !x.startsWith('-')));
const bar = (n, d, { w = 420, h = 54, color = COL.BERRY, cut = 0 } = {}) => {
  let s = ''; const cw = w / d;
  for (let i = 0; i < d; i++) s += `<rect x="${10 + i * cw}" y="10" width="${cw}" height="${h}" fill="${i < n ? color : '#fff'}" stroke="${COL.INK}" stroke-width="2"/>`;
  if (cut) for (let i = 1; i < d * cut; i++) if (i % cut) s += `<line x1="${10 + (i * cw) / cut}" y1="10" x2="${10 + (i * cw) / cut}" y2="${10 + h}" stroke="${COL.INK}" stroke-width="1" stroke-dasharray="4 3"/>`;
  return svg(w + 20, h + 20, s);
};
const POLY = ['', '', '', '삼각', '사각', '오각', '육각', '칠각', '팔각', '구각', '십각'];

export function gen(type) {
  // ================= 1학기 =================
  // ---------- 분수의 나눗셈 1: 조각을 다시 나누기 ----------
  if (type === 'fracDivNat') {
    const b = randInt(3, 9), a = randInt(1, b - 1);
    const ans = fr(a, b);
    return mc({
      type, desc: `fracDivNat:${a}/${b}`, answer: ans,
      text: `피자 <span class="em">${a}판</span>을 <span class="em">${b}명</span>이 똑같이 나누면 한 명은 몇 판?`, say: `피자 ${a}판을 ${b}명이 똑같이 나누면 한 명은 몇 판일까?`,
      visual: bar(a, a, { color: COL.SUN, cut: b }),
      options: fo(ans, [fr(b, a), `1/${b}`, fr(a, b + 1), fr(a + 1, b)]),
      hint: `한 판을 ${b}조각으로 자르면, 한 명은 판마다 1조각씩 가져가.`,
      hint3: `1판마다 1/${b}씩, ${a}판이니까 ${a}/${b}`,
      sentence: `${a} ÷ ${b} = ${ans}`,
    });
  }
  if (type === 'fracDivWhole') {
    const k = randInt(2, 5), d = pick([3, 4, 5, 6, 7, 8, 9]);
    const easy = Math.random() < 0.5;
    const n = easy ? k * randInt(1, Math.max(1, Math.floor((d - 1) / k))) : pick([1, 2, 3, 5, 7].filter((x) => x < d && x % k));
    if (!n || n >= d || (easy && n % k)) return gen(type);
    const ans = fr(n, d * k);
    return mc({
      type, desc: `fracDivWhole:${n}/${d}÷${k}`, answer: ans,
      text: `<span class="em">${n}/${d} ÷ ${k}</span> = ?`, say: `${d}분의 ${n} 나누기 ${k}는 얼마일까?`,
      visual: bar(n, d, { cut: easy ? 0 : k }),
      options: fo(ans, [fr(n * k, d), fr(n, d + k), fr(n, k), easy ? fr(n, d) : fr(n, d * (k + 1))]),
      hint: easy ? `칠한 ${n}조각을 ${k}묶음으로 똑같이 나눠 봐.` : `${n}조각은 ${k}로 안 나누어져. 조각마다 ${k}개로 잘게 쪼개면?`,
      hint3: easy ? `${n} ÷ ${k} = ${n / k}조각 → ${n / k}/${d}` : `${n}/${d} = ${n * k}/${d * k}, ${n * k}조각 ÷ ${k} = ${n}조각 → ${n}/${d * k}`,
      sentence: `${n}/${d} ÷ ${k} = ${n}/${d} × 1/${k} = ${ans}`,
    });
  }
  // ---------- 각기둥과 각뿔: 규칙 ----------
  if (type === 'prismCount') {
    const n = randInt(3, 9), pyr = Math.random() < 0.45, what = pick(['면', '모서리', '꼭짓점']);
    const name = `${POLY[n]}${pyr ? '뿔' : '기둥'}`;
    const v = pyr ? { 면: n + 1, 모서리: 2 * n, 꼭짓점: n + 1 } : { 면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n };
    const ans = v[what];
    const rule = pyr ? { 면: '밑면 1 + 옆면 n', 모서리: '밑면 둘레 n + 옆 n', 꼭짓점: '밑면 n + 꼭대기 1' } : { 면: '밑면 2 + 옆면 n', 모서리: '위 n + 아래 n + 옆 n', 꼭짓점: '위 n + 아래 n' };
    return mc({
      type, desc: `prismCount:${name}:${what}`, answer: ans,
      text: `<span class="em">${name}</span>의 ${J(what, '은')} 몇 개?`, say: `${name}의 ${J(what, '은')} 모두 몇 개일까?`,
      visual: table([['밑면의 변 n', 3, 4, 5, 'n'], [`${pyr ? '각뿔' : '각기둥'} ${what}`, ...[3, 4, 5].map((m) => (pyr ? { 면: m + 1, 모서리: 2 * m, 꼭짓점: m + 1 } : { 면: m + 2, 모서리: 3 * m, 꼭짓점: 2 * m })[what]), '?']]),
      options: nOpts(ans, [n, n + 2, 2 * n, 3 * n, n + 1].filter((x) => x !== ans), { min: 3, max: 40 }),
      hint: `${name}의 밑면은 변이 ${n}개. 표에서 n이 1 늘 때 ${J(what, '은')} 몇씩 늘지?`,
      hint3: `${rule[what]} → n = ${n}`,
      sentence: `${name}: ${what} ${ans}개`,
    });
  }
  if (type === 'prismName') {
    const n = randInt(3, 8), pyr = Math.random() < 0.5, form = randInt(0, 1);
    const name = `${POLY[n]}${pyr ? '뿔' : '기둥'}`;
    const others = [`${POLY[n]}${pyr ? '기둥' : '뿔'}`, `${POLY[n + 1]}${pyr ? '뿔' : '기둥'}`, `${POLY[n - 1 < 3 ? n + 2 : n - 1]}${pyr ? '뿔' : '기둥'}`];
    let text, say, hint3;
    if (form === 0) { text = `밑면이 <span class="em">${POLY[n]}형</span>이고 옆면이 ${pyr ? '삼각형' : '직사각형'}인 입체도형은?`; say = `밑면이 ${POLY[n]}형이고 옆면이 ${pyr ? '삼각형' : '직사각형'}인 입체도형의 이름은?`; hint3 = `옆면이 ${pyr ? '삼각형 → 뿔' : '직사각형 → 기둥'}, 밑면 ${POLY[n]}형 → ${name}`; }
    else { const e = pyr ? 2 * n : 3 * n; text = `모서리가 <span class="em">${e}개</span>인 ${pyr ? '각뿔' : '각기둥'}의 이름은?`; say = `모서리가 ${e}개인 ${pyr ? '각뿔' : '각기둥'}은 무엇일까?`; hint3 = `${pyr ? '각뿔 모서리 = n × 2' : '각기둥 모서리 = n × 3'} → n = ${e} ÷ ${pyr ? 2 : 3} = ${n}`; }
    return mc({
      type, desc: `prismName:${name}:${form}`, answer: name,
      text, say, visual: big(pyr ? '🔺 뿔: 옆면 삼각형, 밑면 1개' : '🧱 기둥: 옆면 직사각형, 밑면 2개'),
      options: opts(name, others),
      hint: '밑면의 모양으로 앞 이름(삼각·사각…), 옆면 모양으로 뒤 이름(기둥·뿔)을 정해.',
      hint3, sentence: `→ ${name}`,
    });
  }
  // ---------- 소수의 나눗셈 1: 0.1 · 0.01 이 몇 개 ----------
  if (type === 'decDivNat') {
    const k = randInt(2, 9), q = randInt(11, 99), sc = pick([1, 2]); // 몫 = q / 10^sc
    const a = q * k;
    const A = dec(a, sc), Q = dec(q, sc);
    return mc({
      type, desc: `decDivNat:${A}÷${k}`, answer: Q,
      text: `<span class="em">${A} ÷ ${k}</span> = ?`, say: `${A} 나누기 ${k}는 얼마일까?`,
      visual: big(`${A} = ${sc === 1 ? '0.1' : '0.01'}이 ${a}개`),
      options: dOpts(Q, [dec(q, sc - 1 < 0 ? 0 : sc - 1), dec(q, sc + 1), String(q), dec(q + k, sc)]),
      hint: `${A}를 ${sc === 1 ? '0.1' : '0.01'}이 몇 개인지로 바꿔 봐. 그 개수를 ${k}로 나누면?`,
      hint3: `${a}개 ÷ ${k} = ${q}개 → ${sc === 1 ? '0.1' : '0.01'}이 ${q}개 = ${Q}`,
      sentence: `${A} ÷ ${k} = ${Q}`,
    });
  }
  if (type === 'decDivNatZero') {
    // 나누어떨어질 때까지 0을 내려 쓰는 경우 (예: 1.2 ÷ 5 = 0.24)
    let k, qq, a;
    do { k = pick([2, 4, 5, 8]); qq = randInt(11, 99); a = qq * k; } while (qq % 10 === 0 || a % 10 !== 0);
    const sc = pick([2, 3]), A = dec(a, sc), Q = dec(qq, sc);
    return mc({
      type, desc: `decDivNatZero:${A}÷${k}`, answer: Q,
      text: `<span class="em">${A} ÷ ${k}</span> = ?  (몫의 소수점 자리를 잘 봐)`, say: `${A} 나누기 ${k}. 몫의 소수점 자리에 주의해서 구해 봐.`,
      visual: big(`${A} = ${dec(a, sc)}${'0'.repeat(1)} → ${dec(1, sc)}이 ${a}개`),
      options: dOpts(Q, [dec(qq, sc - 1), dec(qq, sc + 1), dec(a / 10, sc), dec(qq + 1, sc)]),
      hint: '나누어떨어지지 않으면 소수 끝에 0을 붙여 계속 나눠. 몫의 소수점은 나누어지는 수의 소수점 바로 위!',
      hint3: `${dec(1, sc)}이 ${a}개 ÷ ${k} = ${qq}개 → ${Q}`,
      sentence: `${A} ÷ ${k} = ${Q}`,
    });
  }
  // ---------- 비와 비율: 기준량을 1로 ----------
  if (type === 'ratioValue') {
    const b = pick([2, 4, 5, 8, 10, 20, 25]), a = randInt(1, b * 2);
    if (a === b) return gen(type);
    const form = randInt(0, 2);
    const asFrac = fr(a, b), asDec = (() => { const v = (a * 100) / b; return Number.isInteger(v) ? dec(v, 2) : null; })();
    if (form === 0) {
      return mc({
        type, desc: `ratioValue:f${a}:${b}`, answer: asFrac,
        text: `비 <span class="em">${a} : ${b}</span>의 비율을 분수로 나타내면?`, say: `${a} 대 ${b}의 비율을 분수로 나타내 봐.`,
        visual: big(`비교하는 양 ${a} : 기준량 ${b}`),
        options: fo(asFrac, [fr(b, a), fr(a, a + b), fr(a + 1, b)]),
        hint: '비율 = 비교하는 양 ÷ 기준량. 기준량(뒤의 수)이 분모!', hint3: `${a} ÷ ${b} = ${a}/${b}`,
        sentence: `${a} : ${b} → ${asFrac}`,
      });
    }
    if (!asDec) return gen(type);
    if (form === 1) {
      return mc({
        type, desc: `ratioValue:d${a}:${b}`, answer: asDec,
        text: `비 <span class="em">${a} : ${b}</span>의 비율을 소수로 나타내면?`, say: `${a} 대 ${b}의 비율을 소수로 나타내 봐.`,
        visual: big(`${a} ÷ ${b}`),
        options: dOpts(asDec, [(a * 1000) / b, (a * 10) / b, (a * 100) / b + 10, (b * 100) / a].filter(Number.isInteger).map((v) => dec(v, 2))),
        hint: `기준량 ${b}를 1로 보면 ${a}는 얼마일까?`, hint3: `${a} ÷ ${b} = ${asDec}`,
        sentence: `${a} : ${b} = ${asDec}`,
      });
    }
    const pct = String((a * 100) / b);
    return mc({
      type, desc: `ratioValue:p${a}:${b}`, answer: pct + '%',
      text: `<span class="em">${b}</span>에 대한 <span class="em">${a}</span>의 비율은 몇 %?`, say: `${b}에 대한 ${a}의 비율은 몇 퍼센트일까?`,
      visual: big(`기준량 ${b} → 100으로 바꾸면?`),
      options: opts(pct + '%', [String((b * 100) / a) + '%', String(a) + '%', String((a * 100) / b / 10) + '%', String(a * 10) + '%'].filter((x) => !/\.\d{3}/.test(x) && x !== pct + '%')),
      hint: `기준량 ${b}를 100이 되게 키우면, ${a}도 같은 배로 커져.`, hint3: `${a}/${b} = ${(a * 100) / b}/100 → ${pct}%`,
      sentence: `${a} ÷ ${b} × 100 = ${pct}%`,
    });
  }
  if (type === 'percentOf') {
    const N = pick([20, 40, 50, 80, 120, 200, 250, 300, 400, 500]), p = pick([10, 20, 25, 30, 40, 50, 60, 75]);
    const ans = (N * p) / 100;
    if (!Number.isInteger(ans)) return gen(type);
    const thing = pick(['학생', '사과', '구슬', '공책', '좌석']);
    return mc({
      type, desc: `percentOf:${N}:${p}`, answer: ans,
      text: `${thing} <span class="em">${N}개</span>의 <span class="em">${p}%</span>는 몇 개?`, say: `${thing} ${N}개의 ${p}퍼센트는 몇 개일까?`,
      visual: big(`${N}을 100칸으로 → ${p}칸`),
      options: nOpts(ans, [p, N - ans, ans * 2, (N * p) / 10].filter((x) => Number.isInteger(x) && x !== ans), { min: 1, max: 9999 }),
      hint: `${N}을 100칸으로 보면 한 칸은 ${N / 100}. ${p}칸이면?`, hint3: `${N} × ${p}/100 = ${ans}`,
      sentence: `${N}의 ${p}% = ${ans}`,
    });
  }
  // ---------- 여러 가지 그래프: 전체 = 100% ----------
  if (type === 'bandGraph' || type === 'circleGraphPct') {
    const names = pick([['봄', '여름', '가을', '겨울'], ['축구', '피구', '줄넘기', '수영'], ['빨강', '파랑', '노랑', '초록'], ['과학', '역사', '동화', '만화']]);
    let ps; do { const a = pick([10, 15, 20, 25, 30, 35, 40]), b = pick([10, 15, 20, 25, 30]), c = pick([5, 10, 15, 20]); ps = [a, b, c, 100 - a - b - c]; } while (ps[3] < 5 || ps[3] > 45 || new Set(ps).size < 4);
    const cols = [COL.BERRY, COL.SKY, COL.SUN, COL.LEAF];
    let x = 10; const band = svg(460, 80, ps.map((p, i) => { const w = p * 4.4, s = `<rect x="${x}" y="10" width="${w}" height="44" fill="${cols[i]}" stroke="${COL.INK}" stroke-width="2"/>${T(x + w / 2, 38, type === 'bandGraph' ? `${p}%` : (i === 3 ? '?' : `${p}%`), { size: 15 })}${T(x + w / 2, 72, names[i], { size: 13 })}`; x += w; return s; }).join(''));
    if (type === 'bandGraph') {
      const N = pick([20, 40, 60, 80, 100, 200]), i = randInt(0, 3), ans = (N * ps[i]) / 100;
      if (!Number.isInteger(ans)) return gen(type);
      return mc({
        type, desc: `bandGraph:${ps}:${N}:${i}`, answer: ans,
        text: `<span class="em">${N}명</span>에게 조사한 띠그래프야. '${names[i]}'${josa(names[i], '을')} 고른 사람은 몇 명?`, say: `${N}명에게 조사한 띠그래프에서 ${J(names[i], '을')} 고른 사람은 몇 명일까?`,
        visual: band,
        options: nOpts(ans, [ps[i], (N * ps[(i + 1) % 4]) / 100, ans + 10].filter((v) => Number.isInteger(v) && v !== ans && v > 0), { min: 1, max: 999 }),
        hint: `띠 전체가 ${N}명 = 100%. ${ps[i]}%는 ${N}명의 몇 분의 몇일까?`, hint3: `${N} × ${ps[i]}/100 = ${ans}`,
        sentence: `${N}명의 ${ps[i]}% = ${ans}명`,
      });
    }
    return mc({
      type, desc: `circleGraphPct:${ps}`, answer: `${ps[3]}%`,
      text: `그래프에서 '${names[3]}'${josa(names[3], '은')} 몇 %?`, say: `그래프에서 ${J(names[3], '은')} 몇 퍼센트일까?`,
      visual: band,
      options: opts(`${ps[3]}%`, [`${ps[3] + 5}%`, `${Math.max(5, ps[3] - 5)}%`, `${ps[0] + ps[1]}%`].filter((v) => v !== `${ps[3]}%`)),
      hint: '모든 항목을 더하면 언제나 100%야.', hint3: `100 − ${ps[0]} − ${ps[1]} − ${ps[2]} = ${ps[3]}`,
      sentence: `100% − (${ps[0]} + ${ps[1]} + ${ps[2]})% = ${ps[3]}%`,
    });
  }
  // ---------- 직육면체의 부피와 겉넓이: 쌓아 세기 ----------
  if (type === 'cuboidVolume') {
    const a = randInt(2, 9), b = randInt(2, 8), c = randInt(2, 7), ans = a * b * c;
    if (Math.random() < 0.3) {
      const m = pick([1, 2, 3, 4, 5]);
      return mc({
        type, desc: `cuboidVolume:m${m}`, answer: `${m * 1000000}`,
        text: `<span class="em">${m}㎥</span>는 몇 ㎤?`, say: `${m} 세제곱미터는 몇 세제곱센티미터일까?`,
        visual: big('1 m = 100 cm → 100 × 100 × 100'),
        options: opts(`${m * 1000000}`, [`${m * 1000}`, `${m * 100}`, `${m * 10000}`, `${m * 100000}`]),
        hint: '한 모서리 1 m인 쌓기나무 안에 1 cm 쌓기나무가 가로·세로·높이 몇 개씩 들어갈까?', hint3: `100 × 100 × 100 = 1000000 → ${m}배`,
        sentence: `${m}㎥ = ${m * 1000000}㎤`,
      });
    }
    return mc({
      type, desc: `cuboidVolume:${a},${b},${c}`, answer: ans,
      text: `가로 <span class="em">${a} cm</span>, 세로 <span class="em">${b} cm</span>, 높이 <span class="em">${c} cm</span>인 직육면체의 부피는 몇 ㎤?`, say: `가로 ${a}, 세로 ${b}, 높이 ${c} 센티미터인 직육면체의 부피는?`,
      visual: big(`바닥 ${a} × ${b} = ${a * b}개, ${c}층`),
      options: nOpts(ans, [a * b, (a + b + c) * 4, 2 * (a * b + b * c + a * c), a * b + c], { min: 1, max: 999 }),
      hint: '1 ㎤ 쌓기나무로 바닥을 먼저 깔고, 몇 층 올리는지 봐.', hint3: `바닥 ${a * b}개 × ${c}층`,
      sentence: `${a} × ${b} × ${c} = ${ans}㎤`,
    });
  }
  if (type === 'cuboidSurface') {
    const a = randInt(2, 9), b = randInt(2, 8), c = randInt(2, 7), cube = Math.random() < 0.3;
    const [x, y, z] = cube ? [a, a, a] : [a, b, c];
    const ans = 2 * (x * y + y * z + x * z);
    return mc({
      type, desc: `cuboidSurface:${x},${y},${z}`, answer: ans,
      text: cube ? `한 모서리가 <span class="em">${x} cm</span>인 정육면체의 겉넓이는 몇 ㎠?` : `가로 <span class="em">${x}</span>, 세로 <span class="em">${y}</span>, 높이 <span class="em">${z}</span> (cm)인 직육면체의 겉넓이는 몇 ㎠?`,
      say: cube ? `한 모서리가 ${x} 센티미터인 정육면체의 겉넓이는?` : `가로 ${x}, 세로 ${y}, 높이 ${z}인 직육면체의 겉넓이는?`,
      visual: table([['면', '넓이', '개수'], [`${x}×${y}`, x * y, 2], [`${y}×${z}`, y * z, 2], [`${x}×${z}`, x * z, 2]]),
      options: nOpts(ans, [x * y * z, x * y + y * z + x * z, ans + 2 * x], { min: 1, max: 999 }),
      hint: '전개도를 펼치면 같은 면이 두 개씩, 세 쌍이야.', hint3: `(${x * y} + ${y * z} + ${x * z}) × 2`,
      sentence: `(${x * y} + ${y * z} + ${x * z}) × 2 = ${ans}㎠`,
    });
  }

  // ================= 2학기 =================
  // ---------- 분수의 나눗셈 2: 같은 조각으로 맞추면 개수 나눗셈 ----------
  if (type === 'fracDivFrac') {
    const d = pick([4, 6, 8, 9, 10, 12]), b = randInt(1, Math.floor(d / 3)), k = randInt(2, 5), a = b * k;
    if (a >= d) return gen(type);
    const A = fr(a, d), B = fr(b, d); // 약분된 모양으로 보여 줘서 '같은 조각으로 맞추기'가 필요하게
    return mc({
      type, desc: `fracDivFrac:${A}÷${B}`, answer: String(k),
      text: `<span class="em">${A} ÷ ${B}</span> = ?`, say: `${A} 나누기 ${B}는 얼마일까?`,
      visual: bar(a, d, { color: COL.SKY }),
      options: nOpts(k, [k + 1, k * 2, Math.max(1, k - 1), a + b].filter((v) => v !== k), { min: 1, max: 40 }),
      hint: `두 분수를 같은 크기 조각(분모 ${d})으로 맞추면, 조각 개수끼리 나누면 돼.`,
      hint3: `${a}/${d} ÷ ${b}/${d} = ${a} ÷ ${b} = ${k}`,
      sentence: `${a}조각 안에 ${b}조각이 ${k}번 → ${k}`,
    });
  }
  if (type === 'fracDivFracMul') {
    const b = randInt(2, 7), a = randInt(1, b - 1), d = randInt(2, 7), c = randInt(1, d - 1);
    if (gcd(a, b) > 1 || gcd(c, d) > 1 || (a === c && b === d)) return gen(type);
    const ans = mixed(a * d, b * c);
    return mc({
      type, desc: `fracDivFracMul:${a}/${b}÷${c}/${d}`, answer: ans,
      text: `<span class="em">${a}/${b} ÷ ${c}/${d}</span> = ?`, say: `${b}분의 ${a} 나누기 ${d}분의 ${c}는?`,
      visual: big(`${a}/${b} ÷ ${c}/${d} = ${a}/${b} × ${d}/${c}`.replace(/(\d+)\/(\d+)/g, '<span class="frac"><b>$1</b><i>$2</i></span>')),
      options: fo(ans, [mixed(a * c, b * d), mixed(b * c, a * d), mixed(a * d + 1, b * c), mixed(a + c, b + d)]),
      hint: `÷ ${c}/${d} 는 '${c}/${d}가 몇 번 들어가나'. 1 안에는 ${c}/${d}가 ${d}/${c}번 들어가!`,
      hint3: `${a}/${b} × ${d}/${c} = ${a * d}/${b * c}`,
      sentence: `${a}/${b} ÷ ${c}/${d} = ${a}/${b} × ${d}/${c} = ${ans}`,
    });
  }
  // ---------- 소수의 나눗셈 2: 같은 배로 키워도 몫은 그대로 ----------
  if (type === 'decDivDec') {
    const q = randInt(2, 15), bb = randInt(2, 9), sc = pick([1, 1, 2]);
    const B = dec(bb, sc), A = dec(q * bb, sc);
    return mc({
      type, desc: `decDivDec:${A}÷${B}`, answer: q,
      text: `<span class="em">${A} ÷ ${B}</span> = ?`, say: `${A} 나누기 ${B}는 얼마일까?`,
      visual: big(`${A} ÷ ${B} = ${q * bb} ÷ ${bb}  (둘 다 ${sc === 1 ? 10 : 100}배)`),
      options: nOpts(q, [q * 10, q + 1, Math.max(1, q - 1), q * bb], { min: 1, max: 999 }),
      hint: `나누는 수와 나누어지는 수를 똑같이 ${sc === 1 ? 10 : 100}배 하면 몫은 그대로야.`,
      hint3: `${q * bb} ÷ ${bb} = ${q}`,
      sentence: `${A} ÷ ${B} = ${q * bb} ÷ ${bb} = ${q}`,
    });
  }
  if (type === 'decDivRound') {
    const a = randInt(10, 99), b = pick([3, 6, 7, 9]);
    if (a % b === 0) return gen(type);
    const q10 = Math.round((a * 10) / b); // 반올림 소수 첫째
    const ans = dec(q10, 1);
    return mc({
      type, desc: `decDivRound:${a}÷${b}`, answer: ans,
      text: `<span class="em">${a} ÷ ${b}</span>의 몫을 반올림하여 소수 첫째 자리까지 나타내면?`, say: `${a} 나누기 ${b}의 몫을 반올림해서 소수 첫째 자리까지 나타내 봐.`,
      visual: big(`${a} ÷ ${b} = ${dec(Math.floor((a * 100) / b), 2)}…`),
      options: dOpts(ans, [dec(Math.floor((a * 10) / b), 1) === ans ? dec(Math.floor((a * 10) / b) + 1, 1) : dec(Math.floor((a * 10) / b), 1), dec(q10 + 10, 1), String(Math.round(a / b)), dec(Math.floor((a * 100) / b), 2)]),
      hint: '소수 둘째 자리까지 구한 뒤, 둘째 자리 숫자를 보고 올릴지 버릴지 정해.', hint3: `${dec(Math.floor((a * 100) / b), 2)} → ${ans}`,
      sentence: `${a} ÷ ${b} ≈ ${ans}`,
    });
  }
  // ---------- 공간과 입체: 위에서 본 모양에 층 수 ----------
  if (type === 'stackCount') {
    const r = randInt(2, 3), c = randInt(2, 3);
    const g = Array.from({ length: r }, () => Array.from({ length: c }, () => randInt(1, 3)));
    const ans = g.flat().reduce((s, v) => s + v, 0);
    const u = 46;
    const top = svg(c * u + 20, r * u + 20, g.map((row, i) => row.map((v, j) => `<rect x="${10 + j * u}" y="${10 + i * u}" width="${u}" height="${u}" fill="${['', COL.SUN, COL.SKY, COL.GRAPE][v]}" stroke="${COL.INK}" stroke-width="2"/>${T(10 + j * u + u / 2, 10 + i * u + u / 2 + 8, String(v), { size: 22 })}`).join('')).join(''));
    return mc({
      type, desc: `stackCount:${JSON.stringify(g)}`, answer: ans,
      text: `위에서 본 모양에 <span class="em">쌓은 층 수</span>를 썼어. 쌓기나무는 모두 몇 개?`, say: '위에서 본 모양의 칸마다 쌓은 개수가 쓰여 있어. 쌓기나무는 모두 몇 개일까?',
      visual: top,
      options: nOpts(ans, [r * c, ans + 1, ans - 1, r * c * 3], { min: 1, max: 40 }),
      hint: '칸마다 적힌 수가 그 자리에 쌓은 개수야. 모두 더해!', hint3: g.flat().join(' + '),
      sentence: `${g.flat().join(' + ')} = ${ans}개`,
    });
  }
  // ---------- 비례식과 비례배분 ----------
  if (type === 'propRatio') {
    const a = randInt(1, 9), b = randInt(2, 9), k = randInt(2, 9);
    if (a === b) return gen(type);
    const pos = randInt(0, 1);
    const ans = pos ? b * k : a * k;
    return mc({
      type, desc: `propRatio:${a}:${b}:${k}:${pos}`, answer: ans,
      text: pos ? `<span class="em">${a} : ${b} = ${a * k} : □</span>  □ 안의 수는?` : `<span class="em">${a} : ${b} = □ : ${b * k}</span>  □ 안의 수는?`,
      say: '비례식에서 네모 안에 들어갈 수는?',
      visual: big(`× ${k}`),
      options: nOpts(ans, [pos ? b + k : a + k, pos ? a * k : b * k, ans + k], { min: 1, max: 200 }),
      hint: '비의 전항과 후항에 같은 수를 곱해도 비율은 같아. 몇 배가 됐지?', hint3: `${pos ? `${a} → ${a * k}` : `${b} → ${b * k}`}: ${k}배 → □ = ${pos ? b : a} × ${k}`,
      sentence: `${a} : ${b} = ${a * k} : ${b * k}  (외항의 곱 ${a * b * k} = 내항의 곱 ${a * b * k})`,
    });
  }
  if (type === 'propShare') {
    const a = randInt(1, 5), b = randInt(1, 5), unit = randInt(2, 12);
    if (a === b) return gen(type);
    const N = (a + b) * unit, who = randInt(0, 1), ans = (who ? b : a) * unit;
    const thing = pick(['사탕', '구슬', '색종이', '딱지']);
    return mc({
      type, desc: `propShare:${N}:${a}:${b}:${who}`, answer: ans,
      text: `${thing} <span class="em">${N}개</span>를 형과 동생이 <span class="em">${a} : ${b}</span>로 나누면 ${who ? '동생' : '형'}은 몇 개?`, say: `${thing} ${N}개를 형과 동생이 ${a} 대 ${b}로 나누면 ${who ? '동생' : '형'}은 몇 개일까?`,
      visual: big(`한 바퀴에 형 ${a}개 + 동생 ${b}개 = ${a + b}개`),
      options: nOpts(ans, [(who ? a : b) * unit, N / 2, N - unit, unit * (a + b - 1)].filter((v) => Number.isInteger(v) && v !== ans), { min: 1, max: 999 }),
      hint: `한 바퀴 돌 때마다 ${a + b}개씩 나눠 줘. 몇 바퀴 돌까?`, hint3: `${N} ÷ ${a + b} = ${unit}바퀴 → ${who ? b : a} × ${unit}`,
      sentence: `${N} × ${who ? b : a}/${a + b} = ${ans}`,
    });
  }
  if (type === 'simplifyRatio') {
    const a = randInt(1, 9), b = randInt(1, 9);
    if (gcd(a, b) > 1 || a === b) return gen(type);
    const form = randInt(0, 1), m = pick([2, 3, 4, 5]);
    const ans = `${a} : ${b}`;
    const L = form ? `${dec(a * m, 1)} : ${dec(b * m, 1)}` : `${a * m * 2} : ${b * m * 2}`;
    return mc({
      type, desc: `simplifyRatio:${L}`, answer: ans,
      text: `<span class="em">${L}</span>${josa(L, '를')} 가장 간단한 자연수의 비로 나타내면?`, say: `${J(L, '를')} 가장 간단한 자연수의 비로 나타내 봐.`,
      visual: big(form ? '× 10 해서 자연수로 → 공약수로 나누기' : '두 수를 같은 수로 나누기'),
      options: opts(ans, [`${b} : ${a}`, `${a * 2} : ${b * 2}`, `${a * m} : ${b * m}`, `${a + 1} : ${b + 1}`]),
      hint: form ? '먼저 10배 해서 자연수로 만들어.' : '두 수의 최대공약수로 나눠 봐.', hint3: form ? `${a * m * 10} : ${b * m * 10} → ÷ ${m * 10}` : `÷ ${m * 2}`,
      sentence: `${L} = ${ans}`,
    });
  }
  // ---------- 원주와 원의 넓이: 잘라 붙여 직사각형 ----------
  if (type === 'circumference') {
    const d = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), rev = Math.random() < 0.4;
    const C = d * 314; // ÷100
    const Cs = dec(C, 2);
    if (rev) {
      return mc({
        type, desc: `circumference:r${d}`, answer: d,
        text: `원주가 <span class="em">${Cs} cm</span>인 원의 지름은 몇 cm? (원주율 3.14)`, say: `원주가 ${Cs} 센티미터인 원의 지름은?`,
        visual: big(`원주 = 지름 × 3.14`),
        options: nOpts(d, [d * 2, d / 2, d + 1].filter((v) => Number.isInteger(v)), { min: 1, max: 99 }),
        hint: '원주는 지름의 약 3.14배. 거꾸로 가려면 ÷ 3.14', hint3: `${Cs} ÷ 3.14 = ${d}`,
        sentence: `지름 = ${Cs} ÷ 3.14 = ${d} cm`,
      });
    }
    return mc({
      type, desc: `circumference:${d}`, answer: Cs,
      text: `지름이 <span class="em">${d} cm</span>인 원의 원주는 몇 cm? (원주율 3.14)`, say: `지름이 ${d} 센티미터인 원의 원주는?`,
      visual: big(`원주 ÷ 지름 = 3.14 (어느 원이나 같아)`),
      options: dOpts(Cs, [dec(C * 2, 2), dec(C / 2, 2), dec(d * d * 314, 2), dec(d * 300, 2)]),
      hint: '원주는 지름의 약 3.14배야.', hint3: `${d} × 3.14`,
      sentence: `${d} × 3.14 = ${Cs} cm`,
    });
  }
  if (type === 'circleArea') {
    const r = randInt(2, 10), A = r * r * 314;
    const As = dec(A, 2);
    return mc({
      type, desc: `circleArea:${r}`, answer: As,
      text: `반지름이 <span class="em">${r} cm</span>인 원의 넓이는 몇 ㎠? (원주율 3.14)`, say: `반지름이 ${r} 센티미터인 원의 넓이는?`,
      visual: big(`잘라 붙이면 직사각형: 가로 = 원주의 반, 세로 = 반지름`),
      options: dOpts(As, [dec(2 * r * 314, 2), dec(4 * r * r * 314, 2), dec(r * 314, 2), dec(r * r * 300, 2)]),
      hint: '원을 잘게 잘라 엇갈려 붙이면 직사각형! 가로는 원주의 반(반지름 × 3.14), 세로는 반지름.', hint3: `${r} × ${r} × 3.14`,
      sentence: `${r} × ${r} × 3.14 = ${As}㎠`,
    });
  }
  // ---------- 원기둥·원뿔·구 ----------
  if (type === 'solidParts') {
    const Q = pick([
      ['원기둥의 밑면은 몇 개?', '2', ['1', '0', '3']],
      ['원뿔의 꼭짓점은 몇 개?', '1', ['0', '2', '3']],
      ['원뿔의 밑면은 몇 개?', '1', ['2', '0', '3']],
      ['구를 어느 방향으로 잘라도 나오는 단면의 모양은?', '원', ['직사각형', '삼각형', '정사각형']],
      ['원기둥을 펼친 전개도에서 옆면의 모양은?', '직사각형', ['원', '삼각형', '부채꼴']],
      ['원뿔을 앞에서 본 모양은?', '삼각형', ['원', '직사각형', '사다리꼴']],
      ['원기둥을 앞에서 본 모양은?', '직사각형', ['원', '삼각형', '오각형']],
    ]);
    return mc({
      type, desc: `solidParts:${Q[0]}`, answer: Q[1],
      text: `<span class="em">${Q[0]}</span>`, say: Q[0],
      visual: big('🥫 원기둥 · 🍦 원뿔 · ⚽ 구'),
      options: opts(Q[1], Q[2]),
      hint: '주변에서 닮은 물건(통조림 캔, 아이스크림 콘, 공)을 떠올려 봐.', hint3: `답: ${Q[1]}`,
      sentence: `${Q[0]} → ${Q[1]}`,
    });
  }
  if (type === 'cylinderNet') {
    const r = randInt(2, 6), h = randInt(3, 12), what = randInt(0, 1);
    const W = dec(2 * r * 314, 2);
    if (what === 0) {
      return mc({
        type, desc: `cylinderNet:w${r}`, answer: W,
        text: `반지름이 <span class="em">${r} cm</span>인 원기둥의 전개도에서 옆면(직사각형)의 가로는 몇 cm? (원주율 3.14)`, say: `반지름 ${r} 센티미터인 원기둥의 전개도에서 옆면 가로의 길이는?`,
        visual: big('옆면을 감으면 밑면 둘레를 한 바퀴'),
        options: dOpts(W, [dec(r * 314, 2), dec(r * r * 314, 2), String(h), dec(4 * r * 314, 2)]),
        hint: '옆면의 가로는 밑면(원)의 둘레와 꼭 맞아.', hint3: `원주 = ${2 * r} × 3.14`,
        sentence: `가로 = 원주 = ${2 * r} × 3.14 = ${W} cm`,
      });
    }
    return mc({
      type, desc: `cylinderNet:h${r},${h}`, answer: h,
      text: `높이가 <span class="em">${h} cm</span>, 반지름이 ${r} cm인 원기둥의 전개도에서 옆면의 세로는 몇 cm?`, say: `높이 ${h} 센티미터인 원기둥의 전개도에서 옆면 세로의 길이는?`,
      visual: big('옆면의 세로 = 원기둥의 높이'),
      options: nOpts(h, [r, 2 * r, h + r], { min: 1, max: 40 }),
      hint: '옆면을 다시 말아 세우면 세로는 어디가 될까?', hint3: `세로 = 높이 = ${h}`,
      sentence: `옆면 세로 = 높이 = ${h} cm`,
    });
  }
  throw new Error('e6x: 없는 유형 ' + type);
}

export const TYPES = {
  fracDivNat: ['relation', 'split'], fracDivWhole: ['relation', 'split'],
  prismCount: ['shape', 'diff'], prismName: ['shape', 'sameShape'],
  decDivNat: ['sense', 'base'], decDivNatZero: ['sense', 'base'],
  ratioValue: ['relation', 'times'], percentOf: ['relation', 'base'],
  bandGraph: ['logic', 'picture'], circleGraphPct: ['logic', 'picture'],
  cuboidVolume: ['area', 'rect'], cuboidSurface: ['area', 'rect'],
  fracDivFrac: ['relation', 'sameShape'], fracDivFracMul: ['relation', 'times'],
  decDivDec: ['relation', 'times'], decDivRound: ['sense', 'base'],
  stackCount: ['shape', 'picture'],
  propRatio: ['relation', 'times'], propShare: ['relation', 'split'], simplifyRatio: ['relation', 'times'],
  circumference: ['shape', 'rect'], circleArea: ['area', 'rect'],
  solidParts: ['shape', 'sameShape'], cylinderNet: ['shape', 'rect'],
};
