// wonri-engine v1 입구 — 앱(MKL WORLD·열칸숲)은 이 파일만 import 한다.
// 하는 일: 문제 유형 목록(listTypes) · 문제 만들기(gen) · 정답 검사(checkAnswer) · 노선/생각 도구/단원 데이터 읽기
// 화면·저장·보상은 없다(PLAN.md §1). 문제 하나는 항상 '표준 모양'(아래 STANDARD)으로 돌려준다.
import * as e1 from './gen/yk/e1.js';
import * as e2 from './gen/yk/e2.js';
import * as e3 from './gen/yk/e3.js';
import * as e4 from './gen/yk/e4.js';
import * as e5 from './gen/yk/e5.js';
import * as e6 from './gen/yk/e6.js';
import * as m1 from './gen/yk/m1.js';
import * as m2 from './gen/yk/m2.js';
import * as m3 from './gen/yk/m3.js';
import { MS_GENS } from './gen/ms/math.js';
import * as x5 from './gen/e5x.js';
import * as y5 from './gen/e5y.js';
import * as x1 from './gen/e1x.js';
import * as x2 from './gen/e2x.js';
import * as x3 from './gen/e3x.js';
import * as x4 from './gen/e4x.js';
import * as x6 from './gen/e6x.js';
import * as k5 from './gen/lit/k5.js';
import { renderVisual } from './render/ms-visual.js';
import { fracHTML } from './render/kit2.js';
import { checkAnswer, sameValue, toRational } from './check.js';
import { stripTags } from './util.js';
import { instantiate, withSeed, daySeed, today, seededRandom } from './template.js';
export { withSeed, daySeed, today };

export const VERSION = '1.4.0';
export { checkAnswer, sameValue, toRational };

/* STANDARD — 문제 하나의 모양
{
  id, src: 'yk'|'ms'|'bank', type, grade: 'k4'..'e6'|'m1'..'m3', line, tool,
  text(HTML), say(읽어 줄 말), answer(문자열), options?[{v, html, label}],
  visual?(HTML 문자열), hintText, hint3Text, hintVisual?, hint3Visual?,
  hint2?(x), hint3?(x), reveal?(), sentence?, sentenceSay?, explain?
}
hint2/hint3(x) 함수의 x = { root, speak(t), setVisual(html), blink(selector), ctl } — 열칸숲 play.js 와 같은 약속.
함수를 못 쓰는 앱은 hintText/hint3Text/hintVisual 만 써도 된다. */

// ---------- 유형 등록부 ----------
const LINE_ID = { '수 감각': 'sense', '변화': 'change', '넓이': 'area', '관계': 'relation', '도형': 'shape', '확률·논리': 'logic' };
// 노선별 기본 생각 도구 (M2에서 유형마다 다듬는다)
const LINE_TOOL = { sense: 'base', change: 'diff', area: 'rect', relation: 'times', shape: 'sameShape', logic: 'picture' };

const YK_MODS = { e1, e2, e3, e4, e5, e6, m1, m2, m3 };

