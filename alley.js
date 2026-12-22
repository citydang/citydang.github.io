/* 도심당 · 도심 골목 — 내 양 꾸미기 · 소품 뽑기 · 네컷사진
   모두 무료. 결제·후원과 연결하지 않아요. 소품과 꾸미기 정보는 이 기기(브라우저)에만 저장돼요. */
(function(){
'use strict';
const D=window.DSD;if(!D)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif';
const SLOTN={head:'머리',neck:'목',body:'몸·손'};
const IDS=Object.keys(D.ACC);

/* ---------- 공통 오버레이 ---------- */
const css=document.createElement('style');css.textContent=`
.ov{position:absolute;inset:0;z-index:12;background:rgba(8,11,20,.9);display:flex;color:#e8e3d6;font-family:${F}}
.ov[hidden]{display:none}
.ov .stage{flex:1;min-width:0;display:grid;place-items:center;padding:10px;position:relative}
.ov .side2{width:min(300px,42vw);background:#141b2c;border-left:1px solid rgba(242,210,138,.3);padding:12px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.ov h3{margin:0;color:#f2d28a;font:700 20px/1.2 ${FB}}
.ov .x{position:absolute;top:8px;left:8px;z-index:3;border:0;border-radius:999px;background:rgba(0,0,0,.55);color:#f2d28a;font-size:22px;width:40px;height:40px}
.ov .mt{color:#b9b2a2;font-size:13px;line-height:1.5;margin:0}
.ov .row{display:flex;flex-wrap:wrap;gap:6px}
.ov .chip{border:1px solid rgba(242,210,138,.35);background:#1f2a44;color:#e8e3d6;border-radius:12px;padding:8px 10px;font:14px ${F};min-height:40px}
.ov .chip[aria-pressed=true]{background:#f2c46d;color:#1d1f23;border-color:#f2c46d;font-weight:700}
.ov .chip:disabled{opacity:.4}
.ov .big{border:0;border-radius:14px;padding:12px 14px;font:700 16px ${F};background:#f2c46d;color:#1d1f23;min-height:48px}
.ov .big.sub{background:#2a3550;color:#e8e3d6;font-weight:400}
.ov canvas{max-width:100%;max-height:100%;border-radius:12px;touch-action:none}
.ov .pad{display:grid;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,56px);gap:6px;justify-content:center}
.ov .pad button{border:0;border-radius:14px;background:#2a3550;color:#f2d28a;font:700 22px ${F}}
.ov .cnt{position:absolute;inset:0;display:grid;place-items:center;font:700 140px/1 ${F};color:#fff;text-shadow:0 4px 20px rgba(0,0,0,.6);pointer-events:none}
.ov .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s}
.ov .thumbs{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.ov .thumbs button{border:2px solid transparent;border-radius:10px;padding:0;background:#1f2a44;overflow:hidden;color:#e8e3d6;font:12px ${F}}
.ov .thumbs button[aria-pressed=true]{border-color:#f2c46d}
.ov .thumbs canvas{display:block;width:100%;height:auto;border-radius:0}
.ov .res{position:absolute;inset:0;background:rgba(8,11,20,.85);display:grid;place-items:center;z-index:4}
.ov .res .card{background:#141b2c;border:1px solid rgba(242,210,138,.4);border-radius:18px;padding:16px;max-width:min(420px,92%);text-align:center;display:grid;gap:10px}
.ov .res img{max-width:100%;max-height:60vh;border-radius:10px}
@media (max-width:640px) and (orientation:portrait){.ov{flex-direction:column}.ov .side2{width:auto;border-left:0;border-top:1px solid rgba(242,210,138,.3);max-height:48%}}
`;document.head.appendChild(css);
function overlay(id){let el=$(id);if(el)return el;el=document.createElement('div');el.id=id;el.className='ov';el.hidden=true;document.body.appendChild(el);return el}
function close(el){el.hidden=true;el.innerHTML=''}

/* ---------- 소품 아이콘 (2D) ---------- */
function icon(x,id,cx,cy,r){x.save();x.translate(cx,cy);x.scale(r/40,r/40);x.lineJoin='round';
 const C=(c,px,py,rr)=>{x.fillStyle=c;x.beginPath();x.arc(px,py,rr,0,7);x.fill()};
 switch(id){
  case'hat':x.fillStyle='#c8333a';x.beginPath();x.arc(0,8,26,Math.PI,0);x.fill();x.fillStyle='#f6f2ea';x.fillRect(-29,6,58,12);C('#f6f2ea',0,-22,9);break;
  case'beret':x.fillStyle='#2a3a5e';x.beginPath();x.ellipse(0,4,32,13,-.2,0,7);x.fill();C('#2a3a5e',6,-10,4);break;
  case'wreath':x.strokeStyle='#4f8f4a';x.lineWidth=7;x.beginPath();x.ellipse(0,0,28,12,0,0,7);x.stroke();['#f6a6c1','#fff2a8','#ffffff','#c9a6ff','#f6a6c1','#fff2a8'].forEach((c,i)=>{const a=i/6*Math.PI*2;C(c,Math.cos(a)*28,Math.sin(a)*12,7)});break;
  case'earmuff':x.strokeStyle='#9aa1aa';x.lineWidth=5;x.beginPath();x.arc(0,8,24,Math.PI,0);x.stroke();C('#f4a6c1',-25,10,11);C('#f4a6c1',25,10,11);break;
  case'scarf':x.fillStyle='#c8333a';x.beginPath();x.ellipse(0,-6,28,11,0,0,7);x.fill();x.fillRect(6,-2,11,30);break;
  case'bell':x.strokeStyle='#c8333a';x.lineWidth=5;x.beginPath();x.ellipse(0,-10,24,8,0,0,7);x.stroke();C('#e0b040',0,10,13);C('#7a5a14',0,15,3);break;
  case'bowtie':x.fillStyle='#c8333a';x.beginPath();x.moveTo(0,0);x.lineTo(-26,-14);x.lineTo(-26,14);x.closePath();x.fill();x.beginPath();x.moveTo(0,0);x.lineTo(26,-14);x.lineTo(26,14);x.closePath();x.fill();C('#8f1f26',0,0,6);break;
  case'muffler':x.fillStyle='#2f6b8f';x.beginPath();x.ellipse(0,-6,28,11,0,0,7);x.fill();x.fillRect(-17,-2,11,30);x.fillStyle='rgba(242,196,109,.9)';for(let i=-24;i<26;i+=10)x.fillRect(i,-12,3,12);break;
  case'backpack':x.fillStyle='#8a5a34';x.beginPath();x.roundRect?x.roundRect(-20,-24,40,46,9):x.rect(-20,-24,40,46);x.fill();x.fillStyle='#6b4226';x.fillRect(-20,-12,40,10);C('#e0b040',0,-3,3);break;
  case'bungeo':x.fillStyle='#d99a3a';x.beginPath();x.ellipse(-4,0,24,13,0,0,7);x.fill();x.beginPath();x.moveTo(18,0);x.lineTo(32,-11);x.lineTo(32,11);x.closePath();x.fill();C('#5a3a22',-16,-3,3);break;
  case'flashlight':x.fillStyle='rgba(255,246,200,.45)';x.beginPath();x.moveTo(10,-6);x.lineTo(34,-18);x.lineTo(34,18);x.lineTo(10,6);x.fill();x.fillStyle='#2a2e35';x.fillRect(-26,-6,36,12);x.fillStyle='#fff3a8';x.fillRect(8,-8,5,16);break;
  case'balloon':x.strokeStyle='#cfcfcf';x.lineWidth=2;x.beginPath();x.moveTo(0,14);x.quadraticCurveTo(-6,26,2,38);x.stroke();x.fillStyle='#e0453a';x.beginPath();x.ellipse(0,-8,17,21,0,0,7);x.fill();C('rgba(255,255,255,.5)',-6,-15,4);break;
 }
 x.restore()}
function iconCanvas(id,sz){const c=document.createElement('canvas');c.width=c.height=sz*2;const x=c.getContext('2d');icon(x,id,sz,sz,sz*.75);c.style.width=c.style.height=sz+'px';return c}

/* ---------- 내 양 꾸미기 ---------- */
D.openDress=()=>{const el=overlay('dressOv');const st=D.accState();
 el.innerHTML=`<button class="x" aria-label="닫기">×</button><div class="stage"><canvas id="dPrev" width="640" height="640" style="width:min(70vmin,420px);height:min(70vmin,420px);background:#1f2a44"></canvas></div>
 <div class="side2"><h3>내 양 꾸미기</h3><p class="mt">머리·목·몸(손)에 하나씩, 최대 3개까지 입을 수 있어요. 광장·예배당·기차에서 다른 방문자에게도 보여요.</p><div id="dSlots"></div>
 <p class="mt">가입 없이 쓰는 곳이라 소품은 지금 쓰는 휴대폰·브라우저에만 저장돼요. 방문 기록을 지우거나 기기를 바꾸면 사라져요.</p>
 <button class="big sub" id="dClaw">소품 뽑으러 가기</button><button class="big sub" id="dBooth">네컷사진 찍으러 가기</button></div>`;
 el.hidden=false;el.querySelector('.x').onclick=()=>close(el);
 const draw=()=>{const box=$('dSlots');box.innerHTML='';D.ACC_SLOTS.forEach(sl=>{const own=st.own.filter(id=>D.ACC[id].slot===sl);
   const h=document.createElement('div');h.innerHTML=`<p class="mt" style="margin:6px 0 4px;color:#f2d28a">${SLOTN[sl]}</p>`;const row=document.createElement('div');row.className='row';
   const mk=(id,label)=>{const b=document.createElement('button');b.className='chip';b.setAttribute('aria-pressed',st.wear[sl]===id);if(id){b.prepend(iconCanvas(id,22));b.append(' '+label)}else b.textContent=label;
    b.onclick=()=>{st.wear[sl]=id;D.saveAcc(st);draw();renderPrev()};return b};
   row.append(mk('','없음'));own.forEach(id=>row.append(mk(id,D.ACC[id].n)));if(!own.length){const p=document.createElement('span');p.className='mt';p.textContent='  아직 없어요';row.append(p)}
   h.append(row);box.append(h)})};
 draw();$('dClaw').onclick=()=>{close(el);D.openClaw()};$('dBooth').onclick=()=>{close(el);D.openBooth()};
 const renderPrev=()=>{const cv=$('dPrev');if(!cv)return;const img=lambShot({pose:'hello',size:640,ang:-.45});const x=cv.getContext('2d');x.clearRect(0,0,640,640);const g=x.createRadialGradient(320,300,40,320,320,360);g.addColorStop(0,'#33476e');g.addColorStop(1,'#1a2338');x.fillStyle=g;x.fillRect(0,0,640,640);
  x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(320,560,150,26,0,0,7);x.fill();x.drawImage(img,0,0,640,640)};
 renderPrev()};

/* ---------- 양 사진 (소품 반영) ---------- */
let R3=null;
function lambShot(o){const size=o.size||600,T=D.T;
 if(!R3){const cv=document.createElement('canvas');const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.outputEncoding=T.sRGBEncoding;
  const sc=new T.Scene();sc.add(new T.HemisphereLight('#ffffff','#9aa4b8',.95));const dl=new T.DirectionalLight('#fff4e0',.75);dl.position.set(2,4,5);sc.add(dl);
  const cam=new T.PerspectiveCamera(32,1,.1,50);R3={r,sc,cam,L:null,wool:null}}
 const me=D.me();if(!R3.L||R3.wool!==me.wool){if(R3.L)R3.sc.remove(R3.L.g);R3.L=D.makeLamb(R3.sc,me.wool,true);R3.wool=me.wool;R3.L.lab.visible=false;R3.L.accSig=null}
 const L=R3.L,w=D.accWear();if(L.accSig!==D.accSig(w))D.applyAcc(L,w);
 const p=o.pose||'hello',act=p==='pray'?'pray':p==='sit'?'sit':'idle';
 L.x=0;L.z=0;L.y=p==='jump'?.45:0;L.r=o.ang==null?-.35:o.ang;
 D.poseLamb(L,{act,nick:'',seated:p==='sit'},1.3);L.lab.visible=false;L.bub.visible=false;L.glow.material.opacity=p==='pray'?.5:0;
 L.head.rotation.set(p==='pray'?.35:0,0,p==='hello'?.22:p==='heart'?-.18:p==='wink'?.12:0);
 L.eyes.forEach((e,i)=>e.scale.y=(p==='wink'&&i===1)?.008:.04);
 L.legs.forEach((lg,i)=>{lg.rotation.x=p==='jump'?(i<2?-.5:.5):0});
 R3.r.setSize(size,size,false);const cam=R3.cam;cam.position.set(0,1.55,6.2);cam.lookAt(0,1.2,0);
 R3.r.setClearColor(0x000000,0);R3.r.render(R3.sc,cam);return R3.r.domElement}

/* ---------- 소품 뽑기 ---------- */
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function clawDay(){let c=D.LS.get('claw',{d:'',n:0,miss:0});if(c.d!==todayKey())c={d:todayKey(),n:0,miss:0};return c}
D.openClaw=()=>{const el=overlay('clawOv');el.innerHTML=`<button class="x" aria-label="닫기">×</button>
 <div class="stage"><canvas id="cCv" width="720" height="720" style="width:min(86vmin,560px);height:min(86vmin,560px)"></canvas></div>
 <div class="side2"><h3>양 소품 뽑기</h3><p class="mt" id="cLeft"></p>
 <p class="mt">집게를 좌우·앞뒤로 옮기고 [내리기]를 눌러요. 하루 3번 무료이고 자정에 다시 채워져요. 앞의 두 번을 놓치면 세 번째는 꼭 성공해요.</p>
 <div class="pad"><span></span><button id="cUp" aria-label="뒤로">▲</button><span></span><button id="cL" aria-label="왼쪽">◀</button><button id="cDn" aria-label="앞으로">▼</button><button id="cR" aria-label="오른쪽">▶</button></div>
 <button class="big" id="cDrop">내리기</button><button class="big sub" id="cDress">내 양 꾸미기</button>
 <p class="mt">유료 뽑기·횟수 구매·경품은 없어요. 이미 가진 소품은 다시 나오지 않아요.</p></div>`;
 el.hidden=false;let alive=true;el.querySelector('.x').onclick=()=>{alive=false;close(el)};$('cDress').onclick=()=>{alive=false;close(el);D.openDress()};
 const cv=$('cCv'),x=cv.getContext('2d'),W=720,H=720;
 const st=D.accState();let pool=IDS.filter(id=>!st.own.includes(id));
 // 바닥에 소품 배치 (u: 0~1 좌우, v: 0~1 앞뒤)
 let rs=7;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
 let toys=pool.map(id=>({id,u:.12+rnd()*.76,v:.15+rnd()*.7}));
 if(!pool.length)toys=[];
 const claw={u:.5,v:.5,y:0,open:1,hold:null,phase:'idle',t:0};
 const fl=(u,v)=>{const y=430+v*190,sc=.72+v*.4,xx=W/2+(u-.5)*520*sc;return{x:xx,y,s:sc}};
 const left=()=>{const c=clawDay();$('cLeft').innerHTML=`오늘 남은 횟수 <b style="color:#f2d28a">${Math.max(0,3-c.n)}</b> / 3 · 모은 소품 ${D.accState().own.length} / ${IDS.length}`;return c};left();
 const draw=()=>{x.clearRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff8fc0');g.addColorStop(1,'#c84f8a');x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(40,20,640,680,40):x.rect(40,20,640,680);x.fill();
  x.fillStyle='#1d1f23';x.fillRect(60,40,600,60);x.textAlign='center';x.textBaseline='middle';x.shadowColor='#4fd8ff';x.shadowBlur=18;x.fillStyle='#bff2ff';x.font=`700 40px ${F}`;x.fillText('도심당 소품 뽑기',W/2,72);x.shadowBlur=0;
  x.fillStyle='#d9f0ff';x.fillRect(80,110,560,530);const gl=x.createLinearGradient(80,110,640,640);gl.addColorStop(0,'rgba(255,255,255,.15)');gl.addColorStop(1,'rgba(160,210,240,.25)');
  x.fillStyle='#e9e2f0';x.beginPath();x.moveTo(80,420);x.lineTo(640,420);x.lineTo(640,640);x.lineTo(80,640);x.fill();
  x.fillStyle='#3a3440';x.fillRect(560,520,70,110);x.fillStyle='#1d1f23';x.fillRect(570,530,50,40);x.fillStyle='#fff';x.font=`400 16px ${F}`;x.fillText('출구',595,600);
  toys.slice().sort((a,b)=>a.v-b.v).forEach(t=>{if(t===claw.hold)return;const p=fl(t.u,t.v);x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(p.x,p.y+20*p.s,30*p.s,8*p.s,0,0,7);x.fill();icon(x,t.id,p.x,p.y,34*p.s)});
  if(!toys.length){x.fillStyle='#5a4f66';x.font=`700 30px ${F}`;x.fillText('모든 소품을 모았어요!',W/2,500);x.font=`400 22px ${F}`;x.fillText('다음 계절 소품을 기다려 주세요',W/2,540)}
  // 집게
  const p=fl(claw.u,claw.v);const top=120,cy=top+40+claw.y*(p.y-top-70);
  x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.ellipse(p.x,p.y+18*p.s,26*p.s,7*p.s,0,0,7);x.fill();
  x.strokeStyle='#8a8f98';x.lineWidth=8;x.beginPath();x.moveTo(80,top+10);x.lineTo(640,top+10);x.stroke();
  x.strokeStyle='#cfd5dc';x.lineWidth=4;x.beginPath();x.moveTo(p.x,top+10);x.lineTo(p.x,cy);x.stroke();
  x.fillStyle='#e0b040';x.fillRect(p.x-18,cy-10,36,18);const op=claw.open*20;
  x.strokeStyle='#cfd5dc';x.lineWidth=6;x.lineCap='round';[-1,1].forEach(sd=>{x.beginPath();x.moveTo(p.x+sd*12,cy+6);x.lineTo(p.x+sd*(18+op),cy+30);x.lineTo(p.x+sd*(8+op*.4),cy+52);x.stroke()});
  if(claw.hold)icon(x,claw.hold.id,p.x,cy+56,30);
  x.fillStyle=gl;x.fillRect(80,110,560,530);x.strokeStyle='#1d1f23';x.lineWidth=6;x.strokeRect(80,110,560,530)};
 let held=null;const move=(du,dv)=>{if(claw.phase!=='idle')return;claw.u=Math.min(.92,Math.max(.08,claw.u+du));claw.v=Math.min(.9,Math.max(.1,claw.v+dv));draw()};
 const hold=(btn,du,dv)=>{const go=()=>{move(du,dv)};btn.onpointerdown=e=>{e.preventDefault();go();clearInterval(held);held=setInterval(go,70)};btn.onpointerup=btn.onpointerleave=btn.onpointercancel=()=>clearInterval(held)};
 hold($('cL'),-.025,0);hold($('cR'),.025,0);hold($('cUp'),0,-.03);hold($('cDn'),0,.03);
 addEventListener('keydown',function k(e){if(!alive){removeEventListener('keydown',k);return}if(e.key==='ArrowLeft')move(-.03,0);if(e.key==='ArrowRight')move(.03,0);if(e.key==='ArrowUp')move(0,-.04);if(e.key==='ArrowDown')move(0,.04);if(e.key===' '||e.key==='Enter')$('cDrop').click()});
 const anim=(to,ms,key)=>new Promise(r=>{const from=claw[key],t0=performance.now();const f=t=>{if(!alive)return r();const k=Math.min(1,(t-t0)/ms);claw[key]=from+(to-from)*k;draw();k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
 $('cDrop').onclick=async()=>{if(claw.phase!=='idle')return;if(!toys.length){D.toast('모든 소품을 모았어요. 다음 계절 소품을 기다려 주세요');return}
  const c=clawDay();if(c.n>=3){D.toast('오늘 뽑기 3번을 모두 썼어요. 자정에 다시 채워져요');return}
  claw.phase='drop';c.n++;
  // 판정: 가장 가까운 소품
  let best=null,bd=9;toys.forEach(t=>{const d=Math.hypot(t.u-claw.u,(t.v-claw.v)*.8);if(d<bd){bd=d;best=t}});
  const sure=c.n===3&&c.miss>=2;let win=sure||(bd<.09&&Math.random()<.7)||(bd<.05);
  if(sure&&best){best.u=claw.u;best.v=claw.v}
  D.LS.set('claw',c);left();
  await anim(1,900,'y');await anim(0,300,'open');if(win&&best)claw.hold=best;await anim(0,900,'y');
  if(win&&best){await anim(.86,700,'u');await anim(.5,400,'v');await anim(1,250,'open');toys=toys.filter(t=>t!==best);claw.hold=null;draw();
   const s2=D.accState();if(!s2.own.includes(best.id))s2.own.push(best.id);D.saveAcc(s2);c.miss=0;D.LS.set('claw',c);left();result(best.id)}
  else{await anim(1,300,'open');c.miss=(c.miss||0)+1;D.LS.set('claw',c);D.toast(c.n<3?'아쉬워요! 다시 해 볼까요?':'오늘은 여기까지예요. 내일 다시 만나요');left()}
  claw.phase='idle';draw()};
 const result=id=>{const a=D.ACC[id];const r=document.createElement('div');r.className='res';r.innerHTML=`<div class="card"><h3>${esc(a.n)}을(를) 뽑았어요!</h3><div id="rIc" style="display:grid;place-items:center"></div>
   <p class="mt">새 소품으로 사진 찍으러 갈까요?</p><div class="row" style="justify-content:center"><button class="big" id="rWear">바로 착용</button><button class="big sub" id="rKeep">보관함</button></div><button class="big sub" id="rPhoto">네컷사진 찍으러 가기</button></div>`;
  el.appendChild(r);$('rIc').append(iconCanvas(id,96));
  $('rWear').onclick=()=>{const s=D.accState();s.wear[a.slot]=id;D.saveAcc(s);D.toast(a.n+'을(를) 착용했어요');r.remove()};
  $('rKeep').onclick=()=>{D.toast('보관함에 넣었어요. [꾸미기]에서 언제든 입을 수 있어요');r.remove()};
  $('rPhoto').onclick=()=>{const s=D.accState();if(!Object.values(s.wear).includes(id)){s.wear[a.slot]=id;D.saveAcc(s)}alive=false;close(el);D.openBooth()};
  if(!toys.length)setTimeout(()=>D.toast('모든 소품을 모았어요! 다음 계절 소품을 기다려 주세요'),1200)};
 draw()};

/* ---------- 네컷사진 배경 ---------- */
const BGS=[['fountain','만남의 광장 분수'],['chapel','예배당 앞'],['glass','스테인드글라스'],['train','꼬마 기차'],['night','도심 야경'],['alley','눈 오는 골목'],['tree','성탄 트리'],['sunrise','새해 해돋이']];
function bg(x,W,H,k){let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const sky=(a,b)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)};
 const snow=n=>{x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<n;i++){x.beginPath();x.arc(r()*W,r()*H,1+r()*3*W/600,0,7);x.fill()}};
 const blds=(col,win,base,maxH)=>{for(let i=0;i<14;i++){const w=W*(.06+r()*.08),bx=i*W/12-W*.04,h=H*(.15+r()*maxH);x.fillStyle=col;x.fillRect(bx,base-h,w,h);if(win){x.fillStyle=win;for(let yy=base-h+8;yy<base-8;yy+=H*.035)for(let xx=bx+5;xx<bx+w-6;xx+=W*.022)if(r()<.55)x.fillRect(xx,yy,W*.01,H*.016)}}};
 const ground=(c,y)=>{x.fillStyle=c;x.fillRect(0,y,W,H-y)};
 switch(k){
  case'fountain':sky('#7fb7ea','#dfeefa');blds('#c7d3df',null,H*.62,.3);ground('#d9cdb6',H*.62);x.fillStyle='#e9e2d4';x.beginPath();x.ellipse(W*.5,H*.8,W*.42,H*.12,0,0,7);x.fill();x.fillStyle='#7fb2d8';x.beginPath();x.ellipse(W*.5,H*.78,W*.36,H*.08,0,0,7);x.fill();
   x.fillStyle='#e9e2d4';x.fillRect(W*.47,H*.5,W*.06,H*.26);x.beginPath();x.ellipse(W*.5,H*.5,W*.14,H*.04,0,0,7);x.fill();x.fillStyle='rgba(200,235,255,.8)';for(let i=0;i<10;i++){x.beginPath();x.arc(W*(.42+r()*.16),H*(.4+r()*.1),3*W/600,0,7);x.fill()}snow(40);break;
  case'chapel':sky('#8cc0ee','#e8f2fb');blds('#b8c4d0',null,H*.66,.3);ground('#cfc4ae',H*.66);x.fillStyle='#efede8';x.fillRect(W*.15,H*.22,W*.7,H*.48);x.fillStyle='#3a3f55';x.fillRect(W*.12,H*.19,W*.76,H*.05);
   x.fillStyle='#f6e7c8';x.fillRect(W*.4,H*.3,W*.2,H*.4);x.fillStyle='#b9875a';for(let i=0;i<9;i++)x.fillRect(W*.4+i*W*.025,H*.3,W*.006,H*.2);x.fillStyle='#ffd98a';x.fillRect(W*.495,H*.42,W*.01,H*.12);x.fillRect(W*.47,H*.455,W*.06,H*.014);
   x.fillStyle='#2a2e35';x.fillRect(W*.4,H*.5,W*.2,H*.04);x.fillStyle='#fff';x.font=`700 ${W*.026}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText('도심당 예배당',W*.5,H*.52);snow(40);break;
  case'glass':{x.fillStyle='#1d1530';x.fillRect(0,0,W,H);const cx=W/2,cy=H*.42,R=Math.min(W,H)*.36;const cols=['#c0453b','#2f6f9e','#e8c547','#3f8f6a','#8a5ab0','#e07a3a'];
   for(let i=0;i<12;i++){x.fillStyle=cols[i%6];x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*Math.PI/6,(i+1)*Math.PI/6);x.fill()}x.fillStyle=cols[2];x.beginPath();x.arc(cx,cy,R*.35,0,7);x.fill();
   x.strokeStyle='#120c1c';x.lineWidth=W*.008;for(let i=0;i<12;i++){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+R*Math.cos(i*Math.PI/6),cy+R*Math.sin(i*Math.PI/6));x.stroke()}x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.beginPath();x.arc(cx,cy,R*.35,0,7);x.stroke();
   const lg=x.createRadialGradient(cx,cy,R*.2,cx,cy,R*1.6);lg.addColorStop(0,'rgba(255,240,200,.35)');lg.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=lg;x.fillRect(0,0,W,H);ground('#3a2a22',H*.8);break}
  case'train':sky('#9ccbf0','#eef6fc');blds('#c9d3de',null,H*.6,.25);ground('#d6ccb8',H*.6);x.fillStyle='#6b4a32';for(let i=0;i<14;i++)x.fillRect(i*W/13,H*.78,W*.03,H*.06);x.fillStyle='#9aa1aa';x.fillRect(0,H*.79,W,H*.012);x.fillRect(0,H*.825,W,H*.012);
   [[.12,'#c8423b'],[.42,'#3f6fb5'],[.68,'#e0b040']].forEach(([px,c],i)=>{x.fillStyle=c;x.fillRect(W*px,H*.56,W*.24,H*.2);x.fillStyle='#2a2e35';[.05,.19].forEach(o=>{x.beginPath();x.arc(W*(px+o),H*.77,H*.035,0,7);x.fill()});if(!i){x.fillRect(W*(px+.15),H*.44,W*.05,H*.12);x.fillStyle='#fff3c4';x.beginPath();x.arc(W*(px+.02),H*.63,H*.02,0,7);x.fill()}});snow(40);break;
  case'night':sky('#0d1630','#2a3560');x.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<50;i++){x.fillRect(r()*W,r()*H*.4,2,2)}blds('#1a2242','#ffd98a',H*.85,.55);ground('#141a30',H*.85);x.fillStyle='#fff6d8';x.beginPath();x.arc(W*.8,H*.18,H*.06,0,7);x.fill();break;
  case'alley':sky('#2a2340','#5a4a6e');blds('#3a3440','#ffcf8a',H*.75,.5);ground('#d8d4de',H*.75);[[.2,'#ff6fae','네컷'],[.72,'#4fd8ff','뽑기']].forEach(([px,c,t])=>{x.shadowColor=c;x.shadowBlur=W*.03;x.strokeStyle=c;x.lineWidth=W*.006;x.strokeRect(W*(px-.09),H*.3,W*.18,H*.1);x.fillStyle='#fff';x.font=`700 ${W*.04}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,W*px,H*.35);x.shadowBlur=0});
   x.fillStyle='#1f1f24';[.08,.92].forEach(px=>{x.fillRect(W*px,H*.3,W*.012,H*.45);const lg=x.createRadialGradient(W*px,H*.3,2,W*px,H*.3,W*.12);lg.addColorStop(0,'rgba(255,217,138,.8)');lg.addColorStop(1,'rgba(255,217,138,0)');x.fillStyle=lg;x.fillRect(W*(px-.12),H*.18,W*.24,H*.24);x.fillStyle='#1f1f24'});snow(110);break;
  case'tree':{sky('#1b2a4a','#3b4d7a');ground('#e8eef6',H*.8);const cx=W/2;x.fillStyle='#2f6142';for(let i=0;i<4;i++){const y=H*(.18+i*.15),w=W*(.12+i*.08);x.beginPath();x.moveTo(cx,y);x.lineTo(cx-w,y+H*.2);x.lineTo(cx+w,y+H*.2);x.fill()}x.fillStyle='#6b4a32';x.fillRect(cx-W*.03,H*.78,W*.06,H*.06);
   x.fillStyle='#ffd27a';x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?H*.025:H*.06;x.lineTo(cx+Math.cos(a)*rr,H*.15+Math.sin(a)*rr)}x.fill();['#e0453a','#ffd27a','#7fd0ff','#ffffff'].forEach((c,j)=>{x.fillStyle=c;for(let i=0;i<7;i++){x.beginPath();x.arc(cx+(r()-.5)*W*.5*(.3+r()),H*(.28+r()*.45),H*.014,0,7);x.fill()}});snow(70);break}
  case'sunrise':{sky('#f8b27a','#ffe9c4');const g=x.createRadialGradient(W/2,H*.68,10,W/2,H*.68,H*.5);g.addColorStop(0,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,200,140,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#e8543a';x.beginPath();x.arc(W/2,H*.7,H*.16,Math.PI,0);x.fill();
   x.fillStyle='#6a5a7a';x.beginPath();x.moveTo(0,H*.7);x.lineTo(W*.2,H*.5);x.lineTo(W*.38,H*.7);x.lineTo(W*.6,H*.55);x.lineTo(W*.8,H*.7);x.lineTo(W,H*.58);x.lineTo(W,H);x.lineTo(0,H);x.fill();x.fillStyle='#3e3550';x.fillRect(0,H*.82,W,H*.18);
   x.fillStyle='#7a2a20';x.font=`700 ${W*.06}px ${FB}`;x.textAlign='center';x.textBaseline='middle';x.fillText('Happy New Year',W/2,H*.2);break}
 }}
