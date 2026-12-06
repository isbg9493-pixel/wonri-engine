# 3학년 수학 원정 12단원(교과 단원 지도) 만들기: grades/e3.json + units/e3-*.json + bank/e3-*.json
# 실행: python3 tools/make-e3.py && node tools/check-bank.mjs   (여기를 고치고 다시 실행한다)
# 단원 순서는 2022 개정 3~4학년군 성취기준을 3학년 1·2학기로 나눈 흔한 배치. 검정 교과서마다 순서가 조금 다를 수 있다(교사 화면에서 맞춰 쓰기).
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
    u = {"id": uid, "subject": "math", "grade": "e3", "term": term, "title": title, "area": area, "standards": [], "line": line, "tool": tool,
         "didim": {"slides": slides}, "apply": {"from": "bank", "n": 2}, "drill": {"types": drill, "n": 10, "pass": 8},
         "use": {"from": "bank", "gen": use_gen, "n": 5, "pass": 4}, "deep": {"from": "bank", "n": 1}}
    UNITS.append(u); BANK[uid] = items; TERMS[str(term)].append(uid)

# =============================== 1학기 ===============================
u = 'e3-addsub'
unit(u, 1, '덧셈과 뺄셈', '수와 연산', 'sense', 'base', [
  {"title": "자리끼리", "text": "세 자리 수의 덧셈·뺄셈은 <strong>백은 백끼리, 십은 십끼리, 일은 일끼리</strong>. 10이 넘으면 윗자리로 올리고, 모자라면 윗자리에서 빌려 와."},
  {"title": "가까운 몇백으로", "text": "398 + 256 은 398을 400으로 보면 400 + 256 = 656, 2를 더 더했으니 빼서 <strong>654</strong>. 어림하는 눈이 계산을 쉽게 해."},
  {"title": "어림해 보기", "text": "수를 가까운 몇십·몇백으로 어림해 봐.", "widget": "roundGate", "params": {"n": 398, "unit": 100}},
], ['ms.add3d', 'x.sub3d', 'x.addNear'], ['x.sub3d', 'x.addNear'], [
  item(u, 'apply', 1, 'easyNum', '{a} + {b} = ?', '{a+b}', vars={"h": R(2, 8), "d": R(1, 3), "b": R(121, 487)}, calc={"a": "h*100-d"},
       options=["{a+b+d}", "{h*100+b}", "{a+b-10}"],
       mech={"title": "세로셈 받아올림", "steps": ["일의 자리부터 더하고 받아올림을 두 번 한다", "받아올림을 빠뜨리기 쉽다"]},
       meaning={"title": "가까운 몇백으로", "steps": ["{a}는 {h*100}보다 {d} 작아", "{h*100} + {b} = {h*100+b}", "더 더한 {d}를 빼면 {a+b}"]}),
  item(u, 'apply', 2, 'base', '{a} − {b} = ?', '{a-b}', vars={"a": R(402, 905), "b": R(118, 389)}, where="a%10<b%10 && floor(a/10)%10<=floor(b/10)%10",
       options=["{a-b+100}", "{a-b+10}", "{a-b-10}"],
       mech={"title": "큰 수에서 작은 수 빼기", "steps": ["일의 자리 {a%10} − {b%10}이 안 되니 {b%10} − {a%10}로 바꿔 뺀다", "→ 틀린 답"]},
       meaning={"title": "윗자리에서 10 빌려 오기", "steps": ["십의 자리 1을 일의 자리 10으로", "{10+a%10} − {b%10}, 이어서 십·백 자리", "= {a-b}"]}),
  item(u, 'use', 1, 'base', '{n}네 학교 학생은 {a}명이고, 그중 {b}명이 운동장에 나갔어. 교실에 남은 학생은 몇 명?', '{a-b}', vars={"n": NAMES, "a": R(320, 780), "b": R(125, 298)},
       options=["{a+b}", "{a-b+10}", "{a-b-100}"], hint='전체에서 나간 학생을 빼.', explain='{a} − {b} = {a-b}명'),
  item(u, 'use', 2, 'easyNum', '{n}는 {a}원짜리 공책과 {b}원짜리 연필을 샀어. 모두 얼마일까?', '{a+b}원', vars={"n": NAMES, "h": R(3, 8), "d": P(10, 20, 50), "b": R(15, 45)}, calc={"a": "h*100-d", "b": "b*10"},
       options=["{a+b+100}원", "{h*100+b}원", "{a+b-10}원"], hint='{a}원을 {h*100}원으로 생각하면 쉬워.', explain='{h*100} + {b} − {d} = {a+b}원'),
  item(u, 'deep', 1, 'base', '어떤 수에 {b}를 더해야 할 것을 잘못하여 뺐더니 {a}가 되었어. 바르게 계산하면 얼마?', '{a+2*b}', vars={"a": R(120, 350), "b": R(118, 298)},
       options=["{a+b}", "{a}", "{a+2*b+100}"],
       hints=['왜 어렵지? 어떤 수를 몰라.', '뭐가 쉽지? 뺀 것을 거꾸로 더하면 어떤 수가 나와.', '쉬운 걸로 바꾸자: 어떤 수 = {a} + {b}, 그다음 + {b}.'],
       explain='어떤 수 = {a} + {b} = {a+b}, 바른 값 = {a+b} + {b} = {a+2*b}', write='거꾸로 가서 어떤 수를 찾은 방법을 한 줄로 써 봐.'),
])

