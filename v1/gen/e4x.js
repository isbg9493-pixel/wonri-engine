// 초4 엔진 전용 유형 (M7-2) — 5칸 계단 ③드릴·④응용 재료. 유형 id 'x.{이름}'
// 원리: 네 자리씩 끊어 읽기(만·억·조) · 각 = 돌아간 양 · 곱 = 직사각형 쪼개기 · 나눗셈 = 몇 번 덜어 내나
//       · 이동해도 모양은 그대로(위치·방향 무시) · 막대 = 칸 수 × 눈금 · 차이 = 변화(규칙)
//       · 같은 조각끼리 더하기 · 0.01이 몇 개 · 평행·수직으로 사각형 가르기 · 대각선 = 꼭짓점마다 세기
import { mc, nOpts, opts, randInt, pick, gcd, table, svgText as T, COL, angleSVG } from '../render/kit2.js';
import { josa } from '../template.js';
const J = (w, j) => w + josa(w, j);

const big = (t) => `<div class="bigtext">${t}</div>`;
const svg = (w, h, inner) => `<svg class="viz" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const fh = (s) => String(s).replace(/(\d+)\/(\d+)/g, '<span class="frac"><b>$1</b><i>$2</i></span>');
const fo = (ans, ds) => opts(ans, [...new Set(ds.map(String))].filter((x) => x !== ans && !/NaN|undefined|-/.test(x)), fh);
const so = (ans, ds) => opts(ans, [...new Set(ds.map(String))].filter((x) => x !== ans));
// 소수: 정수 n / 10^k → 글자 (부동소수 오차 없이)
const dec = (n, k) => { const s = String(Math.abs(n)).padStart(k + 1, '0'); const r = k ? `${s.slice(0, -k)}.${s.slice(-k)}`.replace(/\.?0+$/, '') : s; return (n < 0 ? '-' : '') + r; };
const dOpts = (ans, ds) => so(ans, ds.map(String).filter((x) => x !== '0' && !x.startsWith('-')));
const comma = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// 만 단위 정수 m → '4억 2000만' (조·억·만)
const korMan = (m) => {
  const jo = Math.floor(m / 1e8), eok = Math.floor(m / 1e4) % 1e4, man = m % 1e4;
  return [jo && `${jo}조`, eok && `${eok}억`, man && `${man}만`].filter(Boolean).join(' ') || '0';
};
// 대분수 글자 (분모 그대로, 4학년은 같은 분모끼리)
const mx = (w, n, d) => (n === 0 ? String(w) : w ? `${w} ${n}/${d}` : `${n}/${d}`);
const DIRS = ['위쪽', '오른쪽', '아래쪽', '왼쪽'];

// 막대그래프: labels, vals, 눈금 한 칸 step, 눈금 숫자 보이기
function barChart(labels, vals, step, { ticks = true, unit = '명', hl = -1 } = {}) {
  const cells = Math.ceil(Math.max(...vals) / step) + 1, ch = Math.min(34, 220 / cells), W = 120 + labels.length * 90, H = 60 + cells * ch;
  const Y = (v) => H - 40 - (v / step) * ch;
  let s = `<rect width="${W}" height="${H}" rx="16" fill="#fff"/>`;
  for (let i = 0; i <= cells; i++) s += `<line x1="70" y1="${Y(i * step)}" x2="${W - 20}" y2="${Y(i * step)}" stroke="${COL.SOFT}"/>` + (ticks && i % (cells > 8 ? 2 : 1) === 0 ? T(62, Y(i * step) + 6, i * step, { size: 15, anchor: 'end' }) : '');
  labels.forEach((l, i) => {
    const x = 90 + i * 90;
    s += `<rect x="${x}" y="${Y(vals[i])}" width="50" height="${H - 40 - Y(vals[i])}" fill="${i === hl ? COL.BERRY : COL.SKY}" stroke="${COL.INK}" stroke-width="2"/>${T(x + 25, H - 16, l, { size: 16 })}`;
  });
  s += T(20, 22, `(${unit})`, { size: 14, anchor: 'start' });
  return svg(W, H, s);
}
// 칸 위 점들: pts [{x,y,t,c}]
function gridPts(cols, rows, pts, { cell = 40 } = {}) {
  let s = '';
  for (let x = 0; x <= cols; x++) s += `<line x1="${10 + x * cell}" y1="10" x2="${10 + x * cell}" y2="${10 + rows * cell}" stroke="${COL.SOFT}"/>`;
  for (let y = 0; y <= rows; y++) s += `<line x1="10" y1="${10 + y * cell}" x2="${10 + cols * cell}" y2="${10 + y * cell}" stroke="${COL.SOFT}"/>`;
  for (const p of pts) s += `<circle cx="${10 + p.x * cell}" cy="${10 + p.y * cell}" r="${p.t ? 15 : 10}" fill="${p.c || '#fff'}" stroke="${COL.INK}" stroke-width="2.5"/>${p.t ? T(10 + p.x * cell, 10 + p.y * cell + 7, p.t, { size: 18 }) : ''}`;
  return svg(cols * cell + 20, rows * cell + 20, s);
}
// 화살표 (dir 0=위, 시계 방향으로 90°씩)
const arrow = (dir, { c = COL.SUN } = {}) => svg(180, 180, `<g transform="rotate(${dir * 90} 90 90)"><path d="M90 20 L140 80 H108 V160 H72 V80 H40 Z" fill="${c}" stroke="${COL.INK}" stroke-width="4" stroke-linejoin="round"/></g>`);
// 정다각형과 대각선
function polyDiagSVG(n, diag = true) {
  const R = 100, c = 120, P = [...Array(n)].map((_, i) => [c + R * Math.sin((2 * Math.PI * i) / n), c - R * Math.cos((2 * Math.PI * i) / n)]);
  let s = `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="${COL.LEAF}" fill-opacity=".45" stroke="${COL.INK}" stroke-width="3"/>`;
  if (diag) for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) s += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}" stroke="${COL.BERRY}" stroke-width="2"/>`;
  return svg(240, 240, s);
}

