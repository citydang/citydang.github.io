/* 도심당 · 연못 낚시 — 내 텃밭의 연못에서 민물고기 50종을 만나요
   무료예요. 한 번 시작하면 던지고 낚는 일이 저절로 이어져요. 하루에 담을 수 있는 만큼은 어망에 담아 이삭으로 바꾸고, 그 뒤에는 도감에만 남겨요. */
(()=>{
/* [이름, 모양, 등 색, 배 색, 무늬, 무늬 색, 가장 작은 cm, 가장 큰 cm]
   모양: d 납작하고 높은 몸 · m 보통 · s 날씬함 · l 길쭉함(미꾸라지·장어) · c 수염 있는 메기 모양 · g 머리가 큰 바닥 물고기
   무늬: v 세로 띠 · h 옆줄 · s 점무늬 · n 없음
   모두 같은 확률(1/50)이에요. 순서는 도감 번호라 바꾸지 마세요 */
const LIST=[
['붕어','d','#8a7a3a','#e6d79a','n','',12,40],['잉어','m','#a07a34','#f0d48c','s','#6e5220',30,100],['메기','c','#4a4a3c','#d8d0b0','n','',30,100],['쏘가리','m','#b08a2e','#f0dfa0','s','#3a2c14',20,60],['피라미','s','#5f8fa0','#e8f4f4','v','#ff8a6a',8,17],
['갈겨니','s','#5a7a5a','#f2e6a0','h','#2c4468',10,20],['누치','s','#8a9698','#f0f0e8','n','',20,60],['참마자','s','#a89468','#f0e8d0','s','#5a4a2e',12,22],['모래무지','s','#c0a874','#f6efdc','s','#6e5a38',10,25],['돌고기','s','#5a4a38','#e4d2a8','h','#2a1e14',8,15],
['버들치','s','#7a7448','#ece2b4','s','#4a4428',7,15],['각시붕어','d','#5a8a8a','#ffb8a0','h','#3aa0d0',3,5],['납자루','d','#5f8a7a','#f4e0c0','h','#4fc0b0',5,10],['떡납줄갱이','d','#8a9a6a','#f4ecd0','h','#3f8f8f',4,6],['큰납지리','d','#7a9a9a','#f0ecdc','h','#4f9fc0',7,15],
['줄납자루','d','#5a7f9a','#f0e4c4','h','#2f6fb0',5,10],['칼납자루','d','#5a4f34','#e8c870','n','',5,9],['묵납자루','d','#3a4438','#d8b84a','n','',5,8],['흰줄납줄개','d','#6a8fa8','#ffc8b8','h','#6fd0e8',5,8],['참붕어','s','#7a7a5a','#ece8d0','h','#3a3a34',6,11],
['몰개','s','#9aa07a','#f4f2e0','h','#6a7a58',6,10],['긴몰개','s','#a0a888','#f4f4e8','h','#5f7f7f',6,10],['쉬리','s','#4a5a9a','#fff0d8','h','#ff8f2a',8,13],['배가사리','s','#5a5a3a','#e8d8a8','v','#2e2e1e',8,14],['돌마자','s','#a08a60','#f0e4cc','s','#4a3a24',5,10],
['꾸구리','g','#8a6a3a','#f0dca8','v','#4a3418',6,10],['어름치','s','#8a8a70','#f4f0e0','s','#1e1e1e',20,40],['끄리','s','#5a7a98','#f0f4f4','h','#a0c0d8',20,40],['강준치','s','#8aa0a8','#f8fafa','n','',30,90],['살치','s','#7a96a0','#f4f8f8','n','',10,20],
['치리','s','#7a9a9a','#f4f8f4','n','',10,22],['백조어','m','#8a9a9a','#f6f8f8','n','',15,30],['눈불개','m','#8a9058','#f0ecc8','s','#5a6034',20,50],['황어','s','#7a6a3a','#ffd08a','h','#e8482a',20,45],['미꾸라지','l','#7a6238','#e8c888','s','#3a2c18',10,20],
['미꾸리','l','#6a5a3a','#f0d090','s','#33281a',10,17],['종개','l','#a08a58','#f0e2bc','s','#54421f',10,20],['참종개','l','#c0a868','#f8f0d8','v','#5a4420',7,15],['동자개','c','#7a6a28','#f4dc78','v','#3a3214',10,25],['대농갱이','c','#7a6a4a','#e8d8a8','n','',15,40],
['퉁가리','c','#b06a34','#f4d098','n','',6,14],['자가사리','c','#9a5a30','#f0c890','n','',5,14],['빙어','s','#a8c0b8','#fafcfa','h','#d0e8f0',8,15],['은어','s','#6a7a4a','#fff0b8','s','#f0c040',12,28],['산천어','m','#6a7a58','#f8ecd8','v','#3a5f80',15,30],
['열목어','m','#8a6a4a','#f4e4d0','s','#7a2a2a',30,70],['꺽지','m','#6a6a34','#e4dca0','v','#33331a',10,25],['동사리','g','#7a5a34','#e8d0a0','v','#3a2814',8,15],['가물치','l','#4a4a34','#e8e0c0','s','#22221a',30,85],['뱀장어','l','#4a5038','#f0e8b8','n','',35,90]];
const $=i=>document.getElementById(i),C={x:-17,z:28,r:7},STAND=[-13.6,35.6];
const FI=window.DSD_FISH={LIST,on:false,STAND,C};
const K='chapel.fish';
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}const o=d&&typeof d.s==='object'&&d.s?d.s:{},s={};LIST.forEach((_,i)=>{const q=o[i];if(q&&q.n>0)s[i]={n:q.n|0,cm:+q.cm||0,k:q.k==null?q.n|0:q.k|0}});return{s}}
const store=d=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}if(window.DSD_RANK)DSD_RANK.fishSoon()};
const pick=()=>Math.floor(Math.random()*LIST.length); /* 50종 모두 같은 확률 */
/* 매니저가 낚은 물고기 n마리를 도감과 어망에 넣기 */
FI.addMany=n=>{if(n<1)return 0;const d=load();let nw=0;for(let q=0;q<n;q++){const i=pick(),a=LIST[i][6],b=LIST[i][7],cm=Math.round((a+Math.random()*(b-a))*10)/10,o=d.s[i];if(!o)nw++;d.s[i]={n:(o?o.n:0)+1,cm:Math.max(cm,o?o.cm:0),k:(o?o.k:0)+1}}store(d);return nw};
FI.known=()=>Object.keys(load().s).length;FI._t={load,pick};

