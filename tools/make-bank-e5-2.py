# 5학년 2학기 문제은행·단원 생성 스크립트(원본). 고친 뒤: python3 tools/make-bank-e5-2.py && node tools/check-bank.mjs
import json
V='/home/claude/wonri-engine/v1'
R=lambda a,b:{"r":[a,b]}
P=lambda *x:{"pick":list(x)}
def item(uid,step,n,tool,text,answer,**kw):
    q={"id":f"{uid}-{step}-{n:02d}","step":step,"tool":tool,"text":text,"answer":answer,"reviewed":False}; q.update(kw); return q
def save(uid,items): json.dump({"unit":uid,"items":items},open(f'{V}/bank/{uid}.json','w'),ensure_ascii=False,indent=1)
units=[]
def unit(id,title,area,line,tool,slides,drill,use_gen):
    u={"id":id,"subject":"math","grade":"e5","term":2,"title":title,"area":area,"standards":[],"line":line,"tool":tool,
       "didim":{"slides":slides},"apply":{"from":"bank","n":2},"drill":{"types":drill,"n":10,"pass":8},
       "use":{"from":"bank","gen":use_gen,"n":5,"pass":4},"deep":{"from":"bank","n":1}}
    units.append(u); json.dump(u,open(f'{V}/units/{id}.json','w'),ensure_ascii=False,indent=1)

# ---------- 7. 수의 범위와 어림하기 ----------
u='e5-round'
unit(u,'수의 범위와 어림하기','수와 연산','sense','base',[
 {"title":"이상·이하 = 울타리 기둥도 안","text":"'120 이상'은 120을 <strong>포함</strong>해서 그보다 큰 수. 기둥에 딱 선 친구도 들어가서 꽉 찬 점(●)으로 그려."},
 {"title":"초과·미만 = 기둥은 밖","text":"'120 초과'는 120은 빼고 그보다 큰 수만. 기둥에 선 친구는 아쉽게 탈락이라 빈 점(○)으로 그려."},
 {"title":"울타리와 문지기","text":"수가 두 울타리 사이에 있을 때, 올림·버림·반올림을 하면 어느 울타리로 갈까? 세 버튼을 다 눌러 봐.","widget":"roundGate","params":{"n":236,"unit":10}},
 {"title":"어림 = 기준 잡기","text":"정확한 수 대신 가까운 기준(10, 100)으로 바꾸면 계산과 비교가 쉬워져. 버스 자리처럼 <strong>모자라면 안 될 때는 올림</strong>, 지폐로 바꿀 때처럼 <strong>모자란 건 못 쓸 때는 버림</strong>."}
],["x.rangeIn","x.rangeCount","x.roundUpDown","yk.roundTo"],["x.roundUpDown","x.rangeCount"])
save(u,[
 item(u,'apply',1,'base','{a} 이상 {b} 미만인 자연수는 모두 몇 개?','{b-a}',vars={"a":R(12,60),"w":R(5,15)},calc={"b":"a+w"},options=["{b-a+1}","{b-a-1}","{b-a+2}"],
  mech={"title":"하나씩 쓰고 세기","steps":["{a}, {a+1}, {a+2}, … {b-1} 을 모두 쓰기","세어 보면 {b-a}개"]},
  meaning={"title":"울타리 기둥 따지기","steps":["{a}부터 {b}까지는 {b-a+1}개","{a}(이상)는 안, {b}(미만)는 밖 → 하나 빼기","{b-a+1} − 1 = {b-a}"]}),
 item(u,'apply',2,'base','{n}을 반올림하여 백의 자리까지 나타내면?','{round(n/100)*100}',vars={"n":R(1001,9899)},where="n%100!==0 && n%100!==50",
  calc={"lo":"floor(n/100)*100","hi":"floor(n/100)*100+100","g":"floor((n%100)/10)"},options=["{lo}","{hi}","{round(n/1000)*1000}","{hi+100}"],
  mech={"title":"규칙 외워 적용","steps":["십의 자리 숫자를 본다: {g}","5 이상이면 올리고, 4 이하면 버린다","→ {round(n/100)*100}"]},
  meaning={"title":"가까운 울타리 찾기","steps":["{n}은 {lo}와 {hi} 두 울타리 사이","가운데(문지기) {lo+50}보다 {n>lo+50?'크니까 위':'작으니까 아래'} 울타리가 더 가까워","→ {round(n/100)*100}"]}),
 item(u,'use',1,'base','한 번에 {c}명까지 탈 수 있는 {v}로 {N}명이 모두 건너가려면 적어도 몇 번 가야 할까?','{ceil(N/c)}',
  vars={"v":P("배","케이블카","보트"),"c":P(6,8,10,12),"N":R(25,95)},where="N%c!==0",options=["{floor(N/c)}","{ceil(N/c)+1}","{round(N/10)}"],
  hint='남는 사람도 타야 해 — 올림이야!',explain='{N} ÷ {c} = {floor(N/c)} … {N%c}, 남은 {N%c}명도 가야 하니까 {ceil(N/c)}번'),
 item(u,'use',2,'base','동전 {m}원을 1000원짜리 지폐로만 바꾸면 지폐는 최대 몇 장?','{floor(m/1000)}',vars={"m":R(2100,9900)},where="m%1000!==0",
  options=["{ceil(m/1000)}","{round(m/100)}","{floor(m/1000)-1}"],hint='1000원이 안 되는 돈은 지폐로 못 바꿔 — 버림!',explain='{m} → 버림 → {floor(m/1000)*1000}원 → {floor(m/1000)}장'),
 item(u,'use',3,'base','키 {h}cm {w} 탈 수 있는 놀이기구야. 친구들 키가 {hs}일 때 탈 수 있는 친구는 몇 명?','{cnt}',
  vars={"h":P(120,125,130,135),"w":P("이상만","초과만"),"d":P([-3,0,2,5,-1],[0,4,-2,1,7],[-4,3,0,6,-2])},
  calc={"arr":"d.map(x=>h+x)","hs":"arr.map(x=>x+'cm').join(', ')","cnt":"arr.filter(x=>w==='이상만'?x>=h:x>h).length"},
  options=["{cnt+1}","{cnt-1}","{arr.length}"],hint='기둥 {h}cm인 친구는 {w==="이상만"?"들어가":"못 들어가"}!',explain='{w}: {arr.filter(x=>w==="이상만"?x>=h:x>h).join(", ")} → {cnt}명'),
 item(u,'deep',1,'base','어떤 수를 반올림하여 백의 자리까지 나타냈더니 {t}이 되었어. 그 수가 {p}의 배수라면, 될 수 있는 수는 모두 몇 개?','{cnt}',
  vars={"t":P(300,500,700,800,1200),"p":P(7,9,11,12,13)},calc={"cnt":"[...Array(100).keys()].map(i=>t-50+i).filter(x=>x%p===0).length","lst":"[...Array(100).keys()].map(i=>t-50+i).filter(x=>x%p===0).join(', ')"},
  hints=['왜 어렵지? 반올림 전 수도 모르고, 배수까지 따져야 해.','뭐가 쉽지? 반올림해서 {t}이 되는 수의 범위부터: {t-50} 이상 {t+50} 미만.','쉬운 걸로 바꾸자: 그 울타리 안에서 {p}의 배수만 세면 돼.'],
  explain='{t-50} 이상 {t+50} 미만의 {p}의 배수: {lst} → {cnt}개',write='범위를 먼저 정한 이유를 써 봐.'),
 item(u,'deep',2,'base','{N}명이 {c}인승 버스를 타고 현장체험학습을 가. 모두 타려면 버스가 몇 대 필요하고, 빈자리는 몇 개일까? (빈자리 수를 답해)','{ceil(N/c)*c-N}',
  vars={"N":R(83,230),"c":P(25,35,45)},where="N%c!==0",
  hints=['왜 어렵지? 나눗셈 몫만 보면 버스가 모자라.','뭐가 쉽지? 남는 사람도 타야 하니 버스 수는 올림!','쉬운 걸로 바꾸자: 버스 {ceil(N/c)}대의 전체 자리 {ceil(N/c)*c}에서 {N}명을 빼.'],
  explain='버스 {ceil(N/c)}대 × {c}자리 = {ceil(N/c)*c}, 빈자리 {ceil(N/c)*c-N}개',write='왜 올림을 해야 하는지 써 봐.')
])

