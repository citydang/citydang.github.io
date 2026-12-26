/* 도심당 · 텃밭매니저 — 심기 · 수확 · 동물 선물 받기 · 남는 시간 낚시 · 이삭 교환을 대신해 주는 평생 이용권(3,000원)
   · 자리를 비운 동안의 일은 다시 들어왔을 때 지난 시간만큼 한 번에 계산해요
   · 이용권은 주문번호로 확인해요. 가격과 결제 승인은 서버(manager_order, mural-confirm)에서만 정해요
   · 판매는 content.js의 payments.manager 가 'on' 일 때만 열려요. 그 전에는 관리자에게만 보여요 */
(()=>{
const M=window.DSD_MGR={},$=i=>document.getElementById(i),H=36e5,PRICE=3000;
const CC=window.CENTER_CONTENT||{},cfg=window.CHAPEL_CONFIG||{},PAY=Object.assign({mode:'ready',tossClientKey:'',manager:'ready'},CC.payments||{}),BIZ=Object.assign({name:'',ceo:'',bizNo:''},CC.business||{});
const get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('chapel.'+k));return v&&typeof v==='object'?v:d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem('chapel.'+k,JSON.stringify(v))}catch(e){}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),num=n=>Number(n||0).toLocaleString('ko-KR'),toast=s=>window.DSD&&DSD.toast(s),G=()=>window.DSD_GARDEN;
const RE=/^DSM-\d{6}-[0-9A-F]{12}$/;
/* mgr: o 주문번호 · off 쉬는 중 · ord 구역별 작물 · job 맡긴 일 (계정에도 저장)   mgrw: at 마지막으로 일한 때 · fd 물고기 수 · rep 한 일 (이 기기에만) */
const DEF={veg:'carrot',flower:'lavender',house:'paprika'},JOBS={fish:['낚시','남는 시간에 낚시해요. 내 낚시 횟수는 줄지 않아요',1],sell:['이삭 교환','수확한 것과 물고기를 이삭으로 바꿔요',1],up:['건물 꾸미기','이삭이 모이면 싼 건물부터 올려요',0]};
const st=()=>{const s=get('mgr',{}),Z=G().ZONES,ord={},job={};Object.keys(DEF).forEach(z=>ord[z]=Z[z].c.includes((s.ord||{})[z])?s.ord[z]:DEF[z]);Object.keys(JOBS).forEach(k=>job[k]=(s.job||{})[k]==null?JOBS[k][2]:s.job[k]?1:0);return{o:RE.test(s.o||'')?s.o:'',off:s.off?1:0,set:s.set?1:0,ord,job}};
const save=s=>put('mgr',s),freshRep=t=>({t,h:{},f:0,nw:0,g:0,u:[]});
const owned=M.owned=()=>!!(window.DSD_ALL||st().o);
const working=()=>owned()&&!st().off;
const sale=()=>PAY.manager==='on'&&!!PAY.tossClientKey&&!!window.DSD_DB&&(PAY.mode==='live'||PAY.mode==='test');
/* 메뉴 버튼: 판매를 시작했거나, 이용권이 있거나, 관리자일 때만 보여요 */
M.btn=()=>document.body.classList.toggle('mgrok',PAY.manager==='on'||owned());

/* ---------- 일하기 ----------
   한 칸씩, 마지막으로 일한 때부터 지금까지를 이어서 계산해요.
   새싹채소는 아주 빨리 자라서, 매니저는 한 칸을 한 시간에 한 번만 거둬요 */
