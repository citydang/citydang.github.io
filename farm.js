/* 한끼양 · 이삭 — 텃밭 작물과 물고기를 이삭으로 바꾸고, 다섯 건물을 키워요
   이삭은 돈이 아니에요. 사고팔 수 없고 돈으로 바꿀 수 없어요. 기록은 이 기기(또는 저장한 계정)에만 남아요. */
(()=>{
const F=window.DSD_FARM={},$=i=>document.getElementById(i);
/* 한 개를 바꿀 때 받는 이삭 (오래 자랄수록 많이) */
const PRICE0={sprout:1,lettuce:6,carrot:12,potato:17,corn:22,pumpkin:34,tulip:9,lavender:12,sunflower:22,rose:22,paprika:12,berry:17,tomato:22,melon:34,apple:12,citrus:17,peach:22,egg:4,duckegg:5,milk:8,clover:12},PRICE=F.PRICE={};Object.keys(PRICE0).forEach(k=>PRICE[k]=PRICE0[k]*2);
const fishPrice0=i=>2+Math.round(DSD_FISH.LIST[i][7]/20),fishPrice=F.fishPrice=i=>fishPrice0(i)*10;
/* 2026-12-24: 수확물 2배, 물고기 10배. 그전에 바꾼 개수(b)는 예전 값 그대로 계산해서 가진 이삭이 달라지지 않아요 */
/* 시세: 작물값 전체에 한 가지 비율(80%~200%)이 적용되고 4시간마다 고정 가격 기준으로 새로 정해져요 (한국 시간 0·4·8·12·16·20시, 모두 같은 시세)
   팔 때 고정 가격과 차이 나는 이삭은 mk에 더해 두어서, 시세가 바뀌어도 이미 받은 이삭은 그대로예요 */
const MT=4*36e5,slot=t=>Math.floor((t+9*36e5)/MT);
const rateAt=t=>{let h=Math.imul(slot(t)^0x5bd1e995,0x9e3779b1);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return 80+(h>>>0)%121};
const MK=F.market=t=>{t=t||Date.now();const r=rateAt(t);return{r,left:(slot(t)+1)*MT-9*36e5-t,pct:(r>=100?'+':'-')+Math.abs(r-100)+'%'}};
const cropPrice=F.cropPrice=(k,t)=>Math.max(1,Math.round(PRICE[k]*MK(t).r/100));
/* 건물: 1단계에서 시작해 7단계까지. 처음 값으로는 매니저에게 모두 맡기면 여섯 달쯤 걸렸고, 이삭 값을 올린 뒤로는 더 빨라요
   cost는 다음 단계로 올리는 데 드는 이삭 = 전체 × 건물 몫 × 단계 몫 */
const TOTAL=F.TOTAL=705000,SH=[.014,.04,.09,.17,.276,.41],WT={house:.23,mill:.2,barn:.2,well:.17,farm:.2},cost=k=>SH.map(q=>Math.round(TOTAL*WT[k]*q/100)*100);
/* 건물은 꾸미기예요: 단계가 올라가면 모습만 바뀌고, 자라는 속도나 받는 개수는 누구나 같아요. v = 단계별 모습 */
const B=F.B={
 house:{n:'집',v:['초가 오두막 · 흙길','2층 목조 주택 · 자갈길','돌 저택 · 벽돌길과 꽃길','쌍둥이 탑 저택 · 돌길, 가로등, 돌문','날개 달린 궁전 · 대리석 길과 분수 앞마당','여섯 탑 왕궁 · 금테 대로와 양 석상','금빛 돔 대궁전 · 황금 양이 지키는 왕의 대로'],at:DSD_ESTATE.AT.house},
 mill:{n:'풍차',v:['나무 풍차 · 나무 텃밭','방앗간 풍차 · 하얀 텃밭 테두리','전망대 풍차 · 돌 텃밭과 모서리 기둥','돔 지붕 풍차 · 벽돌 텃밭, 하우스 장식','궁정 풍차 · 대리석 텃밭','금장식 풍차 · 금테 텃밭과 금빛 하우스','황금 돔 풍차 · 유리 돔을 얹은 왕실 온실'],at:DSD_ESTATE.AT.mill},
 barn:{n:'창고',v:['나무 헛간 · 나무 울타리','저장탑 헛간 · 하얀 울타리','돌 창고 · 돌담과 대문 기둥','쌍둥이 저장탑 · 벽돌 기둥과 철 담장','시계탑 창고 · 성벽과 모서리 탑','금장식 곳간 · 높은 성벽과 등불','왕실 보물 창고 · 황금 돔 성탑이 두른 성벽'],at:DSD_ESTATE.AT.barn},
 well:{n:'우물',v:['돌우물 · 돌 연못','지붕 우물 · 나무 낚시 데크','꽃 우물 · 다듬은 돌 연못과 꽃밭','기둥 정자 우물 · 낚시 오두막과 가로등','대리석 샘 · 대리석 낚시터와 조각배','금장식 샘 · 연못 회랑과 분수','황금 돔 샘 · 백조와 황금 양이 있는 왕실 낚시터'],at:DSD_ESTATE.AT.well},
 farm:{n:'동물농장',v:['소박한 농장','하얀 울타리와 꽃, 새 식구','돌 축사와 젖소 식구','벽돌 기둥 울타리와 아치문','탑이 달린 축사와 분수','돔 축사와 금빛 아치문','왕실 목장 · 황금 양이 지키는 문'],at:DSD_ESTATE.AT.farm}};
Object.keys(B).forEach(k=>B[k].cost=cost(k));
/* 예전 비용 (이미 올린 건물은 그대로 두고, 그때 쓴 이삭만 기억해요) */
const OLD={house:[900,1800,2900,4400],mill:[800,1600,2600,4000],barn:[800,1600,2600,4000],well:[700,1400,2300,3600],farm:[800,1600,2600,4000]},MAX=7;
/* 직위: 다섯 건물이 모두 n단계 이상이면 n번째 직위. 백작부터 바닥후광을 받아요 */
const RANK=F.RANK=[['평민','#c2b08c'],['기사','#b4c3d2'],['남작','#74c489'],['자작','#5cc0dc'],['백작','#6f9bff','a-earl'],['후작','#c08bff','a-marquis'],['공작','#ff7585','a-duke']];
const BK=Object.keys(B),K='chapel.farm',int=v=>Math.max(0,Math.floor(+v||0));
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let S=null;
/* pd 업그레이드와 옷에 쓴 이삭 · rk 알려 준 직위 · x 바꾼 작물 수 · fx 바꾼 물고기 수 · up 건물 단계 · g 선물로 받은 이삭 · gd 선물 받은 날 · fd 오늘 담은 물고기 */
F.load=()=>{let d=null;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}d=d&&typeof d==='object'?d:{};const x={},fx={},up={};Object.keys(PRICE).forEach(k=>{const n=int((d.x||{})[k]);if(n)x[k]=n});Object.keys(d.fx||{}).forEach(k=>{const n=int(d.fx[k]);if(n&&+k<DSD_FISH.LIST.length)fx[k]=n});BK.forEach(k=>up[k]=Math.min(MAX,Math.max(1,int((d.up||{})[k])||1)));
 const pd=d.pd==null?BK.reduce((q,k)=>q+OLD[k].slice(0,up[k]-1).reduce((a,b)=>a+b,0),0):int(d.pd);
 const ob=d.b&&typeof d.b==='object'?d.b:{x,fx},cut=(o,n)=>{const r={};Object.keys(n).forEach(k=>{const v=Math.min(n[k],int((o||{})[k]));if(v)r[k]=v});return r};
 return S={x,fx,b:{x:cut(ob.x,x),fx:cut(ob.fx,fx)},up,pd,rk:int(d.rk),g:int(d.g),mk:Math.trunc(+d.mk)||0,gd:String(d.gd||''),fd:d.fd&&d.fd.d===day()?{d:d.fd.d,n:int(d.fd.n)}:{d:day(),n:0}}};
const store=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}chip()};
F.lv=k=>(S||F.load()).up[k];
/* 누구나 같은 기본 값: 하루에 담는 물고기 60마리 · 하루 첫 방문 선물 이삭 20개 */
const FISH=F.FISH=60,DAILY=20;
const spent=()=>S.pd;
F.rank=()=>{if(!S)F.load();return Math.min(...BK.map(k=>S.up[k]))};
F.gold=()=>{if(!S)F.load();return Math.max(0,S.g+S.mk+Object.keys(S.x).reduce((s,k)=>s+S.x[k]*PRICE[k]-(S.b.x[k]|0)*(PRICE[k]-PRICE0[k]),0)+Object.keys(S.fx).reduce((s,k)=>s+S.fx[k]*fishPrice(+k)-(S.b.fx[k]|0)*(fishPrice(+k)-fishPrice0(+k)),0)-spent())};
/* 아직 바꾸지 않은 것 */
const crops=()=>{const h=DSD_GARDEN._t.load().h;return Object.keys(PRICE).map(k=>({k,n:Math.max(0,(h[k]|0)-(S.x[k]|0)),p:cropPrice(k),b:PRICE[k]})).filter(q=>q.n)};
const fishes=()=>{const s=DSD_FISH._t.load().s;return Object.keys(s).map(i=>({i:+i,n:Math.max(0,s[i].k-(S.fx[i]|0)),p:fishPrice(+i)})).filter(q=>q.n)};
const sum=a=>a.reduce((s,q)=>s+q.n*q.p,0);
F.fishRoom=()=>{F.load();return Math.max(0,FISH-S.fd.n)};F.fishIn=()=>{F.load();S.fd.n++;store()};F.today=()=>{F.load();return[S.fd.n,FISH]};
/* 하루 첫 방문 선물 */
F.daily=()=>{F.load();if(S.gd===day())return 0;const v=DAILY;S.gd=day();S.g+=v;store();return v};
F._t={sum,crops,fishes,spent,day};

