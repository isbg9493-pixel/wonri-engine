// MKL 학급 은행 연결 도구 (PLAN §5.4·§6) — classcheck(허브) 밖의 앱이 함께 쓴다
//
// 하는 일
//   1) classcheck Firebase 를 '두 번째 앱'(이름 mkl-hub)으로 연다 → 앱 자기 Firebase 와 따로 논다
//   2) 학생 로그인: 명단(roster) → PIN 정했나(pinset) → bind/{uid} 저장. classcheck 학생 화면과 똑같은 규약
//   3) 적립·되돌리기: classcheck/js/bank.js 의 earn·revoke 와 같은 모양으로 장부에 한 줄 + 하루 합계를 한 번에 쓴다
//      (보안 규칙이 상한·날 번호·금액을 직접 확인한다 — 여기서 숫자를 속여도 서버가 거절)
//
// 쓰는 법
//   const hub = await connectHub('apiKey.projectId.region', { sdk: 'https://www.gstatic.com/firebasejs/10.12.2/' });
//   const sid = await hub.resume();                 // 이 기기가 이미 로그인돼 있으면 sid, 아니면 null
//   const list = await hub.roster();                // [{sid, no, name}]
//   await hub.hasPin(sid) ? hub.login(sid, pin) : hub.createPin(sid, pin);
//   await hub.start(sid); hub.onChange(fn);         // 내 장부·오늘 적립·앱 상한 듣기
//   await hub.earn('wonri', 3, '🧭 혼합 계산 응용 통과', 'wonri:e5-mix:use', { perDay: true });
//   await hub.postMood('2026-12-13', { c: 'blue', e: '속상함', i: 4, r: '이유 글' });   // 💭 감정 출석(v1.7) → 체크보드 출석부
//   await hub.postLog('mathrun', 'e5-1-03', {s:3, p:true, b:8341}); await hub.appLogs('mathrun')  // 📒 앱 기록(v1.9)
//   await hub.callSend('s05', { n: '김하늘', code: '4821', w, l, d, p }); hub.onCall(fn); hub.callAnswer('ok')  // ⚔️ 대결 신청(v1.8)
// 화면(DOM)은 없다. 시간은 서버 시각(.info/serverTimeOffset) 기준.

const KST = 9 * 3600e3, DAY = 86400e3;
const pad2 = (n) => String(n).padStart(2, '0');
export const dayNo = (ms) => Math.floor((ms + KST) / DAY);
// 보여 주기용 날짜 글자 (classcheck 와 같게 기기 날짜)
export const dayOf = (d = new Date()) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// 1111·1234·9876 같은 쉬운 PIN (classcheck 와 같은 기준)
export const isEasyPin = (v) => /^(\d)\1{3}$/.test(v) || '0123456789'.includes(v) || '9876543210'.includes(v);

// 연결 코드(apiKey.projectId.region) → firebaseConfig  (classcheck/js/fb.js 와 같다)
export function configFromCode(code) {
  const p = String(code || '').trim().split('.');
  if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
  const [apiKey, projectId, region] = p;
  const databaseURL = region === 'us-central1'
    ? 'https://' + projectId + '-default-rtdb.firebaseio.com'
    : 'https://' + projectId + '-default-rtdb.' + region + '.firebasedatabase.app';
  return { apiKey, authDomain: projectId + '.firebaseapp.com', projectId, databaseURL };
}

const timeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg || 'timeout')), ms))]);