u = 'e3-plane'
unit(u, 1, '평면도형', '도형', 'shape', 'sameShape', [
  {"title": "곧은 선 세 가지", "text": "양쪽 끝이 있으면 <strong>선분</strong>, 한쪽으로 끝없이 늘이면 <strong>반직선</strong>, 양쪽으로 끝없이 늘이면 <strong>직선</strong>."},
  {"title": "각과 직각", "text": "한 점에서 그은 반직선 두 개가 <strong>각</strong>. 종이를 반듯하게 두 번 접으면 생기는 각이 <strong>직각</strong>이야."},
  {"title": "직각으로 나누기", "text": "네 각이 모두 직각이면 <strong>직사각형</strong>, 그중 네 변의 길이까지 같으면 <strong>정사각형</strong>. 정사각형도 직사각형이야!"},
], ['x.lineKind', 'x.rectSquare'], ['x.rectSquare', 'x.lineKind'], [
  item(u, 'apply', 1, 'sameShape', '{n}가 종이에 점 {k}개를 찍었어. 이 가운데 두 점을 이어 그을 수 있는 선분은 모두 몇 개? (세 점이 한 줄에 있지 않아)', '{k*(k-1)/2}', vars={"n": NAMES, "k": R(3, 6)},
       options=["{k}", "{k*(k-1)}", "{k-1}"],
       mech={"title": "그려서 세기", "steps": ["선분을 하나씩 긋는다", "같은 선분을 두 번 세거나 빠뜨린다"]},
       meaning={"title": "점마다 차례로", "steps": ["첫 점에서 {k-1}개, 다음 점에서 {k-2}개 …", "이미 그은 건 다시 안 세기", "= {k*(k-1)/2}개"]}),
  item(u, 'apply', 2, 'sameShape', '네 각이 모두 직각이고 네 변의 길이가 모두 {a}cm인 사각형의 네 변의 길이의 합은?', '{4*a}', vars={"a": R(3, 15)},
       options=["{2*a}", "{a+4}", "{3*a}"],
       mech={"title": "자로 하나씩", "steps": ["네 변을 다 재서 더한다"]},
       meaning={"title": "정사각형 = 같은 변 4개", "steps": ["네 변이 모두 {a}cm", "{a} × 4 = {4*a}cm"]}),
  item(u, 'use', 1, 'sameShape', '{n}가 가로 {a}cm, 세로 {b}cm인 직사각형 종이를 잘라 가장 큰 정사각형을 만들려고 해. 정사각형의 한 변은 몇 cm?', '{min(a,b)}', vars={"n": NAMES, "a": R(5, 15), "b": R(5, 15)}, where="a!==b",
       options=["{max(a,b)}", "{a+b}", "{abs(a-b)}"], hint='짧은 변보다 긴 정사각형은 들어가지 않아.', explain='짧은 변 {min(a,b)}cm에 맞춰야 해'),
  item(u, 'use', 2, 'sameShape', '직사각형 {k}개와 직각삼각형 {m}개가 있어. 직각은 모두 몇 개?', '{4*k+m}', vars={"k": R(2, 5), "m": R(1, 5)},
       options=["{k+m}", "{4*(k+m)}", "{4*k}"], hint='직사각형 하나에 직각 4개, 직각삼각형 하나에 1개.', explain='{k} × 4 + {m} × 1 = {4*k+m}개'),
  item(u, 'deep', 1, 'sameShape', '한 변이 1cm인 정사각형을 가로 {a}칸, 세로 {b}칸으로 붙여 만든 직사각형에서 찾을 수 있는 크고 작은 정사각형은 모두 몇 개?', '{c}', vars={"a": R(2, 4), "b": R(2, 3)}, where="a>=b", calc={"c": "a*b + (a-1)*(b-1) + (b>=3 ? (a-2)*(b-2) : 0)"},
       options=["{a*b}", "{c+1}", "{a*b+1}"],
       hints=['왜 어렵지? 크기가 다른 정사각형이 섞여 있어서 빠뜨리기 쉬워.', '뭐가 쉽지? 크기별로 나눠서 세면 빠뜨리지 않아.', '쉬운 걸로 바꾸자: 1칸짜리 몇 개? 2×2칸짜리 몇 개? 3×3칸짜리는?'],
       explain='1칸 {a*b}개 + 2×2 {(a-1)*(b-1)}개{b>=3 ? " + 3×3 " + (a-2)*(b-2) + "개" : ""} = {c}개', write='크기별로 나눠 센 방법을 한 줄로 써 봐.'),
])

u = 'e3-div'
unit(u, 1, '나눗셈', '수와 연산', 'relation', 'split', [
  {"title": "똑같이 나누기", "text": "사탕 12개를 3명이 <strong>똑같이 나누면</strong> 한 명에 4개 → 12 ÷ 3 = 4."},
  {"title": "몇 묶음?", "text": "사탕 12개를 3개씩 <strong>묶으면</strong> 4묶음 → 이것도 12 ÷ 3 = 4. 두 가지 뜻이 같은 식이 돼."},
  {"title": "곱셈 거꾸로", "text": "12개를 직사각형으로 늘어놓아 봐. 3줄이면 한 줄에 몇 개?", "widget": "rectBuild", "params": {"n": 12}},
  {"title": "몫은 구구단으로", "text": "□ × 3 = 12 의 □가 12 ÷ 3 의 몫. 나눗셈은 <strong>곱셈을 거꾸로</strong> 하는 거야."},
], ['yk.divShare', 'yk.divGroups', 'yk.mulDivPair', 'ms.divide'], ['yk.divShare', 'yk.divGroups'], [
  item(u, 'apply', 1, 'split', '{N} ÷ {d} = ?', '{q}', vars={"d": R(3, 9), "q": R(3, 9)}, calc={"N": "d*q"},
       options=["{q+1}", "{N-d}", "{d}"],
       mech={"title": "하나씩 나눠 주기", "steps": ["{N}개를 한 개씩 {d}명에게 돌린다", "오래 걸린다"]},
       meaning={"title": "곱셈 거꾸로", "steps": ["{d} × □ = {N}", "{d}단에서 {N} 찾기", "□ = {q}"]}),
  item(u, 'apply', 2, 'split', '{t} {N}개를 {d}개씩 담으면 몇 봉지?', '{q}', vars={"t": P("귤", "쿠키", "구슬"), "d": R(3, 9), "q": R(3, 9)}, calc={"N": "d*q"},
       options=["{q+1}", "{d}", "{N+d}"],
       mech={"title": "빼고 또 빼기", "steps": ["{N} − {d} − {d} − … 몇 번?", "횟수를 헷갈린다"]},
       meaning={"title": "몇 묶음 = 나눗셈", "steps": ["{d}개씩 묶기 = {N} ÷ {d}", "{d} × {q} = {N}", "→ {q}봉지"]}),
  item(u, 'use', 1, 'split', '{n}네 모둠 {d}명이 색종이 {N}장을 똑같이 나눠 가졌어. 한 명은 몇 장?', '{q}', vars={"n": NAMES, "d": R(3, 6), "q": R(4, 9)}, calc={"N": "d*q"},
       options=["{q+1}", "{N-d}", "{d}"], hint='{d} × □ = {N}', explain='{N} ÷ {d} = {q}장'),
  item(u, 'use', 2, 'split', '의자 {N}개를 한 줄에 {d}개씩 놓으면 몇 줄이 될까?', '{q}', vars={"d": R(4, 9), "q": R(3, 9)}, calc={"N": "d*q"},
       options=["{q+1}", "{q-1}", "{d}"], hint='{d}개씩 묶어 봐.', explain='{N} ÷ {d} = {q}줄'),
  item(u, 'deep', 1, 'split', '어떤 수를 {a}로 나누었더니 몫이 {b}였어. 어떤 수를 {b}로 나누면 몫은?', '{a}', vars={"a": R(3, 9), "b": R(2, 9)}, where="a!==b",
       options=["{b}", "{a*b}", "{a+1}"],
       hints=['왜 어렵지? 어떤 수를 몰라.', '뭐가 쉽지? 나눗셈을 곱셈으로 바꾸면 어떤 수가 보여.', '쉬운 걸로 바꾸자: 어떤 수 = {a} × {b}, 그다음 ÷ {b}.'],
       explain='어떤 수 = {a} × {b} = {a*b}, {a*b} ÷ {b} = {a}', write='곱셈으로 바꿔 생각한 방법을 한 줄로 써 봐.'),
])