const FISH_MS=6e5;
function work(now,seen){
 const s=st(),g=G(),T=g._t,F=window.DSD_FARM,w=get('mgrw',{}),rep=Object.assign(freshRep(now),w.rep||{});rep.h=rep.h||{};rep.u=Array.isArray(rep.u)?rep.u:[];
 let last=+w.at||now;if(last>now)last=now;last=Math.max(last,now-90*24*H);
 const d=T.load(),hit=[],cyc=c=>c==='sprout'?Math.max(H,T.durT(c)):T.durT(c);let ch=false,big=0;
 const pick=(c,n)=>{const k=n*(g.CROPS[c].k==='pet'?F.gift():1);d.h[c]=(d.h[c]|0)+k;rep.h[c]=(rep.h[c]|0)+k;big+=k};
 d.p.forEach((q,i)=>{const fx=g.fixOf(i),want=fx||s.ord[g.zoneOf(i)];
  if(!q){q=d.p[i]={c:want,g:0,w:last};ch=true;hit.push(i)}
  const dur=T.durT(q.c),fin=Math.max(last,(q.w||0)+Math.max(0,dur-q.g),q.c==='sprout'?(q.w||0)+H:0);
  if(fin<=now){pick(q.c,1);const cy=cyc(want),n=Math.floor((now-fin)/cy);if(n)pick(want,n);d.p[i]={c:want,g:0,w:fin+n*cy};ch=true;hit.push(i)}});
 if(ch){T.store(d);T.grant(d)}
 /* 낚시: 밭일이 없는 동안 10분에 한 마리씩. 내가 하루에 담는 수와는 따로 세요 */
 let fa=+w.fa||last;const FI=window.DSD_FISH;if(fa>now)fa=now;
 if(s.job.fish){fa=Math.max(fa,last-FISH_MS);const n=Math.floor((now-fa)/FISH_MS);if(n>0){fa+=n*FISH_MS;rep.f+=n;rep.nw+=FI.addMany(n);big+=n}}else fa=now;
 if(s.job.sell&&big)rep.g+=F.trade('all');
 if(s.job.up){const u=F.upAuto();if(u.length){rep.u=rep.u.concat(u).slice(-20);ch=true}}
 put('mgrw',{at:now,fa,rep});
 if(g.Y&&(ch||big))g.Y.sync();
 if(seen&&hit.length&&window.DSD&&DSD.me().sc==='y'){const v=hit.filter(i=>g.Y.plots[i]);v.slice(0,6).forEach(i=>{const o=g.Y.plots[i];if(g.fx)g.fx(o.x,1.3,o.z,6)});if(v.length)goal=g.Y.plots[v[Math.floor(Math.random()*v.length)]]}
 return rep}
M._t={work,st,save,at:()=>({pos,path:path.length,rest,on:!!mm&&mm.visible,p:mm&&mm.position.toArray()})};
let armed=false;
function tick(){if(!G()||!G().Y)return;M.btn();if(!working()){armed=false;return}if(document.hidden)return;
 if(!armed){armed=true;const w=get('mgrw',{});if(!w.at)put('mgrw',{at:Date.now(),rep:freshRep(Date.now())});adopt()}
 try{work(Date.now(),true)}catch(e){}if(!$('gdPop').hidden&&$('mgRep')&&working()&&/<em>/.test(repHTML()))$('mgRep').innerHTML=repHTML()}
setInterval(tick,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
/* 처음 맡길 때: 지금 가장 많이 심은 작물을 그대로 이어서 심어요 */
function adopt(){const s=st();if(s.set)return;const d=G()._t.load();Object.keys(DEF).forEach(z=>{const n={};d.p.forEach((q,i)=>{if(q&&G().zoneOf(i)===z)n[q.c]=(n[q.c]|0)+1});const k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];if(k)s.ord[z]=k});s.set=1;save(s)}
const total=r=>Object.values(r.h||{}).reduce((a,b)=>a+b,0);
M.hello=()=>{if(!working())return'';tick();const r=(get('mgrw',{}).rep)||{},n=total(r);return n||r.f?`매니저가 ${[n?`${num(n)}개 수확하고`:'',r.f?`물고기 ${num(r.f)}마리를 낚았어요`:''].filter(Boolean).join(' ').replace(/하고$/,'했어요')}`:''};

