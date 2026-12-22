/* 도심당 · 내 텃밭 — 광장 왼쪽에 붙은 개인 맵 (광장과 같은 64 × 128)
   모두 무료. 결제·후원과 연결하지 않아요. 텃밭 정보는 이 기기(브라우저)에만 저장돼요. */
(()=>{
const H=36e5,WET=24*H,N=24;
const CROPS={
 sprout:{n:'새싹채소',t:H/6,tt:'10분',c:'#7ccf5a',acc:'sproutpin',need:1},
 lettuce:{n:'상추',t:12*H,tt:'12시간',c:'#8fd05f',acc:'lettucehat',need:3},
 tulip:{n:'튤립',t:18*H,tt:'18시간',c:'#ff6f91',acc:'tulipband',need:3},
 carrot:{n:'당근',t:24*H,tt:'하루',c:'#ff8a34',acc:'carrotbag',need:3},
 berry:{n:'딸기',t:36*H,tt:'하루 반',c:'#e8323c',acc:'berrybag',need:3},
 tomato:{n:'방울토마토',t:48*H,tt:'이틀',c:'#e5402f',acc:'tomatoneck',need:3},
 sunflower:{n:'해바라기',t:48*H,tt:'이틀',c:'#ffc527',acc:'sunneck',need:3},
 pumpkin:{n:'호박',t:72*H,tt:'사흘',c:'#f08a24',acc:'pumpkinhat',need:3}};
const KEYS=Object.keys(CROPS);
const G=window.DSD_GARDEN={CROPS,KEYS};
const $=i=>document.getElementById(i);

/* ---------- 저장과 성장 계산 ----------
   물을 준 뒤 24시간 동안 자라고, 흙이 마르면 멈춰 있어요. 시들거나 죽지 않아요. */
const LSK='chapel.garden';
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(LSK))}catch(e){}
 d=d&&typeof d==='object'?d:{};const p=Array.isArray(d.p)?d.p:[],h=d.h&&typeof d.h==='object'?d.h:{};
 return{p:Array.from({length:N},(_,i)=>{const q=p[i];return q&&CROPS[q.c]?{c:q.c,g:Math.max(0,+q.g||0),w:+q.w||0}:null}),h:Object.fromEntries(KEYS.map(k=>[k,Math.max(0,h[k]|0)])),note:d.note?1:0}}
function store(d){try{localStorage.setItem(LSK,JSON.stringify(d));return true}catch(e){return false}}
const grown=(q,now)=>Math.min(CROPS[q.c].t,q.g+Math.max(0,Math.min(now-q.w,WET)));
const ripe=(q,now)=>grown(q,now)>=CROPS[q.c].t;
const dry=(q,now)=>!ripe(q,now)&&now-q.w>=WET;
const thirsty=(q,now)=>!ripe(q,now)&&now-q.w>=WET/2; /* 절반쯤 마르면 미리 줄 수 있어요 */
const stage=(q,now)=>{const k=grown(q,now)/CROPS[q.c].t;return k>=1?3:k>=.45?2:k>=.08?1:0};
function dur(ms){const m=Math.max(1,Math.ceil(ms/6e4));if(m<60)return m+'분';const h=Math.floor(m/60);if(h<24)return h+'시간'+(m%60&&h<6?' '+(m%60)+'분':'');const d=Math.floor(h/24);return d+'일'+(h%24?' '+(h%24)+'시간':'')}
G._t={load,store,grown,ripe,dry,stage,WET};

