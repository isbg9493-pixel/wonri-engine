// 초1~초4·초6 '기초 지도' 만들기 (M7-1): 열칸숲 노선 단원(yk.*) + 몽몽 기초 연산(ms.*) → grades/e{n}.json + units/yk-*.json, units/ms-e{n}.json
// 실행: node tools/make-grades-yk.mjs   (초5는 손으로 만든 교과 단원 grades/e5.json 이 있어서 건드리지 않는다)
// 문제은행(적용 장면·고난도)은 아직 없음 → apply/deep 은 {from:'none'} (앱은 '준비 중' 칸으로 넘김). 단원을 교과 단원으로 다듬으면 이 파일 대신 손으로 만든다.
import fs from 'node:fs';
import { init, listTypes, gen } from '../v1/index.js';

await init();
const Y = JSON.parse(fs.readFileSync(new URL('../v1/data/yk-units.json', import.meta.url)));
const LINE_ID = { '수 감각': 'sense', '변화': 'change', '넓이': 'area', '관계': 'relation', '도형': 'shape', '확률·논리': 'logic' };
const LINE_TOOL = { sense: 'base', change: 'diff', area: 'rect', relation: 'times', shape: 'sameShape', logic: 'picture' };
const GNAME = { e1: '1학년', e2: '2학년', e3: '3학년', e4: '4학년' };  // 6학년은 교과 단원(tools/make-e6.py)
const MS_LV = { e1: 3, e2: 4, e3: 5, e4: 6 };
const out = (p, o) => fs.writeFileSync(new URL('../v1/' + p, import.meta.url), JSON.stringify(o, null, 1) + '\n');

// 보기형으로 나오는 유형만 (mount 만 있는 조작형은 원정 드릴에 못 씀)
const okType = (id) => { for (let i = 0; i < 30; i++) { const q = gen(id); if (!q.options || q.options.length < 2) return false; } return true; };

const made = [];
for (const g of Object.keys(GNAME)) {
  const t1 = [], t2 = [];
  for (const u of Y.units.filter((x) => x.id.startsWith(g))) {
    const line = LINE_ID[u.line] || 'sense';
    const types = [...new Set(u.stages.flatMap((s) => s.types))].map((t) => 'yk.' + t).filter((id) => listTypes().some((r) => r.id === id) && okType(id));
    if (!types.length) continue;
    const last = u.stages[u.stages.length - 1].types.map((t) => 'yk.' + t).filter((id) => types.includes(id));
    const [idea, later] = String(u.seed).split(':').map((s) => s.trim());
    const id = 'yk-' + u.id;
    out(`units/${id}.json`, {
      id, subject: 'math', grade: g, term: 1, title: u.title, area: u.line, standards: [], line, tool: LINE_TOOL[line], src: 'yk',
      didim: { slides: [
        { title: u.title, text: `오늘의 원리: <strong>${idea}</strong>` + (later ? `<br>🌱 씨앗: ${later}` : '') },
        { title: '이렇게 올라가요', text: u.stages.map((s, i) => `${i + 1}. ${s.name}`).join(' → ') },
      ] },
      apply: { from: 'none' },
      drill: { types, n: 10, pass: 8 },
      use: { from: 'gen', gen: last.length ? last : types, n: 5, pass: 4 },
      deep: { from: 'none' },
    });
    t1.push(id); made.push(id);
  }
  const msTypes = listTypes({ src: 'ms' }).filter((r) => r.lv === MS_LV[g]).map((r) => r.id).filter(okType);
  if (msTypes.length) {
    const id = 'ms-' + g;
    out(`units/${id}.json`, {
      id, subject: 'math', grade: g, term: 2, title: `${GNAME[g]} 기초 다지기`, area: '수와 연산', standards: [], line: 'sense', tool: 'easyNum', src: 'ms',
      didim: { slides: [
        { title: '기초 다지기', text: '원리를 알면 계산이 빨라져요. <strong>그림 힌트</strong>를 보며 왜 그렇게 되는지 생각하면서 풀어 봐요.' },
      ] },
      apply: { from: 'none' },
      drill: { types: msTypes, n: 10, pass: 8 },
      use: { from: 'gen', gen: msTypes, n: 5, pass: 4 },
      deep: { from: 'none' },
    });
    t2.push(id); made.push(id);
  }
  out(`grades/${g}.json`, { grade: g, name: GNAME[g], termNames: { 1: '원리 노선', 2: '기초 다지기' }, basic: true, terms: { 1: t1, 2: t2 } });
}
console.log('단원', made.length, made.join(' '));
