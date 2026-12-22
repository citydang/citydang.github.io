/* 도심당 · 이삭 — 텃밭 작물과 물고기를 이삭으로 바꾸고, 다섯 건물을 키워요
   이삭은 돈이 아니에요. 사고팔 수 없고 돈으로 바꿀 수 없어요. 기록은 이 기기(또는 저장한 계정)에만 남아요. */
(()=>{
const F=window.DSD_FARM={},$=i=>document.getElementById(i);
/* 한 개를 바꿀 때 받는 이삭 (오래 자랄수록 많이) */
const PRICE=F.PRICE={sprout:1,lettuce:6,carrot:12,potato:17,corn:22,pumpkin:34,tulip:9,lavender:12,sunflower:22,rose:22,paprika:12,berry:17,tomato:22,melon:34,apple:12,citrus:17,peach:22,egg:4,duckegg:5,milk:8,clover:12};
const fishPrice=F.fishPrice=i=>2+Math.round(DSD_FISH.LIST[i][7]/20);
/* 건물: 1단계에서 시작해 5단계까지. cost는 다음 단계로 올리는 데 드는 이삭 (모두 45,000)
   꾸준히(하루 한 번) 돌보면 3개월 안에 전부 5단계가 되도록 맞췄어요 */
const B=F.B={
 house:{n:'집',cost:[900,1800,2900,4400],v:[20,40,60,80,100],t:v=>`매일 처음 들어오면 이삭 ${v}개 선물`,at:[-9,-22.4]},
 mill:{n:'풍차',cost:[800,1600,2600,4000],v:[0,5,10,15,20],t:v=>v?`작물과 열매가 ${v}% 빨리 자라요`:'작물이 원래 속도로 자라요',at:[12,-23]},
 barn:{n:'창고',cost:[800,1600,2600,4000],v:[60,70,80,90,100],t:v=>`하루에 물고기 ${v}마리까지 담아요`,at:[21.5,-14.4]},
 well:{n:'우물',cost:[700,1400,2300,3600],v:[8,10,12,14,16],t:v=>`물을 한 번 주면 ${v}시간 촉촉해요`,at:[-25,3.9]},
 farm:{n:'동물농장',cost:[800,1600,2600,4000],v:[1,2,3,4,5],t:v=>`동물이 선물을 ${v}개씩 줘요`,at:[5.6,82.6]}};
const BK=Object.keys(B),K='chapel.farm',int=v=>Math.max(0,Math.floor(+v||0));
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let S=null;
/* x 바꾼 작물 수 · fx 바꾼 물고기 수 · up 건물 단계 · g 선물로 받은 이삭 · gd 선물 받은 날 · fd 오늘 담은 물고기 */
F.load=()=>{let d=null;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}d=d&&typeof d==='object'?d:{};const x={},fx={},up={};Object.keys(PRICE).forEach(k=>{const n=int((d.x||{})[k]);if(n)x[k]=n});Object.keys(d.fx||{}).forEach(k=>{const n=int(d.fx[k]);if(n&&+k<DSD_FISH.LIST.length)fx[k]=n});BK.forEach(k=>up[k]=Math.min(5,Math.max(1,int((d.up||{})[k])||1)));
 return S={x,fx,up,g:int(d.g),gd:String(d.gd||''),fd:d.fd&&d.fd.d===day()?{d:d.fd.d,n:int(d.fd.n)}:{d:day(),n:0}}};
const store=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}chip()};
F.lv=k=>(S||F.load()).up[k];const val=F.val=k=>B[k].v[F.lv(k)-1];
F.speed=()=>1-val('mill')/100;F.wet=()=>val('well')*36e5;F.gift=()=>val('farm');
const spent=()=>BK.reduce((s,k)=>s+B[k].cost.slice(0,S.up[k]-1).reduce((a,b)=>a+b,0),0);
F.gold=()=>{if(!S)F.load();return Math.max(0,S.g+Object.keys(S.x).reduce((s,k)=>s+S.x[k]*PRICE[k],0)+Object.keys(S.fx).reduce((s,k)=>s+S.fx[k]*fishPrice(+k),0)-spent())};
/* 아직 바꾸지 않은 것 */
const crops=()=>{const h=DSD_GARDEN._t.load().h;return Object.keys(PRICE).map(k=>({k,n:Math.max(0,(h[k]|0)-(S.x[k]|0)),p:PRICE[k]})).filter(q=>q.n)};
const fishes=()=>{const s=DSD_FISH._t.load().s;return Object.keys(s).map(i=>({i:+i,n:Math.max(0,s[i].k-(S.fx[i]|0)),p:fishPrice(+i)})).filter(q=>q.n)};
const sum=a=>a.reduce((s,q)=>s+q.n*q.p,0);
F.fishRoom=()=>{F.load();return Math.max(0,val('barn')-S.fd.n)};F.fishIn=()=>{F.load();S.fd.n++;store()};F.today=()=>{F.load();return[S.fd.n,val('barn')]};
/* 하루 첫 방문 선물 */
F.daily=()=>{F.load();if(S.gd===day())return 0;const v=val('house');S.gd=day();S.g+=v;store();return v};
F._t={sum,crops,fishes,spent,day};

