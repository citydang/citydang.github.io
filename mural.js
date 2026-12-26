/* 도심당 벽화 — 칸을 사면 흑백 밑그림에 색이 칠해지는 벽화
   · 칸 수/그림/가격은 Supabase의 시즌(mural_seasons)에서 오고, 연결이 안 되면 content.js의 mural 값을 써요
   · 결제는 content.js의 payments.mode 가 'live' 이고 토스 clientKey 가 있을 때만 열려요 (지금은 '준비 중')
   · 결제 승인은 Supabase Edge Function(mural-confirm)에서만 처리해요 */
(()=>{
const CC=window.CENTER_CONTENT||{},cfg=window.CHAPEL_CONFIG||{};
const MC=Object.assign({grid:30,image:'mural/season-1.png',price:1000,title:'성탄 벽화',starts:'2026-12-01',ends:'2026-12-31'},CC.mural||{});
const PAY=Object.assign({mode:'ready',tossClientKey:''},CC.payments||{});
const BIZ=Object.assign({name:'',ceo:'',bizNo:'',salesNo:'',address:'',phone:''},CC.business||{});
const DB=(cfg.supabaseUrl&&cfg.supabaseKey&&window.supabase)?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey):null;
window.DSD_DB=DB;if(window.DSD_SB)DSD_SB();(window.DSD_STQ||[]).forEach(k=>DSD_STAT(k));
const FN=cfg.supabaseUrl?cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/mural-confirm':'';
const MAXSEL=30,SHEEP=['white','cream','gray','black'];
const $$=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const won=n=>(Number(n)||0).toLocaleString('ko-KR')+'원';
const md=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?(+m[2])+'/'+(+m[3]):''};
const mdK=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?(+m[2])+'월 '+(+m[3])+'일':''};
const tw=(m,t)=>{try{toast(t)}catch(e){}};
const WOOLS={white:{n:'흰 양',body:'#fbf7ef'},cream:{n:'크림 양',body:'#f2deb6'},gray:{n:'구름 양',body:'#d4dae2'},black:{n:'까만 양',body:'#4a4344'}};
const WL=k=>WOOLS[k]||{n:'양',body:'#ddd'};

let season=null,cells=new Map(),sel=new Set(),hl=new Set(),img=null,grey=null,isAdmin=false,adminToken='',pick='white',busy=false;

/* ---------- 스타일 · 화면 ---------- */
const css=document.createElement('style');css.textContent=`
#mural{position:absolute;inset:0;z-index:20;background:rgba(255,249,236,.97);display:flex;flex-direction:column;color:var(--ink)}
#mural[hidden]{display:none}.mopen #mini,.mopen #bagBtn,.mopen #rideOff{display:none!important}
.mhd{display:flex;align-items:center;gap:10px;padding:6px 10px 6px;border-bottom:1px solid var(--line)}
.mhd h3{margin:0;font:700 18px/1.2 "Gowun Batang",serif;color:var(--gold2)}
.mhd .sub{font-size:13px;color:var(--mute)}.mhd .bar{height:6px;border-radius:9px;background:#fff6e4;overflow:hidden;margin-top:5px;width:min(260px,46vw)}.mhd .bar i{display:block;height:100%;background:linear-gradient(90deg,#d9ad55,#f2d28a)}
.mhd .sp{flex:1}.mhd .cls{float:none;position:static;margin:0;flex:none}
.mtabs{display:flex;gap:6px;flex-wrap:wrap}.mtabs button{background:#fbf2e0;border:1px solid var(--line);color:var(--ink);border-radius:999px;padding:7px 12px;font-size:13.5px;min-height:36px}
.mbody{flex:1;min-height:0;display:flex}
.mwrap{position:relative;flex:1;min-width:0;touch-action:none;overflow:hidden;background:#fff9ec}
.mwrap canvas{position:absolute;inset:0;width:100%;height:100%}
.mzoom{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px}
.mzoom button{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:rgba(251,242,224,.90);color:var(--ink);font-size:20px}
.mtip{position:absolute;left:10px;top:10px;max-width:70%;background:rgba(251,242,224,.95);border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.5}
.mtip[hidden]{display:none}.mtip i{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:5px;border:1px solid rgba(217,191,152,.20)}
.mft{display:flex;align-items:center;gap:8px;padding:6px 10px calc(6px + env(safe-area-inset-bottom));border-top:1px solid var(--line);flex-wrap:wrap}
.mft .sum{flex:1;min-width:150px;font-size:15px}.mft .sum b{color:var(--gold2)}
.mft button{min-height:40px;border-radius:12px;padding:0 14px;border:1px solid var(--line);background:#fbf2e0;color:var(--ink)}
.mft .buy{background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;border:0;font-weight:700}
.mft button:disabled{opacity:.45}
.mlegal{font-size:11.5px;color:var(--mute);padding:0 12px 8px;line-height:1.5}.mlegal a{color:var(--mute)}
#mModal{position:absolute;inset:0;z-index:21;background:rgba(255,248,234,.93);display:grid;place-items:center;padding:12px}
#mModal[hidden]{display:none}
.mcard{width:min(460px,100%);max-height:100%;overflow:auto;background:#fbf2e0;border:1px solid var(--line);border-radius:18px;padding:16px 16px 14px}
.mcard h4{margin:0 0 10px;font:700 19px/1.3 "Gowun Batang",serif;color:var(--gold2)}
.mcard p{margin:0 0 10px;line-height:1.6;font-size:15px}.mcard .meta{font-size:13px;color:var(--mute)}
.mcard table{width:100%;border-collapse:collapse;margin:4px 0 12px;font-size:15px}.mcard td{padding:7px 4px;border-bottom:1px solid var(--line)}.mcard td:last-child{text-align:right;font-weight:700}
.mcard .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.mcard .acts button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:#fbf2e0;color:var(--ink);font-size:15px}
.mcard .acts .pri{background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;border:0;font-weight:700}.mcard .acts button:disabled{opacity:.45}
.mcard .agree{display:flex;gap:8px;align-items:flex-start;font-size:14.5px;margin:6px 0}.mcard .agree input{width:20px;height:20px;accent-color:#c07a3a}
.mcard input[type=text]{width:100%;font:16px "Gowun Dodum",sans-serif;padding:10px;border-radius:12px;border:1px solid var(--line);background:#fff9ec;color:var(--ink);text-transform:uppercase}
.mcard ul{margin:0 0 10px;padding-left:20px;line-height:1.7;font-size:15px}
.mcard .ono{font:700 20px/1.3 monospace;color:#94561c;letter-spacing:.5px;word-break:break-all}
.msh{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 10px}.msh button{background:#fff9ec;border:2px solid transparent;border-radius:12px;padding:8px 2px;color:var(--ink);font-size:13px;display:grid;justify-items:center;gap:4px}
.msh button[aria-pressed=true]{border-color:var(--gold)}.msh i{display:block;width:32px;height:32px;border-radius:50%}
.mset{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 10px}.mset h5{margin:0 0 6px;font-size:16px;color:var(--gold2)}
.mset .imgs{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.mset .imgs a img{width:84px;height:84px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}
.mbusy{opacity:.6;pointer-events:none}
.biz{margin-top:4px}.biz summary{cursor:pointer;display:inline}
.mcard .legal2{font-size:12px;color:var(--mute);line-height:1.6;margin-top:10px}.mcard .legal2 a{color:var(--mute)}
@media(max-width:560px){.mhd{flex-wrap:wrap}.mtabs{order:5;width:100%}.mtabs button{flex:1}}
@media(max-height:460px){.mhd .bar{display:none}.mtabs button{padding:5px 10px;min-height:32px}}
`;document.head.appendChild(css);

