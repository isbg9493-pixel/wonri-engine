# wonri-engine 규칙집 (CLAUDE.md)

MKL WORLD(monstudy)·열칸숲(yeolkan-forest)이 함께 불러 쓰는 **수학·문해 엔진**. 화면·저장·보상은 없다.
미리보기: `demo.html` (학년·유형을 골라 문제를 바로 확인).
전체 설계는 `PLAN.md`가 기준이다(저장소 역할 §1, 5칸 계단 §3, 엔진 구조 §7).

## 구조
- 빌드 도구 없음. 순수 ES 모듈 + JSON. GitHub Pages(`main` / root)로 배포.
- 앱은 `https://isbg9493-pixel.github.io/wonri-engine/v1/index.js` 를 import 한다(같은 출처라 CORS 없음).
- `v1/` 안에서는 **추가와 버그 수정만**. 문제 모양·함수 이름을 바꾸는 변경은 `v2/` 새 폴더로. 옛 버전 폴더는 지우지 않는다.

## 꼭 지킬 것
1. 문제 숫자는 **코드가 만든다**. AI가 만든 문제는 `bank/`에 넣고 `reviewed: true`(교사 검수)일 때만 출제.
2. 모든 문제에 생각 도구 태그(`tool`)와 그림(`visual` 또는 `mount`)을 붙인다.
3. 나눗셈은 나누어떨어지게, 분수 답은 기약분수, 보기 중복 금지, 정답 위치 무작위.
4. 깨봉 이름·캐릭터·문제·노래를 쓰지 않는다. 원리만.
5. 학년·단원은 데이터(`grades/`, `units/`)로만. 코드에 학년별 분기를 하드코딩하지 않는다.
6. 화면 문구는 그 학년이 읽을 수 있게. 오답 문구에 부정 표현 금지(힌트 사다리).

## 지금 들어 있는 것 (v1)
- `v1/index.js` 입구: `init()` → `listTypes({grade,line,tool,src})` → `gen(typeId)` / `genSet(ids, n)` → `checkAnswer(q, v)`
- `gen/yk/` 열칸숲 초1~중3 생성기(유형 id `yk.*`), `gen/ms/` 몽몽 카드섬 4세~초6 생성기(`ms.*`)
- `render/` 그림 재료(kit·kit2·10칸 틀·몽몽 visual), `data/yk-units.json` 열칸숲 노선 단원
- `gen/e5x.js`(1학기)·`gen/e5y.js`(2학기) 엔진 전용 초5 유형 28개(`x.*`), `gen/e1x.js` 초1 유형 11개 · `gen/e2x.js` 초2 유형 10개 · `gen/e3x.js` 초3 유형 16개 · `gen/e4x.js` 초4 유형 26개 · `gen/e6x.js` 초6 유형 24개(`x.*`, 1·2학기)
- **1학년 교과 단원(M7-2)**: `grades/e1.json` → `units/e1-*.json` 11단원(1학기 9까지의 수·여러 가지 모양·덧셈과 뺄셈·비교하기·50까지의 수 / 2학기 100까지의 수·덧셈과 뺄셈(1)·모양과 시각·덧셈과 뺄셈(2)·규칙 찾기·덧셈과 뺄셈(3)) + `bank/e1-*.json` 55문항. 원본은 `tools/make-e1.py`
- **2학년 교과 단원(M7-2)**: `grades/e2.json` → `units/e2-*.json` 12단원(1학기 세 자리 수·여러 가지 도형·덧셈과 뺄셈·길이 재기·분류하기·곱셈 / 2학기 네 자리 수·곱셈구구·길이 재기(2)·시각과 시간·표와 그래프·규칙 찾기) + `bank/e2-*.json` 60문항. 원본은 `tools/make-e2.py`
- **3학년 교과 단원(M7-2)**: `grades/e3.json` → `units/e3-*.json` 12단원(1학기 덧셈과 뺄셈·평면도형·나눗셈·곱셈·길이와 시간·분수와 소수 / 2학기 곱셈(2)·나눗셈(2)·원·분수·들이와 무게·그림그래프) + `bank/e3-*.json` 60문항. 원본은 `tools/make-e3.py`
- **4학년 교과 단원(M7-2)**: `grades/e4.json` → `units/e4-*.json` 12단원(1학기 큰 수·각도·곱셈과 나눗셈·평면도형의 이동·막대그래프·규칙 찾기 / 2학기 분수의 덧셈과 뺄셈·삼각형·소수의 덧셈과 뺄셈·사각형·꺾은선그래프·다각형) + `bank/e4-*.json` 60문항. 원본은 `tools/make-e4.py`
- **6학년 교과 단원(M7-2)**: `grades/e6.json` → `units/e6-*.json` 12단원(1학기 분수÷자연수·각기둥과 각뿔·소수÷자연수·비와 비율·여러 가지 그래프·직육면체 부피와 겉넓이 / 2학기 분수÷분수·소수÷소수·공간과 입체·비례식과 비례배분·원주와 원의 넓이·원기둥 원뿔 구) + `bank/e6-*.json` 61문항. 원본은 `tools/make-e6.py`(여기를 고치고 실행). 원주율은 3.14로 통일
- `lines.json`·`tools.json` 은 `math`·`lit` 두 과목
- **문해(M2L)**: `gen/lit/k5.js`(유형 id `l.*` 14개, subject 'lit') + `gen/lit/data.js`(새로 쓴 예문·문단, monstudy korean.js 일부 이전)
  - 단원: `grades/e5-lit.json` → `units/k5-*.json` 6개(낱말·문장·짜임 / 추론·판단·표현) + `bank/k5-*.json` 48문항(지문은 `visual` 의 `.passage`)
  - 원본은 `tools/make-lit-e5.py` — 여기를 고치고 실행해 단원·문제은행 JSON을 만든다
  - `listUnits(grade, {subject:'lit'})` (v1.2), 고난도는 보기형(options)도 있다 → 앱은 options 가 있으면 고르기, 없으면 답 쓰기
  - 문해 위젯 3개: pieceJoin(뜻 조각 뒤집기)·tapWords(꾸미는 말 빼기/단서 찾기)·sortCards(카드 나누기)