/* ---------- 건물 모양 (단계마다 달라져요) ---------- */
const RF=['#c9583f','#d8703f','#4f8fc0','#6a5fb0','#3f9f8a'],GOLD='#f2c46d',WD='#8f5a38',CR='#f7efdf',GL='#bfe3f5';
const win=(p,x,y,z,w,h)=>p.add('b',WD,x,y,z,w+.25,h+.25,.08).add('b',GL,x,y,z+.06,w,h,.06).add('b',WD,x,y,z+.1,.08,h,.04).add('b',WD,x,y,z+.1,w,.08,.04);
const flowers=(p,x,z,n,s)=>{for(let i=0;i<n;i++)p.add('l','#5f9f46',x+i*s,.16,z,.2,.16,.18).add('l',['#ff6f91','#ffe26a','#ffffff','#c6a8ff'][i%4],x+i*s,.38,z,.13)};
const flag=(p,x,y,z,h,c)=>p.add('c',WD,x,y+h/2,z,.04,h,.04).add('b',c,x+.4,y+h-.25,z,.75,.42,.04).add('s',GOLD,x,y+h,z,.08);
const MD=F.MD={
 house(p,l){const c=RF[l-1],two=l>=3,y2=two?2.7:0;p.add('b','#a86f45',0,.15,0,8.4,.3,5.8).add('b',CR,0,1.7,0,8,3.4,5.4);
  p.add('b',WD,0,1.15,2.75,1.3,2.3,.1).add('s',GOLD,.42,1.1,2.84,.07);[-2.6,2.6].forEach(a=>{win(p,a,1.9,2.72,1.45,1.15);p.add('b','#a86f45',a,1.05,2.95,1.8,.28,.4);for(let i=0;i<6;i++)p.add('l',['#ff6f91','#ffe26a','#ffffff'][i%3],a-.7+i*.28,1.32,2.98,.15)});
  if(two){p.add('b','#a86f45',0,3.5,0,8.3,.22,5.7).add('b','#fff6e6',0,4.75,0,7.2,2.5,4.9);[-2.2,0,2.2].forEach(a=>win(p,a,4.8,2.47,1.1,1.1))}
  p.add('r',c,0,4.3+y2,0,two?5.9:6.5,2,two?4.3:4.6).add('b','#b5674a',2.4,5.1+y2,-.4,.8,2,.8).add('b','#d9b48c',0,.12,3.5,2.2,.18,1.3);
  if(l>=2){p.add('b','#a86f45',0,.2,3.7,4,.22,1.7).add('b',c,0,2.9,3.75,4.2,.16,2);[-1.85,1.85].forEach(a=>p.add('c','#ffffff',a,1.5,4.45,.1,2.7,.1).add('s','#ffe9a8',a,2.45,4.45,.16));flowers(p,-4.1,3.5,4,.5);flowers(p,2.6,3.5,4,.5)}
  if(l>=4){p.add('b',CR,-5.3,1.4,.2,3,2.8,4).add('r',c,-5.3,3.5,.2,2.6,1.4,3.4);win(p,-5.3,1.6,2.24,1.2,1.1);p.add('b','#b98a5a',-5.3,.75,2.5,1.6,.25,.35);for(let i=0;i<4;i++)p.add('l','#ff9fc0',-5.8+i*.33,1,2.5,.14)}
  if(l>=5){p.add('c','#fff6e6',5.1,3.4,.6,1.5,6.8,1.5).add('k',c,5.1,8,.6,2.05,2.6,2.05).add('s',GOLD,5.1,9.4,.6,.2);[2,4.6].forEach(y=>win(p,5.1,y,2.1,.8,1));p.add('c',GOLD,5.1,6.75,.6,1.6,.16,1.6).add('b',GOLD,0,3.72,2.95,8.2,.1,.1);flag(p,0,7.95,0,1.9,'#ff6f91')}},
 mill(p,l){const c=RF[l-1],h=6+l*.8,w=2.45+l*.13;p.add('r',CR,0,h/2,0,w,h,w).add('t',c,0,h+.85,0,w*.86,1.8,w*.86).add('b',WD,0,1.1,w*.7-.05,1.2,2.2,.3);win(p,0,h*.55,w*.56,.8,.8);
  for(let i=1;i<l;i++)p.add('r',i%2?c:GOLD,0,i*h/(l+.6),0,w*(1-.38*i/(l+.6))+.05,.22,w*(1-.38*i/(l+.6))+.05);
  if(l>=2){flowers(p,-2.3,2.6,3,.45);flowers(p,1.4,2.6,3,.45)}
  if(l>=3){p.add('b','#e6d3b0',3.1,1,.3,2.4,2,2.6).add('r',c,3.1,2.5,.3,2.1,1,2.3).add('b',WD,3.1,.75,1.62,.8,1.4,.08);[0,1,2].forEach(i=>p.add('s','#e4c98a',2.2+i*.75,.32,2.3,.34,.4,.3))}
  if(l>=4){p.add('c',WD,0,h*.42,0,w*1.28,.16,w*1.28);for(let i=0;i<10;i++){const a=i*.628;p.add('c','#ffffff',Math.cos(a)*w*1.2,h*.42+.4,Math.sin(a)*w*1.2,.05,.75,.05)}p.add('c','#ffffff',0,h*.42+.78,0,w*1.24,.07,w*1.24)}
  if(l>=5){p.add('s',GOLD,0,h+1.85,0,.28);flag(p,0,h+1.8,0,1.6,'#ffd23f');[-1,1].forEach(q=>p.add('s',GOLD,q*1.1,2.6,w*.7,.18))}},
 barn(p,l){const c=['#b5523f','#c05a3f','#a8403a','#8f3a4a','#b0382f'][l-1],s=1+(l-1)*.05,w=8*s,h=4+(l-1)*.35,d=7*s,z=d/2;p.add('b',c,0,h/2,0,w,h,d).add('r',l>=5?'#3f6f8f':'#6f4a36',0,h+1,0,w*.8,2,d*.83).add('b',CR,0,1.5,z+.02,3.2,3,.1).add('b',c,0,1.5,z+.09,3.9,.22,.06,0,0,.75).add('b',c,0,1.5,z+.09,3.9,.22,.06,0,0,-.75).add('b',CR,0,h-.1,z+.03,w,.2,.08);[-1,1].forEach(q=>p.add('b',CR,q*(w/2-.1),h/2,z+.03,.2,h,.08));
  const silo=(x,q,k)=>p.add('c','#d9dde0',x,k/2,q,1.15,k,1.15).add('s',l>=5?GOLD:'#b8c4cc',x,k,q,1.15,.8,1.15).add('c','#aab6be',x,k*.35,q,1.19,.12,1.19).add('c','#aab6be',x,k*.7,q,1.19,.12,1.19);
  if(l>=2)silo(-w/2-1.4,-.6,5.6);if(l>=3){p.add('b',CR,0,h-.95,z+.06,1.5,1.3,.1).add('b','#4a3020',0,h-.95,z+.1,1.2,1,.08).add('c','#e4c36a',0,h-1.2,z+.25,.4,.8,.4,0,0,1.57);[-2.8,2.8].forEach(a=>win(p,a*s,1.9,z+.03,.9,.9))}
  if(l>=4)silo(-w/2-1.5,-3,6.8);if(l>=5){const g=pstar(p,0,h+1.35,z*.86);flag(p,-w/2+.6,h+1,0,2.2,'#ffd23f');flag(p,w/2-.6,h+1,0,2.2,'#ff6f91')}},
 well(p,l){const c=RF[l-1],r=1.2+l*.1,st=['#b9b2a6','#c4bcae','#d2ccc0','#e6e2da','#f4f0e6'][l-1],t=2.6+l*.15;if(l>=2)p.add('c','#cfc6b4',0,.08,0,r+1,.16,r+1);p.add('c',st,0,.5,0,r,1,r).add('c','#4f9fd0',0,1.01,0,r*.8,.03,r*.8);for(let i=0;i<10;i++){const a=i*.628;p.add('b',i%2?st:'#9f988c',Math.cos(a)*r,.98,Math.sin(a)*r,.42,.2,.36,0,-a)}
  [-1,1].forEach(q=>p.add('b',WD,q*r*.86,t/2+.4,0,.16,t,.16));p.add('t',c,0,t+.95,0,r*1.65,1.1,r*1.3).add('c','#6f4a36',0,t-.1,0,.1,r*1.7,.1,0,0,Math.PI/2).add('c',l>=5?GOLD:'#a86f45',0,1.75,0,.28,.45,.28).add('c','#d8c9a0',0,2.1,0,.02,t-2,.02);
  if(l>=3){for(let i=0;i<8;i++){const a=i*.785+.39;p.add('l','#5f9f46',Math.cos(a)*(r+.7),.25,Math.sin(a)*(r+.7),.24,.2,.24).add('l',['#ff6f91','#ffe26a','#ffffff'][i%3],Math.cos(a)*(r+.7),.46,Math.sin(a)*(r+.7),.13)}}
  if(l>=4)[-1,1].forEach(q=>p.add('c','#4a4a50',q*(r+.75),.9,.7,.05,1.6,.05).add('s','#ffe9a8',q*(r+.75),1.8,.7,.2));if(l>=5)p.add('t',c,0,t+1.75,0,r*.85,.8,r*.7).add('s',GOLD,0,t+2.25,0,.18).add('c',GOLD,0,.72,0,r+.04,.12,r+.04)},
 farm(p,l){const c=RF[l-1];/* 농장 한가운데(19, 80.5)를 기준으로 덧붙여요 */if(l>=2){for(let i=0;i<10;i++)p.add('b','#ffffff',-10+i*2.2,.55,9.35,.22,1.1,.1).add('l',['#ff6f91','#ffe26a','#c6a8ff'][i%3],-9+i*2.2,.35,9.7,.2).add('l','#5f9f46',-9+i*2.2,.16,9.7,.3,.16,.22)}
  if(l>=3){p.add('b','#bfe0c8',0,1.2,-6.9,3.2,1.9,2.2).add('r',c,0,2.7,-6.9,2.7,1.2,2.2).add('b','#4a3020',0,.85,-5.76,.8,1.1,.06);win(p,-1,1.45,-5.79,.5,.5);win(p,1,1.45,-5.79,.5,.5)}
  if(l>=4)p.add('b','#fff1d0',5.8,3.95,-6.5,2.4,1.6,1.9).add('r',c,5.8,5.2,-6.5,2.1,1,1.9).add('b',GL,5.8,4,-5.52,.7,.6,.06).add('c','#8fb8cc',8.6,2.6,-7.4,.8,1.5,.8).add('k','#5f86b8',8.6,3.7,-7.4,.95,.7,.95).add('c',WD,8.2,.95,-7.1,.08,1.9,.08).add('c',WD,9,.95,-7.7,.08,1.9,.08);
  if(l>=5){for(let k=0;k<5;k++)for(let i=0;i<=16;i++){const a=i/16*Math.PI,r=2.9-k*.2;p.add('l',['#ff6f6f','#ffb04f','#ffe05f','#6fcf7f','#6fb0f0'][k],-10.5,.6+Math.sin(a)*r,-.5+Math.cos(a)*r,.16,.17,.24)}for(let i=0;i<14;i++)p.add('t',['#ff6f91','#ffe26a','#6fcf9f','#6fb0f0'][i%4],-9.7+i*1.5,1.25,9.02,.22,.42,.05,Math.PI,0,0)}}};