const view=$$('view');
const ov=document.createElement('div');ov.id='mural';ov.hidden=true;ov.innerHTML=`
<div class="mhd"><div><h3 id="mTitle">벽화</h3><div class="sub" id="mSub"></div><div class="bar"><i id="mBar" style="width:0"></i></div></div><div class="sp"></div>
<div class="mtabs"><button data-m="info">안내</button><button data-m="lookup">주문 조회</button><button data-m="settle">벽화 정산</button></div>
<button class="cls" id="mClose" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>닫기</button></div>
<div class="mbody"><div class="mwrap" id="mWrap"><canvas id="mCv"></canvas>
<div class="mzoom"><button id="mZin" aria-label="확대">+</button><button id="mZout" aria-label="축소">−</button><button id="mZfit" aria-label="전체 보기" style="font-size:14px">전체</button></div>
<div class="mtip" id="mTip" hidden></div></div></div>
<div class="mft"><div class="sum" id="mSum">빈 칸을 눌러 고르세요 · 1칸 1,000원</div><button id="mClear">선택 해제</button><button class="buy" id="mBuy" disabled>구매하기</button></div>
`;
view.appendChild(ov);
const mm=document.createElement('div');mm.id='mModal';mm.hidden=true;mm.innerHTML='<div class="mcard" id="mCard"></div>';view.appendChild(mm);
mm.addEventListener('click',e=>{if(e.target===mm)closeModal()});
function gateLegal(){const b=BIZ,has=Object.values(b).some(Boolean),v=x=>x?esc(x):'-';return `<a href="terms.html" target="_blank">이용약관</a> · <a href="refund.html" target="_blank">환불정책</a> · <a href="privacy.html" target="_blank">개인정보처리방침</a>`+`<details class="biz"><summary>사업자 정보</summary>상호 ${v(b.name)} · 대표자 ${v(b.ceo)}<br>사업자등록번호 ${v(b.bizNo)} · 통신판매업 신고번호 ${v(b.salesNo)}<br>주소 ${v(b.address)} · 연락처 ${v(b.phone)}${has?'':'<br>(사업자 정보는 준비 중이에요)'}</details>`}
function sellerLine(){const b=BIZ,v=x=>x?esc(x):'준비 중';return `<p class="meta seller">판매자 ${v(b.name)} (대표 ${v(b.ceo)}) · 사업자등록번호 ${v(b.bizNo)}</p>`}
function legalHTML(){const b=BIZ,v=x=>x?esc(x):'준비 중';return `<a href="terms.html" target="_blank">이용약관</a> · <a href="refund.html" target="_blank">환불정책</a> · <a href="privacy.html" target="_blank">개인정보처리방침</a><br>상호 ${v(b.name)} · 대표자 ${v(b.ceo)} · 사업자등록번호 ${v(b.bizNo)} · 통신판매업 신고번호 ${v(b.salesNo)} · 주소 ${v(b.address)} · 연락처 ${v(b.phone)}`}


