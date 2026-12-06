# 1학년 수학 원정 11단원(교과 단원 지도) 만들기: grades/e1.json + units/e1-*.json + bank/e1-*.json
# 실행: python3 tools/make-e1.py && node tools/check-bank.mjs   (여기를 고치고 다시 실행한다)
# 단원 순서는 2022 개정 1~2학년군 성취기준을 1학년(1학기 5단원·2학기 6단원) 1·2학기로 나눈 흔한 배치. 검정 교과서마다 순서가 조금 다를 수 있다(교사 화면에서 맞춰 쓰기).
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
    u = {"id": uid, "subject": "math", "grade": "e1", "term": term, "title": title, "area": area, "standards": [], "line": line, "tool": tool,
         "didim": {"slides": slides}, "apply": {"from": "bank", "n": 2}, "drill": {"types": drill, "n": 10, "pass": 8},
         "use": {"from": "bank", "gen": use_gen, "n": 5, "pass": 4}, "deep": {"from": "bank", "n": 1}}
    UNITS.append(u); BANK[uid] = items; TERMS[str(term)].append(uid)

# =============================== 1학기 ===============================
u = 'e1-nine'
unit(u, 1, '9까지의 수', '수와 연산', 'sense', 'base', [
  {"title": "하나씩 세기", "text": "물건을 하나씩 짚으며 '하나, 둘, 셋' 세어 봐. <strong>마지막에 센 수</strong>가 모두의 개수야."},
  {"title": "몇째", "text": "줄을 설 때 앞에서부터 첫째, 둘째, 셋째… 수는 <strong>개수</strong>도 되고 <strong>차례</strong>도 돼."},
  {"title": "1 큰 수, 1 작은 수", "text": "5보다 1 큰 수는 6, 1 작은 수는 4. 하나 더 세거나 하나 거꾸로 세면 돼. 아무것도 없으면 <strong>0</strong>."},
], ['ms.countSmall10', 'ms.nextNum', 'ms.biggerNum', 'x.ordinal'], ['x.ordinal', 'ms.biggerNum'], [
  item(u, 'apply', 1, 'base', '{n}는 사탕을 {a}개 가지고 있었는데 1개를 더 받았어. 사탕은 몇 개?', '{a+1}', vars={"n": NAMES, "a": R(2, 8)},
       options=["{a}", "{a-1}", "{a+2}"],
       mech={"title": "처음부터 다시 세기", "steps": ["사탕을 처음부터 하나씩 다시 센다"]},
       meaning={"title": "1 큰 수", "steps": ["{a}보다 1 큰 수", "{a} 다음 수", "→ {a+1}"]}),
  item(u, 'apply', 2, 'base', '{k}명이 한 줄로 섰어. {n}는 앞에서 첫째야. 뒤에서는 몇째일까?', '{ord}', vars={"n": NAMES, "k": R(3, 9)}, calc={"ord": "['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째'][k-1]", "o1": "['','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째','첫째'][k-1]"},
       options=["첫째", "{o1}"],
       mech={"title": "그대로 첫째", "steps": ["앞에서 첫째니까 뒤에서도 첫째라고 생각한다"]},
       meaning={"title": "뒤에서부터 세기", "steps": ["맨 앞은 맨 뒤에서 가장 멀어", "{k}명이면 뒤에서 {k}번째", "→ {ord}"]}),
  item(u, 'use', 1, 'base', '{n}는 왼쪽에서 셋째에 서 있어. {n} 앞에는 몇 명이 있을까?', '2', vars={"n": NAMES},
       options=["3", "1", "4"], hint='셋째 = 내 앞에 두 명', explain='첫째, 둘째 → 2명'),
  item(u, 'use', 2, 'base', '{a}와 {b} 중 더 큰 수는?', '{max(a,b)}', vars={"a": R(0, 9), "b": R(0, 9)}, where="a!==b",
       options=["{min(a,b)}", "같아요"], hint='수를 차례로 셀 때 뒤에 나오는 수가 더 커.', explain='{max(a,b)}이 더 커'),
  item(u, 'deep', 1, 'base', '{k}명이 한 줄로 섰어. {n}는 앞에서 {pw}야. {n}는 뒤에서 몇째일까?', '{ord}', vars={"n": NAMES, "k": R(5, 9), "p": R(2, 4)}, where="p<k", calc={"ord": "['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째'][k-p]", "o1": "['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째'][p-1]", "o2": "['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째'][k-p+1 > 8 ? 0 : k-p+1]", "pw": "['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째'][p-1]"},
       options=["{o1}", "{o2}"],
       hints=['왜 어렵지? 앞에서 센 차례를 뒤에서 다시 세야 해.', '뭐가 쉽지? 그림으로 ○을 {k}개 그리면 바로 보여.', '쉬운 걸로 바꾸자: ○ {k}개를 그리고 앞에서 {pw}에 표시한 뒤, 뒤에서 세어 봐.'],
       explain='{k}명 중 앞에서 {pw} → 뒤에서 {ord}', write='그림을 그려서 센 방법을 한 줄로 써 봐.'),
])

