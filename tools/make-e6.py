# 6학년 수학 원정 12단원(교과 단원 지도) 만들기: grades/e6.json + units/e6-*.json + bank/e6-*.json
# 실행: python3 tools/make-e6.py && node tools/check-bank.mjs   (여기를 고치고 다시 실행한다)
# 단원 순서는 2022 개정 5~6학년군 성취기준을 6학년 1·2학기로 나눈 흔한 배치. 검정 교과서마다 순서가 조금 다를 수 있다(교사 화면에서 맞춰 쓰기).
# 문제은행은 모두 템플릿(숫자·장면이 날마다 바뀜), reviewed=false(교사 검수 전).
import json, os
V = os.path.join(os.path.dirname(__file__), '..', 'v1')
R = lambda a, b: {"r": [a, b]}
P = lambda *x: {"pick": list(x)}
NAMES = P('민준', '서연', '지호', '하은', '도윤', '수아', '시우', '지안')

def item(uid, step, n, tool, text, answer, **kw):
    q = {"id": f"{uid}-{step}-{n:02d}", "step": step, "tool": tool, "text": text, "answer": answer, "reviewed": False}
    q.update(kw)
    if 'vars' not in q: q['vars'] = {"n": NAMES}
    return q

UNITS, BANK, TERMS = [], {}, {'1': [], '2': []}
def unit(uid, term, title, area, line, tool, slides, drill, use_gen, items):
    u = {"id": uid, "subject": "math", "grade": "e6", "term": term, "title": title, "area": area, "standards": [], "line": line, "tool": tool,
         "didim": {"slides": slides}, "apply": {"from": "bank", "n": 2}, "drill": {"types": drill, "n": 10, "pass": 8},
         "use": {"from": "bank", "gen": use_gen, "n": 5, "pass": 4}, "deep": {"from": "bank", "n": 1}}
    UNITS.append(u); BANK[uid] = items; TERMS[str(term)].append(uid)

# =============================== 1학기 ===============================
u = 'e6-fracdiv'
unit(u, 1, '분수의 나눗셈 (1)', '수와 연산', 'relation', 'split', [
  {"title": "나눗셈의 몫은 분수로", "text": "피자 3판을 4명이 나누면? 한 판씩 4조각으로 잘라 한 사람이 판마다 1조각 → <strong>3 ÷ 4 = 3/4</strong>. 나누어떨어지지 않아도 분수로 정확히 나타낼 수 있어."},
  {"title": "조각을 다시 나누기", "text": "4/5 ÷ 2 는 칠한 4조각을 2묶음으로 → 2/5. 그런데 3/5 ÷ 2 는? 3조각은 2로 안 나눠져. 그럴 땐 조각마다 <strong>2개로 잘게 쪼개면</strong> 6/10 → 3/10!"},
  {"title": "잘게 쪼개 보기", "text": "막대를 쪼개거나 합쳐 봐. 칠한 크기는 그대로인데 조각 수만 바뀌지?", "widget": "fracZoom", "params": {"n": 3, "d": 5, "maxD": 30}},
  {"title": "÷ 자연수 = × 1/자연수", "text": "2로 나누는 건 2/1 쪽으로 똑같이 나누는 것, 곧 <strong>절반(× 1/2)</strong>을 구하는 것과 같아."},
], ['x.fracDivNat', 'x.fracDivWhole'], ['x.fracDivWhole'], [
  item(u, 'apply', 1, 'split', '{a}/{b} ÷ {k} = ?', '{frac(a,b*k)}', vars={"b": R(3, 9), "a": R(1, 8), "k": R(2, 5)}, where="a<b && a%k!==0 && gcd(a,b)===1",
       options=["{frac(a*k,b)}", "{frac(a,b+k)}", "{frac(a,k)}"],
       mech={"title": "공식대로", "steps": ["÷ {k} 를 × 1/{k} 로 바꾼다", "{a}/{b} × 1/{k} = {a}/{b*k}"]},
       meaning={"title": "조각을 잘게 쪼개기", "steps": ["{a}조각은 {k}묶음으로 안 나눠져", "조각마다 {k}개로 쪼개면 {a*k}/{b*k}", "{a*k}조각 ÷ {k} = {a}조각 → {frac(a,b*k)}"]}),
  item(u, 'apply', 2, 'split', '끈 {a}m를 {k}명이 똑같이 나누면 한 명은 몇 m?', '{frac(a,k)}', vars={"a": R(2, 9), "k": R(3, 9)}, where="a<k && gcd(a,k)===1",
       options=["{frac(k,a)}", "{frac(1,k)}", "{frac(a,k+1)}"],
       mech={"title": "나눗셈 몫 구하기", "steps": ["{a} ÷ {k} 를 세로셈으로", "몫이 0이라 당황한다"]},
       meaning={"title": "1m씩 나눠 보기", "steps": ["1m를 {k}명이 나누면 한 명 1/{k}m", "끈이 {a}m니까 1/{k}이 {a}개", "→ {a}/{k}m"]}),
  item(u, 'use', 1, 'split', '{n}는 주스 {a}/{b}L를 컵 {k}개에 똑같이 나눠 담았어. 컵 하나에 몇 L?', '{frac(a,b*k)}', vars={"n": NAMES, "b": R(3, 8), "a": R(1, 7), "k": R(2, 4)}, where="a<b && gcd(a,b)===1",
       options=["{frac(a*k,b)}", "{frac(a,b)}", "{frac(a,b+k)}"], hint='{a}/{b}L를 {k}묶음으로 — 조각이 모자라면 잘게 쪼개!', explain='{a}/{b} ÷ {k} = {a}/{b} × 1/{k} = {frac(a,b*k)}L'),
  item(u, 'use', 2, 'split', '넓이가 {a}/{b}㎡인 꽃밭을 {k}칸으로 똑같이 나눴어. 한 칸의 넓이는?', '{frac(a,b*k)}㎡', vars={"b": R(2, 7), "a": R(1, 6), "k": R(2, 6)}, where="a<b && gcd(a,b)===1",
       options=["{frac(a*k,b)}㎡", "{frac(a,k)}㎡", "{frac(1,b*k)}㎡"], hint='한 칸 = 전체 ÷ {k}', explain='{a}/{b} ÷ {k} = {frac(a,b*k)}㎡'),
  item(u, 'deep', 1, 'split', '어떤 분수를 {k}로 나누어야 할 것을 잘못하여 {k}를 곱했더니 {frac(a*k,b)}가 되었어. 바르게 계산한 값은?', '{frac(a,b*k)}',
       vars={"b": R(3, 9), "a": R(1, 8), "k": R(2, 4)}, where="a<b && gcd(a,b)===1 && gcd(a*k,b)===1",
       options=["{frac(a,b)}", "{frac(a*k*k,b)}", "{frac(a*k,b*k)}"],
       hints=['왜 어렵지? 어떤 분수가 뭔지 모르는데 계산을 해야 해.', '뭐가 쉽지? × {k} 를 거꾸로 하면 어떤 분수가 나와.', '쉬운 걸로 바꾸자: {frac(a*k,b)} ÷ {k} = 어떤 분수, 그다음 그걸 다시 ÷ {k}.'],
       explain='어떤 분수 = {frac(a*k,b)} ÷ {k} = {frac(a,b)}, 바른 값 = {frac(a,b)} ÷ {k} = {frac(a,b*k)}', write='거꾸로 가서 어떤 분수를 찾은 방법을 한 줄로 써 봐.'),
  item(u, 'deep', 2, 'split', '{a}/{b} ÷ □ = {frac(a,b*k)} 일 때 □ 안의 자연수는?', '{k}', vars={"b": R(3, 9), "a": R(1, 8), "k": R(2, 6)}, where="a<b && gcd(a,b)===1 && gcd(a,b*k)===1",
       options=["{k+1}", "{b*k}", "{a*k}"],
       hints=['왜 어렵지? 나누는 수가 비어 있어.', '뭐가 쉽지? 분자는 그대로고 분모만 바뀌었어.', '쉬운 걸로 바꾸자: 분모 {b}가 {b*k}로 몇 배 됐는지 봐.'],
       explain='{b} → {b*k} 는 {k}배 → ÷ {k}', write='분모가 몇 배 됐는지로 □를 찾은 까닭을 한 줄로 써 봐.'),
])

