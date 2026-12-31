// 국토교통부 '모두의카드 정률제 환급률 안내' 포스터(2026.12.31 보도자료 참고3)를 글자·숫자·순서 그대로 다시 그림(사람 그림 뺌). node make-poster-1231.cjs 출력.png
const {chromium}=require('playwright');
const G=[['일반','일반 성인, 직장인',20,50,'#2f7fd1'],['청소년 · 청년 · 2자녀 · 어르신','만 13~34세, 2자녀 부모, 만 65세 이상',30,60,'#3fae7c'],['3자녀 이상 다자녀','3자녀 이상 다자녀 가구',50,80,'#e2a42c'],['저소득층','기초생활수급자 및 차상위계층',53.3,83.3,'#ec5a4f']];
const Z=[['새벽 · 아침','04:00 ~ 07:00','3시간','2시간 확대 적용!<br>(기존 05:30~06:30)'],['오전','09:00 ~ 10:00','1시간'],['오후','16:00 ~ 17:00','1시간'],['저녁','19:00 ~ 20:00','1시간']];
const h=`<style>*{margin:0;box-sizing:border-box}body{font-family:'Noto Sans CJK KR',sans-serif;word-break:keep-all;color:#17324f}
.w{width:1080px;height:1350px;background:linear-gradient(#d8ebfa,#eef6fd 30%);padding:22px 44px 24px}
.s{font-size:26px;font-weight:700;color:#4b6a88}h1{text-align:center;font-size:66px;font-weight:900;letter-spacing:-2px;margin-top:2px}
.p{background:#2374c6;color:#fff;border-radius:50px;font-size:33px;font-weight:800;text-align:center;padding:10px;margin:10px 20px 8px}.q{text-align:center;font-size:27px;font-weight:600}
.b{background:#fff;border-radius:22px;padding:18px 24px;margin-top:14px;box-shadow:0 3px 10px #1b4b7a1c}h2{font-size:33px;font-weight:900}
.z{display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;gap:12px;margin-top:12px}.z div{border:3px solid #a9cdea;border-radius:16px;text-align:center;padding:9px 2px;font-size:25px;font-weight:700}
.z b{display:block;font-size:28px;color:#1b5fa8}.z i{font-style:normal;display:block;font-size:28px;font-weight:900;white-space:nowrap}.z em{font-style:normal;color:#d63b30;font-size:23px;display:block;line-height:1.3}
.n{text-align:center;background:#fff3c9;border-radius:12px;font-size:27px;font-weight:800;padding:7px;margin-top:12px}
.g{display:grid;grid-template-columns:400px 1fr;align-items:center;padding:13px 24px;margin-top:12px}.g h3{font-size:32px;font-weight:900;line-height:1.25}.g p{font-size:23px;font-weight:600;color:#55708b;margin-top:3px}
.r{display:grid;grid-template-columns:165px 1fr;align-items:center;font-size:22px;font-weight:700;margin:4px 0;line-height:1.2}.r span{display:flex;align-items:center;font-size:32px;font-weight:900;gap:10px}.r u{display:block;height:38px;border-radius:5px;text-decoration:none;color:#fff;font-size:23px;text-align:right;padding:3px 8px}
.f{display:flex;justify-content:space-between;font-size:23px;color:#5c748b;margin-top:14px;font-weight:600}</style>
<div class=w><div class=s>자료: 국토교통부</div><h1>모두의 카드 정률제 환급률 안내</h1><div class=p>출퇴근 시차시간 이용 시 기본 환급률 + 30%p 인센티브 추가!</div><div class=q>대중교통 혼잡 완화를 위해 시차시간 이용 시 추가 환급 혜택 제공</div>
<div class=b><h2>⏰ 출퇴근 시차시간 (하루 총 6시간, 내년 1월 1일부터 확대!)</h2><div class=z>${Z.map(z=>`<div><b>${z[0]}</b><i>${z[1]}</i>${z[2]}${z[3]?`<em>${z[3]}</em>`:''}</div>`).join('')}</div><div class=n>⭐ 이 시간대에 대중교통 이용 시 +30%p 인센티브 즉시 적용!</div></div>
<h2 style="margin:18px 8px 0">대상별 환급률 비교 (기본 vs 시차시간)</h2>
${G.map(g=>`<div class="b g"><div><h3>${g[0]}</h3><p>${g[1]}</p></div><div><div class=r>기본 환급률<span><u style="width:${g[2]*3.2}px;background:#c3ced8"></u>${g[2]}%</span></div><div class=r><div>시차시간 환급률<br><small>(기본+인센티브)</small></div><span style="color:${g[4]}"><u style="width:${g[3]*3.2}px;background:${g[4]}">+30%p</u>${g[3]}%</span></div></div></div>`).join('')}
<div class=f><span>출처: 국토교통부 보도자료(2026.12.31) 포스터를 다시 그림</span><span>생애혜택 안내소</span></div></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(h);await p.waitForTimeout(300);console.log(await p.evaluate(()=>[document.body.scrollHeight,document.querySelector('.f').getBoundingClientRect().bottom]));await p.screenshot({path:process.argv[2]});await b.close()})();