/* ---------- 연못 만들기 ---------- */
let X=null;const fish=[];
FI.build=ctx=>{X=ctx;const {T,S,canvasTex,R,pack,put,vm,Y}=ctx;
 /* 바닥: 모래와 자갈, 가운데로 갈수록 깊어요 */
 const bed=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#a8966a';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const q=R();x.fillStyle=`hsl(${q<.3?200:34},${q<.3?8:22+R()*14}%,${38+R()*26}%)`;x.beginPath();x.ellipse(R()*w,R()*h,2+R()*7,2+R()*5,R()*3,0,7);x.fill()}
  const g=x.createRadialGradient(w/2,h/2,30,w/2,h/2,w/2);g.addColorStop(0,'rgba(20,92,116,.74)');g.addColorStop(.65,'rgba(36,124,144,.5)');g.addColorStop(1,'rgba(70,150,160,.22)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const bg=new T.LatheGeometry([[0,-1.6],[3,-1.5],[5,-1.15],[6.3,-.6],[6.95,-.1],[7.1,.03]].map(p=>new T.Vector2(p[0],p[1])),40),bp=bg.attributes.position,bu=bg.attributes.uv;for(let i=0;i<bp.count;i++)bu.setXY(i,.5+bp.getX(i)/14.4,.5+bp.getZ(i)/14.4);
 const bm=new T.Mesh(bg,new T.MeshLambertMaterial({map:bed,side:T.DoubleSide}));bm.position.set(C.x,0,C.z);bm.receiveShadow=true;S.add(bm);
 {const p=pack();for(let i=0;i<26;i++){const a=R()*6.283,r=3.2+R()*3,x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r,y=-1.45+Math.max(0,r-3)*.28;for(let k=0;k<4;k++)p.add('k',['#4f8f4a','#6fae52','#3f7f5a'][i%3],x+(R()-.5)*.35,y+.28,z+(R()-.5)*.35,.06,.5+R()*.35,.06,(R()-.5)*.5,0,(R()-.5)*.5);if(i%3===0)p.add('s',['#a9a294','#8f9a9a'][i%2],x+.5,y+.05,z,.3,.18,.25)}put(p)}
 /* 투명한 물과 일렁이는 빛 */
 const w=new T.Mesh(new T.CircleGeometry(6.98,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#7fd0ea',transparent:true,opacity:.24,roughness:.06,metalness:.05,depthWrite:false}));w.position.set(C.x,-.12,C.z);w.renderOrder=2;S.add(w);
 const ca=canvasTex(256,256,(x,W,H)=>{x.clearRect(0,0,W,H);x.lineCap='round';const P=[];for(let i=0;i<34;i++)P.push([R()*W,R()*H,14+R()*22,R()*6]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)P.forEach(([px,py,r,o],i)=>{x.strokeStyle=`rgba(255,255,255,${.35+i%3*.2})`;x.lineWidth=1.5+i%3;x.beginPath();for(let k=0;k<=10;k++){const t=k/10*6.283,q=r*(1+.28*Math.sin(t*3+o)),X1=px+a*W+Math.cos(t)*q,Y1=py+b*H+Math.sin(t)*q;k?x.lineTo(X1,Y1):x.moveTo(X1,Y1)}x.stroke()})});
 ca.wrapS=ca.wrapT=T.RepeatWrapping;const lay=[];[[2.2,.085,-.1],[1.5,.07,-.95]].forEach(([rp,op,y])=>{const t=ca.clone();t.needsUpdate=true;t.repeat.set(rp,rp);const m=new T.Mesh(new T.CircleGeometry(y>-.5?6.95:5.4,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(C.x,y,C.z);m.renderOrder=3;S.add(m);lay.push(t)});
 /* 연못에는 50종이 한 마리씩, 모두 다르게 살아요 */
 for(let i=0;i<LIST.length;i++)fish.push(spawn(i,true));
 /* 끌어올릴 때는 누구인지 모르게 까만 그림자와 물음표만 보여요 */
 const sh=new T.Group(),sp=parts(3),dk=new T.MeshBasicMaterial({color:'#14283c'}),sb=new T.Mesh(sp.b,dk),sl=new T.Mesh(sp.t,dk);sl.position.z=sp.z;sh.add(sb,sl);sh.tail=sl;sh.scale.setScalar(1.9);sh.visible=false;S.add(sh);
 const qm=new T.Sprite(new T.SpriteMaterial({map:canvasTex(128,128,x=>{x.clearRect(0,0,128,128);x.font='700 104px "Gowun Dodum",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#14283c';x.strokeText('?',64,68);x.fillStyle='#ffd76a';x.fillText('?',64,68)}),transparent:true,depthTest:false}));qm.scale.set(1.25,1.25,1);qm.renderOrder=9;qm.visible=false;S.add(qm);
 /* 낚싯대 · 줄 · 찌 */
 const rod=new T.Group();const st=new T.Mesh(new T.CylinderGeometry(.022,.055,4.4,8).translate(0,2.2,0).rotateX(-1.05),new T.MeshStandardMaterial({color:'#8a5a34',roughness:.6}));st.castShadow=true;rod.add(st);rod.position.set(STAND[0]-.42,.75,STAND[1]-.5);rod.rotation.y=.42;rod.visible=false;S.add(rod);
 const bob=new T.Group(),mk=(g,c,y)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.4}));m.position.y=y;m.castShadow=true;bob.add(m)};mk(new T.SphereGeometry(.17,12,10),'#ff4a3a',.1);mk(new T.SphereGeometry(.16,12,10),'#ffffff',-.02);mk(new T.CylinderGeometry(.02,.02,.4,6),'#ffd23f',.34);bob.visible=false;S.add(bob);
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array(9*3),3));const line=new T.Line(lg,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.85}));line.frustumCulled=false;line.visible=false;S.add(line);
 const rg=new T.Mesh(new T.RingGeometry(.86,1,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));rg.renderOrder=4;S.add(rg);
 Object.assign(X,{rod,bob,line,rg,lay,sh,qm,tip:new T.Vector3()})};
