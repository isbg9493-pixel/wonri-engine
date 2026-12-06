# 2학년 수학 원정 12단원(교과 단원 지도) 만들기: grades/e2.json + units/e2-*.json + bank/e2-*.json
# 실행: python3 tools/make-e2.py && node tools/check-bank.mjs   (여기를 고치고 다시 실행한다)
# 단원 순서는 2022 개정 1~2학년군 성취기준을 2학년 1·2학기로 나눈 흔한 배치. 검정 교과서마다 순서가 조금 다를 수 있다(교사 화면에서 맞춰 쓰기).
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
    u = {"id": uid, "subject": "math", "grade": "e2", "term": term, "title": title, "area": area, "standards": [], "line": line, "tool": tool,
         "didim": {"slides": slides}, "apply": {"from": "bank", "n": 2}, "drill": {"types": drill, "n": 10, "pass": 8},
         "use": {"from": "bank", "gen": use_gen, "n": 5, "pass": 4}, "deep": {"from": "bank", "n": 1}}
    UNITS.append(u); BANK[uid] = items; TERMS[str(term)].append(uid)

# =============================== 1학기 ===============================
u = 'e2-three'
unit(u, 1, '세 자리 수', '수와 연산', 'sense', 'base', [
  {"title": "100 = 10이 10개", "text": "10이 10개 모이면 <strong>100(백)</strong>. 99 다음 수야. 10원짜리 10개 = 100원짜리 1개!"},
  {"title": "자리마다 다른 값", "text": "352 는 100이 3개, 10이 5개, 1이 2개. 같은 숫자라도 <strong>어느 자리에 있느냐</strong>에 따라 나타내는 값이 달라."},
  {"title": "뛰어 세기", "text": "100씩 뛰어 세면 백의 자리 숫자가, 10씩 뛰어 세면 십의 자리 숫자가 하나씩 커져."},
], ['ms.placeValue3', 'x.threeDigit', 'yk.tensOnes'], ['x.threeDigit'], [
  item(u, 'apply', 1, 'base', '100이 {a}개, 10이 {b}개, 1이 {c}개인 수는?', '{100*a+10*b+c}', vars={"a": R(1, 9), "b": R(0, 9), "c": R(1, 9)}, where="b!==c",
       options=["{a}{c}{b}", "{a+b+c}", "{100*a+b+c}"],
       mech={"title": "숫자 늘어놓기", "steps": ["{a}, {b}, {c}를 보이는 대로 쓴다", "자리를 헷갈리면 틀린다"]},
       meaning={"title": "자리 칸에 넣기", "steps": ["백 칸 {a}, 십 칸 {b}, 일 칸 {c}", "→ {100*a+10*b+c}"]}),
  item(u, 'apply', 2, 'base', '{n}에서 10씩 3번 뛰어 세면?', '{n+30}', vars={"n": R(105, 960)}, where="floor(n/10)%10<=6",
       options=["{n+3}", "{n+300}", "{n+20}"],
       mech={"title": "하나씩 세기", "steps": ["{n+1}, {n+2}, … 하나씩 센다", "오래 걸리고 틀리기 쉽다"]},
       meaning={"title": "십의 자리만 바뀐다", "steps": ["10씩 → 십의 자리가 1씩 커져", "3번 → 십의 자리 +3", "= {n+30}"]}),
  item(u, 'use', 1, 'base', '{n}는 100원짜리 동전 {a}개와 10원짜리 동전 {b}개를 가지고 있어. 모두 얼마?', '{100*a+10*b}원', vars={"n": NAMES, "a": R(1, 8), "b": R(1, 9)},
       options=["{a+b}원", "{10*a+b}원", "{100*b+10*a}원"], hint='100원이 {a}개, 10원이 {b}개', explain='{100*a} + {10*b} = {100*a+10*b}원'),
  item(u, 'use', 2, 'base', '줄넘기를 {n}는 {a}번, 친구는 {b}번 했어. 누가 더 많이 했을까?', '{a>b ? n : "친구"}', vars={"n": NAMES, "a": R(201, 498), "b": R(201, 498)}, where="a!==b && floor(a/100)===floor(b/100)",
       options=["{a>b ? '친구' : n}", "똑같아"], hint='백의 자리가 같으면 십의 자리를 비교해.', explain='{a}과 {b} → {max(a,b)}이 더 커'),
  item(u, 'deep', 1, 'base', '숫자 카드 {x}, {y}, {z}를 한 번씩 써서 만들 수 있는 세 자리 수 중 가장 큰 수와 가장 작은 수의 차는?', '{B-S}', vars={"x": R(1, 9), "y": R(1, 9), "z": R(1, 9)}, where="x!==y && y!==z && x!==z",
       calc={"B": "Number([x,y,z].sort((p,q)=>q-p).join(''))", "S": "Number([x,y,z].sort((p,q)=>p-q).join(''))"},
       options=["{B+S}", "{B}", "{B-S+10}"],
       hints=['왜 어렵지? 만들 수 있는 수가 여러 개라 다 써 보기 힘들어.', '뭐가 쉽지? 가장 큰 수는 큰 숫자부터, 가장 작은 수는 작은 숫자부터 쓰면 돼.', '쉬운 걸로 바꾸자: 두 수를 만들고 빼.'],
       explain='가장 큰 수 {B}, 가장 작은 수 {S} → {B} − {S} = {B-S}', write='가장 큰 수를 만든 방법을 한 줄로 써 봐.'),
])