u = 'e1-solid'
unit(u, 1, '여러 가지 모양', '도형', 'shape', 'sameShape', [
  {"title": "세 가지 모양", "text": "📦 <strong>상자 모양</strong>, 🥫 <strong>둥근기둥 모양</strong>, ⚽ <strong>공 모양</strong>. 색이나 크기가 달라도 생김새가 같으면 같은 모양이야."},
  {"title": "굴려 보고 쌓아 보기", "text": "공 모양은 어느 쪽으로도 굴러가고, 상자 모양은 잘 쌓여. 둥근기둥 모양은 눕히면 굴러가고 세우면 쌓여."},
  {"title": "쌓기", "text": "상자 모양으로 쌓아 봐. 층마다 몇 개인지 세어 봐.", "widget": "cubeStack", "params": {"a": 2, "b": 1, "max": 3}},
], ['x.shape3d'], ['x.shape3d'], [
  item(u, 'apply', 1, 'sameShape', '{n}가 탑을 높이 쌓으려고 해. 가장 잘 쌓을 수 있는 모양은?', '상자 모양', vars={"n": NAMES},
       options=["공 모양", "둥근기둥 모양(눕혀서)"],
       mech={"title": "아무거나 쌓기", "steps": ["손에 잡히는 대로 쌓는다", "공은 굴러 떨어진다"]},
       meaning={"title": "평평한 면", "steps": ["평평한 면끼리 맞닿아야 잘 쌓여", "모든 면이 평평한 건 상자 모양"]}),
  item(u, 'apply', 2, 'sameShape', '{n}가 경사로에서 굴려 보려고 해. 어느 쪽으로 놓아도 굴러가는 모양은?', '공 모양', vars={"n": NAMES},
       options=["상자 모양", "둥근기둥 모양"],
       mech={"title": "하나씩 다 굴려 보기", "steps": ["모양마다 여러 방향으로 굴려 본다"]},
       meaning={"title": "둥근 면만", "steps": ["평평한 면이 하나도 없으면", "어느 쪽으로도 굴러가 → 공 모양"]}),
  item(u, 'use', 1, 'sameShape', '상자 모양 {a}개, 둥근기둥 모양 {b}개, 공 모양 {c}개가 있어. 모두 몇 개?', '{a+b+c}', vars={"a": R(1, 3), "b": R(1, 3), "c": R(1, 3)},
       options=["{a+b}", "{a+b+c+1}", "{a+b+c-1}"], hint='모양마다 센 다음 모두 세어 봐.', explain='{a} + {b} + {c} = {a+b+c}개'),
  item(u, 'use', 2, 'sameShape', '{n}가 상자 모양으로 1층에 {a}개, 2층에 {b}개 쌓았어. 모두 몇 개?', '{a+b}', vars={"n": NAMES, "a": R(2, 5), "b": R(1, 3)}, where="b<a",
       options=["{a}", "{a+b+1}", "{a-b}"], hint='층마다 더해.', explain='{a} + {b} = {a+b}개'),
  item(u, 'deep', 1, 'sameShape', '{n}의 수수께끼: "나는 눕히면 굴러가고 세우면 쌓을 수 있어. 평평한 면이 2개 있어." 나는 무슨 모양일까?', '둥근기둥 모양', vars={"n": NAMES},
       options=["공 모양", "상자 모양"],
       hints=['왜 어렵지? 단서가 여러 개야.', '뭐가 쉽지? 단서를 하나씩 보고 맞지 않는 모양을 지우면 돼.', '쉬운 걸로 바꾸자: "굴러가" → 상자 모양 지우기, "쌓을 수 있어" → 공 모양 지우기.'],
       explain='굴러가고 쌓을 수도 있는 건 둥근기둥 모양', write='모양을 하나씩 지운 방법을 한 줄로 써 봐.'),
])

u = 'e1-addsub'
unit(u, 1, '덧셈과 뺄셈', '수와 연산', 'sense', 'split', [
  {"title": "모으기와 가르기", "text": "3과 2를 <strong>모으면</strong> 5, 5는 3과 2로 <strong>가를</strong> 수 있어. 덧셈과 뺄셈의 시작이야."},
  {"title": "더하기 = 모으기", "text": "3 + 2 = 5 는 '3과 2를 모으면 5'. 3에서 2만큼 이어 세도 돼: 4, 5!"},
  {"title": "빼기 = 덜어 내기", "text": "5 − 2 = 3 은 5개에서 2개를 덜어 내면 3개 남는다는 뜻. 둘을 비교해서 <strong>얼마나 더 많은지</strong> 구할 때도 빼기를 써."},
], ['ms.join10', 'ms.split10', 'x.add9', 'x.sub9'], ['x.add9', 'x.sub9'], [
  item(u, 'apply', 1, 'split', '{a} + {b} = ?', '{a+b}', vars={"a": R(4, 7), "b": R(1, 3)}, where="a+b<=9",
       options=["{a+b+1}", "{a+b-1}", "{a}"],
       mech={"title": "처음부터 모두 세기", "steps": ["1부터 {a+b}까지 모두 센다"]},
       meaning={"title": "큰 수에서 이어 세기", "steps": ["{a}은 머릿속에", "{b}만큼 이어 세기", "→ {a+b}"]}),
  item(u, 'apply', 2, 'split', '{a} − {b} = ?', '{a-b}', vars={"a": R(5, 9), "b": R(1, 4)},
       options=["{a-b+1}", "{a+b}", "{b}"],
       mech={"title": "모두 그려서 지우기", "steps": ["○를 {a}개 그리고 {b}개 지운다"]},
       meaning={"title": "거꾸로 세기", "steps": ["{a}에서 거꾸로 {b}번", "→ {a-b}"]}),
  item(u, 'use', 1, 'split', '{n}는 연필 {a}자루, 동생은 {b}자루를 가지고 있어. 모두 몇 자루?', '{a+b}', vars={"n": NAMES, "a": R(2, 6), "b": R(1, 3)}, where="a+b<=9",
       options=["{a-b}", "{a+b+1}", "{a}"], hint='모으면 더하기!', explain='{a} + {b} = {a+b}자루'),
  item(u, 'use', 2, 'split', '풍선 {a}개 중 {b}개가 날아갔어. 남은 풍선은?', '{a-b}', vars={"a": R(5, 9), "b": R(1, 4)},
       options=["{a+b}", "{a-b+1}", "{b}"], hint='날아간 건 덜어 내기!', explain='{a} − {b} = {a-b}개'),
  item(u, 'deep', 1, 'split', '{n}가 가진 구슬은 {a}개, 친구는 {n}보다 {d}개 더 많아. 두 사람의 구슬은 모두 몇 개?', '{2*a+d}', vars={"n": NAMES, "a": R(1, 4), "d": R(1, 2)}, where="2*a+d<=9",
       options=["{a+d}", "{a+a}", "{2*a+d+1}"],
       hints=['왜 어렵지? 친구가 몇 개인지 바로 나와 있지 않아.', '뭐가 쉽지? 친구 것부터 구하면 돼.', '쉬운 걸로 바꾸자: 친구 = {a} + {d}, 그다음 두 사람 것을 모아.'],
       explain='친구 {a} + {d} = {a+d}개 → 모두 {a} + {a+d} = {2*a+d}개', write='친구 것부터 구한 까닭을 한 줄로 써 봐.'),
])