// 몽몽 카드섬 단계(lv) → 학년, 유형 → 노선·도구
const MS_GRADE = ['k4', 'k5', 'k6', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6'];
const MS_META = {
  countSmall5: ['sense', 'base'], moreGroup: ['sense', 'base'], countSmall10: ['sense', 'base'], nextNum: ['change', 'diff'], biggerNum: ['sense', 'base'],
  split10: ['sense', 'split'], join10: ['sense', 'split'], make10: ['sense', 'easyNum'],
  carryAdd: ['change', 'easyNum'], borrowSub: ['change', 'diff'], tensOnes: ['sense', 'base'], add2d1d: ['change', 'easyNum'],
  timesTable: ['area', 'rect'], missingFactor: ['relation', 'rect'], add2d2d: ['change', 'split'], sub2d2d: ['change', 'diff'], placeValue3: ['sense', 'base'],
  mul2x1: ['area', 'split'], divide: ['relation', 'rect'], divRemain: ['relation', 'rect'], fracBasic: ['relation', 'picture'], add3d: ['change', 'split'],
  mul2x2: ['area', 'split'], bigNum: ['sense', 'base'], fracAdd: ['relation', 'split'], divSplit: ['relation', 'split'],
  gcdQ: ['area', 'rect'], lcmQ: ['relation', 'times'], reduce: ['relation', 'times'], fracTimesN: ['area', 'picture'], average: ['logic', 'picture'],
  fracDivN: ['relation', 'split'], percent: ['relation', 'times'], decMul: ['area', 'rect'], ratioShare: ['relation', 'times'], ratioSimple: ['relation', 'times'],
};

let REG = null;     // id → {id, src, type, grade, line, tool, unit?, make()}
let YK_UNITS = null;

// 열칸숲 단원 데이터는 JSON — 브라우저는 fetch, node는 fs 로 읽는다
async function loadJSON(rel) {
  const url = new URL(rel, import.meta.url);
  if (typeof window === 'undefined' || url.protocol === 'file:') {
    const fs = await import('node:fs');
    return JSON.parse(fs.readFileSync(url, 'utf8'));
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error('엔진 데이터를 못 읽었어요: ' + rel);
  return r.json();
}

// 처음 한 번 부른다(앱 시작 때). 여러 번 불러도 안전.
export async function init() {
  if (REG) return REG;
  YK_UNITS = await loadJSON('./data/yk-units.json');
  const reg = {};
  for (const u of YK_UNITS.units) {
    const grade = u.id.slice(0, 2);
    const mod = YK_MODS[grade];
    if (!mod) continue;
    const line = LINE_ID[u.line] || 'sense';
    const types = new Set();
    (u.stages || []).forEach((s) => (s.types || []).forEach((t) => types.add(t)));
    for (const t of types) {
      const id = 'yk.' + t;
      if (reg[id]) continue;
      reg[id] = { id, src: 'yk', type: t, grade, line, tool: LINE_TOOL[line], unit: u.id, make: () => mod.gen(t) };
    }
  }
  for (const [name, { lv, fn }] of Object.entries(MS_GENS)) {
    const [line, tool] = MS_META[name] || ['sense', 'base'];
    const id = 'ms.' + name;
    reg[id] = { id, src: 'ms', type: name, grade: MS_GRADE[lv], line, tool, lv, make: fn };
  }
  // 엔진 전용 유형(학년별 파일 gen/e{n}x.js) — 유형 id 'x.{이름}'
  for (const [mod, grade] of [[x1, 'e1'], [x2, 'e2'], [x3, 'e3'], [x4, 'e4'], [x5, 'e5'], [y5, 'e5'], [x6, 'e6']]) {
    for (const [name, [line, tool]] of Object.entries(mod.TYPES)) {
      const id = 'x.' + name;
      reg[id] = { id, src: 'x', type: name, grade, line, tool, make: () => mod.gen(name) };
    }
  }
  // 문해 유형(gen/lit) — 유형 id 'l.{이름}', subject 'lit'
  for (const [mod, grade] of [[k5, 'e5']]) {
    for (const [name, [line, tool]] of Object.entries(mod.TYPES)) {
      const id = 'l.' + name;
      reg[id] = { id, src: 'l', subject: 'lit', type: name, grade, line, tool, make: () => mod.gen(name) };
    }
  }
  REG = reg;
  return REG;
}

function need() { if (!REG) throw new Error('엔진 init()을 먼저 불러 주세요.'); }

// 유형 목록 (거르기: grade, line, tool, src)
export function listTypes(filter = {}) {
  need();
  return Object.values(REG)
    .filter((r) => Object.entries(filter).every(([k, v]) => v == null || r[k] === v))
    .map(({ make, ...meta }) => meta);
}

// 몽몽 카드섬 문제 → 표준 모양
function fromMs(raw, meta) {
  const ch = raw.choices || [];
  const answer = String(ch[raw.answer]);
  const isFracLike = (c) => /^-?\d+\/\d+$/.test(String(c));
  return {
    text: raw.text, say: raw.speak || stripTags(raw.text), answer,
    options: ch.map((c) => ({ v: String(c), html: `<span class="numcard">${isFracLike(c) ? fracHTML(c) : c}</span>`, label: String(c) })),
    visual: raw.visual ? (renderVisual(raw.visual) || '') : '',
    hintText: '', hint3Text: '', explain: raw.explain || '',
    sentence: raw.explain || '', sentenceSay: raw.explain || '',
  };
}

let seq = 0;
// 문제 하나 만들기. typeId 예: 'yk.factors', 'ms.gcdQ'
export function gen(typeId) {
  need();
  const r = REG[typeId];
  if (!r) throw new Error('없는 문제 유형: ' + typeId);
  const raw = r.make();
  const body = r.src === 'ms' ? fromMs(raw, r) : { ...raw, answer: String(raw.answer) };
  return {
    ...body,
    id: `${typeId}#${Date.now().toString(36)}${(seq++).toString(36)}`,
    src: r.src, type: r.type, grade: r.grade, line: r.line, tool: r.tool,
  };
}

// 여러 유형을 섞어 n문제 (같은 desc/문장 연속 방지)
export function genSet(typeIds, n = 10) {
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < n && guard++ < n * 20) {
    const q = gen(typeIds[out.length % typeIds.length]);
    const key = q.desc || stripTags(q.text);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

// 노선·생각 도구 (과목: 'math' | 'lit')
export async function lines(subject = 'math') { return (await loadJSON('./lines.json'))[subject]; }
export async function tools(subject = 'math') { return (await loadJSON('./tools.json'))[subject]; }
export async function ykUnits() { await init(); return YK_UNITS; }

// ================= 단원(5칸 계단) =================
// 학년 단원 목록: grades/{grade}.json → {grade, name, terms:{1:[ids],2:[ids]}}
// subject 'lit'(문해)는 grades/{grade}-lit.json (v1.2 추가)
export async function listUnits(grade, { subject = 'math' } = {}) {
  const g = await loadJSON(`./grades/${grade}${subject === 'lit' ? '-lit' : ''}.json`);
  const out = {};
  for (const [term, ids] of Object.entries(g.terms)) out[term] = await Promise.all(ids.map(getUnit));
  // termNames(학기 대신 쓸 이름)·basic(기초 지도) 같은 덧붙임 정보도 그대로 넘긴다 (v1.3)
  const { terms, ...rest } = g;
  return { ...rest, terms: out };
}
const UNIT_CACHE = {};
export async function getUnit(id) {
  if (!UNIT_CACHE[id]) UNIT_CACHE[id] = loadJSON(`./units/${id}.json`);
  return UNIT_CACHE[id];
}
// 문제은행: 기본은 교사 검수(reviewed:true)만. 교사 미리보기는 {all:true}
// ok: 반마다 선생님이 앱에서 승인한 문항 id 표({id:true}) — 파일의 reviewed 와 같은 뜻으로 친다(v1.1 추가)
// 템플릿 문항(vars 있음)은 숫자를 채워서 돌려준다. seed 를 주면 그 씨앗으로 고정(같은 날 같은 문제).
export async function getBank(unitId, step, { all = false, seed = null, ok = null } = {}) {
  let data;
  try { data = await loadJSON(`./bank/${unitId}.json`); } catch (e) { return []; }
  return data.items
    .filter((q) => (!step || q.step === step) && (all || q.reviewed === true || !!(ok && ok[q.id])))
    .map((q) => fromBank(withSeed(seed == null ? null : seed + '|' + q.id, () => instantiate(q)), unitId));
}
// 문제은행 문제 → 표준 모양 (적용 장면은 mech/meaning, 고난도는 hints[3]·write 를 그대로 싣는다)
function fromBank(q, unitId) {
  const fr = (v) => (/^-?\d+\/\d+$/.test(String(v)) ? fracHTML(v) : String(v).replace(/^(\d+) (\d+\/\d+)$/, (m, w, f) => `${w}${fracHTML(f)}`));
  return {
    ...q, src: 'bank', unit: unitId, answer: String(q.answer),
    say: q.say || stripTags(q.text),
    options: q.options ? q.options.map((o) => ({ v: String(o.v), html: `<span class="numcard">${fr(o.v)}</span>`, label: String(o.v) })) : undefined,
    visual: q.visual && q.visual.table ? `<table class="qtable">${q.visual.table.map((r) => `<tr>${r.map((c, j) => `<${j ? 'td' : 'th'}>${c}</${j ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>` : (q.visual || ''),
    hintText: q.hint || (q.hints ? q.hints[0] : ''), hint3Text: q.hints ? q.hints[2] : '',
    sentence: q.explain || '',
  };
}
// 씨앗으로 목록에서 n개 고르기(같은 날 같은 묶음)
function pickN(list, n, seed) {
  if (list.length <= n) return list;
  const rnd = seed == null ? Math.random : seededRandom(seed + '|pick');
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
// ② 적용 장면 (문제은행 전부 또는 unit.apply.n 개)
export async function applySet(unitId, { all = false, seed = null, ok = null } = {}) {
  const u = await getUnit(unitId);
  return pickN(await getBank(unitId, 'apply', { all, seed, ok }), u.apply.n || 2, seed);
}
// ③ 드릴 n문제 (단원 drill.types 를 고르게 섞음). seed: daySeed(unitId, {sid, round})
export async function drillSet(unitId, { seed = null } = {}) {
  await init();
  const u = await getUnit(unitId);
  return withSeed(seed, () => genSet(u.drill.types, u.drill.n || 10));
}
// ④ 응용: 문제은행(템플릿) + 생성기 섞어 n문제
export async function useSet(unitId, { all = false, seed = null, ok = null } = {}) {
  await init();
  const u = await getUnit(unitId);
  const n = u.use.n || 5;
  const bank = pickN(await getBank(unitId, 'use', { all, seed, ok }), n, seed);
  const need = Math.max(0, n - bank.length);
  return [...bank, ...(need && u.use.gen ? withSeed(seed == null ? null : seed + '|gen', () => genSet(u.use.gen, need)) : [])].slice(0, n);
}
// ⑤ 생각 고난도: 문제은행에서 unit.deep.n 개
export async function deepSet(unitId, { all = false, seed = null, ok = null } = {}) {
  const u = await getUnit(unitId);
  return pickN(await getBank(unitId, 'deep', { all, seed, ok }), u.deep.n || 1, seed);
}
export { mountWidget, WIDGETS } from './widgets/index.js';

// 분수 글자 → 세로 분수 (v1.4): 앱이 문제 상자에 prettyFrac(el) 또는 watchFrac(el)
export { prettyFrac, watchFrac } from './render/frac.js';