u = 'e6-prism'
unit(u, 1, '각기둥과 각뿔', '도형', 'shape', 'diff', [
  {"title": "기둥과 뿔", "text": "위아래 밑면이 2개이고 옆면이 직사각형이면 <strong>기둥</strong>, 밑면이 1개이고 옆면이 삼각형이 모여 꼭대기에서 만나면 <strong>뿔</strong>."},
  {"title": "이름은 밑면에서", "text": "밑면이 오각형이면 오각기둥·오각뿔. <strong>밑면의 변의 수 n</strong> 하나만 알면 나머지가 다 풀려."},
  {"title": "규칙 기계: n각기둥의 모서리", "text": "□에 밑면의 변의 수를 넣으면 ○에 모서리 수가 나와. 규칙을 찾아봐!", "widget": "ruleMachine", "params": {"k": 3, "m": 0}},
  {"title": "외우지 말고 세는 법", "text": "각기둥 모서리 = 위 n + 아래 n + 옆 n = <strong>3n</strong>, 꼭짓점 = 위 n + 아래 n = 2n, 면 = 옆 n + 밑면 2. 각뿔은 위가 꼭짓점 하나로 모였다고 생각해."},
], ['x.prismCount', 'x.prismName'], ['x.prismCount', 'x.prismName'], [
  item(u, 'apply', 1, 'diff', '{name}기둥의 모서리는 몇 개?', '{3*k}', vars={"k": R(5, 10)}, calc={"name": "['','','','삼각','사각','오각','육각','칠각','팔각','구각','십각'][k]"},
       options=["{2*k}", "{k+2}", "{3*k+2}"],
       mech={"title": "그림 그려 하나씩 세기", "steps": ["{name}기둥을 그린다", "모서리를 하나씩 센다 (빠뜨리기 쉬움)"]},
       meaning={"title": "규칙으로 세기", "steps": ["위 밑면 {k}개 + 아래 밑면 {k}개 + 옆 {k}개", "{k} × 3 = {3*k}"]}),
  item(u, 'apply', 2, 'diff', '면이 {k+1}개인 각뿔의 꼭짓점은 몇 개?', '{k+1}', vars={"k": R(4, 9)}, options=["{k}", "{2*k}", "{k+2}"],
       mech={"title": "이름부터 찾아 그리기", "steps": ["면 {k+1}개 각뿔을 그려 보려 한다", "어떤 각뿔인지 헷갈린다"]},
       meaning={"title": "면 = 꼭짓점 (각뿔)", "steps": ["각뿔 면 = 밑면 1 + 옆면 n = n + 1", "각뿔 꼭짓점 = 밑면 n + 꼭대기 1 = n + 1", "둘이 같아! → {k+1}"]}),
  item(u, 'use', 1, 'diff', '{n}가 빨대로 {name}기둥 뼈대를 만들려고 해. 빨대 한 개가 모서리 하나라면 빨대는 몇 개 필요할까?', '{3*k}',
       vars={"n": NAMES, "k": R(3, 8)}, calc={"name": "['','','','삼각','사각','오각','육각','칠각','팔각'][k]"}, options=["{2*k}", "{k+2}", "{4*k}"],
       hint='빨대 = 모서리. n각기둥 모서리는?', explain='{k} × 3 = {3*k}개'),
  item(u, 'use', 2, 'sameShape', '꼭짓점이 {2*k}개, 면이 {k+2}개인 입체도형의 이름은?', '{name}기둥', vars={"k": R(3, 8)}, calc={"name": "['','','','삼각','사각','오각','육각','칠각','팔각'][k]", "o1": "['','','','사각','오각','육각','칠각','팔각','구각'][k]"},
       options=["{name}뿔", "{o1}기둥", "{o1}뿔"], hint='꼭짓점 2n이면 기둥! n = {2*k} ÷ 2', explain='꼭짓점 2n = {2*k} → n = {k} → {name}기둥'),
  item(u, 'deep', 1, 'diff', '어떤 각기둥의 꼭짓점과 모서리 수의 합이 {5*k}개야. 이 각기둥의 면은 몇 개?', '{k+2}', vars={"k": R(4, 9)}, options=["{k}", "{k+1}", "{5*k}"],
       hints=['왜 어렵지? 꼭짓점과 모서리를 섞어서 알려 줘서 n이 바로 안 보여.', '뭐가 쉽지? 각기둥 꼭짓점 2n, 모서리 3n — 둘 다 n으로 나타낼 수 있어.', '쉬운 걸로 바꾸자: 2n + 3n = 5n = {5*k} → n = {k}.'],
       explain='5n = {5*k}, n = {k}, 면 = n + 2 = {k+2}', write='n으로 나타내서 푼 까닭을 한 줄로 써 봐.'),
  item(u, 'deep', 2, 'diff', '각뿔의 모서리가 {2*k}개일 때, 같은 밑면을 가진 각기둥의 모서리는 몇 개?', '{3*k}', vars={"k": R(4, 10)}, options=["{2*k}", "{2*k+2}", "{4*k}"],
       hints=['왜 어렵지? 각뿔과 각기둥 두 가지를 오가야 해.', '뭐가 쉽지? 둘 다 밑면의 변 수 n으로 정해져.', '쉬운 걸로 바꾸자: 각뿔 모서리 2n = {2*k}에서 n을 먼저 찾아.'],
       explain='2n = {2*k}, n = {k}, 각기둥 모서리 3n = {3*k}', write='n을 다리로 삼아 두 도형을 이은 방법을 한 줄로 써 봐.'),
])