u = 'e1-compare'
unit(u, 1, '비교하기', '측정', 'logic', 'picture', [
  {"title": "끝을 맞추고", "text": "길이를 비교할 땐 <strong>한쪽 끝을 맞추고</strong> 다른 쪽 끝을 봐. 더 나온 쪽이 더 길어."},
  {"title": "여러 가지 비교", "text": "길이는 길다·짧다, 키는 크다·작다, 무게는 무겁다·가볍다, 넓이는 넓다·좁다, 담을 수 있는 양은 많다·적다."},
  {"title": "짝 지어 비교", "text": "개수를 비교할 땐 하나씩 짝을 지어 봐. 짝이 없이 남는 쪽이 더 많아."},
], ['x.compareLen', 'x.compareMore', 'ms.moreGroup'], ['x.compareLen', 'x.compareMore'], [
  item(u, 'apply', 1, 'picture', '{n}가 시소를 탔더니 {n} 쪽이 아래로 내려갔어. 누가 더 무거울까?', '{n}', vars={"n": NAMES, "f": P("친구", "동생", "형")},
       options=["{f}", "똑같아요"],
       mech={"title": "키로 짐작", "steps": ["키가 큰 사람이 더 무겁다고 생각한다"]},
       meaning={"title": "내려간 쪽이 무겁다", "steps": ["시소는 무거운 쪽이 내려가", "→ {n}"]}),
  item(u, 'apply', 2, 'picture', '같은 컵으로 물을 부었더니 주전자는 {a}컵, 물병은 {b}컵이 들어갔어. 더 많이 담을 수 있는 것은?', '{a>b ? "주전자" : "물병"}', vars={"a": R(3, 9), "b": R(3, 9)}, where="a!==b",
       options=["{a>b ? '물병' : '주전자'}", "똑같아요"],
       mech={"title": "크기로 짐작", "steps": ["겉으로 커 보이는 쪽을 고른다"]},
       meaning={"title": "같은 컵으로 세기", "steps": ["주전자 {a}컵, 물병 {b}컵", "컵 수가 많은 쪽이 더 많이 담겨"]}),
  item(u, 'use', 1, 'picture', '{n}의 연필은 클립 {a}개 길이, 친구의 연필은 클립 {b}개 길이야. 누구 연필이 더 길까?', '{a>b ? n : "친구"}', vars={"n": NAMES, "a": R(3, 8), "b": R(3, 8)}, where="a!==b",
       options=["{a>b ? '친구' : n}", "똑같아요"], hint='클립 수가 많을수록 길어.', explain='클립 {max(a,b)}개가 더 길어'),
  item(u, 'use', 2, 'picture', '사과 {a}개와 귤 {b}개를 하나씩 짝 지었어. 어느 것이 몇 개 남을까?', '{a>b ? "사과" : "귤"} {abs(a-b)}개', vars={"a": R(3, 9), "b": R(3, 9)}, where="a!==b",
       options=["{a>b ? '귤' : '사과'} {abs(a-b)}개", "{a>b ? '사과' : '귤'} {a+b}개"], hint='짝이 없이 남는 쪽을 봐.', explain='{max(a,b)} − {min(a,b)} = {abs(a-b)}개 남아'),
  item(u, 'deep', 1, 'picture', '{n}는 동생보다 키가 크고, 형보다는 작아. 셋 중에서 키가 가장 작은 사람은?', '동생', vars={"n": NAMES},
       options=["{n}", "형"],
       hints=['왜 어렵지? 세 사람을 한꺼번에 비교해야 해.', '뭐가 쉽지? 두 사람씩 비교한 것을 순서대로 놓으면 돼.', '쉬운 걸로 바꾸자: 작은 사람부터 줄을 세워 봐 — 동생, {n}, 형.'],
       explain='동생 < {n} < 형 → 가장 작은 사람은 동생', write='줄을 세운 방법을 한 줄로 써 봐.'),
])

