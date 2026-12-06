# 5학년 1학기 문제은행·단원 생성 스크립트(원본). 고친 뒤: python3 tools/make-bank-e5-1.py && node tools/check-bank.mjs
# 1학기 문제은행 — 템플릿(날마다 숫자·장면이 바뀜)
import json
B='/home/claude/wonri-engine/v1/bank'
R=lambda a,b:{"r":[a,b]}
P=lambda *x:{"pick":list(x)}
def item(uid,step,n,tool,text,answer,**kw):
    q={"id":f"{uid}-{step}-{n:02d}","step":step,"tool":tool,"text":text,"answer":answer,"reviewed":False}
    q.update(kw); return q
def save(uid,items): json.dump({"unit":uid,"items":items},open(f'{B}/{uid}.json','w'),ensure_ascii=False,indent=1)

# ---------- 1. 혼합 계산 ----------
u='e5-mix'; I=[]
I.append(item(u,'apply',1,'easyNum','{a} + {p[0]} × {p[1]} − {c} ÷ {d} = ?','{ans}',
  vars={"a":R(11,60),"p":P([25,4],[50,2],[20,5],[125,8]),"d":P(2,3,4,5),"k":R(2,9)},
  calc={"c":"d*k","pr":"p[0]*p[1]","ans":"a+pr-k"},
  options=["{a+pr}","{ans+k}","{ans-10}","{a+pr+k}"],
  mech={"title":"순서 규칙대로 하나씩","steps":["× 와 ÷ 먼저: {p[0]} × {p[1]} = {pr}, {c} ÷ {d} = {k}","왼쪽부터: {a} + {pr} = {a+pr}","{a+pr} − {k} = {ans}"]},
  meaning={"title":"덩어리로 보기","steps":["{p[0]} × {p[1]} 는 딱 떨어지는 '{pr} 덩어리'","{c} ÷ {d} 는 '{k} 덩어리'","{a} + {pr} − {k} → {ans}"]}))
I.append(item(u,'apply',2,'easyNum','{m} × {p} = ?','{ans}',
  vars={"k":R(3,24),"p":P(25,125)},where="k*(p===25?4:8) < 100",
  calc={"q":"p===25?4:8","m":"k*q","base":"p*q","ans":"k*base"},
  options=["{ans+base}","{ans-base}","{m*10}","{ans+m}"],
  mech={"title":"세로셈","steps":["{m} × {p} 를 자리마다 곱해서 더하기","= {ans}"]},
  meaning={"title":"짝을 만들어 쉬운 수로","steps":["{m} = {k} × {q}","{q} × {p} = {base}","{k} × {base} = {ans}"]}))
I.append(item(u,'use',1,'easyNum','한 봉지에 {t}이 {p[0]}개씩 든 상자가 {p[1]}상자씩 들어 있어. 이런 봉지가 {n}개면 {t}은 모두 몇 개?','{ans}',
  vars={"t":P("초콜릿","젤리","사탕"),"p":P([25,4],[50,2],[20,5]),"n":R(3,12)},calc={"ans":"p[0]*p[1]*n"},
  options=["{p[0]*n}","{p[0]+p[1]+n}","{ans+100}"],hint='{p[0]} × {p[1]} 짝을 먼저 묶어 봐.',explain='{p[0]} × {p[1]} × {n} = {p[0]*p[1]} × {n} = {ans}'))
I.append(item(u,'use',2,'split','{f1} {a}개에 {a*x}원, {f2} {b}개에 {b*y}원이야. {f1} 1개와 {f2} 1개를 함께 사면 얼마?','{ans}',
  vars={"f1":P("사과","귤","복숭아"),"f2":P("배","멜론 조각","망고"),"a":R(2,5),"b":R(2,4),"x":P(300,400,500,600),"y":P(700,800,900,1000)},calc={"ans":"x+y"},
  options=["{a*x+b*y}","{ans+100}","{ans-100}"],hint='하나 값부터 각각 구해. 괄호로 묶어 생각!',explain='({a*x} ÷ {a}) + ({b*y} ÷ {b}) = {x} + {y} = {ans}'))
I.append(item(u,'use',3,'easyNum','학급 문고 책장 한 칸에 책이 {m}권씩 꽂혀 있어. {n}칸이면 모두 몇 권?','{ans}',
  vars={"m":P(99,101,98),"n":R(3,9)},calc={"ans":"m*n","d":"m-100"},
  options=["{n*100}","{ans+n}","{ans-n}"],hint='{m}은 100에서 {abs(d)}만큼 {d<0?"모자라":"넘쳐"}.',explain='{n} × 100 {d<0?"−":"+"} {n*abs(d)} = {ans}'))
