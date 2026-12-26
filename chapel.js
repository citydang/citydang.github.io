/* 도심당 예배당 안 — 20명씩 3줄(4인 의자 5개씩), 스테이지와 악기, 양 합창단
   움직이지 않는 장식은 재질별로 한 덩어리로 합쳐서 그려요 (화려해도 휴대폰에서 가볍게) */
window.DSD_CHAPEL=ctx=>{
const {T,M,canvasTex,textTex,glassTex,glowSprite,rnd,renderer,makeLamb}=ctx,PI=Math.PI;
const C={scene:new T.Scene(),hits:[],seats:[]},S=C.scene,ST=.8; /* ST 스테이지 높이 */
const ROWS=C.ROWS=[-2.2,.2,2.6,5,7.4],COLS=C.COLS=[-5.6,0,5.6],LANES=[-8.25,-2.8,2.8,8.25],HALF=2.1;
S.background=new T.Color('#120d0a');

/* 반짝이는 금과 대리석에 비칠 주변 빛 */
let env=null;try{const t=canvasTex(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a3458');g.addColorStop(.3,'#7a5a34');g.addColorStop(.5,'#ffe9c0');g.addColorStop(.62,'#8a5a34');g.addColorStop(1,'#2a1810');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle=i%2?'#fff6dc':'#ffd790';x.beginPath();x.ellipse(14+i*28,40+(i%3)*9,7,12,0,0,7);x.fill()}});t.mapping=T.EquirectangularReflectionMapping;const p=new T.PMREMGenerator(renderer);env=p.fromEquirectangular(t).texture;p.dispose();t.dispose()}catch(e){}
const E=(c,o)=>M(c,Object.assign(env?{envMap:env}:{},o));
const gold=E('#e0b257',{metalness:.95,roughness:.24}),stone=M('#f4eee2',{roughness:.3}),ivory=new T.MeshLambertMaterial({color:'#efe5d2'}),wood=M('#4a2a1c',{roughness:.45}),dark=E('#17130f',{roughness:.12,envMapIntensity:.7}),velvet=new T.MeshLambertMaterial({color:'#86182a'}),cush=new T.MeshLambertMaterial({color:'#9a2030'}),amber=M('#ad5a22',{roughness:.3}),copper=E('#c46a3a',{metalness:.9,roughness:.25}),white=new T.MeshLambertMaterial({color:'#fbf8f0'}),leaf=new T.MeshLambertMaterial({color:'#4a7a4c'}),wax=new T.MeshLambertMaterial({color:'#f6efe0'}),flameB=new T.MeshBasicMaterial({color:'#ffdf9a'}),crys=new T.MeshBasicMaterial({color:'#ffeccb',transparent:true,opacity:.7});

/* ---------- 모아 그리기 ---------- */
const bag=new Map(),v1=new T.Vector3(),v2=new T.Vector3(),q0=new T.Quaternion(),e0=new T.Euler(),gc={};
const G=(k,f)=>gc[k]||(gc[k]=f());
const mtx=(x,y,z,r,s)=>new T.Matrix4().compose(v1.set(x,y,z),q0.setFromEuler(e0.set(...(r||[0,0,0]))),v2.set(...(s||[1,1,1])));
function add(mat,geo,x,y,z,o){o=o||{};const m=mtx(x,y,z,o.r,o.s);if(o.g)m.premultiply(o.g);const k=mat.uuid+(o.c===0?0:1);let b=bag.get(k);if(!b)bag.set(k,b={mat,c:o.c!==0,L:[]});b.L.push([geo,m])}
const bx=(w,h,d,mat,x,y,z,o)=>add(mat,G('b',()=>new T.BoxGeometry(1,1,1)),x,y,z,Object.assign({},o,{s:[w,h,d]}));
const cy=(a,b,h,mat,x,y,z,o,n)=>(n=Math.max(a,b)<.06?5:Math.min(n||14,Math.max(a,b)<.2?9:20),0)||add(mat,G('c'+(b?a/b:9).toFixed(3)+(n||14),()=>new T.CylinderGeometry(b?a/b:1,b?1:0,1,n||14)),x,y,z,Object.assign({},o,{s:[b||a,h,b||a]}));
const sp=(a,mat,x,y,z,o,b,c)=>add(mat,a<.09?G('s0',()=>new T.OctahedronGeometry(1)):a<.2?G('s1',()=>new T.SphereGeometry(1,7,5)):G('s',()=>new T.SphereGeometry(1,11,8)),x,y,z,Object.assign({},o,{s:[a,b||a,c||a]}));
const to=(R,r,mat,x,y,z,o,arc)=>add(mat,G('t'+R+r+(arc||0),()=>new T.TorusGeometry(R,r,R<.6?5:6,R<.6?16:R>5?30:22,arc||PI*2)),x,y,z,o);
function flush(){bag.forEach(b=>{const gs=b.L.map(([g,m])=>[g.index?G(g.uuid,()=>g.toNonIndexed()):g,m]);let n=0;gs.forEach(([g])=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;const nm=new T.Matrix3(),v=new T.Vector3();
 gs.forEach(([g,m])=>{const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;nm.getNormalMatrix(m);for(let k=0;k<p.count;k++,i++){v.fromBufferAttribute(p,k).applyMatrix4(m);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;v.fromBufferAttribute(q,k).applyMatrix3(nm).normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z;if(u){U[i*2]=u.getX(k);U[i*2+1]=u.getY(k)}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));const m=new T.Mesh(g,b.mat);m.castShadow=b.c;m.receiveShadow=true;S.add(m)});bag.clear()}
const inv=new T.MeshBasicMaterial({visible:false});
const hit=(w,h,d,x,y,z,k)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),inv);m.position.set(x,y,z);m.userData.hit=k;S.add(m);C.hits.push(m);return m};
const plane=(w,h,mat,x,y,z,r)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);if(r)m.rotation.set(...r);S.add(m);return m};