# ---------- 8. 분수의 곱셈 ----------
u='e5-fracmul'
unit(u,'분수의 곱셈','수와 연산','area','picture',[
 {"title":"분수 × 자연수 = 같은 조각 여러 번","text":"2/3 × 4 는 2/3을 4번 더한 것. 조각 크기(분모)는 그대로, 조각 수(분자)만 늘어나."},
 {"title":"자연수 × 분수 = 전체 중 일부","text":"12 × 3/4 은 '12의 3/4'. 12를 4묶음으로 나눈 것 중 3묶음 → 9."},
 {"title":"부분의 부분 = 겹친 넓이","text":"정사각형을 세로로, 가로로 칠해 봐. 두 번 칠해진 칸이 분수 × 분수야.","widget":"areaOverlap","params":{"a":2,"b":3,"c":3,"d":4}},
 {"title":"곱했는데 왜 작아질까?","text":"1보다 작은 수를 곱하면 '일부만' 가져오는 거라 원래보다 작아져. 곱셈 = 늘리기가 아니라 <strong>몇 배 하기</strong>야."}
],["x.fracOfWhole","x.fracTimesFrac","x.fracBigSmall","ms.fracTimesN"],["x.fracOfWhole","x.fracTimesFrac"])
save(u,[
 item(u,'apply',1,'picture','{a}/{b} × {c}/{d} = ?','{frac(a*c,b*d)}',vars={"a":R(1,4),"b":R(2,6),"c":R(1,5),"d":R(2,6)},where="a<b && c<d && gcd(a,b)===1 && gcd(c,d)===1",
  options=["{frac(a+c,b+d)}","{frac(a*d,b*c)}","{frac(a*c,b+d)}"],
  mech={"title":"분자끼리, 분모끼리","steps":["분자 {a} × {c} = {a*c}","분모 {b} × {d} = {b*d}","{a*c}/{b*d}{a*c!==a*c/gcd(a*c,b*d)?' → 약분 '+frac(a*c,b*d):''}"]},
  meaning={"title":"겹친 넓이","steps":["정사각형을 세로로 {b}칸 나눠 {a}칸 칠하기","가로로 {d}칸 나눠 {c}칸 칠하기","전체 {b*d}칸 중 겹친 칸 {a*c}칸 → {frac(a*c,b*d)}"]}),
 item(u,'apply',2,'split','{N} × {a}/{b} = ?','{N*a/b}',vars={"b":R(3,9),"a":R(1,8),"k":R(2,9)},where="a<b && gcd(a,b)===1",calc={"N":"b*k"},options=["{N*a}","{k}","{N-k}"],
  mech={"title":"분자에 곱하고 분모로 나누기","steps":["{N} × {a} = {N*a}","{N*a} ÷ {b} = {N*a/b}"]},
  meaning={"title":"전체 중 일부","steps":["{N}을 {b}묶음으로 똑같이 나누면 한 묶음 {k}","그중 {a}묶음 → {k} × {a} = {N*a/b}"]}),
 item(u,'use',1,'split','우리 반 {N}명 중 {a}/{b}가 {g}이고, 그중 {c}/{d}가 안경을 썼어. 안경 쓴 {g}은 몇 명?','{N*a*c/(b*d)}',
  vars={"N":P(24,28,30,32,36),"g":P("남학생","여학생"),"a":R(1,3),"b":R(2,4),"c":R(1,3),"d":R(2,4)},where="a<b && c<d && gcd(a,b)===1 && gcd(c,d)===1 && (N*a)%b===0 && (N*a*c)%(b*d)===0",
  options=["{N*a/b}","{N*c/d}","{N*a*c/(b*d)+1}"],hint='먼저 {g} 수부터, 그다음 그중 일부!',explain='{N} × {a}/{b} = {N*a/b}명, {N*a/b} × {c}/{d} = {N*a*c/(b*d)}명'),
 item(u,'use',2,'times','1시간의 {a}/{b}은 몇 분?','{60*a/b}',vars={"b":P(2,3,4,5,6,10,12),"a":R(1,11)},where="a<b && gcd(a,b)===1",options=["{60/b}","{60*a/b+5}","{a*10+b}","{60*a/b-5}"],
  hint='1시간 = 60분. 60분을 {b}묶음으로!',explain='60 ÷ {b} × {a} = {60*a/b}분'),
 item(u,'use',3,'picture','가로 {a}/{b} m, 세로 {c}/{d} m 직사각형 꽃밭의 넓이는 몇 m²?','{frac(a*c,b*d)}',vars={"a":R(1,5),"b":R(2,6),"c":R(1,5),"d":R(2,6)},where="a<b && c<d && gcd(a,b)===1 && gcd(c,d)===1",
  options=["{frac(a+c,b+d)}","{frac(a*c,b+d)}","{frac(a*d+c*b,b*d)}"],hint='넓이 = 가로 × 세로. 1m² 정사각형 안에서 겹친 칸!',explain='{a}/{b} × {c}/{d} = {frac(a*c,b*d)}'),
 item(u,'deep',1,'times','어떤 수의 {a}/{b}이 {k*a}이야. 같은 수의 {c}/{d}은 얼마?','{k*b*c/d}',vars={"a":R(1,4),"b":R(3,7),"k":R(2,8),"c":R(1,5),"d":R(2,6)},where="a<b && c<d && gcd(a,b)===1 && gcd(c,d)===1 && (k*b*c)%d===0",
  hints=['왜 어렵지? 어떤 수가 뭔지 몰라.','뭐가 쉽지? {a}/{b}이 {k*a}이면, 1/{b}은 {k}이야.','쉬운 걸로 바꾸자: 전체(어떤 수)는 {k} × {b} = {k*b}, 그다음 {c}/{d}을 구해.'],
  explain='어떤 수 {k*b}, {k*b} × {c}/{d} = {k*b*c/d}',write='1/{b}을 먼저 구한 이유를 써 봐.'),
 item(u,'deep',2,'picture','끈의 1/2을 쓰고, 남은 끈의 1/3을 쓰고,{more} 남은 끈의 1/{n}을 썼더니 {r} m가 남았어. 처음 끈은 몇 m?','{r*n}',
  vars={"n":R(4,7),"r":R(2,9)},calc={"more":"[...Array(n-4).keys()].map(i=>' 남은 끈의 1/'+(i+4)+'을 쓰고,').join('')"},
  hints=['왜 어렵지? 매번 남은 것의 일부라 헷갈려.','뭐가 쉽지? 남은 비율만 곱해 봐: 1/2 × 2/3 × 3/4 …','쉬운 걸로 바꾸자: 분자·분모가 서로 지워져서 처음의 1/{n}만 남아.'],
  explain='남은 비율 1/{n} → {r} × {n} = {r*n} m',write='어떤 수들이 서로 지워졌는지 써 봐.')
])