I.append(item(u,'deep',1,'easyNum','숫자 카드 {x}, {y}, {z}를 한 번씩 넣어 □ + □ × □ 의 값을 가장 크게 만들면 얼마?','{ans}',
  vars={"x":R(1,4),"y":R(3,7),"z":R(5,9)},where="x<y && y<z",calc={"ans":"x+y*z"},
  hints=['왜 어렵지? 넣는 방법이 6가지나 돼서 다 해 보기 귀찮아.','뭐가 쉽지? × 가 먼저니까, 곱하는 두 수가 클수록 결과가 커져.','쉬운 걸로 바꾸자: 큰 두 수 {y}와 {z}를 곱하고, 남은 {x}를 더해.'],
  explain='{x} + {y} × {z} = {x} + {y*z} = {ans}',write='왜 {y}와 {z}를 곱하는 자리에 넣었는지 한 줄로 써 봐.'))
I.append(item(u,'deep',2,'easyNum','{m} × {n} + {n} = ?','{ans}',
  vars={"m":P(99,999,49,199),"n":R(3,9)},calc={"ans":"(m+1)*n"},
  hints=['왜 어렵지? {m} × {n} 계산이 길어 보여.','뭐가 쉽지? {n}이 {m}번 있고, 거기에 {n}이 한 번 더 있어.','쉬운 걸로 바꾸자: {n}이 모두 {m+1}번 → {n} × {m+1}.'],
  explain='{n} × ({m} + 1) = {n} × {m+1} = {ans}',write='"{n}이 몇 번 있는지"로 설명해 봐.'))
save(u,I)

# ---------- 2. 약수와 배수 ----------
u='e5-factor'; I=[]
FL="[...Array(n).keys()].map(i=>i+1)"
I.append(item(u,'apply',1,'rect','{n}의 약수는 모두 몇 개일까?','{cnt}',
  vars={"n":P(12,16,18,20,24,28,30,36,40)},
  calc={"fs":FL+".filter(i=>n%i===0)","cnt":"fs.length","pairs":FL+".filter(i=>i*i<=n&&n%i===0).map(i=>i+' × '+n/i).join(', ')","np":FL+".filter(i=>i*i<=n&&n%i===0).length"},
  options=["{np}","{cnt-1}","{cnt+2}","{n/2}"],
  mech={"title":"하나씩 나눠 보기","steps":["{n} ÷ 1, {n} ÷ 2, … {n} ÷ {n} 까지 {n}번 나눠 보기","나누어떨어지는 수: {fs}","모두 {cnt}개"]},
  meaning={"title":"직사각형 짝 찾기","steps":["{n}칸 직사각형: {pairs}","가로가 세로보다 커지면 이미 찾은 짝이라 멈춤","짝 {np}개 → 약수 {cnt}개"]}))
I.append(item(u,'apply',2,'rect','{p[0]}와 {p[1]}의 최대공약수는?','{g}',
  vars={"p":P([12,18],[16,24],[18,24],[20,30],[24,36],[15,25],[18,27],[28,42])},calc={"g":"gcd(p[0],p[1])"},
  options=["{g/2===Math.floor(g/2)?g/2:g+1}","{p[0]*p[1]/g}","{g*2}"],
  mech={"title":"약수 나열","steps":["{p[0]}의 약수와 {p[1]}의 약수를 모두 쓰기","공통인 것 중 가장 큰 수: {g}"]},
  meaning={"title":"가장 큰 정사각형 타일","steps":["가로 {p[0]}, 세로 {p[1]}인 판을 남김없이 덮는 정사각형 타일을 찾자","한 변이 {g}인 타일이면 가로 {p[0]/g}장, 세로 {p[1]/g}장으로 딱 맞아","더 큰 타일은 어느 한쪽이 남아 → {g}"]}))
I.append(item(u,'use',1,'rect','가로 {p[0]}cm, 세로 {p[1]}cm {t}를 남는 부분 없이 똑같은 크기의 가장 큰 정사각형으로 자르면 한 변은 몇 cm?','{g}',
  vars={"t":P("색종이","도화지","나무판"),"p":P([24,16],[30,18],[36,24],[42,28],[40,24],[45,30])},calc={"g":"gcd(p[0],p[1])"},
  options=["{g/2===Math.floor(g/2)?g/2:g+2}","{p[0]-p[1]}","{g*2}"],hint='두 변에 모두 딱 맞는 정사각형을 찾아.',explain='{p[0]}와 {p[1]}의 최대공약수 = {g}'))