u = 'e6-decdiv'
unit(u, 1, '소수의 나눗셈 (1)', '수와 연산', 'sense', 'base', [
  {"title": "소수는 0.1이 몇 개", "text": "4.8 은 0.1이 48개. 4.8 ÷ 4 는 <strong>48개 ÷ 4 = 12개</strong> → 0.1이 12개 = 1.2. 소수를 자연수 개수로 바꾸면 쉬워져."},
  {"title": "몫이 1보다 작을 때", "text": "1.47 ÷ 3 은 0.01이 147개 → 49개 → 0.49. 몫의 소수점은 나누어지는 수의 소수점 <strong>바로 위</strong>!"},
  {"title": "0을 내려 계속", "text": "1.2 ÷ 5 처럼 나누어떨어지지 않으면 1.20 으로 보고 0.01이 120개 → 24개 → 0.24. 소수 끝에 0을 붙여도 크기는 그대로야."},
], ['x.decDivNat', 'x.decDivNatZero'], ['x.decDivNat', 'x.decDivNatZero'], [
  item(u, 'apply', 1, 'base', '{A} ÷ {k} = ?', '{dec(q/100)}', vars={"k": R(3, 9), "q": R(11, 99)}, where="q%10!==0", calc={"A": "dec(q*k/100)"},
       options=["{dec(q/10)}", "{dec(q/1000)}", "{q}"],
       mech={"title": "소수점 떼고 계산 후 다시 찍기", "steps": ["{q*k} ÷ {k} = {q}", "소수점을 어디 찍을지 헷갈린다"]},
       meaning={"title": "0.01이 몇 개", "steps": ["{A} = 0.01이 {q*k}개", "{q*k}개 ÷ {k} = {q}개", "0.01이 {q}개 = {dec(q/100)}"]}),
  item(u, 'apply', 2, 'base', '{A} ÷ {k} = ?', '{dec(q/100)}', vars={"k": P(2, 4, 5, 8), "q": R(11, 99)}, where="q%10!==0 && (q*k)%10===0", calc={"A": "dec(q*k/100)"},
       options=["{dec(q/10)}", "{dec(q*k/1000)}", "{dec((q+1)/100)}"],
       mech={"title": "세로셈 하다 멈추기", "steps": ["나누어떨어지지 않아서 나머지를 남긴다", "몫이 틀린다"]},
       meaning={"title": "0을 붙여 계속", "steps": ["{A} = {A}0 (0을 붙여도 그대로)", "0.01이 {q*k}개 ÷ {k} = {q}개", "→ {dec(q/100)}"]}),
  item(u, 'use', 1, 'base', '리본 {A}m를 {k}명이 똑같이 나누면 한 명은 몇 m?', '{dec(q/10)}', vars={"k": R(3, 8), "q": R(11, 49)}, where="q%10!==0", calc={"A": "dec(q*k/10)"},
       options=["{dec(q/100)}", "{q}", "{dec((q+k)/10)}"], hint='0.1이 몇 개인지로 바꿔 봐.', explain='{A} ÷ {k} = {dec(q/10)}m'),
  item(u, 'use', 2, 'base', '{n}는 무게가 똑같은 상자 {k}개를 저울에 올렸더니 {A}kg이었어. 상자 하나는 몇 kg?', '{dec(q/10)}', vars={"n": NAMES, "k": P(2, 4, 5), "q": R(11, 35)}, where="q%10!==0", calc={"A": "dec(q*k/10)"},
       options=["{dec(q/100)}", "{dec(q*k/10)}", "{dec((q+1)/10)}"], hint='전체 무게 ÷ 상자 수', explain='{A} ÷ {k} = {dec(q/10)}kg'),
  item(u, 'deep', 1, 'base', '어떤 수를 {k}로 나누었더니 몫이 {Q}가 되었어. 어떤 수를 {k*2}로 나누면 몫은?', '{dec(q/200)}', vars={"k": R(2, 6), "q": R(12, 98, )}, where="q%2===0 && q%10!==0", calc={"Q": "dec(q/100)"},
       options=["{dec(q*2/100)}", "{Q}", "{dec(q/1000)}"],
       hints=['왜 어렵지? 어떤 수를 몰라.', '뭐가 쉽지? 나누는 수가 2배가 되면 몫은 어떻게 될까?', '쉬운 걸로 바꾸자: 같은 수를 2배 많은 사람이 나누면 한 사람 몫은 반!'],
       explain='나누는 수 2배 → 몫 반: {Q} ÷ 2 = {dec(q/200)}', write='어떤 수를 구하지 않고 푼 방법을 한 줄로 써 봐.'),
])

u = 'e6-ratio'
unit(u, 1, '비와 비율', '변화와 관계', 'relation', 'times', [
  {"title": "비 = 기준과 견주기", "text": "3 : 5 는 '5를 기준으로 3을 견준 것'. 뒤의 수가 <strong>기준량</strong>, 앞의 수가 <strong>비교하는 양</strong>."},
  {"title": "비율 = 기준을 1로", "text": "비율 = 비교하는 양 ÷ 기준량. 기준을 1로 보면 3 : 5 는 0.6 (= 3/5)."},
  {"title": "100칸 칠하기", "text": "기준을 1 대신 100으로 보면 백분율(%). 100칸 중 25칸을 칠해 봐.", "widget": "percentGrid", "params": {"target": 25}},
  {"title": "여러 모습, 같은 크기", "text": "25/100 = 0.25 = 25%. 분수·소수·백분율은 같은 크기를 <strong>다른 기준으로</strong> 말한 거야."},
], ['x.ratioValue', 'x.percentOf', 'yk.ratioScale', 'yk.speedCalc'], ['x.percentOf', 'yk.speedCalc'], [
  item(u, 'apply', 1, 'times', '{n}네 반 {N}명 중 {a}명이 안경을 썼어. 반 전체에 대한 안경 쓴 학생의 비율은 몇 %?', '{a*100/N}%', vars={"n": NAMES, "N": P(20, 25), "a": R(2, 15)}, where="(a*100)%N===0",
       options=["{a}%", "{N-a}%", "{(N-a)*100/N}%"],
       mech={"title": "공식에 넣기", "steps": ["비율 = 비교하는 양 ÷ 기준량", "{a} ÷ {N} = {dec(a/N)}", "× 100 → {a*100/N}%"]},
       meaning={"title": "기준을 100으로 키우기", "steps": ["{N}명을 100명으로 생각하면 {100/N}배", "안경 쓴 학생도 {100/N}배 → {a*100/N}명", "100명 중 {a*100/N}명 = {a*100/N}%"]}),
  item(u, 'apply', 2, 'times', '{t} {N}개 중 {p}%가 {c}이야. {c} {t}는 몇 개?', '{N*p/100}', vars={"t": P("사과", "귤", "풍선"), "c": P("빨간색", "노란색"), "N": P(40, 60, 80, 200), "p": P(10, 20, 25, 30, 40, 75)}, where="(N*p)%100===0",
       options=["{p}", "{N-N*p/100}", "{N*p/10}"],
       mech={"title": "% 기호에 겁먹기", "steps": ["{N} × {p} = {N*p} 하고 멈춘다", "100으로 나누는 걸 잊는다"]},
       meaning={"title": "100칸 띠로 보기", "steps": ["{N}개를 100칸으로 나누면 한 칸 {dec(N/100)}개", "{p}칸 → {dec(N/100)} × {p} = {N*p/100}개"]}),
  item(u, 'use', 1, 'times', '{n}는 소금 {s}g을 물에 녹여 소금물 {w}g을 만들었어. 소금물에 대한 소금의 비율은 몇 %?', '{s*100/w}%', vars={"n": NAMES, "s": P(10, 20, 25, 30, 40), "w": P(100, 200, 250, 400, 500)}, where="(s*100)%w===0 && s<w",
       options=["{s}%", "{w/s}%", "{s*10/w}%"], hint='기준량은 소금물 전체!', explain='{s} ÷ {w} × 100 = {s*100/w}%'),
  item(u, 'use', 2, 'times', '{a}분 동안 {d}km를 달리는 버스가 있어. 같은 빠르기로 {a*k}분 동안 가면 몇 km를 갈까?', '{d*k}', vars={"a": R(2, 5), "d": R(2, 9), "k": R(2, 6)}, options=["{d+k}", "{a*k}", "{d*k+d}"],
       hint='시간이 몇 배가 되면 거리도 같은 배!', explain='{a}분 → {a*k}분은 {k}배 → {d} × {k} = {d*k}km'),
  item(u, 'deep', 1, 'times', '{n}네 반에서 A안 찬성은 {a}명, B안 찬성은 {b}명이야. 반 전체 {N}명 중 아무 안도 찬성하지 않은 학생은 전체의 몇 %?', '{(N-a-b)*100/N}%', vars={"n": NAMES, "N": P(20, 25), "a": R(4, 10), "b": R(4, 10)}, where="a+b<N && ((N-a-b)*100)%N===0",
       options=["{(a+b)*100/N}%", "{N-a-b}%", "{a*100/N}%"],
       hints=['왜 어렵지? 찬성하지 않은 학생 수가 글에 직접 나오지 않아.', '뭐가 쉽지? 전체에서 찬성한 학생을 빼면 돼.', '쉬운 걸로 바꾸자: 먼저 사람 수를 구하고, 기준 {N}을 100으로 바꿔.'],
       explain='{N} − {a} − {b} = {N-a-b}명 → {N-a-b} ÷ {N} × 100 = {(N-a-b)*100/N}%', write='기준량이 무엇인지 찾은 방법을 한 줄로 써 봐.'),
])