- **기초 지도(M7-1, 지금은 쓰지 않음)**: 초1~6이 모두 교과 단원이 되어 `tools/make-grades-yk.mjs` 의 GNAME 이 비어 있다. 다시 필요하면 GNAME 에 학년을 넣고 실행 → 열칸숲 노선 단원(`units/yk-*.json`) + 몽몽 기초 연산(`units/ms-e*.json`)을 만든다(손으로 고치지 말고 스크립트를 고쳐 다시 실행). `termNames`(학기 대신 '원리 노선'·'기초 다지기'), `basic:true`, 적용·고난도는 `{from:'none'}`(앱은 '준비 중' 칸으로 통과). 교과 단원으로 다듬은 학년은 e5처럼 손으로 만든다.
- 열칸숲(yeolkan-forest)은 `gen/yk/` 를 실행 중에 불러 쓴다 → **gen/yk 를 고치면 열칸숲도 바로 바뀐다**(열칸숲 사본도 맞춰 둘 것).
- 단원(5칸 계단): `grades/e5.json` → `units/{id}.json`(디딤 슬라이드·위젯, 드릴 유형, 응용 생성 유형) + `bank/{id}.json`(적용·응용·고난도 문제은행)
  - API: `listUnits(grade)` · `getUnit(id)` · `applySet` · `drillSet` · `useSet` · `deepSet` (모두 `(id, {seed, all})`) · `getBank(id, step, {all, seed})` · `mountWidget(name, el, params, {onDone, speak})`
  - 문제은행은 `reviewed: true` 만 학생에게 나간다. 교사 미리보기는 `{all: true}`
- `widgets/` 디딤 조작 위젯 22개(문해 3 포함, pairHunt·rectBuild·ruleMachine·fracZoom·samePieces·cutPaste·roundGate·areaOverlap·foldTurn·cubeStack·levelBars + 1학년 tenMake(10칸 틀 10 만들기) + 3학년 compass(컴퍼스 원·지름) + 4학년 angleDial(각도 돌리기)·turnFlip(밀고 뒤집고 돌리기) + 6학년 fitCount(몇 번 들어가나)·circleSlice(원 잘라 붙이기)·percentGrid(100칸)·shareBeads(비례배분 구슬)) + `widgets.css`
- **날마다 다른 문제** (`template.js`)
  - 문제은행 문항은 모두 템플릿: `vars`(숫자 범위·고르기) · `where`(조건) · `calc`(계산) · 글자 안 `{식}`. 정답·보기·해설도 식으로 계산된다.
  - 빈칸 바로 뒤 조사(을/를·이/가·은/는·와/과·으로/로·이야/야)는 받침에 맞게 자동으로 고쳐진다(숫자·분수는 읽는 소리 기준).
  - 오늘의 씨앗: `daySeed(unitId, {sid, round, date})` → `drillSet/useSet/applySet/deepSet(id, {seed})`. 같은 날·학생·회차면 같은 문제, 날이 바뀌면 새 문제. '다시 하기'는 round + 1.
  - 문제은행 원본은 `tools/make-bank-e5-1.py`·`make-bank-e5-2.py` — 여기를 고치고 실행해 JSON을 만든다(JSON 직접 수정도 가능).