/* ---------- 3D ---------- */
G.build=ctx=>{
 const {T,canvasTex,setB,textTex}=ctx,EXT=64,Y={scene:new T.Scene(),hits:[],seats:[],EXT};const S=Y.scene;
 let sd=77;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 /* 여러 조각을 색과 함께 한 덩어리로 합치기 (그리는 횟수를 줄여 휴대폰에서도 가볍게) */
 const cache={};const geo=(k,f)=>cache[k]||(cache[k]=f().toNonIndexed());
 const kinds={s:()=>new T.SphereGeometry(1,9,7),b:()=>new T.BoxGeometry(1,1,1),c:()=>new T.CylinderGeometry(1,1,1,9),k:()=>new T.ConeGeometry(1,1,8),l:()=>new T.SphereGeometry(1,6,4),r:()=>new T.CylinderGeometry(.62,1,1,4,1).rotateY(Math.PI/4),t:()=>new T.CylinderGeometry(0,1,1,4,1).rotateY(Math.PI/4)};
 const e=new T.Euler(),qn=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),cl=new T.Color();
 function pack(){const it=[];const P={
   add(k,c,x,y,z,sx,sy,sz,rx,ry,rz){const m=new T.Matrix4().compose(v1.set(x,y,z),qn.setFromEuler(e.set(rx||0,ry||0,rz||0)),v2.set(sx,sy==null?sx:sy,sz==null?sx:sz));it.push([k,c,m]);return P},
   at(m4,o){o.items.forEach(([k,c,m])=>it.push([k,c,m4.clone().multiply(m)]));return P},
   items:it,
   geom(){let n=0;it.forEach(([k])=>n+=geo(k,kinds[k]).attributes.position.count);const ps=new Float32Array(n*3),ns=new Float32Array(n*3),cs=new Float32Array(n*3);let o=0;const nm=new T.Matrix3(),v=new T.Vector3();
    it.forEach(([k,c,m])=>{const g=geo(k,kinds[k]),p=g.attributes.position,q=g.attributes.normal;nm.getNormalMatrix(m);cl.set(c);for(let i=0;i<p.count;i++,o+=3){v.fromBufferAttribute(p,i).applyMatrix4(m);ps[o]=v.x;ps[o+1]=v.y;ps[o+2]=v.z;v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();ns[o]=v.x;ns[o+1]=v.y;ns[o+2]=v.z;cs[o]=cl.r;cs[o+1]=cl.g;cs[o+2]=cl.b}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(ps,3));g.setAttribute('normal',new T.BufferAttribute(ns,3));g.setAttribute('color',new T.BufferAttribute(cs,3));return g}};return P}
 const vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
 const put=(p,x,y,z,parent)=>{const m=new T.Mesh(p.geom(),vm);m.position.set(x||0,y||0,z||0);m.castShadow=m.receiveShadow=true;(parent||S).add(m);return m};
 const hit=(w,h,d,x,y,z,k)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));m.position.set(x,y,z);m.userData.hit=k;S.add(m);Y.hits.push(m);return m};
 const jit=(c,a)=>{cl.set(c);const h={};cl.getHSL(h);return'#'+new T.Color().setHSL(h.h,h.s,Math.max(0,Math.min(1,h.l+(R()-.5)*a))).getHexString()};

 /* 하늘과 빛 (늘 봄) */
 S.fog=new T.Fog('#dff0f7',60,150);S.background=new T.Color('#dff0f7');
 const sky=new T.Mesh(new T.SphereGeometry(170,24,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:canvasTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4c9be6');g.addColorStop(.32,'#84c3f2');g.addColorStop(.48,'#d4edfb');g.addColorStop(.52,'#f3fafc');g.addColorStop(1,'#dff0f7');x.fillStyle=g;x.fillRect(0,0,w,h)})}));sky.renderOrder=-1;S.add(sky);Y.sky=sky;
 {const cp=new T.MeshBasicMaterial({color:'#ffffff',fog:false,transparent:true,opacity:.93}),g=new T.Group(),sg=new T.SphereGeometry(1,10,8);for(let i=0;i<12;i++){const a=i/12*6.283+R()*.3,el=.2+R()*.32;for(let k=0;k<4;k++){const b=new T.Mesh(sg,cp);b.position.set(Math.cos(a)*Math.cos(el)*92+(k-1.5)*4.2*Math.sin(a),Math.sin(el)*92+R()*2,Math.sin(a)*Math.cos(el)*92-(k-1.5)*4.2*Math.cos(a));b.scale.set(4+R()*3,2.4+R()*1.4,4);g.add(b)}}S.add(g);Y.clouds=g}
 S.add(new T.HemisphereLight('#eaf5ff','#8aa45f',.72));
 const sun=new T.DirectionalLight('#fff0cf',.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun,sun.target);

 /* 땅 */
 const flatP=(w,d,mat,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),mat);m.position.set(x,y,z);m.receiveShadow=true;S.add(m);return m};
 const grass=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#6f9c4e';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){x.fillStyle=`hsla(${82+R()*24},${30+R()*14}%,${36+R()*16}%,.5)`;const a=R()*w,b=R()*h;x.fillRect(a,b,1.5,3+R()*5)}});
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(12,24);
 flatP(420,420,new T.MeshLambertMaterial({color:'#7ea25c'}),0,-.06,32);
 flatP(64,128,new T.MeshLambertMaterial({map:grass}),0,0,32);
 const dirt=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#b99a70';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.fillStyle=`hsla(${30+R()*10},${28+R()*16}%,${50+R()*18}%,.6)`;x.beginPath();x.ellipse(R()*w,R()*h,2+R()*7,2+R()*4,R()*3,0,7);x.fill()}});dirt.wrapS=dirt.wrapT=T.RepeatWrapping;
 const path=(w,d,x,z,k)=>{const t=dirt.clone();t.needsUpdate=true;t.repeat.set(w/4,d/4);flatP(w,d,new T.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2*k,polygonOffsetUnits:-2*k}),x,.01+.006*k,z)};
 path(64,3.4,0,8.2,1);path(3.4,114,0,35,2);path(26,2.6,-13,66,1);path(24,2.6,12,48,1);

 /* 나무·꽃 부품 */
 const tree=(p,x,z,s,fruit)=>{const g=fruit?'#6fae4a':'#5f9f46';p.add('c','#8a6040',x,1*s,z,.2*s,2*s,.2*s);[[0,2.7,0,1.25],[.75,2.35,.25,.85],[-.75,2.4,-.15,.9],[.1,2.4,.75,.85],[0,3.4,-.1,.85]].forEach(([a,b,c,r])=>p.add('s',jit(g,.07),x+a*s,b*s,z+c*s,r*s,r*.9*s,r*s));
  if(fruit)for(let i=0;i<9;i++){const a=i*2.4,b=.5+i%3*.55;p.add('l',fruit,x+Math.cos(a)*1.25*s,(2+b)*s,z+Math.sin(a)*1.2*s,.15*s)}};
 /* 울타리와 숲 */
 {const p=pack(),q=pack();const post=(x,z)=>p.add('b','#f4ecdc',x,.55,z,.16,1.1,.16);
  for(let x=-32;x<=32;x+=2.6667){post(x,-32);post(x,96)}for(let z=-32;z<=96;z+=2.6667){post(-32,z);if(Math.abs(z-8.2)>2.4)post(32,z)}
  [.45,.85].forEach(y=>{p.add('b','#f4ecdc',0,y,-32,64,.1,.07).add('b','#f4ecdc',0,y,96,64,.1,.07).add('b','#f4ecdc',-32,y,32,.07,.1,128).add('b','#f4ecdc',32,y,-13.2,.07,.1,37.6).add('b','#f4ecdc',32,y,53.3,.07,.1,85.4)});put(p);
  for(let i=0;i<46;i++){const u=i/46*384,a=u<64?[-32+u,-37]:u<192?[37,-32+(u-64)]:u<256?[32-(u-192),101]:[-37,96-(u-256)];if(a[0]>30&&Math.abs(a[1]-8)<6)continue;tree(q,a[0]+(a[0]===37?1:a[0]===-37?-1:0)*R()*5+(R()-.5)*3,a[1]+(a[1]===-37?-1:a[1]===101?1:0)*R()*5+(R()-.5)*3,1.1+R()*.8)}
  for(let i=0;i<16;i++){const a=i/16*6.283,r=88+R()*22;q.add('s',jit('#8dbb74',.08),Math.cos(a)*r,-6,32+Math.sin(a)*(r+30),26+R()*14,13+R()*9,20)}put(q)}
 /* 들꽃 */
 {const n=420,f=new T.InstancedMesh(new T.SphereGeometry(.09,6,5),new T.MeshLambertMaterial({color:'#ffffff'}),n),m=new T.Matrix4(),c=['#ffffff','#ffe26a','#ff9fc0','#c6a8ff','#ffb27a'];
  for(let i=0,g=0;i<n&&g<4000;g++){const x=(R()-.5)*62,z=-31+R()*126;if(Math.abs(z-8.2)<2.2||Math.abs(x)<2.2||(Math.abs(x)<20&&z>-20.5&&z<4.5)||Math.hypot(x+17,z-28)<8.6||Math.abs(z-66)<1.6||Math.abs(z-48)<1.6)continue;m.makeTranslation(x,.12+R()*.1,z);f.setMatrixAt(i,m);f.setColorAt(i,cl.set(c[i%5]));i++}S.add(f)}

 /* 북쪽: 오두막 · 풍차 · 우물 · 헛간 */
 Y.obs=[];const ob=(cx,cz,hw,hd)=>Y.obs.push({cx,cz,hw,hd});
 {const p=pack();const x=-9,z=-27;p.add('b','#f7efdf',x,1.7,z,8,3.4,5.4).add('b','#a86f45',x,.15,z,8.4,.3,5.8);
  p.add('r','#c9583f',x,4.3,z,6.5,2,4.6).add('b','#8f5a38',x,1.15,z+2.75,1.3,2.3,.1).add('s','#f2c46d',x+.42,1.1,z+2.84,.07);
  [-2.6,2.6].forEach(a=>{p.add('b','#8f5a38',x+a,1.9,z+2.72,1.7,1.4,.08).add('b','#bfe3f5',x+a,1.9,z+2.78,1.45,1.15,.06).add('b','#8f5a38',x+a,1.9,z+2.82,.08,1.15,.04).add('b','#a86f45',x+a,1.05,z+2.95,1.8,.28,.4);for(let i=0;i<6;i++)p.add('l',['#ff6f91','#ffe26a','#ffffff'][i%3],x+a-.7+i*.28,1.32,z+2.98,.15)});
  p.add('b','#b5674a',x+2.4,5.1,z-.4,.8,2,.8).add('b','#d9b48c',x,.12,z+3.5,2.2,.18,1.3);
  /* 풍차 */
  const a=12,b=-27;p.add('r','#f7efdf',a,3.4,b,2.7,6.8,2.7).add('t','#c9583f',a,7.6,b,2.3,1.8,2.3).add('b','#8f5a38',a,1.1,b+1.86,1.2,2.2,.3).add('b','#bfe3f5',a,4.1,b+1.5,.9,.9,.2);
  /* 헛간 */
  const c=24,d=-20;p.add('b','#b5523f',c,2,d,7,4,8).add('r','#6f4a36',c,5,d,5.9,2,6.5).add('b','#f7efdf',c-3.55,1.5,d,.1,3,3.2).add('b','#b5523f',c-3.62,1.5,d,.06,.22,3.9,.75).add('b','#b5523f',c-3.62,1.5,d,.06,.22,3.9,-.75);
  /* 짚단 */
  [[17.6,-22.6],[17.6,-20.9],[17.7,-17.4]].forEach(([i,j])=>p.add('c','#e4c36a',i,.75,j,.75,1.4,.75,0,0,Math.PI/2));p.add('c','#e4c36a',17.6,2.05,-21.75,.72,1.4,.72,0,0,Math.PI/2);
  /* 우물 */
  p.add('c','#b9b2a6',-25,.5,1,1.3,1,1.3).add('c','#4f9fd0',-25,1.01,1,1.05,.03,1.05).add('b','#8f5a38',-26.1,1.7,1,.16,2.6,.16).add('b','#8f5a38',-23.9,1.7,1,.16,2.6,.16).add('t','#c9583f',-25,3.5,1,2.1,1.1,1.6).add('c','#6f4a36',-25,2.5,1,.1,2.2,.1,0,0,Math.PI/2).add('c','#a86f45',-25,1.7,1,.28,.45,.28);
  /* 허수아비 */
  p.add('c','#8a6040',-23.6,1.2,-9,.09,2.4,.09).add('b','#4f7fb8',-23.6,1.65,-9,.85,.95,.4).add('c','#4f7fb8',-23.6,1.9,-9,.13,2.3,.13,0,0,Math.PI/2).add('s','#f3dcae',-23.6,2.55,-9,.38).add('c','#e0b95c',-23.6,2.8,-9,.68,.07,.68).add('k','#e0b95c',-23.6,3.1,-9,.36,.6,.36).add('l','#3a2a20',-23.73,2.6,-8.64,.045).add('l','#3a2a20',-23.47,2.6,-8.64,.045).add('b','#c8333a',-23.6,2.18,-8.95,.55,.12,.5);
  put(p);ob(-9,-27,4.4,3.4);ob(12,-27,2.2,2.2);ob(24,-20,3.8,4.2);ob(17.6,-20.4,1,2.9);ob(-25,1,1.6,1.4);ob(-23.6,-9,.5,.5);
  const bl=pack();for(let i=0;i<4;i++){const r=i*Math.PI/2,cx=Math.cos(r),sy=Math.sin(r);bl.add('b','#8f5a38',cx*1.9,sy*1.9,0,3.8,.14,.1,0,0,r).add('b','#fffaf0',cx*2.2-sy*.4,sy*2.2+cx*.4,.02,2.9,.75,.05,0,0,r)}bl.add('s','#8f5a38',0,0,0,.28);Y.blades=put(bl,12,5.9,-25)}

 /* 남쪽: 연못 · 과수원 · 라벤더 · 온실 · 닭장 · 정자 */
 {const p=pack();
  const w=new T.Mesh(new T.CircleGeometry(7,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#6fbce0',roughness:.18,metalness:.1}));w.position.set(-17,.05,28);S.add(w);Y.water=w;
  for(let i=0;i<34;i++){const a=i/34*6.283;p.add('s',jit('#b7b0a3',.12),-17+Math.cos(a)*7.2,.1,28+Math.sin(a)*7.2,.55+R()*.25,.34,.5+R()*.2)}
  [[-19.5,26],[-14,30.4],[-18,31.6],[-13.4,25.6]].forEach(([x,z],i)=>{p.add('c','#5fa554',x,.1,z,.75,.04,.75);if(i%2)for(let k=0;k<6;k++)p.add('l','#ffb3cf',x+Math.cos(k*1.05)*.2,.28,z+Math.sin(k*1.05)*.2,.13,.2,.13)});
  for(let i=0;i<14;i++)p.add('c','#6f9f4a',-23.2+R()*2,.8,23+R()*2.6,.04,1.6,.04).add('c','#7a5230',-23.2+R()*2,1.5,23+R()*2.6,.08,.4,.08);
  ob(-17,28,6.6,6.6);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=9+i*7,z=17+j*7.4;tree(p,x,z,1.25,['#e8323c','#ff9a3a','#ffd84f'][i]);ob(x,z,.5,.5)}
  for(let r=0;r<8;r++)for(let k=0;k<26;k++){const x=-28+k*.92,z=42.5+r*2.4;p.add('l','#5f8f4e',x,.16,z,.42,.24,.4);for(let i=0;i<4;i++){const a=i*1.6+R(),q=.2;p.add('l',jit('#9a7be0',.14),x+Math.cos(a)*q,.72+R()*.14,z+Math.sin(a)*q,.1,.34,.1)}}
  /* 온실 */
  const gm=new T.MeshStandardMaterial({color:'#d8f3ff',transparent:true,opacity:.34,roughness:.1,side:T.DoubleSide});const gh=new T.Mesh(new T.CylinderGeometry(4,4,11,20,1,true,0,Math.PI).rotateZ(Math.PI/2),gm);gh.position.set(19,.1,60);S.add(gh);
  for(let i=0;i<=5;i++)for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI;p.add('b','#ffffff',13.5+i*2.2,.1+Math.sin(a)*4,60+Math.cos(a)*4,.12,1.08,.12,-(a),0,0)}
  for(let i=0;i<9;i++)[-1.6,1.6].forEach(z=>p.add('c','#c9764a',14.6+i*1.1,.35,60+z,.34,.6,.34).add('s',jit('#6fae4a',.1),14.6+i*1.1,.95,60+z,.45).add('l',['#ff6f91','#ffe26a','#ff9a3a'][i%3],14.6+i*1.1,1.35,60+z,.17));ob(19,60,5.8,4.1);
  /* 닭장 */
  [[9,72,27,72],[9,86,27,86],[9,72,9,86],[27,72,27,86]].forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),h=a===c;for(let k=0;k<=L;k+=2)p.add('b','#b98a5a',h?a:a+k,.4,h?b+k:b,.14,.8,.14);[.3,.62].forEach(y=>p.add('b','#b98a5a',(a+c)/2,y,(b+d)/2,h?.08:L,.09,h?L:.08))});
  p.add('b','#e6b45a',23.4,1.1,75.4,3.2,1.8,2.8).add('r','#c9583f',23.4,2.5,75.4,2.8,1.1,2.5).add('b','#4a3020',23.4,.75,76.85,.8,1,.06);ob(18,79,9.4,7.4);
  /* 정자 (앉기) */
  const gx=-17,gz=81;p.add('c','#e0cba4',gx,.12,gz,4.2,.24,4.2).add('k','#c9583f',gx,4.6,gz,5,2.2,5).add('s','#f2c46d',gx,5.75,gz,.25);for(let i=0;i<6;i++){const a=i/6*6.283+.52;p.add('c','#f7efdf',gx+Math.cos(a)*3.7,1.9,gz+Math.sin(a)*3.7,.14,3.4,.14)}
  [[-1.9,0],[1.9,0]].forEach(([dx],i)=>{p.add('b','#a86f45',gx+dx,.68,gz-.6,.7,.12,2.6).add('b','#8f5a38',gx+dx,.45,gz-1.6,.5,.4,.14).add('b','#8f5a38',gx+dx,.45,gz+.4,.5,.4,.14);hit(1.1,1,2.9,gx+dx,.8,gz-.6,{k:'bench',b:i});[-1.2,0].forEach(o=>Y.seats.push({x:gx+dx,z:gz+o,y:.6,r:dx<0?Math.PI/2:-Math.PI/2,ax:gx+dx*.45,az:gz+o,b:i}))});
  /* 벤치: 연못 옆 */
  p.add('b','#a86f45',-17,.5,37.4,3,.12,.7).add('b','#a86f45',-17,.95,37.75,3,.5,.1).add('b','#8f5a38',-18.2,.25,37.4,.14,.5,.6).add('b','#8f5a38',-15.8,.25,37.4,.14,.5,.6);hit(3.2,1.3,1.1,-17,.7,37.5,{k:'bench',b:2});[-.8,.8].forEach(o=>Y.seats.push({x:-17+o,z:37.35,y:.45,r:Math.PI,ax:-17+o,az:36.4,b:2}));
  /* 큰 나무 */
  tree(p,0,90,2.6);ob(0,90,.8,.8);put(p)}
 /* 닭 */
 Y.hens=[];for(let i=0;i<6;i++){const p=pack(),w=['#ffffff','#f3dcae','#b5714a'][i%3];p.add('s',w,0,.42,0,.3,.28,.4).add('s',w,0,.78,.28,.18).add('k','#ff9a3a',0,.76,.5,.05,.14,.05,Math.PI/2).add('l','#e8323c',0,.97,.28,.05,.1,.1).add('k',w,0,.6,-.4,.16,.4,.1,-.7).add('l','#22252c',-.1,.82,.41,.025).add('l','#22252c',.1,.82,.41,.025).add('c','#ff9a3a',-.1,.1,0,.025,.2,.025).add('c','#ff9a3a',.1,.1,0,.025,.2,.025);Y.hens.push({m:put(p,12+R()*12,0,78+R()*6),x:12+R()*12,z:78+R()*6,w:R()*4})}
 /* 나비 */
 Y.flies=[];for(let i=0;i<9;i++){const g=new T.Group(),mt=new T.MeshBasicMaterial({color:['#ffd84f','#ffffff','#ff9fc0'][i%3],side:T.DoubleSide});[-1,1].forEach(q=>{const w=new T.Mesh(new T.CircleGeometry(.16,8).rotateX(-Math.PI/2).translate(q*.13,0,0),mt);g.add(w)});S.add(g);Y.flies.push({g,cx:(R()-.5)*34,cz:-16+R()*50,p:R()*6})}

 /* 입구 아치 (광장 쪽 = 오른쪽) */
 {const p=pack();[6.2,10.2].forEach(z=>p.add('c','#8f5a38',30.6,1.8,z,.16,3.6,.16));for(let i=0;i<=14;i++){const a=i/14*Math.PI;p.add('s',jit('#5f9f46',.1),30.6,3.4+Math.sin(a)*1.2,8.2+Math.cos(a)*2,.38);if(i%2)p.add('l',['#ff9fc0','#ffffff'][i%4>1?1:0],30.4,3.5+Math.sin(a)*1.25,8.2+Math.cos(a)*2.05,.2)}put(p);
  const sg=new T.Mesh(new T.PlaneGeometry(2.6,.7),new T.MeshBasicMaterial({map:textTex('광장으로',384,104,'700 60px "Gowun Batang",serif','#5a3a22','#fff3d6'),side:T.DoubleSide}));sg.position.set(30.35,3.35,8.2);sg.rotation.y=-Math.PI/2;S.add(sg);hit(1.6,5,4.6,30.8,2.5,8.2,'gexit')}

 /* ---------- 밭 24칸 ---------- */
 const CX=[-17,-11,-5,5,11,17],CZ=[1.2,-5,-11.2,-17.4];
 const soil=c=>canvasTex(128,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<6;i++){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,i*21.3+13,w,8);x.fillStyle='rgba(255,230,190,.13)';x.fillRect(0,i*21.3+2,w,6)}for(let i=0;i<160;i++){x.fillStyle=`rgba(${R()<.5?'40,22,10':'220,180,130'},.25)`;x.fillRect(R()*w,R()*h,2,2)}});
 const soilWet=new T.MeshLambertMaterial({map:soil('#6b4327')}),soilDry=new T.MeshLambertMaterial({map:soil('#b08a5e')}),bedG=new T.BoxGeometry(4,.3,4),hot=new T.Mesh(new T.RingGeometry(2.7,2.95,4,1,Math.PI/4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.95,side:T.DoubleSide}));hot.visible=false;S.add(hot);
 {const p=pack();CZ.forEach(z=>CX.forEach(x=>{[[0,2.1,4.4,.18],[0,-2.1,4.4,.18],[2.1,0,.18,4.4],[-2.1,0,.18,4.4]].forEach(([a,b,w,d])=>p.add('b','#b98a5a',x+a,.2,z+b,w,.42,d))}));put(p)}
 const spr=(draw,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:canvasTex(128,128,draw),transparent:true,depthWrite:false,depthTest:false}));m.scale.setScalar(s);m.renderOrder=5;return m};
 const dropT=(x)=>{x.fillStyle='rgba(20,30,50,.72)';x.beginPath();x.arc(64,64,56,0,7);x.fill();x.fillStyle='#7fd0ff';x.beginPath();x.moveTo(64,24);x.bezierCurveTo(92,60,98,72,94,82);x.arc(64,80,30,.1,Math.PI-.1);x.bezierCurveTo(30,72,36,60,64,24);x.fill();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(52,82,6,11,.4,0,7);x.fill()};
 const okT=(x)=>{x.fillStyle='#f2c46d';x.beginPath();x.arc(64,64,56,0,7);x.fill();x.strokeStyle='#3a2608';x.lineWidth=13;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(38,66);x.lineTo(57,85);x.lineTo(92,45);x.stroke()};
 const pl=Y.plots=[];CZ.forEach((z,r)=>CX.forEach((x,c)=>{const i=r*6+c,b=new T.Mesh(bedG,soilDry);b.position.set(x,.2,z);b.receiveShadow=true;b.userData.hit={k:'plot',i};S.add(b);Y.hits.push(b);const d=spr(dropT,1),o=spr(okT,1);d.position.set(x,2.2,z);o.position.set(x,2.6,z);d.visible=o.visible=false;S.add(d,o);pl.push({x,z,b,d,o,key:'',m:null})}));
 /* 작물 모양: 단계 0 씨앗 · 1 새싹 · 2 자라는 중 · 3 수확 */
 const spots=n=>{const o=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)o.push([(i-(n-1)/2)*(3.6/n),(j-(n-1)/2)*(3.6/n)]);return o};
 const cropG={};
 function cropGeom(c,st){const k=c+st;if(cropG[k])return cropG[k];const p=pack();const grn='#5fae45',dk='#3f8f3a';
  if(st===0)spots(3).forEach(([x,z])=>p.add('s','#8a5a36',x,.03,z,.26,.13,.26).add('l','#d8f0a0',x,.17,z,.06,.09,.06));
  else if(st===1&&c!=='sprout')spots(3).forEach(([x,z])=>{p.add('c',grn,x,.18,z,.03,.36,.03);[-1,1].forEach(q=>p.add('l',jit('#8fd860',.08),x+q*.15,.4,z,.17,.06,.1,0,0,q*.5))});
  else if(c==='sprout')spots(6).forEach(([x,z])=>{const h=st===1?.2:st===2?.32:.46;p.add('c','#d8f0b0',x,h/2,z,.025,h,.025);[-1,1].forEach(q=>p.add('l',jit('#6fcf4a',.1),x+q*.1,h+.03,z+(R()-.5)*.08,.13,.05,.09,0,R(),q*.4))});
  else if(c==='lettuce')spots(3).forEach(([x,z])=>{const s=st===3?1:.6;for(let i=0;i<8;i++){const a=i*.785+R()*.2;p.add('l',jit('#8fd65a',.1),x+Math.cos(a)*.3*s,.22*s,z+Math.sin(a)*.3*s,.3*s,.09*s,.24*s,0,-a,.75)}for(let i=0;i<5;i++){const a=i*1.256;p.add('l',jit('#c4ec86',.08),x+Math.cos(a)*.13*s,.36*s,z+Math.sin(a)*.13*s,.18*s,.2*s,.16*s,0,-a,.5)}});
  else if(c==='tulip')spots(4).forEach(([x,z],n)=>{const h=st===3?.95:.55,f=['#ff5f86','#ffd23f','#ffffff','#b48cff','#ff8a4a'][n%5];p.add('c',grn,x,h/2,z,.03,h,.03);[-1,1].forEach(q=>p.add('l',jit(dk,.08),x+q*.12,h*.36,z,.06,h*.4,.12,0,R()*2,-q*.35));if(st===3){p.add('s',f,x,h+.14,z,.16,.22,.16);for(let i=0;i<3;i++)p.add('k',f,x+Math.cos(i*2.1)*.09,h+.33,z+Math.sin(i*2.1)*.09,.075,.18,.075)}else p.add('s','#a8d86a',x,h+.08,z,.08,.14,.08)});
  else if(c==='carrot')spots(4).forEach(([x,z])=>{const s=st===3?1:.62;if(st===3)p.add('c','#ff8427',x,.1,z,.17,.3,.17).add('s','#ff8427',x,.25,z,.17,.08,.17);for(let i=0;i<7;i++){const a=i*.9;p.add('k',jit('#57b343',.1),x+Math.cos(a)*.14*s,(.28+.32)*s,z+Math.sin(a)*.14*s,.075*s,.75*s,.075*s,Math.sin(a)*.42,0,-Math.cos(a)*.42)}});
  else if(c==='berry')spots(3).forEach(([x,z])=>{const s=st===3?1:.75;for(let i=0;i<9;i++){const a=i*.7,r=.16+.2*(i%2);p.add('l',jit('#4fa045',.1),x+Math.cos(a)*r*s,(.3+.08*(i%3))*s,z+Math.sin(a)*r*s,.22*s,.07*s,.19*s,0,-a,.3)}for(let i=0;i<5;i++){const a=i*1.256+.3,X=x+Math.cos(a)*.45*s,Z=z+Math.sin(a)*.45*s;if(st===3)p.add('k','#ea2f3b',X,.18,Z,.13,.26,.13,Math.PI,0,0).add('l','#ea2f3b',X,.3,Z,.13,.08,.13).add('l','#6fbf4a',X,.36,Z,.1,.03,.1);else p.add('l','#ffffff',X,.36,Z,.1,.05,.1).add('l','#ffd84f',X,.4,Z,.04)}});
  else if(c==='tomato')spots(3).forEach(([x,z])=>{const h=st===3?1.7:1.15;p.add('c','#c79a62',x,.95,z,.04,1.9,.04);for(let i=0;i<8;i++){const a=i*2.4,y=.3+i/8*h;p.add('l',jit('#4f9f45',.1),x+Math.cos(a)*.2,y,z+Math.sin(a)*.2,.3,.14,.24,0,-a,.4)}for(let i=0;i<9;i++){const a=i*2.1+.6,y=.35+i/9*(h-.25);p.add('l',st===3?jit('#e8392a',.06):'#a9d65c',x+Math.cos(a)*.32,y,z+Math.sin(a)*.32,st===3?.125:.08)}});
  else if(c==='sunflower')spots(3).forEach(([x,z],n)=>{const h=(st===3?2.05:1.2)+n%3*.12;p.add('c','#5a9f40',x,h/2,z,.05,h,.05);for(let i=0;i<4;i++){const q=i%2?1:-1;p.add('l',jit('#5fae45',.08),x+q*.24,h*(.25+i*.15),z,.27,.05,.17,0,0,q*.45)}if(st===3){p.add('c','#6a4020',x,h,z+.1,.23,.1,.23,Math.PI/2-.25,0,0);for(let i=0;i<13;i++){const a=i/13*6.283;p.add('l',i%2?'#ffc91f':'#ffb400',x+Math.cos(a)*.35,h+Math.sin(a)*.34,z+.08-Math.sin(a)*.08,.17,.075,.04,0,0,a)}}else p.add('s','#7fbf4a',x,h+.05,z,.17)});
  else if(c==='pumpkin')spots(2).forEach(([x,z])=>{for(let i=0;i<9;i++){const a=i*.75,r=.45+.3*(i%2);p.add('l',jit('#4f9a40',.1),x+Math.cos(a)*r,.24+.08*(i%2),z+Math.sin(a)*r,.3,.06,.27,0,-a,.15)}if(st===3){for(let i=0;i<8;i++){const a=i*.785;p.add('s',i%2?'#f58f22':'#ef7f16',x+Math.cos(a)*.26,.48,z+Math.sin(a)*.26,.33,.44,.33)}p.add('c','#5a7f35',x,.98,z,.07,.28,.07,.2)}else for(let i=0;i<3;i++)p.add('k','#ffc23a',x+Math.cos(i*2.1)*.4,.42,z+Math.sin(i*2.1)*.4,.17,.24,.17,Math.PI,0,0)});
  return cropG[k]=p.geom()}
 Y.sync=()=>{const d=load(),now=Date.now();pl.forEach((o,i)=>{const q=d.p[i],st=q?stage(q,now):-1,key=q?q.c+st:'';o.b.material=q&&!dry(q,now)?soilWet:soilDry;o.o.visible=st===3;o.d.visible=!!q&&dry(q,now);
   if(key!==o.key){if(o.m)S.remove(o.m);o.m=null;o.key=key;if(q){const m=new T.Mesh(cropGeom(q.c,st),vm);m.position.set(o.x,.35,o.z);m.castShadow=m.receiveShadow=true;S.add(m);o.m=m;o.pop=1}}
   if(q&&o.m){const g=grown(q,now)/CROPS[q.c].t,r=[0,.08,.45,1],k=st===3?1:Math.min(1,(g-r[st])/(r[st+1]-r[st]));o.sc=st===3?1:.82+.18*k}});Y.last=now};
 Y.mark=i=>{const o=pl[i];hot.visible=!!o;if(o)hot.position.set(o.x,.46,o.z)};
 /* 아이콘: 실제 작물 모양을 찍어서 사용 */
 let ir=null;const ico={};Y.icon=c=>{if(ico[c])return ico[c];if(!ir){const cv=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(128,128,false);const s=new T.Scene();s.add(new T.HemisphereLight('#ffffff','#9ab07a',1));const l=new T.DirectionalLight('#fff4e0',.7);l.position.set(2,5,5);s.add(l);ir={r,s,cam:new T.PerspectiveCamera(30,1,.1,40)}}
  const g=cropGeom(c,3),m=new T.Mesh(g,vm);g.computeBoundingBox();const h=g.boundingBox.max.y;m.position.y=-h/2;ir.s.add(m);const d=7.2+h*.6;ir.cam.position.set(0,d*.55,d*.84);ir.cam.lookAt(0,0,0);ir.r.setClearColor(0,0);ir.r.render(ir.s,ir.cam);ir.s.remove(m);return ico[c]=ir.r.domElement.toDataURL()};

 /* 걷기 */
 const B={x0:-31,x1:31,z0:-31,z1:95},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 Y.inObs=(x,z,m=.35)=>Y.obs.find(o=>Math.abs(x-o.cx)<o.hw+m&&Math.abs(z-o.cz)<o.hd+m);
 Y.walk=(x,z)=>{x=clamp(x,B.x0,B.x1);z=clamp(z,B.z0,B.z1);const o=Y.inObs(x,z,.4);if(o){const px=o.hw+.45-Math.abs(x-o.cx),pz=o.hd+.45-Math.abs(z-o.cz);if(px<pz)x=o.cx+Math.sign(x-o.cx||1)*(o.hw+.45);else z=o.cz+Math.sign(z-o.cz||1)*(o.hd+.45)}return[clamp(x,B.x0,B.x1),clamp(z,B.z0,B.z1)]};
 const clear=(ax,az,bx,bz)=>{const n=Math.max(2,Math.ceil(Math.hypot(bx-ax,bz-az)/.35));for(let i=1;i<n;i++)if(Y.inObs(ax+(bx-ax)*i/n,az+(bz-az)*i/n,.3))return false;return true};
 Y.route=(ax,az,bx,bz)=>{if(clear(ax,az,bx,bz))return[];const V=[{x:ax,z:az},{x:bx,z:bz}];Y.obs.forEach(o=>[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{const x=o.cx+u*(o.hw+.8),z=o.cz+v*(o.hd+.8);if(x>B.x0&&x<B.x1&&z>B.z0&&z<B.z1&&!Y.inObs(x,z,.3))V.push({x,z})}));
  const D=V.map(()=>1e9),pr=V.map(()=>-1),dn=V.map(()=>false);D[0]=0;for(;;){let u=-1;for(let i=0;i<V.length;i++)if(!dn[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0||u===1)break;dn[u]=true;for(let v=0;v<V.length;v++){if(dn[v])continue;const d=D[u]+Math.hypot(V[v].x-V[u].x,V[v].z-V[u].z);if(d<D[v]&&clear(V[u].x,V[u].z,V[v].x,V[v].z)){D[v]=d;pr[v]=u}}}
  if(pr[1]<0)return[];const out=[];for(let v=pr[1];v>0;v=pr[v])out.unshift(V[v]);return out};
 Y.spawn={x:29.4,z:8.2,r:-Math.PI/2};
 Y.cam={target:new T.Vector3(0,1,4),az:0,el:.55,rad:14,radBase:14,follow:true,solids:[[-14,-4,6,-30,-24],[20,28,6.5,-24.5,-15.5],[12.8,25.2,4.5,55.6,64.4],[-22.2,-11.8,6,76,86]]};
 let tick=0;
 Y.anim=(t,dt)=>{const c=Y.cam.target;sky.position.set(c.x,0,c.z);Y.clouds.position.set(c.x,0,c.z);Y.clouds.rotation.y=t*.004;sun.target.position.set(c.x,0,c.z-3);sun.position.set(c.x+16,34,c.z+11);
  Y.blades.rotation.z=-t*.45;Y.water.material.color.setHSL(.555,.62,.65+Math.sin(t*1.3)*.015);
  if((tick-=dt)<0){tick=1;Y.sync();if(!$('gdPop').hidden)refresh()}
  pl.forEach((o,i)=>{if(o.o.visible)o.o.position.y=2.75+Math.sin(t*3+i)*.14;if(o.d.visible)o.d.position.y=2.1+Math.sin(t*2+i)*.1;if(o.m){o.pop=Math.max(0,(o.pop||0)-dt*2.2);const k=(o.sc||1)*(1-o.pop*o.pop*.75);o.m.scale.set(o.sc||1,k,o.sc||1);o.m.rotation.z=Math.sin(t*1.4+o.x*.5+o.z)*.012}});
  if(hot.visible)hot.material.opacity=.6+Math.sin(t*4)*.35;
  Y.hens.forEach((h,i)=>{h.w-=dt;if(h.w<0){h.w=2+Math.random()*4;h.tx=11+Math.random()*10;h.tz=78+Math.random()*7}if(h.tx!=null){const dx=h.tx-h.x,dz=h.tz-h.z,d=Math.hypot(dx,dz);if(d>.1){h.x+=dx/d*dt*.9;h.z+=dz/d*dt*.9;h.m.rotation.y=Math.atan2(dx,dz);h.m.position.set(h.x,Math.abs(Math.sin(t*9+i))*.06,h.z);h.m.rotation.x=0}else h.m.rotation.x=Math.max(0,Math.sin(t*5+i))*.5}});
  Y.flies.forEach((f,i)=>{const a=t*.35+f.p;f.g.position.set(f.cx+Math.sin(a*1.3)*5,1.5+Math.sin(a*3.1)*.6,f.cz+Math.cos(a)*5);f.g.rotation.y=a*2;const w=Math.sin(t*13+i)*.9;f.g.children[0].rotation.z=-w;f.g.children[1].rotation.z=w})};
 G.Y=Y;Y.sync();return Y};