u = 'e3-mul'
unit(u, 1, '곱셈', '수와 연산', 'area', 'split', [
  {"title": "같은 묶음이 몇 번", "text": "23 × 3 은 23이 3번. 23을 <strong>20과 3으로 쪼개면</strong> 20 × 3 + 3 × 3 = 60 + 9 = 69."},
  {"title": "직사각형으로 보기", "text": "곱은 직사각형 넓이처럼 보여. 12개를 여러 모양으로 늘어놓아 봐.", "widget": "rectBuild", "params": {"n": 24}},
  {"title": "올림이 있으면", "text": "47 × 3 = 40 × 3 + 7 × 3 = 120 + 21 = 141. 쪼개서 곱한 다음 더하면 올림도 저절로 처리돼."},
], ['ms.mul2x1', 'x.mul3x1'], ['ms.mul2x1'], [
  item(u, 'apply', 1, 'split', '{a} × {b} = ?', '{a*b}', vars={"a": R(13, 49), "b": R(3, 9)}, where="(a%10)*b>=10",
       options=["{floor(a/10)*10*b+(a%10)*b%10}", "{a*b+10}", "{a+b}"],
       mech={"title": "세로셈 올림", "steps": ["일의 자리 {a%10} × {b} = {(a%10)*b}, 올림 기억", "올림을 빠뜨리기 쉽다"]},
       meaning={"title": "쪼개서 곱하기", "steps": ["{a} = {floor(a/10)*10} + {a%10}", "{floor(a/10)*10*b} + {(a%10)*b}", "= {a*b}"]}),
  item(u, 'apply', 2, 'split', '{a}0 × {b} = ?', '{a*b*10}', vars={"a": R(2, 9), "b": R(2, 9)},
       options=["{a*b}", "{a*b*100}", "{a*b*10+10}"],
       mech={"title": "그대로 세로셈", "steps": ["{a}0을 위, {b}를 아래 쓰고 계산"]},
       meaning={"title": "10이 몇 개", "steps": ["{a}0은 10이 {a}개", "× {b} → 10이 {a*b}개", "= {a*b*10}"]}),
  item(u, 'use', 1, 'split', '{n}네 반 학생들이 한 줄에 {a}명씩 {b}줄로 섰어. 모두 몇 명?', '{a*b}', vars={"n": NAMES, "a": R(12, 25), "b": R(3, 6)},
       options=["{a+b}", "{a*b+a}", "{a*(b-1)}"], hint='{a}명이 {b}번', explain='{a} × {b} = {a*b}명'),
  item(u, 'use', 2, 'split', '한 상자에 {a}개씩 든 초콜릿 {b}상자 가운데 {c}개를 먹었어. 남은 초콜릿은?', '{a*b-c}', vars={"a": R(12, 36), "b": R(3, 8), "c": R(5, 30)}, where="c<a*b",
       options=["{a*b}", "{a*b+c}", "{a*(b-1)}"], hint='먼저 모두 몇 개인지 구해.', explain='{a} × {b} − {c} = {a*b-c}개'),
  item(u, 'deep', 1, 'split', '숫자 카드 {x}, {y}, {z}를 한 번씩 써서 (두 자리 수) × (한 자리 수)를 만들어. 곱이 가장 클 때의 곱은?', '{best}', vars={"x": R(2, 9), "y": R(2, 9), "z": R(2, 9)}, where="x!==y && y!==z && x!==z",
       calc={"best": "max(x*(10*y+z),x*(10*z+y),y*(10*x+z),y*(10*z+x),z*(10*x+y),z*(10*y+x))", "low": "min(x*(10*y+z),x*(10*z+y),y*(10*x+z),y*(10*z+x),z*(10*x+y),z*(10*y+x))"},
       options=["{low}", "{best-1}", "{best+10}"],
       hints=['왜 어렵지? 만들 수 있는 곱셈이 여러 개야.', '뭐가 쉽지? 가장 큰 숫자를 어디에 두느냐가 가장 중요해.', '쉬운 걸로 바꾸자: 가장 큰 숫자를 곱하는 수(한 자리)에 둔 것과 십의 자리에 둔 것을 비교해.'],
       explain='여러 경우를 비교하면 가장 큰 곱은 {best}', write='어떤 숫자를 어디에 두었는지, 왜 그런지 한 줄로 써 봐.'),
])

