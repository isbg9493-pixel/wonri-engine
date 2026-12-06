// 엔진 자동 점검: node tools/check-all.mjs
// 모든 유형을 N번씩 만들어 표준 모양·보기·정답·그림 오류를 찾는다. 하나라도 틀리면 종료 코드 1.
import { init, listTypes, gen, checkAnswer } from '../v1/index.js';
import { stripTags } from '../v1/util.js';

const N = Number(process.argv[2] || 400);
await init();
const types = listTypes();
let total = 0, bad = 0;
const byType = {};
const BADTXT = /undefined|NaN|Infinity|\[object Object\]/;

// "a + b = ?" 꼴은 직접 계산해 확인
function evalSimple(t) {
  const m = stripTags(t).match(/^(\d+) ([+−×÷]) (\d+) = \?$/);
  if (!m) return null;
  const a = +m[1], b = +m[3];
  return { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]];
}

for (const t of types) {
  for (let i = 0; i < N; i++) {
    total++;
    const errs = [];
    let q;
    try { q = gen(t.id); } catch (e) { errs.push('throw ' + e.message); }
    if (q) {
      if (!q.text) errs.push('no text');
      if (q.answer === '' || q.answer == null || q.answer === 'undefined') errs.push('no answer');
      for (const k of ['text', 'say', 'answer', 'visual', 'hintText', 'hint3Text', 'sentence']) {
        if (typeof q[k] === 'string' && BADTXT.test(stripTags(q[k]))) errs.push('bad ' + k);
      }
      if (!['sense', 'change', 'area', 'relation', 'shape', 'logic', 'word', 'sentence', 'structure', 'infer', 'judge', 'express'].includes(q.line)) errs.push('line');
      if (!q.tool) errs.push('tool');
      if (q.options) {
        const vs = q.options.map((o) => o.v);
        if (vs.length < 2) errs.push('few options');
        if (new Set(vs).size !== vs.length) errs.push('dup options');
        if (!vs.includes(String(q.answer))) errs.push('answer not in options');
        if (q.options.some((o) => BADTXT.test(stripTags(o.html)) || BADTXT.test(o.v))) errs.push('bad option');
        if (!checkAnswer(q, q.answer)) errs.push('checkAnswer fails on answer');
      } else if (!q.mount) {
        errs.push('no options and no mount');
      }
      const v = evalSimple(q.text);
      if (v !== null && !checkAnswer({ answer: q.answer }, v)) errs.push('wrong arithmetic ' + v);
    }
    if (errs.length) {
      bad++;
      byType[t.id] = (byType[t.id] || 0) + 1;
      if (byType[t.id] <= 2) console.log('✗', t.id, errs.join(', '), q ? stripTags(q.text).slice(0, 80) + ' | ' + q.answer : '');
    }
  }
}
console.log(`유형 ${types.length}개 × ${N}회 = ${total}문제, 오류 ${bad}`);
if (bad) console.log('오류 유형:', byType);
process.exit(bad ? 1 : 0);
