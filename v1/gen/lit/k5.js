// 초5 문해 생성기 — 유형 id 'l.{이름}' (5칸 계단 ③드릴·④응용 재료)
// 원리: 뜻 조각 나누기 · 문장 뼈대 찾기 · 지붕과 기둥 · 단서 모으기 · 사실·의견 가르기 · 한 줄로 줄이기 · 왜냐하면
import { mc, opts, pick, shuffle } from '../../render/kit2.js';
import { josa } from '../../template.js';
import { WORDS, SAME, AFFIX, IDIOM, SCENES, AGREE, SPELL, PARAS, CLUES, FACTS, OPINIONS, REASONS, LINKERS, CONNECT } from './data.js';

// 유형 → [노선, 생각 도구]
export const TYPES = {
  wordMean: ['word', 'wordPiece'], samePiece: ['word', 'wordPiece'], affix: ['word', 'wordPiece'], idiom: ['word', 'oneLine'],
  skeleton: ['sentence', 'skeleton'], agree: ['sentence', 'skeleton'], spell: ['sentence', 'skeleton'],
  roof: ['structure', 'roofPillar'], pillarOdd: ['structure', 'roofPillar'],
  clue: ['infer', 'clue'],
  factOp: ['judge', 'factOpinion'], reason: ['judge', 'because'],
  summary: ['express', 'oneLine'], connect: ['express', 'because'],
};

const box = (html) => `<div class="lit-box">${html}</div>`;
const chip = (t) => `<span class="lit-chip">${t}</span>`;
const pieces = (w) => w[1].map(([m, s, h]) => chip(`${m} ${s}<small>${h}</small>`)).join(' + ');
const others = (list, fn, n = 6) => shuffle(list.filter(fn)).slice(0, n);
const irani = (w) => (josa(w, '이야') === '이야' ? '이라는' : '라는');
const lines = (arr) => arr.map((s) => `<p>${s}</p>`).join('');

