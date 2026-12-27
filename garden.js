/* 한끼양 · 내 텃밭 — 광장과 이어진 개인 맵 (광장과 같은 64 × 128)
   텃밭 놀이는 모두 무료이고, 유료 상품은 텃밭매니저(manager.js) 하나예요. 텃밭 정보는 이 기기(브라우저)에만 저장돼요. */
(()=>{
const H=36e5,FA=window.DSD_FARM;
const durT=c=>CROPS[c].t;
const CROPS={
 sprout:{n:'새싹채소',t:H/18,tt:'3분 20초',c:'#7ccf5a',need:1},
 lettuce:{n:'상추',t:4*H,tt:'4시간',c:'#8fd05f',need:3},
 carrot:{n:'당근',t:8*H,tt:'8시간',c:'#ff8a34',need:3},
 potato:{n:'감자',t:12*H,tt:'12시간',c:'#d8a860'},
 corn:{n:'옥수수',t:16*H,tt:'16시간',c:'#ffd23f',need:3},
 pumpkin:{n:'호박',t:24*H,tt:'하루',c:'#f08a24',need:3},
 tulip:{n:'튤립',t:6*H,tt:'6시간',c:'#ff6f91',need:3},
 lavender:{n:'라벤더',t:8*H,tt:'8시간',c:'#9a7be0'},
 sunflower:{n:'해바라기',t:16*H,tt:'16시간',c:'#ffc527',need:3},
 rose:{n:'장미',t:16*H,tt:'16시간',c:'#e0355a',need:3},
 paprika:{n:'파프리카',t:8*H,tt:'8시간',c:'#ffb21f'},
 berry:{n:'딸기',t:12*H,tt:'12시간',c:'#e8323c',need:3},
 tomato:{n:'방울토마토',t:16*H,tt:'16시간',c:'#e5402f',need:3},
 melon:{n:'수박',t:24*H,tt:'하루',c:'#2f8f45',need:3},
 apple:{n:'사과',t:8*H,tt:'8시간',c:'#e8323c',need:3,k:'tree'},
 citrus:{n:'감귤',t:12*H,tt:'12시간',c:'#ff9a2a',need:3,k:'tree'},
 peach:{n:'복숭아',t:16*H,tt:'16시간',c:'#ff9fae',need:3,k:'tree'},
 egg:{n:'달걀',t:2*H,tt:'2시간',c:'#fff1dc',need:3,k:'pet',who:'닭'},
 duckegg:{n:'오리알',t:H*8/3,tt:'2시간 40분',c:'#cfe8e0',need:3,k:'pet',who:'오리'},
 milk:{n:'우유',t:4*H,tt:'4시간',c:'#ffffff',need:3,k:'pet',who:'젖소'},
 clover:{n:'네잎클로버',t:8*H,tt:'8시간',c:'#3fa858',need:3,k:'pet',who:'토끼'}};
const KEYS=Object.keys(CROPS);
/* 구역: a=첫 칸 번호, n=칸 수, c=심을 수 있는 것, at=찾아갈 자리. 과수원과 동물농장은 심지 않고 계속 돌봐요 */
const ZONES={
 veg:{n:'텃밭',a:0,len:24,c:['sprout','lettuce','carrot','potato','corn','pumpkin'],at:[0,8.6]},
 orchard:{n:'과수원',a:44,len:12,fix:i=>['apple','citrus','peach'][Math.floor(i/4)],c:['apple','citrus','peach'],at:[16,43.4]},
 flower:{n:'꽃밭',a:24,len:12,c:['tulip','lavender','sunflower','rose'],at:[-17.3,59]},
 house:{n:'하우스',a:36,len:8,c:['paprika','berry','tomato','melon'],at:[18,68.6]},
 farm:{n:'동물농장',a:56,len:4,fix:i=>['egg','duckegg','milk','clover'][i],c:['egg','duckegg','milk','clover'],at:[19.5,86.6]}};
const ZK=Object.keys(ZONES),N=60;
const zoneOf=i=>ZK.find(k=>i>=ZONES[k].a&&i<ZONES[k].a+ZONES[k].len),fixOf=i=>{const z=ZONES[zoneOf(i)];return z.fix?z.fix(i-z.a):null};
const G=window.DSD_GARDEN={CROPS,KEYS,ZONES,zoneOf};
const $=i=>document.getElementById(i);

/* ---------- 저장과 성장 계산 ----------
   물과 먹이는 저절로 공급돼서, 심은 때(w)부터 쉬지 않고 자라요. 시들거나 죽지 않아요. */
const LSK='chapel.garden';
function load(){let d=null;try{d=JSON.parse(localStorage.getItem(LSK))}catch(e){}
 d=d&&typeof d==='object'?d:{};const p=Array.isArray(d.p)?d.p:[],h=d.h&&typeof d.h==='object'?d.h:{};
 const now=Date.now();let fresh=false;const at=w=>{w=+w||0;if(w>0&&w<=now+6e4)return w;fresh=true;return now};const P={p:Array.from({length:N},(_,i)=>{const q=p[i],f=fixOf(i);if(f)return q&&q.c===f?{c:f,g:Math.max(0,+q.g||0),w:at(q.w)}:{c:f,g:CROPS[f].t*.45,w:at(0)};return q&&CROPS[q.c]&&!CROPS[q.c].k?{c:q.c,g:Math.max(0,+q.g||0),w:at(q.w)}:null}),h:Object.fromEntries(KEYS.map(k=>[k,Math.max(0,h[k]|0)])),note:d.note?1:0};if(fresh)store(P);return P}
function store(d){try{localStorage.setItem(LSK,JSON.stringify(d));return true}catch(e){return false}}
const grown=(q,now)=>Math.min(durT(q.c),q.g+Math.max(0,now-q.w));
const ripe=(q,now)=>grown(q,now)>=durT(q.c);
/* 눈에 보이는 자람: 심고 20초면 싹이 트고, 처음에 쑥쑥 크다가 차츰 여물어요 */
const SPROUT=2e4,look=(q,now)=>{const T=durT(q.c),g=grown(q,now),s=Math.min(SPROUT,T*.08);return g>=T?1:g<s?0:Math.max(.001,Math.pow((g-s)/(T-s),.62))};
const stage=(q,now)=>{const k=look(q,now);return k>=1?3:k>=.42?2:k>0?1:0};
function dur(ms){const m=Math.max(1,Math.ceil(ms/6e4));if(m<60)return m+'분';const h=Math.floor(m/60);if(h<24)return h+'시간'+(m%60&&h<6?' '+(m%60)+'분':'');const d=Math.floor(h/24);return d+'일'+(h%24?' '+(h%24)+'시간':'')}
G._t={load,store,grown,ripe,stage,look,durT,dur,grant:d=>grant(d)};G.fixOf=fixOf;

/* ---------- 3D ---------- */
G.build=ctx=>{
 const {T,canvasTex,setB,textTex}=ctx,EXT=64,Y={scene:new T.Scene(),hits:[],seats:[],EXT};const S=Y.scene;
 let sd=77;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 /* 여러 조각을 색과 함께 한 덩어리로 합치기 (그리는 횟수를 줄여 휴대폰에서도 가볍게) */
 const cache={};const geo=(k,f)=>cache[k]||(cache[k]=f().toNonIndexed());
 const kinds={s:()=>new T.SphereGeometry(1,16,12),L:()=>DSD_LOOK.leaf(),f:()=>DSD_HEAL.lump(1,2),b:()=>new T.BoxGeometry(1,1,1),c:()=>new T.CylinderGeometry(1,1,1,9),k:()=>new T.ConeGeometry(1,1,8),l:()=>new T.SphereGeometry(1,9,7),r:()=>new T.CylinderGeometry(.62,1,1,4,1).rotateY(Math.PI/4),t:()=>new T.CylinderGeometry(0,1,1,4,1).rotateY(Math.PI/4)};
 const e=new T.Euler(),qn=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),cl=new T.Color();
 function pack(){const it=[];const P={
   add(k,c,x,y,z,sx,sy,sz,rx,ry,rz){const m=new T.Matrix4().compose(v1.set(x,y,z),qn.setFromEuler(e.set(rx||0,ry||0,rz||0,k==='L'?'YXZ':'XYZ')),v2.set(sx,sy==null?sx:sy,sz==null?sx:sz));it.push([k,c,m]);return P},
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
 S.fog=new T.Fog('#eee6cc',70,230);S.background=new T.Color('#eee6cc');
 const sky=new T.Mesh(new T.SphereGeometry(170,24,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:canvasTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a9bd6');g.addColorStop(.28,'#8dbfe4');g.addColorStop(.42,'#cfe0e6');g.addColorStop(.485,'#fbe8c4');g.addColorStop(.52,'#f4e6c8');g.addColorStop(1,'#e2e4c8');x.fillStyle=g;x.fillRect(0,0,w,h)})}));sky.renderOrder=-2;S.add(sky);Y.sky=sky;
 Y.clouds=DSD_HEAL.clouds(S);
 S.add(new T.HemisphereLight('#e8eef6','#9c9a68',.6));
 const sun=new T.DirectionalLight('#ffe3b4',.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun,sun.target);

 /* 땅 */
 const flatP=(w,d,mat,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),mat);m.position.set(x,y,z);m.receiveShadow=true;S.add(m);return m};
 const grass=DSD_HEAL.grass();grass.repeat.set(9,23);
 const holeP=(w,d,mat,y,cz)=>{cz=cz||32;const s=new T.Shape();s.moveTo(-w/2,-cz-d/2);s.lineTo(w/2,-cz-d/2);s.lineTo(w/2,-cz+d/2);s.lineTo(-w/2,-cz+d/2);const h=new T.Path();h.absarc(-17,-28,7,0,Math.PI*2,true);s.holes.push(h);const g=new T.ShapeGeometry(s,40),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+cz+d/2)/d);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.y=y;m.receiveShadow=true;S.add(m)};
 holeP(420,420,new T.MeshLambertMaterial({color:'#7d9a55'}),-.06);
 holeP(64,167,new T.MeshLambertMaterial({map:grass}),0,12.5);
 const dirt=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#b99a70';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.fillStyle=`hsla(${30+R()*10},${28+R()*16}%,${50+R()*18}%,.6)`;x.beginPath();x.ellipse(R()*w,R()*h,2+R()*7,2+R()*4,R()*3,0,7);x.fill()}});dirt.wrapS=dirt.wrapT=T.RepeatWrapping;
 const path=(w,d,x,z,k)=>{const t=dirt.clone();t.needsUpdate=true;t.repeat.set(w/4,d/4);const m=flatP(w,d,new T.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2*k,polygonOffsetUnits:-2*k}),x,.01+.006*k,z);m.userData={w,h:d,d:t};Y.paths.push(m)};Y.paths=[];
 path(64,3.4,0,8.2,1);path(3.4,129,0,27.5,2);path(26,2.6,-13,66,1);path(28,2.6,14,46.4,1);path(29,2.4,14.5,68.6,1);path(7,3,5,80,1);

 /* 나무·꽃 부품 */
 const tree=(p,x,z,s,fruit)=>{const g=fruit?'#6fae4a':'#5f9f46';p.add('c','#8a6040',x,1*s,z,.2*s,2*s,.2*s);[[0,2.7,0,1.25],[.75,2.35,.25,.85],[-.75,2.4,-.15,.9],[.1,2.4,.75,.85],[0,3.4,-.1,.85],[-.45,3.05,.5,.7],[.5,3.1,-.5,.72]].forEach(([a,b,c,r],i)=>p.add('f',jit(g,.07),x+a*s,b*s,z+c*s,r*s,r*.9*s,r*s,0,i*1.3+x,0));
  if(fruit)for(let i=0;i<9;i++){const a=i*2.4,b=.5+i%3*.55;p.add('l',fruit,x+Math.cos(a)*1.25*s,(2+b)*s,z+Math.sin(a)*1.2*s,.15*s)}};
 /* 울타리와 숲 */
 {const p=pack(),q=pack();const NZ=-71;const post=(x,z)=>p.add('b','#f4ecdc',x,.55,z,.16,1.1,.16);
  for(let x=-32;x<=32;x+=2.6667){post(x,NZ);post(x,96)}for(let z=NZ+.33;z<=96;z+=2.6667){post(-32,z);if(Math.abs(z-8.2)>2.4)post(32,z)}
  [.45,.85].forEach(y=>{p.add('b','#f4ecdc',0,y,NZ,64,.1,.07).add('b','#f4ecdc',0,y,96,64,.1,.07).add('b','#f4ecdc',-32,y,12.5,.07,.1,167).add('b','#f4ecdc',32,y,-32.6,.07,.1,76.7).add('b','#f4ecdc',32,y,53.3,.07,.1,85.4)});Y.fence=put(p);
  for(let i=0;i<58;i++){const u=i/58*462,a=u<64?[-32+u,-76]:u<231?[37,-71+(u-64)]:u<295?[32-(u-231),101]:[-37,96-(u-295)];if(a[0]>30&&Math.abs(a[1]-8)<6)continue;tree(q,a[0]+(a[0]===37?1:a[0]===-37?-1:0)*R()*5+(R()-.5)*3,a[1]+(a[1]===-76?-1:a[1]===101?1:0)*R()*5+(R()-.5)*3,1.1+R()*.8)}
  for(let i=0;i<16;i++){const a=i/16*6.283,r=88+R()*22;q.add('s',jit('#8aa868',.08),Math.cos(a)*r,-6,(Math.sin(a)<0?2:32)+Math.sin(a)*(r+30),26+R()*14,13+R()*9,20)}put(q)}
 {const OB=[];Y.decoObs=OB;DSD_LOOK.farmDeco(S,(x,z,a,b)=>OB.push([x,z,a,b]))}
 /* 들꽃 */
 {const n=420,f=new T.InstancedMesh(new T.SphereGeometry(.09,6,5),new T.MeshLambertMaterial({color:'#ffffff'}),n),m=new T.Matrix4(),c=['#ffffff','#ffe26a','#ff9fc0','#c6a8ff','#ffb27a'];
  for(let i=0,g=0;i<n&&g<4000;g++){const x=(R()-.5)*62,z=-31+R()*126;if(Math.abs(z-8.2)<2.2||Math.abs(x)<2.9||z<-20.5||(Math.abs(x)<20&&z>-20.5&&z<4.5)||Math.hypot(x+17,z-28)<8.6||(x<0&&z>40&&z<67.6)||(x>0&&(Math.abs(z-46.4)<1.6||(z>53&&z<89.5))))continue;m.makeTranslation(x,.12+R()*.1,z);f.setMatrixAt(i,m);f.setColorAt(i,cl.set(c[i%5]));i++}S.add(f);f.visible=false;DSD_HEAL.meadow(S,()=>{for(;;){const x=(R()-.5)*62,z=-31+R()*126;if(Math.abs(z-8.2)<2.2||Math.abs(x)<2.9||z<-20.5||(Math.abs(x)<20&&z>-20.5&&z<4.5)||Math.hypot(x+17,z-28)<8.6||(x<0&&z>40&&z<67.6)||(x>0&&(Math.abs(z-46.4)<1.6||(z>53&&z<89.5))))continue;return[x,z]}})}

 /* 북쪽: 오두막 · 풍차 · 우물 · 헛간 */
 Y.obs=[];const ob=(cx,cz,hw,hd)=>Y.obs.push({cx,cz,hw,hd});Y.decoObs.forEach(o=>ob(...o));
 {const p=pack();
  p.add('c','#e4c36a',29,.75,-13.6,.75,1.4,.75,0,0,Math.PI/2).add('c','#e4c36a',29,.75,-12,.75,1.4,.75,0,0,Math.PI/2).add('c','#e4c36a',29,2.05,-12.8,.72,1.4,.72,0,0,Math.PI/2);
  /* 허수아비 */
  p.add('c','#8a6040',-23.6,1.2,-9,.09,2.4,.09).add('b','#4f7fb8',-23.6,1.65,-9,.85,.95,.4).add('c','#4f7fb8',-23.6,1.9,-9,.13,2.3,.13,0,0,Math.PI/2).add('s','#f3dcae',-23.6,2.55,-9,.38).add('c','#e0b95c',-23.6,2.8,-9,.68,.07,.68).add('k','#e0b95c',-23.6,3.1,-9,.36,.6,.36).add('l','#3a2a20',-23.73,2.6,-8.64,.045).add('l','#3a2a20',-23.47,2.6,-8.64,.045).add('b','#c8333a',-23.6,2.18,-8.95,.55,.12,.5);
  put(p);ob(29,-12.8,1,1.8);ob(-23.6,-9,.5,.5);
 }

 /* 남쪽: 연못 · 과수원 · 라벤더 · 온실 · 닭장 · 정자 */
 {const p=pack();
  const w={material:new T.MeshStandardMaterial({color:'#6fbce0',roughness:.18,metalness:.1})};Y.water=w;window.DSD_FISH.build({T,S,canvasTex,R,pack,put,vm,jit,Y});
  {const m=new T.Mesh(new T.CircleGeometry(7.6,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({visible:false}));m.position.set(-17,.1,28);m.userData.hit='fish';S.add(m);Y.hits.push(m)}
  for(let i=0;i<34;i++){const a=i/34*6.283;p.add('s',jit('#b7b0a3',.12),-17+Math.cos(a)*7.2,.1,28+Math.sin(a)*7.2,.55+R()*.25,.34,.5+R()*.2)}
  [[-21.6,26],[-21.2,30.4],[-20,32],[-12.4,24.2]].forEach(([x,z],i)=>{p.add('c','#5fa554',x,-.08,z,.7,.03,.7);if(i%2)for(let k=0;k<6;k++)p.add('l','#ffb3cf',x+Math.cos(k*1.05)*.2,.08,z+Math.sin(k*1.05)*.2,.13,.2,.13)});
  for(let i=0;i<14;i++)p.add('c','#6f9f4a',-23.2+R()*2,.8,23+R()*2.6,.04,1.6,.04).add('c','#7a5230',-23.2+R()*2,1.5,23+R()*2.6,.08,.4,.08);
  ob(-17,28,6.6,6.6);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=9+i*7,z=17+j*7.4;tree(p,x,z,1.25);ob(x,z,.5,.5)}
  for(let r=0;r<2;r++)for(let k=0;k<25;k++){const x=-28.4+k*.95,z=61.6+r*1.5;p.add('l','#5f8f4e',x,.16,z,.42,.24,.4);for(let i=0;i<4;i++){const a=i*1.6+R();p.add('l',jit('#9a7be0',.14),x+Math.cos(a)*.2,.72+R()*.14,z+Math.sin(a)*.2,.1,.34,.1)}}
  /* 하우스 */
  const gm=new T.MeshStandardMaterial({color:'#e2f6ff',transparent:true,opacity:.2,roughness:.1,side:T.DoubleSide,depthWrite:false});const gh=new T.Mesh(new T.CylinderGeometry(6.2,6.2,24,24,1,true,0,Math.PI).rotateZ(Math.PI/2).scale(1,.86,1),gm);gh.position.set(18,.05,60);S.add(gh);
  for(let i=0;i<=8;i++)for(let k=0;k<14;k++){const a=(k+.5)/14*Math.PI,y=Math.sin(a)*6.2*.86,z=Math.cos(a)*6.2;p.add('b','#f7fbff',6+i*3,.05+y,60+z,.12,1.42*Math.hypot(Math.cos(a)*.86,Math.sin(a))+.04,.12,-Math.atan2(Math.sin(a),Math.cos(a)*.86),0,0)}
  [[0,5.33],[-3.1,4.62],[3.1,4.62]].forEach(([z,y])=>p.add('b','#f7fbff',18,.05+y,60+z,24,.1,.1));
  /* 동물농장 */
  const F0=8.5,F1=29.5,Z0=71.5,Z1=89.5;
  [[F0,Z0,F1,Z0],[F0,Z1,F1,Z1],[F1,Z0,F1,Z1],[F0,Z0,F0,77.5],[F0,82.5,F0,Z1]].forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),h=a===c,m=Math.round(L/2);for(let k=0;k<=m;k++)p.add('b','#b98a5a',h?a:a+k*L/m,.45,h?b+k*L/m:b,.16,.9,.16);[.35,.7].forEach(y=>p.add('b','#b98a5a',(a+c)/2,y,(b+d)/2,h?.08:L,.1,h?L:.08));ob((a+c)/2,(b+d)/2,h?.1:L/2,h?L/2:.1)});
  /* 닭집 */
  const hut=(x,z,w,d,h,y0,wall,trim,roof)=>{const n=Math.round(w/.36);for(let i=0;i<n;i++)p.add('b',jit(wall,.07),x-w/2+(i+.5)*w/n,y0+h/2,z,w/n-.02,h,d);[-1,1].forEach(a=>[-1,1].forEach(b=>p.add('b',trim,x+a*w/2,y0+h/2,z+b*d/2,.16,h+.06,.16)));p.add('b',trim,x,y0+.05,z,w+.2,.14,d+.2).add('b',trim,x,y0+h,z+d/2+.02,w+.1,.14,.12);
   const rh=.95,sl=Math.atan2(rh,d/2),L=Math.hypot(rh,d/2)+.42;for(let k=0;k<7;k++)p.add('b',wall,x,y0+h+(k+.5)*rh/7,z,w-.06,rh/7+.01,d*(1-(k+.5)/7));[-1,1].forEach(q=>{for(let r=0;r<5;r++){const t=(r+.5)/5,m=Math.round(w/.5)+1;for(let i=0;i<m;i++)p.add('b',jit(roof,.09),x-w/2-.3+(i+.5)*(w+.6)/m,y0+h+rh+.12-Math.sin(sl)*L*t+(i%2)*.012,z+q*Math.cos(sl)*L*t,(w+.6)/m-.03,.09,L/5+.12,q*(sl+.09),0,0)}});p.add('b',trim,x,y0+h+rh+.2,z,w+.7,.12,.26)};
  hut(24.8,74,3.6,2.6,1.7,.55,'#c8843f','#f5ead2','#a8483a');[-1.5,1.5].forEach(a=>[-1,1].forEach(b=>p.add('b','#7a4f30',24.8+a,.28,74+b,.18,.56,.18)));p.add('b','#3a2418',24.8,1.2,75.32,.8,1.1,.06).add('b','#f5ead2',24.8,1.8,75.36,1,.12,.1).add('b','#f5ead2',24.36,1.2,75.36,.12,1.2,.1).add('b','#f5ead2',25.24,1.2,75.36,.12,1.2,.1);p.add('b','#9a6a40',24.8,.32,76.05,.8,.08,1.6,.36);for(let i=0;i<5;i++)p.add('b','#6f4a2c',24.8,.56-i*.115,75.5+i*.29,.78,.06,.07,.36);[-1.2,1.2].forEach(a=>{p.add('b','#f5ead2',24.8+a,1.5,75.33,.72,.72,.08).add('b','#ffdf9a',24.8+a,1.5,75.36,.54,.54,.06).add('b','#f5ead2',24.8+a,1.5,75.4,.06,.56,.04).add('b','#f5ead2',24.8+a,1.5,75.4,.56,.06,.04)});p.add('b','#8a5a38',22.6,.9,74,.8,.5,1.6);for(let i=0;i<3;i++)p.add('s','#dcb75e',22.6,1.16,73.5+i*.5,.3,.12,.22).add('s','#fff4e2',22.6,1.26,73.5+i*.5,.1,.12,.09);p.add('c','#d9b25a',22.4,.12,77,1,.24,.8);ob(24.6,74.4,2.4,1.9);
  /* 토끼집 */
  hut(13.2,74.2,3,1.8,1.15,.5,'#b9875a','#f5ead2','#6f8f9f');[-1.3,1.3].forEach(a=>[-.7,.7].forEach(b=>p.add('b','#7a4f30',13.2+a,.25,74.2+b,.16,.5,.16)));[-.72,.72].forEach(a=>{p.add('b','#f5ead2',13.2+a,1.05,75.12,1.14,.9,.06).add('b','#4a3424',13.2+a,1.05,75.15,.96,.74,.05);for(let i=0;i<5;i++)p.add('b','#d8cfbe',13.2+a-.38+i*.19,1.05,75.19,.025,.74,.02);for(let i=0;i<3;i++)p.add('b','#d8cfbe',13.2+a,.85+i*.2,75.19,.96,.025,.02);p.add('s','#dcb75e',13.2+a,.76,75.1,.42,.12,.1)});p.add('c','#a86f45',13.2,.14,76.2,.8,.28,.55);for(let i=0;i<4;i++)p.add('k','#ef8a3a',12.9+i*.2,.34,76.2,.06,.3,.06,1.5,i,0);ob(13.2,74.2,1.6,1);
  /* 오리 연못 */
  {const w2=new T.Mesh(new T.CircleGeometry(2.5,28).rotateX(-Math.PI/2),w.material);w2.position.set(14,.06,84);S.add(w2);for(let i=0;i<18;i++){const a=i/18*6.283;p.add('s',jit('#b7b0a3',.12),14+Math.cos(a)*2.6,.08,84+Math.sin(a)*2.6,.36,.24,.34)}p.add('c','#d9b25a',14,.1,87.3,.75,.2,.5)}
  ob(14,84,2.2,2.2);
  /* 젖소 여물통 */
  p.add('b','#8f5a38',24.8,.5,82.6,2.8,.6,.9).add('b','#d9c25a',24.8,.78,82.6,2.5,.16,.7);ob(24.8,82.6,1.5,.5);
  /* 정자 (앉기) */
  const gx=-17,gz=81;p.add('c','#e0cba4',gx,.12,gz,4.2,.24,4.2).add('k','#c9583f',gx,4.6,gz,5,2.2,5).add('s','#f2c46d',gx,5.75,gz,.25);for(let i=0;i<6;i++){const a=i/6*6.283+.52;p.add('c','#f7efdf',gx+Math.cos(a)*3.7,1.9,gz+Math.sin(a)*3.7,.14,3.4,.14)}
  [[-1.9,0],[1.9,0]].forEach(([dx],i)=>{p.add('b','#a86f45',gx+dx,.68,gz-.6,.7,.12,2.6).add('b','#8f5a38',gx+dx,.45,gz-1.6,.5,.4,.14).add('b','#8f5a38',gx+dx,.45,gz+.4,.5,.4,.14);hit(1.1,1,2.9,gx+dx,.8,gz-.6,{k:'bench',b:i});[-1.2,0].forEach(o=>Y.seats.push({x:gx+dx,z:gz+o,y:.6,r:dx<0?Math.PI/2:-Math.PI/2,ax:gx+dx*.45,az:gz+o,b:i}))});
  /* 벤치: 연못 옆 */
  p.add('b','#a86f45',-17,.5,37.5,3,.12,.94).add('b','#a86f45',-17,.95,37.98,3,.5,.1).add('b','#8f5a38',-18.2,.25,37.5,.14,.5,.84).add('b','#8f5a38',-15.8,.25,37.5,.14,.5,.84);hit(3.2,1.3,1.1,-17,.7,37.5,{k:'bench',b:2});[-.8,.8].forEach(o=>Y.seats.push({x:-17+o,z:37.35,y:.45,r:Math.PI,ax:-17+o,az:36.4,b:2}));
  /* 큰 나무 */
  tree(p,0,90,2.6);ob(0,90,.8,.8);put(p)}
 /* 동물: 자기 자리 근처를 돌아다녀요 */
 Y.pets=[];
 const PI2=Math.PI/2;
 const eye=(p,x,y,z,r)=>[-1,1].forEach(q=>{p.add('s','#2a2320',q*x,y,z,r,r*1.15,r*.8);p.add('l','#ffffff',q*x+r*.3,y+r*.4,z+r*.62,r*.32)});
 const hen=w=>{const d=jit(w,0),p=pack();p.add('s',w,0,.44,0,.31,.29,.4).add('s',w,0,.6,.2,.2,.26,.2).add('s',w,0,.82,.28,.185).add('k','#f0a03a',0,.79,.5,.055,.15,.05,PI2).add('s','#e04a44',0,.7,.42,.045,.085,.04);[[.02,.3,.07],[.05,.23,.085],[.02,.15,.065]].forEach(([y,z,r])=>p.add('s','#dd3c3c',0,.98+y,z,.03,r,r));eye(p,.115,.86,.41,.028);[-1,1].forEach(q=>{p.add('s',jit(w,.06),q*.28,.46,-.02,.08,.19,.28,.15,0,q*.12);[0,1].forEach(k=>p.add('s',jit(w,.08),q*.3,.38,-.14-k*.09,.06,.1,.14,.2));p.add('c','#ee9a34',q*.1,.13,0,.026,.26,.026);[-.4,0,.4].forEach(a=>p.add('c','#ee9a34',q*.1+Math.sin(a)*.06,.015,.06,.016,.13,.016,PI2,a,0))});[-.35,0,.35].forEach((a,i)=>p.add('s',jit(w,.1),a*.3,.72,-.4,.06,.23,.1,-.75,a,0));return p};
 const duck=()=>{const w='#fffbf1',p=pack();p.add('s',w,0,.36,0,.34,.26,.48).add('s',w,0,.46,-.4,.16,.14,.2,.6).add('c',w,0,.64,.3,.105,.32,.105,.2).add('s',w,0,.88,.36,.185).add('s','#f59f36',0,.85,.56,.1,.035,.13).add('s','#e88a26',0,.825,.55,.085,.02,.11);eye(p,.13,.93,.46,.027);[-1,1].forEach(q=>{p.add('s','#f3ecdc',q*.3,.42,-.04,.07,.17,.32,.12,0,q*.1).add('s','#ebe2cf',q*.31,.38,-.2,.05,.1,.2,.2)});return p};
 const cow=()=>{const w='#fffaf3',b='#3a332f',p=pack();p.add('s',w,0,1.15,0,.6,.57,.98).add('s',w,0,1.2,.55,.5,.52,.5).add('s',w,0,1.12,-.62,.52,.52,.46).add('s',w,0,1.55,.98,.3,.34,.36).add('s',w,0,1.72,1.24,.33,.33,.36).add('s','#f7bfb4',0,1.56,1.52,.27,.2,.2);[-1,1].forEach(q=>{p.add('s','#b9746a',q*.1,1.58,1.7,.036,.045,.02).add('s',q<0?b:w,q*.46,1.76,1.14,.22,.1,.08,0,0,-q*.25).add('s','#f4b8b0',q*.47,1.75,1.18,.14,.06,.05,0,0,-q*.25).add('k','#e9dcc0',q*.2,2.08,1.12,.06,.22,.06,0,0,-q*.35)});p.add('s','#fffdf8',0,2.0,1.26,.16,.1,.14);eye(p,.2,1.82,1.5,.05);[[.42,1.35,.3,.26,.32,.36],[-.44,1.22,-.36,.24,.36,.42],[.32,1.42,-.6,.34,.28,.32],[-.18,1.62,.5,.26,.12,.26],[.2,1.86,1.3,.17,.18,.2]].forEach(([x,y,z,a,c,d])=>p.add('s',b,x,y,z,a,c,d));p.add('s','#f7bfb4',0,.66,-.34,.26,.16,.24);[-1,1].forEach(q=>p.add('s','#f0a9a0',q*.1,.52,-.34,.035,.07,.035));p.add('c',w,0,1.05,-1.06,.03,.8,.03,.12).add('s',b,0,.62,-1.13,.09,.16,.09);[[-.3,.6],[.3,.6],[-.3,-.6],[.3,-.6]].forEach(([x,z])=>p.add('c',w,x,.48,z,.135,.76,.135).add('s',w,x,.74,z,.18,.24,.2).add('c','#4a403a',x,.09,z,.15,.18,.15));p.add('c','#c5343b',0,1.42,1.0,.37,.07,.4,.9).add('c','#e2b04a',0,1.17,1.3,.09,.16,.09);return p};
 const rab=c=>{const p=pack();p.add('s',c,0,.27,-.06,.24,.25,.32).add('s',c,0,.2,-.2,.25,.2,.2).add('s',c,0,.54,.2,.2,.19,.2).add('s','#fff8ee',0,.49,.36,.1,.075,.07).add('s','#f28fa4',0,.525,.425,.028,.02,.018).add('s','#ffffff',0,.24,-.4,.11);eye(p,.105,.58,.365,.03);[-1,1].forEach(q=>p.add('s',c,q*.085,.86,.13,.062,.25,.045,-.2,0,-q*.12).add('s','#f8bccb',q*.085,.87,.16,.036,.18,.025,-.2,0,-q*.12).add('s',c,q*.11,.06,.12,.065,.055,.12).add('s',c,q*.17,.08,-.14,.09,.075,.19).add('s','#f8c4cb',q*.13,.5,.36,.035,.022,.018));return p};
 const pet=(p,slot,x0,x1,z0,z1,v,o)=>{const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0),m=put(p,x,0,z);m.userData.hit={k:'plot',i:slot};Y.hits.push(m);Y.pets.push(Object.assign({m,x,z,w:R()*4,a:[x0,x1,z0,z1],v},o))};
 ['#ffffff','#f3dcae','#b5714a','#ffffff','#f3dcae'].forEach(c=>pet(hen(c),56,18,28,77.6,80.6,.9,{peck:1}));
 for(let i=0;i<3;i++)pet(duck(),57,12.6,15.4,82.6,85.4,.4,{y:-.1});
 for(let i=0;i<2;i++)pet(cow(),58,19,28,84.6,88,.5,{});
 ['#ffffff','#c9a27e','#e4dcd2'].forEach(c=>pet(rab(c),59,10.5,16.5,77.2,80.8,1.5,{hop:1}));
 /* 동물농장 단계마다 식구가 늘어요 */
 let kin=1;Y.more=l=>{while(kin<l){kin++;pet(hen(['#ffffff','#b5714a','#f3dcae','#e8b04a','#ffffff','#d9a441'][kin-2]),56,18,28,77.6,80.6,.9,{peck:1});if(kin===2)pet(duck(),57,12.6,15.4,82.6,85.4,.4,{y:-.1});if(kin===3||kin===5)pet(cow(),58,19,28,84.6,88,.5,{});if(kin===4)pet(rab('#8a6a52'),59,10.5,16.5,77.2,80.8,1.5,{hop:1})}};
 /* 나비 */
 Y.flies=[];for(let i=0;i<9;i++){const g=new T.Group(),mt=new T.MeshBasicMaterial({color:['#ffd84f','#ffffff','#ff9fc0'][i%3],side:T.DoubleSide});[-1,1].forEach(q=>{const w=new T.Mesh(new T.CircleGeometry(.16,8).rotateX(-Math.PI/2).translate(q*.13,0,0),mt);g.add(w)});S.add(g);Y.flies.push({g,cx:(R()-.5)*34,cz:-16+R()*50,p:R()*6})}

 /* 입구 아치 (광장 쪽 = 오른쪽) */
 {const p=pack();[6.2,10.2].forEach(z=>p.add('c','#8f5a38',30.6,1.8,z,.16,3.6,.16));for(let i=0;i<=14;i++){const a=i/14*Math.PI;p.add('s',jit('#5f9f46',.1),30.6,3.4+Math.sin(a)*1.2,8.2+Math.cos(a)*2,.38);if(i%2)p.add('l',['#ff9fc0','#ffffff'][i%4>1?1:0],30.4,3.5+Math.sin(a)*1.25,8.2+Math.cos(a)*2.05,.2)}put(p);
  const sg=new T.Mesh(new T.PlaneGeometry(2.6,.7),new T.MeshBasicMaterial({map:textTex('광장으로',384,104,'700 60px "Gowun Batang",serif','#5a3a22','#fff3d6'),side:T.DoubleSide}));sg.position.set(30.35,3.35,8.2);sg.rotation.y=-Math.PI/2;S.add(sg);hit(1.6,5,4.6,30.8,2.5,8.2,'gexit')}

 /* 구역 간판 */
 {const p=pack();[['veg',-2.9,5.9],['orchard',4.6,43.6],['flower',-3.3,59],['house',4.4,66.4],['farm',6.4,84.2],['fish',-7.6,35.2]].forEach(([k,x,z])=>{[-1,1].forEach(q=>p.add('c','#8f5a38',x+q*.95,.85,z,.08,1.7,.08));const m=new T.Mesh(new T.PlaneGeometry(2.4,.8),new T.MeshBasicMaterial({side:T.DoubleSide,map:canvasTex(384,128,(c,w,h)=>{c.fillStyle='#fff3d6';c.fillRect(0,0,w,h);c.lineWidth=10;c.strokeStyle='#8f5a38';c.strokeRect(5,5,w-10,h-10);c.fillStyle='#3f6f2f';c.font='700 62px "Gowun Batang",serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k==='fish'?'연못 낚시':ZONES[k].n,w/2,h/2+3)})}));m.position.set(x,1.55,z+.1);m.rotation.x=-.18;S.add(m)});put(p)}
 /* ---------- 밭 ---------- */
 const CX=[-17,-11,-5,5,11,17],CZ=[1.2,-5,-11.2,-17.4],BEDS=[];CZ.forEach(z=>CX.forEach(x=>BEDS.push([x,z,x,z+2.75])));[43.6,49.4,55.2].forEach(z=>[-26,-20.2,-14.4,-8.6].forEach(x=>BEDS.push([x,z,x,z+2.75])));[57.3,62.7].forEach(z=>[9.3,15.1,20.9,26.7].forEach(x=>BEDS.push([x,z,x,60])));Y.BEDS=BEDS;
 const soil=c=>canvasTex(128,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<6;i++){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,i*21.3+13,w,8);x.fillStyle='rgba(255,230,190,.13)';x.fillRect(0,i*21.3+2,w,6)}for(let i=0;i<160;i++){x.fillStyle=`rgba(${R()<.5?'40,22,10':'220,180,130'},.25)`;x.fillRect(R()*w,R()*h,2,2)}});
 const soilWet=new T.MeshLambertMaterial({map:soil('#6b4327')}),soilDry=new T.MeshLambertMaterial({map:soil('#8a6038')}),bedG=new T.BoxGeometry(4,.3,4),hot=new T.Mesh(new T.RingGeometry(2.7,2.95,4,1,Math.PI/4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.95,side:T.DoubleSide}));hot.visible=false;S.add(hot);
 {const p=pack();BEDS.forEach(([x,z],i)=>[[0,2.1,4.4,.18],[0,-2.1,4.4,.18],[2.1,0,.18,4.4],[-2.1,0,.18,4.4]].forEach(([a,b,w,d])=>p.add('b',i<24?'#b98a5a':i<36?'#f4ecdc':'#9aa7ad',x+a,.2,z+b,w,.42,d)));put(p)}
 const spr=(draw,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:canvasTex(128,128,draw),transparent:true,depthWrite:false,depthTest:false}));m.scale.setScalar(s);m.renderOrder=5;return m};
 const okT=(x)=>{x.fillStyle='#f2c46d';x.beginPath();x.arc(64,64,56,0,7);x.fill();x.strokeStyle='#3a2608';x.lineWidth=13;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(38,66);x.lineTo(57,85);x.lineTo(92,45);x.stroke()};
 const pl=Y.plots=[];const slot=(x,z,sx,sz,ly,o)=>{const k=spr(okT,1);S.add(k);k.visible=false;pl.push(Object.assign({x,z,sx,sz,ly,o:k,key:'',m:null,b:null,my:0},o));k.position.set(x,ly,z)};
 BEDS.forEach(([x,z,sx,sz],i)=>{const b=new T.Mesh(bedG,soilDry);b.position.set(x,.2,z);b.receiveShadow=true;b.userData.hit={k:'plot',i};S.add(b);Y.hits.push(b);slot(x,z,sx,sz,2.5,{b,my:.35})});
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=9+i*7,z=17+j*7.4,n=pl.length;hit(3,5.2,3,x,2.6,z,{k:'plot',i:n});slot(x,z,x,z+1.9,5.7,{tree:1})}
 [[24.8,76.3,24.8,78.4,74,3.8,3.4],[14,87.3,14,88.4,87.3,1.6,1.4],[24.8,82.6,24.8,84.4,82.6,3,1.6],[13.2,76.2,13.2,78,74.6,3.2,3]].forEach(([x,z,sx,sz,hz,w,d])=>{const n=pl.length;hit(w,2.6,d,x,1.3,hz,{k:'plot',i:n});slot(x,z,sx,sz,n===58||n===57?2.2:3.5,{pet:1,my:n===58?.86:.24})});
 /* 작물 모양: 단계 0 씨앗 · 1 새싹 · 2 자라는 중 · 3 수확 */
 const spots=n=>{const o=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)o.push([(i-(n-1)/2)*(3.6/n),(j-(n-1)/2)*(3.6/n)]);return o};
 const cropG={};
 Y.cropGeom=(c,st)=>cropGeom(c,st);
 function cropGeom(c,st){const k=c+st;if(cropG[k])return cropG[k];const p=pack();const grn='#5fae45',dk='#3f8f3a';{const ad=p.add,hq={};p.add=(k,col,x,y,z,sx,sy,sz,rx,ry,rz)=>{if(k==='l'&&sy!=null){cl.set(col);cl.getHSL(hq);if(hq.h>.2&&hq.h<.42&&(sy<sx*.55||sx<sy*.4)){if(sx<sy*.4)return ad('L',col,x,y-sy,z,sx*3.2,sy*2,Math.max(sz||sx,sx)*2,rx,ry,rz);/* 납작한 잎: 길이 방향으로 눕혀요 */const q=(sx+(sz||sx))/2,d=(rz||0)<0?-1:1;return ad('L',col,x-d*Math.cos(ry||0)*sx*.8,y-sx*.12,z+d*Math.sin(ry||0)*sx*.8,q*1.5,sx*1.9,q*1.5,PI2-.35-Math.abs(rz||0)*.7,(ry||0)+d*PI2,0)}}return ad(k,col,x,y,z,sx,sy,sz,rx,ry,rz)}}
  if(st===0)spots(3).forEach(([x,z])=>p.add('s','#8a5a36',x,.03,z,.26,.13,.26).add('l','#d8f0a0',x,.17,z,.06,.09,.06));
  else if(st===1&&c!=='sprout')spots(3).forEach(([x,z])=>{p.add('c',grn,x,.18,z,.03,.36,.03);[-1,1].forEach(q=>p.add('l',jit('#8fd860',.08),x+q*.15,.4,z,.17,.06,.1,0,0,q*.5))});
  else if(c==='sprout')spots(6).forEach(([x,z])=>{const h=st===1?.2:st===2?.32:.46;p.add('c','#d8f0b0',x,h/2,z,.025,h,.025);[-1,1].forEach(q=>p.add('l',jit('#6fcf4a',.1),x+q*.1,h+.03,z+(R()-.5)*.08,.13,.05,.09,0,R(),q*.4))});
  else if(c==='lettuce')spots(3).forEach(([x,z])=>{const s=st===3?1:.6;p.add('s','#b9dd8a',x,.3*s,z,.3*s,.27*s,.3*s);for(let r=0;r<3;r++)for(let i=0;i<7;i++){const a=i*.8976+r*.45;p.add('L',jit(['#5d9f45','#79b557','#a4d077'][r],.08),x+Math.cos(a)*.1*s,.05*s,z+Math.sin(a)*.1*s,(.62-.1*r)*s,(.62-.06*r)*s,1.1*s,1.02-r*.33,PI2-a,0)}});
  else if(c==='tulip')spots(4).forEach(([x,z],n)=>{const h=st===3?.95:.55,f=['#ff5f86','#ffd23f','#ffffff','#b48cff','#ff8a4a'][n%5];p.add('c',grn,x,h/2,z,.03,h,.03);[-1,1].forEach(q=>p.add('l',jit(dk,.08),x+q*.12,h*.36,z,.06,h*.4,.12,0,R()*2,-q*.35));if(st===3){p.add('s',f,x,h+.14,z,.16,.22,.16);for(let i=0;i<3;i++)p.add('k',f,x+Math.cos(i*2.1)*.09,h+.33,z+Math.sin(i*2.1)*.09,.075,.18,.075)}else p.add('s','#a8d86a',x,h+.08,z,.08,.14,.08)});
  else if(c==='carrot')spots(4).forEach(([x,z])=>{const s=st===3?1:.62;if(st===3)p.add('c','#ff8427',x,.1,z,.17,.3,.17).add('s','#ff8427',x,.25,z,.17,.08,.17);for(let i=0;i<7;i++){const a=i*.9;p.add('k',jit('#57b343',.1),x+Math.cos(a)*.14*s,(.28+.32)*s,z+Math.sin(a)*.14*s,.075*s,.75*s,.075*s,Math.sin(a)*.42,0,-Math.cos(a)*.42)}});
  else if(c==='berry')spots(3).forEach(([x,z])=>{const s=st===3?1:.75;for(let i=0;i<9;i++){const a=i*.7,r=.16+.2*(i%2);p.add('l',jit('#4fa045',.1),x+Math.cos(a)*r*s,(.3+.08*(i%3))*s,z+Math.sin(a)*r*s,.22*s,.07*s,.19*s,0,-a,.3)}for(let i=0;i<5;i++){const a=i*1.256+.3,X=x+Math.cos(a)*.45*s,Z=z+Math.sin(a)*.45*s;if(st===3)p.add('k','#ea2f3b',X,.18,Z,.13,.26,.13,Math.PI,0,0).add('l','#ea2f3b',X,.3,Z,.13,.08,.13).add('l','#6fbf4a',X,.36,Z,.1,.03,.1);else p.add('l','#ffffff',X,.36,Z,.1,.05,.1).add('l','#ffd84f',X,.4,Z,.04)}});
  else if(c==='tomato')spots(3).forEach(([x,z])=>{const h=st===3?1.7:1.15;p.add('c','#c79a62',x,.95,z,.04,1.9,.04);for(let i=0;i<8;i++){const a=i*2.4,y=.3+i/8*h;p.add('l',jit('#4f9f45',.1),x+Math.cos(a)*.2,y,z+Math.sin(a)*.2,.3,.14,.24,0,-a,.4)}for(let i=0;i<9;i++){const a=i*2.1+.6,y=.35+i/9*(h-.25);p.add('l',st===3?jit('#e8392a',.06):'#a9d65c',x+Math.cos(a)*.32,y,z+Math.sin(a)*.32,st===3?.125:.08)}});
  else if(c==='sunflower')spots(3).forEach(([x,z],n)=>{const h=(st===3?2.05:1.2)+n%3*.12;p.add('c','#5a9f40',x,h/2,z,.05,h,.05);for(let i=0;i<4;i++){const q=i%2?1:-1;p.add('l',jit('#5fae45',.08),x+q*.24,h*(.25+i*.15),z,.27,.05,.17,0,0,q*.45)}if(st===3){p.add('c','#6a4020',x,h,z+.1,.23,.1,.23,Math.PI/2-.25,0,0);for(let i=0;i<13;i++){const a=i/13*6.283;p.add('l',i%2?'#ffc91f':'#ffb400',x+Math.cos(a)*.35,h+Math.sin(a)*.34,z+.08-Math.sin(a)*.08,.17,.075,.04,0,0,a)}}else p.add('s','#7fbf4a',x,h+.05,z,.17)});
  else if(c==='pumpkin')spots(2).forEach(([x,z])=>{for(let i=0;i<9;i++){const a=i*.75,r=.45+.3*(i%2);p.add('l',jit('#4f9a40',.1),x+Math.cos(a)*r,.24+.08*(i%2),z+Math.sin(a)*r,.3,.06,.27,0,-a,.15)}if(st===3){for(let i=0;i<8;i++){const a=i*.785;p.add('s',i%2?'#f58f22':'#ef7f16',x+Math.cos(a)*.26,.48,z+Math.sin(a)*.26,.33,.44,.33)}p.add('c','#5a7f35',x,.98,z,.07,.28,.07,.2)}else for(let i=0;i<3;i++)p.add('k','#ffc23a',x+Math.cos(i*2.1)*.4,.42,z+Math.sin(i*2.1)*.4,.17,.24,.17,Math.PI,0,0)});
  else if(c==='potato')spots(3).forEach(([x,z])=>{const s=st===3?1:.7;for(let i=0;i<8;i++){const a=i*.8;p.add('l',jit('#5f9f45',.1),x+Math.cos(a)*.26*s,(.3+.12*(i%2))*s,z+Math.sin(a)*.26*s,.24*s,.08*s,.18*s,0,-a,.4)}if(st===3){for(let i=0;i<4;i++){const a=i*1.57+.5;p.add('s',jit('#d9ad68',.08),x+Math.cos(a)*.42,.1,z+Math.sin(a)*.42,.19,.14,.15,0,a,0)}}else p.add('l','#ffffff',x,.52*s,z,.08,.05,.08)});
  else if(c==='corn')spots(3).forEach(([x,z],n)=>{const h=(st===3?2.2:1.25)+n%2*.15;p.add('c','#6fa54a',x,h/2,z,.055,h,.055);for(let i=0;i<6;i++){const q=i%2?1:-1;p.add('l',jit('#6fb04a',.1),x+q*.26,h*(.25+i*.11),z+(i%3-1)*.08,.32,.035,.08,0,i*.5,q*.7)}for(let i=0;i<3;i++)p.add('k','#e0c06a',x+(i-1)*.07,h+.14,z,.03,.32,.03,0,0,(1-i)*.35);if(st===3)[-1,1].forEach(q=>p.add('s','#ffd23f',x+q*.15,h*.55,z+.12,.1,.27,.1,0,0,-q*.25).add('l','#8fc45a',x+q*.15,h*.55-.16,z+.12,.12,.17,.12,0,0,-q*.25))});
  else if(c==='lavender')spots(4).forEach(([x,z])=>{const s=st===3?1:.65;p.add('l','#6f9f5a',x,.18*s,z,.3*s,.24*s,.3*s);for(let i=0;i<6;i++){const a=i*1.05,r=i?.17:0;p.add('c','#6f9f5a',x+Math.cos(a)*r*s,.45*s,z+Math.sin(a)*r*s,.018,.5*s,.018);p.add('l',st===3?jit('#9a7be0',.14):'#a9c58a',x+Math.cos(a)*r*1.2*s,.85*s,z+Math.sin(a)*r*1.2*s,.075*s,.27*s,.075*s)}});
  else if(c==='rose')spots(3).forEach(([x,z],n)=>{const s=st===3?1:.7,f=['#e0355a','#ff8fae','#fff2ea'][n%3];p.add('l','#3f7f3a',x,.42*s,z,.42*s,.4*s,.42*s);for(let i=0;i<6;i++){const a=i*1.05,y=(.62+.14*(i%2))*s,X=x+Math.cos(a)*.33*s,Z=z+Math.sin(a)*.33*s;if(st===3){p.add('s',f,X,y,Z,.17,.14,.17);for(let k=0;k<3;k++)p.add('l',jit(f,.1),X+Math.cos(k*2.1)*.07,y+.08,Z+Math.sin(k*2.1)*.07,.09,.08,.09)}else p.add('l','#a8c86a',X,y,Z,.07,.1,.07)}if(st===3)p.add('s',f,x,.92,z,.2,.16,.2).add('l',jit(f,.1),x,1.05,z,.1,.08,.1)});
  else if(c==='paprika')spots(3).forEach(([x,z],n)=>{const s=st===3?1:.75;p.add('c','#c79a62',x,.6,z,.03,1.2,.03);for(let i=0;i<9;i++){const a=i*2.4,y=(.4+i*.08)*s;p.add('l',jit('#4f9f45',.1),x+Math.cos(a)*.24,y,z+Math.sin(a)*.24,.24,.08,.18,0,-a,.4)}for(let i=0;i<4;i++){const a=i*1.57+.4,f=st===3?['#e8392a','#ffb21f','#ff7f2a'][(n+i)%3]:'#7fb84f',k=st===3?1:.6;p.add('s',f,x+Math.cos(a)*.38,.5,z+Math.sin(a)*.38,.15*k,.2*k,.15*k).add('c','#4f8f3a',x+Math.cos(a)*.38,.5+.22*k,z+Math.sin(a)*.38,.03,.1,.03)}});
  else if(c==='melon')spots(2).forEach(([x,z])=>{for(let i=0;i<9;i++){const a=i*.75,r=.5+.28*(i%2);p.add('l',jit('#5fa04a',.1),x+Math.cos(a)*r,.2+.07*(i%2),z+Math.sin(a)*r,.27,.05,.22,0,-a,.12)}if(st===3){p.add('s','#2f8f45',x,.5,z,.52,.46,.52);for(let i=0;i<8;i++){const a=i*.785+.2;p.add('s','#14552a',x+Math.cos(a)*.3,.5,z+Math.sin(a)*.3,.1,.42,.24,0,-a+1.57,0)}p.add('c','#6f8f3a',x,.99,z,.035,.16,.035,.3)}else for(let i=0;i<3;i++)p.add('l','#ffe06a',x+Math.cos(i*2.1)*.36,.36,z+Math.sin(i*2.1)*.36,.11,.05,.11)});
  return cropG[k]=p.geom()}
 /* 나무 열매와 동물 선물 */
 function fixGeom(c,st){const k=c+st;if(k in cropG)return cropG[k];const p=pack(),K=CROPS[c];
  if(K.k==='tree'){if(st>0)for(let i=0;i<16;i++){const a=i*2.4,b=i%4,r=[1.62,1.75,1.5,1.05][b],X=Math.cos(a)*r,Y1=2.35+b*.62,Z1=Math.sin(a)*r;if(st===1)p.add('l','#ffffff',X,Y1,Z1,.1);else if(st===2)p.add('s','#a8cf6a',X,Y1,Z1,.13);else{p.add('s',jit(K.c,.05),X,Y1,Z1,.23,c==='citrus'?.2:.22,.23);p.add('l','#4f8f3a',X+.05,Y1+.23,Z1,.1,.03,.06)}}}
  else if(st===3){if(c==='milk')[-.8,0,.8].forEach(x=>p.add('c','#ffffff',x,.3,0,.17,.6,.17).add('c','#ffffff',x,.68,0,.09,.2,.09).add('c','#6fa8dc',x,.8,0,.11,.08,.11).add('c','#6fa8dc',x,.3,0,.175,.2,.175));else if(c==='clover')for(let i=0;i<5;i++){const a=i*1.256,x=Math.cos(a)*.35,z=Math.sin(a)*.25;p.add('c','#3f8f3a',x,.2,z,.02,.4,.02);for(let k=0;k<4;k++)p.add('l','#4fb85a',x+Math.cos(k*1.57)*.09,.42,z+Math.sin(k*1.57)*.09,.09,.03,.09)}else for(let i=0;i<5;i++){const a=i*1.256;p.add('s',c==='egg'?['#fff1dc','#f0c9a0'][i%2]:'#cfe8e0',Math.cos(a)*(i?.36:0),.16,Math.sin(a)*(i?.28:0),.15,.2,.15)}}
  return cropG[k]=p.items.length?p.geom():null}
 /* 밭 앞 자람 막대: 얼마나 컸는지 멀리서도 보여요 */
 const GB=[['#3b2a1c',.1],['#8fe05a',.13]].map(([c,h])=>{const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:c}),BEDS.length);m.frustumCulled=false;S.add(m);return m}),gm4=new T.Matrix4(),gq=new T.Quaternion(),gcol=new T.Color(),bar=(i,k)=>{const o=pl[i],w=3.6;[[k<0?0:w,.16,0],[k<=0?0:w*k,.2,k<=0?0:-(w-w*k)/2]].forEach(([W,h,dx],n)=>{gm4.compose(v1.set(o.x+dx,.47,o.z+2.13),gq,v2.set(W||1e-4,W?h*.7:1e-4,W?(n?.22:.18):1e-4));GB[n].setMatrixAt(i,gm4)});GB[1].setColorAt(i,gcol.set(k>=1?'#ffd23f':'#8fe05a'))};
 GB[1].material.color.set('#ffffff');
 /* 저절로 뿌려지는 물: 가까운 밭 하나씩 돌아가며 촉촉하게 */
 const MIST=26,mist=new T.InstancedMesh(new T.SphereGeometry(.05,5,4),new T.MeshBasicMaterial({color:'#9fdcff',transparent:true,opacity:.85}),MIST);mist.frustumCulled=false;mist.visible=false;S.add(mist);let mt0=0,mb=null,mw=2;const ms=Array.from({length:MIST},(_,i)=>[i*2.4,.35+(i*37%17)/17*1.6,(i*13%11)/11*.7]);
 const rain=dt=>{if(!mb){if((mw-=dt)>0)return;mw=2.5;const c=Y.cam.target,l=pl.filter(o=>o.b&&o.key&&!o.o.visible&&Math.hypot(o.x-c.x,o.z-c.z)<17);if(!l.length)return;mb=l[Math.floor(Math.random()*l.length)];mt0=0;mist.visible=true}
  mt0+=dt;const e=new T.Quaternion();ms.forEach(([a,r,d],i)=>{const k=(mt0-d)/.95,on=k>0&&k<1,s=on?1:1e-4;gm4.compose(v1.set(mb.x+Math.cos(a)*r*(on?k:0),.45+(on?Math.sin(k*Math.PI)*1.5+.5*(1-k):0),mb.z+Math.sin(a)*r*(on?k:0)),e,v2.set(s,s*1.5,s));mist.setMatrixAt(i,gm4)});mist.instanceMatrix.needsUpdate=true;if(mt0>1.75){mb=null;mist.visible=false}};
 Y.sync=()=>{FA.sync();const d=load(),now=Date.now();pl.forEach((o,i)=>{const q=d.p[i],st=q?stage(q,now):-1,key=q?q.c+st:'';if(o.b){o.b.material=q?soilWet:soilDry;bar(i,q?look(q,now):-1)}o.o.visible=st===3;
   if(key!==o.key){const grew=o.key&&key&&o.key.replace(/\d$/,'')===key.replace(/\d$/,'');if(o.m)S.remove(o.m);o.m=null;o.key=key;if(grew&&G.fx&&Math.hypot(o.x-Y.cam.target.x,o.z-Y.cam.target.z)<16)G.fx(o.x,1,o.z,5);const ge=q&&(CROPS[q.c].k?fixGeom(q.c,st):cropGeom(q.c,st));if(ge){const m=new T.Mesh(ge,vm);m.position.set(o.x,o.my,o.z);m.castShadow=m.receiveShadow=true;S.add(m);o.m=m;o.pop=1}}
   if(q&&o.m){const k=look(q,now),f=st===3?1:st===2?(k-.42)/.58:st===1?k/.42:0;o.to=o.tree||o.pet?(st===3||o.pet?1:.75+.25*f):st===3?1:st===2?.62+.5*f:st===1?.4+.75*f:.8;if(!o.sc||o.pop===1)o.sc=o.to}});GB.forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});Y.last=now;};
 Y.mark=i=>{const o=pl[i];hot.visible=!!o;if(o){hot.position.set(o.x,o.b?.46:.12,o.z);hot.scale.setScalar(o.b?1:o.tree?.6:.45)}};
 const iconFruit=c=>{const p=pack(),K=CROPS[c];[[-.42,.4,.1],[.42,.4,.1],[0,.4,.5],[0,1,.2]].forEach(([x,y,z])=>{p.add('s',K.c,x,y,z,.42,c==='citrus'?.36:.41,.42).add('c','#6a4a2a',x,y+.44,z,.03,.16,.03).add('l','#4f9f3a',x+.14,y+.46,z,.17,.04,.1,0,0,.3)});return p.geom()};
 /* 아이콘: 실제 작물 모양을 찍어서 사용 */
 let ir=null;const ico={};Y.icon=c=>{if(ico[c])return ico[c];if(!ir){const cv=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(128,128,false);const s=new T.Scene();s.add(new T.HemisphereLight('#ffffff','#9ab07a',1));const l=new T.DirectionalLight('#fff4e0',.7);l.position.set(2,5,5);s.add(l);ir={r,s,cam:new T.PerspectiveCamera(30,1,.1,40)}}
  const g=CROPS[c].k==='tree'?iconFruit(c):CROPS[c].k?fixGeom(c,3):cropGeom(c,3),m=new T.Mesh(g,vm);g.computeBoundingBox();const h=g.boundingBox.max.y;m.position.y=-h/2;ir.s.add(m);const d=CROPS[c].k==='tree'?4.3:CROPS[c].k?(c==='milk'?4.4:2.7):7.2+h*.6;ir.cam.position.set(0,d*.55,d*.84);ir.cam.lookAt(0,0,0);ir.r.setClearColor(0,0);ir.r.render(ir.s,ir.cam);ir.s.remove(m);return ico[c]=ir.r.domElement.toDataURL()};
 Y.shoot=(o,p,l,w,h)=>{Y.icon('lettuce');ir.r.setSize(w,h,false);ir.s.add(o);const c=new T.PerspectiveCamera(30,w/h,.05,160);c.position.set(...p);c.lookAt(...l);ir.r.setClearColor(0,0);ir.r.render(ir.s,c);ir.s.remove(o);const u=ir.r.domElement.toDataURL();ir.r.setSize(128,128,false);return u};

 /* 걷기 */
 const B={x0:-31,x1:31,z0:-37,z1:95},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 Y.inObs=(x,z,m=.35)=>Y.obs.find(o=>Math.abs(x-o.cx)<o.hw+m&&Math.abs(z-o.cz)<o.hd+m);
 Y.walk=(x,z)=>{x=clamp(x,B.x0,B.x1);z=clamp(z,B.z0,B.z1);const o=Y.inObs(x,z,.4);if(o){const px=o.hw+.45-Math.abs(x-o.cx),pz=o.hd+.45-Math.abs(z-o.cz);if(px<pz)x=o.cx+Math.sign(x-o.cx||1)*(o.hw+.45);else z=o.cz+Math.sign(z-o.cz||1)*(o.hd+.45)}return[clamp(x,B.x0,B.x1),clamp(z,B.z0,B.z1)]};
 const clear=(ax,az,bx,bz)=>{const n=Math.max(2,Math.ceil(Math.hypot(bx-ax,bz-az)/.35));for(let i=1;i<n;i++)if(Y.inObs(ax+(bx-ax)*i/n,az+(bz-az)*i/n,.3))return false;return true};
 Y.route=(ax,az,bx,bz)=>{if(clear(ax,az,bx,bz))return[];const V=[{x:ax,z:az},{x:bx,z:bz}];Y.obs.forEach(o=>[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{const x=o.cx+u*(o.hw+.8),z=o.cz+v*(o.hd+.8);if(x>B.x0&&x<B.x1&&z>B.z0&&z<B.z1&&!Y.inObs(x,z,.3))V.push({x,z})}));
  const D=V.map(()=>1e9),pr=V.map(()=>-1),dn=V.map(()=>false);D[0]=0;for(;;){let u=-1;for(let i=0;i<V.length;i++)if(!dn[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0||u===1)break;dn[u]=true;for(let v=0;v<V.length;v++){if(dn[v])continue;const d=D[u]+Math.hypot(V[v].x-V[u].x,V[v].z-V[u].z);if(d<D[v]&&clear(V[u].x,V[u].z,V[v].x,V[v].z)){D[v]=d;pr[v]=u}}}
  if(pr[1]<0)return[];const out=[];for(let v=pr[1];v>0;v=pr[v])out.unshift(V[v]);return out};
 FA.build({T,S,Y,pack,put,vm,hit});DSD_MGR.build({T,S,Y,pack,put,vm,hit,canvasTex});
 /* 벽화 자리 (그림은 mural.js가 걸어요) */
 Y.muralAt={x:26,z:-.6};ob(26,-.8,3.9,.9);
 Y.spawn={x:29.4,z:8.2,r:-Math.PI/2};
 Y.cam={target:new T.Vector3(0,1,4),az:0,el:.55,rad:14,radBase:14,follow:true,solids:[[-25,25,16,-62,-39],[-29,-22.2,12,-31,-24],[22.3,31.5,9,-32,-16.6],[-22.2,-11.8,6,76,86]]};
 let tick=0;
 Y.anim=(t,dt)=>{const c=Y.cam.target;sky.position.set(c.x,0,c.z);Y.clouds.position.set(c.x,0,c.z);Y.clouds.rotation.y=t*.004;sun.target.position.set(c.x,0,c.z-3);sun.position.set(c.x+20,30,c.z+13);
  window.DSD_FISH.anim(t,dt);FA.anim(dt,t);DSD_MGR.anim(t,dt);Y.blades.rotation.z=-t*.45;Y.water.material.color.setHSL(.555,.62,.65+Math.sin(t*1.3)*.015);
  if((tick-=dt)<0){tick=1;Y.sync();if(!$('gdPop').hidden)refresh()}
  pl.forEach((o,i)=>{if(o.o.visible)o.o.position.y=o.ly+.2+Math.sin(t*3+i)*.14;if(o.m){o.sc+=((o.to||1)-o.sc)*Math.min(1,dt*2);o.pop=Math.max(0,(o.pop||0)-dt*1.6);const k=o.sc*(1-o.pop*o.pop*.8)*(1+Math.sin(o.pop*9)*o.pop*.22),b=1+Math.sin(t*2.1+i*1.7)*(o.b&&!o.o.visible?.022:0);o.m.scale.set(o.b?.55+.45*o.sc:o.sc,o.tree?o.sc:k*b,o.b?.55+.45*o.sc:o.sc);if(o.b)o.m.rotation.z=Math.sin(t*1.4+o.x*.5+o.z)*.012}});
  rain(dt);
  if(hot.visible)hot.material.opacity=.6+Math.sin(t*4)*.35;
  Y.pets.forEach((h,i)=>{h.w-=dt;if(h.w<0||h.tx==null){h.w=2+Math.random()*5;h.tx=h.a[0]+Math.random()*(h.a[1]-h.a[0]);h.tz=h.a[2]+Math.random()*(h.a[3]-h.a[2])}const dx=h.tx-h.x,dz=h.tz-h.z,d=Math.hypot(dx,dz);
   if(d>.1){h.x+=dx/d*dt*h.v;h.z+=dz/d*dt*h.v;const w=Math.atan2(dx,dz)-h.m.rotation.y;h.m.rotation.y+=Math.atan2(Math.sin(w),Math.cos(w))*Math.min(1,dt*4);h.m.position.set(h.x,(h.y||0)+(h.hop?Math.abs(Math.sin(t*7+i))*.28:h.y?Math.sin(t*2+i)*.03:Math.abs(Math.sin(t*(h.v>.7?9:4)+i))*.05),h.z);h.m.rotation.x=0}else{h.m.position.y=h.y||0;h.m.rotation.x=h.peck?Math.max(0,Math.sin(t*5+i))*.5:0}});
  Y.flies.forEach((f,i)=>{const a=t*.35+f.p;f.g.position.set(f.cx+Math.sin(a*1.3)*5,1.5+Math.sin(a*3.1)*.6,f.cz+Math.cos(a)*5);f.g.rotation.y=a*2;const w=Math.sin(t*13+i)*.9;f.g.children[0].rotation.z=-w;f.g.children[1].rotation.z=w})};
 G.Y=Y;Y.sync();if(G.onBuild)G.onBuild();return Y};