/* 물고기 모양 */
const gc={};
function parts(i){if(gc[i])return gc[i];const [,sh,top,bel,pt,pc]=LIST[i],p=X.pack(),t=X.pack(),D={d:[.13,.27,.36],m:[.14,.18,.4],s:[.105,.135,.42],l:[.075,.08,.46],c:[.15,.12,.38],g:[.15,.12,.36]}[sh],[w,h,l]=D;
 p.add('s',top,0,h*.12,0,w,h*.9,l).add('s',bel,0,-h*.22,.02,w*.94,h*.78,l*.94);
 if(sh==='c'||sh==='g')p.add('s',top,0,h*.05,l*.55,w*1.25,h*.85,l*.42).add('s',bel,0,-h*.25,l*.55,w*1.18,h*.7,l*.4);
 [-1,1].forEach(q=>p.add('l','#ffffff',q*w*.82,h*.2,l*.68,.034).add('l','#14181c',q*w*1.0,h*.22,l*.7,.022));
 if(sh==='c')[-1,1].forEach(q=>p.add('c',top,q*(w+.1),-.02,l*.98,.008,.26,.008,.35,0,q*1.1).add('c',top,q*(w+.03),-.06,l*1.05,.007,.18,.007,.7,0,q*.6));
 if(sh==='l')[-1,1].forEach(q=>p.add('c',top,q*.05,-.05,l*1.04,.006,.09,.006,1,0,q*.6));
 const fin=X.jit(top,.12);
 if(sh==='l')p.add('b',fin,0,h*1.05,-l*.25,.012,.05,l*1.1);else p.add('k',fin,0,h*1.02,-l*.02,.014,h*.75,l*.34,-.35);
 [-1,1].forEach(q=>p.add('l',fin,q*(w+.05),-h*.25,l*.35,.085,.012,.05,0,q*.6,-q*.35).add('l',fin,q*w*.7,-h*.6,-l*.25,.06,.012,.045,0,q*.6,-q*.6));
 if(pt==='v')for(let k=0;k<6;k++){const z=l*(.5-k*.22),e=Math.sqrt(Math.max(.05,1-(z/l)**2));p.add('s',pc,0,h*.16,z,w*e*1.05,h*e*.9,.022)}
 if(pt==='h')[-1,1].forEach(q=>p.add('s',pc,q*w*.5,h*.1,0,w*.58,h*.16,l*.86));
 if(pt==='s')for(let k=0;k<16;k++){const z=l*(.7-(k%8)*.19),e=Math.sqrt(Math.max(.05,1-(z/l)**2)),q=k<8?-1:1,a=.5+(k*37%10)/14;p.add('l',pc,q*Math.sin(a)*w*e*.96,h*.12+Math.cos(a)*h*e*.84,z,.024,.018,.026)}
 if(sh==='l')t.add('s',top,0,0,-.05,.05,.075,.14);else t.add('s',top,0,0,.02,w*.42,h*.4,.09).add('k',fin,0,h*.38,-.09,.014,.2,h*.32,-.95).add('k',fin,0,-h*.38,-.09,.014,.2,h*.32,-2.2);
 return gc[i]={b:p.geom(),t:t.geom(),z:-l*.94}}