function pstar(p,x,y,z){for(let i=0;i<5;i++){const a=i*1.2566+1.5708;p.add('k',GOLD,x+Math.cos(a)*.32,y+Math.sin(a)*.32,z,.2,.55,.08,0,0,a-1.5708)}p.add('s',GOLD,x,y,z,.26,.26,.1)}
const POS={house:[-9,-27,0],mill:[12,-27,0],barn:[24,-20,-Math.PI/2],well:[-25,1,0],farm:[19,80.5,0]};
let X=null;const mesh={};
F.build=ctx=>{X=ctx;F.load();const {T,hit}=ctx;
 const bl=ctx.pack();for(let i=0;i<4;i++){const r=i*Math.PI/2,cx=Math.cos(r),sy=Math.sin(r);bl.add('b',WD,cx*1.9,sy*1.9,0,3.8,.14,.1,0,0,r).add('b','#fffaf0',cx*2.2-sy*.4,sy*2.2+cx*.4,.02,2.9,.75,.05,0,0,r)}bl.add('s',WD,0,0,0,.28);ctx.Y.blades=ctx.put(bl,12,5.9,-25);
 BK.forEach(k=>raise(k));
 [['house',8.6,6,6.4,-9,3,-27],['mill',5,9,5,12,4.5,-27],['barn',8,6,9,24,3,-20],['well',3.6,4.4,3.6,-25,2.2,1],['farm',2.8,2.4,1.2,6.4,1.2,84.2]].forEach(([k,w,h,d,x,y,z])=>hit(w,h,d,x,y,z,{k:'up',b:k}));
 F.pop={}};