/* ---------- 지도 ---------- */
G.drawMap=(x,X,Z,sc,full,label)=>{const rc=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(X(a),Z(b),w*sc,h*sc)},dot=(c,a,b,r)=>{x.fillStyle=c;x.beginPath();x.arc(X(a),Z(b),r*sc,0,7);x.fill()};
 x.fillStyle='#5f8f4a';x.fillRect(0,0,x.canvas.width,x.canvas.height);rc('#8fc063',-32,-32,64,128);rc('#dcc08f',-32,6.5,64,3.4);rc('#dcc08f',-1.7,-22,3.4,114);rc('#dcc08f',-26,64.7,26,2.6);rc('#dcc08f',0,46.7,24,2.6);
 dot('#6fbce0',-17,28,7);for(let i=0;i<3;i++)for(let j=0;j<4;j++)dot('#4f8f3f',9+i*7,17+j*7.4,1.8);for(let r=0;r<8;r++)rc('#a88be6',-28.4,42+r*2.4,24,1.1);
 rc('#c9583f',-13,-30,8,5.6);rc('#c9583f',10,-29,4,4);rc('#a8503d',20.5,-24,7,8);rc('#d5eef8',13.5,56,11,8);rc('#e0c79a',9,72,18,14);dot('#c9583f',-17,81,4.6);dot('#3f7f35',0,90,3.6);
 const d=load(),now=Date.now();G.Y.plots.forEach((o,i)=>{const q=d.p[i];rc(q&&!dry(q,now)?'#6b4327':'#b08a5e',o.x-2.1,o.z-2.1,4.2,4.2);if(q)dot(CROPS[q.c].c,o.x,o.z,ripe(q,now)?1.5:.8)});
 rc('#8f897d',32,-32,20,128);
 if(full){label('내 밭',0,-23.4);label('연못',-17,28);label('과수원',16,28);label('라벤더',-16,51);label('온실',19,60);label('닭장',18,79);label('정자',-17,81);label('오두막',-9,-27.2);label('풍차',12,-27);label('광장 ▶',37,8.2)}};