u = 'e1-fifty'
unit(u, 1, '50까지의 수', '수와 연산', 'sense', 'base', [
  {"title": "10 = 하나의 묶음", "text": "9보다 1 큰 수가 <strong>10</strong>. 낱개 10개를 한 묶음으로 묶으면 세기가 쉬워."},
  {"title": "10 만들기", "text": "10칸 틀을 채워 10을 만들어 봐.", "widget": "tenMake", "params": {"a": 6}},
  {"title": "묶음과 낱개", "text": "10개씩 묶음 3개와 낱개 4개는 <strong>34</strong>. 앞자리는 묶음 수, 뒷자리는 낱개 수야."},
], ['ms.make10', 'ms.tensOnes', 'yk.tensOnes', 'x.between'], ['ms.tensOnes', 'x.between'], [
  item(u, 'apply', 1, 'base', '10개씩 묶음 {a}개와 낱개 {b}개는 얼마?', '{10*a+b}', vars={"a": R(1, 4), "b": R(1, 9)},
       options=["{a+b}", "{10*b+a}", "{10*a+b+10}"],
       mech={"title": "하나씩 세기", "steps": ["1부터 {10*a+b}까지 하나씩 센다", "중간에 잊어버린다"]},
       meaning={"title": "묶음 + 낱개", "steps": ["10, 20, … 묶음 {a}개 = {10*a}", "낱개 {b}개 더", "→ {10*a+b}"]}),
  item(u, 'apply', 2, 'base', '{a} + □ = 10', '{10-a}', vars={"a": R(1, 9)},
       options=["{11-a}", "{a}", "{9-a}"],
       mech={"title": "손가락 세기", "steps": ["{a}에서 10까지 손가락으로 센다"]},
       meaning={"title": "10칸 틀", "steps": ["10칸 중 {a}칸이 찼어", "빈칸 = {10-a}칸", "→ {10-a}"]}),
  item(u, 'use', 1, 'base', '{n}는 구슬을 10개씩 {a}봉지와 낱개 {b}개 가지고 있어. 구슬은 모두 몇 개?', '{10*a+b}', vars={"n": NAMES, "a": R(1, 4), "b": R(1, 9)},
       options=["{a+b}", "{10*b+a}", "{10*(a+1)+b}"], hint='봉지 하나에 10개', explain='{10*a} + {b} = {10*a+b}개'),
  item(u, 'use', 2, 'base', '{a}와 {b} 중 더 큰 수는?', '{max(a,b)}', vars={"a": R(11, 49), "b": R(11, 49)}, where="a!==b && floor(a/10)!==floor(b/10)",
       options=["{min(a,b)}", "같아요"], hint='10개씩 묶음 수부터 비교해.', explain='묶음이 더 많은 {max(a,b)}이 더 커'),
  item(u, 'deep', 1, 'base', '{n}가 공책 {N}권을 10권씩 묶으려고 해. 묶음은 몇 개가 되고 몇 권이 남을까?', '{floor(N/10)}묶음, {N%10}권', vars={"n": NAMES, "N": R(21, 49)}, where="N%10!==0",
       options=["{N%10}묶음, {floor(N/10)}권", "{floor(N/10)+1}묶음, {N%10}권"],
       hints=['왜 어렵지? 수가 커서 하나씩 묶기 힘들어.', '뭐가 쉽지? 두 자리 수의 앞자리가 바로 10개씩 묶음 수야.', '쉬운 걸로 바꾸자: {N}의 앞자리와 뒷자리를 봐.'],
       explain='{N} = 10개씩 {floor(N/10)}묶음 + 낱개 {N%10}', write='수의 자리를 보고 바로 안 방법을 한 줄로 써 봐.'),
])

