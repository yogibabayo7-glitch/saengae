// 12/9 가짜 주식 앱 속보: 금감원 보도자료 4쪽 그래프를 숫자 그대로 다시 그림(로고 없음). node … 출력폴더
const {chromium}=require('playwright');const path=require('path');const out=process.argv[2]||'blog';
const N='#26427a',L='#c9d5ec',R='#d92020';
const css=`*{margin:0;box-sizing:border-box}body{font-family:'Noto Sans CJK KR',sans-serif;word-break:keep-all}
.c{width:1080px;height:1350px;position:relative;background:#f5f8fe;padding:120px 60px 0;color:#1b2540}
.top{position:absolute;top:40px;left:60px;right:60px;display:flex;justify-content:space-between;font-size:30px;font-weight:700;color:${N}}
.foot{position:absolute;bottom:30px;left:0;right:0;text-align:center;font-size:25px;color:#5f6b80}
h1{font-size:56px;font-weight:900;letter-spacing:-2px;white-space:nowrap}h1 b{color:${R}}
.p{background:#fff;border:2px solid #d5deee;border-radius:24px;padding:26px 34px;margin-top:26px}h2{font-size:38px;font-weight:900;color:${N}}
.v{display:flex;align-items:flex-end;gap:22px;height:350px;margin-top:8px}.v div{flex:1;text-align:center;font-size:32px;font-weight:700;line-height:1.3}.v b{display:block;font-size:40px}.v i{display:block;border-radius:8px 8px 0 0;background:${L};margin-bottom:10px}
.on b{color:${N}}.on i{background:${N}}.s{font-size:27px;color:#5f6b80;margin-top:12px}
.h{display:flex;align-items:center;font-size:34px;font-weight:700;margin-top:13px}.h span{width:230px}.h i{height:42px;border-radius:0 8px 8px 0;background:${L};margin-right:16px}.h.on i{background:${N}}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:18px}.g div{background:#eef3fb;border-radius:12px;padding:12px 4px;text-align:center;font-size:32px;font-weight:700;white-space:nowrap}
.big{font-size:42px;font-weight:900;color:${N};margin-top:10px}.big small{font-size:32px;color:#1b2540}`;
const v=(a,k)=>`<div class="v">${a.map(([l,n,o])=>`<div class="${o?'on':''}"><b>${n}건</b><i style="height:${n*k}px"></i>${l}</div>`).join('')}</div>`;
const cards=[
`<h1>은퇴 앞둔 <b>수도권 50·60대</b>가 많아요</h1>
<div class="p"><h2>피해자 연령대 (50·60대 57.7%)</h2>${v([['20대',5],['30대',6],['40대',19],['50대',26,1],['60대',19,1],['70대',3]],9)}<div class="s">* 피해가 확인된 85건 중 파악불가 7건 제외</div></div>
<div class="p"><h2>피해자 거주 지역 (수도권 55.4%)</h2><div class="big">수도권 46명 <small>(서울 23 · 경기 18 · 인천 5)</small></div>
<div class="g">${['대구 8명','대전 4명','강원 3명','충북 3명','충남 3명','전북 3명','경북 3명','광주전남 2명','경남 2명','부산 2명','울산 1명'].map(x=>`<div style="${x.length>6?'font-size:27px;line-height:47px':''}">${x}</div>`).join('')}</div><div class="s">* 파악불가 2명 제외, 원문 지도에 적힌 지역</div></div>`,
`<h1><b>3명 중 1명꼴</b>로 1억 원 이상 피해</h1>
<div class="p"><h2>피해금액 (1억 원 이상 32.9%)</h2>${v([['1천만 원<br>미만',12],['1천만~<br>5천만 원 미만',33],['5천만~<br>1억 원 미만',12],['1억 원<br>이상',28,1]],6)}</div>
<div class="p"><h2>어디서 처음 만났나 (유튜브·인스타 53.8%)</h2>${[['유튜브',14,1],['인스타그램',14,1],['네이버',8],['틱톡',4],['기타',12]].map(([l,n,o])=>`<div class="h ${o?'on':''}"><span>${l}</span><i style="width:${n*38}px"></i>${n}건</div>`).join('')}<div class="s">* 기타: 스레드, 페이스북, 카카오톡 등 / 파악불가 33건 제외</div></div>`];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(let i=0;i<2;i++){await p.setContent(`<style>${css}</style><div class="c"><div class="top"><span>증권사 사칭 가짜 주식 앱</span><span>자료: 금융감독원</span></div>${cards[i]}<div class="foot">금융감독원 보도자료(2026.12.7) 내용 · 생애혜택 안내소 blog.naver.com/saengae-hyetaek</div></div>`);await p.waitForTimeout(150);await p.screenshot({path:path.join(out,`2026-12-09-속보-가짜주식앱-표${i+3}.png`)})}
await b.close()})();