/* ---------- 데이터 ---------- */
function loadImage(src){return new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{img=im;const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#f3f0ea';g.fillRect(0,0,1024,1024);g.globalAlpha=.55;g.filter='grayscale(1) contrast(.7) brightness(1.18)';g.drawImage(im,0,0,1024,1024);grey=c;res()};im.onerror=()=>res();im.src=src})}
async function loadSeason(){
  if(DB){try{const {data,error}=await DB.from('mural_seasons').select('*').eq('status','active').order('id',{ascending:false}).limit(1);if(!error&&data&&data[0])season=data[0]}catch(e){}}
  if(!season)season={id:null,title:MC.title,starts_on:MC.starts,ends_on:MC.ends,grid:MC.grid,image_url:MC.image,price:MC.price,offline:true};
  await loadImage(season.image_url);cellSig='';await loadCells();if(!cellSig)redraw();
}
let cellSig='';
async function loadCells(){
  if(!DB||!season||!season.id)return;
  try{const {data,error}=await DB.from('mural_cells_public').select('idx,status,sheep,sold_on').eq('season_id',season.id).limit(5000);if(error)return;
    const cut=new Date(Date.now()+9*3600e3-365*864e5).toISOString().slice(0,10);const sg=JSON.stringify(data)+cut;if(sg===cellSig)return;cellSig=sg;cells=new Map(data.filter(r=>r.status!=='sold'||r.sold_on>cut).map(r=>[r.idx,r]));[...sel].forEach(i=>{if(cells.has(i))sel.delete(i)});redraw()}catch(e){}
}
async function checkAdmin(){if(!DB)return;try{const {data:{session}}=await DB.auth.getSession();if(!session)return;adminToken=session.access_token;const {data}=await DB.rpc('dsd_is_admin');isAdmin=!!data}catch(e){}}
function inPeriod(){if(!season||season.offline)return false;const t=new Date(Date.now()+9*3600e3).toISOString().slice(0,10);return season.status!=='ended'&&t>=season.starts_on&&t<=season.ends_on}
function soldN(){let n=0;cells.forEach(c=>{if(c.status==='sold')n++});return n}

/* ---------- 그리기 ---------- */
function render(ctx,S,o){
  const g=season.grid,cs=S/g;
  ctx.fillStyle='#ece9e2';ctx.fillRect(0,0,S,S);if(grey)ctx.drawImage(grey,0,0,S,S);
  if(img){const sx=img.naturalWidth/g,sy=img.naturalHeight/g;cells.forEach((c,i)=>{if(c.status!=='sold')return;const x=i%g,y=(i/g|0);ctx.drawImage(img,x*sx,y*sy,sx,sy,x*cs,y*cs,cs+.6,cs+.6)})}
  ctx.fillStyle='rgba(242,196,90,.6)';cells.forEach((c,i)=>{if(c.status==='pending'){ctx.fillRect((i%g)*cs,(i/g|0)*cs,cs,cs)}});
  ctx.strokeStyle='rgba(50,50,60,.16)';ctx.lineWidth=Math.max(.6,S/1600);ctx.beginPath();for(let k=1;k<g;k++){ctx.moveTo(k*cs,0);ctx.lineTo(k*cs,S);ctx.moveTo(0,k*cs);ctx.lineTo(S,k*cs)}ctx.stroke();
  if(o&&o.sel){ctx.fillStyle='rgba(70,140,255,.45)';ctx.strokeStyle='#2f6fff';ctx.lineWidth=Math.max(1.5,cs*.1);o.sel.forEach(i=>{const x=i%g,y=(i/g|0);ctx.fillRect(x*cs,y*cs,cs,cs);ctx.strokeRect(x*cs+1,y*cs+1,cs-2,cs-2)})}
  if(o&&o.hl&&o.hl.size){ctx.strokeStyle='#ff3b6b';ctx.lineWidth=Math.max(2.5,cs*.16);o.hl.forEach(i=>{const x=i%g,y=(i/g|0);ctx.strokeRect(x*cs+2,y*cs+2,cs-4,cs-4)})}
}
const off=document.createElement('canvas');off.width=off.height=1500;
/* 벽화 화면이 닫혀 있으면 3D 그림만 새로 그려요 */
function redraw(){if(!season)return;if(!ov.hidden){render(off.getContext('2d'),1500,{sel,hl});drawPanel()}draw3D();updHead();updFoot()}
function updHead(){const n=soldN(),T2=season.grid*season.grid;$$('mTitle').textContent=season.title;$$('mSub').textContent=`${md(season.starts_on)}~${md(season.ends_on)} · ${n.toLocaleString()}/${T2.toLocaleString()}칸`+(season.offline?' · 연결 대기 중':inPeriod()?'':' · 판매 기간이 아니에요');$$('mBar').style.width=(n/T2*100).toFixed(1)+'%'}
function updFoot(){const n=sel.size,p=season?season.price:1000;$$('mSum').innerHTML=n?`선택 <b>${n}칸</b> · 합계 <b>${won(n*p)}</b>`:`빈 칸을 눌러 고르세요 · 1칸 ${won(p)} · 이용 기간 1년`;$$('mBuy').disabled=!n;$$('mClear').disabled=!n}

/* ---------- 벽화 화면: 확대 · 이동 · 선택 ---------- */
const wrap=$$('mWrap'),cv=$$('mCv'),cx=cv.getContext('2d');let vs={s:1,tx:0,ty:0,base:300},dpr=1;
function fit(){const w=wrap.clientWidth,h=wrap.clientHeight;vs.base=Math.min(w,h)*.94;vs.s=1;vs.tx=(w-vs.base)/2;vs.ty=(h-vs.base)/2}
function sizeCv(){dpr=Math.min(2,window.devicePixelRatio||1);cv.width=wrap.clientWidth*dpr;cv.height=wrap.clientHeight*dpr}
function clampV(){const w=wrap.clientWidth,h=wrap.clientHeight,sz=vs.base*vs.s,m=60;vs.tx=Math.min(w-m,Math.max(m-sz,vs.tx));vs.ty=Math.min(h-m,Math.max(m-sz,vs.ty))}
function drawPanel(){if(ov.hidden)return;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.imageSmoothingQuality='high';const sz=vs.base*vs.s;cx.fillStyle='#1c2438';cx.fillRect(vs.tx-6,vs.ty-6,sz+12,sz+12);cx.drawImage(off,vs.tx,vs.ty,sz,sz)}
function zoomAt(f,px,py){const ns=Math.min(10,Math.max(1,vs.s*f)),k=ns/vs.s;vs.tx=px-(px-vs.tx)*k;vs.ty=py-(py-vs.ty)*k;vs.s=ns;clampV();drawPanel()}
$$('mZin').onclick=()=>zoomAt(1.6,wrap.clientWidth/2,wrap.clientHeight/2);$$('mZout').onclick=()=>zoomAt(1/1.6,wrap.clientWidth/2,wrap.clientHeight/2);$$('mZfit').onclick=()=>{fit();drawPanel()};
wrap.addEventListener('wheel',e=>{e.preventDefault();const r=wrap.getBoundingClientRect();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
const pts=new Map();let g0=null;
wrap.addEventListener('pointerdown',e=>{if(e.target.closest('.mzoom'))return;wrap.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===1)g0={x:e.clientX,y:e.clientY,tx:vs.tx,ty:vs.ty,moved:false,pinch:false};
  else if(pts.size===2){const [a,b]=[...pts.values()];g0={pinch:true,d:Math.hypot(a.x-b.x,a.y-b.y),s:vs.s,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,tx:vs.tx,ty:vs.ty,moved:true}}});
wrap.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!g0)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=wrap.getBoundingClientRect();
  if(g0.pinch&&pts.size>=2){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),ns=Math.min(10,Math.max(1,g0.s*d/g0.d)),k=ns/g0.s,mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top,ox=g0.mx-r.left,oy=g0.my-r.top;
    vs.s=ns;vs.tx=mx-(ox-g0.tx)*k;vs.ty=my-(oy-g0.ty)*k;clampV();drawPanel();return}
  const dx=e.clientX-g0.x,dy=e.clientY-g0.y;if(!g0.moved&&Math.hypot(dx,dy)>7)g0.moved=true;if(g0.moved&&!g0.pinch){vs.tx=g0.tx+dx;vs.ty=g0.ty+dy;clampV();drawPanel()}});