/* ---------- 지도 ---------- */
G.drawMap=(x,X,Z,sc,full,label)=>{const rc=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(X(a),Z(b),w*sc,h*sc)},dot=(c,a,b,r)=>{x.fillStyle=c;x.beginPath();x.arc(X(a),Z(b),r*sc,0,7);x.fill()};
 x.fillStyle='#5f8f4a';x.fillRect(0,0,x.canvas.width,x.canvas.height);rc('#8fc063',-32,-71,64,167);rc('#dcc08f',-32,6.5,64,3.4);rc('#dcc08f',-1.7,-37,3.4,129);rc('#dcc08f',-26,64.7,26,2.6);
 dot('#6fbce0',-17,28,7);rc('#a88be6',-28.8,61,23.6,2.6);rc('#d5eef8',6,53.8,24,12.4);rc('#e0c79a',8.5,71.5,21,18);dot('#6fbce0',14,84,2.5);rc('#dcc08f',0,45.1,28,2.6);rc('#dcc08f',0,67.4,29,2.4);
 rc('#c9583f',-14,-52,28,13);dot('#c9583f',-25.6,-27.4,3);rc('#a8503d',22.6,-31,8,13);dot('#6fa8c8',-26.4,1,2.6);rc('#c9583f',23,72.8,3.6,2.4);rc('#5f86b8',11.7,73.2,3,2);rc('#2a2e35',22.3,-1.2,7.4,1.2);dot('#c9583f',-17,81,4.6);dot('#3f7f35',0,90,3.6);dot('#c2a87c',-7.2,78,4.4);
 const d=load(),now=Date.now();G.Y.plots.forEach((o,i)=>{const q=d.p[i];if(o.b)rc(q?'#6b4327':'#8a6038',o.x-2.1,o.z-2.1,4.2,4.2);else if(o.tree)dot('#4f8f3f',o.x,o.z,2.1);if(q)dot(CROPS[q.c].c,o.x,o.z,ripe(q,now)?1.5:o.pet?1:.8)});
 rc('#8f897d',32,-71,20,167);
 if(full){label('텃밭',0,-23.4);label('연못 낚시',-17,28);label('과수원',16,28);label('꽃밭',-17,49.4);label('하우스',18,60);label('동물농장',19,79);label('정자',-19,82);label('벽화',26,-3.4);label('집',0,-33);label('풍차',-25.6,-27.4);label('창고',26.6,-24.4);label('우물',-26.4,1);label('광장 ▶',37,8.2)}};