/* ---------- 화면(UI) ---------- */
const css=document.createElement('style');css.textContent=`
#gdPop{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:7;width:min(470px,calc(100% - 20px));max-height:calc(100% - 20px);overflow:auto;box-sizing:border-box;background:rgba(20,27,44,.97);border:1px solid var(--gold);border-radius:18px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.45)}#gdPop[hidden]{display:none}.gdopen #mini,.gdopen #bagBtn{display:none!important}
#gdPop p{margin:0 0 10px;font-size:14px;line-height:1.5;color:var(--mute);word-break:keep-all}#gdPop p b{color:var(--ink)}
.gdg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:10px}.gdg button,.gdg div{display:grid;justify-items:center;align-content:start;gap:1px;min-height:96px;padding:5px 2px 7px;border:1px solid var(--line);border-radius:13px;background:var(--card);color:var(--ink);font-size:14px;line-height:1.25;box-sizing:border-box}.gdg img{width:56px;height:56px}.gdg small{color:var(--gold2);font-size:12.5px}.gdg button:active{transform:scale(.97)}
.gdc{display:flex;align-items:center;gap:9px;min-height:44px;font-size:15px;color:var(--ink)}.gdc input{width:22px;height:22px;accent-color:#d9ad55}
.gdn{display:flex;align-items:center;gap:12px;margin-bottom:10px}.gdn img{width:74px;height:74px;border-radius:14px;background:rgba(143,192,99,.28);flex:none}.gdn div{flex:1;min-width:0}.gdn b{display:block;font:700 18px "Gowun Batang",serif;color:var(--gold2);margin-bottom:6px}.gdn em{font-style:normal;font-size:14px;color:var(--ink)}
.gdb{height:10px;border-radius:9px;background:#0e1424;overflow:hidden;margin-bottom:6px}.gdb i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#7ccf5a,#f2c46d)}
.gdr{display:flex;gap:8px;flex-wrap:wrap}.gdr button{flex:1 1 120px;min-height:48px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 16px "Gowun Dodum",sans-serif;padding:0 10px}.gdr .pri{border:0;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08}.gdr .sm{flex:0 1 auto;font-weight:400;font-size:14px;color:var(--mute)}
.gdl{display:grid;gap:7px;margin-bottom:10px}.gdl>div{display:flex;align-items:center;gap:10px;padding:5px 9px 5px 5px;border:1px solid var(--line);border-radius:13px;background:var(--card);font-size:14.5px}.gdl img{width:46px;height:46px;flex:none}.gdl span{flex:1;min-width:0;line-height:1.35}.gdl small{display:block;color:var(--mute);font-size:13px}.gdl .ok small{color:var(--gold2)}.gdl button{flex:none;min-height:44px;padding:0 13px;border:1px solid var(--gold);border-radius:12px;background:transparent;color:var(--gold2);font:700 14px "Gowun Dodum",sans-serif}
@media(max-width:360px){.gdg{gap:5px}.gdg img{width:46px;height:46px}.gdg button{font-size:13px}}
`;document.head.appendChild(css);
const pop=document.createElement('div');pop.id='gdPop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','내 텃밭');$('goPop').after(pop);
let view=null,all=false;
const XB='<button class="cls" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>닫기</button>';
const toast=s=>window.DSD&&DSD.toast(s),sync=()=>{G.Y.sync()};
const sparkle=i=>{const o=G.Y.plots[i];if(G.fx)G.fx(o.x,1.3,o.z,7)};
G.close=()=>{pop.hidden=true;document.body.classList.remove('gdopen');view=null;if(G.Y)G.Y.mark(-1);if(window.DSD_PANEL)DSD_PANEL()};
const open=(v,html)=>{view=v;pop.innerHTML=html;pop.hidden=false;document.body.classList.add('gdopen');$('goPop').hidden=true;pop.scrollTop=0;pop.querySelector('.cls').onclick=G.close;if(window.DSD_PANEL)DSD_PANEL()};
const head=t=>`<div class="goh"><b>${t}</b>${XB}</div>`;
const keepNote=()=>`<p>${window.DSD_INAPP?`${window.DSD_INAPP} 안에서 심은 밭은 이 창에만 저장돼요. 오래 키우려면 <b>인터넷 브라우저로 열어서</b> 심어 주세요.`:'텃밭은 <b>지금 쓰는 이 브라우저에만</b> 저장돼요. 휴대폰을 바꾸거나 인터넷 기록을 지우면 사라져요.'}</p>`;
const count=(d,f)=>{const now=Date.now();return d.p.filter(q=>q&&f(q,now)).length};
/* 칸을 눌렀을 때 */
G.openPlot=i=>{const d=load(),q=d.p[i];G.Y.mark(i);if(!q){openSeeds(i);return}
 open({k:'plot',i},head(CROPS[q.c].n)+`<div class="gdn"><img alt="" src="${G.Y.icon(q.c)}"><div><div class="gdb"><i id="gdBar"></i></div><em id="gdMsg"></em></div></div><div class="gdr" id="gdAct"></div>`);
 view.sig='';refresh()};
