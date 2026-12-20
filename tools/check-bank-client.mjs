// MKL 은행 연결 도구(v1/bank-client.js) 시험 — 가짜 Firebase(tools/fakefb)로 로그인·적립·상한·중복·되돌리기 확인
// 실행: node tools/check-bank-client.mjs
import { connectHub, isEasyPin, earnMessage, dayNo } from '../v1/bank-client.js';
const hub = await connectHub('k.proj.asia-southeast1', { sdk: new URL('./fakefb/', import.meta.url).href });
const D=globalThis.__DB; Object.assign(D,{roster:{s07:{no:7,name:'민준'},s03:{no:3,name:'서연'},s09:{no:9,name:'x',active:false}},pinset:{},pins:{},bank:{apps:{wonri:{name:'원리',cap:10,max:5,on:true}}}});
const ok=(c,m)=>{if(!c){console.log('❌',m);process.exitCode=1}else console.log('✅',m)};
const ro=await hub.roster(); ok(ro.length===2&&ro[0].no===3,'명단 정렬·전학 제외');
ok(await hub.classGrade()===0,'학년 없음 → 0'); D.meta={...(D.meta||{}),grade:5}; ok(await hub.classGrade()===5,'우리 반 학년 5'); D.meta.grade=9; ok(await hub.classGrade()===0,'이상한 학년 → 0'); delete D.meta.grade;
ok(!(await hub.hasPin('s07')),'PIN 없음');
ok(isEasyPin('1234')&&isEasyPin('7777')&&!isEasyPin('2580'),'쉬운 PIN');
ok(await hub.createPin('s07','2580')===true,'PIN 만들기');
ok(D.bind.U1.s==='s07'&&D.pins.s07==='2580'&&D.pinset.s07===true,'bind·pins 한 번에');
ok(await hub.resume()==='s07','다시 들어오기');
await hub.start('s07');
let r=await hub.earn('wonri',3,'응용','wonri:e5-mix:use',{perDay:true}); ok(r.got===3,'적립 3');
r=await hub.earn('wonri',3,'응용','wonri:e5-mix:use',{perDay:true}); ok(r.reason==='dup','같은 날 중복');
r=await hub.earn('wonri',5,'고난도','wonri:e5-mix:deep',{perDay:true}); ok(r.got===5,'적립 5');
r=await hub.earn('wonri',5,'고난도','wonri:e5-avg:deep',{perDay:true}); ok(r.got===2&&hub.today('wonri')===10,'상한까지만 2');
r=await hub.earn('wonri',5,'x','wonri:e5-rule:deep',{perDay:true}); ok(r.reason==='cap','상한 0');
ok(hub.balance()===10,'잔액 10 '+hub.balance());
const dn=dayNo(hub.now()); ok(D.bank.daily.s07[dn].wonri===10,'daily 기록');
r=await hub.revoke('wonri:e5-avg:deep',{perDay:true}); ok(r.back===2&&hub.balance()===8&&hub.today('wonri')===10,'되돌리기(하루 합계 유지)');
ok(earnMessage({reason:'ok',got:3})==='💰 MKL +3','메시지');
ok(await hub.postMood('2026-12-13',{c:'blue',e:'속상함',i:4,r:' 친구랑 다퉜어요 '})===true&&D.mood['2026-12-13'].s07.e==='속상함'&&D.mood['2026-12-13'].s07.i===4&&D.mood['2026-12-13'].s07.r==='친구랑 다퉜어요','💭 감정 출석 쓰기(v1.7)');
ok(await hub.postMood('2026-12-13',{c:'pink',e:'x'})===false&&await hub.postMood('12/13',{c:'blue',e:'x'})===false,'💭 이상한 계열·날짜 거절');
ok(await hub.postMood('2026-12-14',{c:'green',e:'편안함',i:9})===true&&D.mood['2026-12-14'].s07.i===undefined&&D.mood['2026-12-14'].s07.r===undefined,'💭 강도 범위 밖·이유 없음은 빼고 씀');
// 📒 앱 기록 (v1.9)
ok(await hub.postLog('mathrun','e5-1-03',{s:3,p:true,b:8341,w:'1-1/8=?',bad:{x:1},at:5,LONG:1})===true&&D.applog.mathrun.s07['e5-1-03'].s===3&&D.applog.mathrun.s07['e5-1-03'].p===true&&D.applog.mathrun.s07['e5-1-03'].bad===undefined&&D.applog.mathrun.s07['e5-1-03'].LONG===undefined&&D.applog.mathrun.s07['e5-1-03'].at!==5,'📒 앱 기록 쓰기(이상한 칸은 빼고, at 은 서버 시각)');
ok(await hub.postLog('Math Run','x',{s:1})===false&&await hub.postLog('mathrun','a/b',{s:1})===false,'📒 이상한 앱·칸 이름 거절');
ok((await hub.myLogs('mathrun'))['e5-1-03'].b===8341,'📒 내 기록 읽기');
// ⚔️ 대결 신청 (v1.8)
ok(await hub.callSend('s03',{n:'민준',code:'4821',w:2,l:1,d:0,p:7,g:'m',rg:'사회 1-1 외 2개'})===true&&D.duelcall.s03.from==='s07'&&D.duelcall.s03.code==='4821'&&D.duelcall.s03.p===7&&D.duelcall.s03.rg==='사회 1-1 외 2개','⚔️ 대결 신청 보내기(문제 범위 글 포함)');
ok(await hub.callSend('s07',{n:'x',code:'1111'})===false&&await hub.callSend('s03',{n:'x',code:'12a4'})===false,'⚔️ 나에게·이상한 코드 거절');
let seen=null; const offW=hub.watchCall('s03',v=>{seen=v}); await new Promise(r=>setTimeout(r,5));
D.duelcall.s03.st='no'; await (await import('./fakefb/firebase-database.js')).update('',{}); ok(seen&&seen.st==='no','⚔️ 보낸 쪽이 답을 들음'); offW();
ok(await hub.callCancel('s03')===true&&!D.duelcall.s03,'⚔️ 내 신청 취소');
D.duelcall.s07={from:'s03',n:'서연',code:'1234',at:hub.now()}; let got=null; const offC=hub.onCall(v=>{got=v}); await new Promise(r=>setTimeout(r,5));
ok(got&&got.from==='s03','⚔️ 나에게 온 신청 듣기'); ok(await hub.callCancel('s07')===false&&D.duelcall.s07,'⚔️ 남이 보낸 신청은 취소 못 함');
ok(await hub.callAnswer('ok')===true&&D.duelcall.s07.st==='ok','⚔️ 받기 답'); ok(await hub.callAnswer(null)===true&&!D.duelcall.s07,'⚔️ 받은 신청 지우기'); offC();
await hub.logout(); ok(!D.bind.U1&&hub.sid===null,'로그아웃');
r=await hub.earn('wonri',1,'x','y'); ok(r.reason==='nologin','로그아웃 뒤 적립 막힘');
// 교사 일괄 적립 (골든벨)
D.secret = { pin: 'tpw' };
globalThis.__deny = (p) => p === 'students' && (D.hosts || {}).U1 !== D.secret.pin;
ok(!(await hub.isTeacher()), '교사 아님');
ok(await hub.teacherLogin('tpw'), '교사 로그인');
D.bank.apps.goldenbell = { name: '골든벨', cap: 5, max: 5, on: true };
r = await hub.teacherEarn('s03', 'goldenbell', 3, '골든벨', 'goldenbell:1234:1'); ok(r.got === 3, '교사 적립 3');
r = await hub.teacherEarn('s03', 'goldenbell', 3, '골든벨', 'goldenbell:1234:1'); ok(r.reason === 'dup', '같은 게임 중복');
r = await hub.teacherEarn('s03', 'goldenbell', 5, '골든벨', 'goldenbell:1234:2'); ok(r.got === 2, '교사도 상한까지만 2');
process.exit();