/* ---------- 화면(UI) ---------- */
const css=document.createElement('style');css.textContent=`
#gdPop{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:7;width:min(470px,calc(100% - 20px));max-height:calc(100% - 20px);overflow:auto;box-sizing:border-box;background:rgba(251,242,224,.97);border:1px solid var(--gold);border-radius:18px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.45)}#gdPop[hidden]{display:none}.gdopen #mini,.gdopen #bagBtn{display:none!important}
#gdPop p{margin:0 0 10px;font-size:14px;line-height:1.5;color:var(--mute);word-break:keep-all}#gdPop p b{color:var(--ink)}
.gdg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:10px}.gdg button,.gdg div{display:grid;justify-items:center;align-content:start;gap:1px;min-height:96px;padding:5px 2px 7px;border:1px solid var(--line);border-radius:13px;background:var(--card);color:var(--ink);font-size:14px;line-height:1.25;box-sizing:border-box}.gdg img{width:56px;height:56px}.gdg small{color:var(--gold2);font-size:12.5px}.gdg button:active{transform:scale(.97)}
.gdg.g3{grid-template-columns:repeat(3,1fr)}.gdh{margin:4px 2px 7px;color:var(--gold2);font:700 16px "Gowun Batang",serif}#gdPop .gdl .gdz{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 16px "Gowun Dodum",sans-serif;padding:5px 9px 5px 5px;min-height:56px}.gdz small{font-weight:400}.gdz.ok small{color:var(--gold2)}.rail button[data-sc~="y"]{min-width:56px}
#gdPop .gdt.two{grid-template-columns:1fr 1fr}.gdc{display:flex;align-items:center;gap:9px;min-height:44px;font-size:15px;color:var(--ink)}.gdc input{width:22px;height:22px;accent-color:#c07a3a}
.gdn{display:flex;align-items:center;gap:12px;margin-bottom:10px}.gdn img{width:74px;height:74px;border-radius:14px;background:rgba(143,192,99,.28);flex:none}.gdn div{flex:1;min-width:0}.gdn b{display:block;font:700 18px "Gowun Batang",serif;color:var(--gold2);margin-bottom:6px}.gdn em{font-style:normal;font-size:14px;color:var(--ink)}
.gdb{height:10px;border-radius:9px;background:#fff9ec;overflow:hidden;margin-bottom:6px}.gdb i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#7ccf5a,#f2c46d)}
.gdr{display:flex;gap:8px;flex-wrap:wrap}.gdr button{flex:1 1 120px;min-height:48px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 16px "Gowun Dodum",sans-serif;padding:0 10px}.gdr .pri{border:0;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08}.gdr .sm{flex:0 1 auto;font-weight:400;font-size:14px;color:var(--mute)}
.gdl{display:grid;gap:7px;margin-bottom:10px}.gdl>div{display:flex;align-items:center;gap:10px;padding:5px 9px 5px 5px;border:1px solid var(--line);border-radius:13px;background:var(--card);font-size:14.5px}.gdl img{width:46px;height:46px;flex:none}.gdl span{flex:1;min-width:0;line-height:1.35}.gdl small{display:block;color:var(--mute);font-size:13px}.gdl .ok small{color:var(--gold2)}.gdl button{flex:none;min-height:44px;padding:0 13px;border:1px solid var(--gold);border-radius:12px;background:transparent;color:var(--gold2);font:700 14px "Gowun Dodum",sans-serif}
@media(max-width:360px){.gdg{gap:5px}.gdg img{width:46px;height:46px}.gdg button{font-size:13px}}
`;document.head.appendChild(css);
const pop=document.createElement('div');pop.id='gdPop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','내 텃밭');$('goPop').after(pop);
let view=null,all=true;
const XB='<button class="cls" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>닫기</button>';
const toast=s=>window.DSD&&DSD.toast(s),sync=()=>{G.Y.sync()};
const sparkle=i=>{const o=G.Y.plots[i];if(G.fx)G.fx(o.x,1.3,o.z,7)};
G.close=()=>{pop.hidden=true;document.body.classList.remove('gdopen');view=null;if(G.Y)G.Y.mark(-1);if(window.DSD_PANEL)DSD_PANEL()};
const open=(v,html)=>{view=v;pop.innerHTML=html;pop.hidden=false;document.body.classList.add('gdopen');$('goPop').hidden=true;pop.scrollTop=0;pop.querySelector('.cls').onclick=G.close;if(window.DSD_PANEL)DSD_PANEL()};
const head=t=>`<div class="goh"><b>${t}</b>${XB}</div>`;
const keepNote=()=>window.DSD_SAVE&&DSD_SAVE.on?'<p>텃밭은 <b>계정에 자동으로 저장</b>되고 있어요.</p>':`<p>${window.DSD_INAPP?`${window.DSD_INAPP} 안에서 심은 밭은 이 창에만 저장돼요. 다음에도 <b>같은 앱에서</b> 들어오면 이어서 키울 수 있어요.`:'텃밭은 <b>지금 쓰는 이 브라우저에만</b> 저장돼요. 휴대폰을 바꾸거나 인터넷 기록을 지우면 사라져요.'}</p>`;
const count=(d,f,z)=>{const now=Date.now();return d.p.filter((q,i)=>q&&(!z||zoneOf(i)===z)&&f(q,now)).length};
const planted=d=>d.p.some((q,i)=>q&&!fixOf(i));
/* 칸을 눌렀을 때 */
G.openPlot=i=>{const d=load(),q=d.p[i];G.Y.mark(i);if(!q){openSeeds(i);return}const K=CROPS[q.c];if(K.k==='pet'&&G.love)G.love(G.Y.plots[i]);
 open({k:'plot',i},head(K.k==='pet'?K.who:K.k==='tree'?K.n+'나무':K.n)+`<div class="gdn"><img alt="" src="${G.Y.icon(q.c)}"><div><div class="gdb"><i id="gdBar"></i></div><em id="gdMsg"></em></div></div><div class="gdr" id="gdAct"></div>`);
 view.sig='';refresh()};