const POSES=[['hello','인사'],['pray','기도'],['heart','하트'],['jump','점프'],['sit','앉기'],['wink','윙크']];
const FRAMES=[['cream','크림'],['navy','네이비'],['xmas','성탄'],['ny','새해']];
function poseDeco(x,W,H,p){x.save();x.textAlign='center';x.textBaseline='middle';
 const heart=(cx,cy,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(cx,cy+s*.3);x.bezierCurveTo(cx-s,cy-s*.5,cx-s*.4,cy-s*1.1,cx,cy-s*.45);x.bezierCurveTo(cx+s*.4,cy-s*1.1,cx+s,cy-s*.5,cx,cy+s*.3);x.fill()};
 if(p==='hello'){x.fillStyle='#fff';x.strokeStyle='#2a2e35';x.lineWidth=W*.006;const bx=W*.72,by=H*.22;x.beginPath();x.ellipse(bx,by,W*.11,H*.07,0,0,7);x.fill();x.stroke();x.fillStyle='#2a2e35';x.font=`700 ${W*.045}px ${F}`;x.fillText('안녕!',bx,by)}
 if(p==='heart'){heart(W*.72,H*.24,W*.06,'#ff5d8f');heart(W*.82,H*.36,W*.035,'#ff8fb0');heart(W*.26,H*.3,W*.04,'#ff7aa5')}
 if(p==='jump'){x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=W*.008;x.lineCap='round';[[.4,.9],[.5,.92],[.6,.9]].forEach(([px,py])=>{x.beginPath();x.moveTo(W*px,H*py);x.lineTo(W*px,H*(py+.05));x.stroke()})}
 if(p==='wink'){x.fillStyle='#ffe08a';[[.7,.25,.03],[.78,.35,.02],[.28,.3,.022]].forEach(([px,py,r])=>{x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*W*.4:r*W;x.lineTo(W*px+Math.cos(a)*rr,H*py+Math.sin(a)*rr)}x.fill()})}
 if(p==='pray'){const g=x.createRadialGradient(W/2,H*.5,10,W/2,H*.5,W*.4);g.addColorStop(0,'rgba(255,230,160,.35)');g.addColorStop(1,'rgba(255,230,160,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
 x.restore()}
function shootCut(c,bgKey,pose){const W=c.width,H=c.height,x=c.getContext('2d');bg(x,W,H,bgKey);if(pose==='pray')poseDeco(x,W,H,pose);
 const s=H*1.08,im=lambShot({pose,size:Math.round(s),ang:-.35});x.drawImage(im,(W-s)/2,H-s*.97,s,s);if(pose!=='pray')poseDeco(x,W,H,pose)}

/* ---------- 네컷사진 ---------- */
D.openBooth=()=>{const el=overlay('boothOv');const CW=720,CH=540;
 const S={same:true,bgs:['fountain','fountain','fountain','fountain'],poses:['hello','heart','jump','wink'],cut:0,frame:'cream',layout:'strip',shots:[null,null,null,null],step:1};
 el.innerHTML=`<button class="x" aria-label="닫기">×</button><div class="stage"><canvas id="bCv" width="${CW}" height="${CH}" style="width:min(100%,720px);aspect-ratio:4/3;height:auto"></canvas><div class="cnt" id="bCnt"></div><div class="flash" id="bFl"></div></div>
 <div class="side2" id="bSide"></div>`;
 el.hidden=false;let alive=true;el.querySelector('.x').onclick=()=>{alive=false;close(el)};
 const cv=$('bCv'),side=$('bSide');
 const preview=()=>{const k=S.cut;if(S.shots[k]){cv.getContext('2d').drawImage(S.shots[k],0,0)}else shootCut(cv,S.bgs[k],S.poses[k])};
 const bgThumbs=sel=>{const w=document.createElement('div');w.className='thumbs';BGS.forEach(([k,n])=>{const b=document.createElement('button');b.setAttribute('aria-pressed',sel===k);const c=document.createElement('canvas');c.width=160;c.height=100;bg(c.getContext('2d'),160,100,k);b.append(c,document.createTextNode(n));b.onclick=()=>{if(S.same)S.bgs=[k,k,k,k];else S.bgs[S.cut]=k;S.shots[S.same?0:S.cut]=null;if(S.same)S.shots=[null,null,null,null];render()};w.append(b)});return w};
 const cutTabs=()=>{const r=document.createElement('div');r.className='row';for(let i=0;i<4;i++){const b=document.createElement('button');b.className='chip';b.textContent=(i+1)+'컷';b.setAttribute('aria-pressed',S.cut===i);b.onclick=()=>{S.cut=i;render()};r.append(b)}return r};
 const render=()=>{if(!alive)return;side.innerHTML='';const h=document.createElement('h3');h.textContent='도심당 네컷사진';side.append(h);
  const steps=document.createElement('p');steps.className='mt';steps.textContent=['','1. 배경 고르기','2. 포즈 고르기','3. 촬영','4. 프레임 고르고 저장'][S.step];side.append(steps);
  if(S.step===1){const m=document.createElement('div');m.className='row';[['같은 배경',true],['컷마다 다르게',false]].forEach(([t,v])=>{const b=document.createElement('button');b.className='chip';b.textContent=t;b.setAttribute('aria-pressed',S.same===v);b.onclick=()=>{S.same=v;if(v)S.bgs=[S.bgs[S.cut],S.bgs[S.cut],S.bgs[S.cut],S.bgs[S.cut]];render()};m.append(b)});side.append(m);
   if(!S.same)side.append(cutTabs());side.append(bgThumbs(S.bgs[S.cut]));const nx=document.createElement('button');nx.className='big';nx.textContent='다음 · 포즈 고르기';nx.onclick=()=>{S.step=2;S.cut=0;render()};side.append(nx)}
  if(S.step===2){side.append(cutTabs());const r=document.createElement('div');r.className='row';POSES.forEach(([k,n])=>{const b=document.createElement('button');b.className='chip';b.textContent=n;b.setAttribute('aria-pressed',S.poses[S.cut]===k);b.onclick=()=>{S.poses[S.cut]=k;render()};r.append(b)});side.append(r);
   const p=document.createElement('p');p.className='mt';p.textContent='컷마다 포즈를 고를 수 있어요. 뽑기로 얻어 착용한 소품도 사진에 나와요.';side.append(p);
   const bk=document.createElement('button');bk.className='big sub';bk.textContent='이전';bk.onclick=()=>{S.step=1;render()};const nx=document.createElement('button');nx.className='big';nx.textContent='촬영 시작 (3초 카운트)';nx.onclick=()=>{S.step=3;shootAll()};side.append(nx,bk)}
  if(S.step===3){const p=document.createElement('p');p.className='mt';p.textContent='찍은 컷을 눌러 확인하고, 마음에 안 들면 다시 찍어요.';side.append(p);const g=document.createElement('div');g.className='thumbs';
   S.shots.forEach((sh,i)=>{const b=document.createElement('button');b.setAttribute('aria-pressed',S.cut===i);if(sh){const c=document.createElement('canvas');c.width=160;c.height=120;c.getContext('2d').drawImage(sh,0,0,160,120);b.append(c)}b.append(document.createTextNode((i+1)+'컷'));b.onclick=()=>{S.cut=i;render()};g.append(b)});side.append(g);
   const re=document.createElement('button');re.className='big sub';re.textContent=(S.cut+1)+'컷 다시 찍기';re.onclick=()=>shootOne(S.cut,true);side.append(re);
   if(S.shots.every(Boolean)){const nx=document.createElement('button');nx.className='big';nx.textContent='다음 · 프레임 고르기';nx.onclick=()=>{S.step=4;render()};side.append(nx)}}
  if(S.step===4){const f=document.createElement('div');f.className='row';FRAMES.forEach(([k,n])=>{const b=document.createElement('button');b.className='chip';b.textContent=n;b.setAttribute('aria-pressed',S.frame===k);b.onclick=()=>{S.frame=k;render()};f.append(b)});
   const l=document.createElement('div');l.className='row';[['strip','세로 네 칸 (스토리)'],['grid','2×2 (게시물)']].forEach(([k,n])=>{const b=document.createElement('button');b.className='chip';b.textContent=n;b.setAttribute('aria-pressed',S.layout===k);b.onclick=()=>{S.layout=k;render()};l.append(b)});
   side.append(f,l);const sv=document.createElement('button');sv.className='big';sv.textContent='저장하기';sv.onclick=save;const bk=document.createElement('button');bk.className='big sub';bk.textContent='다시 찍으러 가기';bk.onclick=()=>{S.step=3;render()};side.append(sv,bk);
   const fin=compose();const x=cv.getContext('2d');x.fillStyle='#141b2c';x.fillRect(0,0,CW,CH);const s=Math.min(CW/fin.width,CH/fin.height);x.drawImage(fin,(CW-fin.width*s)/2,(CH-fin.height*s)/2,fin.width*s,fin.height*s);return}
  preview()};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const shootOne=async(i,single)=>{if(!alive)return;S.cut=i;S.shots[i]=null;render();const cnt=$('bCnt');for(const n of [3,2,1]){if(!alive)return;cnt.textContent=n;await sleep(800)}cnt.textContent='';
  const c=document.createElement('canvas');c.width=CW;c.height=CH;shootCut(c,S.bgs[i],S.poses[i]);S.shots[i]=c;const fl=$('bFl');fl.style.transition='none';fl.style.opacity=.9;requestAnimationFrame(()=>{fl.style.transition='opacity .4s';fl.style.opacity=0});render();await sleep(500)};
 const shootAll=async()=>{S.shots=[null,null,null,null];for(let i=0;i<4;i++){await shootOne(i);if(!alive)return}S.cut=0;render()};
 const compose=()=>{const fr={cream:{bg:'#f6efe2',fg:'#5a3a22',ac:'#c9a14a'},navy:{bg:'#1f2a44',fg:'#f2d28a',ac:'#f2c46d'},xmas:{bg:'#b3283a',fg:'#ffffff',ac:'#2f6142'},ny:{bg:'#fffaf0',fg:'#b3283a',ac:'#e0a83a'}}[S.frame];
  const cw=640,ch=480,m=32,gap=20,foot=120;const grid=S.layout==='grid';const W=grid?m*2+cw*2+gap:m*2+cw,H=grid?m+ch*2+gap+foot:m+ch*4+gap*3+foot;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=fr.bg;x.fillRect(0,0,W,H);
  if(S.frame==='xmas'){x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<60;i++){x.beginPath();x.arc(Math.random()*W,Math.random()*H,2+Math.random()*3,0,7);x.fill()}}
  if(S.frame==='ny'){x.fillStyle='rgba(232,84,58,.18)';x.beginPath();x.arc(W-90,90,70,0,7);x.fill()}
  S.shots.forEach((sh,i)=>{const cx=grid?m+(i%2)*(cw+gap):m,cy=grid?m+Math.floor(i/2)*(ch+gap):m+i*(ch+gap);x.fillStyle=fr.ac;x.fillRect(cx-4,cy-4,cw+8,ch+8);if(sh)x.drawImage(sh,cx,cy,cw,ch)});
  const d=new Date(),ds=d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0');
  x.fillStyle=fr.fg;x.textAlign='center';x.textBaseline='middle';x.font=`700 40px ${FB}`;x.fillText('도심당',W/2,H-foot/2-14);x.font=`400 24px ${F}`;x.fillText(ds+'  ·  citydang.github.io',W/2,H-foot/2+26);return c};
 const save=()=>{const fin=compose();const url=fin.toDataURL('image/png');const inApp=/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytimeApp/i.test(navigator.userAgent);
  if(!inApp){try{const a=document.createElement('a');a.href=url;a.download='citydang-4cut-'+Date.now()+'.png';document.body.appendChild(a);a.click();a.remove()}catch(e){}}
  const r=document.createElement('div');r.className='res';r.innerHTML=`<div class="card"><h3>사진이 완성됐어요</h3><img id="fImg" alt="도심당 네컷사진"><p class="mt">${inApp?'인스타·카카오톡 안에서는 저장이 막힐 수 있어요. ':'저장이 안 됐다면 '}사진을 <b>길게 눌러 저장</b>하세요.</p>
   <p class="mt" style="color:#f2d28a">2호실에는 새로운 이웃을 기다리는 자리가 있어요. 골목 구경도 해 보세요!</p><div class="row" style="justify-content:center"><button class="big" id="fShare">공유하기</button><button class="big sub" id="fOk">닫기</button></div></div>`;
  el.appendChild(r);$('fImg').src=url;$('fOk').onclick=()=>r.remove();
  const sh=$('fShare');if(!(navigator.share&&navigator.canShare))sh.hidden=true;else sh.onclick=async()=>{try{const b=await (await fetch(url)).blob();const f=new File([b],'citydang-4cut.png',{type:'image/png'});if(navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'도심당 네컷사진',text:'도심당에서 찍었어요 · citydang.github.io'});else await navigator.share({title:'도심당',url:'https://citydang.github.io'})}catch(e){}}};
 render()};
})();