/* ---------- 매니저 양: 텃밭을 돌아다니며 일해요 ---------- */
let X=null,mm=null,arm=null,rod=null,bobm=null,stroll=0,pos={x:-3,z:12,r:0},path=[],goal=null,rest=2,bub=null;
function body(p){p.add('s','#fbf7ef',0,.95,0,.62,.6,.74).add('s','#5b8fd0',0,.8,.02,.65,.5,.76).add('b','#5b8fd0',0,1.12,.62,.5,.42,.14).add('l','#f2c46d',-.17,1.26,.71,.05).add('l','#f2c46d',.17,1.26,.71,.05);
 for(let i=0;i<9;i++){const a=i*.7;p.add('s','#fffdf7',Math.cos(a)*.34,1.42,Math.sin(a)*.34-.02,.2,.18,.2)}
 p.add('s','#f0d9bd',0,1.72,.34,.34,.35,.32).add('s','#fffdf7',0,1.98,.12,.34,.2,.32).add('s','#f0d9bd',-.4,1.75,.2,.17,.08,.1,0,0,.45).add('s','#f0d9bd',.4,1.75,.2,.17,.08,.1,0,0,-.45)
  .add('l','#22252c',-.13,1.78,.63,.045).add('l','#22252c',.13,1.78,.63,.045).add('l','#ff9fa8',-.22,1.66,.58,.05,.03,.03).add('l','#ff9fa8',.22,1.66,.58,.05,.03,.03).add('l','#c98a80',0,1.67,.66,.05,.035,.03)
  .add('c','#e6c06a',0,2.1,.16,.72,.06,.72).add('c','#e6c06a',0,2.26,.16,.36,.32,.36).add('c','#c8333a',0,2.16,.16,.375,.09,.375);
 [[-.24,.3],[.24,.3],[-.24,-.3],[.24,-.3]].forEach(([x,z])=>p.add('c','#4a3a30',x,.24,z,.1,.48,.1).add('c','#3f7f5a',x,.12,z,.13,.24,.13));return p}
