// 문제은행 점검: node tools/check-bank.mjs
// v1/bank/*.json 의 문제마다 모양·정답·보기를 확인한다(M2부터 문제가 들어온다).
import fs from 'node:fs';
import { checkAnswer } from '../v1/check.js';

const dir = new URL('../v1/bank/', import.meta.url);
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
const STEPS = ['apply', 'use', 'deep'];
let total = 0, bad = 0;
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
  for (const q of data.items || []) {
    total++;
    const errs = [];
    if (!q.id || !q.id.startsWith(data.unit + '-')) errs.push('id는 단원id-로 시작');
    if (!STEPS.includes(q.step)) errs.push('step');
    if (!q.text) errs.push('text');
    if (!q.tool) errs.push('tool');
    if (typeof q.reviewed !== 'boolean') errs.push('reviewed(true/false) 필요');
    if (q.answer == null && !q.answers && q.kind !== 'write') errs.push('answer');
    if (q.options) {
      const vs = q.options.map((o) => String(o.v ?? o));
      if (new Set(vs).size !== vs.length) errs.push('dup options');
      if (!vs.includes(String(q.answer))) errs.push('answer not in options');
    }
    if (q.answer != null && !checkAnswer(q, q.answer)) errs.push('checkAnswer');
    if (q.step === 'apply' && !(q.mech && q.meaning)) errs.push('적용 장면은 mech(기계식)·meaning(원리) 풀이 둘 다');
    if (q.step === 'deep' && !(Array.isArray(q.hints) && q.hints.length === 3)) errs.push('고난도는 힌트 3단');
    if (errs.length) { bad++; console.log('✗', f, q.id, errs.join(', ')); }
  }
}
console.log(`문제은행 ${files.length}개 파일, ${total}문제, 오류 ${bad}`);
process.exit(bad ? 1 : 0);
