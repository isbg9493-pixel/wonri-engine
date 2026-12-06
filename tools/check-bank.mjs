// 문제은행 점검: node tools/check-bank.mjs [템플릿 반복 수]
// v1/bank/*.json 의 문제마다 모양·정답·보기를 확인한다. 템플릿(vars) 문항은 여러 번 채워 보며 확인한다.
import fs from 'node:fs';
import { checkAnswer } from '../v1/check.js';
import { instantiate } from '../v1/template.js';

const REP = Number(process.argv[2] || 300);
const dir = new URL('../v1/bank/', import.meta.url);
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
const STEPS = ['apply', 'use', 'deep'];
const BAD = /undefined|NaN|Infinity|\{|\}/;
let total = 0, bad = 0, tpl = 0;
const strs = (o) => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strs) : o && typeof o === 'object' ? Object.values(o).flatMap(strs) : []);
function check(q, data) {
  const errs = [];
  if (!q.id || !q.id.startsWith(data.unit + '-')) errs.push('id는 단원id-로 시작');
  if (!STEPS.includes(q.step)) errs.push('step');
  if (!q.text) errs.push('text');
  if (!q.tool) errs.push('tool');
  if (typeof q.reviewed !== 'boolean') errs.push('reviewed(true/false) 필요');
  if (q.answer == null && !q.answers) errs.push('answer');
  if (q.options) {
    const vs = q.options.map((o) => String(o.v ?? o));
    if (vs.length < 2) errs.push('보기 2개 미만');
    if (new Set(vs).size !== vs.length) errs.push('dup options');
    if (!vs.includes(String(q.answer))) errs.push('answer not in options');
  }
  if (q.answer != null && !checkAnswer(q, q.answer)) errs.push('checkAnswer');
  if (q.step === 'apply' && !(q.mech && q.meaning)) errs.push('적용 장면은 mech·meaning 둘 다');
  if (q.step === 'deep' && !(Array.isArray(q.hints) && q.hints.length === 3)) errs.push('고난도는 힌트 3단');
  const { vars_used, ...rest } = q;
  if (strs(rest).some((s) => BAD.test(s.replace(/<[^>]+>/g, '')))) errs.push('글자에 빈칸·NaN 남음: ' + strs(rest).find((s) => BAD.test(s.replace(/<[^>]+>/g, ''))).slice(0, 60));
  return errs;
}
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
  for (const raw of data.items || []) {
    total++;
    let errs = [];
    if (raw.vars) {
      tpl++;
      const seenText = new Set();
      for (let i = 0; i < REP && !errs.length; i++) {
        try { const q = instantiate(raw); errs = check(q, data); seenText.add(q.text + '|' + (typeof q.visual === 'string' ? q.visual : '')); if (errs.length) errs.push('값 ' + JSON.stringify(q.vars_used)); }
        catch (e) { errs.push('채우기 실패 ' + e.message); }
      }
      if (!errs.length && seenText.size < Math.min(5, REP)) errs.push(`날마다 달라지지 않음(서로 다른 문제 ${seenText.size}개뿐)`);
    } else errs = check(raw, data);
    if (errs.length) { bad++; console.log('✗', f, raw.id, errs.join(', ')); }
  }
}
console.log(`문제은행 ${files.length}개 파일, ${total}문항(템플릿 ${tpl}), 오류 ${bad}`);
process.exit(bad ? 1 : 0);