- **MKL 은행 연결 도구** `v1/bank-client.js`: classcheck(허브)를 두 번째 Firebase 앱으로 열어 학생 로그인(bind)·적립(earn)·되돌리기(revoke). classcheck `js/bank.js` 와 규약이 같아야 한다(한쪽을 고치면 다른 쪽도). 우리 반 학년(v1.5): `classGrade()` = 체크보드 meta/grade(1~6, 없으면 0) — 앱이 '이보다 낮은 학년은 보상 없음' 기준으로 쓴다. 체크보드 로그인 증명(v1.6): `idToken()`·`dbURL` — 마음 쑥쑥 GAS가 `checks/_probe/{sid}.json?auth=토큰`이 읽히는지로 '체크보드 비밀번호로 로그인한 그 학생'인지 확인한다. 💭 감정 출석(v1.7): `postMood(day, {c, e, i, r})` → 체크보드 `mood/{날짜}/{sid}`(교사만 읽음) — 마음 쑥쑥 글쓰기가 쓴다. ⚔️ 대결 신청(v1.8, 2026-12-18): `callSend(to, {n, code, w, l, d, p, g, rg})`(rg = 문제 범위 글 ≤40) · `callCancel(to)` · `callAnswer('ok'|'no'|'busy'|null)` · `onCall(cb)` · `watchCall(to, cb)` → 체크보드 `duelcall/{받는 sid}`(골든벨 1대1 대결 신청을 체크보드 학생 화면에 띄움, classcheck `js/s-duel.js`). 듣기만 하려면 `start()` 없이 `hub.sid = resume() 값` 으로 된다. 📒 앱 기록(v1.9, 2026-12-20): `postLog(app, key, {짧은 이름: 숫자·참거짓·글})` · `myLogs(app)` · `appLogs(app)`(교사, 반 전체) → 체크보드 `applog/{app}/{sid}/{key}` — 달려라! 원리 원정대(mathrun)가 단원 기록을 남기고 몽몽섬 교사 현황판이 읽는다. 교사용(v1.3): `isTeacher/teacherLogin(pw)/teacherEarn(sid, app, amt, why, ref)` — 골든벨 진행 화면이 반 전체에게 줄 때(교사도 하루 상한·같은 ref 한 번 규칙을 지킨다). 시험: `node tools/check-bank-client.mjs`(가짜 Firebase `tools/fakefb/`)
- 반별 승인: `getBank/applySet/useSet/deepSet` 의 `ok:{문항id:true}` — 앱(교사 화면)에서 승인한 문항도 reviewed 처럼 나간다(v1.1)
- 문제 모양 CSS: `v1/render/q.css` (문제 상자에 class="wq")
- 분수 표시(v1.4): `prettyFrac(el)`·`watchFrac(el)` — 글자 속 '3/4'·'2 3/5'를 세로 분수로(`render/frac.js`). 생성기 text 에는 분수를 글자 그대로 둔다(check-all 이 식을 읽음), 앱이 화면에서 바꾼다
- 미리보기: `demo.html`(유형별 문제) · `unit.html`(단원 5칸 계단 — 원정 화면 시제품, 검수용)
- 원본 앱의 생성기를 고치면 엔진 쪽도 같이 고친다(M7에서 앱이 엔진을 불러 쓰게 되면 원본은 지운다).

## 고칠 때
- 파일 전체를 다시 쓰고, 바꾼 파일 목록과 확인 방법을 적는다.
- 푸시 전: `node --check` + `node tools/check-all.mjs` + `node tools/check-bank.mjs` + `node tools/check-bank-client.mjs` 통과.
- 새 문제 유형: `gen/` 에 함수 추가 → `gen/index.js` 등록 → 단원 JSON의 `types` 에 이름 추가 → check-all 통과.

## 디자인 기준 (2026-12-20 Apple 디자인 검토)
- 흰 글씨 버튼·배지는 배경 대비 4.5:1 이상. 밝은 초록·민트·주황·분홍 바탕에는 진한 글씨를 쓰거나 바탕을 어둡게 한다.
- 학생 화면에서 확대 막기(user-scalable=no, maximum-scale=1) 금지. 꼭 막아야 하면 이유를 이 파일에 적는다.
- 본문 글씨 16px 이상, 보조 글씨도 12px 이상(가능하면 13px).
- 교실 TV 화면 글씨는 clamp()로 화면 크기에 맞춰 키운다.