u = 'e2-shapes'
unit(u, 1, '여러 가지 도형', '도형', 'shape', 'sameShape', [
  {"title": "변과 꼭짓점", "text": "곧은 선을 <strong>변</strong>, 두 변이 만나는 점을 <strong>꼭짓점</strong>이라고 해. 원에는 곧은 선도 꼭짓점도 없어."},
  {"title": "이름 속 숫자", "text": "<strong>삼</strong>각형은 변 3개, <strong>사</strong>각형은 4개, <strong>오</strong>각형은 5개, <strong>육</strong>각형은 6개. 꼭짓점 수도 같아!"},
  {"title": "쌓기나무", "text": "쌓기나무를 쌓을 땐 1층부터 세고, 숨은 것도 있는지 생각해. 층마다 몇 개인지 세면 빠뜨리지 않아.", "widget": "cubeStack", "params": {"a": 2, "b": 2, "max": 3}},
], ['x.shapeParts'], ['x.shapeParts'], [
  item(u, 'apply', 1, 'sameShape', '삼각형 {a}개와 사각형 {b}개의 꼭짓점은 모두 몇 개?', '{3*a+4*b}', vars={"a": R(1, 4), "b": R(1, 4)},
       options=["{a+b}", "{3*a+4*b+1}", "{7*(a+b)}"],
       mech={"title": "그려서 세기", "steps": ["도형을 모두 그리고 점을 센다", "두 번 세기 쉽다"]},
       meaning={"title": "이름 속 숫자", "steps": ["삼각형 하나에 3개 × {a}", "사각형 하나에 4개 × {b}", "{3*a} + {4*b} = {3*a+4*b}"]}),
  item(u, 'apply', 2, 'sameShape', '{n}가 변이 {k}개인 도형을 그렸어. 이 도형의 이름은?', '{name}', vars={"k": R(3, 6), "n": NAMES}, calc={"name": "['','','','삼각형','사각형','오각형','육각형'][k]", "o1": "['','','','사각형','오각형','육각형','삼각형'][k]", "o2": "['','','','원','삼각형','사각형','오각형'][k]"},
       options=["{o1}", "{o2}"],
       mech={"title": "모양으로 짐작", "steps": ["그림 모양만 보고 이름을 고른다"]},
       meaning={"title": "변의 수 = 이름", "steps": ["변 {k}개", "→ {name}"]}),
  item(u, 'use', 1, 'sameShape', '{n}가 빨대로 오각형 {a}개를 만들었어. 빨대 하나가 변 하나라면 빨대는 몇 개 썼을까?', '{5*a}', vars={"n": NAMES, "a": R(2, 6)},
       options=["{a+5}", "{4*a}", "{6*a}"], hint='오각형 하나에 빨대 5개', explain='5 × {a} = {5*a}개'),
  item(u, 'use', 2, 'sameShape', '쌓기나무를 1층에 {a}개, 2층에 {b}개, 3층에 {c}개 쌓았어. 모두 몇 개?', '{a+b+c}', vars={"a": R(4, 8), "b": R(2, 4), "c": R(1, 2)}, where="b<a && c<b",
       options=["{3*a}", "{a+b}", "{a+b+c+1}"], hint='층마다 더해.', explain='{a} + {b} + {c} = {a+b+c}개'),
  item(u, 'deep', 1, 'sameShape', '삼각형과 사각형을 합해 {t}개 만들었더니 꼭짓점이 모두 {3*t+s}개였어. 사각형은 몇 개?', '{s}', vars={"t": R(4, 9), "s": R(1, 6)}, where="s<t",
       options=["{t-s}", "{t}", "{s+1}"],
       hints=['왜 어렵지? 삼각형과 사각형이 각각 몇 개인지 몰라.', '뭐가 쉽지? 모두 삼각형이라고 하면 꼭짓점이 몇 개일지 계산할 수 있어.', '쉬운 걸로 바꾸자: 모두 삼각형이면 3 × {t} = {3*t}개. 더 많은 만큼이 사각형 수야.'],
       explain='모두 삼각형이면 {3*t}개, 실제는 {3*t+s}개 → {s}개 차이 = 사각형 {s}개', write='모두 삼각형이라고 생각한 방법을 한 줄로 써 봐.'),
])

u = 'e2-addsub'
unit(u, 1, '덧셈과 뺄셈', '수와 연산', 'sense', 'base', [
  {"title": "10을 만들어 올리기", "text": "27 + 15 는 일의 자리 7 + 5 = 12 → 10은 십의 자리로 올리고 2가 남아 → 42."},
  {"title": "10을 빌려 오기", "text": "42 − 15 는 2에서 5를 못 빼지? 십의 자리 10을 빌려 와서 12 − 5 = 7 → 27."},
  {"title": "가까운 몇십으로", "text": "39 + 24 는 39를 40으로 보면 64, 1을 더 더했으니 빼서 63. <strong>세는 방법은 여러 가지</strong>야."},
], ['ms.add2d2d', 'ms.sub2d2d', 'yk.missingAdd', 'yk.factFamily'], ['ms.add2d2d', 'ms.sub2d2d'], [
  item(u, 'apply', 1, 'base', '{a} + {b} = ?', '{a+b}', vars={"a": R(15, 69), "b": R(12, 29)}, where="a%10+b%10>=10",
       options=["{a+b-10}", "{a+b+10}", "{a+b+1}"],
       mech={"title": "자리끼리 그대로", "steps": ["일의 자리 {a%10} + {b%10} = {a%10+b%10}", "{a%10+b%10}를 그대로 적어 틀린다"]},
       meaning={"title": "10은 윗자리로", "steps": ["{a%10} + {b%10} = 10 + {(a+b)%10}", "10을 십의 자리로 올려", "= {a+b}"]}),
  item(u, 'apply', 2, 'base', '{a} − {b} = ?', '{a-b}', vars={"a": R(31, 95), "b": R(12, 29)}, where="a%10<b%10 && a>b",
       options=["{a-b+10}", "{a-b-10}", "{a-b+1}"],
       mech={"title": "큰 수에서 작은 수", "steps": ["일의 자리 {b%10} − {a%10} 으로 거꾸로 뺀다"]},
       meaning={"title": "10 빌려 오기", "steps": ["{a%10}에서 {b%10}를 못 빼 → 십의 자리 10을 빌려", "{10+a%10} − {b%10} = {10+a%10-b%10}", "= {a-b}"]}),
  item(u, 'use', 1, 'base', '{n}는 딱지를 {a}장 가지고 있었는데 친구에게 {b}장을 더 받았어. 딱지는 몇 장?', '{a+b}', vars={"n": NAMES, "a": R(15, 59), "b": R(12, 38)},
       options=["{a-b}", "{a+b+10}", "{a+b-10}"], hint='받았으니 더해.', explain='{a} + {b} = {a+b}장'),
  item(u, 'use', 2, 'base', '버스에 {a}명이 타고 있었는데 {b}명이 내렸어. 남은 사람은?', '{a-b}', vars={"a": R(31, 60), "b": R(12, 28)}, where="a>b",
       options=["{a+b}", "{a-b+10}", "{b}"], hint='내렸으니 빼.', explain='{a} − {b} = {a-b}명'),
  item(u, 'deep', 1, 'base', '□ + {b} = {c} 에서 □는?', '{c-b}', vars={"b": R(14, 39), "c": R(52, 95)}, where="c%10<b%10",
       options=["{c+b}", "{c-b+10}", "{b}"],
       hints=['왜 어렵지? 더하기 식인데 처음 수를 몰라.', '뭐가 쉽지? 덧셈과 뺄셈은 서로 바꿔 쓸 수 있어.', '쉬운 걸로 바꾸자: □ = {c} − {b}.'],
       explain='□ + {b} = {c} → □ = {c} − {b} = {c-b}', write='덧셈을 뺄셈으로 바꾼 생각을 한 줄로 써 봐.'),
])