function refresh(){if(!view||view.k!=='plot')return;const d=load(),q=d.p[view.i],now=Date.now();if(!q){G.close();return}
 const T0=durT(q.c),g=grown(q,now),r=ripe(q,now),pc=Math.floor(g/T0*100);$('gdBar').style.width=Math.max(3,g/T0*100)+'%';
 const K=CROPS[q.c],pt=K.k==='pet',sn=['씨앗이 흙 속에서 깨어나고 있어요','싹이 자라고 있어요','무럭무럭 커지고 있어요'][stage(q,now)]||'';$('gdMsg').textContent=pt?(r?`${K.n} 선물을 준비했어요`:`${K.n} 선물까지 ${dur(T0-g)} · ${pc}%`):r?(K.k?'열매가 다 익었어요. 수확해 주세요':'다 자랐어요. 수확해 주세요'):(K.k?`열매가 익기까지 ${dur(T0-g)} · ${pc}%`:`${sn} · ${pc}% · ${dur(T0-g)} 남음`);
 const sig=String(r);if(sig===view.sig)return;view.sig=sig;const a=$('gdAct');a.innerHTML='';const i=view.i;
 const add=(t,c,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;b.onclick=f;a.append(b)};
 if(r)add(pt?K.n+' 받기':'수확하기','pri',()=>harvest([i]));if(r){const m=count(d,ripe);if(m>1)add(`일괄 수확 (${m})`,'',()=>harvest());if(!K.k)add('일괄 수확하고 같은 작물 심기','',()=>harvest(null,true))}if(!r){if(pt)add('쓰다듬기','',()=>{if(G.love)G.love(G.Y.plots[i]);toast(K.who+'가 좋아해요'.replace('가',K.who==='닭'?'이':'가'))});if(!K.k)add('뽑아내기','sm',()=>{if(view.sure){const e=load();e.p[i]=null;store(e);sync();G.close();toast('밭을 비웠어요')}else{view.sure=1;toast('한 번 더 누르면 뽑아내요. 되돌릴 수 없어요')}})}
 if(window.DSD_ALL&&!r)add('관리자: 바로 키우기','sm',()=>{const e=load();e.p.forEach(p=>{if(p)p.g=CROPS[p.c].t});store(e);sync();G.close()})}
