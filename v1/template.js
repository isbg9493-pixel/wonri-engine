// 문제은행 템플릿 + 오늘의 씨앗 — 문제은행 문항도 날마다 숫자·장면이 바뀌게 한다
//
// 템플릿 문항(bank/*.json 안):
//   "vars":  { "a": {"r": [2, 9]},            ← 2~9 정수
//              "p": {"pick": ["사탕", "구슬"]}, ← 하나 고르기(글자·수)
//              "k": {"pick": [[3,4],[2,5]]} }  ← 묶음도 가능 (k[0], k[1])
//   "where": "a !== b && a % 2 === 0"           ← 조건(안 맞으면 다시 뽑기, 최대 200번)
//   "calc":  { "ans": "a * b", "g": "gcd(a, b)" } ← 계산 값(앞에서부터 차례로)
//   글자 안의 {식} 은 계산해서 넣는다:  "text": "{a} × {b} = ?", "answer": "{ans}"
//   options: ["{ans}", "{a + b}", "{ans * 2}"] ← 같은 값은 하나로, 정답은 반드시 포함
// 식 안에서 쓸 수 있는 도구: gcd, lcm, frac(n, d)='약분된 n/d', mixed(n, d)='1 1/10' 꼴, dec(x)=소수 글자, round(x, 자리), abs
// 식은 저장소 안 문제은행(우리가 쓴 것)만 계산한다 — 학생 입력은 절대 여기로 오지 않는다.

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a / gcd(a, b)) * b;
function frac(n, d) { const s = d < 0 ? -1 : 1; n *= s; d *= s; const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; }
function mixed(n, d) {
  const g = gcd(n, d) || 1; n /= g; d /= g;
  if (d === 1) return String(n);
  const w = Math.floor(n / d), r = n % d;
  return w ? (r ? `${w} ${r}/${d}` : String(w)) : `${r}/${d}`;
}
const dec = (x) => String(Math.round(x * 1e6) / 1e6);
const round = (x, p = 0) => Math.round(x * 10 ** p) / 10 ** p;
const HELP = { gcd, lcm, frac, mixed, dec, round, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, min: Math.min, max: Math.max };