const endP=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(g0&&!g0.moved&&!g0.pinch&&e.type==='pointerup'){const r=wrap.getBoundingClientRect();tapCell(e.clientX-r.left,e.clientY-r.top)}if(!pts.size)g0=null;else if(pts.size===1){const [a]=[...pts.values()];g0={x:a.x,y:a.y,tx:vs.tx,ty:vs.ty,moved:true,pinch:false}}};
wrap.addEventListener('pointerup',endP);wrap.addEventListener('pointercancel',endP);
function tapCell(px,py){if(!season)return;const sz=vs.base*vs.s,u=(px-vs.tx)/sz,v=(py-vs.ty)/sz;const tip=$$('mTip');if(u<0||v<0||u>=1||v>=1){tip.hidden=true;return}
  const g=season.grid,x=Math.floor(u*g),y=Math.floor(v*g),i=y*g+x,c=cells.get(i);
  if(c&&c.status==='pending'&&!sel.has(i)){tip.innerHTML=`<b>가로 ${x+1} · 세로 ${y+1}</b><br>결제 대기 중인 칸이에요<br><span style="opacity:.75">10분 안에 결제되지 않으면 다시 고를 수 있어요</span>`;tip.hidden=false;return}
  if(c&&c.status==='sold'){const w=WL(c.sheep);tip.innerHTML=`<b>가로 ${x+1} · 세로 ${y+1}</b><br>${esc(mdK(c.sold_on))} 구매 · <i style="background:${w.body}"></i>${esc(w.n)}`;tip.hidden=false;return}
  tip.hidden=true;
  if(c&&c.status==='pending'){tw(0,'다른 분이 결제 중인 칸이에요');return}
  if(!inPeriod()){tw(0,season.offline?'벽화 정보를 불러오는 중이에요':'지금은 판매 기간이 아니에요');return}
  if(sel.has(i))sel.delete(i);else{if(sel.size>=MAXSEL){tw(0,'한 번에 30칸까지 고를 수 있어요');return}sel.add(i)}
  hl.clear();redraw()}
$$('mClear').onclick=()=>{sel.clear();redraw()};
const myWool=()=>{try{const v=JSON.parse(localStorage.getItem('chapel.wool'));return WOOLS[v]?v:'white'}catch(e){return 'white'}};
$$('mBuy').onclick=()=>{if(sel.size){pick=myWool();stepConfirm()}};
$$('mClose').onclick=()=>closeMural();
ov.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>({info:stepInfo,lookup:stepLookup,settle:stepSettle})[b.dataset.m]());
new ResizeObserver(()=>{if(ov.hidden)return;sizeCv();fit();drawPanel()}).observe(wrap);