u = 'e6-graph'
unit(u, 1, '여러 가지 그래프', '자료와 가능성', 'logic', 'picture', [
  {"title": "전체가 하나의 띠", "text": "띠그래프는 전체를 긴 띠 하나(100%)로 보고 항목마다 칸을 나눠. 원그래프는 그 띠를 둥글게 말아 놓은 거야."},
  {"title": "100칸으로 보는 연습", "text": "전체를 100칸으로 생각하면 칸 수가 곧 %. 40칸 칠해 봐.", "widget": "percentGrid", "params": {"target": 40}},
  {"title": "모두 더하면 100%", "text": "모든 항목의 백분율을 더하면 언제나 100%. 하나가 비어 있으면 <strong>100에서 나머지를 빼면</strong> 돼."},
], ['x.bandGraph', 'x.circleGraphPct'], ['x.bandGraph', 'x.circleGraphPct'], [
  item(u, 'apply', 1, 'picture', '전체 {N}명 중 {p}%가 {t}을 좋아한다고 원그래프에 나와 있어. {t}을 좋아하는 학생은 몇 명?', '{N*p/100}',
       vars={"t": P("축구", "독서", "그림", "음악"), "N": P(20, 40, 50, 60, 200), "p": P(10, 15, 20, 25, 30, 35, 40)}, where="(N*p)%100===0",
       options=["{p}", "{N*p/10}", "{N-N*p/100}"],
       mech={"title": "그래프 칸 세기", "steps": ["그래프 눈금을 하나씩 센다", "눈금이 % 인지 사람 수인지 헷갈린다"]},
       meaning={"title": "전체 = 100%", "steps": ["{N}명 = 100%", "{p}% = {N} × {p}/100", "→ {N*p/100}명"]}),
  item(u, 'apply', 2, 'picture', '띠그래프에서 가 {a}%, 나 {b}%, 다 {c}%이고 나머지가 라야. 라는 몇 %?', '{100-a-b-c}%', vars={"a": P(20, 25, 30, 35), "b": P(15, 20, 25), "c": P(10, 15, 20)}, where="a+b+c<95",
       options=["{a+b+c}%", "{100-a-b}%", "{100-a-b-c+5}%"],
       mech={"title": "자로 재기", "steps": ["띠의 길이를 자로 재 본다", "그림이 정확하지 않으면 틀린다"]},
       meaning={"title": "100에서 빼기", "steps": ["모두 더하면 100%", "100 − {a} − {b} − {c} = {100-a-b-c}"]}),
  item(u, 'use', 1, 'picture', '{n}네 학교 학생 {N}명 중 {p}%가 걸어서 등교해. 걸어서 오지 않는 학생은 몇 명?', '{N-N*p/100}', vars={"n": NAMES, "N": P(200, 300, 400, 500), "p": P(30, 40, 45, 60, 65, 70)}, where="(N*p)%100===0",
       options=["{N*p/100}", "{100-p}", "{N-p}"], hint='걸어서 오지 않는 학생은 몇 %?', explain='100 − {p} = {100-p}% → {N} × {100-p}/100 = {N-N*p/100}명'),
  item(u, 'use', 2, 'picture', '원그래프에서 어떤 항목이 원 전체의 1/{k}만큼 차지해. 몇 %일까?', '{100/k}%', vars={"k": P(2, 4, 5, 10, 20)}, options=["{k}%", "{100/k+5}%", "{k*10}%"],
       hint='원 전체 = 100%', explain='100 ÷ {k} = {100/k}%'),
  item(u, 'deep', 1, 'picture', '{N}명의 좋아하는 계절 띠그래프에서 여름이 {a}%, 겨울이 {b}%야. 여름을 좋아하는 학생은 겨울을 좋아하는 학생보다 몇 명 더 많을까?', '{N*(a-b)/100}',
       vars={"N": P(40, 60, 80, 200), "a": P(30, 35, 40, 45), "b": P(10, 15, 20, 25)}, where="(N*a)%100===0 && (N*b)%100===0",
       options=["{a-b}", "{N*a/100}", "{N*(a+b)/100}"],
       hints=['왜 어렵지? %끼리 빼야 할지, 사람 수로 바꿔야 할지 헷갈려.', '뭐가 쉽지? % 차이를 먼저 구하면 한 번만 계산해도 돼.', '쉬운 걸로 바꾸자: {a} − {b} = {a-b}% → {N}명의 {a-b}%.'],
       explain='({a} − {b})% = {a-b}% → {N} × {a-b}/100 = {N*(a-b)/100}명', write='% 차이를 먼저 구한 까닭을 한 줄로 써 봐.'),
])

u = 'e6-volume'
unit(u, 1, '직육면체의 부피와 겉넓이', '도형과 측정', 'area', 'rect', [
  {"title": "부피 = 쌓기나무 몇 개", "text": "한 모서리 1cm인 쌓기나무(1㎤)가 몇 개 들어가는지가 부피야. 바닥을 깔고 층을 올려 봐.", "widget": "cubeStack", "params": {"a": 4, "b": 3, "max": 5}},
  {"title": "바닥 × 층", "text": "바닥에 가로 × 세로 개가 깔리고, 그게 높이만큼 쌓이니까 <strong>부피 = 가로 × 세로 × 높이</strong>."},
  {"title": "1㎥ 안에는?", "text": "1m = 100cm. 1㎥ 상자에 1㎤ 쌓기나무가 100 × 100 × 100 = <strong>1000000개</strong> 들어가."},
  {"title": "겉넓이 = 펼쳐서 더하기", "text": "직육면체를 펼치면 같은 면이 두 개씩 세 쌍. 겉넓이 = (세 면의 넓이 합) × 2."},
], ['x.cuboidVolume', 'x.cuboidSurface'], ['x.cuboidVolume', 'x.cuboidSurface'], [
  item(u, 'apply', 1, 'rect', '가로 {a}cm, 세로 {b}cm, 높이 {c}cm인 상자의 부피는 몇 ㎤?', '{a*b*c}', vars={"a": R(3, 9), "b": R(2, 8), "c": R(2, 7)},
       options=["{a*b}", "{2*(a*b+b*c+a*c)}", "{(a+b+c)*4}"],
       mech={"title": "공식 외워 넣기", "steps": ["부피 = 가로 × 세로 × 높이", "{a} × {b} × {c} = {a*b*c}"]},
       meaning={"title": "바닥 깔고 층 쌓기", "steps": ["바닥에 1㎤가 {a} × {b} = {a*b}개", "{c}층 쌓으면 {a*b} × {c}", "→ {a*b*c}개 = {a*b*c}㎤"]}),
  item(u, 'apply', 2, 'rect', '한 모서리가 {a}cm인 정육면체의 겉넓이는 몇 ㎠?', '{6*a*a}', vars={"a": R(2, 9)}, options=["{a*a*a}", "{4*a*a}", "{a*a}"],
       mech={"title": "면을 하나씩 계산", "steps": ["윗면, 아랫면, 앞면 … 하나씩 더한다", "면을 빠뜨리기 쉽다"]},
       meaning={"title": "같은 면 6개", "steps": ["정육면체는 모든 면이 {a} × {a} = {a*a}", "면이 6개 → {a*a} × 6 = {6*a*a}"]}),
  item(u, 'use', 1, 'rect', '{n}는 가로 {a}cm, 세로 {b}cm인 그릇에 물을 {c}cm 높이까지 부었어. 물의 부피는 몇 ㎤?', '{a*b*c}', vars={"n": NAMES, "a": R(10, 20), "b": R(5, 15), "c": R(3, 9)},
       options=["{a*b}", "{a*b*c*10}", "{(a+b)*c}"], hint='물이 차지한 직육면체를 생각해.', explain='{a} × {b} × {c} = {a*b*c}㎤'),
  item(u, 'use', 2, 'rect', '부피가 {a*b*c}㎤인 직육면체의 가로가 {a}cm, 세로가 {b}cm야. 높이는 몇 cm?', '{c}', vars={"a": R(3, 9), "b": R(2, 8), "c": R(2, 9)},
       options=["{a*b}", "{c+1}", "{a+b}"], hint='바닥에 몇 개씩 깔리는지 먼저!', explain='바닥 {a*b}개, {a*b*c} ÷ {a*b} = {c}층'),
  item(u, 'deep', 1, 'rect', '한 모서리가 {a}cm인 정육면체 모양 쌓기나무로 가로 {p}개, 세로 {q}개, 높이 {r}개를 쌓았어. 쌓은 전체의 부피는 몇 ㎤?', '{a*a*a*p*q*r}',
       vars={"a": P(2, 3), "p": R(2, 4), "q": R(2, 3), "r": R(2, 3)}, options=["{p*q*r}", "{a*p*q*r}", "{a*a*p*q*r}"],
       hints=['왜 어렵지? 쌓기나무가 1cm가 아니라서 개수가 곧 부피가 아니야.', '뭐가 쉽지? 쌓기나무 하나의 부피를 알면 개수만큼 곱하면 돼.', '쉬운 걸로 바꾸자: 하나 {a*a*a}㎤ × {p*q*r}개.'],
       explain='{a} × {a} × {a} = {a*a*a}㎤, {p*q*r}개 → {a*a*a*p*q*r}㎤ (또는 {a*p} × {a*q} × {a*r})', write='두 가지 방법 중 하나를 골라 한 줄로 써 봐.'),
])