/* 씨앗 고르기 */
const tt=c=>CROPS[c].tt;
function openSeeds(i){const d=load(),zk=zoneOf(i),Z=ZONES[zk],em=d.p.filter((q,k)=>!q&&zoneOf(k)===zk).length;if(!em){toast('빈 밭이 없어요. 다 자란 작물을 수확해 주세요');return}
 open({k:'seed',i},head(Z.n+'에 무엇을 심을까요?')+(em>1?`<div class="gdt two"><button type="button" data-all="1">일괄 심기 · 빈칸 ${em}곳</button><button type="button" data-all="0">이 칸만 심기</button></div>`:'')+`<div class="gdg${Z.c.length===6?' g3':''}">${Z.c.map(k=>`<button type="button" data-c="${k}"><img alt="" src="${G.Y.icon(k)}">${CROPS[k].n}<small>${tt(k)}</small></button>`).join('')}</div>`+keepNote());
 const mk=()=>pop.querySelectorAll('[data-all]').forEach(b=>b.classList.toggle('on',(b.dataset.all==='1')===all));mk();pop.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{all=b.dataset.all==='1';mk()});
 pop.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>plant(b.dataset.c,i))}
function plant(c,i){const d=load(),now=Date.now(),to=[];d.p.forEach((q,k)=>{if(!q&&(k===i||(all&&zoneOf(k)===zoneOf(i))))to.push(k)});if(!to.length){toast('이미 심은 밭이에요');G.close();return}
 to.forEach(k=>d.p[k]={c,g:0,w:now});if(!store(d)){toast('이 브라우저에서는 저장이 막혀 있어요. 다른 브라우저로 열어 주세요');return}
 sync();to.slice(0,8).forEach(sparkle);G.close();toast(`${CROPS[c].n}${to.length>1?' '+to.length+'칸':''} 심었어요. 물은 저절로 줘요. ${tt(c)} 뒤에 수확해요`);if(window.DSD_SAVE)DSD_SAVE.got('plant')}