function raise(k){const l=F.lv(k),p=X.pack();MD[k](p,l);if(mesh[k])X.S.remove(mesh[k]);mesh[k]=null;if(p.items.length){const m=mesh[k]=X.put(p,POS[k][0],0,POS[k][1]);m.rotation.y=POS[k][2]}
 if(k==='mill'){const h=6+l*.8,w=2.45+l*.13;X.Y.blades.position.set(12,h*.82,-27+w*.72+.35);X.Y.blades.scale.setScalar(.92+l*.08)}
 if(k==='farm'&&X.Y.more)X.Y.more(l)}
F.sync=()=>{if(!X)return;const o=S?{...S.up}:{};F.load();BK.forEach(k=>{if(o[k]!==S.up[k])raise(k)});chip()};
F.anim=dt=>{Object.keys(F.pop||{}).forEach(k=>{const v=F.pop[k]=Math.max(0,F.pop[k]-dt*1.3),m=mesh[k];if(m){const s=1+Math.sin(v*9)*v*.09;m.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s))}if(!v)delete F.pop[k]})};
const pic={};F.pic=(k,l)=>{const id=k+l;if(pic[id])return pic[id];const p=X.pack();MD[k](p,l);if(k==='farm'){p.add('b','#8fc063',0,-.1,0,21,.2,18);p.add('b','#e6b45a',5.8,1.35,-6.5,3.6,2,2.6).add('r','#c9583f',5.8,2.95,-6.5,3,1.3,2.5).add('b','#cfe3f0',-5.8,1,-6.3,3,1.4,1.8).add('r','#5f86b8',-5.8,2.15,-6.3,2.5,.9,1.8).add('c','#6fbce0',-5,.03,3.5,2.5,.04,2.5)}
 const m=new X.T.Mesh(p.geom(),X.vm);const [d,y]={house:[26+l*1.4,3.2+l*.3],mill:[24+l*1.6,4.4+l*.45],barn:[24+l*1.6,2.8+l*.15],well:[11.5+l*.8,2+l*.1],farm:[46,1.2]}[k];if(k==='mill'){const b=X.Y.blades.clone(),h=6+l*.8,w=2.45+l*.13;b.position.set(0,h*.82,w*.72+.35);b.rotation.z=.5;b.scale.setScalar(.92+l*.08);m.add(b)}return pic[id]=X.Y.shoot(m,[d*.42,y+d*.34,d*.84],[0,y,0],280,210)};