function refresh(){if(!view||view.k!=='plot')return;const d=load(),q=d.p[view.i],now=Date.now();if(!q){G.close();return}
 const T0=CROPS[q.c].t,g=grown(q,now),r=ripe(q,now),dr=dry(q,now);$('gdBar').style.width=Math.max(3,g/T0*100)+'%';
 $('gdMsg').textContent=r?'다 자랐어요. 수확해 주세요':dr?'흙이 말라서 쉬고 있어요. 물을 주면 다시 자라요':'다 자라기까지 '+dur(T0-g)+(T0-g>WET-(now-q.w)?' · 물은 '+dur(WET-(now-q.w))+' 뒤에 필요해요':'');
 const th=thirsty(q,now),sig=[r,dr,th].join();if(sig===view.sig)return;view.sig=sig;const a=$('gdAct');a.innerHTML='';const i=view.i;
 const add=(t,c,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;b.onclick=f;a.append(b)};
 if(r)add('수확하기','pri',()=>harvest([i]));else{if(th)add('물 주기','pri',()=>water([i]));else add('흙이 촉촉해요','',()=>toast('아직 촉촉해요. 나중에 와서 물을 주세요'));add('뽑아내기','sm',()=>{if(view.sure){const e=load();e.p[i]=null;store(e);sync();G.close();toast('밭을 비웠어요')}else{view.sure=1;toast('한 번 더 누르면 뽑아내요. 되돌릴 수 없어요')}})}
 if(window.DSD_ALL&&!r)add('관리자: 바로 키우기','sm',()=>{const e=load();e.p.forEach(p=>{if(p)p.g=CROPS[p.c].t});store(e);sync();G.close()})}