u = 'e2-len'
unit(u, 1, '길이 재기', '측정', 'sense', 'base', [
  {"title": "누구나 같은 단위", "text": "뼘이나 발로 재면 사람마다 길이가 달라. 그래서 모두 같은 단위 <strong>1cm</strong>를 써."},
  {"title": "자로 재기", "text": "물건 한쪽 끝을 눈금 0에 맞추고 다른 쪽 끝의 눈금을 읽어. 0에서 시작하지 않으면 <strong>1cm가 몇 번</strong> 들어가는지 세어."},
  {"title": "어림하기", "text": "1cm가 얼마쯤인지 손가락으로 알아 두면, 자 없이도 '약 몇 cm'라고 어림할 수 있어."},
], ['x.cmRuler'], ['x.cmRuler'], [
  item(u, 'apply', 1, 'base', '자의 눈금 {s}에서 {e}까지인 끈의 길이는 몇 cm?', '{e-s}', vars={"s": R(2, 6), "L": R(3, 8)}, calc={"e": "s+L"},
       options=["{e}", "{s}", "{e-s+1}"],
       mech={"title": "끝 눈금 읽기", "steps": ["끝 눈금 {e}를 읽는다", "0에서 시작하지 않은 걸 놓친다"]},
       meaning={"title": "1cm가 몇 번", "steps": ["{s}에서 {e}까지 1cm를 센다", "{e} − {s} = {e-s}cm"]}),
  item(u, 'apply', 2, 'base', '{n}의 뼘은 약 {a}cm야. 책상 길이가 {k}뼘이면 약 몇 cm?', '{a*k}', vars={"n": NAMES, "a": R(10, 15), "k": R(3, 6)},
       options=["{a+k}", "{a*k+a}", "{k}"],
       mech={"title": "뼘 수만 말하기", "steps": ["{k}뼘이라고 답한다", "다른 사람과 비교할 수 없다"]},
       meaning={"title": "단위로 바꾸기", "steps": ["1뼘 = 약 {a}cm", "{k}뼘 = {a} × {k}", "약 {a*k}cm"]}),
  item(u, 'use', 1, 'base', '연필은 {a}cm, 지우개는 {b}cm야. 연필은 지우개보다 몇 cm 더 길까?', '{a-b}', vars={"a": R(12, 18), "b": R(3, 7)},
       options=["{a+b}", "{a}", "{a-b+1}"], hint='긴 것에서 짧은 것을 빼.', explain='{a} − {b} = {a-b}cm'),
  item(u, 'use', 2, 'base', '길이가 {a}cm인 막대 {k}개를 겹치지 않게 이었어. 모두 몇 cm?', '{a*k}', vars={"a": R(3, 9), "k": R(2, 5)},
       options=["{a+k}", "{a*k+a}", "{a*(k-1)}"], hint='{a}cm가 {k}번', explain='{a} × {k} = {a*k}cm'),
  item(u, 'deep', 1, 'base', '{n}가 클립으로 재었더니 연필이 {k}개쯤이었어. 클립 하나가 {a}cm라면, 같은 연필을 길이 {b}cm인 지우개로 재면 몇 개쯤일까?', '{a*k/b}', vars={"n": NAMES, "a": P(2, 3, 4), "k": R(3, 8), "b": P(2, 3, 4, 6)}, where="(a*k)%b===0 && a!==b",
       options=["{k}", "{a*k}", "{a*k/b+1}"],
       hints=['왜 어렵지? 재는 물건이 바뀌어서 개수가 달라져.', '뭐가 쉽지? 연필의 진짜 길이(cm)는 바뀌지 않아.', '쉬운 걸로 바꾸자: 연필 길이 = {a} × {k}cm. 그걸 {b}cm로 나누면?'],
       explain='연필 = {a} × {k} = {a*k}cm → {b}cm로 {a*k/b}번', write='cm로 먼저 바꾼 까닭을 한 줄로 써 봐.'),
])