export async function connectHub(code, { sdk = 'https://www.gstatic.com/firebasejs/10.12.2/', name = 'mkl-hub', wait = 9000 } = {}) {
  const cfg = configFromCode(code);
  if (!cfg) throw new Error('BAD_CODE');
  const [F, A, D] = await timeout(Promise.all([
    import(sdk + 'firebase-app.js'), import(sdk + 'firebase-auth.js'), import(sdk + 'firebase-database.js'),
  ]), wait, 'SDK_TIMEOUT');
  // 같은 이름의 앱이 이미 있으면(반 코드를 다시 넣은 경우) 그대로 쓴다. 연결 코드가 바뀌었으면 지우고 새로
  let app = F.getApps().find((a) => a.name === name);
  if (app && app.options.projectId !== cfg.projectId) { await F.deleteApp(app); app = null; }
  if (!app) app = F.initializeApp(cfg, name);
  const auth = A.getAuth(app);
  const user = await timeout(new Promise((res, rej) => {
    const off = A.onAuthStateChanged(auth, (u) => { if (u) { off(); res(u); } });
    A.signInAnonymously(auth).catch((e) => { off(); rej(e); });
  }), wait, 'AUTH_TIMEOUT');
  const db = D.getDatabase(app);
  const R = (p) => (p ? D.ref(db, p) : D.ref(db));
  let offset = 0;
  D.onValue(R('.info/serverTimeOffset'), (s) => { offset = Number(s.val()) || 0; });

  const get = (p) => D.get(R(p)).then((s) => s.val());
  const subs = new Set();
  let offs = [];
  const H = {
    uid: user.uid, projectId: cfg.projectId, dbURL: cfg.databaseURL,
    // 이 기기의 체크보드 입장권(익명 ID 토큰) — 다른 앱의 서버가 '체크보드 비밀번호로 로그인했는지' 확인할 때 쓴다(v1.6)
    idToken: () => user.getIdToken(),
    sid: null, apps: {}, ledger: {}, daily: {}, season: null,
    denied: false,          // 은행 읽기가 막힘 = classcheck 보안 규칙이 옛것
    now: () => Date.now() + offset,

    // ---------- 로그인 ----------
    async className() { return ((await get('meta').catch(() => null)) || {}).name || ''; },
    // 우리 반 학년(1~6, 체크보드 설정) — 앱이 '이보다 낮은 학년 문제는 보상 없음' 기준으로 쓴다. 없으면 0
    async classGrade() { const g = +(await get('meta/grade').catch(() => 0)); return g >= 1 && g <= 6 ? g : 0; },
    async roster() {
      const r = (await get('roster')) || {};
      return Object.keys(r).map((sid) => ({ sid, no: Number(r[sid].no), name: String(r[sid].name || ''), active: r[sid].active }))
        .filter((x) => x.active !== false && x.no > 0).sort((a, b) => a.no - b.no);
    },
    hasPin: (sid) => get('pinset/' + sid).then((v) => !!v, () => false),
    // 이 기기의 로그인이 아직 유효한가 (PIN 이 바뀌거나 지워지면 규칙이 읽기를 막는다)
    probe: (sid) => get('checks/_probe/' + sid).then(() => true, () => false),
    async resume() {
      const b = await get('bind/' + user.uid).catch(() => null);
      return b && b.s && (await H.probe(b.s)) ? b.s : null;
    },
    async login(sid, pin) {
      try { await D.set(R('bind/' + user.uid), { s: sid, p: String(pin) }); return true; } catch (e) { return false; }
    },
    // 처음 PIN 정하기: PIN·정함 표시·로그인을 한 번에 (규칙: PIN 이 아직 없을 때만) → true | 'exists'
    async createPin(sid, pin) {
      try {
        await D.update(R(), { ['pins/' + sid]: String(pin), ['pinset/' + sid]: true, ['bind/' + user.uid]: { s: sid, p: String(pin) } });
        return true;
      } catch (e) { return 'exists'; }
    },
    async logout() {
      H.stop();
      await D.remove(R('bind/' + user.uid)).catch(() => {});
      H.sid = null;
    },

    // ---------- 듣기 ----------
    onChange(fn) { subs.add(fn); return () => subs.delete(fn); },
    stop() { offs.forEach((f) => f()); offs = []; H.ledger = {}; H.daily = {}; },
    // 내 장부·오늘 적립·앱 상한을 듣기 시작. 첫 값이 오면(또는 4초 뒤) 풀린다
    start(sid) {
      H.stop(); H.sid = sid; H.denied = false;
      const emit = () => subs.forEach((f) => { try { f(H); } catch (e) {} });
      const got = new Set();
      return new Promise((done) => {
        const mark = (k) => { got.add(k); if (got.has('apps') && got.has('ledger') && got.has('daily')) done(H); };
        const listen = (p, k, set, fatal = true) => offs.push(D.onValue(R(p), (s) => { set(s.val()); mark(k); emit(); },
          () => { if (fatal) H.denied = true; mark(k); emit(); }));
        listen('bank/apps', 'apps', (v) => { H.apps = v || {}; });
        listen('bank/ledger/' + sid, 'ledger', (v) => { H.ledger = v || {}; });
        listen('bank/daily/' + sid, 'daily', (v) => { H.daily = v || {}; });
        listen('bank/season', 'season', (v) => { H.season = v || null; }, false); // 시즌은 못 읽어도 괜찮다
        setTimeout(() => done(H), 4000);
      });
    },

    // ---------- 읽기 도우미 ----------
    balance() { return Object.values(H.ledger || {}).reduce((a, e) => a + (Number(e && e.amt) || 0), 0); },
    today(app) { return Number(((H.daily || {})[dayNo(H.now())] || {})[app]) || 0; },
    cap(app) { const a = (H.apps || {})[app]; return a && a.on === true ? Number(a.cap) || 0 : 0; },
    isOn(app) { const a = (H.apps || {})[app]; return !!(a && a.on === true); },
    activeEntry(ref, perDay) {
      const L = H.ledger || {}, day = dayOf(new Date(H.now()));
      const hit = Object.keys(L).filter((id) => { const e = L[id]; return e && e.ref === ref && e.amt > 0 && !L['u_' + id] && (!perDay || e.day === day); })
        .sort((a, b) => (L[b].at || 0) - (L[a].at || 0))[0];
      return hit ? [hit, L[hit]] : null;
    },

    // ---------- 적립 ----------
    // → {got, reason:'ok'|'cap'|'dup'|'off'|'denied'|'nologin'}
    async earn(app, amt, why, ref, { perDay = false } = {}) {
      if (!H.sid) return { got: 0, reason: 'nologin' };
      const a = (H.apps || {})[app];
      if (!a || a.on !== true) return { got: 0, reason: 'off' };
      const now = H.now(), day = dayOf(new Date(now)), dn = dayNo(now);
      if (ref && H.activeEntry(ref, perDay)) return { got: 0, reason: 'dup' };
      const cur = Number(((H.daily || {})[dn] || {})[app]) || 0;
      const give = Math.min(Number(amt) || 0, Number(a.max) || 0, (Number(a.cap) || 0) - cur);
      if (give <= 0) return { got: 0, reason: 'cap' };
      const e = { app, amt: give, why: String(why || '').slice(0, 40), at: now, day, dn };
      if (ref) e.ref = String(ref).slice(0, 60);
      const id = newId();
      try {
        await D.update(R(), { ['bank/ledger/' + H.sid + '/' + id]: e, ['bank/daily/' + H.sid + '/' + dn + '/' + app]: cur + give });
      } catch (er) { return { got: 0, reason: 'denied', error: er }; }
      H.ledger = { ...H.ledger, [id]: e };
      H.daily = { ...H.daily, [dn]: { ...(H.daily[dn] || {}), [app]: cur + give } };
      subs.forEach((f) => { try { f(H); } catch (x) {} });
      return { got: give, reason: 'ok' };
    },
    // 받은 줄을 정확히 반대로 (하루 합계는 줄지 않는다 — 규칙과 같음)
    async revoke(ref, { perDay = false } = {}) {
      if (!H.sid) return { back: 0, reason: 'nologin' };
      const hit = H.activeEntry(ref, perDay);
      if (!hit) return { back: 0, reason: 'none' };
      const [id, e0] = hit, now = H.now();
      const e = { app: e0.app, amt: -e0.amt, why: ('↩️ 취소: ' + e0.why).slice(0, 40), at: now, day: dayOf(new Date(now)), dn: dayNo(now), ref: e0.ref, undo: id };
      try { await D.update(R(), { ['bank/ledger/' + H.sid + '/u_' + id]: e }); }
      catch (er) { return { back: 0, reason: 'denied', error: er }; }
      H.ledger = { ...H.ledger, ['u_' + id]: e };
      return { back: e0.amt, reason: 'ok' };
    },

    // ---------- 💭 감정 출석 (v1.7, 2026-12-13) ----------
    // 마음 쑥쑥 글쓰기에서 오늘 마음을 기록하면 체크보드 mood/{날짜}/{sid} 에 적는다 → 교사 출석부·홈에 보임(학생은 못 읽음)
    // m = { c: 'red'|'yellow'|'blue'|'green', e: 감정 낱말, i?: 강도 1~5, r?: 이유 } → true | false (규칙이 옛것·로그인 안 됨)
    async postMood(day, m) {
      if (!H.sid || !/^\d{4}-\d{2}-\d{2}$/.test(String(day)) || !m || !/^(red|yellow|blue|green)$/.test(m.c)) return false;
      const v = { c: m.c, e: String(m.e || '').slice(0, 12), at: H.now() };
      const i = Math.round(Number(m.i)); if (i >= 1 && i <= 5) v.i = i;
      const r = String(m.r || '').trim().slice(0, 300); if (r) v.r = r;
      try { await D.set(R('mood/' + day + '/' + H.sid), v); return true; } catch (e) { return false; }
    },

    // ---------- 📒 앱 기록 (v1.9, 2026-12-20) ----------
    // 다른 앱이 학생 기록 한 칸(단원 하나 등)을 체크보드 applog/{app}/{sid}/{key} 에 남긴다 → 교사 현황판(몽몽섬)이 반 전체를 읽음.
    // 학생은 자기 칸만 쓰기·읽기, 교사는 전부. 값 = {짧은 이름(소문자 1~4자): 숫자·참거짓·글(≤400)} + at(서버 시각)
    async postLog(app, key, v) {
      if (!H.sid || !/^[a-z]{2,16}$/.test(String(app)) || !/^[A-Za-z0-9_-]{1,40}$/.test(String(key)) || !v || typeof v !== 'object') return false;
      const c = {};
      for (const [k, x] of Object.entries(v)) {
        if (!/^[a-z]{1,4}$/.test(k) || k === 'at') continue;
        if (typeof x === 'number' && isFinite(x)) c[k] = x;
        else if (typeof x === 'boolean') c[k] = x;
        else if (typeof x === 'string' && x) c[k] = x.slice(0, 400);
      }
      c.at = H.now();
      try { await D.set(R('applog/' + app + '/' + H.sid + '/' + key), c); return true; } catch (e) { return false; }
    },
    async myLogs(app) { if (!H.sid) return null; return (await get('applog/' + app + '/' + H.sid).catch(() => null)) || {}; },
    // 교사: 반 전체 {sid: {key: 값}} — 규칙이 옛것이거나 교사가 아니면 null
    async appLogs(app) { return get('applog/' + app).then((v) => v || {}, () => null); },

    // ---------- ⚔️ 대결 신청 (v1.8, 2026-12-18) — 골든벨 1대1 대결을 체크보드로 알린다 ----------
    // 체크보드 duelcall/{받는 sid} = {from: 보낸 sid, n: 보낸 사람 이름, code: 골든벨 대결 방 4자리, at, w, l, d, p(전적·대결 점수), rg?(문제 범위 글 ≤40), st?: ok|no|busy}
    // 받는 학생은 체크보드 학생 화면·골든벨 혼자 연습 어디서든 알림을 받는다. 보낸 학생은 그 칸만 읽어 답(st)을 본다.
    // 규칙: 보내기·취소는 로그인한 보낸 학생만(from = 내 sid), 답(st)·지우기는 받는 학생만.
    async callSend(to, v) {
      if (!H.sid || !to || to === H.sid || !/^\d{4}$/.test(String(v && v.code))) return false;
      const n = (x) => Math.max(0, Math.round(Number(x) || 0));
      const c = { from: H.sid, n: String(v.n || '').slice(0, 20), code: String(v.code), at: H.now(), w: n(v.w), l: n(v.l), d: n(v.d), p: n(v.p) };
      if (v.g === 'f' || v.g === 'm') c.g = v.g;
      if (v.rg) c.rg = String(v.rg).slice(0, 40);   // 📚 문제 범위 글(체크보드 알림 창에 보여 줌, 2026-12-18)
      try { await D.set(R('duelcall/' + to), c); return true; } catch (e) { return false; }
    },
    // 내가 보낸 신청 지우기(취소·시작함) — 남이 보낸 칸은 건드리지 않는다
    async callCancel(to) {
      const c = await get('duelcall/' + to).catch(() => null);
      if (!c || c.from !== H.sid) return false;
      try { await D.remove(R('duelcall/' + to)); return true; } catch (e) { return false; }
    },
    // 받은 신청에 답하기: 'ok'(받음) · 'no'(다음에) · 'busy'(대결 중) · null(지우기)
    async callAnswer(st) {
      if (!H.sid) return false;
      try {
        if (st == null) await D.remove(R('duelcall/' + H.sid));
        else await D.set(R('duelcall/' + H.sid + '/st'), String(st));
        return true;
      } catch (e) { return false; }
    },
    // 나에게 오는 신청 듣기 / 내가 보낸 신청의 답 듣기 → 끄는 함수
    onCall(cb) { if (!H.sid) return () => {}; return D.onValue(R('duelcall/' + H.sid), (s) => cb(s.val()), () => cb(null)); },
    watchCall(to, cb) { return D.onValue(R('duelcall/' + to), (s) => cb(s.val()), () => cb(null)); },

    // ---------- 교사 (v1.3 추가: 골든벨처럼 '진행 기기'가 학생들에게 한꺼번에 줄 때) ----------
    // 체크보드 교사 비밀번호를 이 기기(익명 uid)에 한 번 넣으면 hosts/{uid} 가 남아 다음부터 자동으로 교사
    async isTeacher() { return get('students').then(() => true, () => false); },
    async teacherLogin(pw) {
      try { await D.set(R('hosts/' + user.uid), String(pw).slice(0, 30)); } catch (e) { return false; }
      return H.isTeacher();
    },
    async appInfo(app) { return (await get('bank/apps/' + app).catch(() => null)) || null; },
    // 학생 한 명에게 적립 (같은 ref 는 한 번만, 하루 상한 안에서만 — 교사도 학생과 같은 상한을 지킨다)
    async teacherEarn(sid, app, amt, why, ref) {
      const a = await H.appInfo(app);
      if (!a || a.on !== true) return { got: 0, reason: 'off' };
      const now = H.now(), day = dayOf(new Date(now)), dn = dayNo(now);
      const [L, cur0] = await Promise.all([get('bank/ledger/' + sid).catch(() => null), get('bank/daily/' + sid + '/' + dn + '/' + app).catch(() => 0)]);
      if (ref && Object.keys(L || {}).some((id) => L[id] && L[id].ref === ref && L[id].amt > 0 && !L['u_' + id])) return { got: 0, reason: 'dup' };
      const cur = Number(cur0) || 0;
      const give = Math.min(Number(amt) || 0, Number(a.max) || 0, (Number(a.cap) || 0) - cur);
      if (give <= 0) return { got: 0, reason: 'cap' };
      const e = { app, amt: give, why: String(why || '').slice(0, 40), at: now, day, dn };
      if (ref) e.ref = String(ref).slice(0, 60);
      try { await D.update(R(), { ['bank/ledger/' + sid + '/' + newId()]: e, ['bank/daily/' + sid + '/' + dn + '/' + app]: cur + give }); }
      catch (er) { return { got: 0, reason: 'denied', error: er }; }
      return { got: give, reason: 'ok' };
    },
  };
  return H;
}

// 적립 결과 → 아이에게 보여 줄 한 줄 (앱마다 같은 말투)
export function earnMessage(r, appName = 'MKL') {
  if (!r) return '';
  if (r.reason === 'ok') return `💰 ${appName} +${r.got}`;
  if (r.reason === 'cap') return `오늘 ${appName}은 다 모았어요`;
  if (r.reason === 'dup') return `이 활동 ${appName}은 오늘 이미 받았어요`;
  if (r.reason === 'off') return `지금은 ${appName} 적립이 꺼져 있어요`;
  if (r.reason === 'denied') return `${appName} 저장이 안 됐어요. 선생님께 말씀드려요`;
  return '';
}