/* 씨앗 고르기 */
function openSeeds(i){const d=load(),em=d.p.filter(q=>!q).length;if(!em){toast('빈 밭이 없어요. 다 자란 작물을 수확해 주세요');return}
 open({k:'seed',i},head('무엇을 심을까요?')+`<div class="gdg">${KEYS.map(k=>`<button type="button" data-c="${k}"><img alt="" src="${G.Y.icon(k)}">${CROPS[k].n}<small>${CROPS[k].tt}</small></button>`).join('')}</div>`+(em>1?`<label class="gdc"><input type="checkbox" id="gdAll"${all?' checked':''}>빈 밭 ${em}칸에 모두 심기</label>`:'')+keepNote()+(window.DSD_INAPP?'<div class="gdr"><button type="button" id="gdOut">인터넷 브라우저로 열기</button></div>':''));
 if($('gdAll'))$('gdAll').onchange=e=>{all=e.target.checked};if($('gdOut'))$('gdOut').onclick=()=>$('iaGo')&&$('iaGo').click();
 pop.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>plant(b.dataset.c,i))}
function plant(c,i){const d=load(),now=Date.now(),to=[];d.p.forEach((q,k)=>{if(!q&&(all||k===i))to.push(k)});if(!to.length){toast('이미 심은 밭이에요');G.close();return}
 to.forEach(k=>d.p[k]={c,g:0,w:now});if(!store(d)){toast('이 브라우저에서는 저장이 막혀 있어요. 다른 브라우저로 열어 주세요');return}
 all=false;sync();to.slice(0,8).forEach(sparkle);G.close();toast(`${CROPS[c].n}${to.length>1?' '+to.length+'칸':''} 심고 물을 줬어요. ${CROPS[c].tt} 뒤에 수확해요`)}
