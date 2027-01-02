// 행정안전부 '정부가 보험료를 지원하는 풍수해·지진재해보험' 안내 포스터(2026.12.28 보도자료 3쪽)를 글자·숫자·순서 그대로 다시 그림(사진·로고·QR 뺌). node make-poster-0102.cjs 출력.png
const {chromium}=require('playwright');
const row=(c,t,s,b,n)=>`<div class=c><div class=l style="background:${c}">${t}${s?`<small>${s}</small>`:''}</div><div class=m>${b}<p>${n}</p></div></div>`;
const kv=(k,v)=>`<div class=k><span>${k}</span><b>${v}</b></div>`;
const T=[['DB손해보험','044-205-5990'],['현대해상화재보험','044-205-5991'],['삼성화재해상보험','044-205-5992'],['KB손해보험','044-205-5993'],['NH농협손해보험','044-205-5994'],['중소기업중앙회','1522-7975'],['메리츠화재','044-205-5955~6'],['','www.insbiz.or.kr']];
const h=`<style>*{margin:0;box-sizing:border-box}body{font-family:'Noto Sans CJK KR',sans-serif;word-break:keep-all;color:#222}
.w{width:1080px;height:1350px;background:#dfeaf7;padding:20px 44px;position:relative}.s{font-size:26px;font-weight:700;color:#5b6b85}
.t{text-align:center}.pill{display:inline-block;background:#4b3c9a;color:#fff;border-radius:40px;padding:6px 40px;font-size:38px;font-weight:800}
h1{font-size:88px;font-weight:900;color:#12307e;letter-spacing:-4px;line-height:1.2}
.c{display:grid;grid-template-columns:236px 1fr;background:#fff;border-radius:20px;padding:13px 16px;margin-top:12px;gap:28px;box-shadow:0 2px 8px #0002;min-height:190px}
.l{color:#fff;border-radius:14px;display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:48px;font-weight:900;line-height:1.15;text-align:center}.l small{font-size:25px;font-weight:700;margin-top:6px}
.m{display:flex;flex-direction:column;justify-content:center}.k{font-size:40px;font-weight:800;line-height:1.35;display:flex;gap:28px}.k span{width:120px;color:#444}.k b{color:#d3202a;font-weight:900}.k i{font-style:normal;color:#444}
p{font-size:25px;font-weight:600;margin-top:8px;color:#333;line-height:1.35}.g{font-size:36px;font-weight:900;color:#1f8f33;line-height:1.35}.g u{text-decoration:none;background:#fff3a8;color:#14662a}
.n{text-align:center;font-size:26px;font-weight:700;margin-top:14px}
.b{background:#fff;border-radius:16px;margin-top:12px;padding:14px 26px}.b h3{font-size:30px;color:#12307e;font-weight:900;margin-bottom:4px}.q{display:grid;grid-template-columns:1fr 1fr;column-gap:30px}.q div{display:flex;justify-content:space-between;font-size:25px;font-weight:700;line-height:1.5}
.f{position:absolute;left:44px;right:44px;bottom:16px;display:flex;justify-content:space-between;font-size:22px;color:#5b6b85;font-weight:600}</style>
<div class=w><div class=s>자료: 행정안전부</div><div class=t><span class=pill>정부가 보험료를 지원하는</span><h1>풍수해·지진재해보험</h1></div>
${row('#163a94','주택','(80㎡ 기준)',kv('보험료','연 2만원 정도')+kv('보험금','최대 1억원'),'* 추가가입 가능 항목(특약): 동산, 주택 침수 보험금 확장, 유리창파손 담보, 단독주택 부속물')}
${row('#f09a00','소상<br>공인','(상가·공장)',kv('보험료','연 6~7만원 정도')+kv('보험금','<i>상가</i> 최대 1억5천만원')+kv('','<i>공장</i> 최대 2억원'),'* 추가가입 가능 항목(특약): 야외간판 보장, 전통시장 내 상가 밖 가판대 적치물 보장')}
${row('#2aa436','온실','','<div class=g>풍수해·지진재해보험의 <u>온실상품</u>이 농작물재해보험 <u>원예시설상품</u>으로 일원화되었습니다.</div>','* 농작물재해보험 가입문의 ☎ 1644-8900')}
<div class=n>※ 위 보험금 및 보험료는 예시이며, 가입 물건에 따라 달라질 수 있습니다.</div>
<div class=b><h3>가입문의</h3><div class=q>${T.map(x=>`<div><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div><div style="font-size:25px;font-weight:700;color:#12307e;margin-top:4px">국민안전24 보험 자세히 알아보기 www.safekorea.go.kr</div></div>
<div class=f><span>출처: 행정안전부 보도자료(2026.12.28) 포스터를 다시 그림</span><span>생애혜택 안내소</span></div></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(h);await p.waitForTimeout(300);console.log(await p.evaluate(()=>[document.body.scrollHeight,document.querySelector('.b').getBoundingClientRect().bottom,document.querySelector('.f').getBoundingClientRect().top]));await p.screenshot({path:process.argv[2]});await b.close()})();