u = 'e2-sort'
unit(u, 1, '분류하기', '자료와 가능성', 'logic', 'picture', [
  {"title": "기준이 분명해야", "text": "'예쁜 것'처럼 사람마다 다른 기준은 안 돼. <strong>색깔·모양·종류</strong>처럼 누가 나눠도 결과가 같은 기준을 골라."},
  {"title": "나누고 세기", "text": "기준에 따라 나눈 뒤 하나씩 표시하며 세면 빠뜨리거나 두 번 세지 않아."},
  {"title": "카드 나누기", "text": "카드를 기준에 맞게 나눠 봐.", "widget": "sortCards", "params": {"bins": ["🐾 다리 4개", "🐦 다리 2개"], "cards": [
    {"t": "🐶 강아지", "b": 0, "why": "다리 4개"}, {"t": "🐔 닭", "b": 1, "why": "다리 2개"}, {"t": "🐱 고양이", "b": 0, "why": "다리 4개"},
    {"t": "🦆 오리", "b": 1, "why": "다리 2개"}, {"t": "🐷 돼지", "b": 0, "why": "다리 4개"}, {"t": "🐧 펭귄", "b": 1, "why": "다리 2개", "hint": "펭귄은 새야"}]}},
], ['x.classifyCount'], ['x.classifyCount'], [
  item(u, 'apply', 1, 'picture', '단추 {N}개 중 빨간 단추가 {a}개, 파란 단추가 {b}개이고 나머지는 노란 단추야. 노란 단추는 몇 개?', '{N-a-b}', vars={"a": R(2, 7), "b": R(2, 7), "c": R(1, 6)}, calc={"N": "a+b+c"},
       options=["{a+b}", "{N-a}", "{N-a-b+1}"],
       mech={"title": "하나씩 다시 세기", "steps": ["노란 단추를 처음부터 센다"]},
       meaning={"title": "전체에서 빼기", "steps": ["전체 {N}개", "빨강 {a} + 파랑 {b} = {a+b}", "{N} − {a+b} = {N-a-b}"]}),
  item(u, 'apply', 2, 'picture', '{n}가 동물 카드를 다리 수로 나눴어. 다리 2개인 카드가 {a}장, 다리 4개인 카드가 {b}장이야. 다리는 모두 몇 개?', '{2*a+4*b}', vars={"n": NAMES, "a": R(2, 6), "b": R(2, 6)},
       options=["{a+b}", "{2*(a+b)}", "{4*(a+b)}"],
       mech={"title": "카드 수만 세기", "steps": ["카드가 {a+b}장 → {a+b}개라고 답한다"]},
       meaning={"title": "무리마다 곱해 더하기", "steps": ["2개씩 {a}장 = {2*a}", "4개씩 {b}장 = {4*b}", "{2*a+4*b}개"]}),
  item(u, 'use', 1, 'picture', '우리 반 {N}명을 안경을 쓴 친구와 안 쓴 친구로 나눴어. 안경 쓴 친구가 {a}명이면 안 쓴 친구는?', '{N-a}', vars={"N": R(20, 28), "a": R(3, 9)},
       options=["{N+a}", "{a}", "{N-a-1}"], hint='전체에서 빼.', explain='{N} − {a} = {N-a}명'),
  item(u, 'use', 2, 'picture', '과일을 사과·배·귤로 나누었더니 사과 {a}개, 배는 사과보다 {d}개 적고, 귤은 배보다 {e}개 많아. 귤은 몇 개?', '{a-d+e}', vars={"a": R(6, 12), "d": R(1, 4), "e": R(2, 6)},
       options=["{a+d+e}", "{a-d}", "{a+e}"], hint='배부터 구해.', explain='배 {a} − {d} = {a-d}, 귤 {a-d} + {e} = {a-d+e}개'),
  item(u, 'deep', 1, 'picture', '공 {N}개를 색깔로 나눴더니 빨강과 파랑이 합해서 {p}개, 파랑과 노랑이 합해서 {q}개였어. 파랑은 몇 개?', '{b}', vars={"r": R(3, 8), "b": R(2, 7), "y": R(3, 8)}, calc={"N": "r+b+y", "p": "r+b", "q": "b+y"},
       options=["{p-b}", "{N-b}", "{b+1}"],
       hints=['왜 어렵지? 색깔마다 몇 개인지 하나도 안 알려 줬어.', '뭐가 쉽지? 두 합을 더하면 파랑이 두 번 들어가.', '쉬운 걸로 바꾸자: {p} + {q} − 전체 {N} = 파랑.'],
       explain='{p} + {q} = {p+q} (파랑이 두 번) → {p+q} − {N} = {b}', write='파랑을 두 번 센 것을 이용한 생각을 한 줄로 써 봐.'),
])

u = 'e2-mul'
unit(u, 1, '곱셈', '수와 연산', 'area', 'times', [
  {"title": "묶어 세기", "text": "사탕을 하나씩 세면 오래 걸려. <strong>2개씩, 5개씩 묶어서</strong> 세면 빨라."},
  {"title": "몇의 몇 배", "text": "3개씩 4묶음은 3의 <strong>4배</strong>, 식으로 3 × 4 = 12. 곱셈은 같은 수를 여러 번 더한 것을 짧게 쓴 거야."},
  {"title": "직사각형으로 늘어놓기", "text": "12개를 여러 모양의 직사각형으로 늘어놓아 봐. 3 × 4 도 4 × 3 도 12야.", "widget": "rectBuild", "params": {"n": 12}},
], ['yk.arrayMul', 'yk.commute', 'x.timesWord'], ['x.timesWord', 'yk.arrayMul'], [
  item(u, 'apply', 1, 'times', '{a}개씩 {k}묶음은 모두 몇 개?', '{a*k}', vars={"a": R(2, 5), "k": R(3, 7)},
       options=["{a+k}", "{a*k+a}", "{a*(k-1)}"],
       mech={"title": "하나씩 세기", "steps": ["1, 2, 3, … 처음부터 센다"]},
       meaning={"title": "{a}씩 뛰어 세기", "steps": ["{a}, {2*a}, {3*a}, … {k}번", "{a} × {k} = {a*k}"]}),
  item(u, 'apply', 2, 'times', '{a} + {a} + {a} + {a} 를 곱셈식으로 나타내면?', '{a} × 4', vars={"a": R(2, 9), "n": NAMES},
       options=["{a} + 4", "4 × 4", "{a} × {a}"],
       mech={"title": "덧셈을 다 하기", "steps": ["{a}를 4번 더해서 {4*a}", "곱셈식은 못 쓴다"]},
       meaning={"title": "같은 수가 몇 번", "steps": ["{a}이 4번", "→ {a} × 4"]}),
  item(u, 'use', 1, 'times', '{n}네 반은 한 모둠에 {a}명씩 {k}모둠이야. 모두 몇 명?', '{a*k}', vars={"n": NAMES, "a": R(3, 6), "k": R(3, 6)},
       options=["{a+k}", "{a*k+1}", "{a*(k+1)}"], hint='{a}명씩 {k}번', explain='{a} × {k} = {a*k}명'),
  item(u, 'use', 2, 'times', '세발자전거 {k}대의 바퀴는 모두 몇 개?', '{3*k}', vars={"k": R(2, 9)},
       options=["{k+3}", "{2*k}", "{4*k}"], hint='한 대에 바퀴 3개', explain='3 × {k} = {3*k}개'),
  item(u, 'deep', 1, 'times', '{n}는 구슬을 {a}개씩 {k}줄로 놓았다가 {b}개씩 묶어 다시 놓으려고 해. 몇 묶음이 될까?', '{a*k/b}', vars={"n": NAMES, "a": R(2, 6), "k": R(2, 6), "b": P(2, 3, 4)}, where="(a*k)%b===0 && a!==b",
       options=["{k}", "{a*k}", "{a*k/b+1}"],
       hints=['왜 어렵지? 놓는 모양이 바뀌어서 헷갈려.', '뭐가 쉽지? 모양이 바뀌어도 구슬 수는 그대로야.', '쉬운 걸로 바꾸자: 먼저 구슬 수 {a} × {k}를 구하고, {b}개씩 묶어.'],
       explain='{a} × {k} = {a*k}개 → {b}개씩 {a*k/b}묶음', write='구슬 수가 그대로라는 생각을 한 줄로 써 봐.'),
])