/* ---------- 화면 ---------- */
const WH='<svg class="wh" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V9" fill="none" stroke="#b98a2a" stroke-width="2" stroke-linecap="round"/><g fill="#f2c46d" stroke="#b98a2a" stroke-width=".8"><ellipse cx="12" cy="4.500" rx="2" ry="3.200"/><ellipse cx="8.400" cy="8.300" rx="1.900" ry="3" transform="rotate(-32 8.400 8.300)"/><ellipse cx="15.600" cy="8.300" rx="1.900" ry="3" transform="rotate(32 15.600 8.300)"/><ellipse cx="8.400" cy="13" rx="1.900" ry="3" transform="rotate(-32 8.400 13)"/><ellipse cx="15.600" cy="13" rx="1.900" ry="3" transform="rotate(32 15.600 13)"/></g></svg>';
const css=document.createElement('style');css.textContent=`
.wh{width:22px;height:22px;flex:none;vertical-align:-5px}
#gdGold{pointer-events:auto;justify-self:start;display:flex;align-items:center;gap:5px;min-height:44px;padding:0 13px 0 8px;border:1px solid rgba(242,210,138,.6);border-radius:13px;background:rgba(20,27,44,.9);color:var(--gold2);font:700 16px "Gowun Dodum",sans-serif;font-variant-numeric:tabular-nums;text-shadow:none}body:not(.iny) #gdGold{display:none}
.gdt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 10px}.gdt button{min-height:44px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--mute);font:700 15px "Gowun Dodum",sans-serif}.gdt .on{background:var(--card);color:var(--gold2);border-color:var(--gold)}
.gdw{display:flex;align-items:center;gap:7px;margin:0 2px 10px;font-size:15px;color:var(--ink)}.gdw b{font-size:20px;color:var(--gold2);font-variant-numeric:tabular-nums}.gdw .wh{width:26px;height:26px}
#gdPop .gdall{width:100%;min-height:50px;margin:0 0 12px;border:0;border-radius:14px;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;font:700 16.5px "Gowun Dodum",sans-serif}#gdPop .gdall:disabled{background:#2a3350;color:#8f8a7e}
#gdPop .gdl.ex img{width:46px;height:46px;object-fit:contain}#gdPop .gdl.up button.gdz img{width:84px;height:63px;object-fit:contain;border-radius:10px;background:rgba(143,192,99,.25)}#gdPop .gdl.up small{white-space:normal;line-height:1.4}.gdz em{flex:none;font-style:normal;display:flex;align-items:center;gap:3px;color:var(--gold2);font-size:15px}
.gdu{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px;text-align:center}.gdu figure{margin:0;border:1px solid var(--line);border-radius:14px;padding:6px;background:var(--card);font-size:14px;color:var(--ink)}.gdu.one{grid-template-columns:1fr;justify-items:center}.gdu img{width:100%;max-width:230px;border-radius:10px;background:linear-gradient(#cdeaf7,#a9d58a);display:block;margin:0 auto 5px}.gdu figcaption small{display:block;color:var(--mute);line-height:1.4;font-size:13px;word-break:keep-all}.gdu .nx{border-color:var(--gold)}.gdu .nx small{color:var(--gold2)}
`;document.head.appendChild(css);
const num=n=>n.toLocaleString('ko-KR'),toast=s=>DSD.toast(s);
function chip(){const e=$('gdGold');if(!e||!X)return;const t=num(F.gold());if(e.dataset.v!==t){e.dataset.v=t;e.innerHTML=WH+t;e.setAttribute('aria-label','이삭 '+t+'개')}}F.chip=chip;
const ui=()=>DSD_GARDEN.ui,tabs=on=>`<div class="gdt">${[['ex','교환'],['up','업그레이드'],['log','수확 소품']].map(([k,n])=>`<button type="button" data-t="${k}"${k===on?' class="on"':''}>${n}</button>`).join('')}</div>`,wallet=()=>`<div class="gdw">${WH}가진 이삭 <b>${num(F.gold())}</b></div>`;
const bind=pop=>{pop.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>({ex:F.openEx,up:F.openUps,log:()=>DSD_GARDEN.basket()})[b.dataset.t]())};
F.tabs=tabs;F.bind=()=>bind($('gdPop'));
F.openEx=()=>{F.load();const c=crops(),f=fishes(),t=sum(c)+sum(f),C=DSD_GARDEN.CROPS,L=DSD_FISH.LIST;
 const row=(id,img,n,q)=>`<div><img alt="" src="${img}"><span>${n} ${num(q.n)}개<small>하나에 이삭 ${q.p}</small></span><button type="button" data-x="${id}" aria-label="${n} 교환">교환 +${num(q.n*q.p)}</button></div>`;
 ui().open({k:'gold'},ui().head('이삭')+tabs('ex')+wallet()+`<button type="button" class="gdall" id="gdAllX"${t?'':' disabled'}>${t?`모두 교환하기 +${num(t)}`:'지금은 교환할 것이 없어요'}</button>`+(c.length?`<h4 class="gdh">작물</h4><button type="button" class="svrow" data-x="crops">작물만 모두 교환 +${num(sum(c))}</button><div class="gdl ex">${c.map(q=>row('c:'+q.k,DSD_GARDEN.Y.icon(q.k),C[q.k].n,q)).join('')}</div>`:'')+(f.length?`<h4 class="gdh">물고기</h4><button type="button" class="svrow" data-x="fish">물고기만 모두 교환 +${num(sum(f))}</button><div class="gdl ex">${f.map(q=>row('f:'+q.i,DSD_FISH.icon(q.i),L[q.i][0],q)).join('')}</div>`:'')+'<p>작물을 수확하거나 물고기를 낚으면 여기에 모여요. 교환해도 수확 소품과 도감 기록은 그대로 남아요.</p>');
 const pop=$('gdPop');bind(pop);$('gdAllX').onclick=()=>swap('all');pop.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>swap(b.dataset.x))};