/* ---------- 건물과 영지 (모양은 estate.js) ---------- */
let X=null;const ES=window.DSD_ESTATE,mesh={};
F.build=ctx=>{X=ctx;F.load();ES.init(ctx);BK.forEach(k=>raise(k));
 [['house',18,9,8,0,4.5,-44],['mill',7,13,7,-25.6,6.5,-27.4],['barn',9,9,14,26.8,4.5,-24.2],['well',5.4,5.4,5.4,-26.4,2.7,1],['farm',2.8,2.4,1.2,6.4,1.2,84.2]].forEach(([k,w,h,d,x,y,z])=>ctx.hit(w,h,d,x,y,z,{k:'up',b:k}));F.pop={}};
function raise(k){const l=F.lv(k);mesh[k]=ES.raise(k,l,F.rank());if(k==='mill'){const b=ES.blades(l),q=ES.POS.mill;if(X.Y.blades){X.S.remove(X.Y.blades);X.Y.blades.geometry.dispose()}X.Y.blades=b.m;b.m.position.set(q[0],b.y,q[1]+b.z);X.S.add(b.m)}if(k==='farm'&&X.Y.more)X.Y.more(l)}
F.sync=()=>{if(!X)return;const o=S?{...S.up}:{};F.load();BK.forEach(k=>{if(o[k]!==S.up[k])raise(k)});chip()};
F.anim=(dt,t)=>{ES.anim(t);fly(dt);Object.keys(F.pop||{}).forEach(k=>{const v=F.pop[k]=Math.max(0,F.pop[k]-dt*1.3),m=mesh[k];if(m){const s=1+Math.sin(v*9)*v*.05;m.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s))}if(!v)delete F.pop[k]})};
const pic={};F.pic=(k,l)=>pic[k+l]||(pic[k+l]=ES.shot(k,l));
/* 카메라로 둘러보기: 화면을 누르면 바로 돌아와요 */
let fl=null;const fly=dt=>{if(!fl)return;const c=X.Y.cam;fl.t+=dt;const q=fl.seq[fl.i],n=fl.seq[fl.i+1],k=Math.min(1,fl.t/q.d),e=k*k*(3-2*k),L=(a,b)=>a+(b-a)*e;if(n){c.target.set(L(q.p[0],n.p[0]),L(q.p[1],n.p[1]),L(q.p[2],n.p[2]));c.az=L(q.az,n.az);c.el=L(q.el,n.el);c.rad=L(q.r,n.r)}if(k>=1){fl.i++;fl.t=0;if(fl.i>=fl.seq.length-1){F.land();return}}DSD.place()};
F.fly=s=>{const c=X.Y.cam;if(fl)F.land();fl={i:0,t:0,seq:[{p:c.target.toArray(),az:c.az,el:c.el,r:c.rad,d:s[0].d||1.6}].concat(s),o:{az:c.az,el:c.el,r:c.rad,s:c.solids}};c.follow=false;c.azT=null;c.solids=null;document.body.classList.add('flyv');setTimeout(()=>addEventListener('pointerdown',F.land,{once:true,capture:true}),350)};
F.land=()=>{if(!fl)return;const c=X.Y.cam,o=fl.o,m=DSD.me();fl=null;c.follow=true;c.az=o.az;c.el=o.el;c.rad=o.r;c.solids=o.s;c.target.set(m.x,1,m.z-3);document.body.classList.remove('flyv');removeEventListener('pointerdown',F.land,{capture:true});DSD.place()};
F.tour=()=>{DSD_GARDEN.close();DSD.toast('내 영지를 둘러봐요. 화면을 누르면 돌아와요');const w=innerWidth<innerHeight?1.35:1;F.fly([{p:[0,4,-34],az:-.55,el:.2,r:34*w,d:2.2},{p:[0,5,-34],az:.5,el:.2,r:34*w,d:4.5},{p:[-12,1,20],az:.75,el:.42,r:34*w,d:3},{p:[-14,1,30],az:-.5,el:.36,r:27*w,d:4},{p:[14,1,66],az:-.6,el:.4,r:34*w,d:3.4},{p:[0,0,14],az:0,el:.62,r:74*w,d:4},{p:[0,3,-6],az:0,el:.3,r:52*w,d:3.5},{p:[0,3,-6],az:0,el:.3,r:52*w,d:1}])};
F.look=k=>{const w=innerWidth<innerHeight?1.5:1,l=F.lv(k),[x,z]=ES.POS[k],V={house:[[0,3+l,-44],.35,.2,20+l*4.4],mill:[[x,4+l*.6,z],.5,.2,17+l*1.6],barn:[[x-2,3+l*.4,z],-1.1,.24,19+l*1.6],well:[[x+1,2,z],.6,.3,12+l],farm:[[x,1.5,z],-.7,.42,27]}[k];F.fly([{p:V[0],az:V[1]-.3,el:V[2],r:V[3]*w,d:1.8},{p:V[0],az:V[1]+.35,el:V[2],r:V[3]*w,d:4},{p:V[0],az:V[1]+.4,el:V[2],r:V[3]*w,d:.6}])};