# =============================== 2학기 ===============================
u = 'e2-four'
unit(u, 2, '네 자리 수', '수와 연산', 'sense', 'base', [
  {"title": "1000 = 100이 10개", "text": "100이 10개 모이면 <strong>1000(천)</strong>. 999 다음 수야."},
  {"title": "자리가 하나 늘었어", "text": "3527 은 1000이 3개, 100이 5개, 10이 2개, 1이 7개. 왼쪽 자리로 갈수록 <strong>10배</strong>씩 커져."},
  {"title": "비교는 높은 자리부터", "text": "천의 자리부터 비교하고, 같으면 백 → 십 → 일 자리로 내려가."},
], ['x.fourDigit'], ['x.fourDigit'], [
  item(u, 'apply', 1, 'base', '1000이 {a}개, 100이 {b}개, 1이 {c}개인 수는?', '{1000*a+100*b+c}', vars={"a": R(1, 9), "b": R(1, 9), "c": R(1, 9)},
       options=["{a}{b}{c}", "{1000*a+100*b+10*c}", "{1000*a+10*b+c}"],
       mech={"title": "숫자 늘어놓기", "steps": ["{a}{b}{c}로 붙여 쓴다", "십의 자리 0을 빠뜨린다"]},
       meaning={"title": "자리 칸 채우기", "steps": ["천 {a} | 백 {b} | 십 0 | 일 {c}", "→ {1000*a+100*b+c}"]}),
  item(u, 'apply', 2, 'base', '{n}에서 100씩 거꾸로 3번 뛰어 세면?', '{n-300}', vars={"n": R(1350, 9800)}, where="floor(n/100)%10>=3",
       options=["{n-3}", "{n-30}", "{n+300}"],
       mech={"title": "하나씩 거꾸로", "steps": ["{n-1}, {n-2} … 하나씩 센다"]},
       meaning={"title": "백의 자리만 줄어", "steps": ["100씩 거꾸로 → 백의 자리 −1", "3번 → −3", "= {n-300}"]}),
  item(u, 'use', 1, 'base', '{n}는 1000원짜리 {a}장, 100원짜리 {b}개, 10원짜리 {c}개를 모았어. 모두 얼마?', '{1000*a+100*b+10*c}원', vars={"n": NAMES, "a": R(1, 5), "b": R(1, 9), "c": R(1, 9)},
       options=["{a+b+c}원", "{100*a+10*b+c}원", "{1000*a+10*b+c}원"], hint='자리마다 몇 개인지', explain='= {1000*a+100*b+10*c}원'),
  item(u, 'use', 2, 'base', '한 묶음에 1000장인 색종이가 {a}묶음, 낱장이 {b}장 있어. 색종이는 모두 몇 장?', '{1000*a+b}', vars={"a": R(2, 8), "b": R(11, 99)},
       options=["{a+b}", "{100*a+b}", "{1000*(a+b)}"], hint='1000장이 {a}묶음', explain='{1000*a} + {b} = {1000*a+b}장'),
  item(u, 'deep', 1, 'base', '천의 자리 숫자가 {a}, 백의 자리 숫자가 {b}인 네 자리 수 중 {a}{b}50보다 크고 {a}{b}60보다 작은 수는 모두 몇 개?', '9', vars={"a": R(1, 9), "b": R(0, 9), "n": NAMES},
       options=["10", "11", "8"],
       hints=['왜 어렵지? 수가 커서 하나씩 쓰기 번거로워.', '뭐가 쉽지? 천·백·십의 자리는 거의 정해져 있어.', '쉬운 걸로 바꾸자: {a}{b}51, {a}{b}52, … 몇 개?'],
       explain='{a}{b}51부터 {a}{b}59까지 → 9개', write='자리를 고정하고 센 방법을 한 줄로 써 봐.'),
])

u = 'e2-times'
unit(u, 2, '곱셈구구', '수와 연산', 'area', 'times', [
  {"title": "단은 뛰어 세기", "text": "5단은 5, 10, 15, 20 … <strong>5씩 커져</strong>. 단마다 그 수만큼 커지는 규칙이야."},
  {"title": "모르는 단은 아는 단으로", "text": "7 × 6 이 생각 안 나면? 7 × 5 = 35 에 7을 하나 더 → 42. 이웃한 곱에서 출발해."},
  {"title": "규칙 기계", "text": "□에 수를 넣으면 ○가 나와. 몇 단일까?", "widget": "ruleMachine", "params": {"k": 4, "m": 0}},
  {"title": "순서를 바꿔도", "text": "3 × 8 = 8 × 3. 직사각형을 돌려 놓은 것과 같아서 곱은 같아."},
], ['ms.timesTable', 'ms.missingFactor', 'yk.commute', 'yk.arrayMul'], ['ms.missingFactor', 'ms.timesTable'], [
  item(u, 'apply', 1, 'times', '{a} × {b} = ?', '{a*b}', vars={"a": R(6, 9), "b": R(6, 9)},
       options=["{a*b-a}", "{a*b+a}", "{a+b}"],
       mech={"title": "처음부터 외우기", "steps": ["{a}단을 처음부터 외워 내려간다"]},
       meaning={"title": "아는 곱에서 출발", "steps": ["{a} × 5 = {a*5}", "{b} − 5 = {b-5}번 더 → {a} × {b-5} = {a*(b-5)}", "{a*5} + {a*(b-5)} = {a*b}"]}),
  item(u, 'apply', 2, 'times', '{a} × □ = {a*b}', '{b}', vars={"a": R(3, 9), "b": R(2, 9)},
       options=["{b+1}", "{a*b-a}", "{a}"],
       mech={"title": "아무 수나 넣어 보기", "steps": ["1부터 차례로 넣어 본다"]},
       meaning={"title": "{a}씩 몇 번", "steps": ["{a}씩 뛰어 세어 {a*b}까지", "{b}번 → □ = {b}"]}),
  item(u, 'use', 1, 'times', '{n}네 반 학생이 한 줄에 {a}명씩 {b}줄로 앉았어. 모두 몇 명?', '{a*b}', vars={"n": NAMES, "a": R(3, 9), "b": R(3, 9)},
       options=["{a+b}", "{a*b+b}", "{a*(b-1)}"], hint='{a}명씩 {b}줄', explain='{a} × {b} = {a*b}명'),
  item(u, 'use', 2, 'times', '문어 {k}마리와 오징어 {m}마리의 다리는 모두 몇 개? (문어 다리 8개, 오징어 다리 10개)', '{8*k+10*m}', vars={"k": R(1, 5), "m": R(1, 3)},
       options=["{8*(k+m)}", "{k+m}", "{18*(k+m)}"], hint='따로 곱한 다음 더해.', explain='8 × {k} + 10 × {m} = {8*k+10*m}개'),
  item(u, 'deep', 1, 'times', '어떤 수에 {a}를 곱해야 할 것을 잘못하여 {a}를 더했더니 {a+b}가 되었어. 바르게 계산하면?', '{a*b}', vars={"a": R(3, 9), "b": R(3, 9)}, where="a!==b",
       options=["{a+b}", "{a*b+a}", "{b}"],
       hints=['왜 어렵지? 어떤 수를 몰라.', '뭐가 쉽지? 더한 것을 거꾸로 빼면 어떤 수가 나와.', '쉬운 걸로 바꾸자: 어떤 수 = {a+b} − {a}, 그다음 × {a}.'],
       explain='어떤 수 = {a+b} − {a} = {b}, 바른 값 = {b} × {a} = {a*b}', write='어떤 수를 거꾸로 찾은 방법을 한 줄로 써 봐.'),
])