function model(i){const {T,vm}=X,g=new T.Group(),q=parts(i),b=new T.Mesh(q.b,vm),t=new T.Mesh(q.t,vm);t.position.z=q.z;g.add(b,t);g.tail=t;return g}
const size=i=>Math.min(1.95,.92+LIST[i][7]*.0108);
function spawn(i,any){const g=model(i),a=Math.random()*6.283,r=any?Math.sqrt(Math.random())*5.4:5.4;g.scale.setScalar(size(i));X.S.add(g);const f={i,g,x:C.x+Math.cos(a)*r,z:C.z+Math.sin(a)*r,y:-.36-Math.random()*.85,h:Math.random()*6.283,v:.5+Math.random()*.6,p:Math.random()*6,w:0,k:any?1:0};return f}
/* 헤엄치기 */
function swim(f,t,dt){let sp=f.v,want=f.want;const dx=f.x-C.x,dz=f.z-C.z,d=Math.hypot(dx,dz);
 if(f.go){const a=f.go.a+t*f.go.s,gx=B.x+Math.cos(a)*f.go.r,gz=B.z+Math.sin(a)*f.go.r;want=Math.atan2(gx-f.x,gz-f.z);const q=Math.hypot(gx-f.x,gz-f.z);sp=q>1.2?2:q>.4?1:.45}
 else if(f.run>0){f.run-=dt;sp=3.2}
 else{if((f.w-=dt)<0){f.w=1.5+Math.random()*3;f.want=f.h+(Math.random()-.5)*2.4;f.v=.35+Math.random()*.9;want=f.want}if(d>4.9)want=f.want=Math.atan2(-dx,-dz)+Math.sin(f.p)*.6}
 if(want!=null){let q=want-f.h;q=Math.atan2(Math.sin(q),Math.cos(q));f.h+=q*Math.min(1,dt*(f.go?4:f.run>0?5:1.8))}
 f.x+=Math.sin(f.h)*sp*dt;f.z+=Math.cos(f.h)*sp*dt;const e=Math.hypot(f.x-C.x,f.z-C.z);if(e>5.7){f.x=C.x+(f.x-C.x)*5.7/e;f.z=C.z+(f.z-C.z)*5.7/e}
 f.k=Math.min(1,f.k+dt);const lim=-1.35+Math.max(0,e-3)*.26;f.p+=dt*(3+sp*5);f.g.position.set(f.x,Math.max(lim,f.y+Math.sin(t*.8+f.w)*.03),f.z);f.g.rotation.y=f.h+Math.sin(f.p)*.09;f.g.tail.rotation.y=Math.sin(f.p-.9)*.55;f.g.scale.setScalar(size(f.i)*f.k)}