/* ---------- 화면 ---------- */
const WH='<svg class="wh" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V9" fill="none" stroke="#b98a2a" stroke-width="2" stroke-linecap="round"/><g fill="#f2c46d" stroke="#b98a2a" stroke-width=".8"><ellipse cx="12" cy="4.500" rx="2" ry="3.200"/><ellipse cx="8.400" cy="8.300" rx="1.900" ry="3" transform="rotate(-32 8.400 8.300)"/><ellipse cx="15.600" cy="8.300" rx="1.900" ry="3" transform="rotate(32 15.600 8.300)"/><ellipse cx="8.400" cy="13" rx="1.900" ry="3" transform="rotate(-32 8.400 13)"/><ellipse cx="15.600" cy="13" rx="1.900" ry="3" transform="rotate(32 15.600 13)"/></g></svg>';
const css=document.createElement('style');css.textContent=`
.wh{width:22px;height:22px;flex:none;vertical-align:-5px}
#gdGold{pointer-events:auto;justify-self:start;display:flex;align-items:center;gap:5px;min-height:44px;padding:0 13px 0 8px;border:1px solid rgba(168,112,62,.81);border-radius:13px;background:rgba(251,242,224,.90);color:var(--gold2);font:700 16px "Gowun Dodum",sans-serif;font-variant-numeric:tabular-nums;text-shadow:none}body:not(.iny) #gdGold{display:none}
#gdRank{pointer-events:none;justify-self:start;display:inline-flex;align-items:center;min-height:30px;padding:0 12px;border:1px solid;border-radius:999px;background:rgba(251,242,224,.90);font:700 15px "Gowun Batang",serif;text-shadow:none}body:not(.iny) #gdRank,#gdRank:empty{display:none}
.rkc{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:9px 10px 8px;margin:0 0 10px}.rkn{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap;margin:0 2px 7px}.rkn>b{font:700 21px "Gowun Batang",serif}.rkn span{font-size:13.5px;color:var(--ink);line-height:1.45;word-break:keep-all}.rkn span b{color:var(--gold2)}
.rkl{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.rkl i{display:grid;justify-items:center;gap:2px;font-style:normal;font-size:12px;color:var(--mute)}.rkl svg{width:26px;height:28px}.rkl .me{color:var(--gold2);font-weight:700}.rkl .me svg{filter:drop-shadow(0 0 5px rgba(255,226,150,.85))}
.rku{text-align:center}.rku .rkb svg{width:74px;height:80px;filter:drop-shadow(0 0 12px rgba(255,226,150,.6))}.rku>b{display:block;font:700 28px "Gowun Batang",serif;margin:2px 0 6px}.rku img{width:min(260px,80%);border-radius:14px;background:radial-gradient(#f5e2c0,#fffaf0);margin:0 0 6px}#gdPop .rku p b{color:var(--gold2)}
.gdt{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:0 0 10px}.gdt button{min-height:44px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--mute);font:700 15px "Gowun Dodum",sans-serif}.gdt .on{background:var(--card);color:var(--gold2);border-color:var(--gold)}
.gdw{display:flex;align-items:center;gap:7px;margin:0 2px 10px;font-size:15px;color:var(--ink)}.gdw b{font-size:20px;color:var(--gold2);font-variant-numeric:tabular-nums}.gdw .wh{width:26px;height:26px}
#gdPop .gdall{width:100%;min-height:50px;margin:0 0 12px;border:0;border-radius:14px;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;font:700 16.5px "Gowun Dodum",sans-serif}#gdPop .gdall:disabled{background:#fff6e4;color:#765d47}
#gdPop .gdl.ex img{width:46px;height:46px;object-fit:contain}#gdPop .gdl.up button.gdz img{width:84px;height:63px;object-fit:contain;border-radius:10px;background:rgba(143,192,99,.25)}#gdPop .gdl.up small{white-space:normal;line-height:1.4}.gdz em{flex:none;font-style:normal;display:flex;align-items:center;gap:3px;color:var(--gold2);font-size:15px}
.gdu{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px;text-align:center}.gdu figure{margin:0;border:1px solid var(--line);border-radius:14px;padding:6px;background:var(--card);font-size:14px;color:var(--ink)}.gdu.one{grid-template-columns:1fr;justify-items:center}.gdu img{width:100%;max-width:230px;border-radius:10px;background:linear-gradient(#cdeaf7,#a9d58a);display:block;margin:0 auto 5px}.gdu figcaption small{display:block;color:var(--mute);line-height:1.4;font-size:13px;word-break:keep-all}.gdu .nx{border-color:var(--gold)}.gdu .nx small{color:var(--gold2)}
.gmk{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:9px 13px;border-radius:14px;border:1px solid;background:var(--card);font-size:14px;line-height:1.4;color:var(--ink);word-break:keep-all}.gmk b{flex:none;font-size:23px;font-variant-numeric:tabular-nums}.gmk small{display:block;color:var(--mute);font-size:13px}.gmk.up{border-color:#d8574a}.gmk.up b{color:#b83a2c}.gmk.dn{border-color:#4a86d8}.gmk.dn b{color:#20497e}#gdPop .ex s{opacity:.6}
body.flyv #rail,body.flyv .side{opacity:.35}
`;document.head.appendChild(css);
const num=n=>n.toLocaleString('ko-KR'),toast=s=>DSD.toast(s);
function chip(){const e=$('gdGold');if(!e||!X)return;const t=num(F.gold());if(e.dataset.v!==t){e.dataset.v=t;e.innerHTML=WH+t;e.setAttribute('aria-label','이삭 '+t+'개')}const r=F.rank(),q=$('gdRank');if(q&&q.dataset.v!==String(r)){q.dataset.v=r;q.textContent=RANK[r-1][0];q.style.color=RANK[r-1][1];q.style.borderColor=RANK[r-1][1]}}F.chip=chip;
const ui=()=>DSD_GARDEN.ui,tabs=on=>`<div class="gdt">${[['ex','교환'],['up','건물 꾸미기'],['log','수확 셋트'],['heart','마음 보내기']].map(([k,n])=>`<button type="button" data-t="${k}"${k===on?' class="on"':''}>${n}</button>`).join('')}</div>`,wallet=()=>`<div class="gdw">${WH}가진 이삭 <b>${num(F.gold())}</b></div>`;
const bind=pop=>{pop.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>({ex:F.openEx,up:F.openUps,log:()=>DSD_GARDEN.basket(),heart:()=>DSD_HEART.open()})[b.dataset.t]())};
F.tabs=tabs;F.bind=()=>bind($('gdPop'));
/* 지금 시세판 */
const market=()=>{const m=MK(),mn=Math.max(1,Math.ceil(m.left/6e4)),up=m.r>=100;return`<div class="gmk ${up?'up':'dn'}"><b>${up?'▲':'▼'} ${m.pct}</b><span>지금 작물 시세예요. 모든 작물에 똑같이 적용돼요<small>${mn>=60?Math.floor(mn/60)+'시간 ':''}${mn%60}분 뒤에 바뀌어요</small></span></div>`};
let exT=0;setInterval(()=>{const p=$('gdPop');if(!p||p.hidden||!p.querySelector('.gmk'))return;const s=slot(Date.now());if(exT&&s!==exT){exT=s;F.openEx();toast('작물 시세가 바뀌었어요 '+MK().pct)}else{const d=document.createElement('div');d.innerHTML=market();p.querySelector('.gmk').replaceWith(d.firstChild)}},15e3);
F.openEx=()=>{exT=slot(Date.now());F.load();const c=crops(),f=fishes(),t=sum(c)+sum(f),C=DSD_GARDEN.CROPS,L=DSD_FISH.LIST;
 const row=(id,img,n,q)=>`<div><img alt="" src="${img}"><span>${n} ${num(q.n)}개<small>하나에 이삭 ${q.p}${q.b&&q.b!==q.p?` <s>${q.b}</s>`:''}</small></span><button type="button" data-x="${id}" aria-label="${n} 교환">교환 +${num(q.n*q.p)}</button></div>`;
 ui().open({k:'gold'},ui().head('이삭')+tabs('ex')+wallet()+market()+`<button type="button" class="gdall" id="gdAllX"${t?'':' disabled'}>${t?`모두 교환하기 +${num(t)}`:'지금은 교환할 것이 없어요'}</button>`+(c.length?`<h4 class="gdh">작물</h4><button type="button" class="svrow" data-x="crops">작물만 모두 교환 +${num(sum(c))}</button><div class="gdl ex">${c.map(q=>row('c:'+q.k,DSD_GARDEN.Y.icon(q.k),C[q.k].n,q)).join('')}</div>`:'')+(f.length?`<h4 class="gdh">물고기</h4><button type="button" class="svrow" data-x="fish">물고기만 모두 교환 +${num(sum(f))}</button><div class="gdl ex">${f.map(q=>row('f:'+q.i,DSD_FISH.icon(q.i),L[q.i][0],q)).join('')}</div>`:'')+'<p>작물을 수확하거나 물고기를 낚으면 여기에 모여요. 교환해도 수확 소품과 도감 기록은 그대로 남아요.</p>');
 const pop=$('gdPop');bind(pop);$('gdAllX').onclick=()=>swap('all');pop.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>swap(b.dataset.x))};