I.append(item(u,'use',2,'rect','{t1} {p[0]}개와 {t2} {p[1]}개를 남김없이, 되도록 많은 친구에게 똑같이 나누어 주려면 몇 명에게 줄 수 있을까?','{g}',
  vars={"t1":P("사탕","연필","스티커"),"t2":P("초콜릿","지우개","색종이"),"p":P([30,42],[24,36],[18,45],[28,42],[32,48],[27,36])},calc={"g":"gcd(p[0],p[1])"},
  options=["{g/3===Math.floor(g/3)?g/3:g+3}","{g*2}","{p[1]-p[0]}"],hint='두 수를 모두 똑같이 나누는 가장 큰 수!',explain='{p[0]}와 {p[1]}의 최대공약수 = {g}'))
I.append(item(u,'use',3,'times','통영 앞바다 {t} A는 {p[0]}{s}마다, {t} B는 {p[1]}{s}마다 {v}. 방금 함께 {v2}면 다음에 함께 {v3} 건 몇 {s} 뒤?','{l}',
  vars={"ts":P(["등대","초","깜빡여","깜빡였다","깜빡이는"],["여객선","분","출발해","출발했다","출발하는"]),"p":P([6,8],[4,6],[6,9],[8,12],[10,15],[9,12])},
  calc={"t":"ts[0]","s":"ts[1]","v":"ts[2]","v2":"ts[3]","v3":"ts[4]","l":"lcm(p[0],p[1])"},
  options=["{p[0]*p[1]}","{p[0]+p[1]}","{l*2}"],hint='{p[0]} 블록 탑과 {p[1]} 블록 탑의 높이가 같아지는 때!',explain='{p[0]}와 {p[1]}의 최소공배수 = {l}'))
I.append(item(u,'deep',1,'rect','1부터 {N}까지의 수 중에서 약수의 개수가 홀수인 수는 모두 몇 개?','{ans}',
  vars={"N":R(20,120)},calc={"ans":"Math.floor(Math.sqrt(N))","sq":"[...Array(ans).keys()].map(i=>(i+1)*(i+1)).join(', ')"},
  hints=['왜 어렵지? {N}개의 약수를 다 세기는 너무 많아.','뭐가 쉽지? 약수는 직사각형 짝으로 두 개씩 생겨.','쉬운 걸로 바꾸자: 짝이 하나 안 생기는 건 가로와 세로가 같은 정사각형일 때뿐!'],
  explain='정사각형 수 {sq} → {ans}개',write='왜 정사각형 수만 약수가 홀수 개인지 직사각형으로 설명해 봐.'))
I.append(item(u,'deep',2,'split','어떤 수로 {x}를 나누어도 {r}가 남고, {y}를 나누어도 {r}가 남아. 이런 수 중 가장 큰 수는?','{g}',
  vars={"g":P(6,8,9,12,15),"k1":R(2,5),"k2":R(3,7),"r":R(1,4)},where="k1<k2 && gcd(k1,k2)===1 && r<g",calc={"x":"g*k1+r","y":"g*k2+r"},
  hints=['왜 어렵지? 나머지 {r}가 자꾸 방해해.','뭐가 쉽지? 남는 {r}를 먼저 빼 두면 딱 나누어떨어지는 문제가 돼({x-r}, {y-r}).','쉬운 걸로 바꾸자: {x-r}와 {y-r}를 모두 나누는 가장 큰 수 = 최대공약수.'],
  explain='{x} − {r} = {x-r}, {y} − {r} = {y-r}, 최대공약수 {g}',write='남는 {r}를 왜 먼저 뺐는지 써 봐.'))
save(u,I)

# ---------- 3. 규칙과 대응 ----------
u='e5-rule'; I=[]
I.append(item(u,'apply',1,'diff','□가 1, 2, 3, 4일 때 ○는 {k+m}, {2*k+m}, {3*k+m}, {4*k+m}이야. □가 {q}이면 ○는?','{ans}',
  vars={"k":R(2,5),"m":R(1,6),"q":R(8,15)},calc={"ans":"k*q+m"},options=["{k*q}","{ans+k}","{(k+m)*q}"],
  visual={"table":[["□",1,2,3,4],["○","{k+m}","{2*k+m}","{3*k+m}","{4*k+m}"]]},
  mech={"title":"표를 끝까지 늘려 쓰기","steps":["{k+m}, {2*k+m}, {3*k+m}, … 를 {q}번째까지 하나씩","○ = {ans}"]},
  meaning={"title":"규칙 기계 찾기","steps":["□가 1 늘 때 ○는 {k}씩 → □ × {k}","□ = 1일 때 {k}가 아니라 {k+m} → + {m}","○ = □ × {k} + {m} → {q} × {k} + {m} = {ans}"]}))