# =============================== 2학기 ===============================
u = 'e1-hundred'
unit(u, 2, '100까지의 수', '수와 연산', 'sense', 'base', [
  {"title": "99 다음은 100", "text": "10개씩 묶음이 10개면 <strong>100</strong>. 60, 70, 80, 90처럼 묶음으로 뛰어 세면 빨라."},
  {"title": "짝수와 홀수", "text": "둘씩 짝을 지었을 때 남는 것이 없으면 <strong>짝수</strong>, 하나가 남으면 <strong>홀수</strong>. 일의 자리 숫자만 봐도 알 수 있어."},
  {"title": "백 칸 판", "text": "백 칸 판에서 오른쪽으로 한 칸은 +1, 아래로 한 칸은 +10. 수가 놓인 자리를 보면 크기가 보여."},
], ['yk.hundredMove', 'x.between', 'x.evenOdd', 'ms.tensOnes'], ['x.evenOdd', 'yk.hundredMove'], [
  item(u, 'apply', 1, 'base', '{a}보다 10 큰 수는?', '{a+10}', vars={"a": R(11, 89)},
       options=["{a+1}", "{a-10}", "{a+11}"],
       mech={"title": "하나씩 10번 세기", "steps": ["{a+1}, {a+2}, … 10번 센다"]},
       meaning={"title": "묶음 하나 더", "steps": ["10 크다 = 10개씩 묶음 하나 더", "앞자리만 1 커져", "→ {a+10}"]}),
  item(u, 'apply', 2, 'split', '{n}가 사탕 {N}개를 동생과 둘씩 똑같이 나누려고 해. 남는 것 없이 나눌 수 있을까?', '{N%2 ? "하나가 남아요" : "남는 것 없이 나눌 수 있어요"}', vars={"n": NAMES, "N": R(11, 40)},
       options=["{N%2 ? '남는 것 없이 나눌 수 있어요' : '하나가 남아요'}"],
       mech={"title": "하나씩 나눠 보기", "steps": ["사탕을 하나씩 나눠 준다", "오래 걸린다"]},
       meaning={"title": "짝수·홀수", "steps": ["일의 자리 숫자 {N%10}", "{N%2 ? '홀수 → 하나 남아' : '짝수 → 남는 게 없어'}"]}),
  item(u, 'use', 1, 'base', '{n}는 줄넘기를 {a}번 했고, 친구는 {b}번 했어. 누가 더 많이 했을까?', '{a>b ? n : "친구"}', vars={"n": NAMES, "a": R(21, 99), "b": R(21, 99)}, where="a!==b",
       options=["{a>b ? '친구' : n}", "똑같아요"], hint='앞자리부터 비교해.', explain='{max(a,b)}이 더 커'),
  item(u, 'use', 2, 'base', '{a}부터 {b}까지 수를 차례로 쓰면 수는 모두 몇 개?', '{b-a+1}', vars={"a": R(51, 80), "d": R(3, 8)}, calc={"b": "a+d"},
       options=["{b-a}", "{b-a+2}", "{b}"], hint='손가락으로 하나씩 세어 봐. 처음 수도 세야 해!', explain='{a}, …, {b} → {b-a+1}개'),
  item(u, 'deep', 1, 'base', '숫자 카드 {x}, {y}, {z} 중 두 장으로 만들 수 있는 두 자리 수 중 가장 큰 짝수는?', '{best}', vars={"x": R(1, 9), "y": R(1, 9), "z": R(1, 9)}, where="x!==y && y!==z && x!==z && (x%2===0 || y%2===0 || z%2===0)",
       calc={"best": "max(...[[x,y],[y,x],[x,z],[z,x],[y,z],[z,y]].map(p=>p[1]%2===0 ? p[0]*10+p[1] : 0))", "big": "max(x*10+y,y*10+x,x*10+z,z*10+x,y*10+z,z*10+y)"},
       options=["{big===best ? best-2 : big}", "{best+1}"],
       hints=['왜 어렵지? 가장 큰 수와 짝수 두 가지를 함께 생각해야 해.', '뭐가 쉽지? 짝수는 일의 자리 숫자만 보면 돼.', '쉬운 걸로 바꾸자: 일의 자리에 짝수 카드를 놓고, 남은 큰 카드를 앞에.'],
       explain='일의 자리에 짝수 카드, 앞자리에 가장 큰 카드 → {best}', write='일의 자리부터 정한 까닭을 한 줄로 써 봐.'),
])

u = 'e1-addsub1'
unit(u, 2, '덧셈과 뺄셈 (1)', '수와 연산', 'sense', 'base', [
  {"title": "같은 자리끼리", "text": "23 + 4 는 낱개끼리 3 + 4 = 7 → 27. 묶음은 묶음끼리, 낱개는 낱개끼리!"},
  {"title": "몇십 더하기", "text": "20 + 30 은 10개씩 묶음 2개 + 3개 = 5개 → 50."},
  {"title": "빼기도 같은 자리끼리", "text": "38 − 5 는 낱개 8 − 5 = 3 → 33. 46 − 20 은 묶음 4 − 2 = 2 → 26."},
], ['ms.add2d1d', 'yk.tensOnes', 'yk.missingAdd'], ['ms.add2d1d'], [
  item(u, 'apply', 1, 'base', '{a} + {b} = ?', '{a+b}', vars={"a": R(11, 85), "b": R(1, 8)}, where="a%10+b<10",
       options=["{a+b*10}", "{a+b+1}", "{a+b-1}"],
       mech={"title": "자리 헷갈리기", "steps": ["{b}를 묶음 자리에 더한다", "→ {a+b*10}"]},
       meaning={"title": "낱개끼리", "steps": ["낱개 {a%10} + {b} = {a%10+b}", "묶음은 그대로 {floor(a/10)}", "→ {a+b}"]}),
  item(u, 'apply', 2, 'base', '{a}0 + {b}0 = ?', '{10*(a+b)}', vars={"a": R(1, 5), "b": R(1, 4)}, where="a+b<10",
       options=["{a+b}", "{10*(a+b)+10}", "{a}{b}0"],
       mech={"title": "숫자만 더하기", "steps": ["{a} + {b} = {a+b}라고 쓴다"]},
       meaning={"title": "묶음끼리", "steps": ["10개씩 묶음 {a}개 + {b}개", "= {a+b}묶음", "→ {10*(a+b)}"]}),
  item(u, 'use', 1, 'base', '{n}는 스티커 {a}장이 있는데 {b}장을 더 받았어. 스티커는 모두 몇 장?', '{a+b}', vars={"n": NAMES, "a": R(21, 64), "b": R(2, 5)}, where="a%10+b<10",
       options=["{a-b}", "{a+b+10}", "{a+b-1}"], hint='낱개끼리 더해.', explain='{a} + {b} = {a+b}장'),
  item(u, 'use', 2, 'base', '귤이 {a}개 있었는데 {b}개를 먹었어. 남은 귤은?', '{a-b}', vars={"a": R(25, 69), "b": R(1, 5)}, where="a%10>=b",
       options=["{a+b}", "{a-b*10}", "{a-b+1}"], hint='낱개끼리 빼.', explain='{a} − {b} = {a-b}개'),
  item(u, 'deep', 1, 'base', '{n}가 구슬 {a}개를 가지고 있었어. 친구에게 {b}개를 받고 동생에게 {c}개를 주었어. 지금 구슬은 몇 개?', '{a+b-c}', vars={"n": NAMES, "a": R(21, 45), "b": R(1, 4), "c": R(1, 4)}, where="a%10+b<10 && (a+b)%10>=c && b!==c",
       options=["{a+b+c}", "{a-b+c}", "{a}"],
       hints=['왜 어렵지? 받기와 주기가 함께 나와.', '뭐가 쉽지? 차례대로 하나씩 계산하면 돼.', '쉬운 걸로 바꾸자: 먼저 {a} + {b}, 그다음 − {c}.'],
       explain='{a} + {b} = {a+b}, {a+b} − {c} = {a+b-c}개', write='차례대로 계산한 방법을 한 줄로 써 봐.'),
])