function trade(id){F.load();const a=F.gold();crops().forEach(q=>{if(id==='all'||id==='crops'||id==='c:'+q.k){S.x[q.k]=(S.x[q.k]|0)+q.n;S.mk+=q.n*(q.p-PRICE[q.k])}});fishes().forEach(q=>{if(id==='all'||id==='fish'||id==='f:'+q.i)S.fx[q.i]=(S.fx[q.i]|0)+q.n});store();return F.gold()-a}
F.trade=trade;
/* 마음 보내기: 작물을 이삭으로 바꾸지 않고 보내요. 가진 이삭은 그대로예요 (heart.js) */
F.crops=()=>{F.load();return crops()};F.give=(k,n)=>{F.load();n=int(n);const q=crops().find(o=>o.k===k);if(!q||!n||q.n<n)return false;S.x[k]=(S.x[k]|0)+n;S.mk-=n*PRICE[k];store();return true};
/* 양장점에서 쓰는 기능: 이삭 쓰기 · 아직 바꾸지 않은 수확물의 이삭 */
F.spend=n=>{F.load();n=int(n);if(!n||F.gold()<n)return false;S.pd+=n;store();return true};F.refund=n=>{F.load();n=int(n);if(n){S.g+=n;store()}};F.trade=id=>trade(id);F.waiting=()=>{F.load();try{return sum(crops())+sum(fishes())}catch(e){return 0}};
/* 매니저가 쓰는 기능: 가장 싼 건물부터 올리기 */
F.upAuto=()=>{F.load();const o=[];for(let i=0;i<20;i++){const k=BK.filter(k=>B[k].cost[S.up[k]-1]).sort((a,b)=>B[a].cost[S.up[a]-1]-B[b].cost[S.up[b]-1])[0];if(!k||F.gold()<B[k].cost[S.up[k]-1])break;S.pd+=B[k].cost[S.up[k]-1];S.up[k]++;o.push(B[k].n+' '+S.up[k]+'단계');store();if(X){raise(k);F.pop[k]=1}}return o};
function swap(id){const v=trade(id);if(v>0)toast(`이삭 ${num(v)}개로 바꿨어요`);const y=$('gdPop').scrollTop;F.openEx();$('gdPop').scrollTop=y}
/* 직위 안내: 지금 직위 · 다음 직위까지 남은 것 */
const crest=(i,on)=>`<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M12 1l10 3.500v8c0 6.500-4.500 10.500-10 12.500C6.500 23 2 19 2 12.500v-8z" fill="${on?RANK[i][1]:'#2a3350'}" stroke="${on?'#fff3d0':'#4a5472'}" stroke-width="1.200"/>${i>3?`<path d="M6.500 15.500l-1-7 3.500 3 3-4.500 3 4.500 3.500-3-1 7z" fill="${on?'#fff3d0':'#4a5472'}"/>`:Array.from({length:i},(_,k)=>`<circle cx="${12+(k-(i-1)/2)*5}" cy="12.500" r="1.900" fill="${on?'#1d2740':'#4a5472'}"/>`).join('')}</svg>`;
const rankCard=()=>{const r=F.rank(),nx=RANK[r],dn=BK.filter(k=>S.up[k]>r).length;return`<div class="rkc"><div class="rkn"><b style="color:${RANK[r-1][1]}">${RANK[r-1][0]}</b><span>${nx?`건물 5개가 모두 ${r+1}단계가 되면 <b>${nx[0]}</b> · ${dn}/5${nx[2]?' · 바닥후광 선물':''}`:'가장 높은 직위예요'}</span></div><div class="rkl">${RANK.map((q,i)=>`<i class="${i===r-1?'me':''}">${crest(i,i<r)}${q[0]}</i>`).join('')}</div></div>`};
/* 직위가 오르면 알려 주고, 백작부터 바닥후광을 줘요 */
F.capes=()=>{if(!window.DSD||window.DSD_ALL)return;const r=F.rank(),s=DSD.accState();let ch=0;RANK.slice(0,r).forEach(q=>{if(q[2]&&!s.own.includes(q[2])){s.own.push(q[2]);ch=1}});if(ch)DSD.saveAcc(s)};
F.capePic=id=>{const sc=new X.T.Scene(),L=DSD.makeLamb(sc,DSD.me().wool,true);DSD.applyAcc(L,{set:'',aura:id});L.lab.visible=L.bub.visible=L.glow.visible=L.sh.visible=false;L.aura.tick(.6);sc.remove(L.g);L.g.rotation.y=.5;return X.Y.shoot(L.g,[0,4.4,7],[0,.62,0],400,320)};
F.announce=()=>{F.load();const r=F.rank();F.capes();if(r<=Math.max(1,S.rk))return false;S.rk=r;store();const q=RANK[r-1];let im='';if(q[2])try{im=F.capePic(q[2])}catch(e){}
 ui().open({k:'rank'},ui().head('직위가 올랐어요')+`<div class="rku"><div class="rkb">${crest(r-1,1)}</div><b style="color:${q[1]}">${q[0]}</b><p>${r>1?`건물 다섯 개를 모두 ${r}단계로 가꿨어요.`:''}${RANK[r]?` 다음 직위는 ${RANK[r][0]}이에요.`:' 가장 높은 직위예요.'}</p>${im?`<img alt="${q[0]} 바닥후광" src="${im}"><p><b>${DSD.AURAS[q[2]].n}</b>을 받았어요</p>`:''}</div><div class="gdr">${q[2]?'<button type="button" class="pri" id="rkW">후광 켜기</button>':''}<button type="button" id="rkO">확인</button></div>`);
 $('rkO').onclick=()=>DSD_GARDEN.close();if($('rkW'))$('rkW').onclick=()=>{const s=DSD.accState();s.wear.aura=q[2];DSD.saveAcc(s);DSD_GARDEN.close();toast(DSD.AURAS[q[2]].n+'을 켰어요')};return true};