I.append(item(u,'apply',2,'diff','탁자를 옆으로 한 줄로 이어 붙여. 탁자 하나에 위아래로 {c}명씩, 양 끝에 1명씩 앉아. 탁자 1개면 {2*c+2}명, 2개면 {4*c+2}명. 탁자 {t}개면 몇 명?','{ans}',
  vars={"c":P(1,2),"t":R(8,20)},calc={"ans":"2*c*t+2"},options=["{(2*c+2)*t}","{2*c*t}","{ans+2}"],
  mech={"title":"그림을 {t}개까지 그리기","steps":["탁자를 하나씩 그려 사람 수 세기","… {ans}명"]},
  meaning={"title":"변하는 것과 안 변하는 것","steps":["탁자마다 위아래 {2*c}명 → 탁자 수 × {2*c}","양 끝 2명은 늘 그대로 → + 2","{t} × {2*c} + 2 = {ans}"]}))
I.append(item(u,'use',1,'diff','성냥개비로 {sh[0]}을 옆으로 이어 만들어. {sh[0]} 1개에 {sh[1]+1}개비, 2개에 {2*sh[1]+1}개비, 3개에 {3*sh[1]+1}개비. {sh[0]} {n}개면 성냥개비는 몇 개비?','{ans}',
  vars={"sh":P(["정사각형",3],["정삼각형",2],["정오각형",4]),"n":R(8,30)},calc={"ans":"sh[1]*n+1"},options=["{(sh[1]+1)*n}","{sh[1]*n}","{ans+sh[1]}"],
  hint='{sh[0]}이 하나 늘 때 몇 개비씩 늘지?',explain='○ = □ × {sh[1]} + 1 → {n} × {sh[1]} + 1 = {ans}'))
I.append(item(u,'use',2,'times','{v} 한 대에 {c}명씩 탈 수 있어. 모두 {c*n}명이 탔다면 {v}는 몇 대?','{n}',
  vars={"v":P("케이블카","관광버스","보트"),"c":P(6,8,10,12,15),"n":R(5,15)},options=["{c*n-c}","{n+1}","{n*2}"],
  hint='○ = □ × {c} 을 거꾸로!',explain='{c*n} ÷ {c} = {n}'))
I.append(item(u,'use',3,'diff','형은 동생보다 {d}살 많아. 두 사람 나이를 더하면 {2*y+d}살이야. 동생은 몇 살?','{y}',
  vars={"d":R(2,5),"y":R(7,12)},options=["{y+d}","{(2*y+d)/2===Math.floor((2*y+d)/2)?(2*y+d)/2+1:y+1}","{y-1}"],
  hint='형 = 동생 + {d}. 동생 두 명과 {d}살을 더하면 {2*y+d}!',explain='({2*y+d} − {d}) ÷ 2 = {y}'))
I.append(item(u,'deep',1,'picture','□가 1, 2, 3, 4일 때 ○는 1, 4, 9, 16이야. □가 {q}이면 ○는?','{q*q}',
  vars={"q":R(11,25)},
  hints=['왜 어렵지? ○가 3, 5, 7씩 늘어서 차이가 일정하지 않아.','뭐가 쉽지? 그림으로 보면 ○는 □칸짜리 정사각형의 칸 수야.','쉬운 걸로 바꾸자: ○ = □ × □ → {q} × {q}.'],
  explain='○ = □ × □ = {q} × {q} = {q*q}',write='차이가 일정하지 않은 규칙을 어떻게 찾았는지 써 봐.'))
I.append(item(u,'deep',2,'sameShape','계단을 쌓아. 1단은 1칸, 2단은 3칸, 3단은 6칸, 4단은 10칸이야. {n}단이면 모두 몇 칸?','{n*(n+1)/2}',
  vars={"n":R(8,30)},
  hints=['왜 어렵지? 1부터 {n}까지 하나씩 더하면 길어.','뭐가 쉽지? 똑같은 계단 하나를 거꾸로 붙이면 직사각형이 돼({n} × {n+1}).','쉬운 걸로 바꾸자: 직사각형 {n*(n+1)}칸의 반.'],
  explain='{n} × {n+1} ÷ 2 = {n*(n+1)/2}',write='계단 두 개를 붙인 그림으로 설명해 봐.'))