// ---------- 씨앗 있는 무작위 ----------
function hash(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
export function seededRandom(seed) {
  let a = hash(String(seed));
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// fn 안의 Math.random 을 씨앗 무작위로 바꿔 돌린다(생성기들이 Math.random 을 쓰므로). seed 가 없으면 그냥 돌린다.
export function withSeed(seed, fn) {
  if (seed == null || seed === '') return fn();
  const orig = Math.random;
  Math.random = seededRandom(seed);
  try { return fn(); } finally { Math.random = orig; }
}
// 오늘 날짜(기기 시간) 'YYYY-MM-DD'
export function today(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
// 오늘의 씨앗: 같은 날·같은 학생·같은 회차면 같은 문제, 다음 날이면 새 문제
export function daySeed(unitId, { sid = '', round: r = 0, date = today() } = {}) { return `${date}|${unitId}|${sid}|${r}`; }

// ---------- 템플릿 채우기 ----------
const evalIn = (expr, scope) => {
  const keys = Object.keys(scope);
  return new Function(...keys, `"use strict"; return (${expr});`)(...keys.map((k) => scope[k]));
};
// ---------- 조사 맞추기 ----------
// 빈칸 {…} 바로 뒤에 오는 조사만 고친다(을/를, 이/가, 은/는, 와/과, 으로/로). 숫자는 읽는 소리 기준.
const DIGIT_JONG = { 0: 'ㅇ', 1: 'ㄹ', 2: '', 3: 'ㅁ', 4: '', 5: '', 6: 'ㄱ', 7: 'ㄹ', 8: 'ㄹ', 9: '' };
function lastJong(v) {
  let t = String(v).replace(/<[^>]+>/g, '').trim();
  const fr = t.match(/(\d+)\/\d+$/); if (fr) t = fr[1];           // 3/4 → '사분의 삼' → 3
  const m = t.match(/(\d+)(?:\.\d+)?$/);
  if (m) {
    const num = t.match(/\.(\d+)$/) ? t.match(/\.(\d+)$/)[1].slice(-1) : m[1];
    if (/\.(\d+)$/.test(t)) return DIGIT_JONG[num];               // 소수: 끝 숫자를 그대로 읽음
    if (/0$/.test(m[1]) && m[1] !== '0') return 'ㅂ';             // 10·20·100·1000: 십·백·천·만 → 받침 있음
    return DIGIT_JONG[m[1].slice(-1)];
  }
  const ch = t.slice(-1), code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return '';
  const j = code % 28;
  return j === 0 ? '' : j === 8 ? 'ㄹ' : 'x';
}
const JOSA = [['이야', '야'], ['을', '를'], ['이', '가'], ['은', '는'], ['과', '와'], ['으로', '로']];
function fixJosa(value, rest) {
  const m = rest.match(/^(이야|야|으로|을|를|이|가|은|는|과|와|로)(?=[\s,.?!)·]|$)/);
  if (!m) return rest;
  const jong = lastJong(value);
  const pair = JOSA.find((p) => p.includes(m[1]));
  let pickJ = jong ? pair[0] : pair[1];
  if (pair[0] === '으로' && jong === 'ㄹ') pickJ = '로';
  return pickJ + rest.slice(m[1].length);
}
// 생성기에서 쓰는 조사 붙이기: josa(12, '을') → '을', josa('사과', '을') → '를'
export const josa = (value, j) => fixJosa(value, j);
const fill = (s, scope) => {
  if (typeof s !== 'string') return s;
  let out = '', last = 0;
  const re = /\{([^{}]+)\}/g; let m;
  const parts = [];
  while ((m = re.exec(s))) { parts.push([s.slice(last, m.index), m[1]]); last = re.lastIndex; }
  parts.push([s.slice(last), null]);
  let prevVal = null;
  for (const [txt, expr] of parts) {
    // 조사는 '보이는 글자' 끝을 기준으로(1/{n} 처럼 빈칸 앞 글자까지 함께 읽음)
    out += prevVal == null ? txt : fixJosa(out.slice(-24), txt);
    if (expr != null) { const v = evalIn(expr, scope); prevVal = Array.isArray(v) ? v.join(', ') : String(v); out += prevVal; } else prevVal = null;
  }
  return out;
};
const fillDeep = (v, scope) => (Array.isArray(v) ? v.map((x) => fillDeep(x, scope)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillDeep(x, scope)])) : fill(v, scope));

export const isTemplate = (q) => !!q.vars;

// 템플릿 문항 하나 → 숫자가 들어간 문항(Math.random 사용 — withSeed 안에서 부르면 날마다 고정)
export function instantiate(q) {
  if (!q.vars) return q;
  for (let tries = 0; tries < 200; tries++) {
    const scope = { ...HELP };
    for (const [k, spec] of Object.entries(q.vars)) {
      if (spec.r) scope[k] = spec.r[0] + Math.floor(Math.random() * (spec.r[1] - spec.r[0] + 1)) * (spec.step || 1);
      else if (spec.pick) scope[k] = spec.pick[Math.floor(Math.random() * spec.pick.length)];
      else scope[k] = spec;
    }
    if (q.where && !evalIn(q.where, scope)) continue;
    for (const [k, e] of Object.entries(q.calc || {})) scope[k] = evalIn(e, scope);
    const { vars, where, calc, options, ...rest } = q;
    const out = fillDeep(rest, scope);
    if (options) {
      const seen = new Set(), list = [];
      for (const o of [q.answer, ...options]) { const v = fill(String(o.v ?? o), scope); if (!seen.has(v) && v !== 'NaN' && v !== 'undefined') { seen.add(v); list.push({ v }); } }
      if (list.length < 2) continue;
      // 보기 순서 섞기(정답 위치 무작위)
      for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
      out.options = list.slice(0, 4).some((o) => o.v === out.answer) ? list.slice(0, 4) : [list.find((o) => o.v === out.answer), ...list.filter((o) => o.v !== out.answer).slice(0, 3)];
    }
    out.vars_used = Object.fromEntries(Object.keys(q.vars).map((k) => [k, scope[k]]));
    return out;
  }
  throw new Error('템플릿 조건을 만족하는 숫자를 못 찾음: ' + q.id);
}
