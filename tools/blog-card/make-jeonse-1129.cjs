// 11/29 전세사기 속보: 국토부 안심전세 카드뉴스 시리즈 ② 7장 내용을 그대로(사람 캐릭터 빼고) 다시 그림
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'.';
const B='#1d3f9e',R='#e03131',Y='#d7f25c';
const base=`*{margin:0;box-sizing:border-box}body{font-family:'Noto Sans CJK KR',sans-serif;word-break:keep-all}
.c{width:1080px;height:1350px;position:relative;background:linear-gradient(170deg,#f4f6fb 0%,#ffffff 45%,#eef2fa 100%);padding:70px 70px 0;display:flex;flex-direction:column;align-items:center;text-align:center;overflow:hidden}
.top{position:absolute;top:40px;left:60px;right:60px;display:flex;justify-content:space-between;font-size:30px;font-weight:700;color:${B}}
.top span:last-child{color:#555}
.foot{position:absolute;bottom:34px;left:0;right:0;text-align:center;font-size:26px;color:#8a919c}
h1{font-size:66px;font-weight:900;line-height:1.3;color:#1b1b1b;margin-top:70px}
h2{font-size:56px;font-weight:900;line-height:1.3;color:${B};margin-top:20px}
p{font-size:36px;line-height:1.6;color:#333;margin-top:18px}
.b{color:${B};font-weight:900}.r{color:${R};font-weight:900}
.box{width:100%;background:#fff;border:6px solid ${B};border-radius:34px;padding:34px 40px;text-align:left;margin-top:28px;box-shadow:0 10px 30px #1d3f9e22}
.pill{display:inline-block;background:${B};color:#fff;font-size:34px;font-weight:900;padding:10px 40px;border-radius:40px;margin-top:30px}
`;
const wrap=b=>`<html><head><style>${base}</style></head><body><div class="c"><div class="top"><span>안심전세</span><span>자료: 국토교통부</span></div>${b}<div class="foot">국토교통부 안심전세 카드뉴스 내용 · 생애혜택 안내소 blog.naver.com/saengae-hyetaek</div></div></body></html>`;
const say=(who,t,fs=46)=>`<div class="box" style="margin-top:50px;text-align:center;border-radius:60px"><div style="font-size:30px;color:#777">${who}</div><div style="font-size:${fs}px;font-weight:900;color:${B};line-height:1.45;margin-top:10px">${t}</div></div>`;
const cards=[
['02-먼저-나가-계시면-보증금은-나중에-전세사기-피해사례',`
<div class="pill" style="margin-top:80px;background:#fff;color:${B};border:4px solid ${B}">🔍 전세사기 피해사례 시리즈 ②</div>
<h1 style="font-size:72px;margin-top:44px">"먼저 나가 계시면,<br><span class="r">보증금은 나중에</span> 꼭 드릴게요"</h1>
<div style="background:${B};color:#fff;font-size:42px;font-weight:700;padding:22px 40px;margin-top:50px;line-height:1.5">그 약속을 믿고 이사한 순간,<br><span style="color:${Y}">보증금을 지킬 힘이 사라졌습니다</span><br>ft. <span style="color:${Y}">대항력</span>이 중요한 이유</div>
<div style="margin-top:50px;background:#16213e;width:100%;padding:60px 0;border-radius:30px"><div style="font-size:76px;font-weight:900;line-height:1.3;color:#fff">전세 계약 만료 전,<br>필수 <span style="color:${Y}">체크리스트</span></div></div>`],
['03-전세-만기-앞두고-이직-갑작스러운-이사',`
<h1>전세계약 만기를 앞두고<br>이직, 그리고 갑작스러운 이사</h1>
<p style="margin-top:50px">서른두 살 직장인 동민 씨(가명)는<br>2년간 살던 전셋집의 만기를 앞두고 있었습니다.<br>마침 회사를 옮기게 되어 새 동네에 집도 구했죠.<br>새 집 계약금도 이미 걸어둔 상태이고<br>이제 남은 건 <b>기존 집 보증금을 돌려받는 것뿐</b>이었습니다.</p>
<div style="margin-top:80px;width:560px;background:#fff;border:6px solid #2b8a3e;border-radius:30px;overflow:hidden;box-shadow:0 10px 30px #0002">
<div style="background:#2b8a3e;height:60px"></div>
<div style="padding:50px 30px;font-size:58px;font-weight:900;color:${R};line-height:1.4">계약 만료일<br>새 집 잔금일</div>
<div style="font-size:30px;color:#777;padding-bottom:30px">같은 날 📅</div></div>`],
['04-새-세입자-들어오면-보내드릴게요-말뿐인-약속',`
<h1 style="font-size:60px">"새 세입자 들어오면<br>바로 보내드릴게요"</h1>
<p style="margin-top:40px">계약 만기일, 집주인은 난처한 얼굴로 말했습니다.</p>
<p class="r" style="font-size:40px;line-height:1.55">"지금 당장은 돈이 없어서요. 일단 이사 가시면,<br>새 세입자 들어오는 대로 바로 드릴게요."</p>
<p style="margin-top:36px">날짜도, 서류도 없는 말뿐이었던 집주인의 약속.<br>하지만 새 집 일정이 급했던 동민 씨는<br>짐을 빼고 <b>새 집으로 전입신고</b>를 하였습니다.</p>
<div style="margin-top:40px;display:inline-block;border:5px solid ${R};color:${R};font-size:40px;font-weight:900;padding:14px 34px;transform:rotate(-4deg);background:#fff">"새 집으로 전입신고 완료"</div>
${say('집주인의 말','집 보러 온다는 사람 많으니까<br>절대로 걱정하지 말아요.')}`],
['05-몇-달-지나도-보증금-안-돌아옴-대항력-잃음',`
<h1 style="font-size:60px">몇 달이 지나도,<br>보증금은 돌아오지 않았습니다</h1>
<p style="margin-top:34px">새 세입자는 좀처럼 들어오지 않았고,<br>집주인은 <span class="r">"조금만 더 기다려 달라"</span>는 말만 반복했습니다.</p>
<p style="margin-top:34px">그리고 동민 씨는 뒤늦게 알게 됐습니다.<br>임차인의 권리를 지켜주는 <span class="b">'대항력'</span>은<br><b>전입신고 + 주택의 점유</b>를 하고 있을 때만<br>인정된다는 것</p>
<p style="margin-top:30px">이사와 전출로 동민 씨는 그 힘을 잃었고,<br>집이 경매로 넘어가도 보증금을<br>우선해서 받기 어려운 처지가 됐습니다.</p>
<div class="box" style="margin-top:44px"><div style="font-size:38px;font-weight:900;color:${B}">* 대항력이란?</div><div style="font-size:33px;line-height:1.6;margin-top:10px">전입 신고와 주택의 점유를 하고 있는 경우 집주인이 바뀌거나 집이 경매에 넘어가더라도 보호를 받을 수 있는 법적 권리입니다.</div></div>`],
['06-보증금도-새-집-계약금도-잃음',`
<h1 style="font-size:62px;margin-top:60px">보증금도,<br>새 집 계약금도 잃었습니다</h1>
<p style="margin-top:50px">기존 집 보증금이 묶이자<br>동민 씨는 새 집 잔금을 치를 수 없었습니다.</p>
<p style="margin-top:30px">결국 새 집 계약은 해지됐고,<br>미리 냈던 <span class="r">계약금은 위약금으로 고스란히 날아갔습니다.</span></p>
<div style="display:flex;gap:60px;margin-top:50px">${['보증금','계약금'].map(x=>`<div style="background:#ffe3e3;border:6px solid ${R};border-radius:28px;width:360px;padding:36px 20px"><div style="font-size:34px;color:#777;font-weight:700">${x==='보증금'?'기존 집':'새 집'}</div><div style="font-size:84px;font-weight:900;color:${R}">${x} ✕</div></div>`).join('')}</div>
<div style="font-size:50px;font-weight:900;color:${B};line-height:1.45;margin-top:50px">말 한마디를 믿은 대가는<br>생각보다 훨씬 컸습니다.</div>`],
['07-이사-전-이-3가지만-지켰더라면',`
<h1 style="color:${B};margin-top:70px;font-size:60px">이사 전,<br>이 3가지만 지켰더라면</h1>
${[['① 보증금을 받기 전에 집을 비웠습니다','이사와 전출은 곧 대항력을 포기하는 일입니다.'],['② 임차권등기를 하지 않았습니다','부득이 이사해야 했다면, 임차권등기로 대항력을 지킬 수 있었어요.'],['③ 말뿐인 약속을 그대로 믿었습니다','반환 날짜도, 절차도, 서면 기록도 남기지 않았어요.']].map(([t,d])=>`<div class="box" style="text-align:center;margin-top:24px;padding:24px 30px"><div style="font-size:26px">⚠️</div><div style="font-size:42px;font-weight:900;color:${R}">${t}</div><div style="font-size:32px;color:#333;margin-top:10px;line-height:1.5">${d}</div></div>`).join('')}
<div style="font-size:38px;font-weight:900;line-height:1.5;color:${B};margin-top:40px">"보증금을 돌려주지 않는 것은 임대인의 책임입니다.<br>하지만 <span class="r">내 권리를 지키는 방법</span>은 알고 있어야 합니다."</div>`],
['08-계약-만료-이사-전-체크리스트-임차권등기',`
<h1 style="color:${B};margin-top:60px;font-size:58px">계약 만료·이사 전, 꼭 체크하세요 ✅</h1>
${[['만료 전',['계약 만료 2개월 전까지 집주인에게 계약 종료 의사 도달<br>(문자·내용증명 등 기록 남기기)','보증금 반환 날짜와 방법을 미리 협의','전세보증금 반환보증 가입자라면 보증기관에 이행청구 절차 미리 확인']],['반환이 늦어질 때',['"먼저 나가시면 보증금은 돌려드릴게요"라는 말만 믿고 이사·전출하지 않기','반환 약속은 구체적인 날짜·금액·절차를 서면으로 받아두기']],['부득이 이사해야 한다면',['법원에 임차권 등기명령 신청 필요','임차권등기가 등기부등본에 기재된 것을 확인한 뒤 이사·전출']]].map(([h,l])=>`<div class="pill" style="margin-top:26px;position:relative;z-index:2">${h}</div><div class="box" style="margin-top:-24px;padding:36px 34px 18px">${l.map(x=>`<div style="font-size:31px;line-height:1.55;margin-bottom:10px;padding-left:44px;text-indent:-44px">☑ ${x}</div>`).join('')}</div>`).join('')}`]
];
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of cards){await pg.setContent(wrap(h));await pg.waitForTimeout(150);await pg.screenshot({path:path.join(out,n+'.png')});console.log(n)}
await b.close()})();