F.openUps=()=>{F.load();const g=F.gold();ui().open({k:'gold'},ui().head('이삭')+tabs('up')+rankCard()+wallet()+`<p>건물을 올리면 길, 밭, 담장, 낚시터까지 영지 전체가 함께 멋있어져요.</p><button type="button" class="gdall" id="gdTour">내 영지 둘러보기</button><div class="gdl up">${BK.map(k=>{const l=S.up[k],c=B[k].cost[l-1];return`<button type="button" class="gdz${c&&g>=c?' ok':''}" data-b="${k}"><img alt="" src="${F.pic(k,l)}"><span>${B[k].n} ${l}단계<small>${l<MAX?'다음: '+B[k].v[l]:B[k].v[l-1]}</small></span><em>${c?WH+num(c):'최고'}</em></button>`}).join('')}</div>`+(window.DSD_ALL?'<div class="gdr"><button type="button" class="sm" id="gdAdm">관리자: 이삭 500,000 받기</button></div>':''));
 const pop=$('gdPop');bind(pop);$('gdTour').onclick=F.tour;pop.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>F.openB(b.dataset.b));if($('gdAdm'))$('gdAdm').onclick=()=>{F.load();S.g+=5e5;store();F.openUps()}};
F.openB=k=>{F.load();const l=S.up[k],q=B[k],c=q.cost[l-1],g=F.gold(),fig=(n,x)=>`<figure class="${x}"><img alt="" src="${F.pic(k,n)}"><figcaption>${n}단계<small>${q.v[n-1]}</small></figcaption></figure>`;
 ui().open({k:'bld',b:k},ui().head(q.n+' '+l+'단계')+wallet()+`<div class="gdu${c?'':' one'}">${fig(l,'')}${c?fig(l+1,'nx'):''}</div>`+(c?`<button type="button" class="gdall" id="gdBuy"${g>=c?'':' disabled'}>${g>=c?`이삭 ${num(c)}개로 올리기`:`이삭 ${num(c-g)}개가 더 필요해요`}</button>`:'<p>가장 높은 단계예요. 정성껏 돌봐 주셔서 고마워요.</p>')+`<div class="gdr"><button type="button" id="gdBl">가까이 보기</button><button type="button" id="gdBx">교환하러 가기</button><button type="button" id="gdBu">모든 건물 보기</button></div>`);
 $('gdBl').onclick=()=>{DSD_GARDEN.close();F.look(k)};$('gdBx').onclick=F.openEx;$('gdBu').onclick=F.openUps;if($('gdBuy'))$('gdBuy').onclick=()=>{F.load();const n=S.up[k],z=q.cost[n-1];if(!z||F.gold()<z){F.openB(k);return}S.pd+=z;S.up[k]=n+1;store();raise(k);F.pop[k]=1;DSD_GARDEN.close();DSD_GARDEN.Y.sync();if(DSD_GARDEN.fx)for(let i=0;i<4;i++)DSD_GARDEN.fx(ES.AT[k][0]+(i-1.5)*2,2+i%2*2,ES.AT[k][1],8);toast(`${q.n}이 ${n+1}단계가 됐어요`.replace(/(차|고|집|물|장)이/,(m,w)=>w+('차고'.includes(w)?'가':'이')));if(window.DSD_SAVE)DSD_SAVE.got('up');setTimeout(()=>F.look(k),250);setTimeout(()=>{if(DSD.me().sc==='y')F.announce()},7200)}};