u = 'e2-len2'
unit(u, 2, '길이 재기 (2)', '측정', 'sense', 'base', [
  {"title": "100cm = 1m", "text": "1cm가 100개 모이면 <strong>1m</strong>. 교실 문 높이, 칠판 길이처럼 긴 것은 m로 재."},
  {"title": "m와 cm 함께 쓰기", "text": "135cm = 1m 35cm. <strong>100cm씩 묶으면</strong> m가 돼."},
  {"title": "같은 단위끼리", "text": "1m 20cm + 2m 50cm 는 m는 m끼리 3m, cm는 cm끼리 70cm → 3m 70cm."},
], ['x.mCm', 'x.cmRuler'], ['x.mCm'], [
  item(u, 'apply', 1, 'base', '{m}m {c}cm는 몇 cm?', '{100*m+c}', vars={"m": R(1, 5), "c": R(5, 95)},
       options=["{m}{c}", "{10*m+c}", "{m+c}"],
       mech={"title": "숫자 붙여 쓰기", "steps": ["{m}과 {c}를 이어 쓴다", "c가 한 자리면 자리가 어긋난다"]},
       meaning={"title": "1m = 100cm", "steps": ["{m}m = {100*m}cm", "+ {c}cm", "= {100*m+c}cm"]}),
  item(u, 'apply', 2, 'base', '{a}m {b}cm + {c}m {d}cm = ?', '{a+c}m {b+d}cm', vars={"a": R(1, 4), "b": R(10, 50), "c": R(1, 4), "d": R(10, 45)}, where="b+d<100",
       options=["{a+c+1}m {b+d}cm", "{a+b}m {c+d}cm", "{a+c}m {b+d+10}cm"],
       mech={"title": "모두 cm로 바꿔 더하기", "steps": ["{100*a+b} + {100*c+d}", "수가 커서 실수하기 쉽다"]},
       meaning={"title": "같은 단위끼리", "steps": ["m끼리 {a} + {c} = {a+c}", "cm끼리 {b} + {d} = {b+d}", "→ {a+c}m {b+d}cm"]}),
  item(u, 'use', 1, 'base', '{n}의 키는 {h}cm야. 몇 m 몇 cm일까?', '1m {h-100}cm', vars={"n": NAMES, "h": R(115, 145)},
       options=["{h}m", "11m {h-110}cm", "1m {h}cm"], hint='100cm = 1m', explain='{h}cm = 1m {h-100}cm'),
  item(u, 'use', 2, 'base', '줄 {a}m {b}cm에서 {c}cm를 잘라 썼어. 남은 줄은?', '{a}m {b-c}cm', vars={"a": R(1, 5), "b": R(40, 90), "c": R(10, 35)},
       options=["{a-1}m {b-c}cm", "{a}m {b+c}cm", "{a}m {c}cm"], hint='cm끼리 빼.', explain='{b} − {c} = {b-c}cm → {a}m {b-c}cm'),
  item(u, 'deep', 1, 'base', '{k}명이 양팔을 벌려 한 줄로 섰더니 {L}cm였어. 모두 양팔 길이가 같다면 한 사람의 양팔 길이는 몇 m 몇 cm?', '1m {L/k-100}cm', vars={"k": R(2, 5), "p": R(105, 140)}, calc={"L": "k*p"},
       options=["{L/k}m", "{k}m {L/k-100}cm", "1m {L/k-90}cm"],
       hints=['왜 어렵지? 여러 사람의 길이를 합친 것만 알려 줬어.', '뭐가 쉽지? 똑같이 나누면 한 사람 길이가 나와.', '쉬운 걸로 바꾸자: {L} ÷ {k}cm를 구하고 m와 cm로 바꿔.'],
       explain='{L} ÷ {k} = {L/k}cm = 1m {L/k-100}cm', write='먼저 cm로 나눈 다음 바꾼 생각을 한 줄로 써 봐.'),
])