u = 'e3-lentime'
unit(u, 1, '길이와 시간', '측정', 'sense', 'base', [
  {"title": "단위는 기준 하나", "text": "1cm를 10칸으로 나눈 한 칸이 <strong>1mm</strong>. 1m가 1000개 모이면 <strong>1km</strong>. 큰 단위 하나 = 작은 단위 몇 개인지만 알면 바꿀 수 있어."},
  {"title": "시간은 60씩", "text": "1분 = 60초, 1시간 = 60분. 시간 계산은 10이 아니라 <strong>60이 넘을 때</strong> 올리고, 모자라면 60을 빌려 와."},
  {"title": "같은 단위끼리", "text": "길이도 시간도 <strong>같은 단위끼리</strong> 더하고 빼. km는 km끼리, m는 m끼리."},
], ['x.lenConvert', 'x.timeAdd', 'x.timeSub'], ['x.timeAdd', 'x.lenConvert'], [
  item(u, 'apply', 1, 'base', '{a}분 {b}초 + {c}분 {e}초 = ?', '{a+c+1}분 {b+e-60}초', vars={"a": R(1, 8), "b": R(25, 55), "c": R(1, 8), "e": R(25, 55)}, where="b+e>60",
       options=["{a+c}분 {b+e}초", "{a+c}분 {b+e-60}초", "{a+c+1}분 {b+e-50}초"],
       mech={"title": "그대로 더하기", "steps": ["초끼리 {b} + {e} = {b+e}", "{b+e}초로 그냥 둔다"]},
       meaning={"title": "60초 = 1분", "steps": ["초끼리 {b+e}초 = 1분 {b+e-60}초", "분끼리 {a} + {c} + 1", "= {a+c+1}분 {b+e-60}초"]}),
  item(u, 'apply', 2, 'base', '{a}km {b}m + {c}km {e}m = ?', '{a+c+1}km {b+e-1000}m', vars={"a": R(1, 5), "b": R(450, 900), "c": R(1, 5), "e": R(350, 900)}, where="b+e>1000",
       options=["{a+c}km {b+e}m", "{a+c}km {b+e-1000}m", "{a+c+1}km {b+e-900}m"],
       mech={"title": "그대로 더하기", "steps": ["m끼리 {b+e}m, km끼리 {a+c}km", "1000m를 넘은 걸 그대로 둔다"]},
       meaning={"title": "1000m = 1km", "steps": ["m끼리 {b+e}m = 1km {b+e-1000}m", "km끼리 {a+c} + 1", "= {a+c+1}km {b+e-1000}m"]}),
  item(u, 'use', 1, 'base', '{n}는 {h}시 {m}분에 책을 읽기 시작해서 {d}분 동안 읽었어. 다 읽은 시각은?', '{h+1}시 {m+d-60}분', vars={"n": NAMES, "h": R(2, 8), "m": P(20, 25, 30, 35, 40, 45), "d": P(25, 30, 35, 40, 45)}, where="m+d>60",
       options=["{h}시 {m+d}분", "{h+1}시 {m+d-50}분", "{h+1}시 {m+d}분"], hint='분끼리 더해서 60을 넘으면 1시간으로.', explain='{m} + {d} = {m+d}분 = 1시간 {m+d-60}분 → {h+1}시 {m+d-60}분'),
  item(u, 'use', 2, 'base', '집에서 학교까지 {a}m, 학교에서 도서관까지 {b}m야. 집에서 학교를 지나 도서관까지는 몇 km 몇 m?', '{floor((a+b)/1000)}km {(a+b)%1000}m', vars={"a": R(450, 950), "b": R(400, 950)}, where="a+b>1000 && (a+b)%1000!==0",
       options=["{a+b}km", "{floor((a+b)/100)}km {(a+b)%100}m", "{floor((a+b)/1000)+1}km {(a+b)%1000}m"], hint='m끼리 더한 다음 1000m를 1km로.', explain='{a} + {b} = {a+b}m = {floor((a+b)/1000)}km {(a+b)%1000}m'),
  item(u, 'deep', 1, 'base', '{n}는 {h}시 {m}분에 출발해서 {t}시간 {d}분 뒤에 도착했어. 도착한 시각은?', '{h+t+floor((m+d)/60)}시 {(m+d)%60}분', vars={"n": NAMES, "h": R(8, 10), "m": P(15, 25, 35, 45, 50), "t": R(1, 2), "d": P(20, 30, 40, 50)}, where="m+d>60 && (m+d)%60!==0",
       options=["{h+t}시 {m+d}분", "{h+t}시 {(m+d)%60}분", "{h+t+1}시 {m+d-50}분"],
       hints=['왜 어렵지? 시간과 분을 함께 더하다 보면 60을 넘는 걸 놓치기 쉬워.', '뭐가 쉽지? 시는 시끼리, 분은 분끼리 따로 더할 수 있어.', '쉬운 걸로 바꾸자: 분끼리 {m} + {d} = {m+d}분, 60분을 1시간으로 바꾸고 시끼리 더해.'],
       explain='분: {m} + {d} = {m+d}분 = 1시간 {(m+d)%60}분, 시: {h} + {t} + 1 = {h+t+1}시 → {h+t+1}시 {(m+d)%60}분', write='60분을 1시간으로 바꾼 생각을 한 줄로 써 봐.'),
])

u = 'e3-fracdec'
unit(u, 1, '분수와 소수', '수와 연산', 'relation', 'split', [
  {"title": "똑같이 나누기", "text": "전체를 <strong>똑같이</strong> 4로 나눈 것 중 1이 1/4(4분의 1). 똑같지 않게 나누면 분수로 말할 수 없어."},
  {"title": "단위분수 크기", "text": "1/3과 1/5 중 어느 쪽이 클까? 나눈 조각 수가 많을수록 한 조각은 작아져.", "widget": "samePieces", "params": {"a": [1, 3], "b": [1, 5]}},
  {"title": "0.1 = 10칸 중 한 칸", "text": "1을 10칸으로 나눈 한 칸이 <strong>0.1</strong>(= 1/10). 0.1이 3개면 0.3, 10개면 1."},
], ['yk.fracName', 'yk.fracCompare', 'ms.fracBasic', 'x.decTenth'], ['x.decTenth', 'yk.fracCompare'], [
  item(u, 'apply', 1, 'split', '1/{a}과 1/{b} 중 더 큰 분수는?', '1/{min(a,b)}', vars={"a": R(2, 10), "b": R(2, 10)}, where="a!==b",
       options=["1/{max(a,b)}", "두 수가 같아"],
       mech={"title": "분모 수 크기로 비교", "steps": ["{max(a,b)}이 {min(a,b)}보다 크니까", "1/{max(a,b)}이 더 크다고 생각한다"]},
       meaning={"title": "조각 크기 보기", "steps": ["많이 나눌수록 한 조각이 작아", "{min(a,b)}조각 중 하나가 더 커", "→ 1/{min(a,b)}"]}),
  item(u, 'apply', 2, 'base', '0.1이 {k}개인 수는?', '{dec(k/10)}', vars={"k": R(11, 89)}, where="k%10!==0",
       options=["{k}", "0.{k}", "{dec((k+10)/10)}"],
       mech={"title": "그대로 붙이기", "steps": ["0.1이 {k}개 → 0.{k}로 쓴다"]},
       meaning={"title": "10개 = 1", "steps": ["0.1이 10개면 1", "{k}개 = 10개씩 {floor(k/10)}묶음 + {k%10}개", "→ {dec(k/10)}"]}),
  item(u, 'use', 1, 'split', '{n}는 피자 한 판을 똑같이 {d}조각으로 나눠 {k}조각을 먹었어. 먹은 양은 피자 한 판의 얼마?', '{k}/{d}', vars={"n": NAMES, "d": R(4, 10), "k": R(1, 9)}, where="k<d",
       options=["{d-k}/{d}", "{k}/{d+k}", "1/{d}"], hint='전체를 {d}로 나눈 것 중 몇?', explain='{d}조각 중 {k}조각 → {k}/{d}'),
  item(u, 'use', 2, 'base', '리본이 {a}cm 하고 {b}mm 있어. 몇 cm인지 소수로 나타내면?', '{a}.{b}', vars={"a": R(2, 15), "b": R(1, 9)},
       options=["{a}{b}", "{a}.0{b}", "{b}.{a}"], hint='1mm = 0.1cm', explain='{b}mm = 0.{b}cm → {a}.{b}cm'),
  item(u, 'deep', 1, 'split', '{n}는 끈을 똑같이 {d}도막으로 잘라서 그중 {k}도막을 썼어. 남은 끈이 {r}cm라면 처음 끈은 몇 cm?', '{r/(d-k)*d}', vars={"n": NAMES, "d": R(3, 8), "k": R(1, 5), "p": R(2, 6)}, where="k<d", calc={"r": "p*(d-k)"},
       options=["{r+k}", "{r*d}", "{r/(d-k)*k}"],
       hints=['왜 어렵지? 처음 길이도 한 도막 길이도 몰라.', '뭐가 쉽지? 남은 도막 수를 알면 한 도막 길이를 구할 수 있어.', '쉬운 걸로 바꾸자: 남은 {d-k}도막 = {r}cm → 한 도막 = ?'],
       explain='남은 {d-k}도막 = {r}cm → 한 도막 {r/(d-k)}cm → {d}도막 = {r/(d-k)*d}cm', write='한 도막 길이를 먼저 찾은 까닭을 한 줄로 써 봐.'),
])

