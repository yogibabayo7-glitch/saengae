// 12/7 보훈급여금 속보: 국가보훈부 카드뉴스 3장을 글자·숫자 그대로(로고 빼고) 다시 그림. node … 출력폴더
const {chromium}=require('playwright');const path=require('path');const out=process.argv[2]||'blog';
const N='#12105a',B='#143f97',R='#f01414';
const css=`*{margin:0;box-sizing:border-box}body{font-family:'Noto Sans CJK KR',sans-serif;word-break:keep-all}
.c{width:1080px;height:1350px;position:relative;background:linear-gradient(165deg,#cfe6ff 0%,#f5faff 45%,#d4e6fb 100%);padding:130px 80px 0;text-align:center;color:${N}}
.top{position:absolute;top:44px;left:60px;right:60px;display:flex;justify-content:space-between;font-size:30px;font-weight:700;color:${B}}
.foot{position:absolute;bottom:36px;left:0;right:0;font-size:26px;color:#6b7686}
.slo{font-size:30px;font-weight:700;color:${B}}.bar{display:inline-block;background:${N};color:#fff;font-size:56px;font-weight:900;padding:14px 46px;border-radius:16px;margin-top:26px}.bar b{color:#ffef3a}
h1{font-size:80px;font-weight:900;margin-top:18px;letter-spacing:-2px}
.b{background:#fff;border:3px solid #8fa3c4;border-radius:44px;box-shadow:0 12px 24px #14306040;padding:24px 20px;margin-top:28px;font-size:52px;font-weight:900;line-height:1.35}
.b i{font-style:normal;font-size:78px;display:block}.r{color:${R}}`;
const slo='2027 국민예산 · 더 큰 성장, 더 따뜻한 민생, 더 강한 대한민국';
const box=(a,b)=>`<div class="b">${a}<i>월 <span class="r">${b}</span> 지급</i></div>`;
const cards=[
`<div class="slo" style="margin-top:90px">${slo}</div><div style="font-size:230px;font-weight:900;color:${B};line-height:1.2;margin-top:170px;letter-spacing:-6px">2027</div><div style="font-size:106px;white-space:nowrap;font-weight:900;color:${B};letter-spacing:-5px">이렇게 달라집니다!</div><div style="font-size:52px;white-space:nowrap;font-weight:700;color:${B};margin-top:36px;letter-spacing:-2px">참전명예수당 등 보훈급여금 대폭 인상</div>`,
`<div class="slo">${slo}</div><div class="bar">참전명예수당 <b>역대 최대 인상</b></div><h1>보훈급여금 인상·확대</h1>${box('참전유공자 월 10만원 인상','59만원')}${box('무공영예수당 월 10만원 인상','65~67만원')}${box('4·19혁명공로수당 월 10만원 인상','60.1만원')}`,
`<div class="slo">${slo}</div><div class="bar">보훈급여금 <b>대폭 인상</b></div><h1>보훈대상자 보상강화</h1><div class="b" style="padding:52px 10px;margin-top:44px">국가·독립유공자 19만 여명에게<i class="r" style="font-size:100px">보상금 5% 인상</i><span style="font-size:41px;letter-spacing:-1px">(45.2만 원~792.4만 원 → 47.2만 원~871.6만 원)</span></div><div class="b" style="padding:42px 10px;margin-top:40px">7급 상이자 추가 3.5%p 인상<br>독립유공자 후손 최소 2대 보상<br>('27.1.1.~)</div>`];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(let i=0;i<3;i++){await p.setContent(`<style>${css}</style><div class="c"><div class="top"><span>2027 이렇게 달라집니다</span><span>자료: 국가보훈부</span></div>${cards[i]}<div class="foot">국가보훈부 카드뉴스(2026.12.7) 내용 · 생애혜택 안내소 blog.naver.com/saengae-hyetaek</div></div>`);await p.waitForTimeout(150);await p.screenshot({path:path.join(out,`2026-12-07-속보-보훈급여금인상-표${i+1}.png`)})}
await b.close()})();