u = 'e1-shapeclock'
unit(u, 2, '모양과 시각', '도형·측정', 'shape', 'sameShape', [
  {"title": "□ △ ○ 모양", "text": "뾰족한 곳이 4군데면 □ 모양, 3군데면 △ 모양, 뾰족한 곳 없이 둥글면 ○ 모양이야."},
  {"title": "몇 시", "text": "긴바늘이 <strong>12</strong>를 가리키면 '몇 시'. 짧은바늘이 가리키는 숫자가 시야."},
  {"title": "몇 시 30분", "text": "긴바늘이 <strong>6</strong>을 가리키면 '30분'. 이때 짧은바늘은 두 숫자 사이에 있어 — 앞 숫자가 시!"},
], ['x.shape2d', 'x.clockHalf'], ['x.clockHalf', 'x.shape2d'], [
  item(u, 'apply', 1, 'sameShape', '{n}가 △ 모양 {a}개를 그렸어. 뾰족한 곳은 모두 몇 군데?', '{3*a}', vars={"n": NAMES, "a": R(2, 4)},
       options=["{a}", "{3*a+1}", "{4*a}"],
       mech={"title": "그려서 세기", "steps": ["△를 {a}개 그리고 하나씩 센다"]},
       meaning={"title": "하나에 3군데", "steps": ["△ 하나 = 뾰족한 곳 3", "{a}개 → 3씩 {a}번", "= {3*a}"]}),
  item(u, 'apply', 2, 'base', '긴바늘이 12, 짧은바늘이 {h}을 가리키면 몇 시일까?', '{h}시', vars={"h": R(1, 12)},
       options=["12시", "{h}시 30분", "{h%12+1}시"],
       mech={"title": "긴바늘을 시로 읽기", "steps": ["긴바늘이 12니까 12시라고 읽는다"]},
       meaning={"title": "짧은바늘이 시", "steps": ["긴바늘 12 → 정각", "짧은바늘 {h} → {h}시"]}),
  item(u, 'use', 1, 'base', '{n}는 {h}시에 밥을 먹기 시작해서 30분 뒤에 다 먹었어. 다 먹은 시각은?', '{h}시 30분', vars={"n": NAMES, "h": R(6, 9)},
       options=["{h+1}시", "{h}시", "{h+1}시 30분"], hint='긴바늘이 반 바퀴 돌면 30분', explain='{h}시 + 30분 = {h}시 30분'),
  item(u, 'use', 2, 'sameShape', '{n}가 □ 모양 {a}개와 △ 모양 {b}개를 그렸어. 뾰족한 곳은 모두 몇 군데?', '{4*a+3*b}', vars={"n": NAMES, "a": R(1, 2), "b": R(1, 2)},
       options=["{a+b}", "{4*(a+b)}", "{3*(a+b)}"], hint='□ 하나에 4군데, △ 하나에 3군데', explain='{4*a} + {3*b} = {4*a+3*b}군데'),
  item(u, 'deep', 1, 'base', '지금은 {h}시 30분이야. 1시간 30분 뒤에는 몇 시일까?', '{h+2}시', vars={"h": R(1, 9), "n": NAMES},
       options=["{h+1}시 30분", "{h+1}시", "{h+2}시 30분"],
       hints=['왜 어렵지? 시간이 시와 분 두 가지로 흘러가.', '뭐가 쉽지? 1시간 뒤와 30분 뒤를 나눠서 생각하면 돼.', '쉬운 걸로 바꾸자: {h}시 30분 → 1시간 뒤 {h+1}시 30분 → 30분 뒤?'],
       explain='{h}시 30분 → {h+1}시 30분 → {h+2}시', write='두 번에 나눠 생각한 방법을 한 줄로 써 봐.'),
])