# =============================== 2학기 ===============================
u = 'e3-mul2'
unit(u, 2, '곱셈 (2)', '수와 연산', 'area', 'split', [
  {"title": "세 자리도 쪼개서", "text": "213 × 3 = 200 × 3 + 10 × 3 + 3 × 3 = 600 + 30 + 9 = 639. 자리마다 쪼개 곱하고 더해."},
  {"title": "두 자리 × 두 자리", "text": "24 × 13 은 가로 24, 세로 13인 직사각형. 세로를 <strong>10과 3으로</strong> 쪼개면 240 + 72 = 312."},
  {"title": "직사각형 만들기", "text": "칸을 늘어놓아 직사각형을 만들어 봐. 가로·세로를 바꿔도 넓이(곱)는 같아.", "widget": "rectBuild", "params": {"n": 36}},
], ['x.mul3x1', 'ms.mul2x1', 'ms.mul2x2'], ['x.mul3x1', 'ms.mul2x2'], [
  item(u, 'apply', 1, 'split', '{a} × {b} = ?', '{a*b}', vars={"a": R(12, 39), "b": R(11, 19)},
       options=["{a*(b-10)+a}", "{a*b+a}", "{a*b-10}"],
       mech={"title": "세로셈 두 줄", "steps": ["{a} × {b%10}, {a} × 10을 두 줄로 쓴다", "둘째 줄 자리를 한 칸 안 밀어서 틀린다"]},
       meaning={"title": "세로를 10과 {b%10}로", "steps": ["{a} × 10 = {a*10}", "{a} × {b%10} = {a*(b%10)}", "{a*10} + {a*(b%10)} = {a*b}"]}),
  item(u, 'apply', 2, 'split', '{a} × {b} = ?', '{a*b}', vars={"a": R(112, 329), "b": R(3, 9)},
       options=["{a*b+100}", "{a*b-a}", "{floor(a/100)*100*b+(a%100)}"],
       mech={"title": "세로셈 올림 두 번", "steps": ["일·십 자리 올림을 차례로 기억한다", "올림을 잊기 쉽다"]},
       meaning={"title": "자리별로 쪼개기", "steps": ["{floor(a/100)*100} × {b} = {floor(a/100)*100*b}", "{a%100} × {b} = {(a%100)*b}", "더하면 {a*b}"]}),
  item(u, 'use', 1, 'split', '{n}네 학교는 한 반에 {a}명씩 {b}반이 있어. 학생은 모두 몇 명?', '{a*b}', vars={"n": NAMES, "a": R(21, 28), "b": R(12, 18)},
       options=["{a+b}", "{a*b+a}", "{a*(b-1)}"], hint='{a}명이 {b}번', explain='{a} × {b} = {a*b}명'),
  item(u, 'use', 2, 'split', '1분에 {a}m를 걷는 사람이 {b}분 동안 걸었어. 몇 m를 걸었을까?', '{a*b}', vars={"a": R(55, 85), "b": R(12, 25)},
       options=["{a+b}", "{a*b+100}", "{a*(b-10)}"], hint='{a}m씩 {b}번', explain='{a} × {b} = {a*b}m'),
  item(u, 'deep', 1, 'split', '{a} × {b}의 곱은 {a} × {b-1}의 곱보다 얼마나 더 클까?', '{a}', vars={"a": R(23, 89), "b": R(12, 39)},
       options=["{b}", "1", "{a*b-a*(b-2)}"],
       hints=['왜 어렵지? 두 곱셈을 다 계산하면 수가 커서 힘들어.', '뭐가 쉽지? {a}를 몇 번 더했는지로 생각하면 계산하지 않아도 돼.', '쉬운 걸로 바꾸자: {a}이 {b}번 vs {a}이 {b-1}번 — 몇 번 차이?'],
       explain='{a}을 {b}번 더한 것과 {b-1}번 더한 것은 {a} 한 번 차이 → {a}', write='계산하지 않고 푼 까닭을 한 줄로 써 봐.'),
])

u = 'e3-div2'
unit(u, 2, '나눗셈 (2)', '수와 연산', 'relation', 'split', [
  {"title": "나머지가 있는 나눗셈", "text": "사탕 17개를 5개씩 묶으면 3묶음, 2개가 남아 → 17 ÷ 5 = 3 … 2. <strong>나머지는 나누는 수보다 작아야</strong> 해."},
  {"title": "큰 묶음부터 덜어 내기", "text": "72 ÷ 3 은 30개(3 × 10)를 두 번 덜고, 남은 12에서 3을 4번 → 10 + 10 + 4 = 24."},
  {"title": "확인은 곱셈으로", "text": "나누는 수 × 몫 + 나머지 = 나누어지는 수. 5 × 3 + 2 = 17 ✔"},
], ['ms.divRemain', 'x.div3x1'], ['x.div3x1', 'ms.divRemain'], [
  item(u, 'apply', 1, 'split', '{N} ÷ {d} = ?', '{q}', vars={"d": R(2, 6), "q": R(12, 39)}, calc={"N": "d*q"}, where="d*q<100",
       options=["{q+10}", "{q-1}", "{floor(N/10)}"],
       mech={"title": "세로셈", "steps": ["십의 자리부터 나누고 내려 쓰기", "내려 쓰기를 빠뜨린다"]},
       meaning={"title": "큰 묶음부터", "steps": ["{d} × 10 = {d*10}을 먼저 덜어 내", "남은 {N-d*10*floor(q/10)}에서 {d}씩", "{floor(q/10)*10} + {q%10} = {q}"]}),
  item(u, 'apply', 2, 'split', '{N} ÷ {d}의 몫과 나머지는?', '몫 {q}, 나머지 {r}', vars={"d": R(3, 9), "q": R(3, 9), "r": R(1, 8)}, where="r<d", calc={"N": "d*q+r"},
       options=["몫 {q+1}, 나머지 {r}", "몫 {q-1}, 나머지 {r+d}", "몫 {r}, 나머지 {q}"],
       mech={"title": "어림으로 몫 정하기", "steps": ["{d}단을 외워 가까운 수를 찾는다", "나머지가 {d}보다 커져도 그냥 둔다"]},
       meaning={"title": "나머지 < 나누는 수", "steps": ["{d} × {q} = {d*q}", "{N} − {d*q} = {r}", "{r} < {d} 이니 끝!"]}),
  item(u, 'use', 1, 'split', '{n}는 색연필 {N}자루를 한 사람에게 {d}자루씩 나눠 주려고 해. 몇 명에게 줄 수 있고, 몇 자루가 남을까?', '{q}명, {r}자루', vars={"n": NAMES, "d": R(3, 8), "q": R(4, 12), "r": R(1, 7)}, where="r<d", calc={"N": "d*q+r"},
       options=["{q+1}명, {r}자루", "{q}명, {r+d}자루", "{r}명, {q}자루"], hint='{N} ÷ {d}', explain='{N} ÷ {d} = {q} … {r}'),
  item(u, 'use', 2, 'split', '한 상자에 {d}개씩 담을 수 있어. 사과 {N}개를 모두 담으려면 상자는 적어도 몇 개?', '{q+1}', vars={"d": R(4, 9), "q": R(5, 15), "r": R(1, 8)}, where="r<d", calc={"N": "d*q+r"},
       options=["{q}", "{q+2}", "{r}"], hint='남은 사과도 담아야 해!', explain='{N} ÷ {d} = {q} … {r} → 남은 {r}개도 담으려면 {q+1}상자'),
  item(u, 'deep', 1, 'split', '{d}로 나누었을 때 나머지가 가장 크게 되는 두 자리 수 중 가장 작은 수는?', '{ans}', vars={"d": R(3, 9)}, calc={"ans": "d*floor(10/d)+d-1"},
       options=["{d-1}", "{10+d}", "{d*2}"],
       hints=['왜 어렵지? 나머지가 가장 클 때가 언제인지 먼저 알아야 해.', '뭐가 쉽지? 나머지는 나누는 수보다 작아 → 가장 큰 나머지는 {d-1}.', '쉬운 걸로 바꾸자: {d} × □ + {d-1} 꼴의 수 중 10 이상인 가장 작은 수를 찾아.'],
       explain='가장 큰 나머지는 {d-1} → {d} × □ + {d-1} 꼴에서 두 자리 수 중 가장 작은 수는 {ans}', write='가장 큰 나머지를 먼저 정한 까닭을 한 줄로 써 봐.'),
])