u = 'e2-clock'
unit(u, 2, '시각과 시간', '측정', 'change', 'base', [
  {"title": "짧은바늘은 시, 긴바늘은 분", "text": "긴바늘이 숫자 1을 가리키면 5분, 2면 10분 … 숫자 한 칸이 <strong>5분</strong>이야. 작은 눈금 한 칸은 1분."},
  {"title": "60분 = 1시간", "text": "긴바늘이 한 바퀴 돌면 60분 = 1시간. 짧은바늘은 숫자 한 칸 움직여."},
  {"title": "하루·일주일·1년", "text": "하루 = 24시간(오전 12시간 + 오후 12시간), 1주일 = 7일, 1년 = 12개월."},
], ['x.clockRead', 'x.timeAfter'], ['x.timeAfter', 'x.clockRead'], [
  item(u, 'apply', 1, 'base', '긴바늘이 숫자 {k}을 가리키면 몇 분일까?', '{5*k}분', vars={"k": R(1, 11)},
       options=["{k}분", "{5*k+5}분", "{10*k}분"],
       mech={"title": "숫자 그대로 읽기", "steps": ["숫자 {k} → {k}분이라고 읽는다"]},
       meaning={"title": "숫자 한 칸 = 5분", "steps": ["긴바늘 숫자 1 = 5분", "{k}칸 → 5 × {k}", "= {5*k}분"]}),
  item(u, 'apply', 2, 'base', '{h}시 {m}분에서 1시간 뒤는?', '{h+1}시 {m}분', vars={"h": R(1, 10), "m": P(10, 15, 20, 25, 30, 35, 40, 45, 50)},
       options=["{h}시 {m+10 > 59 ? 5 : m+10}분", "{h+1}시 {m+10 > 59 ? 5 : m+10}분", "{h+2}시 {m}분"],
       mech={"title": "분을 60 더하기", "steps": ["{m} + 60 = {m+60}분이라고 쓴다"]},
       meaning={"title": "긴바늘 한 바퀴", "steps": ["1시간 = 긴바늘 한 바퀴", "분은 그대로, 시만 +1", "→ {h+1}시 {m}분"]}),
  item(u, 'use', 1, 'base', '{n}는 {h}시 {m}분에 숙제를 시작해서 {d}분 동안 했어. 끝난 시각은?', '{h}시 {m+d}분', vars={"n": NAMES, "h": R(2, 8), "m": P(5, 10, 15, 20, 25), "d": P(10, 15, 20, 25, 30)}, where="m+d<60",
       options=["{h+1}시 {m+d}분", "{h}시 {m+d+5}분", "{h}시 {d}분"], hint='분끼리 더해.', explain='{m} + {d} = {m+d}분 → {h}시 {m+d}분'),
  item(u, 'use', 2, 'base', '{n}네 가족 여행은 {w}주일이야. 며칠일까?', '{7*w}일', vars={"w": R(2, 5), "n": NAMES},
       options=["{w+7}일", "{10*w}일", "{7*w-1}일"], hint='1주일 = 7일', explain='7 × {w} = {7*w}일'),
  item(u, 'deep', 1, 'base', '오늘이 {d}일 {day}요일이야. {d+7*k+s}일은 무슨 요일일까?', '{ans}요일', vars={"d": R(1, 8), "i": R(0, 6), "k": R(1, 2), "s": R(1, 5)},
       calc={"day": "['월','화','수','목','금','토','일'][i]", "ans": "['월','화','수','목','금','토','일'][(i+s)%7]", "o1": "['월','화','수','목','금','토','일'][(i+s+1)%7]", "o2": "['월','화','수','목','금','토','일'][(i+s+6)%7]"},
       options=["{o1}요일", "{o2}요일", "{day}요일"],
       hints=['왜 어렵지? 날짜가 많이 떨어져 있어서 하나씩 세기 힘들어.', '뭐가 쉽지? 7일마다 같은 요일이 돌아와.', '쉬운 걸로 바꾸자: {d+7*k}일은 {day}요일, 거기서 {s}일 더 가.'],
       explain='{d}일 → {d+7*k}일({k}주 뒤, 같은 {day}요일) → {s}일 뒤 {ans}요일', write='7일마다 같은 요일을 이용한 생각을 한 줄로 써 봐.'),
])

u = 'e2-table'
unit(u, 2, '표와 그래프', '자료와 가능성', 'logic', 'picture', [
  {"title": "표로 정리", "text": "조사한 내용을 표로 만들면 <strong>항목마다 몇 개인지, 모두 몇 개인지</strong> 한눈에 보여."},
  {"title": "○로 그래프 그리기", "text": "칸마다 ○를 하나씩 그리면 어느 것이 가장 많은지 길이로 비교할 수 있어."},
  {"title": "표와 그래프 비교", "text": "표는 정확한 수, 그래프는 많고 적음을 보기 좋아. 둘 다 쓰면 더 잘 보여."},
], ['x.tableTotal', 'x.classifyCount'], ['x.tableTotal'], [
  item(u, 'apply', 1, 'picture', '좋아하는 과일을 조사했어. 사과 {a}명, 배 {b}명, 귤 {c}명이야. 조사한 학생은 모두 몇 명?', '{a+b+c}', vars={"a": R(2, 9), "b": R(2, 9), "c": R(2, 9)},
       options=["{a+b}", "{a+b+c+1}", "{max(a,b,c)}"],
       mech={"title": "처음부터 다시 세기", "steps": ["조사한 쪽지를 처음부터 센다"]},
       meaning={"title": "표의 합계", "steps": ["항목별 수를 더해", "{a} + {b} + {c} = {a+b+c}"]}),
  item(u, 'apply', 2, 'picture', '○ 그래프에서 운동장 놀이는 ○ {a}개, 교실 놀이는 ○ {b}개야. 어느 쪽이 몇 명 더 많을까?', '{a>b ? "운동장" : "교실"} 놀이, {abs(a-b)}명', vars={"a": R(3, 9), "b": R(3, 9)}, where="a!==b",
       options=["{a>b ? '교실' : '운동장'} 놀이, {abs(a-b)}명", "{a>b ? '운동장' : '교실'} 놀이, {a+b}명", "{a>b ? '운동장' : '교실'} 놀이, {abs(a-b)+1}명"],
       mech={"title": "숫자로 다시 세기", "steps": ["○를 하나씩 세어 비교한다"]},
       meaning={"title": "길이 비교", "steps": ["더 긴 쪽이 더 많아", "차이 = {max(a,b)} − {min(a,b)}", "= {abs(a-b)}명"]}),
  item(u, 'use', 1, 'picture', '{n}네 반 {N}명이 좋아하는 색을 조사했어. 빨강 {a}명, 파랑 {b}명, 나머지는 노랑이야. 노랑은 몇 명?', '{N-a-b}', vars={"n": NAMES, "a": R(3, 9), "b": R(3, 9), "c": R(2, 8)}, calc={"N": "a+b+c"},
       options=["{a+b}", "{N-a}", "{N-a-b+1}"], hint='전체에서 빼.', explain='{N} − {a} − {b} = {N-a-b}명'),
  item(u, 'use', 2, 'picture', '표에서 가장 많은 항목이 {a}명, 가장 적은 항목이 {b}명이야. ○ 그래프를 그리려면 세로 칸은 적어도 몇 칸 필요할까?', '{a}', vars={"a": R(6, 12), "b": R(1, 5)},
       options=["{b}", "{a+b}", "{a-b}"], hint='가장 많은 항목까지 다 그려야 해.', explain='가장 많은 {a}명 → {a}칸'),
  item(u, 'deep', 1, 'picture', '좋아하는 동물을 조사했더니 강아지가 고양이보다 {d}명 많고, 둘을 합하면 {s}명이야. 강아지를 좋아하는 학생은 몇 명?', '{(s+d)/2}', vars={"c": R(3, 9), "d": R(1, 6)}, calc={"s": "2*c+d"},
       options=["{(s-d)/2}", "{s-d}", "{d}"],
       hints=['왜 어렵지? 강아지와 고양이 수를 하나도 안 알려 줬어.', '뭐가 쉽지? 강아지에서 {d}명을 빼면 고양이와 같아져.', '쉬운 걸로 바꾸자: ({s} − {d}) ÷ 2 = 고양이, 거기에 {d}를 더해.'],
       explain='고양이 ({s} − {d}) ÷ 2 = {(s-d)/2}명 → 강아지 {(s-d)/2} + {d} = {(s+d)/2}명', write='똑같이 맞춘 다음 나눈 생각을 한 줄로 써 봐.'),
])