/* 저장 계정에서 두 기기 기록 합치기 */
F.merge=(a,b)=>{const o=v=>v&&typeof v==='object'?v:{},mx=(x,y)=>{x=o(x);y=o(y);const r={};Object.keys({...x,...y}).forEach(k=>r[k]=Math.max(int(x[k]),int(y[k])));return r};a=o(a);b=o(b);const sx=q=>Object.keys(o(q.x)).reduce((s,k)=>s+int(q.x[k]),0);const n=int(a.g)>=int(b.g)?a:b,fa=o(a.fd),fb=o(b.fd);const ba=a.b||{x:a.x,fx:a.fx},bb=b.b||{x:b.x,fx:b.fx};return{x:mx(a.x,b.x),fx:mx(a.fx,b.fx),b:{x:mx(ba.x,bb.x),fx:mx(ba.fx,bb.fx)},up:mx(a.up,b.up),...(a.pd==null&&b.pd==null?{}:{pd:Math.max(int(a.pd),int(b.pd))}),rk:Math.max(int(a.rk),int(b.rk)),g:int(n.g),mk:Math.trunc(+(sx(a)>=sx(b)?a:b).mk)||0,gd:String(n.gd||''),fd:fa.d===fb.d?{d:fa.d||'',n:Math.max(int(fa.n),int(fb.n))}:fa.d?fa:fb}};
})();