u = 'e1-addsub2'
unit(u, 2, '덧셈과 뺄셈 (2)', '수와 연산', 'sense', 'easyNum', [
  {"title": "10을 먼저 만들기", "text": "8 + 5 는 5를 2와 3으로 갈라서 8 + 2 = 10, 10 + 3 = 13. <strong>10을 먼저 만들면</strong> 쉬워."},
  {"title": "10칸 틀로 보기", "text": "8을 채우고 10까지 몇 칸 남았는지 봐.", "widget": "tenMake", "params": {"a": 8}},
  {"title": "10에서 빼기", "text": "13 − 5 는 13을 10과 3으로 갈라 10 − 5 = 5, 5 + 3 = 8. <strong>10에서 먼저 빼기</strong>!"},
  {"title": "세 수 더하기", "text": "4 + 7 + 6 은 4 + 6 = 10을 먼저 찾아서 10 + 7 = 17."},
], ['ms.make10', 'ms.carryAdd', 'ms.borrowSub', 'x.addThree'], ['ms.carryAdd', 'ms.borrowSub'], [
  item(u, 'apply', 1, 'easyNum', '{a} + {b} = ?', '{a+b}', vars={"a": R(6, 9), "b": R(3, 9)}, where="a+b>10",
       options=["{a+b-1}", "{a+b+1}", "{a+b-10}"],
       mech={"title": "손가락 이어 세기", "steps": ["{a}에서 {b}번 이어 센다", "손가락이 모자란다"]},
       meaning={"title": "10 만들기", "steps": ["{b}를 {10-a}와 {a+b-10}으로 가르기", "{a} + {10-a} = 10", "10 + {a+b-10} = {a+b}"]}),
  item(u, 'apply', 2, 'easyNum', '{a} − {b} = ?', '{a-b}', vars={"a": R(11, 18), "b": R(3, 9)}, where="a%10<b && a-b>0",
       options=["{a-b+1}", "{a-b-1}", "{b-a%10}"],
       mech={"title": "거꾸로 세기", "steps": ["{a}에서 {b}번 거꾸로 센다"]},
       meaning={"title": "10에서 빼기", "steps": ["{a} = 10 + {a-10}", "10 − {b} = {10-b}", "{10-b} + {a-10} = {a-b}"]}),
  item(u, 'use', 1, 'easyNum', '{n}는 딸기 {a}개를 먹고 {b}개를 더 먹었어. 모두 몇 개?', '{a+b}', vars={"n": NAMES, "a": R(5, 9), "b": R(4, 9)}, where="a+b>10",
       options=["{a+b-10}", "{a+b+1}", "{a-b}"], hint='10을 먼저 만들어 봐.', explain='{a} + {b} = {a+b}개'),
  item(u, 'use', 2, 'easyNum', '공원에 비둘기 {a}마리가 있었는데 {b}마리가 날아갔어. 남은 비둘기는?', '{a-b}', vars={"a": R(11, 17), "b": R(4, 9)}, where="a%10<b",
       options=["{a+b}", "{a-b+1}", "{b}"], hint='10에서 먼저 빼 봐.', explain='{a} − {b} = {a-b}마리'),
  item(u, 'deep', 1, 'easyNum', '{a} + □ = {a+b} 에서 □는?', '{b}', vars={"a": R(5, 9), "b": R(3, 9)}, where="a+b>10",
       options=["{b+1}", "{a+b}", "{a}"],
       hints=['왜 어렵지? 더할 수가 비어 있어.', '뭐가 쉽지? {a}에서 10까지, 10에서 {a+b}까지 나눠서 세면 돼.', '쉬운 걸로 바꾸자: {a} → 10은 {10-a}, 10 → {a+b}는 {a+b-10}.'],
       explain='{10-a} + {a+b-10} = {b}', write='10을 거쳐 간 방법을 한 줄로 써 봐.'),
])

u = 'e1-rule'
unit(u, 2, '규칙 찾기', '변화와 관계', 'change', 'diff', [
  {"title": "되풀이 찾기", "text": "🍎🍌🍎🍌 처럼 <strong>되풀이되는 묶음</strong>을 찾으면 다음에 올 것을 알 수 있어."},
  {"title": "수의 규칙", "text": "2, 4, 6, 8 은 2씩 커져. 백 칸 판에서 오른쪽으로 갈수록 1씩, 아래로 갈수록 10씩 커져."},
  {"title": "규칙 기계", "text": "□에 수를 넣으면 ○가 나와. 어떤 규칙일까?", "widget": "ruleMachine", "params": {"k": 1, "m": 2}},
], ['yk.nextInPattern', 'yk.growBy'], ['yk.nextInPattern'], [
  item(u, 'apply', 1, 'diff', '{p}… 다음에 올 모양은?', '{ans}', vars={"i": R(0, 2), "r": R(2, 3)}, calc={"p": "['🍎🍌','🔴🔵🔵','⭐🌙'][i].repeat(r)", "ans": "['🍎','🔴','⭐'][i]", "o1": "['🍌','🔵','🌙'][i]"},
       options=["{o1}", "🍇"],
       mech={"title": "마지막 것 따라 쓰기", "steps": ["마지막 모양을 한 번 더 쓴다"]},
       meaning={"title": "되풀이 묶음", "steps": ["되풀이되는 묶음을 찾아", "묶음이 끝났으니 처음 모양부터", "→ {ans}"]}),
  item(u, 'apply', 2, 'diff', '{a}, {a+d}, {a+2*d}, {a+3*d}, □', '{a+4*d}', vars={"a": R(1, 10), "d": P(1, 2, 5, 10)},
       options=["{a+3*d+1}", "{a+5*d}", "{a+4*d+1}"],
       mech={"title": "느낌으로", "steps": ["다음 수를 짐작한다"]},
       meaning={"title": "얼마씩?", "steps": ["{a}에서 {a+d}로 {d} 커져", "계속 {d}씩", "→ {a+4*d}"]}),
  item(u, 'use', 1, 'diff', '{n}가 계단을 올라가며 {d}칸씩 세었어. {d}, {2*d}, {3*d}, … 다섯 번째로 센 수는?', '{5*d}', vars={"n": NAMES, "d": P(2, 5, 10)},
       options=["{4*d}", "{6*d}", "{5*d+1}"], hint='{d}씩 뛰어 세기', explain='{d}, {2*d}, {3*d}, {4*d}, {5*d}'),
  item(u, 'use', 2, 'diff', '백 칸 판에서 {a}의 바로 아래 칸에 있는 수는?', '{a+10}', vars={"a": R(11, 80)},
       options=["{a+1}", "{a-10}", "{a+11}"], hint='아래로 한 칸 = 10 더', explain='{a} + 10 = {a+10}'),
  item(u, 'deep', 1, 'diff', '{n}가 {p} 이 규칙으로 구슬 {k}개를 늘어놓으면 {e}는 몇 개일까?', '{cnt}', vars={"n": NAMES, "i": R(0, 1), "k": R(9, 18)}, calc={"p": "['🔴🔵','🔴🔵🔵'][i]", "e": "['🔴','🔵'][i]", "cnt": "i===0 ? floor((k+1)/2) : 2*floor(k/3)+max(0,k%3-1)"},
       options=["{k}", "{cnt+1}", "{k-cnt}"],
       hints=['왜 어렵지? {k}개를 다 그리기 귀찮아.', '뭐가 쉽지? 되풀이 묶음 하나에 {e}가 몇 개인지 알면 돼.', '쉬운 걸로 바꾸자: 묶음이 몇 번 되풀이되는지 세고, 묶음마다 {e}의 수를 곱해.'],
       explain='묶음 {p}를 되풀이 → {k}개 중 {e}는 {cnt}개', write='묶음으로 나눠 센 방법을 한 줄로 써 봐.'),
])