/* ---------- 빛 ---------- */
S.add(new T.HemisphereLight('#fff0d8','#4a3020',.52),new T.AmbientLight('#ffe8c8',.1));
const spot=new T.SpotLight('#ffe9c6',.85,44,.62,.6,1);spot.position.set(0,14,6);spot.target.position.set(0,1,-9);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0006;S.add(spot,spot.target);
[[0,8.5,-10,.5,17],[0,9.5,2.5,.6,19],[0,9,11,.5,15]].forEach(([x,y,z,i,d])=>{const l=new T.PointLight('#ffd6a0',i,d,1.4);l.position.set(x,y,z);S.add(l)});

/* ---------- 바닥 ---------- */
const marble=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#efe7d8';x.fillRect(0,0,w,h);x.fillStyle='#27403c';[[0,0],[512,0],[0,512],[512,512],[256,256]].forEach(([a,b])=>{x.beginPath();x.moveTo(a-118,b);x.lineTo(a,b-118);x.lineTo(a+118,b);x.lineTo(a,b+118);x.fill()});x.fillStyle='#6a2430';[[256,0],[0,256],[512,256],[256,512]].forEach(([a,b])=>{x.beginPath();x.moveTo(a-46,b);x.lineTo(a,b-46);x.lineTo(a+46,b);x.lineTo(a,b+46);x.fill()});
 x.globalAlpha=.16;for(let k=0;k<30;k++){x.strokeStyle=k%2?'#ffffff':'#8a7a60';x.lineWidth=.6+rnd()*1.6;x.beginPath();let a=rnd()*w,b=rnd()*h;x.moveTo(a,b);for(let s=0;s<5;s++){a+=(rnd()-.5)*150;b+=(rnd()-.4)*110;x.lineTo(a,b)}x.stroke()}x.globalAlpha=1;x.strokeStyle='rgba(208,166,82,.9)';x.lineWidth=4;[[0,0],[512,0],[0,512],[512,512],[256,256]].forEach(([a,b])=>{x.beginPath();x.moveTo(a-118,b);x.lineTo(a,b-118);x.lineTo(a+118,b);x.lineTo(a,b+118);x.closePath();x.stroke()})});
marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(6,8);marble.anisotropy=8;
{const f=new T.Mesh(new T.PlaneGeometry(24,33).rotateX(-PI/2),E('#ffffff',{map:marble,roughness:.2,envMapIntensity:.3}));f.position.set(0,0,-.9);f.receiveShadow=true;f.userData.hit='floor';S.add(f);C.hits.push(f)}
/* 붉은 길 두 줄과 앞쪽 길 */
const carpet=(w,d,x,z)=>{bx(w,.02,d,velvet,x,.012,z,{c:0});bx(.09,.026,d,gold,x-w/2+.1,.014,z,{c:0});bx(.09,.026,d,gold,x+w/2-.1,.014,z,{c:0})};
carpet(1.25,14.2,-2.8,4.1);carpet(1.25,14.2,2.8,4.1);bx(9,.021,1.5,velvet,0,.013,-4.1,{c:0});bx(9,.027,.08,gold,0,.015,-3.42,{c:0});bx(6.85,.021,2,velvet,0,.0125,12.2,{c:0});

/* ---------- 벽 · 기둥 · 아치 · 천장 ---------- */
[-1,1].forEach(s=>{bx(.3,10.4,33,ivory,s*12.1,5.2,-.9,{c:0});bx(.1,1.5,33,wood,s*11.93,.75,-.9,{c:0});bx(.14,.1,33,gold,s*11.9,1.54,-.9,{c:0});bx(3.2,.12,33,M('#24305a'),s*10.5,10.3,-.9,{c:0});for(let z=-14;z<=14;z+=2.5)bx(3.1,.14,.12,gold,s*10.5,10.2,z,{c:0})});
bx(24.5,17,.3,ivory,0,8.5,-17.15,{c:0});bx(24.5,17,.3,ivory,0,8.5,15.65,{c:0});bx(24,1.5,.1,wood,0,.75,15.45,{c:0});bx(24,.1,.14,gold,0,1.54,15.42,{c:0});
const COLZ=[-14.5,-9.5,-4.5,.5,5.5,10.5,15.5],BAY=[-2,3,8,13];
const cap=new T.LatheGeometry([[.42,0],[.5,.05],[.44,.12],[.52,.34],[.72,.62],[.78,.7],[.78,.8],[0,.8]].map(p=>new T.Vector2(...p)),18),base=new T.LatheGeometry([[.78,0],[.78,.16],[.66,.2],[.72,.32],[.6,.42],[.52,.5],[.46,.56]].map(p=>new T.Vector2(...p)),18);
const flute=(()=>{const g=new T.CylinderGeometry(.4,.45,6.2,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.2)continue;const a=Math.atan2(z,x),k=1-.05*(Math.round(a/(PI/12))%2?1:0);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g})();
COLZ.forEach(z=>[-1,1].forEach(s=>{const x=s*9;bx(1.7,.5,1.7,stone,x,.25,z);add(stone,base,x,.5,z);add(stone,flute,x,4.1,z);add(gold,cap,x,7.05,z);to(.47,.05,gold,x,7,z,{r:[PI/2,0,0]});to(.5,.045,gold,x,1.1,z,{r:[PI/2,0,0]})}));
/* 기둥 사이 아치 벽 */
{const sh=new T.Shape();sh.moveTo(-2.5,0);sh.lineTo(-2.5,2.9);sh.lineTo(2.5,2.9);sh.lineTo(2.5,0);sh.lineTo(2.05,0);sh.absarc(0,0,2.05,0,PI,false);sh.lineTo(-2.5,0);const g=new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false,curveSegments:16});
 for(let i=0;i<6;i++){const z=COLZ[i]+2.5;[-1,1].forEach(s=>{add(ivory,g,s*9-.25,7.75,z,{r:[0,PI/2,0],c:0});to(2.1,.09,gold,s*9-s*.27,7.75,z,{r:[0,PI/2,0],c:0},PI);sp(.22,gold,s*8.72,10,z,{c:0})})}}
