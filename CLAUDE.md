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
- `lines.json`·`tools.json` 은 `math`·`lit` 두 과목
- 원본 앱의 생성기를 고치면 엔진 쪽도 같이 고친다(M7에서 앱이 엔진을 불러 쓰게 되면 원본은 지운다).

## 고칠 때
- 파일 전체를 다시 쓰고, 바꾼 파일 목록과 확인 방법을 적는다.
- 푸시 전: `node --check` + `node tools/check-all.mjs` + `node tools/check-bank.mjs` 통과.
- 새 문제 유형: `gen/` 에 함수 추가 → `gen/index.js` 등록 → 단원 JSON의 `types` 에 이름 추가 → check-all 통과.