function harvest(list,again){const d=load(),now=Date.now(),got={};let n=0;(list||d.p.map((_,k)=>k)).forEach(k=>{const q=d.p[k];if(q&&ripe(q,now)){got[q.c]=(got[q.c]||0)+1;const f=fixOf(k);d.p[k]=f?{c:f,g:0,w:now}:again?{c:q.c,g:0,w:now}:null;if(n++<8)sparkle(k)}});
 if(!n){toast('아직 수확할 것이 없어요. 조금 더 기다려 주세요');return}
 const had=DSD.accState().own;Object.keys(got).forEach(c=>{d.h[c]+=got[c]});const news=YS().filter(k=>!had.includes(k)&&setOk(d,k));store(d);grant(d);sync();
 const txt=Object.keys(got).map(c=>`${CROPS[c].n} ${got[c]}`).join(', ');const more=again?'. 같은 작물을 다시 심었어요':'';if(news.length)gift(news,txt);else{G.close();toast(txt+'개 수확했어요'+(more||'. [이삭]에서 교환하거나 마음으로 보낼 수 있어요'))}if(window.DSD_SAVE)DSD_SAVE.got('harvest')}
/* 수확 셋트: 정해진 작물을 모두 모으면 텃밭에서만 얻는 꾸미기 셋트를 받아요 */
const setOk=(d,k)=>DSD.SETS[k].y.every(c=>d.h[c]>=CROPS[c].need),YS=()=>Object.keys(DSD.SETS).filter(k=>DSD.SETS[k].y);
function grant(d){if(!window.DSD||window.DSD_ALL)return;const s=DSD.accState();let ch=false;YS().forEach(k=>{if(!s.own.includes(k)&&setOk(d,k)){s.own.push(k);ch=true}});if(ch)DSD.saveAcc(s)}
const wearIt=a=>{const s=DSD.accState();s.wear.set=a;DSD.saveAcc(s);G.close();toast(DSD.SETS[a].n+' 셋트를 입었어요')};
function gift(ks,txt){open({k:'gift'},head('새 셋트를 얻었어요')+`<p>${txt}개 수확했어요. 텃밭에서만 얻을 수 있는 셋트예요.</p><div class="gdl">${ks.map(k=>`<div class="ok"><img alt="" src="${DSD.setPic(k)}"><span>${DSD.SETS[k].n} 셋트<small>${DSD.SETS[k].y.map(c=>CROPS[c].n).join(' · ')} 수확 선물</small></span><button type="button" data-w="${k}">입어 보기</button></div>`).join('')}</div>`);bindWear()}
const bindWear=()=>pop.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>wearIt(b.dataset.w));
function openBasket(){const d=load();grant(d);const own=DSD.accState().own;open({k:'gold'},head('이삭')+FA.tabs('log')+`<h4 class="gdh">모으면 받는 셋트</h4><div class="gdl">${YS().map(k=>{const q=DSD.SETS[k],has=own.includes(k);return`<div class="${has?'ok':''}"><img alt="" src="${DSD.setPic(k)}"><span>${q.n} 셋트<small>${has?'얻었어요':q.y.map(c=>`${CROPS[c].n} ${Math.min(CROPS[c].need,d.h[c])}/${CROPS[c].need}`).join(' · ')}</small></span>${has?`<button type="button" data-w="${k}">입어 보기</button>`:''}</div>`}).join('')}</div>`+ZK.map(z=>`<h4 class="gdh">${ZONES[z].n}</h4><div class="gdl">${ZONES[z].c.map(c=>`<div><img alt="" src="${G.Y.icon(c)}"><span>${CROPS[c].n} ${d.h[c]}개</span></div>`).join('')}</div>`).join('')+keepNote());FA.bind();bindWear()}
G.basket=openBasket;
/* 구역 이동 */
let fic='';const fishIcon=()=>fic||(fic=G.Y.shoot((()=>{const T=window.THREE,m=new T.MeshStandardMaterial({color:'#5fa8d8'}),g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.5,14,10),m),t=new T.Mesh(new T.ConeGeometry(.34,.5,4),m),e=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:'#14181c'}));b.scale.set(.5,.72,1.15);t.position.z=-.72;t.rotation.x=Math.PI/2;t.scale.x=.3;e.position.set(.2,.1,.38);g.add(b,t,e);g.rotation.y=.25;return g})(),[3.2,.8,.4],[0,0,-.1],128,128));
function openZones(){const d=load();open({k:'zone'},head('어느 구역으로 갈까요?')+`<div class="gdl">${ZK.map(z=>{const r=count(d,ripe,z),e=ZONES[z].fix?0:d.p.filter((q,i)=>!q&&zoneOf(i)===z).length,t=[r?`수확 ${r}`:'',e?`빈칸 ${e}`:''].filter(Boolean).join(' · ')||'잘 자라고 있어요';return`<button type="button" class="gdz${r?' ok':''}" data-z="${z}"><img alt="" src="${G.Y.icon(ZONES[z].c[z==='veg'?2:0])}"><span>${ZONES[z].n}<small>${t}</small></span></button>`}).join('')}<button type="button" class="gdz" id="gdFish"><img alt="" src="${fishIcon()}"><span>연못 낚시<small>민물고기 도감 ${window.DSD_FISH.known()} / 50</small></span></button></div>`);
 $('gdFish').onclick=()=>{const [x,z]=window.DSD_FISH.STAND;G.close();if(G.jump)G.jump(x,z,()=>window.DSD_FISH.start())};
 pop.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const [x,z]=ZONES[b.dataset.z].at;G.close();if(G.jump)G.jump(x,z)})}