u = 'e3-circle'
unit(u, 2, '원', '도형', 'shape', 'times', [
  {"title": "한 점에서 같은 거리", "text": "한 점(중심)에서 <strong>같은 거리</strong>에 있는 점을 모두 이으면 원. 그 거리가 <strong>반지름</strong>이야."},
  {"title": "컴퍼스로 그리기", "text": "컴퍼스를 벌린 만큼이 반지름. 원을 그리고 지름을 그어 봐.", "widget": "compass", "params": {"r": 3}},
  {"title": "지름 = 반지름 두 개", "text": "지름은 중심을 지나 원 위의 두 점을 이은 선분. 반지름 두 개를 이은 것이라 <strong>지름 = 반지름 × 2</strong>, 원 안에서 가장 긴 선분이야."},
], ['x.circleParts'], ['x.circleParts'], [
  item(u, 'apply', 1, 'times', '반지름이 {r}cm인 원의 지름은 몇 cm?', '{2*r}', vars={"r": R(2, 15)},
       options=["{r}", "{r+2}", "{4*r}"],
       mech={"title": "자로 재기", "steps": ["원을 그리고 지름을 자로 잰다", "중심을 안 지나게 재면 틀린다"]},
       meaning={"title": "반지름 두 개", "steps": ["지름 = 중심을 지나는 선분", "반지름 {r} + 반지름 {r}", "= {2*r}cm"]}),
  item(u, 'apply', 2, 'times', '지름이 {2*r}cm인 원을 그리려면 컴퍼스를 몇 cm 벌려야 할까?', '{r}', vars={"r": R(2, 12)},
       options=["{2*r}", "{r+1}", "{4*r}"],
       mech={"title": "지름만큼 벌리기", "steps": ["{2*r}cm 벌려서 그린다", "→ 두 배 큰 원"]},
       meaning={"title": "컴퍼스 = 반지름", "steps": ["컴퍼스를 벌린 거리 = 반지름", "{2*r} ÷ 2 = {r}cm"]}),
  item(u, 'use', 1, 'times', '{n}가 반지름 {r}cm인 동전 {k}개를 한 줄로 맞닿게 놓았어. 한쪽 끝에서 다른 쪽 끝까지는 몇 cm?', '{2*r*k}', vars={"n": NAMES, "r": R(1, 4), "k": R(3, 8)},
       options=["{r*k}", "{2*r*k+2}", "{2*r+k}"], hint='동전 하나가 지름만큼 차지해.', explain='지름 {2*r} × {k} = {2*r*k}cm'),
  item(u, 'use', 2, 'times', '한 변이 {s}cm인 정사각형 안에 꼭 맞게 들어가는 원의 반지름은?', '{s/2}', vars={"s": P(4, 6, 8, 10, 12, 14, 16, 20)},
       options=["{s}", "{s*2}", "{s/2+1}"], hint='원의 지름이 정사각형 한 변과 같아.', explain='지름 {s} → 반지름 {s/2}cm'),
  item(u, 'deep', 1, 'times', '크기가 같은 원 {k}개를 정사각형 상자에 가로 {k/m}개, 세로 {m}개로 꼭 맞게 넣었어. 상자의 가로가 {L}cm이면 원의 반지름은?', '{r}', vars={"r": R(2, 6), "m": P(2, 3), "c": R(2, 4)}, calc={"k": "m*c", "L": "2*r*c"},
       options=["{2*r}", "{L/2}", "{r+1}"],
       hints=['왜 어렵지? 원이 여러 개라서 어디를 봐야 할지 헷갈려.', '뭐가 쉽지? 가로 한 줄만 보면 원이 {k/m}개 나란히 있어.', '쉬운 걸로 바꾸자: 상자 가로 = 지름 × {k/m}.'],
       explain='지름 = {L} ÷ {k/m} = {2*r}cm → 반지름 {r}cm', write='가로 한 줄만 본 방법을 한 줄로 써 봐.'),
])