save(u,I)

# ---------- 4. 약분과 통분 ----------
u='e5-reduce'; I=[]
FR=P([2,3],[3,4],[3,5],[4,5],[5,6],[2,7],[3,7],[5,8],[4,9])
I.append(item(u,'apply',1,'times','{f[0]*g}/{f[1]*g} 을 기약분수로 나타내면?','{f[0]}/{f[1]}',
  vars={"f":FR,"g":P(4,6,8,9,12)},calc={"h":"g%2===0?2:3"},
  options=["{f[0]*h}/{f[1]*h}","{f[0]*g/h}/{f[1]*g/h}","{f[0]+1}/{f[1]}"],
  mech={"title":"여러 번 나누기","steps":["작은 공약수(2나 3)로 나누고, 또 나누고…","더 나눌 수 없을 때까지: {f[0]}/{f[1]}"]},
  meaning={"title":"한 번에 줄이기","steps":["{f[0]*g}와 {f[1]*g}의 가장 큰 공통 블록 = 최대공약수 {g}","분모·분자를 {g}로 한 번에 나누기","{f[0]}/{f[1]} — 사진을 한 번에 축소!"]}))
I.append(item(u,'apply',2,'base','{b-1}/{b} 과 {d-1}/{d} 중 더 큰 분수는?','{d-1}/{d}',
  vars={"b":R(3,7),"d":R(4,10)},where="b<d",calc={"L":"b*d/gcd(b,d)"},options=["{b-1}/{b}"],
  mech={"title":"통분해서 비교","steps":["분모를 {L}로: {(b-1)*L/b}/{L} 와 {(d-1)*L/d}/{L}","분자가 더 큰 {d-1}/{d}"]},
  meaning={"title":"기준 1로 비교","steps":["{b-1}/{b} 은 1보다 1/{b} 모자라","{d-1}/{d} 은 1보다 1/{d} 모자라","1/{d} 이 더 작은 조각 → 덜 모자란 {d-1}/{d}가 더 커"]}))
I.append(item(u,'use',1,'times','민수는 피자 {f[1]*k}조각 중 {f[0]*k}조각을, 지아는 같은 크기 피자 {f[1]}조각 중 {f[0]+j}조각을 먹었어. 누가 더 많이 먹었을까?','{j?"지아":"같다"}',
  vars={"f":P([3,4],[2,3],[3,5],[2,5],[1,3]),"k":R(2,3),"j":P(0,0,1)},where="f[0]+j<f[1]",options=["같다","민수","지아"],
  hint='{f[0]*k}/{f[1]*k} 을 줄여 봐.',explain='{f[0]*k}/{f[1]*k} = {f[0]}/{f[1]} → {j?"지아가 "+(f[0]+1)+"/"+f[1]+"로 더 많이":"똑같이"} 먹었어'))
I.append(item(u,'use',2,'times','리본 {a}/{b} m 와 {c}/{d} m 중 더 긴 리본은?','{a*d>c*b?a+"/"+b:c+"/"+d}',
  vars={"a":R(1,4),"b":R(3,9),"c":R(1,6),"d":R(4,9)},where="a<b && c<d && gcd(a,b)===1 && gcd(c,d)===1 && b!==d && a*d!==c*b",calc={"L":"lcm(b,d)"},
  options=["{a}/{b}","{c}/{d}"],hint='같은 눈금 {L}로 맞춰 봐.',explain='{a}/{b} = {a*L/b}/{L}, {c}/{d} = {c*L/d}/{L}'))
I.append(item(u,'use',3,'times','분모가 {f[1]*k}이고 {f[0]}/{f[1]} 과 크기가 같은 분수의 분자는?','{f[0]*k}',
  vars={"f":FR,"k":R(2,6)},options=["{f[0]+k}","{f[0]*k+1}","{k}"],hint='{f[1]}이 {f[1]*k}이 되려면 몇 배?',explain='{f[1]} × {k} = {f[1]*k} 이니까 분자도 {f[0]} × {k} = {f[0]*k}'))