[-1,1].forEach(s=>{bx(.8,.35,33,stone,s*8.95,10.75,-.9,{c:0});bx(.12,.12,33,gold,s*8.55,10.93,-.9,{c:0});bx(.12,.1,33,gold,s*8.58,10.58,-.9,{c:0})});
/* 별이 그려진 둥근 천장과 금빛 살 */
const star=canvasTex(512,512,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.72);g.addColorStop(0,'#33457f');g.addColorStop(1,'#1a2550');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const a=rnd()*w,b=rnd()*h,s=2+rnd()*5;x.fillStyle=i%4?'#e6c272':'#fff2cc';x.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.36:s,q=k*PI/4;x.lineTo(a+Math.cos(q)*r,b+Math.sin(q)*r)}x.fill()}x.strokeStyle='#d9b45e';x.lineWidth=9;x.strokeRect(0,0,w,h);x.lineWidth=3;x.strokeRect(20,20,w-40,h-40);x.beginPath();x.arc(w/2,h/2,120,0,7);x.stroke();x.beginPath();x.arc(w/2,h/2,108,0,7);x.stroke()});
star.wrapS=star.wrapT=T.RepeatWrapping;star.repeat.set(5,6.6);
const vault=new T.Mesh(new T.CylinderGeometry(9,9,33,48,1,true,PI/2,PI),new T.MeshLambertMaterial({map:star,side:T.BackSide,emissive:'#2a355e',emissiveIntensity:.35}));vault.rotation.x=PI/2;vault.scale.set(1,1,.6);vault.position.set(0,10.9,-.9);S.add(vault);
COLZ.forEach(z=>{to(8.95,.17,gold,0,10.9,z,{s:[1,.6,1],c:0},PI);to(8.72,.07,stone,0,10.9,z+.2,{s:[1,.6,1],c:0},PI)});
[PI/2,PI/2-.52,PI/2+.52,PI/2-1.02,PI/2+1.02].forEach((a,i)=>bx(i?.1:.2,i?.1:.2,33,gold,Math.cos(a)*8.92,10.9+Math.sin(a)*8.92*.6,-.9,{c:0}));

/* 높은 색유리창과 비쳐 드는 빛 */
const pA=['#2f6f9e','#e7a93b','#3f8f6a','#b9463f','#5a4f9e','#f0cf6e'],pB=['#7a2b56','#2f6f9e','#e7c35b','#3f8f6a','#c45a3a'],gA=new T.MeshBasicMaterial({map:glassTex(pA,false),transparent:true}),gB=new T.MeshBasicMaterial({map:glassTex(pB,false),transparent:true});
const ray=canvasTex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const e=x.createLinearGradient(0,0,w,0);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(.3,'rgba(0,0,0,0)');e.addColorStop(.7,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=e;x.fillRect(0,0,w,h)}),rays=[];
BAY.concat([-7]).forEach((z,i)=>[-1,1].forEach(s=>{plane(2.5,6.2,i%2?gA:gB,s*11.9,5.1,z,[0,-s*PI/2,0]);[-1.33,1.33].forEach(o=>bx(.14,4.9,.14,gold,s*11.86,4.4,z+o,{c:0}));bx(.2,.16,3,gold,s*11.84,1.95,z,{c:0});to(1.33,.08,gold,s*11.86,6.8,z,{r:[0,PI/2,0],c:0},PI);
 if(z>-5){const m=new T.MeshBasicMaterial({map:ray,color:i%2?'#ffd9a0':'#cfc0ff',transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});const r=plane(2.2,10.5,m,s*8.6,3.6,z,[0,0,0]);r.rotation.order='ZYX';r.rotation.set(0,PI/2,-s*.82);rays.push(m)}}));

