// 초3 엔진 전용 유형 (M7-2) — 5칸 계단 ③드릴·④응용 재료. 유형 id 'x.{이름}'
// 원리: 자리끼리 · 가까운 몇백으로 어림 · 곱 = 같은 묶음 · 나눗셈 = 곱셈 거꾸로 · 단위 = 기준 하나가 몇 개
//       · 분수 = 똑같이 나눈 조각 · 0.1 = 10칸 중 한 칸 · 지름 = 반지름 두 개 · 그림 하나 = 몇 개
import { mc, nOpts, opts, randInt, pick, gcd, table, svgText as T, COL } from '../render/kit2.js';
import { josa } from '../template.js';
const J = (w, j) => w + josa(w, j);

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const so = (ans, ds) => opts(ans, [...new Set(ds.map(String))].filter((x) => x !== ans && !/NaN|undefined|-\d/.test(x)));
const dec1 = (n) => (n % 10 ? `${Math.floor(n / 10)}.${n % 10}` : String(n / 10));
const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`);
const clock = (t) => `${Math.floor(t / 60)}시${t % 60 ? ` ${t % 60}분` : ''}`;
const UJ = { L: '는', mL: '는', kg: '은', g: '은' };

// 10칸 막대(소수 0.1)
const tenBar = (k) => svg(420, 70, [...Array(10)].map((_, i) => `<rect x="${10 + i * 40}" y="10" width="40" height="50" fill="${i < k ? COL.SKY : '#fff'}" stroke="${COL.INK}" stroke-width="2"/>`).join(''));
// 같은 크기 원 n개를 나란히(지름 이어 붙이기)
const circlesRow = (n, r) => svg(40 + n * 60, 100, [...Array(n)].map((_, i) => `<circle cx="${50 + i * 60}" cy="50" r="30" fill="${COL.LEAF}" fill-opacity=".35" stroke="${COL.INK}" stroke-width="2.5"/>`).join('') + `<line x1="20" y1="92" x2="${20 + n * 60}" y2="92" stroke="${COL.BERRY}" stroke-width="3"/>${T(30 + n * 30, 90, '?', { size: 16 })}${T(65, 46, `반지름 ${r}`, { size: 12 })}`);
// 그림그래프 행: 큰 그림 b개, 작은 그림 s개
const picRow = (label, b, s, unitBig) => `<tr><th>${label}</th><td style="text-align:left;font-size:26px">${'🍎'.repeat(b)}<span style="font-size:16px">${'🍎'.repeat(s)}</span></td></tr>`;

export function gen(type) {
  // ================= 1학기 =================
  // ---------- 덧셈과 뺄셈 ----------
  if (type === 'sub3d') {
    const a = randInt(300, 999), b = randInt(110, a - 50);
    if ((a % 10) >= (b % 10) && (Math.floor(a / 10) % 10) >= (Math.floor(b / 10) % 10)) return gen(type); // 받아내림 한 번은 있게
    const ans = a - b;
    const noBorrow = [2, 1, 0].reduce((s, p) => s + Math.abs(Math.floor(a / 10 ** p) % 10 - Math.floor(b / 10 ** p) % 10) * 10 ** p, 0);
    return mc({
      type, desc: `sub3d:${a}-${b}`, answer: ans,
      text: `<span class="em">${a} − ${b}</span> = ?`, say: `${a} 빼기 ${b}는?`,
      visual: table([['', '백', '십', '일'], ['', ...String(a).padStart(3, ' ')], ['−', ...String(b).padStart(3, ' ')]]),
      options: nOpts(ans, [noBorrow, ans + 100, ans - 10, ans + 10], { min: 1, max: 999 }),
      hint: '같은 자리끼리 빼. 뺄 수 없으면 바로 윗자리에서 10을 빌려 와.', hint3: `일의 자리부터: ${a % 10} − ${b % 10}`,
      sentence: `${a} − ${b} = ${ans}`,
    });
  }
  if (type === 'addNear') {
    const base = randInt(2, 8) * 100, d = randInt(1, 4), a = base - d;
    if (Math.random() < 0.4) {
      const top = randInt(base + 50, base + 400), r = top - a;
      return mc({
        type, desc: `addNear:${top}-${a}`, answer: r,
        text: `<span class="em">${top} − ${a}</span> = ?`, say: `${top} 빼기 ${a}는?`,
        visual: big(`${a}는 ${base}보다 ${d} 작아`),
        options: nOpts(r, [top - base, top - base - d, r + 10, r - 10], { min: 1, max: 999 }),
        hint: `${a} 대신 ${base}를 빼면 쉬워. 그런데 ${d}만큼 더 뺐으니까 다시 ${d}를 더해.`, hint3: `${top} − ${base} + ${d}`,
        sentence: `${top} − ${base} + ${d} = ${r}`,
      });
    }
    const b = randInt(120, 580), ans = a + b;
    return mc({
      type, desc: `addNear:${a}+${b}`, answer: ans,
      text: `<span class="em">${a} + ${b}</span> = ?`, say: `${a} 더하기 ${b}는?`,
      visual: big(`${a}는 ${base}보다 ${d} 작아`),
      options: nOpts(ans, [base + b, base + b + d, ans + 10, ans - 100], { min: 1, max: 1999 }),
      hint: `${a}를 ${base}로 생각해서 더하고, 더 더한 ${d}를 빼.`, hint3: `${base} + ${b} − ${d}`,
      sentence: `${base} + ${b} − ${d} = ${ans}`,
    });
  }
  // ---------- 평면도형 ----------
  if (type === 'lineKind') {
    const L = [['양쪽 끝이 있는 곧은 선', '선분'], ['한 점에서 시작해 한쪽으로 끝없이 늘인 곧은 선', '반직선'], ['양쪽으로 끝없이 늘인 곧은 선', '직선']];
    const [d, ans] = pick(L);
    const pic = { 선분: '●━━━━━━●', 반직선: '●━━━━━━▶', 직선: '◀━━━━━━▶' }[ans];
    return mc({
      type, desc: `lineKind:${ans}`, answer: ans,
      text: `${d}의 이름은?`, say: `${d}의 이름은 무엇일까?`,
      visual: big(pic),
      options: so(ans, ['선분', '반직선', '직선', '곡선']),
      hint: '끝이 몇 개 있는지 봐. 끝이 있으면 점, 끝없이 늘이면 화살표!', hint3: { 선분: '끝 2개', 반직선: '끝 1개', 직선: '끝 0개' }[ans],
      sentence: `${d} → ${ans}`,
    });
  }
  if (type === 'rectSquare') {
    if (Math.random() < 0.5) {
      const S = pick([['직사각형', 4], ['정사각형', 4], ['직각삼각형', 1], ['삼각형(직각 없음)', 0]]);
      const ans = S[1];
      return mc({
        type, desc: `rectSquare:right:${S[0]}`, answer: ans,
        text: `${J(S[0], '은')} 직각이 몇 개 있을까?`, say: `${S[0]}에는 직각이 몇 개 있을까?`,
        visual: big('직각 = 종이를 반듯하게 두 번 접은 모서리'),
        options: nOpts(ans, [0, 1, 2, 3, 4], { min: 0, max: 4 }),
        hint: '꼭짓점마다 삼각자의 직각을 대 본다고 생각해.', hint3: `${S[0]}의 꼭짓점을 하나씩 봐`,
        sentence: `${S[0]}: 직각 ${ans}개`,
      });
    }
    const a = randInt(3, 12), sq = Math.random() < 0.45, b = sq ? a : randInt(3, 12);
    if (!sq && a === b) return gen(type);
    const ans = sq ? '정사각형' : '직사각형';
    return mc({
      type, desc: `rectSquare:side:${a},${b}`, answer: ans,
      text: `네 각이 모두 직각이고, 이웃한 두 변이 <span class="em">${a}cm, ${b}cm</span>인 사각형의 이름으로 가장 알맞은 것은?`, say: `네 각이 모두 직각이고 이웃한 두 변이 ${a}, ${b} 센티미터인 사각형은?`,
      visual: big('네 변의 길이가 모두 같은가?'),
      options: so(ans, ['정사각형', '직사각형', '삼각형', '원']),
      hint: '네 각이 직각이면 직사각형. 그중 네 변의 길이까지 모두 같으면?', hint3: sq ? '네 변이 모두 같아' : '이웃한 두 변이 달라',
      sentence: `${a}cm, ${b}cm → ${ans}`,
    });
  }
  // ---------- 길이와 시간 ----------
  if (type === 'lenConvert') {
    const k = randInt(0, 3);
    if (k === 0) { const c = randInt(2, 30), m = randInt(1, 9); const ans = c * 10 + m; return mc({ type, desc: `len:cm${c}mm${m}`, answer: ans, text: `<span class="em">${c}cm ${m}mm</span>는 몇 mm?`, say: `${c}센티미터 ${m}밀리미터는 몇 밀리미터?`, visual: big('1cm = 10mm'), options: nOpts(ans, [c + m, c * 100 + m, ans + 10], { min: 1, max: 9999 }), hint: '1cm 안에 1mm가 10개 들어 있어.', hint3: `${c} × 10 + ${m}`, sentence: `${c}cm ${m}mm = ${ans}mm` }); }
    if (k === 1) { const n = randInt(12, 199), ans = `${Math.floor(n / 10)}cm ${n % 10}mm`; if (n % 10 === 0) return gen(type); return mc({ type, desc: `len:mm${n}`, answer: ans, text: `<span class="em">${n}mm</span>는 몇 cm 몇 mm?`, say: `${n}밀리미터는 몇 센티미터 몇 밀리미터?`, visual: big('10mm = 1cm'), options: so(ans, [`${Math.floor(n / 100)}cm ${n % 100}mm`, `${n % 10}cm ${Math.floor(n / 10)}mm`, `${Math.floor(n / 10) + 1}cm ${n % 10}mm`]), hint: '10mm씩 묶으면 1cm가 돼.', hint3: `${n} = ${Math.floor(n / 10) * 10} + ${n % 10}`, sentence: `${n}mm = ${ans}` }); }
    if (k === 2) { const km = randInt(1, 9), m = randInt(1, 999); const ans = km * 1000 + m; return mc({ type, desc: `len:km${km}m${m}`, answer: ans, text: `<span class="em">${km}km ${m}m</span>는 몇 m?`, say: `${km}킬로미터 ${m}미터는 몇 미터?`, visual: big('1km = 1000m'), options: nOpts(ans, [km * 100 + m, km + m, km * 10000 + m, ans + 100], { min: 1, max: 99999 }), hint: '1km 안에 1m가 1000개.', hint3: `${km} × 1000 + ${m}`, sentence: `${km}km ${m}m = ${ans}m` }); }
    const n = randInt(1050, 9900); if (n % 1000 === 0) return gen(type);
    const ans = `${Math.floor(n / 1000)}km ${n % 1000}m`;
    return mc({ type, desc: `len:m${n}`, answer: ans, text: `<span class="em">${n}m</span>는 몇 km 몇 m?`, say: `${n}미터는 몇 킬로미터 몇 미터?`, visual: big('1000m = 1km'), options: so(ans, [`${Math.floor(n / 100)}km ${n % 100}m`, `${Math.floor(n / 1000) + 1}km ${n % 1000}m`, `${Math.floor(n / 10)}km ${n % 10}m`]), hint: '1000m씩 묶어 봐.', hint3: `${n} = ${Math.floor(n / 1000) * 1000} + ${n % 1000}`, sentence: `${n}m = ${ans}` });
  }
  if (type === 'timeAdd' || type === 'timeSub') {
    const start = randInt(8, 10) * 60 + randInt(0, 11) * 5, dur = randInt(1, 2) * 60 * (Math.random() < 0.3 ? 1 : 0) + randInt(2, 11) * 5;
    if (type === 'timeAdd') {
      const ans = clock(start + dur);
      return mc({
        type, desc: `timeAdd:${start}+${dur}`, answer: ans,
        text: `<span class="em">${clock(start)}</span>에 시작해서 <span class="em">${hm(dur)}</span> 동안 했어. 끝난 시각은?`, say: `${clock(start)}에 시작해서 ${hm(dur)} 동안 했으면 끝난 시각은?`,
        visual: big('60분 = 1시간'),
        options: so(ans, [clock(start + dur - 60), clock(start + dur + 60), `${Math.floor(start / 60) + Math.floor(dur / 60)}시 ${start % 60 + dur % 60}분`, clock(start + dur + 10)].filter((x) => !/ \d{3}분|6\d분|7\d분|8\d분|9\d분/.test(x))),
        hint: '시는 시끼리, 분은 분끼리 더해. 분이 60을 넘으면 1시간으로 바꿔.', hint3: `${start % 60}분 + ${dur % 60}분`,
        sentence: `${clock(start)} + ${hm(dur)} = ${ans}`,
      });
    }
    const end = start + dur, ans = hm(dur);
    return mc({
      type, desc: `timeSub:${start}-${end}`, answer: ans,
      text: `<span class="em">${clock(start)}</span>부터 <span class="em">${clock(end)}</span>까지는 몇 시간 몇 분일까?`, say: `${clock(start)}부터 ${clock(end)}까지 걸린 시간은?`,
      visual: big('끝난 시각 − 시작한 시각'),
      options: so(ans, [hm(dur + 60), hm(Math.abs(dur - 60) || 30), hm(dur + 10), hm(dur + 40)]),
      hint: '분끼리 뺄 수 없으면 1시간을 60분으로 바꿔 빌려 와.', hint3: `${clock(end)} − ${clock(start)}`,
      sentence: `${clock(end)} − ${clock(start)} = ${ans}`,
    });
  }
  // ---------- 분수와 소수 ----------
  if (type === 'decTenth') {
    const k = randInt(0, 2);
    if (k === 0) {
      const n = randInt(1, 9), ans = `0.${n}`;
      return mc({ type, desc: `decTenth:bar${n}`, answer: ans, text: '색칠한 부분을 소수로 나타내면?', say: '전체를 10칸으로 나눴어. 색칠한 부분을 소수로 나타내 봐.', visual: tenBar(n), options: so(ans, [`0.${10 - n}`, `${n}`, `0.0${n}`, `${n}/10`]), hint: '1을 10칸으로 나눈 한 칸이 0.1이야.', hint3: `0.1이 ${n}개`, sentence: `${n}/10 = 0.${n}` });
    }
    if (k === 1) {
      const n = randInt(11, 99); if (n % 10 === 0) return gen(type);
      const ans = dec1(n);
      return mc({ type, desc: `decTenth:cnt${n}`, answer: ans, text: `0.1이 <span class="em">${n}개</span>인 수는?`, say: `0.1이 ${n}개인 수는?`, visual: big('0.1이 10개 = 1'), options: so(ans, [String(n), `0.${n}`, dec1(n + 10), dec1(n - 1)]), hint: '0.1이 10개면 1이 돼. 10개씩 묶어 봐.', hint3: `1이 ${Math.floor(n / 10)}개, 0.1이 ${n % 10}개`, sentence: `0.1이 ${n}개 = ${ans}` });
    }
    const a = randInt(11, 99), b = randInt(11, 99);
    if (a === b || a % 10 === 0 || b % 10 === 0) return gen(type);
    const ans = dec1(Math.max(a, b));
    return mc({ type, desc: `decTenth:cmp${a},${b}`, answer: ans, text: `<span class="em">${dec1(a)}</span>와 <span class="em">${dec1(b)}</span> 중 더 큰 수는?`, say: `${dec1(a)}와 ${dec1(b)} 중 어느 수가 더 클까?`, visual: big('자연수 부분부터, 같으면 소수 부분'), options: so(ans, [dec1(Math.min(a, b)), '두 수가 같아']), hint: '0.1이 몇 개인지로 바꿔서 비교해 봐.', hint3: `0.1이 ${a}개와 ${b}개`, sentence: `${dec1(a)}과 ${dec1(b)} → ${ans}이 더 커` });
  }
  // ================= 2학기 =================
  if (type === 'mul3x1') {
    const a = randInt(112, 489), b = randInt(2, 9), ans = a * b;
    const h = Math.floor(a / 100) * 100, t = Math.floor(a / 10) % 10 * 10, o = a % 10;
    return mc({
      type, desc: `mul3x1:${a}x${b}`, answer: ans,
      text: `<span class="em">${a} × ${b}</span> = ?`, say: `${a} 곱하기 ${b}는?`,
      visual: table([['', '백', '십', '일'], [`× ${b}`, `${h} × ${b}`, `${t} × ${b}`, `${o} × ${b}`]]),
      options: nOpts(ans, [Math.floor(a / 100) * b * 100 + (t * b) % 100 + (o * b) % 10, ans + 100, ans - b, ans + 10], { min: 1, max: 9999 }),
      hint: '백·십·일 자리로 쪼개 곱하고 모두 더해.', hint3: `${h * b} + ${t * b} + ${o * b}`,
      sentence: `${a} × ${b} = ${h * b} + ${t * b} + ${o * b} = ${ans}`,
    });
  }
  if (type === 'div3x1') {
    const d = randInt(2, 9), q = randInt(21, 99), r = Math.random() < 0.5 ? 0 : randInt(1, d - 1), N = q * d + r;
    if (N < 100 || N > 999) return gen(type);
    const S = (q, r) => (r ? `몫 ${q}, 나머지 ${r}` : `몫 ${q}`);
    const ans = S(q, r);
    return mc({
      type, desc: `div3x1:${N}/${d}`, answer: ans,
      text: `<span class="em">${N} ÷ ${d}</span>의 몫과 나머지는?`, say: `${N} 나누기 ${d}는?`,
      visual: big(`${d}씩 덜어 내기: 큰 묶음부터`),
      options: so(ans, [S(q + 1, r), S(q - 1, r + d), S(q, r + 1), S(Math.floor(q / 10), r)]),
      hint: `${d} × 10, ${d} × 20 … 처럼 큰 묶음부터 덜어 내 봐.`, hint3: `${d} × ${q} = ${d * q}`,
      sentence: `${N} ÷ ${d} = ${q}${r ? ` … ${r}` : ''} (확인: ${d} × ${q}${r ? ` + ${r}` : ''} = ${N})`,
    });
  }
  // ---------- 원 ----------
  if (type === 'circleParts') {
    const k = randInt(0, 2), r = randInt(2, 15);
    if (k === 0) return mc({ type, desc: `circle:r2d${r}`, answer: 2 * r, text: `반지름이 <span class="em">${r}cm</span>인 원의 지름은 몇 cm?`, say: `반지름이 ${r}센티미터인 원의 지름은?`, visual: big('지름 = 반지름 두 개'), options: nOpts(2 * r, [r, r + 2, 4 * r], { min: 1, max: 99 }), hint: '지름은 원의 중심을 지나서 반지름 두 개를 이은 거야.', hint3: `${r} × 2`, sentence: `지름 = ${r} × 2 = ${2 * r}cm` });
    if (k === 1) return mc({ type, desc: `circle:d2r${r}`, answer: r, text: `지름이 <span class="em">${2 * r}cm</span>인 원의 반지름은 몇 cm?`, say: `지름이 ${2 * r}센티미터인 원의 반지름은?`, visual: big('반지름 = 지름의 반'), options: nOpts(r, [2 * r, 4 * r, r + 1], { min: 1, max: 99 }), hint: '지름을 반으로 나누면 반지름.', hint3: `${2 * r} ÷ 2`, sentence: `반지름 = ${2 * r} ÷ 2 = ${r}cm` });
    const n = randInt(2, 5), rr = randInt(2, 8), ans = 2 * rr * n;
    return mc({ type, desc: `circle:row${n}x${rr}`, answer: ans, text: `반지름이 <span class="em">${rr}cm</span>인 원 ${n}개를 한 줄로 맞닿게 놓았어. 빨간 선의 길이는?`, say: `반지름이 ${rr}센티미터인 원 ${n}개를 한 줄로 놓았을 때 전체 길이는?`, visual: circlesRow(n, rr), options: nOpts(ans, [rr * n, ans + 2 * rr, 2 * rr], { min: 1, max: 200 }), hint: '원 하나가 지름만큼 차지해.', hint3: `지름 ${2 * rr} × ${n}`, sentence: `${2 * rr} × ${n} = ${ans}cm` });
  }
  // ---------- 분수 ----------
  if (type === 'fracKind') {
    const d = randInt(2, 9), kind = randInt(0, 2);
    const t = kind === 0 ? `${randInt(1, d - 1)}/${d}` : kind === 1 ? `${randInt(d, d * 2 + 1)}/${d}` : `${randInt(1, 3)} ${randInt(1, d - 1)}/${d}`;
    const ans = ['진분수', '가분수', '대분수'][kind];
    return mc({
      type, desc: `fracKind:${t}`, answer: ans,
      text: `<span class="em">${t}</span>${josa(t, '은')} 어떤 분수일까?`, say: `${t.replace(/(\d+)\/(\d+)/, '$2분의 $1')}은 어떤 분수일까?`,
      visual: big('분자 < 분모 · 분자 ≥ 분모 · 자연수 + 진분수'),
      options: so(ans, ['진분수', '가분수', '대분수', '단위분수']),
      hint: '분자와 분모를 견줘 봐. 앞에 자연수가 붙어 있으면?', hint3: kind === 2 ? '자연수 + 진분수' : kind === 1 ? '분자가 분모와 같거나 커' : '분자가 분모보다 작아',
      sentence: `${t} → ${ans}`,
    });
  }
  if (type === 'mixConvert') {
    const d = randInt(2, 9), w = randInt(1, 4), n = randInt(1, d - 1);
    if (gcd(n, d) !== 1) return gen(type);
    const imp = `${w * d + n}/${d}`, mix = `${w} ${n}/${d}`;
    const toImp = Math.random() < 0.5;
    const ans = toImp ? imp : mix;
    return mc({
      type, desc: `mixConvert:${mix}:${toImp}`, answer: ans,
      text: toImp ? `대분수 <span class="em">${mix}</span>${josa(mix, '을')} 가분수로 나타내면?` : `가분수 <span class="em">${imp}</span>${josa(imp, '을')} 대분수로 나타내면?`,
      say: toImp ? `대분수 ${w}와 ${d}분의 ${n}을 가분수로 나타내면?` : `가분수 ${d}분의 ${w * d + n}을 대분수로 나타내면?`,
      visual: big(`1 = ${d}/${d}`),
      options: so(ans, toImp ? [`${w + n}/${d}`, `${w * n + d}/${d}`, `${w * d + n + 1}/${d}`] : [`${w + 1} ${n}/${d}`, `${n} ${w}/${d}`, `${w} ${n + 1 < d ? n + 1 : n - 1 || 1}/${d}`]),
      hint: `자연수 1은 1/${d} 조각 ${d}개야.`, hint3: toImp ? `${w} × ${d} + ${n}` : `${w * d + n} 안에 ${d}가 몇 번?`,
      sentence: `${mix} = ${imp}`,
    });
  }
  // ---------- 들이와 무게 ----------
  if (type === 'unitConvert') {
    const [U, u, k] = pick([['L', 'mL', '리터', '밀리리터'], ['kg', 'g', '킬로그램', '그램']]).slice(0, 2).concat([Math.random() < 0.5]);
    const a = randInt(1, 9), b = randInt(1, 999);
    if (k) {
      const ans = a * 1000 + b;
      return mc({ type, desc: `unit:${a}${U}${b}${u}`, answer: ans, text: `<span class="em">${a}${U} ${b}${u}</span>${UJ[u]} 몇 ${u}?`, say: `${a}${U} ${b}${u}는 몇 ${u}일까?`, visual: big(`1${U} = 1000${u}`), options: nOpts(ans, [a * 100 + b, a + b, a * 10000 + b], { min: 1, max: 99999 }), hint: `1${U} 안에 1${u}이 1000개.`, hint3: `${a} × 1000 + ${b}`, sentence: `${a}${U} ${b}${u} = ${ans}${u}` });
    }
    const n = a * 1000 + b, ans = `${a}${U} ${b}${u}`;
    return mc({ type, desc: `unit:${n}${u}`, answer: ans, text: `<span class="em">${n}${u}</span>${UJ[u]} 몇 ${U} 몇 ${u}?`, say: `${n}${u}는 몇 ${U} 몇 ${u}일까?`, visual: big(`1000${u} = 1${U}`), options: so(ans, [`${Math.floor(n / 100)}${U} ${n % 100}${u}`, `${a + 1}${U} ${b}${u}`, `${Math.floor(n / 10)}${U} ${n % 10}${u}`]), hint: `1000${u}씩 묶어 봐.`, hint3: `${n} = ${a * 1000} + ${b}`, sentence: `${n}${u} = ${ans}` });
  }
  if (type === 'capAdd') {
    const [U, u] = pick([['L', 'mL'], ['kg', 'g']]);
    const a1 = randInt(1, 6), b1 = randInt(100, 900), a2 = randInt(1, 5), b2 = randInt(100, 900), sub = Math.random() < 0.4;
    const x = a1 * 1000 + b1, y = a2 * 1000 + b2;
    if (sub && x <= y) return gen(type);
    const r = sub ? x - y : x + y, ans = `${Math.floor(r / 1000)}${U} ${r % 1000}${u}`;
    if (r % 1000 === 0 || r < 1000) return gen(type);
    return mc({
      type, desc: `capAdd:${x}${sub ? '-' : '+'}${y}`, answer: ans,
      text: `<span class="em">${a1}${U} ${b1}${u} ${sub ? '−' : '+'} ${a2}${U} ${b2}${u}</span> = ?`, say: `${a1}${U} ${b1}${u} ${sub ? '빼기' : '더하기'} ${a2}${U} ${b2}${u}는?`,
      visual: big(`1${U} = 1000${u}`),
      options: so(ans, [`${a1 + (sub ? -a2 : a2)}${U} ${sub ? Math.abs(b1 - b2) : b1 + b2}${u}`, `${Math.floor(r / 1000) + 1}${U} ${r % 1000}${u}`, `${Math.floor(r / 1000)}${U} ${(r % 1000 + 100) % 1000}${u}`].filter((t) => !/ \d{4}/.test(t))),
      hint: `${U}는 ${U}끼리, ${u}는 ${u}끼리. ${u}가 1000을 넘거나 모자라면 1${U}로 바꿔.`, hint3: `${u}끼리: ${b1} ${sub ? '−' : '+'} ${b2}`,
      sentence: `= ${ans}`,
    });
  }
  // ---------- 그림그래프 ----------
  if (type === 'picGraph') {
    const big10 = pick([10, 100]), rows = ['가', '나', '다', '라'].map((l) => [l, randInt(1, 5), randInt(0, 6)]);
    const i = randInt(0, 3), [l, b, s] = rows[i], ans = b * big10 + s * big10 / 10;
    const vals = rows.map(([, b, s]) => b * big10 + s * big10 / 10);
    const ask = Math.random() < 0.6 ? 'one' : 'max';
    const maxI = vals.indexOf(Math.max(...vals));
    if (ask === 'max' && vals.filter((v) => v === vals[maxI]).length > 1) return gen(type);
    const vis = `<table class="wtable">${rows.map(([l, b, s]) => picRow(`${l} 마을`, b, s)).join('')}</table><div class="small">큰 🍎 = ${big10}상자, 작은 🍎 = ${big10 / 10}상자</div>`;
    if (ask === 'max') {
      const a2 = `${rows[maxI][0]} 마을`;
      return mc({ type, desc: `picGraph:max:${vals}`, answer: a2, text: '사과를 가장 많이 거둔 마을은?', say: '그림그래프를 보고 사과를 가장 많이 거둔 마을을 골라 봐.', visual: vis, options: so(a2, rows.map((r) => `${r[0]} 마을`)), hint: '큰 그림부터 비교하고, 같으면 작은 그림을 비교해.', hint3: vals.map((v, k) => `${rows[k][0]} ${v}`).join(', '), sentence: `${a2}: ${vals[maxI]}상자` });
    }
    return mc({
      type, desc: `picGraph:${vals}:${i}`, answer: ans,
      text: `${l} 마을에서 거둔 사과는 몇 상자일까?`, say: `그림그래프에서 ${l} 마을의 사과는 몇 상자일까?`,
      visual: vis,
      options: nOpts(ans, [b + s, b * big10 + s, ans + big10, (b + s) * big10], { min: 1, max: 999 }),
      hint: '큰 그림과 작은 그림을 따로 세어서 곱한 다음 더해.', hint3: `큰 ${b}개 × ${big10} + 작은 ${s}개 × ${big10 / 10}`,
      sentence: `${b * big10} + ${s * big10 / 10} = ${ans}상자`,
    });
  }
  throw new Error('e3x: 없는 유형 ' + type);
}

export const TYPES = {
  sub3d: ['sense', 'base'], addNear: ['sense', 'easyNum'],
  lineKind: ['shape', 'sameShape'], rectSquare: ['shape', 'sameShape'],
  lenConvert: ['sense', 'base'], timeAdd: ['change', 'base'], timeSub: ['change', 'diff'],
  decTenth: ['sense', 'base'],
  mul3x1: ['area', 'split'], div3x1: ['relation', 'split'],
  circleParts: ['shape', 'times'], fracKind: ['relation', 'split'], mixConvert: ['relation', 'split'],
  unitConvert: ['sense', 'base'], capAdd: ['sense', 'base'], picGraph: ['logic', 'picture'],
};