export function gen(type) {
  // ================= 1학기 =================
  // ---------- 큰 수: 네 자리씩 끊어 읽기 ----------
  if (type === 'bigPlace') {
    const len = randInt(9, 13);
    const ds = [randInt(1, 9), ...[...Array(len - 1)].map(() => randInt(0, 9))];
    const cand = [...Array(len).keys()].map((i) => len - 1 - i).filter((p) => p >= 4 && ds[len - 1 - p] > 0);
    const p = pick(cand), d = ds[len - 1 - p];
    const val = (q) => `${d * 10 ** (q % 4)}${['', '만', '억', '조'][Math.floor(q / 4)]}`;
    const ans = val(p);
    const html = ds.map((x, i) => (i === len - 1 - p ? `<u class="em">${x}</u>` : String(x))).reduce((s, x, i) => s + ((len - i) % 3 === 0 && i ? ',' : '') + x, '');
    return mc({
      type, desc: `bigPlace:${len}:${p}`, answer: ans,
      text: `<span class="em">${html}</span> 에서 밑줄 친 숫자 ${J(String(d), '가')} 나타내는 값은?`, say: `밑줄 친 숫자 ${J(String(d), '가')} 나타내는 값은 얼마일까?`,
      visual: big('오른쪽부터 네 자리씩: 일 · 만 · 억 · 조'),
      options: so(ans, [val(p + 1), val(p - 1), p >= 5 ? val(p - 4) : val(p + 4), p <= 8 ? val(p + 4) : val(p - 2)]),
      hint: '오른쪽 끝부터 네 자리씩 끊어 봐. 끊은 묶음마다 만·억·조가 붙어.',
      hint3: `${d}는 ${['일', '만', '억', '조'][Math.floor(p / 4)]} 묶음의 ${['일', '십', '백', '천'][p % 4]}의 자리`,
      sentence: `밑줄 친 ${d}는 ${ans}`,
    });
  }
  if (type === 'bigSkip') {
    const step = pick([1000, 10000, 100000]), start = randInt(1, 9) * 10000 + randInt(0, 9) * 1000;
    const seq = [0, 1, 2].map((i) => korMan(start + i * step));
    const ans = korMan(start + 3 * step);
    return mc({
      type, desc: `bigSkip:${start}:${step}`, answer: ans,
      text: `규칙에 따라 뛰어 세었어. 다음 수는?<br>${seq.join(' → ')} → ?`, say: `${seq.join(', ')} 다음 수는 무엇일까?`,
      visual: big(`얼마씩 커지는지 먼저!`),
      options: so(ans, [korMan(start + 4 * step), korMan(start + 3 * step + step / 10), korMan(start + 3 * step * 10), korMan(start + 2 * step + step * 10)]),
      hint: '앞의 수와 뒤의 수를 비교해서 어느 자리 숫자가 바뀌는지 봐.',
      hint3: `${korMan(step)}씩 커져`,
      sentence: `${korMan(step)}씩 뛰어 세면 ${ans}`,
    });
  }
  if (type === 'bigCompare') {
    const len = randInt(9, 12);
    const a = [randInt(1, 9), ...[...Array(len - 1)].map(() => randInt(0, 9))];
    let b = [...a];
    let dLen = Math.random() < 0.3;
    if (dLen) b = [randInt(1, 9), ...b.slice(0, len - 2).map(() => randInt(0, 9))];
    else { const i = randInt(1, Math.min(4, len - 1)); b[i] = (a[i] + randInt(1, 9)) % 10; }
    const A = a.join(''), B = b.join('');
    if (A === B) return gen(type);
    const ans = A.length !== B.length ? (A.length > B.length ? '>' : '<') : A > B ? '>' : '<';
    return mc({
      type, desc: `bigCompare:${A}:${B}`, answer: ans,
      text: `두 수의 크기를 비교해 봐.<br><span class="em">${comma(A)}</span> ○ <span class="em">${comma(B)}</span>`, say: '두 수 가운데 어느 쪽이 더 클까? 알맞은 기호를 골라 봐.',
      visual: big('자릿수가 같으면 높은 자리부터 비교'),
      options: so(ans, ['>', '<', '=']),
      hint: '먼저 자릿수를 세 봐. 같으면 가장 높은 자리부터 차례로 비교해.',
      hint3: A.length !== B.length ? `자릿수: ${A.length}자리와 ${B.length}자리` : '처음으로 다른 숫자가 나오는 자리를 찾아',
      sentence: `${comma(A)} ${ans} ${comma(B)}`,
    });
  }
  // ---------- 각도: 각 = 돌아간 양 ----------
  if (type === 'angleCalc') {
    const plus = Math.random() < 0.5;
    const a = randInt(3, 15) * 10 + pick([0, 5]), b = randInt(2, 9) * 10 + pick([0, 5]);
    if (!plus && a <= b) return gen(type);
    if (plus && a + b >= 360) return gen(type);
    const ans = plus ? a + b : a - b;
    return mc({
      type, desc: `angleCalc:${a}${plus ? '+' : '-'}${b}`, answer: ans,
      text: `<span class="em">${a}° ${plus ? '+' : '−'} ${b}°</span> = ?`, say: `${a}도 ${plus ? '더하기' : '빼기'} ${b}도는?`,
      visual: angleSVG(ans, { label: '?' }),
      options: nOpts(ans, [plus ? a - b : a + b, ans + 10, ans - 10, ans + 5].filter((x) => x > 0), { min: 5, max: 355 }),
      hint: '각도는 돌아간 양이야. 수처럼 더하고 뺄 수 있어.', hint3: `${a} ${plus ? '+' : '−'} ${b}`,
      sentence: `${a}° ${plus ? '+' : '−'} ${b}° = ${ans}°`,
    });
  }
  if (type === 'quadAngle') {
    const tri = Math.random() < 0.35;
    const total = tri ? 180 : 360;
    const k = tri ? 2 : 3;
    const as = [...Array(k)].map(() => randInt(5, 14) * 10 + pick([0, 5]));
    const ans = total - as.reduce((s, x) => s + x, 0);
    if (ans < 20 || ans > 170) return gen(type);
    const name = tri ? '삼각형' : '사각형';
    return mc({
      type, desc: `quadAngle:${as.join(',')}`, answer: ans,
      text: `${name}의 ${k === 2 ? '두' : '세'} 각이 ${as.map((x) => x + '°').join(', ')}야. 나머지 한 각은?`, say: `${name}의 ${k === 2 ? '두' : '세'} 각이 ${as.join('도, ')}도일 때 나머지 한 각은?`,
      visual: table([[`${name} 각의 합`, `${total}°`], ['아는 각', as.map((x) => x + '°').join(' + ')]]),
      options: nOpts(ans, [tri ? 360 - as[0] - as[1] : 180 - as[0] - as[1] - as[2], ans + 10, ans - 10, ans + 20].filter((x) => x > 0), { min: 5, max: 355 }),
      hint: tri ? '삼각형을 잘라 세 각을 모으면 일직선(180°)이 돼.' : '사각형은 삼각형 두 개로 나눌 수 있어 → 180° × 2',
      hint3: `${total} − ${as.join(' − ')}`,
      sentence: `${total}° − ${as.map((x) => x + '°').join(' − ')} = ${ans}°`,
    });
  }
  // ---------- 곱셈과 나눗셈 ----------
  if (type === 'mul3x2') {
    const a = randInt(110, 499), t = randInt(1, 4), o = randInt(1, 9), b = t * 10 + o;
    const ans = a * b;
    return mc({
      type, desc: `mul3x2:${a}x${b}`, answer: ans,
      text: `<span class="em">${a} × ${b}</span> = ?`, say: `${a} 곱하기 ${b}는?`,
      visual: svg(460, 150, `<rect x="10" y="10" width="${300}" height="130" fill="${COL.SKY}" stroke="${COL.INK}" stroke-width="3"/><rect x="310" y="10" width="140" height="130" fill="${COL.SUN}" stroke="${COL.INK}" stroke-width="3"/>${T(160, 70, `${a} × ${t * 10}`, { size: 22 })}${T(160, 100, '= ?', { size: 20 })}${T(380, 70, `${a} × ${o}`, { size: 22 })}${T(380, 100, '= ?', { size: 20 })}`),
      options: nOpts(ans, [a * t + a * o, a * t * 10 + a * o * 10, ans + 10, ans - a, ans + a], { min: 100, max: 99999 }),
      hint: `${b}를 ${t * 10}와 ${o}로 쪼개서 두 직사각형의 넓이를 더해.`, hint3: `${a * t * 10} + ${a * o}`,
      sentence: `${a} × ${b} = ${a * t * 10} + ${a * o} = ${ans}`,
    });
  }
  if (type === 'div3by2') {
    const d = randInt(12, 48), q = randInt(3, 25), r = randInt(0, d - 1), N = q * d + r;
    if (N < 100 || N > 999) return gen(type);
    const S = (q, r) => `몫 ${q}, 나머지 ${r}`;
    const ans = S(q, r);
    return mc({
      type, desc: `div3by2:${N}/${d}`, answer: ans,
      text: `<span class="em">${N} ÷ ${d}</span>의 몫과 나머지는?`, say: `${N} 나누기 ${d}의 몫과 나머지는?`,
      visual: big(`${d}씩 몇 번 덜어 낼 수 있을까?`),
      options: so(ans, [q > 1 ? S(q - 1, r + d) : S(q + 2, r), S(q + 1, Math.abs(r - d)), r ? S(q, r - 1) : S(q, 1), S(r || q + 3, q)]),
      hint: `${d}를 어림하면 ${Math.round(d / 10) * 10}쯤. ${N}에서 몇 번 덜어 낼 수 있을지 어림해 봐.`,
      hint3: `${d} × ${q} = ${d * q}, ${N} − ${d * q} = ${r}`,
      sentence: `${N} ÷ ${d} = ${q} … ${r} (확인: ${d} × ${q} + ${r} = ${N})`,
    });
  }
  // ---------- 평면도형의 이동: 옮겨도 모양은 그대로 ----------
  if (type === 'slideMove') {
    const C = 8, R = 6, x = randInt(1, C - 1), y = randInt(1, R - 1);
    const dx = randInt(-3, 3), dy = randInt(-2, 2);
    if (!dx || !dy) return gen(type);
    const ok = (p) => p[0] >= 0 && p[0] <= C && p[1] >= 0 && p[1] <= R && !(p[0] === x && p[1] === y);
    const good = [x + dx, y + dy];
    if (!ok(good)) return gen(type);
    const bad = [[x - dx, y + dy], [x + dx, y - dy], [x + dy, y + dx], [x - dx, y - dy], [x + dx + 1, y + dy]].filter(ok).filter((p, i, a) => !(p[0] === good[0] && p[1] === good[1]) && a.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i).slice(0, 3);
    if (bad.length < 3) return gen(type);
    const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'].sort(() => Math.random() - 0.5);
    const pts = [good, ...bad].map((p, i) => ({ x: p[0], y: p[1], t: L[i] }));
    const H = `${dx > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(dx)}칸`, V = `${dy > 0 ? '아래쪽' : '위쪽'}으로 ${Math.abs(dy)}칸`;
    return mc({
      type, desc: `slideMove:${x},${y}:${dx},${dy}`, answer: L[0],
      text: `빨간 점을 <span class="em">${H}</span>, <span class="em">${V}</span> 밀면 어느 점에 닿을까?`, say: `빨간 점을 ${H}, ${V} 밀면 어느 점에 닿을까?`,
      visual: gridPts(C, R, [{ x, y, c: COL.BERRY }, ...pts]),
      options: so(L[0], L.slice(1)),
      hint: '한 번에 하지 말고, 가로로 먼저 세고 그다음 세로로 세어 봐.', hint3: `${H} → ${V}`,
      sentence: `${H}, ${V} 밀면 점 ${L[0]}`,
    });
  }
  if (type === 'turnArrow') {
    const s = randInt(0, 3);
    const op = pick(['cw90', 'cw180', 'ccw90', 'cw270', 'flipLR', 'flipUD']);
    const turn = { cw90: 1, cw180: 2, ccw90: 3, cw270: 3 }[op];
    const end = turn !== undefined ? (s + turn) % 4 : op === 'flipLR' ? (s === 1 ? 3 : s === 3 ? 1 : s) : s === 0 ? 2 : s === 2 ? 0 : s;
    const say = { cw90: '시계 방향으로 90°만큼 돌리면', cw180: '시계 방향으로 180°만큼 돌리면', ccw90: '시계 반대 방향으로 90°만큼 돌리면', cw270: '시계 방향으로 270°만큼 돌리면', flipLR: '오른쪽으로 뒤집으면', flipUD: '아래쪽으로 뒤집으면' }[op];
    const ans = DIRS[end];
    return mc({
      type, desc: `turnArrow:${s}:${op}`, answer: ans,
      text: `${DIRS[s]}을 가리키는 화살표를 <span class="em">${say}</span> 어느 쪽을 가리킬까?`, say: `${DIRS[s]}을 가리키는 화살표를 ${say} 어느 쪽을 가리킬까?`,
      visual: arrow(s),
      options: so(ans, DIRS),
      hint: op.startsWith('flip') ? '뒤집으면 거울에 비친 것처럼 방향이 반대가 돼. 거울과 나란한 방향은 그대로!' : '시계 방향 90°는 시곗바늘이 12에서 3으로 가는 만큼이야.',
      hint3: turn !== undefined ? `90°씩 ${turn}번: ${[...Array(turn + 1)].map((_, i) => DIRS[(s + i) % 4]).join(' → ')}` : `${DIRS[s]} → ${ans}`,
      hint3Visual: arrow(end, { c: COL.LEAF }),
      sentence: `${say} ${ans}`,
    });
  }
  // ---------- 막대그래프: 칸 수 × 눈금 ----------
  if (type === 'barRead' || type === 'barDiff' || type === 'barScale') {
    const theme = pick([['좋아하는 과일', ['사과', '포도', '귤', '배']], ['좋아하는 운동', ['축구', '배구', '줄넘기', '수영']], ['반별 책 수', ['1반', '2반', '3반', '4반']]]);
    const step = type === 'barScale' ? pick([2, 5, 10]) : pick([1, 2, 5]);
    const vals = theme[1].map(() => randInt(1, 9) * step);
    if (new Set(vals).size < 4) return gen(type);
    const i = randInt(0, 3), mxI = vals.indexOf(Math.max(...vals)), mnI = vals.indexOf(Math.min(...vals));
    if (type === 'barDiff') {
      const ans = vals[mxI] - vals[mnI];
      return mc({
        type, desc: `barDiff:${vals}`, answer: ans,
        text: `${theme[0]} 막대그래프야. 가장 많은 것과 가장 적은 것의 차이는?`, say: `${theme[0]} 그래프에서 가장 많은 것과 가장 적은 것은 얼마나 차이가 날까?`,
        visual: barChart(theme[1], vals, step),
        options: nOpts(ans, [vals[mxI], vals[mnI], ans + step, ans - step, vals[mxI] + vals[mnI]], { min: 1, max: 200 }),
        hint: '두 막대 끝의 높이 차이를 칸으로 세어 봐.', hint3: `${vals[mxI]} − ${vals[mnI]}`,
        sentence: `${theme[1][mxI]} ${vals[mxI]} − ${theme[1][mnI]} ${vals[mnI]} = ${ans}`,
      });
    }
    const ans = vals[i];
    return mc({
      type, desc: `${type}:${vals}:${i}`, answer: ans,
      text: type === 'barScale' ? `세로 눈금 한 칸이 <span class="em">${step}</span>${josa(String(step), '을')} 나타내. '${theme[1][i]}'${josa(theme[1][i], '은')} 몇일까?` : `${theme[0]} 막대그래프야. '${theme[1][i]}'${josa(theme[1][i], '은')} 몇일까?`,
      say: type === 'barScale' ? `세로 눈금 한 칸이 ${step}일 때 ${J(theme[1][i], '은')} 얼마일까?` : `${theme[0]} 그래프에서 ${J(theme[1][i], '은')} 얼마일까?`,
      visual: barChart(theme[1], vals, step, { ticks: type !== 'barScale', hl: i }),
      options: nOpts(ans, [ans / step, ans + step, ans - step, ans + 2 * step].filter((x) => x > 0), { min: 1, max: 200 }),
      hint: type === 'barScale' ? '막대가 몇 칸인지 먼저 세고, 한 칸이 얼마인지 곱해.' : '막대 끝에서 왼쪽 눈금까지 가로로 따라가 봐.',
      hint3: `${ans / step}칸 × ${step}`,
      sentence: `${theme[1][i]}: ${ans / step}칸 × ${step} = ${ans}`,
    });
  }
  // ---------- 규칙 찾기: 차이 = 변화 ----------
  if (type === 'numPattern') {
    const mul = Math.random() < 0.3;
    const a = mul ? randInt(2, 6) : randInt(1, 9) * 1000 + randInt(0, 9) * 100 + randInt(0, 9) * 10;
    const st = mul ? pick([2, 3]) : pick([10, 100, 1000, 110, 1010, 1100, 2020]);
    const seq = [...Array(5)].map((_, i) => (mul ? a * st ** i : a + st * i));
    const m = randInt(1, 4), ans = seq[m];
    return mc({
      type, desc: `numPattern:${a}:${mul ? 'x' : '+'}${st}:${m}`, answer: ans,
      text: `규칙을 찾아 빈칸에 알맞은 수를 써 봐.<br>${seq.map((x, i) => (i === m ? '□' : x)).join(', ')}`, say: '수가 늘어나는 규칙을 찾아 빈칸에 들어갈 수를 골라 봐.',
      visual: big(mul ? '몇 배씩?' : '얼마씩?'),
      options: nOpts(ans, mul ? [ans + a, ans * st, ans - a, seq[m - 1] + st] : [ans + st, ans - st, ans + 10, ans + 100], { min: 1, max: 999999 }),
      hint: '이웃한 두 수를 빼 보거나 나눠 봐. 늘 같은 만큼 변해?', hint3: mul ? `${st}배씩 커져` : `${st}씩 커져`,
      sentence: mul ? `${st}배씩 커지는 규칙 → ${ans}` : `${st}씩 커지는 규칙 → ${ans}`,
    });
  }
  if (type === 'calcPattern') {
    if (Math.random() < 0.3) {
      const R = (k) => Number('1'.repeat(k));
      const rows = [2, 3, 4].map((k) => `${R(k)} × ${R(k)} = ${R(k) * R(k)}`);
      const ans = R(5) * R(5);
      return mc({
        type, desc: 'calcPattern:repunit', answer: ans,
        text: `계산식의 규칙을 찾아 봐.<br>${rows.join('<br>')}<br>11111 × 11111 = ?`, say: '계산식의 규칙을 찾아 다음 줄의 답을 골라 봐.',
        visual: big('가운데 숫자가 하나씩 커져'),
        options: nOpts(ans, [12345321, 1234321, 123456321, 123444321], { min: 1, max: 999999999 }),
        hint: '답의 가운데 숫자를 봐. 1이 늘 때마다 가운데가 어떻게 돼?', hint3: '1, 2, 3, 4, 5, 4, 3, 2, 1',
        sentence: '11111 × 11111 = 123454321',
      });
    }
    const a = randInt(11, 25), b = randInt(3, 9);
    const rows = [1, 2, 3].map((i) => `${a * i} × ${b} = ${a * i * b}`);
    const ans = a * 4 * b;
    return mc({
      type, desc: `calcPattern:${a}x${b}`, answer: ans,
      text: `계산식의 규칙을 찾아 봐.<br>${rows.join('<br>')}<br>${a * 4} × ${b} = ?`, say: '계산식의 규칙을 찾아 다음 줄의 답을 골라 봐.',
      visual: big('곱하는 수가 늘면 답은?'),
      options: nOpts(ans, [ans + b, ans - a * b, ans + a, a * 3 * b + a], { min: 1, max: 9999 }),
      hint: `곱해지는 수가 ${a}씩 커지면 답은 얼마씩 커질까?`, hint3: `답이 ${a * b}씩 커져`,
      sentence: `${a * 3 * b} + ${a * b} = ${ans}`,
    });
  }
  // ================= 2학기 =================
  // ---------- 분수의 덧셈과 뺄셈: 같은 조각끼리 ----------
  if (type === 'fracMixAdd') {
    const d = pick([5, 6, 7, 8, 9, 10, 11, 12]), w1 = randInt(1, 4), w2 = randInt(0, 3), n1 = randInt(1, d - 1), n2 = randInt(1, d - 1);
    const n = n1 + n2, W = w1 + w2 + Math.floor(n / d), r = n % d;
    if (r && gcd(r, d) !== 1) return gen(type);
    const ans = mx(W, r, d);
    return mc({
      type, desc: `fracMixAdd:${w1} ${n1}/${d}+${w2} ${n2}/${d}`, answer: ans,
      text: `<span class="em">${mx(w1, n1, d)} + ${mx(w2, n2, d)}</span> = ?`, say: `${mx(w1, n1, d)} 더하기 ${mx(w2, n2, d)}는?`,
      visual: big(`1/${d} 조각이 몇 개?`),
      options: fo(ans, [`${w1 + w2} ${n}/${d}`, mx(w1 + w2, r, d), mx(W + 1, r, d), mx(W, r, d * 2), mx(W, (r + 1) % d || 1, d)]),
      hint: '자연수끼리, 분수끼리 더해. 분수 부분이 1을 넘으면 1로 바꿔 자연수로 보내.',
      hint3: `${w1} + ${w2} = ${w1 + w2}, ${n1}/${d} + ${n2}/${d} = ${n}/${d}`,
      sentence: `${mx(w1, n1, d)} + ${mx(w2, n2, d)} = ${ans}`,
    });
  }
  if (type === 'fracMixSub') {
    const d = pick([4, 5, 6, 7, 8, 9, 10, 11, 12]);
    if (Math.random() < 0.4) {
      const k = randInt(1, 4), n = randInt(1, d - 1);
      if (gcd(d - n, d) !== 1) return gen(type);
      const ans = mx(k - 1, d - n, d);
      return mc({
        type, desc: `fracMixSub:${k}-${n}/${d}`, answer: ans,
        text: `<span class="em">${k} − ${n}/${d}</span> = ?`, say: `${k} 빼기 ${d}분의 ${n}은?`,
        visual: big(`1 = ${d}/${d}`),
        options: fo(ans, [mx(k, d - n, d), mx(k - 1, n, d), mx(k - 1, d - n + 1, d), `${k - n}/${d}`]),
        hint: `1을 ${d}/${d}로 바꿔서 빼 봐.`, hint3: `${k} = ${mx(k - 1, d, d)} → ${d}/${d} − ${n}/${d} = ${d - n}/${d}`,
        sentence: `${k} − ${n}/${d} = ${mx(k - 1, d, d)} − ${n}/${d} = ${ans}`,
      });
    }
    const w2 = randInt(1, 3), w1 = w2 + randInt(1, 3), n1 = randInt(1, d - 2), n2 = randInt(n1 + 1, d - 1);
    const W = w1 - 1 - w2, r = n1 + d - n2;
    if (gcd(r, d) !== 1) return gen(type);
    const ans = mx(W, r, d);
    return mc({
      type, desc: `fracMixSub:${w1} ${n1}/${d}-${w2} ${n2}/${d}`, answer: ans,
      text: `<span class="em">${mx(w1, n1, d)} − ${mx(w2, n2, d)}</span> = ?`, say: `${mx(w1, n1, d)} 빼기 ${mx(w2, n2, d)}는?`,
      visual: big(`${n1}/${d}에서 ${n2}/${d}를 뺄 수 없을 땐?`),
      options: fo(ans, [mx(w1 - w2, n2 - n1, d), mx(W + 1, r, d), mx(W, n2 - n1, d), mx(W, r - 1, d)]),
      hint: `자연수 1을 ${d}/${d}로 바꿔서 분수 쪽으로 빌려 와.`, hint3: `${mx(w1, n1, d)} = ${w1 - 1} ${n1 + d}/${d}`,
      sentence: `${w1 - 1} ${n1 + d}/${d} − ${mx(w2, n2, d)} = ${ans}`,
    });
  }
  // ---------- 삼각형 ----------
  if (type === 'triKind') {
    if (Math.random() < 0.5) {
      const a = randInt(3, 12), eq = Math.random() < 0.35, b = eq ? a : randInt(2, 2 * a - 1);
      if (!eq && b === a) return gen(type);
      const S = [a, a, b].sort(() => Math.random() - 0.5);
      const ans = eq ? '정삼각형' : '이등변삼각형';
      return mc({
        type, desc: `triKind:side:${S}`, answer: ans,
        text: `세 변의 길이가 <span class="em">${S.join(' cm, ')} cm</span>인 삼각형의 이름으로 가장 알맞은 것은?`, say: `세 변이 ${S.join(', ')} 센티미터인 삼각형의 이름은?`,
        visual: big('같은 길이의 변이 몇 개?'),
        options: so(ans, ['정삼각형', '이등변삼각형', '직각삼각형', '둔각삼각형']),
        hint: '길이가 같은 변을 세어 봐. 두 변이 같으면? 세 변이 모두 같으면?', hint3: eq ? '세 변이 모두 같아' : '두 변만 같아',
        sentence: `${S.join(', ')} → ${ans}`,
      });
    }
    const kind = randInt(0, 2);
    let A, B, C;
    if (kind === 0) { A = 90; B = randInt(2, 7) * 10 + pick([0, 5]); C = 90 - B; }
    else if (kind === 1) { A = randInt(10, 16) * 10; B = randInt(1, (180 - A) / 10 - 1) * 10; C = 180 - A - B; }
    else { A = randInt(5, 8) * 10 + pick([0, 5]); B = randInt(5, 8) * 10; C = 180 - A - B; if (C >= 90 || C <= 0) return gen(type); }
    if (C <= 0) return gen(type);
    const ans = ['직각삼각형', '둔각삼각형', '예각삼각형'][kind];
    const S = [A, B, C].sort(() => Math.random() - 0.5);
    return mc({
      type, desc: `triKind:ang:${S}`, answer: ans,
      text: `세 각이 <span class="em">${S.join('°, ')}°</span>인 삼각형은?`, say: `세 각이 ${S.join('도, ')}도인 삼각형은 어떤 삼각형일까?`,
      visual: big('가장 큰 각이 90°보다 큰가, 같은가, 작은가?'),
      options: so(ans, ['예각삼각형', '직각삼각형', '둔각삼각형', '정삼각형']),
      hint: '가장 큰 각 하나만 보면 돼. 직각(90°)과 견줘 봐.', hint3: `가장 큰 각 ${Math.max(A, B, C)}°`,
      sentence: `가장 큰 각 ${Math.max(A, B, C)}° → ${ans}`,
    });
  }
  if (type === 'isoAngle') {
    if (Math.random() < 0.5) {
      const t = randInt(2, 14) * 10, ans = (180 - t) / 2;
      return mc({
        type, desc: `isoAngle:top${t}`, answer: ans,
        text: `이등변삼각형에서 길이가 같은 두 변 사이의 각이 <span class="em">${t}°</span>야. 나머지 한 각은?`, say: `이등변삼각형에서 두 변 사이 각이 ${t}도일 때 나머지 한 각은?`,
        visual: big('이등변삼각형은 두 밑각의 크기가 같아'),
        options: nOpts(ans, [180 - t, t, ans + 10, 90 - t / 4], { min: 5, max: 175 }),
        hint: '나머지 두 각은 크기가 같아. 180°에서 빼고 반으로!', hint3: `(180 − ${t}) ÷ 2`,
        sentence: `(180° − ${t}°) ÷ 2 = ${ans}°`,
      });
    }
    const b = randInt(3, 8) * 10 + pick([0, 5]), ans = 180 - 2 * b;
    return mc({
      type, desc: `isoAngle:base${b}`, answer: ans,
      text: `이등변삼각형의 한 밑각이 <span class="em">${b}°</span>야. 길이가 같은 두 변 사이의 각은?`, say: `이등변삼각형의 한 밑각이 ${b}도일 때 두 변 사이의 각은?`,
      visual: big('밑각 두 개는 크기가 같아'),
      options: nOpts(ans, [180 - b, b, ans + 10, ans - 10].filter((x) => x > 0), { min: 5, max: 175 }),
      hint: '밑각이 두 개라는 걸 잊지 마!', hint3: `180 − ${b} × 2`,
      sentence: `180° − ${b}° − ${b}° = ${ans}°`,
    });
  }
  // ---------- 소수의 덧셈과 뺄셈: 0.01이 몇 개 ----------
  if (type === 'decAdd' || type === 'decSub') {
    const k1 = randInt(1, 2), k2 = randInt(1, 2);
    const x = k1 === 2 ? randInt(101, 999) : randInt(11, 99) * 10, y = k2 === 2 ? randInt(11, 599) : randInt(2, 59) * 10;
    const add = type === 'decAdd';
    if (!add && x <= y) return gen(type);
    if (x % 10 === 0 && k1 === 2 || y % 10 === 0 && k2 === 2) return gen(type);
    const X = dec(x, 2), Y = dec(y, 2), ans = dec(add ? x + y : x - y, 2);
    // 자리 잘못 맞춤: 소수 한 자리 수를 끝자리끼리 맞춘 실수
    const wrongX = k1 === 1 ? x / 10 : x, wrongY = k2 === 1 ? y / 10 : y;
    const slip = dec(add ? wrongX + wrongY : Math.abs(wrongX - wrongY), 2);
    return mc({
      type, desc: `${type}:${X},${Y}`, answer: ans,
      text: `<span class="em">${X} ${add ? '+' : '−'} ${Y}</span> = ?`, say: `${X} ${add ? '더하기' : '빼기'} ${Y}는?`,
      visual: big('소수점끼리 줄을 맞춰'),
      options: dOpts(ans, [slip, dec((add ? x + y : x - y) + 10, 2), dec((add ? x + y : x - y) - 10, 2), dec((add ? x + y : x - y) + 100, 2)]),
      hint: '0.01이 몇 개인지로 바꿔서 계산해 봐. 소수점 자리를 맞추는 게 핵심!', hint3: `0.01이 ${x}개 ${add ? '+' : '−'} ${y}개`,
      sentence: `${X} ${add ? '+' : '−'} ${Y} = ${ans}`,
    });
  }
  if (type === 'decCount') {
    const n = randInt(101, 999);
    if (n % 10 === 0) return gen(type);
    if (Math.random() < 0.5) {
      const ans = dec(n, 2);
      return mc({
        type, desc: `decCount:to${n}`, answer: ans,
        text: `0.01이 <span class="em">${n}개</span>인 수는?`, say: `0.01이 ${n}개인 수는 얼마일까?`,
        visual: big('0.01이 100개 = 1'),
        options: dOpts(ans, [dec(n, 1), dec(n, 3), dec(n + 100, 2), dec(n - 1, 2)]),
        hint: '0.01이 100개면 1이야. 100개씩 묶어 봐.', hint3: `${Math.floor(n / 100)}과 0.01이 ${n % 100}개`,
        sentence: `0.01이 ${n}개 = ${ans}`,
      });
    }
    const ans = n;
    return mc({
      type, desc: `decCount:from${n}`, answer: ans,
      text: `<span class="em">${dec(n, 2)}</span>는 0.01이 몇 개인 수일까?`, say: `${dec(n, 2)}는 0.01이 몇 개일까?`,
      visual: big('1 = 0.01이 100개'),
      options: nOpts(ans, [Math.round(n / 10), n * 10, n + 100, n - 1], { min: 1, max: 99999 }),
      hint: '자연수 부분 1마다 0.01이 100개씩 들어 있어.', hint3: `${Math.floor(n / 100)} → ${Math.floor(n / 100) * 100}개, 나머지 ${n % 100}개`,
      sentence: `${dec(n, 2)} = 0.01이 ${n}개`,
    });
  }
  // ---------- 사각형: 평행·수직으로 가르기 ----------
  if (type === 'quadKind') {
    const L = [
      ['평행한 변이 딱 한 쌍만 있는 사각형', '사다리꼴'],
      ['마주 보는 두 쌍의 변이 서로 평행하고, 이웃한 두 변의 길이가 다르며 직각이 없는 사각형', '평행사변형'],
      ['네 변의 길이가 모두 같고, 직각이 없는 사각형', '마름모'],
      ['네 각이 모두 직각이고, 이웃한 두 변의 길이가 다른 사각형', '직사각형'],
      ['네 각이 모두 직각이고, 네 변의 길이가 모두 같은 사각형', '정사각형'],
    ];
    const [desc, ans] = pick(L);
    return mc({
      type, desc: `quadKind:${ans}`, answer: ans,
      text: `${desc}의 이름은?`, say: `${desc}의 이름은 무엇일까?`,
      visual: big('평행한 변 · 변의 길이 · 직각'),
      options: so(ans, L.map((x) => x[1])),
      hint: '평행한 변이 몇 쌍인지 먼저, 그다음 변의 길이와 직각을 봐.', hint3: `조건을 하나씩 지워 가 봐`,
      sentence: `${desc} → ${ans}`,
    });
  }
  if (type === 'paraAngle') {
    const a = randInt(5, 13) * 10 + pick([0, 5]);
    if (a === 90) return gen(type);
    const shape = pick(['평행사변형', '마름모']), next = Math.random() < 0.6;
    const ans = next ? 180 - a : a;
    return mc({
      type, desc: `paraAngle:${shape}:${a}:${next}`, answer: ans,
      text: `${shape}의 한 각이 <span class="em">${a}°</span>야. 이 각과 ${next ? '이웃한' : '마주 보는'} 각은?`, say: `${shape}의 한 각이 ${a}도일 때 ${next ? '이웃한' : '마주 보는'} 각은?`,
      visual: big(next ? '이웃한 두 각의 합 = 180°' : '마주 보는 두 각은 크기가 같아'),
      options: nOpts(ans, [next ? a : 180 - a, 360 - a, 90 - (a % 90), ans + 10], { min: 5, max: 355 }),
      hint: next ? '평행한 두 변 사이에서 이웃한 두 각을 합치면 일직선이 돼.' : '돌려서 포개 보면 마주 보는 각끼리 꼭 맞아.',
      hint3: next ? `180 − ${a}` : `마주 보는 각 = ${a}°`,
      sentence: `${next ? '이웃한' : '마주 보는'} 각 = ${ans}°`,
    });
  }
  // ---------- 꺾은선그래프: 사이 값 어림 ----------
  if (type === 'lineBetween') {
    const h = randInt(8, 13), v1 = randInt(4, 24), dv = randInt(1, 6) * 2 * (Math.random() < 0.7 ? 1 : -1), v3 = v1 + dv;
    if (v3 < 1) return gen(type);
    const ans = (v1 + v3) / 2;
    return mc({
      type, desc: `lineBetween:${v1},${v3}`, answer: ans,
      text: `교실 온도를 2시간마다 쟀어. <span class="em">${h}시 ${v1}°C</span>, <span class="em">${h + 2}시 ${v3}°C</span>이고 고르게 변했다면, ${h + 1}시에는 약 몇 °C였을까?`, say: `${h}시에 ${v1}도, ${h + 2}시에 ${v3}도라면 ${h + 1}시는 약 몇 도였을까?`,
      visual: table([['시각', `${h}시`, `${h + 1}시`, `${h + 2}시`], ['온도(°C)', v1, '?', v3]]),
      options: nOpts(ans, [v1, v3, ans + 1, ans - 1, v1 + v3], { min: 0, max: 60 }),
      hint: '두 점을 이은 선분의 한가운데를 생각해.', hint3: `(${v1} + ${v3}) ÷ 2`,
      sentence: `${h + 1}시 ≈ ${ans}°C`,
    });
  }
  // ---------- 다각형 ----------
  if (type === 'polyDiag') {
    const n = randInt(4, 9), ans = (n * (n - 3)) / 2;
    const name = ['', '', '', '삼각형', '사각형', '오각형', '육각형', '칠각형', '팔각형', '구각형'][n];
    return mc({
      type, desc: `polyDiag:${n}`, answer: ans,
      text: `<span class="em">${name}</span>의 대각선은 모두 몇 개?`, say: `${name}의 대각선은 모두 몇 개일까?`,
      visual: polyDiagSVG(n, n <= 5), hintVisual: polyDiagSVG(n, true),
      options: nOpts(ans, [n * (n - 3), n, n - 3, ans + 1], { min: 1, max: 60 }),
      hint: `한 꼭짓점에서 그을 수 있는 대각선은 이웃한 두 꼭짓점과 자기를 빼면 ${n - 3}개야.`,
      hint3: `${n} × ${n - 3} ÷ 2 (한 선을 두 번 셌으니 반으로)`,
      sentence: `${n} × ${n - 3} ÷ 2 = ${ans}`,
    });
  }
  if (type === 'polyPerim') {
    const n = randInt(3, 9), a = randInt(3, 15);
    const name = ['', '', '', '정삼각형', '정사각형', '정오각형', '정육각형', '정칠각형', '정팔각형', '정구각형'][n];
    if (Math.random() < 0.5) {
      const ans = n * a;
      return mc({
        type, desc: `polyPerim:${n}x${a}`, answer: ans,
        text: `한 변이 <span class="em">${a} cm</span>인 ${name}의 둘레는 몇 cm?`, say: `한 변이 ${a} 센티미터인 ${name}의 둘레는?`,
        visual: polyDiagSVG(n, false),
        options: nOpts(ans, [a * (n - 1), a * (n + 1), a + n, a * 4], { min: 3, max: 300 }),
        hint: '정다각형은 변의 길이가 모두 같아. 변이 몇 개지?', hint3: `${a} × ${n}`,
        sentence: `${a} × ${n} = ${ans} cm`,
      });
    }
    const ans = a;
    return mc({
      type, desc: `polyPerim:rev${n}x${a}`, answer: ans,
      text: `둘레가 <span class="em">${n * a} cm</span>인 ${name}의 한 변은 몇 cm?`, say: `둘레가 ${n * a} 센티미터인 ${name}의 한 변은?`,
      visual: polyDiagSVG(n, false),
      options: nOpts(ans, [n * a - n, a + 1, a - 1, n].filter((x) => x > 0 && x !== ans), { min: 1, max: 300 }),
      hint: '둘레를 변의 수로 똑같이 나눠.', hint3: `${n * a} ÷ ${n}`,
      sentence: `${n * a} ÷ ${n} = ${ans} cm`,
    });
  }
  throw new Error('e4x: 없는 유형 ' + type);
}

export const TYPES = {
  bigPlace: ['sense', 'base'], bigSkip: ['change', 'diff'], bigCompare: ['sense', 'base'],
  angleCalc: ['shape', 'sameShape'], quadAngle: ['shape', 'split'],
  mul3x2: ['area', 'split'], div3by2: ['relation', 'split'],
  slideMove: ['shape', 'ignore'], turnArrow: ['shape', 'ignore'],
  barRead: ['logic', 'picture'], barDiff: ['logic', 'picture'], barScale: ['logic', 'times'],
  numPattern: ['change', 'diff'], calcPattern: ['change', 'diff'],
  fracMixAdd: ['relation', 'split'], fracMixSub: ['relation', 'split'],
  triKind: ['shape', 'sameShape'], isoAngle: ['shape', 'sameShape'],
  decAdd: ['sense', 'base'], decSub: ['sense', 'base'], decCount: ['sense', 'base'],
  quadKind: ['shape', 'sameShape'], paraAngle: ['shape', 'sameShape'],
  lineBetween: ['change', 'diff'],
  polyDiag: ['shape', 'split'], polyPerim: ['shape', 'times'],
};