# ---------- 9. 합동과 대칭 ----------
u='e5-congr'
unit(u,'합동과 대칭','도형과 측정','shape','ignore',[
 {"title":"합동 = 완전히 겹쳐지는 것","text":"돌리거나 뒤집어도 상관없어. <strong>위치와 방향은 무시</strong>하고 모양과 크기만 같으면 합동."},
 {"title":"짝꿍 찾기: 대응점·대응변·대응각","text":"겹쳤을 때 만나는 점·변·각이 짝꿍. 짝꿍 변의 길이, 짝꿍 각의 크기는 같아."},
 {"title":"접어 볼까, 돌려 볼까","text":"도형을 반으로 접어 겹치면 선대칭, 반 바퀴 돌려 겹치면 점대칭. 네 가지 도형으로 해 봐.","widget":"foldTurn","params":{}},
 {"title":"대칭축·대칭의 중심은 '가운데'","text":"대응점끼리 이으면 대칭축(또는 대칭의 중심)이 그 선분을 <strong>똑같이 반</strong>으로 나눠."}
],["x.congrSide","x.symAxes","x.pointSym"],["x.congrSide","x.symAxes"])
save(u,[
 item(u,'apply',1,'ignore','삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 합동이야(ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ). 각 ㄱ이 {A}°, 각 ㄴ이 {B}°일 때 각 ㅂ은?','{180-A-B}',
  vars={"A":R(30,80),"B":R(35,85)},where="A+B<150 && A!==B",options=["{A}","{B}","{180-A}"],
  mech={"title":"각도기로 재기","steps":["삼각형 ㄹㅁㅂ을 그려 각 ㅂ을 각도기로 잰다","→ {180-A-B}°"]},
  meaning={"title":"짝꿍 + 세 각의 합","steps":["각 ㅂ의 짝꿍은 각 ㄷ","삼각형 세 각의 합은 180°","180 − {A} − {B} = {180-A-B}°"]}),
 item(u,'apply',2,'ignore','선대칭도형에서 점 ㄱ과 대칭축 사이의 거리가 {d}cm야. 점 ㄱ과 그 대응점 사이의 거리는?','{2*d}',vars={"d":R(3,15)},options=["{d}","{d+2}","{4*d}"],
  mech={"title":"자로 재기","steps":["대응점을 찾아 자로 잰다","→ {2*d}cm"]},
  meaning={"title":"접으면 포개진다","steps":["접으면 점 ㄱ과 대응점이 같은 자리에 포개져","대칭축이 두 점 사이의 정확히 가운데","{d} × 2 = {2*d}cm"]}),
 item(u,'use',1,'ignore','점대칭도형에서 대칭의 중심과 점 ㄴ 사이가 {d}cm야. 점 ㄴ과 그 대응점 사이의 거리는?','{2*d}',vars={"d":R(2,12)},options=["{d}","{d*3}","{d+1}"],hint='반 바퀴 돌리면 대칭의 중심이 가운데!',explain='{d} × 2 = {2*d}cm'),
 item(u,'use',2,'split','서로 합동인 직사각형(가로 {w}cm, 세로 {h}cm) 2개를 긴 변끼리 맞붙였어. 만들어진 도형의 둘레는?','{2*(w+2*h)}',vars={"w":R(6,14),"h":R(2,5)},where="w>h",
  options=["{4*(w+h)}","{2*(2*w+h)}","{2*(w+h)}"],hint='붙인 면은 둘레에서 빠져! 새 직사각형의 가로·세로는?',explain='가로 {w}, 세로 {h} × 2 = {2*h} → ({w} + {2*h}) × 2 = {2*(w+2*h)}'),
 item(u,'use',3,'ignore','선대칭도형의 대칭축 한쪽 변들의 길이가 {a}cm, {b}cm, {c}cm야(대칭축 위의 변은 없음). 도형 전체의 둘레는?','{2*(a+b+c)}',vars={"a":R(2,9),"b":R(3,10),"c":R(2,8)},
  options=["{a+b+c}","{2*(a+b+c)+2}","{3*(a+b+c)}"],hint='반대쪽에도 똑같은 변이 있어.',explain='({a} + {b} + {c}) × 2 = {2*(a+b+c)}'),
 item(u,'deep',1,'ignore','정{nm}각형에 대칭축을 모두 그으면, 도형이 똑같은 조각 몇 개로 나뉠까?','{2*n}',vars={"nn":P([3,"삼"],[4,"사"],[5,"오"],[6,"육"],[8,"팔"])},calc={"n":"nn[0]","nm":"nn[1]"},
  hints=['왜 어렵지? 선이 많아서 조각을 하나씩 세기 헷갈려.','뭐가 쉽지? 정{nm}각형의 대칭축은 {n}개, 모두 가운데 한 점을 지나.','쉬운 걸로 바꾸자: 한 점을 지나는 선 {n}개는 둘레를 {2*n}조각으로 나눠.'],
  explain='대칭축 {n}개 → {2*n}조각(모두 합동)',write='조각이 모두 똑같은 이유를 대칭으로 설명해 봐.'),
 item(u,'deep',2,'sameShape','가로 {w}cm, 세로 {h}cm 직사각형을 대각선 하나로 잘랐어. 생긴 두 삼각형은 합동일까? 한 삼각형의 넓이는?','{w*h/2}',vars={"w":R(4,14),"h":R(3,12)},where="(w*h)%2===0",
  hints=['왜 어렵지? 삼각형 넓이를 바로 구하기 어려워.','뭐가 쉽지? 한 조각을 반 바퀴 돌리면 다른 조각과 딱 겹쳐 → 합동!','쉬운 걸로 바꾸자: 똑같은 두 조각이니 직사각형의 반.'],
  explain='합동 → {w} × {h} ÷ 2 = {w*h/2}cm²',write='두 삼각형이 합동인 이유를 써 봐.')
])