/* ---------- 낚시 진행 ---------- */
let st='idle',tm=0,crowd=0,B={x:0,z:0,y:0},ring=0,card=null,ripple=0;
const say=(s,c)=>{const e=$('fsMsg');if(e.textContent!==s)e.textContent=s;e.className=c||''};
const btn=(s,c)=>{const e=$('fsGo');if(e.textContent!==s)e.textContent=s;e.className=c||''};
let play=true,gap=.8,got=0;
function state(s){st=s;tm=0;btn(play?'잠시 멈춤':'다시 시작',play?'':'go');
 if(s==='idle'){if(!play)say('낚시를 멈췄어요');else if(gap<1)say('낚싯대를 준비하고 있어요')}
 if(s==='cast')say('휙! 낚싯대를 던졌어요');
 if(s==='wait')say('물고기를 기다리고 있어요');
 if(s==='bite')say('물었어요! 누구일까요?','hot');
 if(s==='reel')say('끌어올리는 중이에요')}
function cast(){const a=Math.PI*(1+Math.random()),r=1+Math.random()*3;B.x=C.x+Math.cos(a)*r*.9+1;B.z=C.z-Math.sin(a)*r*.5;fish.forEach(f=>f.go=null);crowd=0;X.bt=2.6+Math.random()*3.6;ripple=0;state('cast')}
/* 멈춤 · 다시 시작 */
function toggle(){play=!play;if(!play&&(st==='wait'||st==='cast')){scare();X.bob.visible=false;state('idle')}else state(st);if(play&&st==='idle'){gap=.5;tm=0}}
function scare(){fish.forEach(f=>{if(f.go){f.go=null;f.run=.9+Math.random()*.9;f.want=Math.atan2(f.x-B.x,f.z-B.z)+(Math.random()-.5)*1.2}});crowd=0;if(X){X.sh.visible=X.qm.visible=false}}
/* 가까이 있던 예닐곱 마리가 미끼를 살피러 와요. 이 중 누가 물었는지, 아니면 다른 물고기인지는 아무도 몰라요 */
function gather(){crowd=1;const n=6+Math.floor(Math.random()*3);fish.map(f=>[Math.hypot(f.x-B.x,f.z-B.z)+Math.random()*2.5,f]).sort((a,b)=>a[0]-b[0]).slice(0,n).forEach(([,f],k)=>f.go={a:k/n*6.283+Math.random()*.5,r:.45+Math.random()*.65,s:(Math.random()<.5?-1:1)*(.5+Math.random()*.6)})}
FI.tap=()=>{};
/* 무엇이 낚였는지는 다 끌어올린 순간에 50종 가운데 똑같은 확률로 정해져요 */
function done(){const FA=window.DSD_FARM,i=pick(),[n,,,,,,a,b]=LIST[i],cm=Math.round((a+Math.random()*(b-a))*10)/10,d=load(),o=d.s[i],nw=!o,best=o&&cm>o.cm,keep=FA.fishRoom()>0;d.s[i]={n:(o?o.n:0)+1,cm:Math.max(cm,o?o.cm:0),k:(o?o.k:0)+(keep?1:0)};store(d);if(keep)FA.fishIn();got++;
 {const q=fish.findIndex(f=>f.i===i);X.S.remove(fish[q].g);fish[q]=spawn(i)}X.bob.visible=X.sh.visible=X.qm.visible=false;gap=nw?2.4:1.5;state('idle');const [t,m]=FA.today();
 say(keep?`오늘 ${t} / ${m}마리 담았어요`:'오늘 어망이 가득 찼어요. 지금부터는 도감에만 남겨요');
 const e=$('fsCard');e.className=nw?'nw':'';e.innerHTML=`<img alt="" src="${icon(i)}"><span><small>${nw?'새로 만난 물고기':best?'가장 큰 기록':'낚았어요'}</small><b>${n} <em>${cm}cm</em></b><small class="p">${keep?`어망에 담음 · 이삭 ${FA.fishPrice(i)}`:'놓아줌'} · 도감 ${Object.keys(d.s).length}/${LIST.length}</small></span>`;e.hidden=false;clearTimeout(X.ct);X.ct=setTimeout(()=>{e.hidden=true},nw?3600:2600);if(X.fx)X.fx(STAND[0],1.6,STAND[1]-1,12);if(window.DSD_SAVE)DSD_SAVE.got('fish')}