# =============================== 2학기 ===============================
u = 'e6-fracdiv2'
unit(u, 2, '분수의 나눗셈 (2)', '수와 연산', 'relation', 'sameShape', [
  {"title": "몇 번 들어갈까", "text": "3/4 ÷ 1/8 은 '3/4 안에 1/8이 몇 번 들어가나'. 직접 채워 봐!", "widget": "fitCount", "params": {"a": [3, 4], "b": [1, 8]}},
  {"title": "같은 조각으로 맞추면", "text": "3/4 = 6/8. 1/8 조각이 6개 → 6 ÷ 1 = 6. 분모를 같게 맞추면 <strong>분자끼리 나누기</strong>가 돼."},
  {"title": "1 안에는 몇 번?", "text": "1 안에 2/3는 3/2번 들어가. 그래서 ÷ 2/3 는 × 3/2 와 같아 — <strong>나누는 분수를 뒤집어 곱하기</strong>의 까닭이야."},
], ['x.fracDivFrac', 'x.fracDivFracMul'], ['x.fracDivFracMul'], [
  item(u, 'apply', 1, 'sameShape', '{frac(a,d)} ÷ {frac(b,d)} = ?', '{frac(a,b)}', vars={"d": P(6, 8, 10, 12), "a": R(2, 11), "b": R(1, 5)}, where="a<d && b<a && gcd(a,b)===1 && frac(a,d).indexOf('/')>0 && frac(b,d).indexOf('/')>0",
       options=["{frac(a*b,d*d)}", "{frac(b,a)}", "{frac(a+b,d)}"],
       mech={"title": "뒤집어 곱하기 (왜인지 모른 채)", "steps": ["나누는 분수를 뒤집는다", "곱하고 약분한다"]},
       meaning={"title": "같은 조각으로 맞추기", "steps": ["두 분수를 분모 {d}로 맞추면 {a}/{d} ÷ {b}/{d}", "{b}조각이 {a}조각 안에 몇 번? → {a} ÷ {b}", "= {frac(a,b)}"]}),
  item(u, 'apply', 2, 'times', '{k} ÷ {c}/{d} = ?', '{frac(k*d,c)}', vars={"k": R(2, 6), "c": R(1, 4), "d": R(2, 7)}, where="c<d && gcd(c,d)===1",
       options=["{frac(k*c,d)}", "{frac(c,k*d)}", "{frac(k,c*d)}"],
       mech={"title": "공식대로", "steps": ["÷ {c}/{d} → × {d}/{c}", "{k} × {d}/{c} = {frac(k*d,c)}"]},
       meaning={"title": "1 안에 몇 번", "steps": ["1 안에 {c}/{d}가 {frac(d,c)}번", "{k} 안에는 그 {k}배", "→ {frac(k*d,c)}"]}),
  item(u, 'use', 1, 'sameShape', '{n}는 우유 {frac(a,d)}L를 {frac(b,d)}L씩 컵에 나눠 담으려고 해. 컵은 몇 개 필요할까?', '{a/b}', vars={"n": NAMES, "d": P(4, 6, 8, 10), "b": R(1, 3), "k": R(2, 5)}, calc={"a": "b*k"}, where="b*k<d*2",
       options=["{a/b+1}", "{a*b}", "{d}"], hint='같은 조각(분모 {d})으로 맞춰서 세어 봐.', explain='{a}/{d} ÷ {b}/{d} = {a} ÷ {b} = {a/b}개'),
  item(u, 'use', 2, 'times', '넓이가 {frac(p,q)}㎡이고 세로가 {frac(c,d)}m인 직사각형의 가로는 몇 m?', '{mixed(p*d,q*c)}', vars={"p": R(1, 5), "q": R(2, 7), "c": R(1, 4), "d": R(2, 6)}, where="p<q && c<d && gcd(p,q)===1 && gcd(c,d)===1",
       options=["{mixed(p*c,q*d)}", "{mixed(q*c,p*d)}", "{mixed(p+c,q+d)}"], hint='가로 = 넓이 ÷ 세로', explain='{p}/{q} ÷ {c}/{d} = {p}/{q} × {d}/{c} = {mixed(p*d,q*c)}m'),
  item(u, 'deep', 1, 'times', '어떤 수에 {c}/{d}를 곱했더니 {frac(a,b)}가 되었어. 어떤 수를 {c}/{d}로 나누면?', '{mixed(a*d*d,b*c*c)}', vars={"a": R(1, 5), "b": R(2, 7), "c": R(1, 3), "d": R(2, 5)}, where="a<b && c<d && gcd(a,b)===1 && gcd(c,d)===1",
       options=["{mixed(a,b)}", "{mixed(a*d,b*c)}", "{mixed(a*c*c,b*d*d)}"],
       hints=['왜 어렵지? 곱하기와 나누기가 섞여 있고 어떤 수도 몰라.', '뭐가 쉽지? 곱한 것을 거꾸로 나누면 어떤 수가 나와.', '쉬운 걸로 바꾸자: 어떤 수 = {frac(a,b)} ÷ {c}/{d}, 그걸 다시 ÷ {c}/{d}.'],
       explain='어떤 수 = {frac(a,b)} × {d}/{c} = {mixed(a*d,b*c)}, 다시 ÷ {c}/{d} → {mixed(a*d*d,b*c*c)}', write='어떤 수를 먼저 찾은 방법을 한 줄로 써 봐.'),
])