# ---------- 10. 소수의 곱셈 ----------
u='e5-decmul'
unit(u,'소수의 곱셈','수와 연산','area','rect',[
 {"title":"소수 × 자연수 = 0.1이 몇 개","text":"0.3 × 4 는 0.1이 3 × 4 = 12개 → 1.2. 분수에서처럼 같은 조각을 여러 번 더한 거야."},
 {"title":"10×10 판에서 겹친 칸","text":"0.3 × 0.4 를 100칸 판에 칠해 봐. 겹친 칸 하나는 0.01이야.","widget":"areaOverlap","params":{"a":3,"b":10,"c":4,"d":10,"decimal":True}},
 {"title":"소수점은 몇 배로 정해져","text":"1.2 × 1.3 = (12 × 13) ÷ 100 = 1.56. 0.1을 두 번 곱하면 1/100, 그래서 소수점 아래 두 자리."},
 {"title":"어림으로 확인","text":"5 × 0.8 은 5보다 작고(4), 5 × 1.2 는 5보다 커(6). 답이 맞는지 <strong>기준 1</strong>로 어림해 봐."}
],["x.decTimesWhole","x.decPlace","x.decGrid","ms.decMul"],["x.decPlace","x.decTimesWhole"])
save(u,[
 item(u,'apply',1,'rect','0.{a} × 0.{b} = ?','{dec(a*b/100)}',vars={"a":R(2,9),"b":R(2,9)},options=["{dec(a*b/10)}","{dec((a+b)/10)}","{dec(a*b/1000)}"],
  mech={"title":"자연수처럼 곱하고 소수점 찍기","steps":["{a} × {b} = {a*b}","소수점 아래 자리 1 + 1 = 2자리","→ {dec(a*b/100)}"]},
  meaning={"title":"100칸 판의 겹친 칸","steps":["가로 10칸 중 {a}칸, 세로 10칸 중 {b}칸 칠하기","겹친 칸 {a*b}칸, 한 칸은 0.01","→ {dec(a*b/100)}"]}),
 item(u,'apply',2,'times','{x} × {n} = ?','{dec(x*n)}',vars={"t":R(11,49),"n":R(3,9)},where="t%10!==0",calc={"x":"dec(t/10)"},options=["{dec(t*n)}","{dec(t*n/100)}","{dec(x+n)}"],
  mech={"title":"세로셈","steps":["{t} × {n} = {t*n} 처럼 곱하기","소수점 한 자리 → {dec(x*n)}"]},
  meaning={"title":"0.1이 몇 개","steps":["{x}은 0.1이 {t}개","{t} × {n} = {t*n}개","0.1이 {t*n}개 → {dec(x*n)}"]}),
 item(u,'use',1,'times','우유 1L가 {p}원이야. {x}L는 얼마?','{p*x}',vars={"p":P(2000,2400,2800,3000),"x":P(0.5,1.5,2.5,0.25,1.25)},where="Number.isInteger(p*x)",
  options=["{p*x*10}","{p*x/2}","{p*x+100}"],hint='{x}L는 1L의 몇 배?',explain='{p} × {x} = {p*x}원'),
 item(u,'use',2,'rect','한 변이 {a} m인 정사각형 화단의 넓이는 몇 m²?','{dec(a*a)}',vars={"t":R(11,25)},where="t%10!==0",calc={"a":"dec(t/10)"},
  options=["{dec(a*4)}","{dec(t*t)}","{dec(t*t/1000)}"],hint='넓이 = 한 변 × 한 변. 소수점 아래 자리를 세어 봐.',explain='{a} × {a} = {dec(a*a)}'),
 item(u,'use',3,'times','1m에 {w} kg인 철근 {l} m의 무게는 몇 kg?','{dec(w*l)}',vars={"wt":R(12,48),"lt":R(15,45)},where="wt%10!==0 && lt%10!==0",calc={"w":"dec(wt/10)","l":"dec(lt/10)"},
  options=["{dec(wt*lt/10)}","{dec(wt*lt/1000)}","{dec(w+l)}"],hint='대충 {round(w)} × {round(l)} 정도면 맞는지 어림해 봐.',explain='{w} × {l} = {dec(w*l)}kg'),
 item(u,'deep',1,'times','{A} × {B} = {P} 이야. 그러면 {a} × {b} = ?','{dec(P/10**k)}',vars={"A":R(12,48),"B":R(12,39),"pp":P([1,1],[2,1],[1,2],[2,2])},calc={"P":"A*B","a":"dec(A/10**pp[0])","b":"dec(B/10**pp[1])","k":"pp[0]+pp[1]"},
  hints=['왜 어렵지? 소수끼리 곱하면 소수점 자리가 헷갈려.','뭐가 쉽지? {a}는 {A}의 몇 분의 1, {b}는 {B}의 몇 분의 1인지 봐.','쉬운 걸로 바꾸자: {P}를 {10**k}로 나누면 돼. 어림으로 확인: 대충 {round(Number(a))} × {round(Number(b))}.'],
  explain='{a} × {b} = {P} ÷ {10**k} = {dec(P/10**k)}',write='소수점 위치를 어떻게 정했는지 써 봐.'),
 item(u,'deep',2,'picture','직사각형의 가로와 세로를 각각 {s}배로 늘렸어. 넓이는 처음의 몇 배가 될까?','{dec(s*s)}',vars={"t":R(11,19)},calc={"s":"dec(t/10)"},
  hints=['왜 어렵지? 가로만 늘린 게 아니라 세로도 늘려서 헷갈려.','뭐가 쉽지? 가로 1, 세로 1인 정사각형으로 바꿔 생각해.','쉬운 걸로 바꾸자: 새 넓이 = {s} × {s}.'],
  explain='{s} × {s} = {dec(s*s)}배',write='왜 {s} × 2가 아닌지 그림으로 설명해 봐.')
])