M.build=c=>{X=c};
function make(){const {T,put:pt,pack,canvasTex}=X,g=new T.Group();const m=pt(body(pack()),0,0,0,g);m.userData.hit='mgr';X.Y.hits.push(m);
 const cp=pack().add('c','#b98a4a',0,-.08,0,.27,.28,.27).add('c','#8a6232',0,.07,0,.29,.05,.29).add('l','#ff8a34',-.09,.12,.04,.11,.09,.11).add('l','#8fd05f',.1,.13,-.03,.12,.09,.12).add('l','#e5402f',.02,.13,.13,.08);for(let i=0;i<9;i++){const a=i/8*Math.PI;cp.add('l','#8a6232',Math.cos(a)*.27,.08+Math.sin(a)*.3,0,.035)}arm=pt(cp,.72,1.05,.35,g);
 /* 낚싯대 · 줄 · 찌 */
 rod=new T.Group();const rp=pack().add('c','#8a5a34',0,1.05,1.05,.035,3,.035,.785).add('c','#3a4a60',0,.12,.12,.055,.4,.055,.785).add('b','#ffffff',0,.95,2.1,.018,2.3,.018);pt(rp,0,0,0,rod);bobm=pt(pack().add('s','#e8323c',0,0,0,.14).add('s','#ffffff',0,-.07,0,.13,.1,.13),0,-.2,2.1,rod);rod.position.set(.62,1.02,.3);rod.visible=false;g.add(rod);
 const lb=new T.Sprite(new T.SpriteMaterial({map:canvasTex(256,80,(x,w,h)=>{x.fillStyle='rgba(20,27,44,.86)';x.beginPath();x.moveTo(40,4);x.arcTo(w-4,4,w-4,h-4,36);x.arcTo(w-4,h-4,4,h-4,36);x.arcTo(4,h-4,4,4,36);x.arcTo(4,4,w-4,4,36);x.fill();x.fillStyle='#f2d28a';x.font='700 44px "Gowun Dodum",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('매니저',w/2,h/2+3)}),transparent:true,depthWrite:false}));lb.scale.set(1.5,.47,1);lb.position.y=2.95;g.add(lb);X.S.add(g);return g}
/* 밭일이 없으면 낚시터에서 낚시하고, 가끔 밭을 한 바퀴 둘러봐요 */
const spots=()=>{const Y=X.Y;if(st().job.fish&&(!cur||!cur.fish||++stroll%6)){return{sx:window.DSD_FISH.STAND[0]-2.4,sz:window.DSD_FISH.STAND[1]+.6,x:-17,z:28,fish:1}}const me=window.DSD?DSD.me():{x:0,z:0},near=Y.plots.filter(o=>Math.hypot(o.sx-me.x,o.sz-me.z)<26),L=near.length?near:Y.plots;return L[Math.floor(Math.random()*L.length)]};
M.anim=(t,dt)=>{if(!X)return;const on=working();if(!on){if(mm)mm.visible=false;return}if(!mm)mm=make();mm.visible=true;
 if(path.length){const q=path[0],dx=q.x-pos.x,dz=q.z-pos.z,l=Math.hypot(dx,dz),v=3*dt;let a=Math.atan2(dx,dz)-pos.r;a=Math.atan2(Math.sin(a),Math.cos(a));pos.r+=a*Math.min(1,dt*9);if(l<=v){pos.x=q.x;pos.z=q.z;path.shift();if(!path.length){rest=cur&&cur.fish?14:2.4;if(cur&&!cur.fish&&G().fx)G().fx(cur.x,1.2,cur.z,5)}}else{pos.x+=dx/l*v;pos.z+=dz/l*v}
  mm.position.set(pos.x,Math.abs(Math.sin(t*9))*.09,pos.z);mm.rotation.set(0,pos.r,Math.sin(t*9)*.04);arm.rotation.set(0,0,Math.sin(t*9)*.15);arm.visible=true;rod.visible=false}
 else{rest-=dt;if(cur){let a=Math.atan2(cur.x-pos.x,cur.z-pos.z)-pos.r;a=Math.atan2(Math.sin(a),Math.cos(a));pos.r+=a*Math.min(1,dt*6)}mm.position.set(pos.x,Math.abs(Math.sin(t*2.4))*.03,pos.z);mm.rotation.set(0,pos.r,0);const fs=!!(cur&&cur.fish);arm.visible=!fs;rod.visible=fs;if(fs){const c=(t*.1)%1,b=c>.86?Math.sin((c-.86)/.14*Math.PI):0;rod.rotation.x=-b*.4;bobm.position.y=-.2+Math.sin(t*2.6)*.035-(c>.8&&c<=.86?.18:0)}else mm.rotation.x=Math.max(0,Math.sin(t*5))*.16;arm.rotation.set(0,0,0);
  if(rest<0||goal){cur=goal||spots();goal=null;rest=2;if(cur){const [x,z]=X.Y.walk(cur.sx,cur.sz);if(Math.hypot(x-pos.x,z-pos.z)<.4){rest=cur.fish?14:2.4;return}path=X.Y.route(pos.x,pos.z,x,z).concat([{x,z}])}}}};
let cur=null,pic='';
const face=()=>pic||(pic=X.Y.shoot((()=>{const m=new X.T.Mesh(body(X.pack()).geom(),X.vm);m.rotation.y=.35;return m})(),[0,2.3,6.2],[0,1.28,0],240,240));

/* ---------- 화면 ---------- */
const css=document.createElement('style');css.textContent=`
body:not(.mgrok) #rail [data-a="gdMgr"]{display:none}
.mgt{display:flex;gap:12px;align-items:center;margin:0 0 10px}.mgt img{width:92px;height:92px;flex:none;border-radius:16px;background:linear-gradient(#cdeaf7,#a9d58a)}.mgt b{display:block;font:700 18px/1.35 "Gowun Batang",serif;color:var(--gold2)}.mgt span{font-size:14.5px;line-height:1.5;color:var(--ink);word-break:keep-all}
.mgl{list-style:none;margin:0 0 10px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:6px;font-size:15px;color:var(--ink);line-height:1.45}.mgl li{word-break:keep-all}.mgl em{font-style:normal;color:var(--gold2)}
.mgo{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:6px;margin:0 0 12px}.mgo button{display:grid;justify-items:center;gap:1px;min-height:84px;padding:4px 2px 6px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:13.5px "Gowun Dodum",sans-serif}.mgo img{width:44px;height:44px}.mgo small{color:var(--mute);font-size:12px}.mgo .on{border:2px solid var(--gold2);background:#fff6e4}.mgo .on small{color:var(--gold2)}
.mgj{display:grid;gap:2px;margin:0 0 12px;padding:6px 12px;border:1px solid var(--line);border-radius:14px;background:var(--card)}.mgj small{display:block;color:var(--mute);font-size:13px}
.mgp{display:flex;justify-content:space-between;align-items:baseline;margin:0 2px 8px;color:var(--ink);font-size:15px}.mgp b{font-size:24px;color:var(--gold2)}
#gdPop .mgb{width:100%;min-height:52px;margin:4px 0 10px;border:0;border-radius:14px;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;font:700 17px "Gowun Dodum",sans-serif}#gdPop .mgb:disabled{background:#fff6e4;color:#765d47}
.mgi{display:flex;gap:8px;margin:0 0 10px}.mgi input{flex:1;min-width:0;min-height:46px;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;background:#fff9ec;color:var(--ink);font:16px "Gowun Dodum",sans-serif;padding:0 10px}.mgi button{min-height:46px;padding:0 14px;border:1px solid var(--gold);border-radius:12px;background:transparent;color:var(--gold2);font:700 15px "Gowun Dodum",sans-serif}
#gdPop .mgn{font-size:13px;line-height:1.55}#gdPop .mgn a{color:var(--gold2)}
`;document.head.appendChild(css);
const ui=()=>G().ui;
function repHTML(){const r=get('mgrw',{}).rep||freshRep(0),C=G().CROPS,h=Object.keys(r.h||{}).filter(k=>r.h[k]&&C[k]).sort((a,b)=>r.h[b]-r.h[a]),L=[];
 if(h.length)L.push(`수확 <em>${h.slice(0,6).map(k=>C[k].n+' '+num(r.h[k])).join(', ')}${h.length>6?' 등':''}</em>`);if(r.f)L.push(`낚시 <em>${num(r.f)}마리</em>${r.nw?` · 새로 만난 물고기 <em>${r.nw}종</em>`:''}`);if(r.g)L.push(`이삭 <em>+${num(r.g)}</em>`);if((r.u||[]).length)L.push(`업그레이드 <em>${esc(r.u.slice(-4).join(', '))}</em>`);
 return L.length?L.map(x=>`<li>${x}</li>`).join(''):'<li>지금 밭을 둘러보고 있어요. 한 일이 생기면 여기에 적어 둘게요</li>'}
M.open=()=>owned()?openWork():openBuy();
function openWork(){const s=st(),g=G(),C=g.CROPS,T=g._t;
 ui().open({k:'mgr'},ui().head('텃밭매니저')+`<div class="mgt"><img alt="" src="${face()}"><div><b>${s.off?'쉬고 있어요':'열심히 일하고 있어요'}</b><span>${s.off?'다시 부르면 바로 일을 시작해요':'들어오지 않는 동안에도 계속 돌봐요'}</span></div></div>`
  +(s.off?'':`<h4 class="gdh">한 일</h4><ul class="mgl" id="mgRep">${repHTML()}</ul>`)
  +Object.keys(DEF).map(z=>`<h4 class="gdh">${g.ZONES[z].n}에 심을 것</h4><div class="mgo">${g.ZONES[z].c.map(c=>`<button type="button" data-z="${z}" data-c="${c}" aria-pressed="${s.ord[z]===c}"${s.ord[z]===c?' class="on"':''}><img alt="" src="${g.Y.icon(c)}">${C[c].n}<small>${c==='sprout'?'1시간마다':T.dur(T.durT(c))}</small></button>`).join('')}</div>`).join('')
  +'<p>지금 자라는 작물은 다 키워 수확한 뒤, 새로 고른 것을 심어요. 과수원과 동물농장은 따로 시키지 않아도 돌봐요.</p>'
  +`<h4 class="gdh">함께 맡길 일</h4><div class="mgj">${Object.keys(JOBS).map(k=>`<label class="gdc"><input type="checkbox" data-j="${k}"${s.job[k]?' checked':''}><span>${JOBS[k][0]}<small>${JOBS[k][1]}</small></span></label>`).join('')}</div>`
  +`<div class="gdr"><button type="button" id="mgOff">${s.off?'다시 일 부탁하기':'잠시 쉬게 하기'}</button>${window.DSD_ALL?'<button type="button" class="sm" id="mgPrev">관리자: 구매 화면 보기</button>':''}</div>`
  +(s.o?`<p class="mgn" style="margin-top:10px">평생 이용권 주문번호 <b>${esc(s.o)}</b><br>휴대폰을 바꾸면 이 번호로 되찾을 수 있어요. 꼭 적어 두세요.</p>`:''));
 const pop=$('gdPop'),re=()=>{const y=pop.scrollTop;openWork();pop.scrollTop=y};
 pop.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const q=st();q.ord[b.dataset.z]=b.dataset.c;q.set=1;save(q);re();toast(`${g.ZONES[b.dataset.z].n}에 ${C[b.dataset.c].n}${eul(C[b.dataset.c].n)} 심을게요`)});
 pop.querySelectorAll('[data-j]').forEach(b=>b.onchange=()=>{const q=st();q.job[b.dataset.j]=b.checked?1:0;save(q)});
 $('mgOff').onclick=()=>{const q=st();if(!q.off)try{work(Date.now())}catch(e){}q.off=q.off?0:1;save(q);if(!q.off){const w=get('mgrw',{});put('mgrw',{at:Date.now(),fa:Date.now(),rep:freshRep(Date.now())})}armed=false;tick();openWork()};
 if($('mgPrev'))$('mgPrev').onclick=openBuy;
 /* 읽은 보고는 다음에 새로 적어요 */
 const w=get('mgrw',{});if(w.rep&&!s.off){w.rep=freshRep(Date.now());put('mgrw',w)}}
/* 받침에 맞춰 을/를 */
const eul=w=>(w.charCodeAt(w.length-1)-0xac00)%28?'을':'를';
function openBuy(){const on=sale(),test=PAY.mode==='test';
 ui().open({k:'mgr'},ui().head('텃밭매니저')+`<div class="mgt"><img alt="" src="${face()}"><div><b>텃밭 일을 모두 맡겨 보세요</b><span>들어오지 않는 동안에도 매니저가 돌봐 줘요</span></div></div>
  <ul class="mgl"><li><em>심기와 수확</em> · 심을 작물만 고르면 알아서 거두고 다시 심어요</li><li><em>낚시</em> · 밭일이 없는 시간에 낚시해요. 내 낚시 횟수는 줄지 않아요</li><li><em>이삭 교환과 업그레이드</em> · 원하면 함께 맡겨요</li></ul>
  <div class="mgp"><span>평생 이용권 · 한 번만 결제</span><b>${num(PRICE)}원</b></div>
  <p class="mgn">'평생'은 도심당 텃밭을 운영하는 동안을 뜻해요. 구매 후 7일 안에는 환불받을 수 있어요. 매니저가 없어도 텃밭은 모두 무료로 이용할 수 있어요.</p>
  <label class="gdc"><input type="checkbox" id="mgAg"><span>상품 내용과 <a href="refund.html" target="_blank" style="color:var(--gold2)">환불정책</a>을 확인했어요</span></label>
  <button type="button" class="mgb" id="mgBuy" disabled>${on?(test?'테스트 결제하기':num(PRICE)+'원 결제하기'):'결제 준비 중이에요'}</button>
  ${on&&test?'<p class="mgn">지금은 테스트 기간이에요. 실제 돈이 나가지 않고, 정식 판매를 시작하면 테스트 이용권은 끝나요.</p>':''}
  <h4 class="gdh">이미 구매하셨나요?</h4><div class="mgi"><input id="mgNo" autocomplete="off" autocapitalize="characters" placeholder="주문번호 DSM-261223-…" aria-label="매니저 주문번호"><button type="button" id="mgFind">되찾기</button></div>
  <p class="mgn">판매자 ${esc(BIZ.name)} (대표 ${esc(BIZ.ceo)}) · 사업자등록번호 ${esc(BIZ.bizNo)}</p>`);
 $('mgAg').onchange=e=>{$('mgBuy').disabled=!(e.target.checked&&on)};$('mgBuy').onclick=buy;$('mgFind').onclick=()=>restore($('mgNo').value);$('mgNo').onkeydown=e=>{if(e.key==='Enter')restore(e.target.value)}}
const ERR={SLOW_DOWN:'짧은 시간에 너무 여러 번 시도했어요. 내일 다시 해 주세요',PG_NOT_READY:'결제 준비 중이에요',AMOUNT_MISMATCH:'결제 금액이 맞지 않아요',PAYMENT_FAILED:'결제가 승인되지 않았어요',ORDER_REFUNDED:'환불된 주문이에요'};
const errMsg=e=>{const s=String((e&&(e.message||e.error))||e||''),k=Object.keys(ERR).find(k=>s.includes(k));return k?ERR[k]:'잠시 후 다시 시도해 주세요'};
const own=o=>{const s=st();s.o=o;s.off=0;save(s);armed=false;M.btn();tick();if(window.DSD_SAVE)DSD_SAVE.got('mgr')};
/* 서버에 이용권 확인: true 있음 · false 없음 · null 확인 못 함 */
async function check(o){try{const {data,error}=await DSD_DB.rpc('manager_find',{p_order:o});if(error)return null;return data==='paid'||(data==='test'&&PAY.mode==='test')}catch(e){return null}}
async function restore(v){const o=String(v||'').trim().toUpperCase();if(!RE.test(o)){toast('주문번호를 다시 확인해 주세요 (DSM-으로 시작해요)');return}if(!window.DSD_DB){toast('지금은 확인할 수 없어요');return}
 const r=await check(o);if(r){own(o);openWork();toast('이용권을 되찾았어요')}else toast(r===false?'사용할 수 있는 이용권이 없어요. 번호를 다시 확인해 주세요':'지금은 확인할 수 없어요. 잠시 뒤 다시 해 주세요')}
let busy=false;
async function buy(){if(busy||!sale())return;busy=true;$('mgBuy').disabled=true;
 try{const {data,error}=await DSD_DB.rpc('manager_order');if(error)throw error;const o=data[0];if(o.amount!==PRICE)throw new Error('AMOUNT_MISMATCH');sessionStorage.setItem('dsd_mgr',JSON.stringify({o:o.order_no,a:o.amount}));await window.DSD_TOSS();
  const base=location.origin+location.pathname;await window.TossPayments(PAY.tossClientKey).payment({customerKey:window.TossPayments.ANONYMOUS}).requestPayment({method:'CARD',amount:{currency:'KRW',value:o.amount},orderId:o.order_no,orderName:'텃밭매니저 평생 이용권',successUrl:base+'?mgr=success',failUrl:base+'?mgr=fail'})
 }catch(e){if((e&&e.code)!=='USER_CANCEL')toast(errMsg(e))}finally{busy=false;const b=$('mgBuy');if(b)b.disabled=!($('mgAg')||{}).checked}}
/* 결제 후 돌아왔을 때 */
const ret=new URLSearchParams(location.search),back=ret.get('mgr');if(back)history.replaceState(null,'',location.pathname);
function done(t,h){const w=document.createElement('div');w.id='mgDone';w.setAttribute('role','dialog');w.style.cssText='position:absolute;inset:0;z-index:25;display:grid;place-items:center;background:rgba(74,47,28,.6);padding:14px';w.innerHTML=`<div style="width:min(360px,100%);box-sizing:border-box;background:#fff6e2;border:1px solid var(--gold);border-radius:20px;padding:18px 16px;display:grid;gap:10px;text-align:center"><h3 style="margin:0;font:700 21px/1.35 'Gowun Batang',serif;color:var(--gold2)">${t}</h3>${h}<button type="button" style="min-height:50px;border:0;border-radius:13px;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;font:700 16px 'Gowun Dodum',sans-serif">확인</button></div>`;w.querySelector('button').onclick=()=>w.remove();$('view').append(w)}
async function handle(){let p={};try{p=JSON.parse(sessionStorage.getItem('dsd_mgr')||'{}')}catch(e){}sessionStorage.removeItem('dsd_mgr');const o=ret.get('orderId')||p.o,sp='style="margin:0;font-size:15px;line-height:1.55;color:var(--ink);word-break:keep-all"';
 if(back!=='success'||!RE.test(o||'')){if(back==='fail')done('결제를 취소했어요',`<p ${sp}>결제된 금액은 없어요. 텃밭의 [매니저]에서 다시 할 수 있어요.</p>`);return}
 let j={};try{const r=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/mural-confirm',{method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.supabaseKey,Authorization:'Bearer '+cfg.supabaseKey},body:JSON.stringify({orderId:o,paymentKey:ret.get('paymentKey'),amount:Number(ret.get('amount')||p.a)})});j=await r.json()}catch(e){}
 if(j.ok){own(o);done('텃밭매니저가 왔어요',`<p ${sp}>광장의 [내 텃밭]에서 바로 일을 시작해요.</p><p ${sp}>주문번호<br><b style="color:var(--gold2);font-size:17px;user-select:all">${esc(o)}</b><br>휴대폰을 바꾸거나 환불할 때 필요해요. 꼭 적어 두세요.</p>`)}
 else done('결제를 마치지 못했어요',`<p ${sp}>${esc(errMsg(j))}</p><p ${sp}>결제가 빠져나갔다면 주문번호 ${esc(o)}와 함께 문의해 주세요.</p>`)}
/* 하루에 한 번 이용권이 그대로인지 확인 (환불되면 끝나요) */
async function verify(){const s=st();if(!s.o||!window.DSD_DB)return;const v=get('mgrv',{});if(v.o===s.o&&Date.now()-v.t<24*H)return;const r=await check(s.o);if(r===null)return;put('mgrv',{o:s.o,t:Date.now()});if(r===false){const q=st();q.o='';save(q);M.btn()}}
addEventListener('load',()=>{M.btn();if(back)handle();else setTimeout(verify,4000)});
})();