I.append(item(u,'deep',1,'times','{a}/{n} 보다 크고 {a+1}/{n} 보다 작은 분수 중에서 분모가 {2*n}인 분수는?','{2*a+1}/{2*n}',
  vars={"n":R(5,11),"a":R(1,9)},where="a+1<n",
  hints=['왜 어렵지? {a}/{n}와 {a+1}/{n} 사이엔 분모 {n}짜리 분수가 없어 보여.','뭐가 쉽지? 눈금을 두 배로 잘게({2*n}) 나누면 사이 칸이 생겨.','쉬운 걸로 바꾸자: {2*a}/{2*n} 과 {2*a+2}/{2*n} 사이의 분수!'],
  explain='{a}/{n} = {2*a}/{2*n}, {a+1}/{n} = {2*a+2}/{2*n} → {2*a+1}/{2*n}',write='왜 눈금을 더 잘게 나눴는지 써 봐.'))
I.append(item(u,'deep',2,'times','{lo[0]}/{lo[1]} < □/{m} < {hi[0]}/{hi[1]} 이 되는 자연수 □는 모두 몇 개?','{xs.length}',
  vars={"lo":P([1,2],[1,3],[2,5],[1,4]),"hi":P([5,6],[3,4],[4,5],[2,3]),"m":P(7,9,11,13)},
  calc={"xs":"[...Array(m).keys()].map(i=>i+1).filter(x=>x*lo[1]>lo[0]*m && x*hi[1]<hi[0]*m)","L":"lcm(lcm(lo[1],hi[1]),m)"},
  where="lo[0]*hi[1]<hi[0]*lo[1] && [...Array(m).keys()].map(i=>i+1).filter(x=>x*lo[1]>lo[0]*m && x*hi[1]<hi[0]*m).length>=1",
  hints=['왜 어렵지? 분모 {lo[1]}, {m}, {hi[1]}이 다 달라.','뭐가 쉽지? 세 분수를 같은 눈금({L})으로 바꾸면 분자만 비교하면 돼.','쉬운 걸로 바꾸자: {lo[0]*L/lo[1]}/{L} < (□ × {L/m})/{L} < {hi[0]*L/hi[1]}/{L}'],
  explain='□ = {xs} → {xs.length}개',write='같은 눈금으로 바꾸면 왜 쉬워지는지 써 봐.'))
save(u,I)

# ---------- 5. 분수의 덧셈과 뺄셈 ----------
u='e5-fracadd'; I=[]
I.append(item(u,'apply',1,'split','1/{p} + 1/{q} = ?','{frac(p+q,p*q)}',
  vars={"p":R(2,6),"q":R(3,9)},where="p<q && gcd(p,q)===1",
  options=["2/{p+q}","1/{p+q}","{frac(p+q+1,p*q)}"],
  mech={"title":"통분 공식","steps":["분모끼리 곱해 {p*q}로 통분","{q}/{p*q} + {p}/{p*q}","분자끼리 더해 {p+q}/{p*q}"]},
  meaning={"title":"같은 조각으로 다시 자르기","steps":["막대 하나는 {p}조각, 하나는 {q}조각으로 나눴어","둘 다 {p*q}조각으로 다시 자르면 1/{p}은 {q}조각, 1/{q}은 {p}조각","조각을 모으면 {p+q}조각 → {frac(p+q,p*q)}"]}))
I.append(item(u,'apply',2,'diff','{w+1} {a}/{d} − {w} {b}/{d} = ?','{frac(d+a-b,d)}',
  vars={"d":R(3,9),"a":R(1,7),"b":R(2,8),"w":R(1,3)},where="a<b && b<d && gcd(a,d)===1 && gcd(b,d)===1",
  options=["1 {frac(d+a-b,d)}","{frac(b-a,d)}","1"],
  mech={"title":"가분수로 바꿔 빼기","steps":["{w+1} {a}/{d} = {(w+1)*d+a}/{d}, {w} {b}/{d} = {w*d+b}/{d}","{(w+1)*d+a}/{d} − {w*d+b}/{d} = {d+a-b}/{d}"]},
  meaning={"title":"수직선 거리로 보기","steps":["{w} {b}/{d} 에서 {w+1} 까지 {d-b}/{d}","{w+1} 에서 {w+1} {a}/{d} 까지 {a}/{d}","두 거리를 더하면 {frac(d+a-b,d)}"]}))