function water(list){const d=load(),now=Date.now();let n=0;(list||d.p.map((_,k)=>k)).forEach(k=>{const q=d.p[k];if(q&&thirsty(q,now)){q.g=grown(q,now);q.w=now;if(n++<8)sparkle(k)}});
 if(!n){toast(d.p.some(Boolean)?(count(d,ripe)===d.p.filter(Boolean).length?'모두 다 자랐어요. 수확해 주세요':'지금은 흙이 촉촉해요'):'아직 심은 것이 없어요. 씨앗부터 심어 주세요');return}
 store(d);sync();if(view)G.close();toast(n>1?`${n}칸에 물을 줬어요`:'물을 줬어요. 하루 동안 쑥쑥 자라요')}
function harvest(list){const d=load(),now=Date.now(),got={};let n=0;(list||d.p.map((_,k)=>k)).forEach(k=>{const q=d.p[k];if(q&&ripe(q,now)){got[q.c]=(got[q.c]||0)+1;d.p[k]=null;if(n++<8)sparkle(k)}});
 if(!n){toast(d.p.some(Boolean)?'아직 다 자란 작물이 없어요':'아직 심은 것이 없어요. 씨앗부터 심어 주세요');return}
 const news=[];Object.keys(got).forEach(c=>{const b=d.h[c];d.h[c]=b+got[c];if(b<CROPS[c].need&&d.h[c]>=CROPS[c].need)news.push(c)});store(d);grant(d);sync();
 const txt=Object.keys(got).map(c=>`${CROPS[c].n} ${got[c]}`).join(', ');if(news.length)gift(news,txt);else{G.close();toast(txt+'칸 수확했어요')}}