/* 아래 메뉴 */
G.ui={open,head,close:()=>G.close()};
G.act=k=>{if(view&&(view.k===k||(k==='basket'&&view.k==='gold'))){G.close();return}
 if(k==='seed'){const d=load(),me=DSD.me();let best=-1,bd=1e9;d.p.forEach((q,i)=>{if(q)return;const o=G.Y.plots[i],s=Math.hypot(o.x-me.x,o.z-me.z);if(s<bd){bd=s;best=i}});if(best<0){toast('빈 밭이 없어요. 다 자란 작물을 수확해 주세요');return}G.Y.mark(best);openSeeds(best)}
 else if(k==='harvest')harvest();else if(k==='zone')openZones();else if(k==='mgr')DSD_MGR.open();else FA.openEx()};
G.hello=()=>{setTimeout(()=>{if(DSD.me().sc==='y'&&pop.hidden)FA.announce()},1700);const mg=DSD_MGR.hello(),d=load(),gi=FA.daily();FA.chip();if(gi&&mg)return`오늘의 선물 이삭 ${gi}개를 받았어요. ${mg}`;if(mg)return mg;if(gi)return`오늘의 선물로 이삭 ${gi}개를 받았어요`;const r=count(d,ripe);return r?`수확할 것이 ${r}곳 있어요`:planted(d)?'내 텃밭이에요. 작물이 잘 자라고 있어요':'내 텃밭이에요. 빈 밭을 누르면 씨앗을 심을 수 있어요'};
})();