I.append(item(u,'use',1,'split','물 {a}/{b} L 중에서 {c}/{d} L을 마셨어. 남은 물은 몇 L?','{frac(a*d-c*b,b*d)}',
  vars={"a":R(2,5),"b":R(3,6),"c":R(1,3),"d":R(3,8)},where="a<b && c<d && b!==d && a*d>c*b && gcd(a,b)===1 && gcd(c,d)===1",calc={"L":"lcm(b,d)"},
  options=["{frac(a-c,abs(b-d))}","{frac(a*d+c*b,b*d)}","{frac(a*d-c*b+1,b*d)}"],hint='같은 조각({L})으로 잘라 봐.',explain='{a*L/b}/{L} − {c*L/d}/{L} = {frac(a*d-c*b,b*d)}'))
I.append(item(u,'use',2,'split','{p0}에서 {p1}까지 {a}/{b} km, {p1}에서 {p2}까지 {c}/{d} km야. {p0}에서 {p1}를 지나 {p2}까지는 몇 km?','{mixed(a*d+c*b,b*d)}',
  vars={"pl":P(["집","학교","도서관"],["학교","공원","수영장"],["항구","시장","미술관"]),"a":R(2,5),"b":R(3,6),"c":R(1,4),"d":R(2,6)},
  where="a<b && c<d && b!==d && a*d+c*b>b*d && gcd(a,b)===1 && gcd(c,d)===1",calc={"p0":"pl[0]","p1":"pl[1]","p2":"pl[2]","L":"lcm(b,d)"},
  options=["{frac(a+c,b+d)}","{mixed(a*d+c*b+b*d,b*d)}","{frac(a*d+c*b-1,b*d)}"],hint='같은 조각({L})으로 바꿔 더해.',explain='{a*L/b}/{L} + {c*L/d}/{L} = {(a*d+c*b)*L/(b*d)}/{L} = {mixed(a*d+c*b,b*d)}'))
I.append(item(u,'use',3,'split','{t} 한 판에서 언니가 1/{p}, 내가 1/{q}을 먹었어. 남은 {t}은 전체의 얼마?','{frac(p*q-p-q,p*q)}',
  vars={"t":P("케이크","피자","파이"),"p":R(2,4),"q":R(3,6)},where="p<q",
  options=["{frac(p+q,p*q)}","{frac(2,p+q)}","{frac(p*q-p-q+1,p*q)}"],hint='1 = {p*q}/{p*q} 로 바꿔 생각해.',explain='{p*q}/{p*q} − {q}/{p*q} − {p}/{p*q} = {frac(p*q-p-q,p*q)}'))
I.append(item(u,'deep',1,'picture','{terms} = ?','{frac(2**n-1,2**n)}',
  vars={"n":R(3,8)},calc={"terms":"[...Array(n).keys()].map(i=>'1/'+2**(i+1)).join(' + ')"},
  hints=['왜 어렵지? 분모가 {n}개라 통분이 복잡해 보여.','뭐가 쉽지? 그림으로 보자: 정사각형의 반, 남은 것의 반, 또 그 반…','쉬운 걸로 바꾸자: 1에서 마지막에 남은 한 조각(1/{2**n})만 빠졌어.'],
  explain='1 − 1/{2**n} = {frac(2**n-1,2**n)}',write='그림으로 어떻게 생각했는지 써 봐.'))
I.append(item(u,'deep',2,'ignore','{terms} = ?','{frac(b-a,a*b)}',
  vars={"a":R(2,4),"len":R(3,5)},calc={"b":"a+len","terms":"[...Array(len).keys()].map(i=>'(1/'+(a+i)+' − 1/'+(a+i+1)+')').join(' + ')"},
  hints=['왜 어렵지? 괄호마다 통분하면 {len}번이나 계산해야 해.','뭐가 쉽지? − 1/{a+1} 과 + 1/{a+1} 처럼 서로 없어지는 짝이 있어.','쉬운 걸로 바꾸자: 처음과 끝만 남아 1/{a} − 1/{b}.'],
  explain='1/{a} − 1/{b} = {frac(b-a,a*b)}',write='어떤 수들이 사라졌는지 써 봐.'))
save(u,I)

# ---------- 6. 다각형의 둘레와 넓이 ----------
u='e5-area'; I=[]
I.append(item(u,'apply',1,'sameShape','밑변 {b}cm, 높이 {h}cm인 평행사변형(빗변 {s}cm)의 넓이는 몇 cm²?','{b*h}',
  vars={"b":R(5,12),"h":R(3,8),"e":R(1,2)},calc={"s":"h+e"},options=["{b*s}","{b*h/2}","{b+h}"],
  mech={"title":"공식 대입","steps":["평행사변형 넓이 = 밑변 × 높이","{b} × {h} = {b*h}"]},
  meaning={"title":"잘라 붙이기","steps":["왼쪽 삼각형을 잘라 오른쪽에 붙이면 직사각형","가로 {b}, 세로는 높이 {h} (빗변 {s}는 쓰지 않아)","{b} × {h} = {b*h}"]}))