# ---------- 11. 직육면체 ----------
u='e5-cuboid'
unit(u,'직육면체','도형과 측정','shape','picture',[
 {"title":"직육면체 = 직사각형 얼굴 6개","text":"상자·책처럼 직사각형 면 6개로 둘러싸인 입체. 마주 보는 면은 모양·크기가 같고 서로 평행해."},
 {"title":"정육면체도 직육면체","text":"모든 면이 정사각형이면 정육면체. 가로·세로·높이가 같은 <strong>특별한 직육면체</strong>야."},
 {"title":"층 쌓기","text":"바닥을 깔고 한 층씩 올려 봐. 쌓기나무 수는 바닥 × 층.","widget":"cubeStack","params":{"a":4,"b":3}},
 {"title":"같은 것끼리 묶어 세기","text":"모서리 12개도 하나씩 세지 말고 <strong>같은 길이 4개씩 3묶음</strong>으로 보면 쉬워."}
],["x.cuboidParts","x.cubeCount"],["x.cubeCount"])
save(u,[
 item(u,'apply',1,'split','가로 {a}cm, 세로 {b}cm, 높이 {c}cm인 직육면체의 모든 모서리 길이의 합은?','{4*(a+b+c)}',vars={"a":R(3,12),"b":R(2,9),"c":R(2,10)},where="a!==b && b!==c && a!==c",
  options=["{a+b+c}","{2*(a+b+c)}","{a*b*c}"],
  mech={"title":"12개를 하나씩 더하기","steps":["모서리 12개 길이를 모두 쓰고 더하기","→ {4*(a+b+c)}cm"]},
  meaning={"title":"같은 길이끼리 묶기","steps":["가로 {a}인 모서리 4개, 세로 {b}인 모서리 4개, 높이 {c}인 모서리 4개","({a} + {b} + {c}) × 4","= {4*(a+b+c)}cm"]}),
 item(u,'apply',2,'split','쌓기나무로 가로 {a}개, 세로 {b}개, 높이 {c}층인 직육면체를 만들었어. 쌓기나무는 몇 개?','{a*b*c}',vars={"a":R(2,6),"b":R(2,5),"c":R(2,5)},
  options=["{a*b}","{a+b+c}","{a*b*(c+1)}"],
  mech={"title":"하나씩 세기","steps":["보이는 쌓기나무를 하나씩 센다(안 보이는 것도!)","→ {a*b*c}개"]},
  meaning={"title":"층 × 바닥","steps":["바닥 한 층: {a} × {b} = {a*b}개","그게 {c}층","{a*b} × {c} = {a*b*c}개"]}),
 item(u,'use',1,'split','가로 {a}cm, 세로 {b}cm, 높이 {c}cm인 상자를 끈으로 한 바퀴씩 가로·세로로 둘렀어(매듭 {k}cm). 끈은 모두 몇 cm?','{2*(a+c)+2*(b+c)+k}',vars={"a":R(10,30),"b":R(8,20),"c":R(5,15),"k":P(10,15,20)},
  options=["{4*(a+b+c)}","{2*(a+b)+k}","{2*(a+c)+2*(b+c)}"],hint='한 바퀴 = 그 방향 둘레. 가로 방향, 세로 방향 각각!',explain='({a} + {c}) × 2 + ({b} + {c}) × 2 + {k} = {2*(a+c)+2*(b+c)+k}cm'),
 item(u,'use',2,'picture','주사위에서 마주 보는 두 면의 눈의 합은 7이야. {k}의 눈과 마주 보는 면의 눈은?','{7-k}',vars={"k":R(1,6)},options=["{k}","{7-k===6?5:7-k+1}","{(k%6)+1===7-k?k:(k%6)+1}"],
  hint='마주 보는 면 = 평행한 면. 합이 7!',explain='7 − {k} = {7-k}'),
 item(u,'use',3,'picture','가로 {a}cm, 세로 {b}cm, 높이 {c}cm인 직육면체에서 가장 넓은 면의 넓이는?','{max(a*b,b*c,a*c)}',vars={"a":R(3,12),"b":R(2,10),"c":R(2,9)},where="new Set([a*b,b*c,a*c]).size===3",
  options=["{min(a*b,b*c,a*c)}","{a*b+b*c+a*c-max(a*b,b*c,a*c)-min(a*b,b*c,a*c)}","{a*b*c}"],hint='면은 세 종류: 가로×세로, 세로×높이, 가로×높이.',explain='{a*b}, {b*c}, {a*c} 중 가장 큰 것 = {max(a*b,b*c,a*c)}cm²'),
 item(u,'deep',1,'picture','쌓기나무를 가로·세로·높이 {n}개씩 쌓아 큰 정육면체를 만들고 겉면을 모두 칠했어. 딱 한 면만 칠해진 쌓기나무는 몇 개?','{6*(n-2)**2}',vars={"n":R(3,7)},
  hints=['왜 어렵지? {n*n*n}개를 하나씩 보기 힘들어.','뭐가 쉽지? 한 면만 칠해진 건 모서리가 아닌 면의 가운데 부분에만 있어.','쉬운 걸로 바꾸자: 한 면에 가운데 {n-2} × {n-2} = {(n-2)**2}개, 면이 6개.'],
  explain='{(n-2)**2} × 6 = {6*(n-2)**2}개',write='모서리 쪽 쌓기나무는 왜 빠지는지 써 봐.'),
 item(u,'deep',2,'picture','가로·세로·높이가 {n}개씩인 쌓기나무 정육면체에서, 겉에서 하나도 보이지 않는 안쪽 쌓기나무는 몇 개?','{(n-2)**3}',vars={"n":R(3,8)},
  hints=['왜 어렵지? 안쪽은 눈에 안 보여서 세기 어려워.','뭐가 쉽지? 겉껍질 한 겹을 벗기면 안쪽도 정육면체야.','쉬운 걸로 바꾸자: 가로·세로·높이가 각각 2개씩 줄어 {n-2}개 → 층 × 바닥.'],
  explain='({n-2}) × ({n-2}) × ({n-2}) = {(n-2)**3}개',write='왜 {n-1}이 아니라 {n-2}인지 써 봐.')
])