u = 'e3-frac'
unit(u, 2, '분수', '수와 연산', 'relation', 'split', [
  {"title": "묶음의 분수", "text": "12개를 3개씩 묶으면 4묶음. 그중 1묶음은 전체의 <strong>1/4</strong>, 3개야. 분수는 '몇 묶음 중 몇 묶음'으로도 말할 수 있어."},
  {"title": "진분수·가분수·대분수", "text": "분자가 분모보다 작으면 <strong>진분수</strong>(3/4), 같거나 크면 <strong>가분수</strong>(5/4), 자연수와 진분수를 합친 게 <strong>대분수</strong>(1 1/4)."},
  {"title": "크기 비교", "text": "분모가 같으면 조각 수(분자)가 많은 쪽이 커. 대분수는 가분수로 바꾸면 비교가 쉬워.", "widget": "samePieces", "params": {"a": [3, 4], "b": [5, 4]}},
], ['yk.fracOfSet', 'x.fracKind', 'x.mixConvert'], ['yk.fracOfSet', 'x.mixConvert'], [
  item(u, 'apply', 1, 'split', '{N}의 {k}/{d}는 얼마일까?', '{N/d*k}', vars={"d": R(2, 6), "k": R(1, 5), "m": R(2, 6)}, where="k<d", calc={"N": "d*m"},
       options=["{N/d}", "{N*k}", "{N-k}"],
       mech={"title": "분자만 곱하기", "steps": ["{N} × {k} = {N*k}", "분모로 나누는 걸 잊는다"]},
       meaning={"title": "{d}묶음 중 {k}묶음", "steps": ["{N}을 {d}묶음으로: 한 묶음 {N/d}", "{k}묶음 = {N/d} × {k}", "= {N/d*k}"]}),
  item(u, 'apply', 2, 'split', '{w} {n}/{d}와 {m}/{d} 중 더 큰 분수는?', '{bigger}', vars={"d": R(3, 8), "w": R(1, 3), "n": R(1, 7), "m": R(4, 30)}, where="n<d && m>d && m!==w*d+n", calc={"bigger": "w*d+n>m ? w+' '+n+'/'+d : m+'/'+d", "smaller": "w*d+n>m ? m+'/'+d : w+' '+n+'/'+d"},
       options=["{smaller}", "두 수가 같아"],
       mech={"title": "생김새로 비교", "steps": ["대분수는 자연수가 있으니 무조건 크다고 생각한다"]},
       meaning={"title": "가분수로 바꿔 비교", "steps": ["{w} {n}/{d} = {w*d+n}/{d}", "{w*d+n}/{d}와 {m}/{d}", "분자가 큰 쪽 → {bigger}"]}),
  item(u, 'use', 1, 'split', '{n}는 구슬 {N}개 중 {k}/{d}를 동생에게 주었어. 동생에게 준 구슬은 몇 개?', '{N/d*k}', vars={"n": NAMES, "d": R(3, 6), "k": R(1, 5), "m": R(2, 6)}, where="k<d", calc={"N": "d*m"},
       options=["{N/d}", "{N-N/d*k}", "{N*k}"], hint='{N}개를 {d}묶음으로 나눠 봐.', explain='한 묶음 {N/d}개 × {k} = {N/d*k}개'),
  item(u, 'use', 2, 'split', '1/{d} 조각이 {k}개 모이면 대분수로 얼마일까?', '{floor(k/d)} {k%d}/{d}', vars={"d": R(3, 8), "k": R(9, 30)}, where="k%d!==0 && k>d && gcd(k%d,d)===1",
       options=["{k}/{d}", "{floor(k/d)+1} {k%d}/{d}", "{k%d} {floor(k/d)}/{d}"], hint='{d}조각이 모이면 1', explain='{k}/{d} = {floor(k/d)} {k%d}/{d}'),
  item(u, 'deep', 1, 'split', '{n}가 가진 사탕의 1/{a}은 {p}개야. {n}가 가진 사탕의 {k}/{b}은 몇 개?', '{a*p/b*k}', vars={"n": NAMES, "a": R(2, 5), "p": R(2, 6), "b": R(2, 6), "k": R(1, 5)}, where="k<b && (a*p)%b===0 && a!==b",
       options=["{p*k}", "{a*p}", "{a*p/b}"],
       hints=['왜 어렵지? 전체 사탕 수를 안 알려 줬어.', '뭐가 쉽지? 1/{a}이 {p}개면 전체를 알 수 있어.', '쉬운 걸로 바꾸자: 전체 = {p} × {a}, 그다음 {k}/{b}.'],
       explain='전체 = {p} × {a} = {a*p}개 → {b}묶음 중 {k}묶음 = {a*p/b} × {k} = {a*p/b*k}개', write='전체부터 찾은 방법을 한 줄로 써 봐.'),
])

u = 'e3-capwt'
unit(u, 2, '들이와 무게', '측정', 'sense', 'base', [
  {"title": "들이", "text": "그릇에 담을 수 있는 양이 들이. <strong>1L = 1000mL</strong>. 우유갑 큰 것이 1L, 요구르트병은 약 65mL."},
  {"title": "무게", "text": "<strong>1kg = 1000g</strong>, <strong>1t = 1000kg</strong>. 단위가 바뀌어도 '큰 단위 하나 = 작은 단위 1000개'."},
  {"title": "같은 단위끼리", "text": "L는 L끼리, mL는 mL끼리 더하고 빼. 1000mL가 넘으면 1L로 올려."},
], ['x.unitConvert', 'x.capAdd'], ['x.capAdd', 'x.unitConvert'], [
  item(u, 'apply', 1, 'base', '{a}L {b}mL는 몇 mL?', '{a*1000+b}', vars={"a": R(1, 9), "b": R(10, 990)},
       options=["{a*100+b}", "{a+b}", "{a*10000+b}"],
       mech={"title": "숫자 붙여 쓰기", "steps": ["{a}과 {b}을 그대로 이어 쓴다", "자리가 맞지 않는다"]},
       meaning={"title": "1L = 1000mL", "steps": ["{a}L = {a*1000}mL", "+ {b}mL", "= {a*1000+b}mL"]}),
  item(u, 'apply', 2, 'base', '{a}kg {b}g − {c}kg {e}g = ?', '{a-c-1}kg {1000+b-e}g', vars={"a": R(4, 9), "b": R(100, 500), "c": R(1, 3), "e": R(550, 950)},
       options=["{a-c}kg {e-b}g", "{a-c}kg {1000+b-e}g", "{a-c-1}kg {e-b}g"],
       mech={"title": "큰 쪽에서 작은 쪽", "steps": ["g끼리 {e} − {b}로 거꾸로 뺀다", "→ 틀린 답"]},
       meaning={"title": "1kg = 1000g 빌려 오기", "steps": ["{b}g에서 {e}g를 못 빼 → 1kg을 1000g로", "{1000+b} − {e} = {1000+b-e}g", "kg: {a} − 1 − {c} = {a-c-1}kg"]}),
  item(u, 'use', 1, 'base', '{n}네 집에 물이 {a}L {b}mL 있었는데 {c}mL를 마셨어. 남은 물은?', '{a-1}L {1000+b-c}mL', vars={"n": NAMES, "a": R(2, 5), "b": R(100, 400), "c": R(500, 900)},
       options=["{a}L {c-b}mL", "{a}L {1000+b-c}mL", "{a-1}L {c-b}mL"], hint='mL가 모자라면 1L를 1000mL로 바꿔.', explain='{a}L {b}mL = {a-1}L {1000+b}mL → − {c}mL = {a-1}L {1000+b-c}mL'),
  item(u, 'use', 2, 'base', '가방 무게가 {a}g이고 책 무게가 {b}g이야. 모두 몇 kg 몇 g?', '{floor((a+b)/1000)}kg {(a+b)%1000}g', vars={"a": R(450, 950), "b": R(300, 950)}, where="a+b>1000 && (a+b)%1000!==0",
       options=["{a+b}kg", "{floor((a+b)/100)}kg {(a+b)%100}g", "{floor((a+b)/1000)+1}kg {(a+b)%1000}g"], hint='g끼리 더하고 1000g를 1kg으로.', explain='{a} + {b} = {a+b}g = {floor((a+b)/1000)}kg {(a+b)%1000}g'),
  item(u, 'deep', 1, 'base', '똑같은 컵 {k}개에 물을 가득 부었더니 {a}L {b}mL가 들어갔어. 컵 하나의 들이는 몇 mL?', '{(a*1000+b)/k}', vars={"k": P(2, 4, 5), "c": R(150, 450)}, calc={"t": "c*k", "a": "floor(c*k/1000)", "b": "(c*k)%1000"}, where="c*k>1000 && (c*k)%1000!==0",
       options=["{(a*1000+b)/k+10}", "{(a+b)/k|0}", "{a*1000+b}"],
       hints=['왜 어렵지? L와 mL가 섞여 있어서 바로 나눌 수 없어.', '뭐가 쉽지? 모두 mL 한 가지 단위로 바꾸면 나눌 수 있어.', '쉬운 걸로 바꾸자: {a}L {b}mL = {a*1000+b}mL, 그다음 ÷ {k}.'],
       explain='{a*1000+b}mL ÷ {k} = {(a*1000+b)/k}mL', write='한 가지 단위로 바꾼 까닭을 한 줄로 써 봐.'),
])

