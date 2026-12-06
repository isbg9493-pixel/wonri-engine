// 정답 검사: 보기 고르기(문자열 같음) + 직접 입력(수·분수·소수 값이 같으면 정답)
const norm = (v) => String(v ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').replace(/−/g, '-').replace(/，/g, ',');

// '3/4', '-2', '0.5', '1 1/2'(대분수) → [분자, 분모] (정수)
export function toRational(v) {
  const s = String(v ?? '').trim().replace(/−/g, '-');
  let m = s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
  if (m) { const w = +m[2], n = +m[3], d = +m[4]; if (!d) return null; return [(m[1] ? -1 : 1) * (w * d + n), d]; }
  m = s.replace(/\s+/g, '').match(/^(-?\d+)\/(\d+)$/);
  if (m) { if (+m[2] === 0) return null; return [+m[1], +m[2]]; }
  m = s.replace(/\s+/g, '').match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (m) { const frac = m[3] || ''; const d = 10 ** frac.length; return [(m[1] ? -1 : 1) * (+m[2] * d + (frac ? +frac : 0)), d]; }
  return null;
}

export function sameValue(a, b) {
  const x = toRational(a), y = toRational(b);
  if (x && y) return x[0] * y[1] === y[0] * x[1];
  return norm(a) === norm(b);
}

// q.options 가 있으면 고른 v 와 정답 문자열 비교, 없으면 값 비교
export function checkAnswer(q, value) {
  if (q.options && q.options.length) return norm(value) === norm(q.answer);
  if (Array.isArray(q.answers)) return q.answers.some((a) => sameValue(a, value));
  return sameValue(q.answer, value);
}