# ---------- 12. 평균과 가능성 ----------
u='e5-avg'
unit(u,'평균과 가능성','자료와 가능성','logic','picture',[
 {"title":"평균 = 평평하게 맞춘 높이","text":"많은 쪽에서 덜어다 적은 쪽을 채우면 모두 같은 높이가 돼. 그 높이가 평균."},
 {"title":"직접 평평하게","text":"높은 막대를 누르고 낮은 막대를 눌러 한 칸씩 옮겨 봐.","widget":"levelBars","params":{"vals":[7,3,6,4]}},
 {"title":"계산은 다 모아서 나누기","text":"평평하게 맞추는 걸 계산으로 하면: 모두 더해서(모으기) 개수로 나누기(고르게 나누기)."},
 {"title":"가능성 = 0부터 1까지","text":"불가능 0, 반반 1/2, 확실 1. 일어날 수 있는 경우 중 그 일이 차지하는 <strong>넓이</strong>로 생각해."}
],["ms.average","x.avgMissing","x.chanceNum"],["x.avgMissing","ms.average"])
save(u,[
 item(u,'apply',1,'picture','{name}이 {n}일 동안 읽은 쪽수가 {vs}야. 하루 평균 몇 쪽?','{m}',
  vars={"name":P("하린","도윤","서아","지호"),"m":R(12,30),"n":P(4,5),"dd":P([3,-2,1,-2,0],[-4,2,3,-1,0],[5,-3,-1,-1,0],[2,2,-3,-1,0])},
  calc={"v":"dd.slice(0,n-1).map(x=>m+x)","last":"m*n-dd.slice(0,n-1).reduce((s,x)=>s+m+x,0)","vs":"[...v,last].join(', ')","sum":"m*n"},
  options=["{m+1}","{sum}","{m-1}"],
  mech={"title":"다 더해서 나누기","steps":["{vs}를 모두 더하면 {sum}","{sum} ÷ {n} = {m}"]},
  meaning={"title":"기준 잡고 평평하게","steps":["{m}을 기준으로 넘치고 모자란 만큼을 보면: {[...v,last].map(x=>(x-m>=0?'+':'')+(x-m)).join(', ')}","넘친 것과 모자란 것이 딱 맞아떨어져(합 0)","→ 평평한 높이 {m}"]}),
 item(u,'apply',2,'picture','주머니에 빨간 공 {k}개와 파란 공 {k}개가 있어. 공 하나를 꺼낼 때 빨간 공일 가능성을 수로 나타내면?','1/2',vars={"k":R(2,6)},options=["0","1","1/{k}"],
  mech={"title":"경우 세기","steps":["전체 {2*k}개 중 빨간 공 {k}개","{k}/{2*k} = 1/2"]},
  meaning={"title":"넓이로 보기","steps":["주머니 안을 빨강·파랑이 똑같이 나눠 가졌어","반반 → 1/2"]}),
 item(u,'use',1,'picture','4주 동안 책을 평균 {m}권 이상 읽는 게 목표야. 3주 동안 {a}권, {b}권, {c}권 읽었다면 4주째에 적어도 몇 권 읽어야 할까?','{4*m-a-b-c}',
  vars={"m":R(4,8),"a":R(2,9),"b":R(2,9),"c":R(2,9)},where="4*m-a-b-c>0 && 4*m-a-b-c<15",options=["{m}","{4*m-a-b-c+1}","{max(1,4*m-a-b-c-1)}"],
  hint='목표 합계 = 평균 × 4주',explain='{m} × 4 = {4*m}, {4*m} − {a+b+c} = {4*m-a-b-c}권'),
 item(u,'use',2,'picture','가 모둠 {n1}명의 평균 점수는 {m1}점, 나 모둠 {n2}명의 평균은 {m2}점이야. 두 모둠을 합친 평균은?','{(n1*m1+n2*m2)/(n1+n2)}',
  vars={"n1":R(3,6),"n2":R(3,6),"m1":R(70,95),"m2":R(70,95)},where="(n1*m1+n2*m2)%(n1+n2)===0 && m1!==m2 && n1!==n2",options=["{(m1+m2)/2===floor((m1+m2)/2)?(m1+m2)/2:m1}","{max(m1,m2)}","{min(m1,m2)}"],
  hint='평균끼리 더해서 2로 나누면 안 돼! 모둠마다 총점부터.',explain='({n1} × {m1} + {n2} × {m2}) ÷ {n1+n2} = {n1*m1+n2*m2} ÷ {n1+n2} = {(n1*m1+n2*m2)/(n1+n2)}점'),
 item(u,'use',3,'picture','{event} 가능성을 말로 나타내면?','{word}',
  vars={"ev":P(["주사위를 던져 7이 나올","불가능하다"],["동전을 던져 숫자 면이 나올","반반이다"],["12월 다음에 1월이 올","확실하다"],["주사위를 던져 1이 나올","~아닐 것 같다"],["주사위를 던져 1보다 큰 수가 나올","~일 것 같다"])},
  calc={"event":"ev[0]","word":"ev[1]"},options=["불가능하다","~아닐 것 같다","반반이다","~일 것 같다","확실하다"],hint='0(불가능) ─ 1/2(반반) ─ 1(확실) 어디쯤일까?',explain='{word}'),
 item(u,'deep',1,'picture','{n}명의 평균 키가 {m}cm야. 한 명이 더 들어왔더니 평균이 1cm 커졌어. 새로 온 친구의 키는?','{m+n+1}',vars={"n":R(4,12),"m":R(135,150)},
  hints=['왜 어렵지? 모두의 키를 몰라.','뭐가 쉽지? 평평한 높이로 생각해: {n}명이 모두 {m}cm.','쉬운 걸로 바꾸자: 새 친구는 자기 몫 {m+1}cm에, 다른 {n}명을 1cm씩 올려 줄 {n}cm를 더 가져와야 해.'],
  explain='{m+1} + {n} = {m+n+1}cm',write='평평하게 맞추기로 설명해 봐.'),
 item(u,'deep',2,'picture','{n}과목 평균이 {m}점이야. 한 과목 점수를 {k}점 올리면 평균은 몇 점이 될까?','{m+k/n}',vars={"n":R(3,6),"m":R(70,90),"q":R(1,4)},calc={"k":"n*q"},
  hints=['왜 어렵지? 과목별 점수를 몰라.','뭐가 쉽지? 늘어난 {k}점을 {n}과목이 고르게 나눠 가진다고 생각해.','쉬운 걸로 바꾸자: 평균은 {k} ÷ {n} = {k/n}점 올라.'],
  explain='{m} + {k} ÷ {n} = {m+k/n}점',write='왜 {k}점이 아니라 {k/n}점만 오르는지 써 봐.')
])
g=json.load(open(f'{V}/grades/e5.json')); g["terms"]["2"]=[u['id'] for u in units]; json.dump(g,open(f'{V}/grades/e5.json','w'),ensure_ascii=False,indent=1)
print('ok')