I.append(item(u,'apply',2,'sameShape','윗변 {a}cm, 아랫변 {c}cm, 높이 {h}cm인 사다리꼴의 넓이는 몇 cm²?','{(a+c)*h/2}',
  vars={"a":R(2,8),"c":R(6,14),"h":R(3,10)},where="a<c && ((a+c)*h)%2===0",options=["{(a+c)*h}","{a*c}","{c*h}"],
  mech={"title":"공식 대입","steps":["(윗변 + 아랫변) × 높이 ÷ 2","({a} + {c}) × {h} ÷ 2 = {(a+c)*h/2}"]},
  meaning={"title":"하나 더 붙여 평행사변형","steps":["똑같은 사다리꼴을 거꾸로 붙이면 밑변 {a} + {c} = {a+c} 평행사변형","{a+c} × {h} = {(a+c)*h}","사다리꼴은 그 반 → {(a+c)*h/2}"]}))
I.append(item(u,'use',1,'split','가로 {w}m, 세로 {h}m인 직사각형 {t} 둘레에 울타리를 치려면 울타리는 몇 m?','{(w+h)*2}',
  vars={"t":P("텃밭","꽃밭","운동장 한쪽"),"w":R(8,20),"h":R(4,12)},where="w>h",options=["{w*h}","{w+h}","{w*2+h}"],hint='테두리를 한 바퀴!',explain='({w} + {h}) × 2 = {(w+h)*2}'))
I.append(item(u,'use',2,'sameShape','가로 {w}m, 세로 {h}m인 땅 한가운데를 가로질러 폭 {r}m인 길을 냈어. 길을 뺀 땅의 넓이는 몇 m²?','{w*(h-r)}',
  vars={"w":R(8,16),"h":R(5,10),"r":R(1,3)},where="r<h-1",options=["{w*h}","{w*h-r}","{(w-r)*(h-r)}"],hint='길을 빼고 남은 두 조각을 붙여 봐.',explain='가로 {w}, 세로 {h} − {r} = {h-r} → {w*(h-r)}'))
I.append(item(u,'use',3,'split','둘레가 {4*s}cm인 정사각형의 넓이는 몇 cm²?','{s*s}',
  vars={"s":R(4,15)},options=["{4*s}","{s*4*s}","{s*s+s}"],hint='한 변부터 구해.',explain='{4*s} ÷ 4 = {s}, {s} × {s} = {s*s}'))
I.append(item(u,'deep',1,'picture','둘레가 {2*S}cm인 직사각형(가로·세로는 자연수) 중에서 넓이가 가장 넓은 것의 넓이는?','{floor(S/2)*ceil(S/2)}',
  vars={"S":R(8,20)},
  hints=['왜 어렵지? 만들 수 있는 직사각형이 여러 개야.','뭐가 쉽지? 가로 + 세로 = {S} 로 정해져 있어. 표로 1×{S-1}, 2×{S-2} … 넓이를 비교해.','쉬운 걸로 바꾸자: 가로와 세로가 비슷할수록(정사각형에 가까울수록) 넓어져.'],
  explain='{floor(S/2)} × {ceil(S/2)} = {floor(S/2)*ceil(S/2)}',write='둘레가 같을 때 어떤 모양이 가장 넓은지 써 봐.'))
I.append(item(u,'deep',2,'sameShape','가로 {w}cm, 세로 {h}cm 직사각형의 네 변 가운데 점을 이어 마름모를 그렸어. 마름모의 넓이는?','{w*h/2}',
  vars={"w":R(4,14),"h":R(3,10)},where="(w*h)%2===0 && w!==h",
  hints=['왜 어렵지? 마름모 넓이 구하는 법이 바로 안 떠올라.','뭐가 쉽지? 직사각형을 가운데 선으로 4칸으로 나눠 봐.','쉬운 걸로 바꾸자: 칸마다 정확히 반만 마름모 → 전체 {w*h}의 반.'],
  explain='{w} × {h} ÷ 2 = {w*h/2}',write='4칸으로 나눈 그림으로 설명해 봐.'))
save(u,I)
print('ok')