let poll=0,past=false;
async function viewPast(id){try{const {data,error}=await DB.from('mural_seasons').select('*').eq('id',id).limit(1);if(error||!data||!data[0])throw 0;past=true;season=data[0];cells=new Map();sel.clear();hl.clear();closeModal();await loadImage(season.image_url);await loadCells();redraw();tw(0,'지난 벽화예요. 닫으면 지금 벽화로 돌아가요')}catch(e){tw(0,'지난 벽화를 불러오지 못했어요')}}
function openMural(sub){ov.hidden=false;document.body.classList.add('mopen');document.querySelectorAll('.side').forEach(s=>{if(!s.hidden)closeS(s.id)});sizeCv();fit();redraw();loadCells();clearInterval(poll);poll=setInterval(loadCells,15000);checkAdmin();
  if(sub==='info')stepInfo();else if(sub==='settle')stepSettle()}
function closeMural(){ov.hidden=true;document.body.classList.remove('mopen');closeModal();if(past){past=false;sel.clear();loadSeason()}clearInterval(poll);poll=setInterval(loadCells,60000)}
window.openMural=openMural;window.closeMural=closeMural;window.muralOpen=()=>!ov.hidden;

/* ---------- 구매 단계 ---------- */
function modal(html){$$('mCard').innerHTML=html;mm.hidden=false}
function closeModal(){mm.hidden=true;$$('mCard').innerHTML=''}
function stepConfirm(){
  const n=sel.size,p=season.price,tmode=PAY.mode==='test',live=(PAY.mode==='live'||tmode)&&!!PAY.tossClientKey&&!!DB;
  modal(`<h4>구매 전 확인</h4><table><tr><td>칸 수</td><td>${n}칸</td></tr><tr><td>칸당 가격</td><td>${won(p)}</td></tr><tr><td>칸에 남는 양</td><td>${esc(WL(pick).n)} (내 양)</td></tr><tr><td>이용 기간</td><td>구매일부터 1년</td></tr><tr><td>결제 금액</td><td>${won(n*p)}</td></tr></table>
  <label class="agree"><input type="checkbox" id="mAg"> 구매 후 환불이 어렵습니다. 색이 칠해진 칸은 환불되지 않는다는 내용을 확인했어요</label>
  ${live&&tmode?'<p class="meta" style="color:#94561c">지금은 테스트 결제 기간이에요. 실제 돈이 나가지 않고, 칠해진 칸은 정식 오픈 전에 지워져요.</p>':''}<p class="meta">결제 화면으로 넘어가면 고른 칸이 10분 동안 잠겨요. 10분 안에 결제하지 않으면 잠금이 풀려요.</p>${sellerLine()}
  <div class="acts"><button id="mB">취소</button><button class="pri" id="mPay" disabled>${live?(tmode?'테스트 결제하기':'결제하기'):'결제 준비 중이에요'}</button></div>
  ${isAdmin?'<div class="acts"><button id="mTest" disabled>테스트 결제 (관리자 전용)</button></div>':''}`);
  const ag=$$('mAg'),pay=$$('mPay'),tb=$$('mTest');ag.onchange=()=>{pay.disabled=!(ag.checked&&live);if(tb)tb.disabled=!ag.checked};
  $$('mB').onclick=closeModal;pay.onclick=()=>startPay(false);if(tb)tb.onclick=()=>startPay(true)}
const ERR={CELL_TAKEN:'방금 다른 분이 고른 칸이 있어요. 벽화를 새로 불러올게요',SEASON_CLOSED:'지금은 판매 기간이 아니에요',TOO_MANY:'한 번에 30칸까지 살 수 있어요',HOLD_LIMIT:'결제를 기다리는 칸이 있어요. 한 번에 30칸까지만 잠글 수 있으니 결제를 마치거나 10분 뒤에 다시 골라 주세요',SLOW_DOWN:'짧은 시간에 너무 여러 번 시도했어요. 10분 뒤에 다시 해 주세요',BAD_CELLS:'칸 선택을 다시 확인해 주세요',BAD_SHEEP:'양 캐릭터를 다시 골라 주세요',HOLD_EXPIRED:'결제 대기 시간(10분)이 지났어요. 다시 골라 주세요',TEST_ADMIN_ONLY:'테스트 결제는 관리자만 할 수 있어요',PG_NOT_READY:'결제 준비 중이에요',AMOUNT_MISMATCH:'결제 금액이 맞지 않아요',PAYMENT_FAILED:'결제가 승인되지 않았어요'};
const errMsg=e=>{const s=String((e&&(e.message||e.error))||e||'');const k=Object.keys(ERR).find(k=>s.includes(k));return k?ERR[k]:'잠시 후 다시 시도해 주세요'};
function myOrders(){try{return JSON.parse(localStorage.getItem('dsd_orders')||'[]')}catch(e){return[]}}
function saveOrder(o){try{const l=myOrders().filter(x=>x!==o);l.unshift(o);localStorage.setItem('dsd_orders',JSON.stringify(l.slice(0,20)))}catch(e){}}
async function callConfirm(body,token){const r=await fetch(FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.supabaseKey,Authorization:'Bearer '+(token||cfg.supabaseKey)},body:JSON.stringify(body)});let j={};try{j=await r.json()}catch(e){}return j}
async function startPay(test){
  if(busy||!DB||!season.id)return;busy=true;$$('mCard').classList.add('mbusy');
  try{
    const list=[...sel].sort((a,b)=>a-b);
    const {data,error}=await DB.rpc('mural_reserve',{p_season:season.id,p_cells:list,p_sheep:pick});
    if(error){tw(0,errMsg(error));if(String(error.message).includes('CELL_TAKEN')){await loadCells();closeModal()}return}
    const o=data[0];saveOrder(o.order_no);
    if(test){if(!adminToken)await checkAdmin();const j=await callConfirm({orderId:o.order_no,amount:o.amount,test:true},adminToken);
      if(j.ok){sel.clear();await loadCells();stepDone(o.order_no,j.cells||list,true)}else{await DB.rpc('mural_release',{p_order:o.order_no});tw(0,errMsg(j))}return}
    sessionStorage.setItem('dsd_pay',JSON.stringify({o:o.order_no,a:o.amount}));
    await loadToss();const toss=window.TossPayments(PAY.tossClientKey),payment=toss.payment({customerKey:window.TossPayments.ANONYMOUS});
    const base=location.origin+location.pathname;
    await payment.requestPayment({method:'CARD',amount:{currency:'KRW',value:o.amount},orderId:o.order_no,orderName:`${season.title} ${list.length}칸`,successUrl:base+'?mural=success',failUrl:base+'?mural=fail'});
  }catch(e){tw(0,errMsg(e))}finally{busy=false;const c=$$('mCard');c&&c.classList.remove('mbusy')}
}
window.DSD_TOSS=()=>loadToss();
function loadToss(){return new Promise((res,rej)=>{if(window.TossPayments)return res();const s=document.createElement('script');s.src='https://js.tosspayments.com/v2/standard';s.onload=res;s.onerror=()=>rej(new Error('PG_NOT_READY'));document.head.appendChild(s)})}
function stepDone(ono,list,test){hl=new Set(list||[]);redraw();
  if(window.DSD_SAVE)DSD_SAVE.got('buy');modal(`<h4>구매가 완료됐어요${test?' (테스트)':''}</h4><p>고른 칸에 색이 칠해졌어요.</p><p class="meta">주문번호</p><p class="ono">${esc(ono)}</p><p class="meta">이 주문번호로 '주문 조회'에서 내 칸의 위치를 다시 볼 수 있어요. 이 기기에도 저장해 두었어요.</p>${sellerLine()}
  <div class="acts"><button id="mCp">주문번호 복사</button><button class="pri" id="mOk">내 칸 보기</button></div>`);
  $$('mCp').onclick=async()=>{try{await navigator.clipboard.writeText(ono);tw(0,'주문번호를 복사했어요')}catch(e){tw(0,'길게 눌러 복사해 주세요')}};$$('mOk').onclick=closeModal}