/* ---------- 스테이지 ---------- */
bx(23.6,ST,10.4,stone,0,ST/2,-11.8);bx(23.6,.07,.09,gold,0,ST+.02,-6.58);for(let k=0;k<3;k++){const h=.6-.2*k,z=-6.39+k*.42;bx(11,h,.42,stone,0,h/2,z);bx(11,.03,.05,gold,0,h,z+.2,{c:0});bx(4,.012,.4,velvet,0,h+.006,z,{c:0});bx(4,h,.012,velvet,0,h/2,z+.214,{c:0})}
{const wd=canvasTex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(${22+rnd()*6},${44+rnd()*8}%,${25+rnd()*7}%)`;x.fillRect(0,i*32,w,32);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,i*32,w,1.5);x.fillRect((i*97)%256,i*32,1.5,32)}});wd.wrapS=wd.wrapT=T.RepeatWrapping;wd.repeat.set(4,2);const m=M('#ffffff',{map:wd,roughness:.35});const p=plane(17.4,9.6,m,0,ST+.012,-11.6,[-PI/2,0,0]);p.receiveShadow=true}
hit(23.6,.1,10.4,0,ST,-11.8,'floor');
/* 뒷단 (악기가 잘 보이게 조금 높여요) */
bx(12.4,.32,3.7,wood,0,ST+.16,-12.4);bx(12.4,.05,.06,gold,0,ST+.32,-10.56);const Y2=ST+.32;
/* 제대 뒤 휘장 · 십자가 · 장미창 */
const drape=canvasTex(512,256,(x,w,h)=>{for(let i=0;i<w;i++){const v=Math.sin(i/w*PI*26)*.5+.5;x.fillStyle=`rgb(${74+v*70|0},${12+v*14|0},${24+v*14|0})`;x.fillRect(i,0,1,h)}const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,w,h)}),drapeM=new T.MeshStandardMaterial({map:drape,roughness:.9,side:T.DoubleSide});
plane(6,8.6,drapeM,0,5.2,-16.9);bx(6.5,.26,.3,gold,0,9.55,-16.8,{c:0});[-3.15,3.15].forEach(x=>{cy(.22,.24,8.8,stone,x,5.2,-16.75);sp(.3,gold,x,9.85,-16.75);add(gold,cap,x,9.0,-16.75,{s:[.55,.55,.55]})});
bx(.46,5.4,.26,gold,0,5.9,-16.6);bx(2.9,.46,.26,gold,0,6.9,-16.6);[[0,8.7],[0,3.1],[-1.55,6.9],[1.55,6.9]].forEach(([x,y])=>sp(.3,gold,x,y,-16.58,{},null,.2));hit(3,5.6,.6,0,5.9,-16.4,'verse');
glowSprite('#ffd98a',8,10,.42,S,0,6.4,-16.2);
{const r=new T.Mesh(new T.CircleGeometry(2.1,48),new T.MeshBasicMaterial({map:glassTex(pA,true)}));r.position.set(0,12.9,-16.96);S.add(r);to(2.15,.16,gold,0,12.9,-16.9,{c:0});to(2.45,.06,gold,0,12.9,-16.9,{c:0});glowSprite('#ffe3b0',8,8,.3,S,0,12.9,-16.4)}
/* 파이프 오르간: 휘장 양옆에 우뚝 */
[-1,1].forEach(s=>{const x0=s*5.7;bx(4.3,2.3,1.1,wood,x0,ST+1.15,-16.2);bx(4.4,.12,1.2,gold,x0,ST+2.32,-16.2);[-1.5,-.5,.5,1.5].forEach(k=>{bx(.8,1.5,.06,amber,x0+k,ST+1.15,-15.63);bx(.5,1.1,.05,gold,x0+k,ST+1.15,-15.6)});
 for(let k=0;k<15;k++){const u=k/14*2-1,h=3.4+3.9*Math.pow(Math.cos(u*1.35),2)*(1-.0*k)+(k%2?0:.35),r=.105+.03*(1-Math.abs(u));cy(r,r,h,gold,x0+u*1.95,ST+2.4+h/2,-16.15-(k%2?.22:0),null,12);cy(r,r*.35,.4,gold,x0+u*1.95,ST+2.5,-16.1-(k%2?.22:0),{c:0},10);bx(r*1.1,.22,.05,dark,x0+u*1.95,ST+3.05,-16.15+r-(k%2?.22:0),{c:0})}
 bx(4.4,.2,.7,wood,x0,ST+4.2,-16.4);[-2.2,2.2].forEach(k=>{bx(.32,7.6,.5,wood,x0+k,ST+3.9,-16.25);cy(0.02,.26,.9,gold,x0+k,ST+8.1,-16.25,null,8);sp(.13,gold,x0+k,ST+8.6,-16.25)});hit(4.4,8.5,1.2,x0,ST+4.2,-16.1,'organ')});
/* 제대 */
bx(4.4,.3,2,stone,0,ST+.15,-15.4);bx(3,1.05,1,white,0,ST+.82,-15.5);bx(3.1,.09,1.1,gold,0,ST+1.38,-15.5);bx(.7,1,.03,velvet,0,ST+.85,-14.98);bx(.07,.5,.03,gold,0,ST+.95,-14.95);bx(.32,.07,.03,gold,0,ST+1.05,-14.95);bx(.62,.09,.45,velvet,0,ST+1.47,-15.45,{r:[.12,0,0]});hit(3.2,1.6,1.4,0,ST+.8,-15.4,'verse');
[-1.15,1.15].forEach(x=>{cy(.05,.13,1,gold,x,ST+1.9,-15.6);cy(.045,.045,.3,wax,x,ST+2.5,-15.6);sp(.06,flameB,x,ST+2.75,-15.6,{c:0},.11);glowSprite('#ffb84d',1.1,1.1,.6,S,x,ST+2.75,-15.5)});
/* 꽃: 스테이지 앞 가장자리와 제대 옆 */
const fl=(x,y,z,k)=>{for(let i=0;i<8;i++){const a=i*.785;sp(.13*k,i%3?white:M_pink,x+Math.cos(a)*.26*k,y+(i%2)*.1*k,z+Math.sin(a)*.2*k,{c:0})}sp(.13*k,white,x,y+.18*k,z,{c:0});sp(.3*k,leaf,x,y-.1*k,z,{c:0},.18*k)};const M_pink=new T.MeshLambertMaterial({color:'#f3c3c9'});
[-2.6,2.6].forEach(x=>{cy(.32,.2,.8,gold,x,ST+.4,-15.2);fl(x,ST+1,-15.2,1.35)});[-7.6,-6.6,4.7,-8.6,8.7].forEach(x=>fl(x,ST+.2,-6.95,.95));

/* ---------- 합창단의 악기 ---------- */
const at=(x,y,z,r,k)=>mtx(x,y,z,[0,r||0,0],[k||1,k||1,k||1]);
/* 그랜드 피아노 */
{const g=at(-4.35,ST,-10.7,-.5,1.12),sh=new T.Shape();sh.moveTo(-.8,0);sh.lineTo(.8,0);sh.lineTo(.8,.75);sh.bezierCurveTo(.78,1.35,.1,1.25,-.05,1.85);sh.bezierCurveTo(-.15,2.25,-.75,2.25,-.8,1.75);sh.lineTo(-.8,0);
 const bd=new T.ExtrudeGeometry(sh,{depth:.32,bevelEnabled:false,curveSegments:14}),ld=new T.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false,curveSegments:14}),br=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false,curveSegments:14});
 add(dark,bd,0,1.02,0,{g,r:[-PI/2,0,0]});add(gold,br,0,1.022,0,{g,r:[-PI/2,0,0],s:[.93,.93,1]});
 const lid=g.clone().multiply(mtx(-.8,1.06,0,[0,0,.62]));add(dark,ld,.8,0,0,{g:lid,r:[-PI/2,0,0]});cy(.014,.014,.95,gold,.62,1.45,-.75,{g,r:[0,0,.22]},6);
 bx(1.6,.1,.34,dark,0,.84,.17,{g});bx(1.42,.04,.2,white,0,.91,.2,{g});for(let i=0;i<14;i++)if(![2,6,9,13].includes(i))bx(.045,.035,.12,dark,-.64+i*.1,.945,.16,{g});bx(1.6,.3,.05,dark,0,1.05,0,{g});bx(.9,.5,.03,dark,0,1.4,-.12,{g,r:[-.25,0,0]});bx(.5,.36,.02,white,0,1.4,-.08,{g,r:[-.25,0,0]});
 [[-.65,-.1],[.65,-.1],[-.45,-1.7]].forEach(([x,z])=>{cy(.05,.09,.72,dark,x,.36,z,{g},10);sp(.06,gold,x,.05,z,{g})});bx(.9,.12,.42,velvet,0,.55,.75,{g});[-.38,.38].forEach(x=>bx(.07,.5,.32,dark,x,.25,.75,{g}))}
/* 하프 */
{const g=at(4.9,Y2,-11.9,-.55,1.15);cy(.07,.09,2.5,gold,.62,1.3,0,{g});add(gold,cap,.62,2.45,0,{g,s:[.24,.3,.24]});sp(.1,gold,.62,2.78,0,{g});bx(.24,2.1,.3,amber,-.32,1.12,0,{g,r:[0,0,.36]});bx(1,.2,.55,gold,.14,.1,0,{g});
 const cv=new T.CatmullRomCurve3([[.62,2.5,0],[.3,2.62,0],[0,2.3,0],[-.35,2.25,0],[-.72,2.2,0]].map(p=>new T.Vector3(...p)));add(gold,new T.TubeGeometry(cv,18,.075,8),0,0,0,{g});for(let i=0;i<12;i++){const u=i/11,p=cv.getPoint(.06+u*.86),b=new T.Vector3(.02-u*.62+.1,.28+u*1.62,0),l=p.y-b.y;bx(.008,l,.008,i%4?wax:velvet,(p.x+b.x)/2,(p.y+b.y)/2,0,{g,r:[0,0,-Math.atan2(p.x-b.x,l)],c:0})}}
/* 첼로와 콘트라베이스 (받침대에 세워 둔 모습) */
const viol=(x,y,z,r,k,stand)=>{const g=at(x,y,z,r,k).multiply(mtx(0,stand?.18:0,0,[stand?-.16:0,0,0]));sp(.34,amber,0,.42,0,{g},.36,.13);sp(.26,amber,0,.92,0,{g},.3,.12);bx(.36,.4,.17,amber,0,.68,0,{g});bx(.1,.98,.05,dark,0,1.32,.13,{g});bx(.09,.62,.08,amber,0,1.5,.07,{g});sp(.075,amber,0,1.86,.06,{g});[-1,1].forEach(s=>{bx(.025,.26,.02,dark,s*.13,.66,.115,{g,r:[0,0,s*.12],c:0});bx(.16,.025,.025,dark,s*.08,1.78,.06,{g})});bx(.18,.09,.03,wax,0,.52,.15,{g});for(let i=0;i<4;i++)bx(.008,1.25,.008,gold,-.03+i*.02,1.12,.17,{g,c:0});bx(.09,.28,.04,dark,0,.3,.13,{g});if(stand){cy(.02,.02,.25,gold,0,-.02,0,{g},6);const h=at(x,y,z,r,k);cy(.025,.025,1,dark,0,.5,-.24,{g:h},6);[-.3,.3].forEach(q=>bx(.05,.05,.6,dark,q,.03,-.05,{g:h}))}};
viol(1.9,Y2,-11.5,-.2,1.12,1);viol(3.35,Y2,-12.6,-.3,1.5,1);viol(.55,Y2,-11.7,-.05,1.12,1);
/* 팀파니 3대 */
[[6.05,-13.3,.62],[4.65,-13.55,.56],[-5.4,-13.5,.6]].forEach(([x,z,r])=>{add(copper,G('hs',()=>new T.SphereGeometry(1,20,10,0,PI*2,PI/2,PI/2)),x,Y2+.95,z,{s:[r,r*.95,r]});cy(r*1.03,r*1.03,.12,gold,x,Y2+.98,z,null,22);cy(r*.97,r*.97,.02,white,x,Y2+1.05,z,null,22);for(let i=0;i<4;i++){const a=i*PI/2+.6;cy(.03,.03,.95,dark,x+Math.cos(a)*r*.85,Y2+.48,z+Math.sin(a)*r*.85,null,6)}});
/* 연주자 의자와 보면대 · 바이올린 · 호른 · 트럼펫 */
const chair=(x,z,r,what)=>{const g=at(x,Y2,z,r,1);bx(.6,.09,.55,cush,0,.55,0,{g});bx(.6,.05,.55,gold,0,.49,0,{g});bx(.56,.5,.07,cush,0,1,-.26,{g});to(.28,.035,gold,0,1.24,-.27,{g},PI);[[-.25,-.22],[.25,-.22],[-.25,.22],[.25,.22]].forEach(([a,b])=>cy(.025,.03,.5,gold,a,.25,b,{g},6));
 if(what==='v'){const h=g.clone().multiply(mtx(-.05,.66,-.12,[-1.25,.35,.3],[.52,.52,.52]));sp(.34,amber,0,.3,0,{g:h},.34,.1);sp(.27,amber,0,.76,0,{g:h},.28,.1);bx(.09,1,.06,dark,0,1.1,.08,{g:h});sp(.07,amber,0,1.6,.04,{g:h});for(let i=0;i<3;i++)bx(.01,1.1,.01,gold,-.02+i*.02,.95,.13,{g:h,c:0})}
 if(what==='h'){const h=g.clone().multiply(mtx(0,.86,0,[-.5,.3,0]));to(.24,.045,gold,0,0,0,{g:h});to(.17,.03,gold,0,0,.04,{g:h});cy(.25,.04,.34,gold,.26,-.12,.05,{g:h,r:[0,0,-1]},16)}
 if(what==='t'){const h=g.clone().multiply(mtx(0,.68,0,[0,.5,0]));cy(.028,.028,.7,gold,0,0,0,{g:h,r:[0,0,PI/2]},8);cy(.15,.03,.22,gold,.44,0,0,{g:h,r:[0,0,-PI/2]},16);to(.09,.025,gold,-.05,-.0,0,{g:h,s:[1.8,.8,1]});[-.08,0,.08].forEach(q=>cy(.022,.022,.16,gold,q,.07,0,{g:h},8))}};
const music=(x,z,r,y)=>{const g=at(x,y==null?Y2:y,z,r,1);cy(.02,.02,1.05,gold,0,.55,0,{g},6);cy(.2,.24,.04,gold,0,.02,0,{g},12);bx(.56,.4,.03,dark,0,1.18,0,{g,r:[.45,0,0]});bx(.46,.32,.02,white,0,1.2,-.025,{g,r:[.45,0,0],c:0})};
[[-1.05,-11.75,.12,'v'],[-2.25,-11.9,.22,'v'],[-.55,-13.4,.05,'h'],[.95,-13.4,-.05,'t'],[-2.05,-13.45,.15,'h'],[2.2,-13.5,-.15,'t']].forEach(([x,z,r,w])=>{chair(x,z,r,w);music(x+Math.sin(r)*.75,z+.78,r+PI)});
/* 지휘대 */
bx(1.5,.24,1.2,wood,0,ST+.12,-9.95);bx(1.52,.05,1.22,gold,0,ST+.22,-9.95);music(0,-9.75,PI,ST+.24);
/* 설교대 */
{const g=at(-5.2,ST,-7.35,.3,1);bx(1.1,1.2,.8,wood,0,.6,0,{g});bx(1.35,.1,1.05,wood,0,1.27,-.03,{g});bx(1.16,.08,.86,gold,0,.06,0,{g});bx(1.16,.05,.86,gold,0,1.2,0,{g});bx(.08,.6,.03,gold,0,.68,.42,{g});bx(.36,.08,.03,gold,0,.82,.42,{g});hit(1.3,1.5,1,-5.2,ST+.7,-7.35,'verse')}

/* 양옆 벨벳 커튼: 합창단은 왼쪽 커튼 뒤에서 나와요 */
const curtain=(x,w)=>{const g=new T.PlaneGeometry(w,6.6,36,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*8.4)*.13);g.computeVertexNormals();const t=drape.clone();t.needsUpdate=true;t.wrapS=T.RepeatWrapping;t.repeat.set(.4,1);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#e8b8b8',map:t,roughness:.92,side:T.DoubleSide}));m.position.set(x,ST+3.35,-9.35);m.castShadow=m.receiveShadow=true;S.add(m);cy(.06,.06,w+.5,gold,x,ST+6.75,-9.35,{r:[0,0,PI/2]});[-1,1].forEach(q=>sp(.13,gold,x+q*(w/2+.28),ST+6.75,-9.35));bx(w+.1,.9,.14,velvet,x,ST+6.35,-9.2);bx(w+.1,.07,.16,gold,x,ST+5.9,-9.19);for(let i=0;i<Math.round(w*5);i++)cy(.02,.03,.18,gold,x-w/2+.1+i*.2,ST+5.79,-9.17,{c:0},5);return m};
const cL=curtain(-7.75,2.5),cR=curtain(7.75,2.5);

/* ---------- 촛대와 종 ---------- */
const cs=mtx(7.55,ST,-7.85,null,[1.2,1.2,1.2]);[[1.9,1.1,.175,0],[1.6,.8,.525,-.05],[1.3,.5,.875,-.1]].forEach(([w,d,y,z])=>{bx(w,.35,d,gold,0,y,z,{g:cs});bx(w+.06,.04,d+.06,dark,0,y+.16,z,{g:cs})});
const csG=new T.Group();csG.position.set(7.55,ST,-7.85);csG.scale.setScalar(1.2);S.add(csG);const flames=[],fG=new T.SphereGeometry(.07,8,6),fM=new T.MeshBasicMaterial({color:'#ffcf5c'});
[[.35,.45,6,1.6],[.7,.25,5,1.3],[1.05,-.1,4,1]].forEach(([y,z,n,span])=>{for(let i=0;i<n;i++){const x=-span/2+span*(i+.5)/n;cy(.045,.045,.26,wax,x,y+.13,z,{g:cs},8);const f=new T.Mesh(fG,fM);f.position.set(x,y+.34,z);f.visible=false;csG.add(f);flames.push(f)}});hit(2.5,2,1.6,7.55,ST+.9,-7.85,'candle');
const candleLight=new T.PointLight('#ffb84d',0,8,1.7);candleLight.position.set(0,1.6,.3);csG.add(candleLight);const flameGlow=glowSprite('#ffb84d',3.2,2.6,0,csG,0,1,-.2);
[-.75,.75].forEach(x=>{cy(.07,.1,2.6,wood,5.55+x,ST+1.3,-7.9);sp(.12,gold,5.55+x,ST+2.75,-7.9)});bx(1.9,.18,.18,gold,5.55,ST+2.6,-7.9);
const bellPivot=new T.Group();bellPivot.position.set(5.55,ST+2.5,-7.9);S.add(bellPivot);{const l=new T.Mesh(new T.LatheGeometry([[0,0],[.34,0],[.3,.08],[.22,.3],[.17,.55],[.12,.62],[0,.64]].map(p=>new T.Vector2(...p)),24),gold);l.position.y=-.86;l.scale.setScalar(1.2);l.castShadow=true;bellPivot.add(l)}hit(1.9,2.8,.8,5.55,ST+1.4,-7.9,'bell');

/* ---------- 큰 샹들리에 ---------- */
[-3.6,3.4,10.4].forEach(z=>{const y=9.9;cy(.035,.035,6.2,gold,0,y+3.2,z,{c:0},6);sp(.3,gold,0,y+.25,z,{c:0},.42);sp(.2,gold,0,y-.7,z,{c:0},.3);cy(.08,.02,.4,gold,0,y-1.05,z,{c:0},8);
 [[1.85,0,16],[1.25,.75,12],[.7,1.4,8]].forEach(([r,h,n])=>{to(r,.055,gold,0,y+h,z,{r:[PI/2,0,0],c:0});for(let i=0;i<n;i++){const a=i/n*PI*2,x=Math.cos(a)*r,q=Math.sin(a)*r;cy(.05,.03,.1,gold,x,y+h+.08,z+q,{c:0},6);cy(.028,.028,.2,wax,x,y+h+.2,z+q,{c:0},6);sp(.045,flameB,x,y+h+.36,z+q,{c:0},.08);add(crys,G('oc',()=>new T.OctahedronGeometry(1)),x,y+h-.2,z+q,{s:[.05,.13,.05],c:0})}
  for(let i=0;i<6;i++){const a=i/6*PI*2;bx(r,.03,.03,gold,Math.cos(a)*r/2,y+h,z+Math.sin(a)*r/2,{r:[0,-a,0],c:0})}});glowSprite('#ffd08a',7,6,.42,S,0,y+.6,z)});
/* 벽등 */
COLZ.slice(2,6).forEach(z=>[-1,1].forEach(s=>{const x=s*8.35;bx(.24,.08,.08,gold,x+s*.12,3.5,z,{c:0});cy(.12,.04,.16,gold,x,3.58,z,{c:0},10);cy(.04,.04,.22,wax,x,3.76,z,{c:0},8);sp(.05,flameB,x,3.94,z,{c:0},.1);glowSprite('#ffc878',1.7,1.7,.5,S,x,3.95,z)}));

/* ---------- 4인 의자 5개씩 3줄 = 60자리 ---------- */
ROWS.forEach((z,row)=>COLS.forEach((cx,side)=>{const w=HALF*2;
 bx(w,.1,.72,wood,cx,.42,z-.02);bx(w-.1,.1,.64,cush,cx,.51,z-.04);bx(w,.74,.09,wood,cx,.84,z+.36);bx(w+.06,.08,.17,wood,cx,1.24,z+.36);bx(w+.06,.03,.18,gold,cx,1.29,z+.36);bx(w-.3,.03,.02,gold,cx,.62,z+.41,{c:0});for(let i=0;i<4;i++){bx(.8,.42,.02,amber,cx-1.5+i,.88,z+.412,{c:0});bx(.012,.4,.025,gold,cx-1+i-.0,.88,z+.415,{c:0})}
 [-1,1].forEach(s=>{const x=cx+s*(HALF+.04);bx(.13,1.02,.9,wood,x,.51,z);cy(.24,.24,.13,wood,x,1.08,z+.26,{r:[0,0,PI/2]},16);cy(.12,.12,.16,gold,x,1.08,z+.26,{r:[0,0,PI/2]},12);bx(.16,.5,.08,gold,x,.5,z,{c:0});bx(.16,.08,.3,gold,x,.6,z,{c:0});if(Math.abs(cx+s*2.8)<3.5&&row%2===0)fl(x+s*.12,1.02,z-.2,.72)});
 hit(w+.2,1.3,.95,cx,.65,z,{k:'pew',row,side});
 for(let i=0;i<4;i++){const x=cx+(i-1.5)*1.0;C.seats.push({x,z:z-.22,y:.46,r:PI,ax:x,az:z-.85,row,col:side})}}));
const pin=canvasTex(64,96,(x)=>{const g=x.createRadialGradient(32,30,2,32,30,30);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.5,'rgba(255,214,130,.9)');g.addColorStop(1,'rgba(255,214,130,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#ffd98a';x.beginPath();x.moveTo(20,62);x.lineTo(44,62);x.lineTo(32,90);x.fill()});
C.marks=C.seats.map(s=>{const m=new T.Sprite(new T.SpriteMaterial({map:pin,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=9;m.scale.set(.45,.68,1);m.position.set(s.x,1.55,s.z);m.visible=false;S.add(m);return m});

/* ---------- 나가는 문 ---------- */
const door=E('#4a2814',{roughness:.4});bx(4,4.6,.25,door,0,2.3,15.4);add(door,new T.CylinderGeometry(2,2,.25,28,1,false,0,PI),0,4.6,15.4,{r:[PI/2,0,PI/2]});to(2.1,.12,gold,0,4.6,15.28,{},PI);[-2.1,2.1].forEach(x=>bx(.24,4.6,.3,gold,x,2.3,15.35));bx(.06,6.5,.28,gold,0,3.3,15.38);[-.35,.35].forEach(x=>sp(.1,gold,x,2.2,15.2));[-1,1].forEach(s=>[1.2,3.2].forEach(y=>bx(1.2,1.4,.05,amber,s*1,y,15.26)));hit(4.2,6.6,.5,0,3.3,15.3,'door');
plane(2.2,.55,new T.MeshBasicMaterial({map:textTex('광장으로',256,64,'700 34px "Gowun Dodum",sans-serif','#f2d28a','#2a1a10')}),0,7.3,15.4,[0,PI,0]);
flush();DSD_LOOK.holy(S);

/* ---------- 빛 속 먼지 ---------- */
const mN=80,mP=new Float32Array(mN*3),mS=[];for(let i=0;i<mN;i++)mS.push({x:(rnd()-.5)*15,y:rnd()*9,z:-9+rnd()*20,s:.2+rnd()*.4,p:rnd()*6});const mG=new T.BufferGeometry();mG.setAttribute('position',new T.BufferAttribute(mP,3));{const p=new T.Points(mG,new T.PointsMaterial({color:'#fff0c4',size:.055,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));p.frustumCulled=false;S.add(p)}

/* ---------- 양 합창단 5마리 ----------
   한 줄로 왼쪽 커튼 뒤에서 나와 자기 자리에 서고, 나갈 때는 왔던 길을 되돌아가요.
   노래가 커지면 앞으로 나오며 넓게 서고, 작아지면 뒤로 물러나 모여요 */
const X5=[3.3,1.65,0,-1.65,-3.3],Z5=[-8.6,-8.3,-8.15,-8.3,-8.6],WL=['white','cream','gray','cream','white'],GAP=1.4;let team=null,stir=0;
const lens=p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L};
const along=(p,L,s)=>{let i=1;while(i<L.length-1&&s>L[i])i++;const k=Math.max(0,Math.min(1,(s-L[i-1])/((L[i]-L[i-1])||1)));return[p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k,Math.atan2(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])]};
function hire(){team=X5.map((x,i)=>{const L=makeLamb(S,WL[i],false),o={L,p:[[-8.1,-10.5],[-6.15,-10.35],[-5.95,-9.15],[x,-9.15],[x,Z5[i]]],s:0,n:i,x,z:Z5[i],vx:0,out:0};o.len=lens(o.p);o.max=o.len[o.len.length-1];L.lab.visible=false;L.g.scale.setScalar(1.5);
  const mk=(g,m,a,b,c,sx,sy,sz,par)=>{const q=new T.Mesh(g,m);q.position.set(a,b,c);q.scale.set(sx,sy,sz);q.castShadow=true;par.add(q);return q},sg=G('s',()=>new T.SphereGeometry(1,12,9));
  mk(new T.SphereGeometry(1,18,10,0,PI*2,0,PI*.56),velvet,0,.02,-.02,.5,.5,.63,L.body);const c=mk(new T.TorusGeometry(1,.2,8,20),white,0,.27,.3,.24,.24,.24,L.body);c.rotation.x=PI/2-.5;mk(sg,gold,0,.17,.53,.055,.055,.03,L.body);
  o.m=mk(sg,M('#7a2530'),0,-.1,.225,.05,.01,.03,L.head);o.m.castShadow=false;L.g.visible=false;return o})}
C.choir={ready:false,here:false,
 tick(t,dt,want,lv,sl){if(!team){if(!want)return;hire()}
  let any=false,all=true;const V=2.5*dt;
  if(want)team.forEach((o,i)=>{const a=team[i-1],lim=!a||a.s>=a.max?o.max:Math.max(0,a.s-GAP);if(o.s<lim)o.s=Math.min(lim,o.s+V);if(o.s<o.max)all=false});
  else for(let i=4;i>=0;i--){const o=team[i],b=team[i+1],lim=!b||b.s<=0?0:Math.min(o.max,b.s+GAP);if(o.s>lim)o.s=Math.max(lim,o.s-V);all=false}
  this.ready=want&&all;
  team.forEach((o,i)=>{const L=o.L,g=L.g,moving=want?o.s<o.max:o.s>0;any=any||o.s>0;g.visible=o.s>0;if(!g.visible)return;const [x,z,r]=along(o.p,o.len,o.s),sing=this.ready,k=Math.min(1,dt*2.6);
   o.out+=((sing?1:0)-o.out)*k;const u=i-2,tx=(-u*.2*sl+Math.sin(t*1.7+u*.35)*(.05+.17*sl))*o.out,tz=(sl*1.15-.2)*o.out*(o.s>=o.max-.6?1:0);o.vx+=(tx-o.vx)*k;o.vz=(o.vz||0)+(tz-(o.vz||0))*k;
   const px=x+o.vx,pz=z+o.vz,wk=moving||Math.abs(tz-o.vz)>.16;let want_r=moving?(want?r:r+PI):0;let d=want_r-L.r;d=Math.atan2(Math.sin(d),Math.cos(d));L.r+=d*Math.min(1,dt*8);
   const bob=wk?Math.abs(Math.sin(t*11+i))*.06:Math.abs(Math.sin(t*2.6+i*.25))*(.02+.1*lv)*o.out;g.position.set(px,ST,pz);g.rotation.set(0,L.r,Math.sin(t*1.7+u*.35)*(.02+.07*sl)*o.out);
   L.body.position.y=.62+bob;L.head.position.y=.98+bob*1.2;L.head.rotation.x=-(.08+.26*lv)*o.out;L.head.rotation.z=Math.sin(t*1.7+i)*.06*o.out;L.legs.forEach((l,j)=>{l.visible=true;l.rotation.x=wk?Math.sin(t*11+i+(j%2?PI:0))*.5:0});
   L.eyes.forEach(e=>e.scale.y=sing&&sl>.62?.012:.04);const op=o.out*(.012+.07*lv*(.75+.25*Math.sin(t*9+i*1.3)));o.m.scale.set(.045+op*.35,Math.max(.01,op),.03);L.lab.visible=false});
  this.here=any;const near=team.some(o=>o.s>.6&&o.s<4&&(want?o.s<o.max:true));stir+=((near?1:0)-stir)*Math.min(1,dt*4)},
 spots:()=>team?team.filter(o=>o.L.g.visible).map(o=>o.L.g.position):[],
 hide:()=>team?team.map(o=>o.L.g):[]};

C.anim=t=>{mS.forEach((m,i)=>{mP[i*3]=m.x+Math.sin(t*.4+m.p)*.3;mP[i*3+1]=(m.y+t*m.s*.2)%9;mP[i*3+2]=m.z});mG.attributes.position.needsUpdate=true;cL.rotation.y=Math.sin(t*5)*.1*stir;cL.position.x=-7.75-.35*stir;rays.forEach((m,i)=>m.opacity=.085+.03*Math.sin(t*.5+i))};

/* ---------- 걷기 ---------- */
C.walk=(x,z)=>[Math.max(-8.35,Math.min(8.35,x)),Math.max(-4.7,Math.min(14.2,z))];
const inRow=z=>ROWS.find(r=>z>r-.5&&z<r+.55),inPew=(x,z)=>inRow(z)!=null&&COLS.some(c=>Math.abs(x-c)<HALF+.3);
const cross=(a,b)=>ROWS.some(r=>r+.55>Math.min(a,b)&&r-.5<Math.max(a,b)),near=x=>LANES.reduce((a,l)=>Math.abs(l-x)<Math.abs(a-x)?l:a);
/* 의자 위를 누르면 그 앞 통로로 */
C.fix=(x,z)=>inPew(x,z)?[x,inRow(z)-.85]:[x,z];
C.route=(ax,az,x,z)=>{if(!cross(az,z)){const r=inRow(az);return r!=null&&Math.abs(x-ax)>1?[{x:near(ax),z:r-.85}]:[]}
 const sa=inRow(az)==null,sb=inRow(z)==null;if(sa&&sb){const l=LANES.reduce((a,q)=>Math.abs(q-ax)+Math.abs(q-x)<Math.abs(a-ax)+Math.abs(a-x)-.01?q:a);return[{x:l,z:az},{x:l,z}]}
 const la=sa?near(x):near(ax),lb=sb?la:near(x);if(la===lb)return[{x:la,z:az},{x:la,z}];const zs=(inRow(az)!=null?inRow(az):z)-.85;return[{x:la,z:az},{x:la,z:zs},{x:lb,z:zs},{x:lb,z}]};
C.cam={target:new T.Vector3(0,1.6,6.5),az:0,el:.4,rad:11.5,radBase:11.5,follow:true,box:{x:8.3,y:13,zmin:-15.6,zmax:14.9}};
C.spawn={x:0,z:13.4,r:PI};
return Object.assign(C,{flames,candleLight,flameGlow,bellPivot})};