function trade(id){F.load();const a=F.gold();crops().forEach(q=>{if(id==='all'||id==='crops'||id==='c:'+q.k)S.x[q.k]=(S.x[q.k]|0)+q.n});fishes().forEach(q=>{if(id==='all'||id==='fish'||id==='f:'+q.i)S.fx[q.i]=(S.fx[q.i]|0)+q.n});store();return F.gold()-a}
F.trade=trade;
/* 매니저가 쓰는 기능: 오늘 담은 물고기 수 맞추기 · 가장 싼 건물부터 올리기 */
F.fishSet=n=>{F.load();if(n>S.fd.n){S.fd.n=n;store()}};
F.upAuto=()=>{F.load();const o=[];for(let i=0;i<20;i++){const k=BK.filter(k=>B[k].cost[S.up[k]-1]).sort((a,b)=>B[a].cost[S.up[a]-1]-B[b].cost[S.up[b]-1])[0];if(!k||F.gold()<B[k].cost[S.up[k]-1])break;S.up[k]++;o.push(B[k].n+' '+S.up[k]+'단계');store();if(X){raise(k);F.pop[k]=1}}return o};
function swap(id){const v=trade(id);if(v>0)toast(`이삭 ${num(v)}개로 바꿨어요`);const y=$('gdPop').scrollTop;F.openEx();$('gdPop').scrollTop=y}
F.openUps=()=>{F.load();const g=F.gold();ui().open({k:'gold'},ui().head('이삭')+tabs('up')+wallet()+`<div class="gdl up">${BK.map(k=>{const l=S.up[k],c=B[k].cost[l-1];return`<button type="button" class="gdz${c&&g>=c?' ok':''}" data-b="${k}"><img alt="" src="${F.pic(k,l)}"><span>${B[k].n} ${l}단계<small>${B[k].t(B[k].v[l-1])}</small></span><em>${c?WH+num(c):'최고'}</em></button>`}).join('')}</div>`+(window.DSD_ALL?'<div class="gdr"><button type="button" class="sm" id="gdAdm">관리자: 이삭 50,000 받기</button></div>':''));
 const pop=$('gdPop');bind(pop);pop.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>F.openB(b.dataset.b));if($('gdAdm'))$('gdAdm').onclick=()=>{F.load();S.g+=5e4;store();F.openUps()}};