export function gen(type) {
  // ---------- 낱말 ----------
  if (type === 'wordMean') {
    const w = pick(WORDS);
    return mc({
      type, desc: `wordMean:${w[0]}`, answer: w[2],
      text: `뜻 조각을 합쳐 봐! <span class="em">'${w[0]}'</span>의 뜻은?`, say: `${w[0]}의 뜻은 무엇일까?`,
      visual: box(`<b>${w[0]}</b> = ${pieces(w)}`),
      options: opts(w[2], others(WORDS, (x) => x[0] !== w[0], 6).map((x) => x[2])),
      hint: '조각 뜻을 차례로 이어 말해 봐.', hint3: `${w[1].map((p) => p[0]).join(' + ')} → ${w[2]}`,
      sentence: `${w[0]} = ${w[1].map((p) => `${p[0]} ${p[1]}`).join(' + ')} → ${w[2]}`,
    });
  }
  if (type === 'samePiece') {
    const s = pick(SAME);
    const ans = pick(s[3]);
    return mc({
      type, desc: `samePiece:${s[0]}:${ans}`, answer: ans,
      text: `<span class="em">'${s[0]}'</span>의 '${s[1]}'${josa(s[1], '는')} '${s[2]} ${s[1]}'${josa(s[1], '이야')}. 같은 뜻의 '${s[1]}'${josa(s[1], '가')} 들어간 낱말은?`,
      say: `${s[0]}의 ${s[1]}${josa(s[1], '는')} ${s[2]} ${s[1]}. 같은 뜻의 ${s[1]}${josa(s[1], '가')} 들어간 낱말은?`,
      visual: box(`소리는 같아도 뜻 조각은 다를 수 있어요 — ${chip(`${s[2]} ${s[1]}`)}`),
      options: opts(ans, s[4]),
      hint: `낱말마다 '${s[1]}'${josa(s[1], '를')} 다른 말로 바꿔 봐. '${s[2]}'${josa(s[2], '과')} 통하는 건?`, hint3: `${ans}의 '${s[1]}'도 '${s[2]} ${s[1]}'${josa(s[1], '이야')}.`,
      sentence: `${s[0]}·${ans} — 둘 다 '${s[2]} ${s[1]}'`,
    });
  }
  if (type === 'affix') {
    const a = pick(AFFIX);
    if (Math.random() < 0.5) {
      const w = pick(a[2]);
      return mc({
        type, desc: `affix:m:${w}`, answer: a[1],
        text: `<span class="em">'${w}'</span>의 '${a[0]}'은 어떤 뜻을 더해 줄까?`, say: `${w}에서 ${a[0].replace('-', '')}는 어떤 뜻을 더해 줄까?`,
        visual: box(a[2].map(chip).join(' ')),
        options: opts(a[1], AFFIX.filter((x) => x !== a).map((x) => x[1])),
        hint: '같은 조각이 붙은 다른 낱말들을 함께 떠올려 봐.', hint3: `${a[2].join(', ')} — 모두 '${a[1]}'`,
        sentence: `${a[0]} = ${a[1]} (${a[2].join(', ')})`,
      });
    }
    const w = pick(a[2]);
    return mc({
      type, desc: `affix:w:${w}`, answer: w,
      text: `'${a[0]}'이 <span class="em">'${a[1]}'</span>${irani(a[1])} 뜻으로 쓰인 낱말은?`, say: `${a[0].replace('-', '')}가 ${a[1]}${irani(a[1])} 뜻으로 쓰인 낱말은?`,
      visual: box(chip(a[0]) + ' = ' + a[1]),
      options: opts(w, AFFIX.filter((x) => x !== a).map((x) => pick(x[2]))),
      hint: `'${a[0]}'이 붙은 낱말을 먼저 찾아봐.`, hint3: `${w} — ${a[1]}`,
      sentence: `${w}: ${a[0]}(${a[1]})`,
    });
  }
  if (type === 'idiom') {
    const p = pick(IDIOM);
    return mc({
      type, desc: `idiom:${p[0]}`, answer: p[1],
      text: `<span class="em">'${p[0]}'</span>의 뜻은?`, say: `${p[0]}, 무슨 뜻일까?`,
      visual: box(`💬 ${p[0]}`),
      options: opts(p[1], p[2]),
      hint: '낱말 그대로가 아니라, 어떤 상황에서 쓰는 말인지 떠올려 봐.', hint3: `${p[0]} → ${p[1]}`,
      sentence: `${p[0]} — ${p[1]}`,
    });
  }
  // ---------- 문장 ----------
  if (type === 'skeleton') {
    const [s, sm, av, o, om, v] = pick(SCENES);
    const m1 = pick(sm), m2 = pick(av), m3 = pick(om);
    const full = `${m1} ${s} ${m2} ${m3} ${o} ${v}.`;
    if (Math.random() < 0.6) {
      const ans = `${s} ${o} ${v}.`;
      return mc({
        type, desc: `skeleton:${full}`, answer: ans,
        text: `꾸미는 말을 모두 빼면 남는 <span class="em">문장의 뼈대</span>는?`, say: `${full} 이 문장의 뼈대는?`,
        visual: box(`<b>${full}</b>`),
        options: opts(ans, [`${m1} ${s} ${o} ${v}.`, `${s} ${m2} ${o} ${v}.`, `${s} ${m3} ${o} ${v}.`, `${s} ${v}.`]),
        hint: '누가? 무엇을? 어찌했나? 세 가지만 남겨 봐.', hint3: `누가: ${s} / 무엇을: ${o} / 어찌했나: ${v}`,
        sentence: `${full} → ${ans}`,
      });
    }
    const ask = pick([['누가', s, [o, v, m2]], ['무엇을', o, [s, v, m3]], ['어찌했나', v, [s, o, m2]]]);
    return mc({
      type, desc: `skeleton:${ask[0]}:${full}`, answer: ask[1],
      text: `이 문장에서 <span class="em">'${ask[0]}'</span>에 해당하는 말은?`, say: `${full} 여기서 ${ask[0]}에 해당하는 말은?`,
      visual: box(`<b>${full}</b>`),
      options: opts(ask[1], ask[2]),
      hint: '꾸미는 말을 먼저 손가락으로 가려 봐.', hint3: `뼈대: ${s} ${o} ${v}.`,
      sentence: `${ask[0]}: ${ask[1]}`,
    });
  }
  if (type === 'agree') {
    const a = pick(AGREE);
    return mc({
      type, desc: `agree:${a[0]}`, answer: a[1],
      text: `<span class="em">'${a[0]}'</span>${josa(a[0], '과')} 알맞게 어울리는 문장은?`, say: `${a[0]}${josa(a[0], '과')} 알맞게 어울리는 문장은?`,
      visual: box(`${chip(a[0])} … 어떤 말로 끝나야 할까?`),
      options: opts(a[1], a[2]),
      hint: `'${a[0]}'이 오면 끝맺음 말이 정해져 있어.`, hint3: a[3],
      sentence: a[3],
    });
  }
  if (type === 'spell') {
    const s = pick(SPELL);
    return mc({
      type, desc: `spell:${s[0]}`, answer: s[1],
      text: `빈칸에 <span class="em">바르게 쓴 말</span>은?`, say: s[0].replace('___', '빈칸'),
      visual: box(s[0].replace('___', '<u>　　　</u>')),
      options: opts(s[1], s[2]),
      hint: '소리가 비슷한 말들의 뜻 차이를 생각해 봐.', hint3: s[3],
      sentence: `${s[0].replace('___', s[1])} — ${s[3]}`,
    });
  }
  // ---------- 짜임 ----------
  if (type === 'roof') {
    const p = pick(PARAS);
    const subs = shuffle(p[1]);
    const order = Math.random() < 0.6 ? [p[0], ...subs] : [...subs, p[0]];
    return mc({
      type, desc: `roof:${p[0]}`, answer: p[0],
      text: `이 문단의 <span class="em">중심 문장(지붕)</span>은?`, say: `${order.join(' ')} 이 문단의 중심 문장은?`,
      visual: box(lines(order)),
      options: opts(p[0], p[1]),
      hint: '나머지 문장들을 모두 덮어 주는 문장, 가장 넓은 말이 지붕이야.', hint3: `기둥(뒷받침) 문장들은 모두 '${p[5]}'의 예야.`,
      sentence: `지붕: ${p[0]}`,
    });
  }
  if (type === 'pillarOdd') {
    const p = pick(PARAS);
    const body = shuffle([...p[1], p[2]]); // 뒷받침 + 어울리지 않는 문장
    return mc({
      type, desc: `pillarOdd:${p[0]}`, answer: p[2],
      text: `🏠 지붕(중심 문장)을 받쳐 주지 <b>않는</b> 기둥은?`, say: `${p[0]} 이 지붕을 받쳐 주지 않는 문장은?`,
      visual: box(`<p><b>🏠 ${p[0]}</b></p>` + lines(body)),
      options: opts(p[2], p[1]),
      hint: '각 문장이 지붕 문장과 같은 이야기를 하는지 하나씩 대어 봐.', hint3: `'${p[5]}'와 상관없는 문장을 찾아.`,
      sentence: `'${p[2]}'은 '${p[5]}'와 상관없는 문장`,
    });
  }
  // ---------- 추론 ----------
  if (type === 'clue') {
    const c = pick(CLUES);
    return mc({
      type, desc: `clue:${c[0]}`, answer: c[2],
      text: `<span class="em">${c[1]}</span>`, say: `${c[0]} ${c[1]}`,
      visual: box(`<p>${c[0]}</p>`),
      options: opts(c[2], c[3]),
      hint: '글에 있는 단서 낱말에 밑줄을 쳐 봐.', hint3: `단서: ${c[4]} + 내가 아는 것`,
      sentence: `단서(${c[4]}) → ${c[2]}`,
    });
  }
  // ---------- 판단 ----------
  if (type === 'factOp') {
    const wantOp = Math.random() < 0.5;
    const ans = pick(wantOp ? OPINIONS : FACTS);
    const pool = wantOp ? FACTS : OPINIONS;
    return mc({
      type, desc: `factOp:${ans}`, answer: ans,
      text: `다음 중 <span class="em">${wantOp ? '의견' : '사실'}</span>인 문장은?`, say: `다음 중 ${wantOp ? '의견' : '사실'}인 문장은?`,
      visual: box(`${chip('사실 = 확인할 수 있는 것')} ${chip('의견 = 사람마다 다른 생각')}`),
      options: opts(ans, shuffle(pool).slice(0, 5)),
      hint: '책이나 자료로 확인해 볼 수 있는지 하나씩 물어봐.', hint3: wantOp ? '‘가장, 더, ~해야 한다, 정말’ 같은 말은 생각을 드러낼 때가 많아.' : '사람마다 답이 같다면 사실이야.',
      sentence: `${ans} → ${wantOp ? '의견' : '사실'}`,
    });
  }
  if (type === 'reason') {
    const r = pick(REASONS);
    return mc({
      type, desc: `reason:${r[0]}`, answer: r[1],
      text: `주장 <span class="em">'${r[0]}'</span>에 알맞은 근거는?`, say: `${r[0]} 이 주장에 알맞은 근거는?`,
      visual: box(`📣 ${r[0]}<br>왜냐하면 … ?`),
      options: opts(r[1], r[2]),
      hint: "'왜냐하면 ~이기 때문이다'에 넣어 말이 되는 것을 골라.", hint3: '근거는 주장이 옳다고 믿게 해 주는 까닭이야.',
      sentence: `${r[0]} 왜냐하면 ${r[1]}`,
    });
  }
  // ---------- 표현 ----------
  if (type === 'summary') {
    const p = pick(PARAS);
    const order = [p[0], ...p[1]];
    return mc({
      type, desc: `summary:${p[0]}`, answer: p[3],
      text: `이 문단을 <span class="em">한 줄</span>로 가장 잘 줄인 것은?`, say: `${order.join(' ')} 이 문단을 한 줄로 줄이면?`,
      visual: box(lines(order)),
      options: opts(p[3], p[4]),
      hint: '지붕 문장에 기둥들을 짧게 모아 담아 봐.', hint3: '기둥 하나만 말하거나, 글에 없는 말을 하면 요약이 아니야.',
      sentence: `한 줄: ${p[3]}`,
    });
  }
  if (type === 'connect') {
    const c = pick(CONNECT);
    const no = c[2] === '그래서' || c[2] === '그러나' ? ['그리고'] : [];
    return mc({
      type, desc: `connect:${c[0]}`, answer: c[2],
      text: `빈칸에 알맞은 <span class="em">이어 주는 말</span>은?`, say: `${c[0]} ${c[1].replace('___', '빈칸')}`,
      visual: box(`<p>${c[0]}</p><p>${c[1].replace('___', '<u>　　　　</u>')}</p>`),
      options: opts(c[2], LINKERS.filter((x) => x !== c[2] && !no.includes(x))),
      hint: '두 문장이 어떤 사이인지 생각해 봐: 까닭? 결과? 반대? 예시? 덧붙임?', hint3: { 그래서: '앞이 원인, 뒤가 결과', 그러나: '앞과 뒤가 반대', 왜냐하면: "뒤가 까닭 — '때문이다'로 끝나", '예를 들어': '뒤가 예시', 그리고: '앞에 덧붙임' }[c[2]],
      sentence: `${c[0]} ${c[1].replace('___', c[2])}`,
    });
  }
  throw new Error('없는 문해 유형: ' + type);
}