/* 도감 그림 */
const ic={};function icon(i){if(ic[i])return ic[i];const g=model(i);g.rotation.y=.12;const s=LIST[i][1]==='l'?1.02:1.08;g.scale.setScalar(s);return ic[i]=X.Y.shoot(g,[1.75,.75,.35],[0,-.01,-.05],256,150)}
FI.icon=icon;
FI.book=()=>{const d=load().s,k=Object.keys(d).length,U=window.DSD_GARDEN.ui;U.open({k:'fish'},U.head('민물고기 도감')+`<p>${k} / ${LIST.length}종을 만났어요. 50종 모두 만날 확률이 같아요.</p><div class="gdg g3 fsb">${LIST.map((f,i)=>d[i]?`<div><img alt="" src="${icon(i)}">${f[0]}<small>최고 ${d[i].cm}cm · ${d[i].n}번</small></div>`:`<div class="no"><i>?</i>${i+1}번<small>아직 못 만났어요</small></div>`).join('')}</div>`)};

FI.anim=(t,dt)=>{if(!X)return;X.lay[0].offset.set(t*.013,Math.sin(t*.2)*.05);X.lay[1].offset.set(-t*.009,t*.007);fish.forEach(f=>swim(f,t,dt));
 if(ring>0){ring=Math.max(0,ring-dt*.9);X.rg.position.set(B.x,-.09,B.z);X.rg.scale.setScalar(.3+(1-ring)*1.7);X.rg.material.opacity=ring*.75}else X.rg.material.opacity=0;
 if(!FI.on)return;tm+=dt;if(st==='idle'&&play&&tm>gap)cast();const bb=X.bob,T=X.T;
 X.rod.updateMatrixWorld();X.tip.set(0,4.4*Math.cos(1.05),-4.4*Math.sin(1.05)).applyMatrix4(X.rod.matrixWorld);const lift=st==='reel'?Math.min(.5,tm):st==='cast'?-Math.sin(Math.min(1,tm/.7)*Math.PI)*.45:st==='bite'?-.12+Math.sin(t*30)*.03:0;X.rod.rotation.x+=(lift-X.rod.rotation.x)*Math.min(1,dt*14);
 if(st==='cast'){const k=Math.min(1,tm/.75);bb.visible=true;bb.position.set(X.tip.x+(B.x-X.tip.x)*k,X.tip.y+(-.1-X.tip.y)*k+Math.sin(k*Math.PI)*1.5,X.tip.z+(B.z-X.tip.z)*k);if(k>=1){ring=1;state('wait')}}
 else if(st==='wait'){const left=X.bt-tm;bb.position.set(B.x,-.1+Math.sin(t*2.4)*.03,B.z);if(left<2.6&&!crowd)gather();if(left<1.1&&(ripple-=dt)<0){ripple=.42;ring=.6;bb.position.y-=.09}if(left<0){ring=1;state('bite')}}
 else if(st==='bite'){bb.position.set(B.x+Math.sin(t*23)*.05,-.42+Math.sin(t*17)*.06,B.z);if((ripple-=dt)<0){ripple=.3;ring=1}if(tm>.8){scare();ring=1;state('reel')}}
 else if(st==='reel'){const k=Math.min(1,tm/1.1),e=k*k*(3-2*k);bb.position.set(B.x+(STAND[0]-.4-B.x)*e,-.2+e*1.7+Math.sin(k*Math.PI)*1.1,B.z+(STAND[1]-1.3-B.z)*e);const g=X.sh;g.visible=X.qm.visible=true;X.qm.position.set(bb.position.x,bb.position.y+.55,bb.position.z);g.position.set(bb.position.x,bb.position.y-.55,bb.position.z);g.rotation.set(-1.1*e+Math.sin(t*22)*.12,.6,Math.sin(t*26)*.3);g.tail.rotation.y=Math.sin(t*34)*.8;if(k>=1)done()}
 const L=bb.visible;X.line.visible=L;if(L){const a=X.line.geometry.attributes.position,s=st==='bite'||st==='reel'?0:.5;for(let i=0;i<9;i++){const k=i/8;a.setXYZ(i,X.tip.x+(bb.position.x-X.tip.x)*k,X.tip.y+(bb.position.y+.4-X.tip.y)*k-Math.sin(k*Math.PI)*s,X.tip.z+(bb.position.z-X.tip.z)*k)}a.needsUpdate=true}};