u = 'e3-picgraph'
unit(u, 2, '그림그래프', '자료와 가능성', 'logic', 'picture', [
  {"title": "자료를 표로", "text": "조사한 것을 표로 정리하면 많고 적음을 수로 비교할 수 있어."},
  {"title": "그림 하나가 몇 개", "text": "큰 그림 = 10개, 작은 그림 = 1개처럼 <strong>그림의 크기로 단위</strong>를 정하면 큰 수도 그림 몇 개로 나타낼 수 있어."},
  {"title": "읽는 순서", "text": "큰 그림부터 세어 곱하고, 작은 그림을 세어 더해. 비교할 땐 큰 그림 수를 먼저 봐."},
], ['x.picGraph'], ['x.picGraph'], [
  item(u, 'apply', 1, 'picture', '그림그래프에서 큰 그림은 {B}개, 작은 그림은 {S}개를 나타내. 큰 그림 {b}개, 작은 그림 {s}개는 모두 몇 개?', '{b*B+s*S}', vars={"B": P(10, 100), "b": R(1, 5), "s": R(1, 8)}, calc={"S": "B/10"},
       options=["{b+s}", "{(b+s)*B}", "{b*B+s}"],
       mech={"title": "그림 개수만 세기", "steps": ["그림이 {b+s}개 → {b+s}로 답한다"]},
       meaning={"title": "그림 하나 = 몇 개", "steps": ["큰 그림 {b} × {B} = {b*B}", "작은 그림 {s} × {S} = {s*S}", "더하면 {b*B+s*S}"]}),
  item(u, 'apply', 2, 'picture', '큰 그림이 10명, 작은 그림이 1명을 나타내. {N}명을 그림으로 나타내려면 큰 그림과 작은 그림은 각각 몇 개?', '큰 그림 {floor(N/10)}개, 작은 그림 {N%10}개', vars={"N": R(13, 58)}, where="N%10!==0",
       options=["큰 그림 {N%10}개, 작은 그림 {floor(N/10)}개", "큰 그림 0개, 작은 그림 {N}개", "큰 그림 {floor(N/10)+1}개, 작은 그림 {N%10}개"],
       mech={"title": "작은 그림만 쓰기", "steps": ["작은 그림 {N}개를 그린다", "그래프가 너무 길어진다"]},
       meaning={"title": "10씩 묶기", "steps": ["{N} = 10 × {floor(N/10)} + {N%10}", "큰 그림 {floor(N/10)}개, 작은 그림 {N%10}개"]}),
  item(u, 'use', 1, 'picture', '{n}네 학교 3학년 반별 학생 수를 그림그래프로 그렸어. 큰 그림 10명, 작은 그림 1명이야. 1반은 큰 그림 {a}개·작은 그림 {b}개, 2반은 큰 그림 {c}개·작은 그림 {e}개야. 두 반은 모두 몇 명?', '{10*(a+c)+b+e}', vars={"n": NAMES, "a": R(1, 3), "b": R(1, 8), "c": R(1, 3), "e": R(1, 8)},
       options=["{a+b+c+e}", "{10*(a+c)+b+e+10}", "{10*(a+b+c+e)}"], hint='반마다 먼저 세어서 더해.', explain='{10*a+b} + {10*c+e} = {10*(a+c)+b+e}명'),
  item(u, 'use', 2, 'picture', '큰 그림 100상자, 작은 그림 10상자인 그림그래프에서 가 마을은 큰 그림 {a}개·작은 그림 {b}개야. 나 마을이 가 마을보다 {d}0상자 더 많다면 나 마을은 몇 상자?', '{100*a+10*b+10*d}', vars={"a": R(1, 5), "b": R(1, 8), "d": R(1, 5)},
       options=["{100*a+10*b}", "{100*a+10*b+d}", "{100*(a+1)+10*b}"], hint='가 마을부터 세어 봐.', explain='{100*a+10*b} + {10*d} = {100*a+10*b+10*d}상자'),
  item(u, 'deep', 1, 'picture', '네 마을의 귤 수확량은 모두 {T}상자야. 가 {a}상자, 나 {b}상자, 다 {c}상자일 때, 라 마을을 큰 그림(100상자)과 작은 그림(10상자)으로 나타내면?', '큰 그림 {floor(x/100)}개, 작은 그림 {(x%100)/10}개', vars={"a": R(12, 45), "b": R(12, 45), "c": R(12, 45), "y": R(11, 49)}, where="y%10!==0", calc={"x": "y*10", "a": "a*10", "b": "b*10", "c": "c*10", "T": "a+b+c+x"},
       options=["큰 그림 {(x%100)/10}개, 작은 그림 {floor(x/100)}개", "큰 그림 {floor(x/100)+1}개, 작은 그림 {(x%100)/10}개", "큰 그림 {floor(x/100)}개, 작은 그림 {x%100}개"],
       hints=['왜 어렵지? 라 마을 수확량이 나와 있지 않아.', '뭐가 쉽지? 전체에서 나머지 세 마을을 빼면 라 마을이 나와.', '쉬운 걸로 바꾸자: 라 = {T} − {a} − {b} − {c}, 그다음 100씩·10씩 묶어.'],
       explain='라 = {T} − {a} − {b} − {c} = {x}상자 → 큰 그림 {floor(x/100)}개, 작은 그림 {(x%100)/10}개', write='라 마을 수확량을 먼저 구한 까닭을 한 줄로 써 봐.'),
])
grades = {"grade": "e3", "name": "3학년", "terms": TERMS}
def dump(path, obj):
    with open(os.path.join(V, path), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write('\n')
dump('grades/e3.json', grades)
for un in UNITS:
    dump(f'units/{un["id"]}.json', un)
    dump(f'bank/{un["id"]}.json', {"unit": un["id"], "items": BANK[un["id"]]})
print('단원', len(UNITS), '문항', sum(len(v) for v in BANK.values()))
