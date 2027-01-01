// 고용노동부 '2027년 국민내일배움카드 달라지는 제도' 안내 그림(2026.12.28 보도자료 붙임2)을 글자·숫자·순서 그대로 다시 그림(그림 아이콘 뺌). node make-poster-0101.cjs 출력.png
const {chromium}=require('playwright');
const C=[['CHANGE 1','AI 역량 강화','AI 직업훈련을 대폭 확대',['AI 캠퍼스 <b>1만 명 → 2만 명으로 확대</b>','K-디지털 크레딧 <b>6.6만 명 → 10만 명으로 확대</b>'],'#1c3f9e','#123a6b','#2a86e0'],
['CHANGE 2','지역 격차 완화','비수도권 첨단훈련 지원 강화',['지역혁신트랙 신설: 지역대학 등과 연계한 첨단분야 컨소시엄 훈련','K-디지털 트레이닝 비수도권 훈련비·특별훈련수당 지원 강화 및 훈련비 본인부담 면제'],'#137c93','#0e5664','#1a9aa6'],
['CHANGE 3','산업 수요 대응','산업 변화에 대응',['전기설비·배관·용접 등 건설 전문인력 훈련 지원','AI 전환(AX)·녹색전환(GX)에 대응한 현장 맞춤형 훈련 확대'],'#2e8746','#2c6b3e','#62b344'],
['CHANGE 4','훈련 기회 확대','노무제공자 특화훈련 신설',['특수형태근로종사자·플랫폼종사자·자영업자 대상','직종별 협·단체 등이 현장 수요에 맞춰 과정 설계·운영','국민내일배움카드 발급 여부와 관계없이 참여 가능'],'#6b3a94','#5d3a86','#d9779f']];
const h=`<style>*{margin:0;box-sizing:border-box}body{font-family:'Noto Sans CJK KR',sans-serif;word-break:keep-all;color:#1d2b40}
.w{width:1080px;height:1350px;background:#f6f0e4;padding:22px 40px;position:relative}.s{font-size:26px;font-weight:700;color:#6b6a62}
.t{text-align:center}.pill{display:inline-block;background:#16305c;color:#fff;border-radius:40px;padding:6px 34px;font-size:34px;font-weight:800}
h1{font-size:88px;font-weight:900;color:#16305c;letter-spacing:-3px;line-height:1.15}.q{font-size:29px;font-weight:700;color:#16305c}.r{display:inline-block;background:#1d4395;color:#fff;font-size:29px;font-weight:700;padding:7px 36px;margin:10px 0 2px}
.c{display:grid;grid-template-columns:262px 1fr;background:#fff;border-radius:18px;overflow:hidden;margin-top:12px;box-shadow:0 2px 8px #0002;height:186px}
.l{color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;font-size:34px;font-weight:900}.l i{font-style:normal;font-size:22px;border-radius:20px;padding:3px 16px}
.m{padding:0 24px;display:flex;flex-direction:column;justify-content:center}h2{font-size:35px;font-weight:900;margin-bottom:5px}li{font-size:24px;font-weight:600;line-height:1.3;margin-left:24px}li b{color:#1c3fae}
.u{background:#fff;border:2px solid #b9c4da;border-radius:16px;margin-top:12px;padding:9px 22px;font-size:26px;font-weight:700;text-align:center;line-height:1.45}.u b{color:#fff;background:#1d4395;border-radius:10px;padding:2px 16px;font-size:25px}.u small{font-size:22px;color:#555}
.f{position:absolute;left:40px;right:40px;bottom:18px;display:flex;justify-content:space-between;font-size:22px;color:#77736a;font-weight:600}</style>
<div class=w><div class=s>자료: 고용노동부</div><div class=t><span class=pill>2027년 국민내일배움카드</span><h1>달라지는 제도</h1><div class=q>지역·일하는 형태와 관계없이, 일하는 모든 사람을 위한 직업훈련 지원 확대</div><span class=r>2027년 필요한 기술을, 필요한 곳에서, 누구나 더 쉽게 배우기!</span></div>
${C.map(c=>`<div class=c><div class=l style="background:${c[5]}"><i style="background:${c[6]}">${c[0]}</i>${c[1]}</div><div class=m><h2 style="color:${c[4]}">${c[2]}</h2><ul style="padding:0">${c[3].map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`).join('')}
<div class=u><b>국민내일배움카드, 이렇게 활용하세요</b><br>5년간 훈련비 300~500만 원 지원 <small>(일부 지원 제외 대상 있음)</small><br>고용24 또는 가까운 고용센터에서 신청</div>
<div class=f><span>출처: 고용노동부 보도자료(2026.12.28) 그림을 다시 그림</span><span>생애혜택 안내소</span></div></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(h);await p.waitForTimeout(300);console.log(await p.evaluate(()=>[document.body.scrollHeight,document.querySelector('.u').getBoundingClientRect().bottom,document.querySelector('.f').getBoundingClientRect().top,...[...document.querySelectorAll('.m')].map(e=>e.scrollHeight)]));await p.screenshot({path:process.argv[2]});await b.close()})();