/* ---------- 화면 ---------- */
const css=document.createElement('style');css.textContent=`
#fsUI{position:absolute;left:0;right:0;bottom:10px;z-index:6;display:grid;justify-items:center;gap:9px;pointer-events:none}#fsUI[hidden],#fsCard[hidden]{display:none}#fsUI button{pointer-events:auto}
#fsMsg{background:rgba(255,248,234,.93);color:#4a3020;border-radius:999px;padding:9px 17px;font-size:15px;text-align:center;max-width:calc(100% - 30px);box-sizing:border-box;word-break:keep-all}#fsMsg.hot{background:#d8332f;color:#fff;font-weight:700}
.fsr{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;width:min(420px,calc(100% - 20px))}.fsr button{min-height:48px;border-radius:14px;border:1px solid rgba(168,112,62,.81);background:rgba(251,242,224,.92);color:#94561c;font:700 15px "Gowun Dodum",sans-serif;padding:0 14px}.fsr #fsBook{justify-self:end}.fsr #fsEnd{justify-self:start}
.fsr #fsGo{min-width:132px;min-height:56px;border-radius:999px;border:3px solid #fff;background:#2f86b8;color:#fff;font-size:17px;padding:0 18px;touch-action:manipulation}.fsr #fsGo.go{background:#3f9f5a}
.fishing #mini,.fishing #bagBtn,.fishing #gdAllBtn{display:none!important}
#fsCard{position:absolute;left:50%;top:116px;transform:translateX(-50%);z-index:6;width:min(330px,calc(100% - 24px));box-sizing:border-box;display:flex;align-items:center;gap:11px;padding:8px 12px 8px 8px;background:rgba(251,242,224,.95);border:1px solid var(--line);border-radius:16px;pointer-events:none}#fsCard.nw{border:2px solid var(--gold)}#fsCard img{width:108px;border-radius:11px;background:linear-gradient(#bfe9f5,#6fbcd2);flex:none}#fsCard span{display:grid;gap:3px}#fsCard small{color:var(--gold2);font-size:13px}#fsCard .p{color:var(--mute)}#fsCard b{font:700 19px "Gowun Batang",serif;color:var(--ink)}#fsCard em{font:400 15px "Gowun Dodum",sans-serif;color:var(--ink)}
#gdPop .fsb div{min-height:112px;align-content:center}#gdPop .fsb img{width:100%;height:auto;border-radius:9px;background:linear-gradient(#bfe9f5,#7cc4d8);margin-bottom:3px}#gdPop .fsb .no{color:#765d47}#gdPop .fsb .no small{color:#765d47}#gdPop .fsb i{font:700 28px "Gowun Dodum",sans-serif;color:#4a5672}#gdPop .fsb small{font-size:12px}
@media(max-height:420px){#fsUI{left:auto;right:10px;width:262px}.fsr{width:100%;gap:8px}.fsr button{padding:0 10px;font-size:14px}.fsr #fsGo{min-width:96px;min-height:48px;font-size:15px}#fsCard{left:auto;right:10px;transform:none;top:10px;width:300px}#fsMsg{font-size:14px;max-width:100%}}
`;document.head.appendChild(css);
const ui=document.createElement('div');ui.id='fsUI';ui.hidden=true;ui.innerHTML='<div id="fsMsg" role="status"></div><div class="fsr"><button type="button" id="fsEnd">그만하기</button><button type="button" id="fsGo"></button><button type="button" id="fsBook">도감</button></div>';
card=document.createElement('div');card.id='fsCard';card.hidden=true;$('goPop').after(ui,card);
$('fsGo').onclick=toggle;$('fsEnd').onclick=()=>FI.stop();$('fsBook').onclick=()=>FI.book();
let keep=null;
FI.start=()=>{if(FI.on||!X)return;const c=X.Y.cam;keep={az:c.az,el:c.el,rad:c.rad};c.az=0;c.rad=c.radBase*1.08;FI.on=true;document.body.classList.add('fishing');window.DSD_GARDEN.close();ui.hidden=false;X.rod.visible=true;play=true;gap=2.2;got=0;state('idle');const [t,m]=window.DSD_FARM.today();say(t<m?`낚시를 시작할게요. 오늘 ${t} / ${m}마리`:'오늘 어망은 가득 찼어요. 도감에만 남겨요')};
FI.stop=()=>{if(!FI.on)return;FI.on=false;scare();document.body.classList.remove('fishing');ui.hidden=card.hidden=true;X.rod.visible=X.bob.visible=X.line.visible=false;st='idle';if(keep){const c=X.Y.cam;c.az=keep.az;c.el=keep.el;c.rad=keep.rad}};
/* 위에서 내려다보는 각도로 맞추기 (처음에만, 이후에는 끌어서 돌려 볼 수 있어요) */
FI.cam=(c,dt)=>{const k=Math.min(1,dt*3);const X1=C.x+Math.sin(c.az)*2.7,Z1=C.z+Math.cos(c.az)*2.7,j=keep&&keep.set?1:k;c.target.x+=(X1-c.target.x)*j;c.target.z+=(Z1-c.target.z)*j;c.target.y+=(0-c.target.y)*k;if(keep&&!keep.set){c.el+=(1.22-c.el)*k;if(Math.abs(c.el-1.22)<.02)keep.set=1}};
FI.drag=()=>{if(keep)keep.set=1};
})();