u = 'e6-decdiv2'
unit(u, 2, '소수의 나눗셈 (2)', '수와 연산', 'relation', 'times', [
  {"title": "같은 배로 키워도 몫은 그대로", "text": "6 ÷ 2 = 3, 60 ÷ 20 = 3, 600 ÷ 200 = 3. 나누는 수와 나누어지는 수를 <strong>똑같이 10배, 100배</strong> 해도 몫은 같아."},
  {"title": "소수 ÷ 소수 → 자연수 ÷ 자연수", "text": "7.2 ÷ 0.9 는 둘 다 10배 → 72 ÷ 9 = 8. 나누는 수를 자연수로 만들면 끝!"},
  {"title": "몫이 끝나지 않으면", "text": "29 ÷ 6 = 4.833… 처럼 끝나지 않으면 <strong>반올림</strong>해서 필요한 자리까지 나타내."},
], ['x.decDivDec', 'x.decDivRound'], ['x.decDivDec'], [
  item(u, 'apply', 1, 'times', '{A} ÷ {B} = ?', '{q}', vars={"q": R(2, 15), "b": R(2, 9)}, calc={"A": "dec(q*b/10)", "B": "dec(b/10)"},
       options=["{q*10}", "{dec(q/10)}", "{q+1}"],
       mech={"title": "소수점 옮기기 규칙", "steps": ["나누는 수의 소수점을 오른쪽으로 한 칸", "나누어지는 수도 한 칸 → 이유는 모른 채"]},
       meaning={"title": "같은 배로 키우기", "steps": ["{A} ÷ {B} 를 둘 다 10배", "{q*b} ÷ {b} = {q}", "몫은 그대로 {q}"]}),
  item(u, 'apply', 2, 'times', '{A} ÷ {B} = ?', '{q}', vars={"q": R(2, 12), "b": R(11, 49)}, where="b%10!==0", calc={"A": "dec(q*b/100)", "B": "dec(b/100)"},
       options=["{q*10}", "{dec(q/10)}", "{q*100}"],
       mech={"title": "세로셈", "steps": ["소수점을 두 칸 옮겨 계산", "옮길 칸 수를 헷갈린다"]},
       meaning={"title": "같은 배로 키우기", "steps": ["둘 다 100배: {q*b} ÷ {b}", "= {q}"]}),
  item(u, 'use', 1, 'times', '{n}는 물 {A}L를 {B}L짜리 병에 나눠 담으려고 해. 병은 몇 개 필요할까?', '{q}', vars={"n": NAMES, "q": R(3, 12), "b": R(2, 9)}, calc={"A": "dec(q*b/10)", "B": "dec(b/10)"},
       options=["{q*10}", "{q+1}", "{b}"], hint='둘 다 10배 해서 생각해.', explain='{A} ÷ {B} = {q*b} ÷ {b} = {q}개'),
  item(u, 'use', 2, 'times', '{n}가 {A}km를 {B}시간 동안 걸었어. 한 시간에 몇 km 걸은 셈일까?', '{q}', vars={"n": NAMES, "q": R(3, 6), "b": R(2, 9)}, where="b%5!==0", calc={"A": "dec(q*b/10)", "B": "dec(b/10)"},
       options=["{dec(q/10)}", "{q*10}", "{q+1}"], hint='거리 ÷ 시간', explain='{A} ÷ {B} = {q}km'),
  item(u, 'deep', 1, 'times', '{A} ÷ {B}의 몫과 같은 것은?', '{A10} ÷ {B10}', vars={"q": R(2, 9), "b": R(2, 9)}, calc={"A": "dec(q*b/10)", "B": "dec(b/10)", "A10": "dec(q*b/100)", "B10": "dec(b/100)", "Ax": "dec(q*b/100)"},
       options=["{A} ÷ {b}", "{q*b} ÷ {B}", "{Ax} ÷ {B}"],
       hints=['왜 어렵지? 계산하지 않고 같은 몫을 골라야 해.', '뭐가 쉽지? 몫이 같으려면 두 수가 똑같은 배로 바뀌어야 해.', '쉬운 걸로 바꾸자: 둘 다 ÷ 10 한 것을 찾아.'],
       explain='{A} → {A10}, {B} → {B10}: 둘 다 1/10배 → 몫 그대로 {q}', write='몫이 그대로인 까닭을 한 줄로 써 봐.'),
])

u = 'e6-space'
unit(u, 2, '공간과 입체', '도형', 'shape', 'picture', [
  {"title": "보이지 않는 곳까지", "text": "쌓기나무는 앞에서만 보면 뒤에 숨은 것이 안 보여. <strong>위에서 본 모양</strong>에 칸마다 쌓은 개수를 쓰면 숨은 것까지 셀 수 있어."},
  {"title": "층 쌓기", "text": "바닥을 깔고 층을 올려 봐. 층마다 몇 개인지 세면 전체가 보여.", "widget": "cubeStack", "params": {"a": 3, "b": 2, "max": 3}},
  {"title": "층별로 나눠 세기", "text": "1층에 몇 개, 2층에 몇 개, 3층에 몇 개 — <strong>층으로 나누면</strong> 복잡한 모양도 셀 수 있어."},
], ['x.stackCount'], ['x.stackCount'], [
  item(u, 'apply', 1, 'picture', '위에서 본 모양의 칸에 쌓은 개수가 {g}이야. 쌓기나무는 모두 몇 개?', '{a+b+c+d}', vars={"a": R(1, 3), "b": R(1, 3), "c": R(1, 3), "d": R(1, 3)}, calc={"g": "[a,b,c,d].join(', ')"},
       options=["{4}", "{a+b+c+d+1}", "{max(a,b,c,d)*4}"],
       mech={"title": "앞에서 보이는 것만 세기", "steps": ["앞에서 본 그림의 쌓기나무를 센다", "뒤에 숨은 것을 빠뜨린다"]},
       meaning={"title": "위에서 본 모양 + 숫자", "steps": ["칸마다 쌓은 개수: {g}", "모두 더하기 → {a+b+c+d}"]}),
  item(u, 'apply', 2, 'picture', '1층에 {a}개, 2층에 {b}개, 3층에 {c}개 쌓았어. 모두 몇 개?', '{a+b+c}', vars={"a": R(5, 9), "b": R(2, 5), "c": R(1, 2)}, where="b<a && c<b",
       options=["{a*3}", "{a+b}", "{a+b+c+1}"],
       mech={"title": "그림에서 하나씩", "steps": ["보이는 대로 하나씩 센다", "겹친 것을 두 번 센다"]},
       meaning={"title": "층별로 나누기", "steps": ["1층 {a} + 2층 {b} + 3층 {c}", "= {a+b+c}"]}),
  item(u, 'use', 1, 'picture', '{n}가 똑같은 모양을 만들려면 1층 {a}개, 2층 {b}개가 필요해. 지금 {h}개가 있다면 몇 개가 더 필요할까?', '{a+b-h}', vars={"n": NAMES, "a": R(6, 9), "b": R(2, 5), "h": R(3, 6)}, where="a+b>h",
       options=["{a+b}", "{a-h}", "{a+b-h+1}"], hint='필요한 전체부터 구해.', explain='{a} + {b} = {a+b}, {a+b} − {h} = {a+b-h}개'),
  item(u, 'deep', 1, 'picture', '위에서 본 모양이 2×2 네 칸이야. 앞에서 보면 높이가 왼쪽 {l}층·오른쪽 {r}층, 옆에서 보면 앞줄 {f}층·뒷줄 {g}층이야. 쌓기나무가 가장 많을 때는 몇 개?', '{M}',
       vars={"l": R(1, 4), "r": R(1, 4), "f": R(1, 4), "g": R(1, 4)}, where="l!==r && f!==g && max(l,r)===max(f,g)",
       calc={"M": "min(l,f)+min(l,g)+min(r,f)+min(r,g)"},
       options=["{2*(l+r)}", "{l+r+f+g}", "{4*max(l,r)}", "{M-1}"],
       hints=['왜 어렵지? 앞과 옆에서 본 모양만 있어서 칸마다 몇 개인지 모르겠어.', '뭐가 쉽지? 한 칸은 앞에서 본 높이와 옆에서 본 높이를 넘을 수 없어.', '쉬운 걸로 바꾸자: 칸마다 두 높이 중 작은 것까지 쌓을 수 있어.'],
       explain='왼앞 {min(l,f)} + 왼뒤 {min(l,g)} + 오른앞 {min(r,f)} + 오른뒤 {min(r,g)} = {M}개', write='칸마다 최대 개수를 정한 방법을 한 줄로 써 봐.'),
])