u = 'e2-rule'
unit(u, 2, '규칙 찾기', '변화와 관계', 'change', 'diff', [
  {"title": "되풀이되는 규칙", "text": "●○●○●○ 처럼 같은 묶음이 되풀이되면, 묶음 하나만 찾으면 다음이 보여."},
  {"title": "늘어나는 규칙", "text": "2, 4, 6, 8 … 처럼 일정하게 늘어나면 <strong>얼마씩</strong> 늘어나는지 찾아.", "widget": "ruleMachine", "params": {"k": 2, "m": 0}},
  {"title": "곱셈표의 규칙", "text": "곱셈표에서 5단은 5씩 커지고, 대각선으로 접으면 같은 수끼리 만나(3 × 4 = 4 × 3)."},
], ['yk.nextInPattern', 'yk.growBy', 'yk.nthTerm'], ['yk.nextInPattern', 'yk.growBy'], [
  item(u, 'apply', 1, 'diff', '{a}, {a+d}, {a+2*d}, {a+3*d}, □. □에 들어갈 수는?', '{a+4*d}', vars={"a": R(1, 20), "d": R(2, 9)},
       options=["{a+3*d+1}", "{a+5*d}", "{a+4*d+d}"],
       mech={"title": "느낌으로 짐작", "steps": ["다음 수를 짐작해서 쓴다"]},
       meaning={"title": "얼마씩?", "steps": ["이웃한 두 수의 차 = {d}", "{a+3*d} + {d}", "= {a+4*d}"]}),
  item(u, 'apply', 2, 'diff', '{p}이 되풀이되는 규칙이야. {k}번째 모양은?', '{ans}', vars={"i": R(0, 2), "k": R(7, 20)}, calc={"p": "['●○','●○○','▲■●'][i]", "len": "[2,3,3][i]", "ans": "[['●','○'],['●','○','○'],['▲','■','●']][i][(k-1)%[2,3,3][i]]", "o1": "[['○','●'],['○','●','●'],['■','●','▲']][i][(k-1)%[2,3,3][i]]"},
       options=["{o1}", "★"],
       mech={"title": "모두 그려 보기", "steps": ["{k}번째까지 다 그린다", "오래 걸린다"]},
       meaning={"title": "묶음으로 나누기", "steps": ["한 묶음 = {len}개", "{k}번째 → 묶음 안에서 {(k-1)%len+1}번째", "→ {ans}"]}),
  item(u, 'use', 1, 'diff', '{n}는 첫날 줄넘기를 {a}번 하고 날마다 {d}번씩 늘렸어. 5번째 날에는 몇 번?', '{a+4*d}', vars={"n": NAMES, "a": R(10, 30), "d": R(2, 10)},
       options=["{a+5*d}", "{a*5}", "{a+3*d}"], hint='첫날에서 5번째 날까지 몇 번 늘었지?', explain='{a} + {d} × 4 = {a+4*d}번'),
  item(u, 'use', 2, 'diff', '곱셈표 {a}단에서 이웃한 두 수의 차는?', '{a}', vars={"a": R(2, 9)},
       options=["{a+1}", "1", "{2*a}"], hint='{a}단은 {a}씩 커져.', explain='{a}단은 {a}씩 커지니까 차는 {a}'),
  item(u, 'deep', 1, 'diff', '바둑돌을 첫째 {a}개, 둘째 {a+d}개, 셋째 {a+2*d}개 … 놓았어. 몇 번째에 처음으로 {T}개보다 많아질까?', '{ans}번째', vars={"a": R(1, 5), "d": R(2, 5), "T": R(25, 45)}, calc={"ans": "floor((T-a)/d)+2"},
       options=["{ans-1}번째", "{ans+1}번째", "{floor(T/d)}번째"],
       hints=['왜 어렵지? 몇 번째인지 끝까지 세어 봐야 할 것 같아.', '뭐가 쉽지? 한 번에 {d}개씩 늘어나는 건 늘 같아.', '쉬운 걸로 바꾸자: {a}에서 {T}까지 {d}씩 몇 번 늘어나야 넘을까?'],
       explain='{a}, {a+d}, {a+2*d}, … 에서 {T}를 처음 넘는 것은 {ans}번째', write='{d}씩 늘어나는 걸 이용한 생각을 한 줄로 써 봐.'),
])
grades = {"grade": "e2", "name": "2학년", "terms": TERMS}
def dump(path, obj):
    with open(os.path.join(V, path), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write('\n')
dump('grades/e2.json', grades)
for un in UNITS:
    dump(f'units/{un["id"]}.json', un)
    dump(f'bank/{un["id"]}.json', {"unit": un["id"], "items": BANK[un["id"]]})
print('단원', len(UNITS), '문항', sum(len(v) for v in BANK.values()))