/* 수확 소품 */
function grant(d){if(!window.DSD||window.DSD_ALL)return;const s=DSD.accState();let ch=false;KEYS.forEach(c=>{const a=CROPS[c].acc;if(d.h[c]>=CROPS[c].need&&!s.own.includes(a)){s.own.push(a);ch=true}});if(ch)DSD.saveAcc(s)}
const wearIt=a=>{const s=DSD.accState();s.wear[DSD.ACC[a].slot]=a;DSD.saveAcc(s);G.close();toast(DSD.ACC[a].n+' 착용했어요')};
function gift(cs,txt){open({k:'gift'},head('새 소품을 얻었어요')+`<p>${txt}칸 수확했어요. 텃밭에서만 얻을 수 있는 소품이에요.</p><div class="gdl">${cs.map(c=>`<div class="ok"><img alt="" src="${G.Y.icon(c)}"><span>${DSD.ACC[CROPS[c].acc].n}<small>${CROPS[c].n} 수확 선물</small></span><button type="button" data-w="${CROPS[c].acc}">입어 보기</button></div>`).join('')}</div>`);bindWear()}
const bindWear=()=>pop.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>wearIt(b.dataset.w));
function openBasket(){const d=load();grant(d);const own=DSD.accState().own;open({k:'basket'},head('수확함')+`<div class="gdl">${KEYS.map(c=>{const o=CROPS[c],a=DSD.ACC[o.acc],has=own.includes(o.acc);return`<div class="${has?'ok':''}"><img alt="" src="${G.Y.icon(c)}"><span>${o.n} ${d.h[c]}칸<small>${has?a.n+' 얻었어요':`${o.need}칸 수확하면 ${a.n} (${Math.min(o.need,d.h[c])}/${o.need})`}</small></span>${has?`<button type="button" data-w="${o.acc}">입어 보기</button>`:''}</div>`}).join('')}</div>`+keepNote());bindWear()}
/* 아래 메뉴 */
G.act=k=>{const same=view&&((k==='seed'&&view.k==='seed')||(k==='basket'&&view.k==='basket'));if(same){G.close();return}
 if(k==='seed'){const d=load(),i=d.p.findIndex(q=>!q);if(i<0){toast('빈 밭이 없어요. 다 자란 작물을 수확해 주세요');return}all=d.p.filter(q=>!q).length>1&&!d.p.some(Boolean)?all:all;G.Y.mark(i);openSeeds(i)}
 else if(k==='water')water();else if(k==='harvest')harvest();else openBasket()};
G.hello=()=>{const d=load();const r=count(d,ripe),w=count(d,dry);return r?`다 자란 작물이 ${r}칸 있어요. 수확해 주세요`:w?`${w}칸의 흙이 말랐어요. 물을 주세요`:d.p.some(Boolean)?'내 텃밭이에요. 작물이 잘 자라고 있어요':'내 텃밭이에요. 빈 밭을 누르면 씨앗을 심을 수 있어요'};
})();