u = 'e6-prop'
unit(u, 2, '비례식과 비례배분', '변화와 관계', 'relation', 'times', [
  {"title": "같은 배로 바꿔도 같은 비", "text": "2 : 3 의 두 수에 똑같이 4를 곱하면 8 : 12. 비율은 그대로라서 <strong>2 : 3 = 8 : 12</strong> 라고 쓸 수 있어 — 이게 비례식."},
  {"title": "바깥끼리, 안끼리", "text": "2 : 3 = 8 : 12 에서 바깥(2 × 12 = 24)과 안(3 × 8 = 24)의 곱이 같아. 모르는 수를 찾을 때 쓸 수 있어."},
  {"title": "비로 나누어 주기", "text": "구슬을 형 : 동생 = 2 : 3 으로 나눠 봐. 한 바퀴에 5개씩!", "widget": "shareBeads", "params": {"a": 2, "b": 3, "total": 20}},
  {"title": "비례배분 = 비의 합으로 나누기", "text": "전체를 (2 + 3) 묶음으로 나누고, 형은 그중 2묶음, 동생은 3묶음. 형 몫 = 전체 × 2/5."},
], ['x.propRatio', 'x.propShare', 'x.simplifyRatio', 'yk.propTable'], ['x.propShare', 'x.propRatio'], [
  item(u, 'apply', 1, 'times', '{a} : {b} = □ : {b*k} 일 때 □는?', '{a*k}', vars={"a": R(2, 9), "b": R(2, 9), "k": R(3, 9)}, where="a!==b && gcd(a,b)===1",
       options=["{a+k}", "{b*k}", "{a*k+k}"],
       mech={"title": "외항·내항 곱 공식", "steps": ["{a} × {b*k} = {b} × □", "{a*b*k} ÷ {b} = □ → 계산이 커진다"]},
       meaning={"title": "몇 배 됐나 보기", "steps": ["{b} → {b*k}: {k}배", "앞도 {k}배 → {a} × {k} = {a*k}"]}),
  item(u, 'apply', 2, 'split', '{t} {N}개를 {x}와 {y}가 {a} : {b}로 나누면 {x}는 몇 개?', '{N*a/(a+b)}', vars={"t": P("딸기", "구슬", "카드"), "x": NAMES, "y": P("준서", "예린", "태윤", "다은"), "a": R(1, 5), "b": R(1, 5), "m": R(3, 9)}, where="a!==b", calc={"N": "(a+b)*m"},
       options=["{N*b/(a+b)}", "{N/2}", "{N*a/b}"],
       mech={"title": "그냥 반 나누기", "steps": ["{N} ÷ 2 = {N/2}", "비를 무시해서 틀린다"]},
       meaning={"title": "비의 합으로 나누기", "steps": ["한 바퀴에 {a} + {b} = {a+b}개", "{N} ÷ {a+b} = {m}바퀴", "{x}: {a} × {m} = {N*a/(a+b)}"]}),
  item(u, 'use', 1, 'times', '{n}네 반에서 남학생과 여학생의 비는 {a} : {b}야. 남학생이 {a*k}명이면 여학생은 몇 명?', '{b*k}', vars={"n": NAMES, "a": R(2, 6), "b": R(2, 6), "k": R(2, 5)}, where="a!==b && gcd(a,b)===1",
       options=["{a*k}", "{b+k}", "{(a+b)*k}"], hint='남학생이 몇 배 됐는지 봐.', explain='{a} → {a*k}: {k}배 → {b} × {k} = {b*k}명'),
  item(u, 'use', 2, 'split', '둘레가 {2*(a+b)*m}cm인 직사각형의 가로와 세로의 비가 {a} : {b}야. 가로는 몇 cm?', '{a*m}', vars={"a": R(2, 7), "b": R(1, 5), "m": R(2, 6)}, where="a>b",
       options=["{b*m}", "{2*a*m}", "{(a+b)*m}"], hint='가로 + 세로 = 둘레의 반', explain='가로 + 세로 = {(a+b)*m}, {(a+b)*m} × {a}/{a+b} = {a*m}cm'),
  item(u, 'deep', 1, 'split', '형과 동생이 돈을 {a} : {b}로 나눠 가졌더니 형이 동생보다 {(a-b)*m}원 더 많았어. 두 사람이 나눈 돈은 모두 얼마?', '{(a+b)*m}원', vars={"a": R(3, 7), "b": R(1, 4), "m": P(100, 200, 300, 500)}, where="a>b",
       options=["{(a-b)*m*2}원", "{a*m}원", "{(a+b)*m+m}원"],
       hints=['왜 어렵지? 전체도, 각자 몫도 안 나와 있어.', '뭐가 쉽지? 비로 보면 형이 동생보다 {a-b}묶음 더 많아.', '쉬운 걸로 바꾸자: {a-b}묶음 = {(a-b)*m}원 → 한 묶음 = {m}원.'],
       explain='{a-b}묶음 = {(a-b)*m}원 → 1묶음 {m}원, 전체 {a+b}묶음 = {(a+b)*m}원', write='한 묶음의 값을 먼저 찾은 까닭을 한 줄로 써 봐.'),
])