F.openB=k=>{F.load();const l=S.up[k],q=B[k],c=q.cost[l-1],g=F.gold(),fig=(n,x)=>`<figure class="${x}"><img alt="" src="${F.pic(k,n)}"><figcaption>${n}단계<small>${q.t(q.v[n-1])}</small></figcaption></figure>`;
 ui().open({k:'bld',b:k},ui().head(q.n+' '+l+'단계')+wallet()+`<div class="gdu${c?'':' one'}">${fig(l,'')}${c?fig(l+1,'nx'):''}</div>`+(c?`<button type="button" class="gdall" id="gdBuy"${g>=c?'':' disabled'}>${g>=c?`이삭 ${num(c)}개로 올리기`:`이삭 ${num(c-g)}개가 더 필요해요`}</button>`:'<p>가장 높은 단계예요. 정성껏 돌봐 주셔서 고마워요.</p>')+`<div class="gdr"><button type="button" id="gdBx">교환하러 가기</button><button type="button" id="gdBu">모든 건물 보기</button></div>`);
 $('gdBx').onclick=F.openEx;$('gdBu').onclick=F.openUps;if($('gdBuy'))$('gdBuy').onclick=()=>{F.load();const n=S.up[k],z=q.cost[n-1];if(!z||F.gold()<z){F.openB(k);return}S.up[k]=n+1;store();raise(k);F.pop[k]=1;DSD_GARDEN.close();DSD_GARDEN.Y.sync();if(DSD_GARDEN.fx)for(let i=0;i<4;i++)DSD_GARDEN.fx(POS[k][0]+(i-1.5)*2,2+i%2*2,POS[k][1]+2,8);toast(`${q.n}이 ${n+1}단계가 됐어요`.replace(/(차|고|집|물|장)이/,(m,w)=>w+('차고'.includes(w)?'가':'이')));if(window.DSD_SAVE)DSD_SAVE.got('up')}};
/* 저장 계정에서 두 기기 기록 합치기 */
F.merge=(a,b)=>{const o=v=>v&&typeof v==='object'?v:{},mx=(x,y)=>{x=o(x);y=o(y);const r={};Object.keys({...x,...y}).forEach(k=>r[k]=Math.max(int(x[k]),int(y[k])));return r};a=o(a);b=o(b);const n=int(a.g)>=int(b.g)?a:b,fa=o(a.fd),fb=o(b.fd);return{x:mx(a.x,b.x),fx:mx(a.fx,b.fx),up:mx(a.up,b.up),g:int(n.g),gd:String(n.gd||''),fd:fa.d===fb.d?{d:fa.d||'',n:Math.max(int(fa.n),int(fb.n))}:fa.d?fa:fb}};
})();