u = 'e1-addsub3'
unit(u, 2, '덧셈과 뺄셈 (3)', '수와 연산', 'sense', 'split', [
  {"title": "덧셈과 뺄셈은 가족", "text": "7 + 5 = 12 이면 12 − 5 = 7, 12 − 7 = 5. 세 수가 한 가족이라 서로 바꿔 쓸 수 있어."},
  {"title": "□ 찾기", "text": "□ + 4 = 11 은 '11 − 4 = □'로 바꿔. 모르는 수를 뺄셈으로 찾을 수 있어."},
  {"title": "식 만들기", "text": "이야기를 읽고 '모으기'면 +, '덜어 내기'나 '비교'면 − 를 골라 식을 만들어."},
], ['yk.factFamily', 'yk.missingAdd', 'yk.backFind', 'ms.carryAdd', 'ms.borrowSub'], ['yk.missingAdd', 'yk.backFind'], [
  item(u, 'apply', 1, 'split', '{a} + {b} = {a+b} 이면 {a+b} − {b} = ?', '{a}', vars={"a": R(4, 9), "b": R(3, 9)}, where="a+b>10 && a!==b",
       options=["{b}", "{a+b}", "{a+1}"],
       mech={"title": "새로 계산", "steps": ["{a+b} − {b}를 처음부터 계산한다"]},
       meaning={"title": "세 수 가족", "steps": ["{a}, {b}, {a+b}는 한 가족", "{a+b}에서 {b}를 빼면 남은 가족 {a}"]}),
  item(u, 'apply', 2, 'split', '□ − {b} = {c}', '{b+c}', vars={"b": R(3, 9), "c": R(2, 9)}, where="b+c>10",
       options=["{c-b > 0 ? c-b : b}", "{b+c+1}", "{c}"],
       mech={"title": "아무 수나 넣기", "steps": ["수를 하나씩 넣어 본다"]},
       meaning={"title": "거꾸로 더하기", "steps": ["빼서 {c}가 남았으면", "처음 수 = {c} + {b}", "= {b+c}"]}),
  item(u, 'use', 1, 'split', '{n}는 사탕을 {b}개 먹었더니 {c}개가 남았어. 처음에 사탕은 몇 개였을까?', '{b+c}', vars={"n": NAMES, "b": R(3, 8), "c": R(3, 9)}, where="b+c>10",
       options=["{c}", "{c-b > 0 ? c-b : b+1}", "{b+c+1}"], hint='먹은 것과 남은 것을 모아.', explain='{b} + {c} = {b+c}개'),
  item(u, 'use', 2, 'split', '빨간 꽃은 {a}송이, 노란 꽃은 {b}송이야. 빨간 꽃이 몇 송이 더 많을까?', '{a-b}', vars={"a": R(11, 17), "b": R(3, 9)}, where="a>b",
       options=["{a+b}", "{a-b+1}", "{b}"], hint='비교할 때는 빼기!', explain='{a} − {b} = {a-b}송이'),
  item(u, 'deep', 1, 'split', '어떤 수에서 {b}를 빼야 할 것을 잘못해서 더했더니 {c}가 되었어. 바르게 계산하면?', '{c-2*b}', vars={"b": R(2, 5), "c": R(13, 18)}, where="c-2*b>0",
       options=["{c-b}", "{c}", "{c+b}"],
       hints=['왜 어렵지? 어떤 수를 몰라.', '뭐가 쉽지? 더한 것을 다시 빼면 어떤 수가 나와.', '쉬운 걸로 바꾸자: 어떤 수 = {c} − {b}, 그다음 − {b}.'],
       explain='어떤 수 = {c} − {b} = {c-b}, 바른 값 = {c-b} − {b} = {c-2*b}', write='거꾸로 가서 어떤 수를 찾은 방법을 한 줄로 써 봐.'),
])
grades = {"grade": "e1", "name": "1학년", "terms": TERMS}
def dump(path, obj):
    with open(os.path.join(V, path), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write('\n')
dump('grades/e1.json', grades)
for un in UNITS:
    dump(f'units/{un["id"]}.json', un)
    dump(f'bank/{un["id"]}.json', {"unit": un["id"], "items": BANK[un["id"]]})
print('단원', len(UNITS), '문항', sum(len(v) for v in BANK.values()))