u = 'e6-circle'
unit(u, 2, '원주와 원의 넓이', '도형과 측정', 'area', 'rect', [
  {"title": "어느 원이나 같은 비율", "text": "큰 원이든 작은 원이든 <strong>원주 ÷ 지름 = 약 3.14</strong>. 이 값을 원주율이라고 해."},
  {"title": "원을 잘라 붙이면?", "text": "원을 조각조각 잘라 엇갈려 붙여 봐. 조각이 많아질수록 무엇과 닮아 가지?", "widget": "circleSlice", "params": {"r": 5}},
  {"title": "직사각형으로 바꾸기", "text": "가로는 원주의 반(반지름 × 3.14), 세로는 반지름 → <strong>원의 넓이 = 반지름 × 반지름 × 3.14</strong>."},
], ['x.circumference', 'x.circleArea', 'yk.circleRect', 'yk.circleArea'], ['x.circleArea', 'x.circumference'], [
  item(u, 'apply', 1, 'rect', '반지름이 {r}cm인 원의 넓이는 몇 ㎠? (원주율 3.14)', '{dec(r*r*3.14)}', vars={"r": R(2, 10)}, options=["{dec(2*r*3.14)}", "{dec(r*3.14)}", "{dec(4*r*r*3.14)}"],
       mech={"title": "공식 외우기", "steps": ["넓이 = 반지름 × 반지름 × 3.14", "지름을 넣는 실수를 하기 쉽다"]},
       meaning={"title": "잘라 붙여 직사각형", "steps": ["가로 = 원주의 반 = {r} × 3.14", "세로 = 반지름 {r}", "{dec(r*3.14)} × {r} = {dec(r*r*3.14)}"]}),
  item(u, 'apply', 2, 'rect', '지름이 {d}cm인 바퀴가 한 바퀴 굴러가면 몇 cm 갈까? (원주율 3.14)', '{dec(d*3.14)}', vars={"d": P(10, 20, 30, 40, 50, 60)}, options=["{dec(d*3.14/2)}", "{dec(d*d*3.14)}", "{d*3}"],
       mech={"title": "실로 재기", "steps": ["바퀴 둘레에 실을 감아 잰다", "정확하지 않다"]},
       meaning={"title": "원주 = 지름의 3.14배", "steps": ["한 바퀴 = 원주", "{d} × 3.14 = {dec(d*3.14)}"]}),
  item(u, 'use', 1, 'rect', '{n}가 반지름 {r}m인 원 모양 꽃밭에 잔디를 깔려고 해. 잔디를 몇 ㎡ 깔아야 할까? (원주율 3.14)', '{dec(r*r*3.14)}', vars={"n": NAMES, "r": R(2, 9)},
       options=["{dec(2*r*3.14)}", "{dec(r*3.14)}", "{r*r*3}"], hint='넓이 = 반지름 × 반지름 × 3.14', explain='{r} × {r} × 3.14 = {dec(r*r*3.14)}㎡'),
  item(u, 'use', 2, 'rect', '원주가 {dec(d*3.14)}cm인 원의 반지름은 몇 cm? (원주율 3.14)', '{d/2}', vars={"d": P(4, 6, 8, 10, 12, 14, 16, 20)}, options=["{d}", "{d*2}", "{d/2+1}"],
       hint='원주 ÷ 3.14 = 지름, 반지름은 그 반', explain='{dec(d*3.14)} ÷ 3.14 = {d}, 반지름 {d/2}cm'),
  item(u, 'deep', 1, 'rect', '한 변이 {2*r}cm인 정사각형 안에 꼭 맞게 들어가는 원이 있어. 정사각형에서 원을 뺀 부분의 넓이는? (원주율 3.14)', '{dec(4*r*r-r*r*3.14)}', vars={"r": R(2, 10)},
       options=["{dec(r*r*3.14)}", "{dec(4*r*r)}", "{dec(2*r*2*r-2*r*3.14)}"],
       hints=['왜 어렵지? 구할 부분이 모서리에 네 조각으로 흩어져 있어.', '뭐가 쉽지? 전체 정사각형과 원의 넓이는 각각 구할 수 있어.', '쉬운 걸로 바꾸자: 정사각형 − 원. 원의 지름 = 정사각형 한 변 = {2*r}.'],
       explain='{2*r} × {2*r} − {r} × {r} × 3.14 = {4*r*r} − {dec(r*r*3.14)} = {dec(4*r*r-r*r*3.14)}㎠', write='흩어진 넓이를 빼기로 바꾼 생각을 한 줄로 써 봐.'),
])

u = 'e6-solid'
unit(u, 2, '원기둥, 원뿔, 구', '도형', 'shape', 'sameShape', [
  {"title": "굴러가는 입체", "text": "통조림 캔(원기둥), 아이스크림 콘(원뿔), 공(구). 원이 들어 있어서 <strong>굴러가는</strong> 입체들이야."},
  {"title": "원기둥 펼치기", "text": "원기둥 옆면을 쭉 펼치면 직사각형! 그 가로는 밑면 원을 한 바퀴 감은 길이, 곧 <strong>원주</strong>야."},
  {"title": "원 다시 보기", "text": "원주와 원의 넓이를 떠올려 봐. 조각 수를 늘려 보자.", "widget": "circleSlice", "params": {"r": 4}},
  {"title": "돌려서 만들기", "text": "직사각형을 한 변을 축으로 돌리면 원기둥, 직각삼각형을 돌리면 원뿔, 반원을 돌리면 구가 돼."},
], ['x.solidParts', 'x.cylinderNet'], ['x.cylinderNet', 'x.solidParts'], [
  item(u, 'apply', 1, 'sameShape', '반지름이 {r}cm, 높이가 {h}cm인 원기둥의 전개도에서 옆면 직사각형의 가로는 몇 cm? (원주율 3.14)', '{dec(2*r*3.14)}', vars={"r": R(2, 8), "h": R(3, 12)},
       options=["{dec(r*3.14)}", "{h}", "{dec(r*r*3.14)}"],
       mech={"title": "전개도를 외워 그리기", "steps": ["직사각형 하나 + 원 두 개를 그린다", "가로 길이가 왜 그런지 모른다"]},
       meaning={"title": "다시 감아 보기", "steps": ["옆면을 말면 밑면 원 둘레에 꼭 맞아", "가로 = 원주 = {2*r} × 3.14", "= {dec(2*r*3.14)}"]}),
  item(u, 'apply', 2, 'sameShape', '가로 {a}cm, 세로 {b}cm인 직사각형을 세로를 축으로 한 바퀴 돌리면 어떤 원기둥이 될까?', '반지름 {a}cm, 높이 {b}cm', vars={"a": R(2, 9), "b": R(3, 12)}, where="a!==b",
       options=["반지름 {b}cm, 높이 {a}cm", "반지름 {a*2}cm, 높이 {b}cm", "반지름 {a}cm, 높이 {b*2}cm"],
       mech={"title": "그림으로만 짐작", "steps": ["돌린 모양을 머릿속에 그린다", "반지름과 높이를 바꿔 쓰기 쉽다"]},
       meaning={"title": "축이 높이", "steps": ["돌리는 축(세로 {b}cm)은 그대로 높이", "축에서 떨어진 가로 {a}cm가 반지름", "→ 반지름 {a}, 높이 {b}"]}),
  item(u, 'use', 1, 'sameShape', '{n}가 반지름 {r}cm인 원기둥 모양 캔에 상표 종이를 빈틈없이 한 바퀴 감으려고 해. 종이의 가로는 적어도 몇 cm? (원주율 3.14)', '{dec(2*r*3.14)}', vars={"n": NAMES, "r": R(3, 6)},
       options=["{dec(r*3.14)}", "{dec(r*r*3.14)}", "{2*r}"], hint='한 바퀴 = 원주', explain='{2*r} × 3.14 = {dec(2*r*3.14)}cm'),
  item(u, 'use', 2, 'sameShape', '{n}가 {w} 한 바퀴 돌렸어. 어떤 입체도형이 될까?', '{ans}', vars={"n": NAMES, "i": R(0, 2)}, calc={"w": "['직사각형을 한 변을 축으로','직각삼각형을 직각을 낀 한 변을 축으로','반원을 지름을 축으로'][i]", "ans": "['원기둥','원뿔','구'][i]", "o1": "['원뿔','구','원기둥'][i]", "o2": "['구','원기둥','원뿔'][i]"},
       options=["{o1}", "{o2}", "각기둥"], hint='돌리는 평면도형의 모양을 떠올려 봐.', explain='{w} 돌리면 {ans}가 돼.'),
  item(u, 'deep', 1, 'sameShape', '원기둥 전개도의 옆면이 정사각형이 되려면, 밑면의 지름이 {d}cm일 때 높이는 몇 cm여야 할까? (원주율 3.14)', '{dec(d*3.14)}', vars={"d": P(5, 10, 20, 50, 100)},
       options=["{d}", "{dec(d*3.14/2)}", "{d*4}"],
       hints=['왜 어렵지? 정사각형이 되는 조건을 원기둥에서 찾아야 해.', '뭐가 쉽지? 옆면의 가로는 원주, 세로는 높이야.', '쉬운 걸로 바꾸자: 정사각형 → 가로 = 세로 → 높이 = 원주.'],
       explain='높이 = 원주 = {d} × 3.14 = {dec(d*3.14)}cm', write='옆면의 가로·세로가 무엇과 같은지로 푼 방법을 한 줄로 써 봐.'),
])

grades = {"grade": "e6", "name": "6학년", "terms": TERMS}
def dump(path, obj):
    with open(os.path.join(V, path), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write('\n')
dump('grades/e6.json', grades)
for un in UNITS:
    dump(f'units/{un["id"]}.json', un)
    dump(f'bank/{un["id"]}.json', {"unit": un["id"], "items": BANK[un["id"]]})
print('단원', len(UNITS), '문항', sum(len(v) for v in BANK.values()))