function stepLookup(){const mine=myOrders();
  modal(`<h4>주문 조회</h4><p>주문번호를 넣으면 산 칸의 위치를 벽화에 표시해요.</p><input type="text" id="mOn" placeholder="DSD-261221-AB12CD34" autocomplete="off">
  ${mine.length?`<p class="meta" style="margin-top:8px">이 기기에서 산 주문</p><div class="mtabs">${mine.slice(0,6).map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:''}
  <p id="mRes" class="meta" style="margin-top:8px"></p><div class="acts"><button id="mB">닫기</button><button class="pri" id="mF">찾기</button></div>`);
  $$('mCard').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{$$('mOn').value=b.dataset.o;find()});
  $$('mB').onclick=closeModal;$$('mF').onclick=find;$$('mOn').onkeydown=e=>{if(e.key==='Enter')find()};
  async function find(){const v=$$('mOn').value.trim().toUpperCase();if(!/^DSD-\d{6}-[0-9A-F]{8}$/.test(v)){$$('mRes').textContent='주문번호 형식을 확인해 주세요 (예: DSD-261221-AB12CD34)';return}
    if(!DB){$$('mRes').textContent='지금은 조회할 수 없어요';return}const {data,error}=await DB.rpc('mural_find_order',{p_order:v});
    if(error||!data||!data[0]){$$('mRes').textContent='찾는 주문이 없어요. 번호를 다시 확인해 주세요';return}
    const o=data[0];if(season&&o.season_id!==season.id){$$('mRes').textContent='지난 시즌 주문이에요 ('+o.cells.length+'칸)';return}
    hl=new Set(o.cells);redraw();const st={paid:'구매 완료',test:'테스트 구매',pending:'결제 대기'}[o.status]||o.status;
    $$('mRes').innerHTML=`${esc(st)} · ${o.cells.length}칸 · ${won(o.amount)}<br>벽화에서 분홍 테두리로 표시했어요`;setTimeout(closeModal,1600)}}
function stepInfo(){const p=season?season.price:1000;
  modal(`<h4>벽화 안내</h4><ul><li>칸 1개 ${won(p)} · 구매하면 벽화에 색이 칠해집니다</li><li>판매 수익은 도심당 운영에 쓰이며, 일부는 센터에 기부합니다</li><li>시즌이 끝나면 실제 기부액과 기부 영수증을 '벽화 정산' 게시판에 공개합니다</li><li>한 번에 30칸까지 살 수 있습니다. 결제를 마치면 더 살 수 있습니다</li><li><b>이용 기간: 구매일부터 1년</b> · 이 기간 동안 구매한 칸의 색이 벽화에 표시되고, 1년이 지나면 표시가 끝납니다. 시즌이 끝난 뒤에도 '벽화 정산'에서 지난 벽화를 볼 수 있습니다</li><li><b>결제와 기부</b> · 결제하는 사람은 구매자, 결제대금을 받는 판매자는 ${esc(BIZ.name)}(대표 ${esc(BIZ.ceo)})입니다. 판매 수익의 일부를 기부하는 주체도 ${esc(BIZ.name)}(대표 ${esc(BIZ.ceo)})이며, 기부금 영수증은 ${esc(BIZ.name)}(대표 ${esc(BIZ.ceo)}) 명의로 발급됩니다. 구매자에게는 기부금 영수증이 발급되지 않습니다</li><li>벽화 구매 외 별도 후원금은 토스페이먼츠로 결제되지 않으며, 광고·제휴를 통한 수익은 발생하지 않습니다</li><li>구매 후에는 환불이 어렵습니다</li></ul>
  <p class="meta">시즌: ${esc(season?season.title:'')} (${md(season&&season.starts_on)}~${md(season&&season.ends_on)}) · 칠해진 칸을 누르면 구매 날짜와 양 캐릭터가 보여요. 이름은 남지 않아요.</p>
  <div class="acts"><button class="pri" id="mOk">확인</button></div><div class="legal2">${legalHTML()}</div>`);$$('mOk').onclick=closeModal}
async function stepSettle(){modal(`<h4>벽화 정산</h4><p class="meta">불러오는 중…</p>`);
  let ss=[],st=[];if(DB){try{const a=await DB.from('mural_seasons').select('id,title,starts_on,ends_on,status,grid').order('id',{ascending:false});ss=a.data||[];const b=await DB.from('mural_settlements').select('*');st=b.data||[]}catch(e){}}
  const by=new Map(st.map(r=>[r.season_id,r]));
  modal(`<h4>벽화 정산</h4><p class="meta">시즌이 끝나면 완성 여부와 관계없이 판매 칸 수, 판매액, 실제 센터 기부액, 운영비와 기부 영수증을 공개해요. 기부 주체와 기부금 영수증 명의는 ${esc(BIZ.name)}(대표 ${esc(BIZ.ceo)})예요.</p>
  ${ss.length?ss.map(s=>{const r=by.get(s.id);return `<div class="mset"><h5>${esc(s.title)} <span class="meta">${md(s.starts_on)}~${md(s.ends_on)}</span></h5>${r?`<table><tr><td>판매 칸 수</td><td>${(r.sold_cells||0).toLocaleString()}칸</td></tr><tr><td>판매액</td><td>${won(r.sales)}</td></tr><tr><td>실제 센터 기부액</td><td>${won(r.donated)}</td></tr><tr><td>운영비</td><td>${won(r.opex)}</td></tr></table>${r.note?`<p class="meta">${esc(r.note)}</p>`:''}${(r.receipt_urls||[]).length?`<div class="imgs">${r.receipt_urls.map(u=>/^https:\/\//.test(u)?`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="기부 영수증"></a>`:'').join('')}</div>`:''}`:`<p class="meta">${s.status==='ended'?'정산을 준비하고 있어요':'시즌 진행 중 · 끝나면 공개해요'}</p>`}${season&&s.id!==season.id?`<div class="acts"><button data-past="${s.id}">이 벽화 보기</button></div>`:''}</div>`}).join(''):'<p class="meta">아직 공개된 정산이 없어요</p>'}
  <div class="acts"><button class="pri" id="mOk">닫기</button></div>`);$$('mOk').onclick=closeModal;$$('mCard').querySelectorAll('[data-past]').forEach(b=>b.onclick=()=>viewPast(+b.dataset.past))}

/* ---------- 광장의 3D 벽화 ---------- */
let tex=null,plaqueTex=null,plaqueCv=null;
function build3D(){
  const D=window.DSD3D;if(!D)return;const {P,T,box,M}=D;const prevB=D.getB();D.setB(P);
  /* 식당 북동쪽 모서리 ~ 예배당 남서쪽 모서리를 잇는 대각선에 딱 맞춘 벽화 */
  const A={x:-18.3,z:-6.5},Bc={x:-14.1,z:-14.5},L=Math.hypot(Bc.x-A.x,Bc.z-A.z),rot=Math.atan2(A.z-Bc.z,Bc.x-A.x);
  const g=new T.Group();g.position.set((A.x+Bc.x)/2,0,(A.z+Bc.z)/2);g.rotation.y=rot;P.scene.add(g);
  const W=L-.1,dk=M('#2a2e35',{metalness:.5,roughness:.4}),stoneM=M('#d8d0c0',{roughness:.7});
  box(W,.45,1.3,stoneM,0,.225,-.25,g);
  [-W/2+.18,W/2-.18].forEach(x=>box(.32,W+1.7,.32,dk,x,(W+1.7)/2,-.42,g));
  const S2=W-.7;
  box(S2+.4,S2+.4,.3,dk,0,1.75+S2/2,-.2,g,'mural');
  const mc=document.createElement('canvas');mc.width=mc.height=1024;tex=new T.CanvasTexture(mc);tex.anisotropy=4;
  const mp=new T.Mesh(new T.PlaneGeometry(S2,S2),new T.MeshBasicMaterial({map:tex}));mp.position.set(0,1.75+S2/2,-.03);mp.userData.hit='mural';P.hits.push(mp);g.add(mp);
  box(W-.4,1.1,.22,dk,0,1.08,-.12,g);
  plaqueCv=document.createElement('canvas');plaqueCv.width=1024;plaqueCv.height=250;plaqueTex=new T.CanvasTexture(plaqueCv);
  const pw=W-.4-2*2.3-.2;
  const pq=new T.Mesh(new T.PlaneGeometry(pw,.92),new T.MeshBasicMaterial({map:plaqueTex}));pq.position.set(0,1.08,0);pq.userData.hit='mural';P.hits.push(pq);g.add(pq);
  const F='"Gowun Dodum",sans-serif';
  const btn=(bx,hit,bg,fg,t1,t2)=>{const c=document.createElement('canvas');c.width=512;c.height=206;const x=c.getContext('2d');const draw=()=>{x.fillStyle=bg;x.fillRect(0,0,512,206);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`700 66px ${F}`;x.fillText(t1,256,78);x.font=`400 36px ${F}`;x.globalAlpha=.85;x.fillText(t2,256,152);x.globalAlpha=1};draw();
    const t=new T.CanvasTexture(c);const m=new T.Mesh(new T.PlaneGeometry(2.3,.92),new T.MeshBasicMaterial({map:t}));m.position.set(bx,1.08,0);m.userData.hit=hit;P.hits.push(m);g.add(m);return{t,draw}};
  const bx=pw/2+.1+1.15;
  const b1=btn(-bx,'muralInfo','#fbf8f1','#2a2e35','벽화 안내','칸 1개 1,000원'),b2=btn(bx,'muralSettle','#22304f','#f2d28a','벽화 정산','판매·기부 공개');
  DSD_FONTS(()=>{[b1,b2].forEach(b=>{b.draw();b.t.needsUpdate=true});draw3D()});
  if(P.addObs)P.addObs(g.position.x,g.position.z,W/2,.75,rot);
  if(P.cam)P.cam.occ=null;
  D.setB(prevB);draw3D();
}
/* 내 텃밭에도 같은 벽화를 걸어요 (그림은 광장 것과 함께 바뀌어요) */
function buildGarden(){const D=window.DSD3D,Y=window.DSD_GARDEN&&DSD_GARDEN.Y;if(!D||!Y||!tex)return;const {T,M}=D,w=7,g=new T.Group();g.position.set(Y.muralAt.x,0,Y.muralAt.z);Y.scene.add(g);
  const bx=(a,b,c,m,x,y,z)=>{const q=new T.Mesh(new T.BoxGeometry(a,b,c),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;q.userData.hit='mural';g.add(q);Y.hits.push(q)},wd=M('#8f5a38',{roughness:.8}),lt=M('#f4ecdc',{roughness:.8});
  bx(w+.7,.4,1.3,lt,0,.2,-.2);[-1,1].forEach(q=>bx(.34,w+2.1,.34,wd,q*(w/2+.1),(w+2.1)/2,-.35));bx(w+.1,w-.3,.26,wd,0,1.75+(w-.7)/2,-.2);bx(w-.3,1.05,.2,wd,0,1.05,-.15);bx(w+1.2,.3,1.1,wd,0,w+2.15,-.3);
  const pl=(a,b,t,y)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map:t,fog:false}));m.position.set(0,y,-.03);m.userData.hit='mural';Y.hits.push(m);g.add(m)};pl(w-.7,w-.7,tex,1.75+(w-.7)/2);pl(3.75,.916,plaqueTex,1.05)}
function draw3D(){if(!tex||!season)return;render(tex.image.getContext('2d'),1024,{});tex.needsUpdate=true;
  if(plaqueCv){const x=plaqueCv.getContext('2d'),w=plaqueCv.width,h=plaqueCv.height;x.fillStyle='#2a2e35';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';const n=soldN(),T2=season.grid*season.grid;
    x.fillStyle='#f2d28a';x.font='700 76px "Gowun Batang",serif';x.fillText(season.title,w/2,62);x.fillStyle='#e8e3d6';x.font='400 40px "Gowun Dodum",sans-serif';x.fillText(`${md(season.starts_on)}~${md(season.ends_on)}  ·  ${n.toLocaleString()}/${T2.toLocaleString()}칸`,w/2,140);
    x.fillStyle='#454b55';x.fillRect(120,186,w-240,16);x.fillStyle='#f2c46d';x.fillRect(120,186,(w-240)*Math.min(1,n/T2),16);plaqueTex.needsUpdate=true}}

/* ---------- 결제 후 돌아왔을 때 ---------- */
async function handleReturn(){const q=new URLSearchParams(location.search),m=q.get('mural');if(!m)return;history.replaceState(null,'',location.pathname);
  let pend={};try{pend=JSON.parse(sessionStorage.getItem('dsd_pay')||'{}')}catch(e){}sessionStorage.removeItem('dsd_pay');
  const orderId=q.get('orderId')||pend.o,amount=Number(q.get('amount')||pend.a);
  if(m==='success'&&orderId){const j=await callConfirm({orderId,paymentKey:q.get('paymentKey'),amount});openMural();
    if(j.ok){await loadCells();stepDone(orderId,j.cells,!!j.test)}else{modal(`<h4>결제를 마치지 못했어요</h4><p>${esc(errMsg(j))}</p><p class="meta">결제가 빠져나갔는데 칸이 칠해지지 않았다면 주문번호(${esc(orderId)})와 함께 문의해 주세요.</p><div class="acts"><button class="pri" id="mOk">확인</button></div>`);$$('mOk').onclick=closeModal}}
  else if(m==='fail'&&orderId&&DB){try{await DB.rpc('mural_release',{p_order:orderId})}catch(e){}openMural();tw(0,'결제를 취소했어요. 고른 칸의 잠금을 풀었어요')}}

/* ---------- 시작 ---------- */
build3D();window.DSD_GARDEN&&(DSD_GARDEN.onBuild=buildGarden);
const go=()=>loadSeason().then(handleReturn);/mural=/.test(location.search)?go():window.requestIdleCallback?requestIdleCallback(go,{timeout:2500}):setTimeout(go,600);poll=setInterval(loadCells,60000);
})();
