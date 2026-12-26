/* 도심당 · 광장 놀거리 — 기차 레일 안 아이스링크와 큰 크리스마스트리, 예배당 옆 야외 카페. 모두 무료 */
(()=>{
const Z=window.DSD_PLAZA={},F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif',PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- 아이스링크 자리: 레일 안쪽 (양끝이 둥근 긴 모양) ---------- */
const ZN=21.5,ZS=58,RR=6.85,TZ=39.75;
const rim=(x,z)=>Math.hypot(x,z<ZN?ZN-z:z>ZS?z-ZS:0);
Z.onIce=(x,z)=>rim(x,z)<RR;Z.near=(x,z)=>rim(x,z)<RR+1.1;
/* ---------- 스케이트 움직임: 천천히 빨라지고, 멈춰도 미끄러져요 ---------- */
const SK=Z.SK={sp:0,turn:0,spin:0,on:false};
const LOOP=[[5.5,31],[5.8,39.75],[5.5,48.5],[4.9,57],[2.5,61.8],[-2.5,61.8],[-4.9,57],[-5.5,48.5],[-5.8,39.75],[-5.5,31],[-4.9,22.5],[-2.5,17.7],[2.5,17.7],[4.9,22.5]];
let li=0;
Z.lap=me=>{let b=1e9;LOOP.forEach(([x,z],i)=>{const n=LOOP[(i+1)%LOOP.length],dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz)+(dx*(n[0]-x)+dz*(n[1]-z)<0?5:0);if(d<b){b=d;li=i}});me.path=[];me.goal='';me.target=-1;me.lap=true;feed(me)};
const feed=me=>{while(me.path.length<4){const [x,z]=LOOP[li%LOOP.length];me.path.push({x,z});li++}};
SK.reach=(me,d)=>{const v=Math.hypot(me.vx||0,me.vz||0);return me.path.length>1?1.7:.35+v*.12};
/* 가려는 쪽으로 밀기 */
SK.push=(me,dx,dz,d,dt,hit)=>{const last=me.path.length<2,vm=last&&!me.goal?Math.min(7.6,1.6+d*1.7):7.6,k=Math.min(1,dt*(d<2?4.2:2.3));me.vx=(me.vx||0)+(dx/d*vm-(me.vx||0))*k;me.vz=(me.vz||0)+(dz/d*vm-(me.vz||0))*k;step(me,dt,hit);if(me.lap)feed(me)};
const step=(me,dt,hit)=>{const nx=me.x+me.vx*dt,nz=me.z+me.vz*dt;if(hit&&hit(nx,nz)&&!hit(me.x,me.z)){if(!hit(nx,me.z)){me.vz*=-.35;me.x=nx}else if(!hit(me.x,nz)){me.vx*=-.35;me.z=nz}else{me.vx*=-.4;me.vz*=-.4}me.path=me.path.length>1?me.path:[]}else{me.x=nx;me.z=nz}
 const v=Math.hypot(me.vx,me.vz);if(v>.25){let q=Math.atan2(me.vx,me.vz)-me.r;q=Math.atan2(Math.sin(q),Math.cos(q));me.r+=q*Math.min(1,dt*7);SK.turn+=(cl(q*2.4,-1,1)-SK.turn)*Math.min(1,dt*6)}SK.sp=v};
/* 손을 떼도 미끄러지기 */
const FR=.62;
SK.glide=(me,dt,hit)=>{const v=Math.hypot(me.vx||0,me.vz||0);if(v<.14||me.seat>=0){if(me.gl){me.gl=null;me.vx=me.vz=0;SK.sp=0;return true}SK.sp=0;SK.turn*=.9;return false}
 if(!me.gl){let q=1/FR;for(let i=0;i<8&&!Z.onIce(me.x+me.vx*q,me.z+me.vz*q);i++)q*=.8;me.gl={x:me.x+me.vx*q,z:me.z+me.vz*q}}
 const f=Math.exp(-FR*dt);me.vx*=f;me.vz*=f;if(rim(me.x+me.vx*.5,me.z+me.vz*.5)>RR-.2){const g=Math.exp(-3.2*dt);me.vx*=g;me.vz*=g}step(me,dt,hit);SK.turn*=1-Math.min(1,dt*2);return true};
/* 점프 기술: k(0~1)에 따라 도는 각도 sa · 높이 sh · 자세. 트리플악셀은 앞으로 뛰어올라 세 바퀴 반을 돌고 뒤로 내려와요 */
SK.MOVE={spin:1700,axel:2600};
SK.trick=(n,k)=>{if(n==='spin'){const e=k<.5?2*k*k:1-2*(1-k)*(1-k);return{sa:e*PI*8,sh:Math.sin(Math.min(1,k*1.25)*PI)*.75}}
 const A=.24,B=.66;if(k<A){const q=k/A;return{sa:0,sh:-.12*Math.sin(q*PI),pr:q}}
 if(k<B){const q=(k-A)/(B-A),e=q<.12?q*q/.24:q>.9?1-(1-q)*(1-q)*.5:.06+(q-.12)/.78*.935;return{sa:Math.min(1,e)*PI*7,sh:Math.sin(q*PI)*2.1,air:1}}
 const q=(k-B)/(1-B),s=cl((q-.55)/.45,0,1);return{sa:PI*7+s*s*(3-2*s)*PI,sh:-.1*Math.sin(Math.min(1,q*3)*PI),ld:Math.sin(Math.min(1,q*1.15)*PI)}};
/* 얼음 긁는 소리 */
let nb=null,lastS=0;SK.swish=(A,v)=>{if(!A||!A.AC||A.AC.state!=='running')return;const c=A.AC,t=c.currentTime;if(!nb){nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;f.type='bandpass';f.frequency.setValueAtTime(5200,t);f.frequency.linearRampToValueAtTime(3000,t+.34);f.Q.value=.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05*v,t+.09);g.gain.exponentialRampToValueAtTime(.0001,t+.4);s.connect(f);f.connect(g);g.connect(A.master);s.start(t);s.stop(t+.45)};

/* ---------- 양이 스케이트 타는 모습 ---------- */
let bootM,bladeM,bootG,bladeG;
Z.pose=(T,L,sk,t)=>{if(!sk){if(L.sk){L.sk.forEach(m=>m.visible=false);L.skOn=false;L.sh.position.y=.06;L.sh.scale.setScalar(1);L.g.rotation.z=0;L.body.rotation.x=0;L.legs.forEach(l=>l.rotation.z=0)}return}
 if(!L.sk){bootM=bootM||new T.MeshLambertMaterial({color:'#e8455a'});bladeM=bladeM||new T.MeshLambertMaterial({color:'#e9f1f8',emissive:'#8fa6b8',emissiveIntensity:.4});bootG=bootG||new T.BoxGeometry(.15,.16,.22);bladeG=bladeG||new T.BoxGeometry(.035,.07,.32);L.sk=[];L.legs.forEach(l=>{const a=new T.Mesh(bootG,bootM),b=new T.Mesh(bladeG,bladeM);a.position.set(0,-.15,.02);b.position.set(0,-.26,.02);l.add(a,b);L.sk.push(a,b)})}
 if(!L.skOn){L.sk.forEach(m=>m.visible=true);L.skOn=true}
 const v=cl(sk.v/6,0,1),q=Math.sin(t*4.6+L.ph),H=.08+(sk.hop||0);L.g.position.y+=H;L.sh.position.y=.06-Math.max(0,sk.hop||0)/1.2;L.sh.scale.setScalar(1-Math.min(.35,Math.max(0,sk.hop||0)*.16));L.g.rotation.z=-(sk.turn||0)*.3*v+q*.09*v;L.g.rotation.y+=q*.16*v+(sk.spin||0);L.body.rotation.x=.17*v;L.body.position.y=.62;L.head.position.y=.96;
 L.legs.forEach((l,i)=>{const s=i%2?-1:1,p=Math.max(0,q*s)*v;l.rotation.z=s*p*.62;l.rotation.x=p*.5-.1*v});
 const k=sk.tr;if(k){if(k.air){L.legs.forEach((l,i)=>{l.rotation.z=(i%2?1:-1)*.12;l.rotation.x=0});L.body.rotation.x=0;L.g.rotation.z=.07;L.body.position.y=.66;L.head.position.y=1.03}else if(k.pr){L.body.rotation.x=.17+k.pr*.2;L.legs.forEach((l,i)=>l.rotation.x=i%2?-.9*k.pr:.35*k.pr)}else if(k.ld){L.body.rotation.x=.3*k.ld;L.legs.forEach((l,i)=>{if(i===(L.legs.length>2?2:1))l.rotation.x=1.35*k.ld})}}};

/* ---------- 움직이지 않는 조각을 한 덩어리로 합쳐 가볍게 그려요 (누르는 곳은 그대로 남아요) ---------- */
Z.bake=(T,S,roots,skip)=>{const B=[[],[]],v=new T.Vector3(),nm=new T.Matrix3(),c=new T.Color(),e=new T.Color(),gone=[];S.updateMatrixWorld(true);
 roots.forEach(r=>r.traverse(m=>{const q=m.material;if(!m.isMesh||m.isInstancedMesh||!q||Array.isArray(q)||q.map||q.transparent||q.visible===false||q.side===T.DoubleSide||!m.visible||(skip&&skip.includes(q)))return;B[q.isMeshBasicMaterial?1:0].push(m);gone.push(m)}));
 B.forEach((l,b)=>{if(!l.length)return;const gs=l.map(m=>m.geometry.index?m.geometry.toNonIndexed():m.geometry),n=gs.reduce((a,g)=>a+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;l.forEach((m,i)=>{const p=gs[i].attributes.position,q=gs[i].attributes.normal,mt=m.material;nm.getNormalMatrix(m.matrixWorld);c.copy(mt.color);if(mt.emissive){e.copy(mt.emissive).multiplyScalar((mt.emissiveIntensity||0)*.6);c.add(e)}for(let k=0;k<p.count;k++,o+=3){v.fromBufferAttribute(p,k).applyMatrix4(m.matrixWorld);P[o]=v.x;P[o+1]=v.y;P[o+2]=v.z;v.fromBufferAttribute(q,k).applyMatrix3(nm).normalize();N[o]=v.x;N[o+1]=v.y;N[o+2]=v.z;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));S.add(new T.Mesh(g,b?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.8})))});
 gone.forEach(m=>{if(m.userData.hit)m.visible=false;else if(!m.children.length)m.parent.remove(m)})};
/* ---------- 만들기 ---------- */
Z.build=c=>{const {T,S,P,box,cyl,mesh,M,canvasTex,glowSprite,glowTex,cam,getMe}=c,nos=m=>{m.castShadow=false;return m},po=f=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f}),anims=[];let sd=909;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const caps=(r,seg=28)=>{const s=new T.Shape();s.absarc(0,-ZN,r,0,PI,false);s.absarc(0,-ZS,r,PI,PI*2,false);s.closePath();return s};
 /* 얼음판 */
 {const X0=-RR,X1=RR,Z0=ZN-RR,Z1=ZS+RR,ice=canvasTex(512,1880,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#cfeaf8');g.addColorStop(.35,'#b4dcf2');g.addColorStop(.65,'#c9e8f8');g.addColorStop(1,'#aed8f0');x.fillStyle=g;x.fillRect(0,0,w,h);const k=w/(X1-X0),PX=v=>(v-X0)*k,PZ=v=>(v-Z0)*k;
   for(let i=0;i<26;i++){const a=R()*w,b=R()*h,r=60+R()*130,q=x.createRadialGradient(a,b,4,a,b,r);q.addColorStop(0,`rgba(255,255,255,${.12+R()*.16})`);q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(a-r,b-r,r*2,r*2)}
   /* 얼음에 비친 트리 불빛 */
   [['#ffd76a',0,5,240],['#ff7a7a',-3,8,130],['#7fe0a0',3,8,130],['#8fc0ff',-2.4,-8,130],['#ffb0e0',2.6,-8,130],['#ffe9a8',0,-6,200]].forEach(([col,a,b,r])=>{const X=PX(a),Y=PZ(TZ+b),q=x.createRadialGradient(X,Y,4,X,Y,r);q.addColorStop(0,col+'88');q.addColorStop(1,col+'00');x.fillStyle=q;x.fillRect(X-r,Y-r,r*2,r*2)});
   /* 눈꽃 무늬 */
   const flake=(X,Y,r,al)=>{x.save();x.translate(X,Y);x.strokeStyle=`rgba(255,255,255,${al})`;x.lineWidth=r*.05;x.lineCap='round';for(let i=0;i<6;i++){x.rotate(PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-r);[.45,.7].forEach(q=>{x.moveTo(0,-r*q);x.lineTo(r*.22,-r*(q+.2));x.moveTo(0,-r*q);x.lineTo(-r*.22,-r*(q+.2))});x.stroke()}x.restore()};flake(PX(0),PZ(26.5),112,.75);flake(PX(0),PZ(53.5),112,.75);
   /* 스케이트 자국 */
   x.lineCap='round';for(let i=0;i<150;i++){x.strokeStyle=`rgba(255,255,255,${.22+R()*.4})`;x.lineWidth=.8+R()*1.6;x.beginPath();const a=R()*w,b=R()*h,r=50+R()*240,s=R()*6.3;x.arc(a,b,r,s,s+.3+R()*.9);x.stroke()}
   x.strokeStyle='rgba(80,150,200,.16)';for(let i=0;i<60;i++){x.lineWidth=1;x.beginPath();const a=R()*w,b=R()*h,r=60+R()*200,s=R()*6.3;x.arc(a,b,r,s,s+.3+R()*.6);x.stroke()}});ice.anisotropy=8;
  const ge=new T.ShapeGeometry(caps(RR),30),p=ge.attributes.position,u=ge.attributes.uv;for(let i=0;i<p.count;i++){u.setXY(i,(p.getX(i)-X0)/(X1-X0),1-((-p.getY(i))-Z0)/(Z1-Z0))}ge.rotateX(-PI/2);
  const m=nos(mesh(ge,new T.MeshPhongMaterial({map:ice,color:'#cfdcea',shininess:30,specular:'#16222a',...po(-6)}),0,.05,0));m.userData.ice=1;
  /* 눈 쌓인 가장자리 */
  const o=caps(RR+.36);const hp=new T.Path();hp.absarc(0,-ZN,RR,0,PI,false);hp.absarc(0,-ZS,RR,PI,PI*2,false);hp.closePath();o.holes.push(hp);nos(mesh(new T.ExtrudeGeometry(o,{depth:.1,bevelEnabled:false,curveSegments:30}).rotateX(-PI/2),M('#f4faff',{roughness:.95,emissive:'#a9cfe6',emissiveIntensity:.25}),0,.02,0));
  /* 지팡이 사탕 기둥과 알전구 */
  const pts=[],L1=ZS-ZN,r=RR+.18,per=2*L1+2*PI*r,n=20,at=s=>{s=((s%per)+per)%per;if(s<L1)return[r,ZN+s];s-=L1;if(s<PI*r){const a=s/r;return[r*Math.cos(a),ZS+r*Math.sin(a)]}s-=PI*r;if(s<L1)return[-r,ZS-s];s-=L1;const a=s/r;return[-r*Math.cos(a),ZN-r*Math.sin(a)]};for(let i=0;i<n;i++)pts.push(at((i+.5)*per/n));
  const st=canvasTex(32,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#e0304a';for(let i=-1;i<5;i++){x.beginPath();x.moveTo(0,i*32+16);x.lineTo(w,i*32-6);x.lineTo(w,i*32+10);x.lineTo(0,i*32+32);x.fill()}}),im=(g,mt,k)=>{const q=new T.InstancedMesh(g,mt,k);q.castShadow=false;q.frustumCulled=false;S.add(q);return q},O=new T.Object3D(),set=(q,i,x,y,z,s,ry)=>{O.position.set(x,y,z);O.rotation.set(0,ry||0,0);O.scale.set(...(Array.isArray(s)?s:[s,s,s]));O.updateMatrix();q.setMatrixAt(i,O.matrix)};
  const ps=im(new T.CylinderGeometry(.075,.075,2.7,10),new T.MeshLambertMaterial({map:st}),n),bl=im(new T.SphereGeometry(.17,10,8),new T.MeshBasicMaterial({color:'#fff0b8'}),n),B=[];pts.forEach(([x,z],i)=>{set(ps,i,x,1.4,z,1);set(bl,i,x,2.86,z,1);const [a,b]=pts[(i+1)%n];for(let k=1;k<8;k++){const f=k/8;B.push([x+(a-x)*f,2.7-Math.sin(f*PI)*.55,z+(b-z)*f])}});
  const cols=['#ffd76a','#ff6a6a','#7fe08a','#7fc4ff'];cols.forEach((col,j)=>{const q=B.filter((_,i)=>i%4===j),mt=new T.MeshBasicMaterial({color:col}),I=im(new T.SphereGeometry(.085,7,6),mt,q.length),c0=new T.Color(col);q.forEach((v,i)=>set(I,i,v[0],v[1],v[2],1));anims.push(t=>mt.color.copy(c0).multiplyScalar(.55+.45*Math.max(0,Math.sin(t*2.4+j*1.57))))});
  const lg=new T.BufferGeometry(),lp=[];pts.forEach(([x,z],i)=>{const [a,b]=pts[(i+1)%n];for(let k=0;k<8;k++)[k/8,(k+1)/8].forEach(f=>lp.push(x+(a-x)*f,2.76-Math.sin(f*PI)*.55,z+(b-z)*f))});lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));S.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:'#3a4a44'})));
  /* 내가 지나간 스케이트 자국 */
  const N=260,tr=im(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8,depthWrite:false,...po(-9)}),N);for(let i=0;i<N;i++)set(tr,i,0,-5,0,.001);let ti=0,lx=null,lz=0;const age=[];
  Z.track=(x,z,on,t)=>{if(!on){lx=null;return}if(lx==null){lx=x;lz=z;return}const dx=x-lx,dz=z-lz,d=Math.hypot(dx,dz);if(d<.28)return;if(d<3){const ry=Math.atan2(dx,dz),ox=Math.cos(ry)*.17,oz=-Math.sin(ry)*.17;[-1,1].forEach(s=>{age[ti]=[t,(x+lx)/2+ox*s,(z+lz)/2+oz*s,d+.03,ry];ti=(ti+1)%N})}lx=x;lz=z};let au=0;
  anims.push(t=>{if(t-au<.06)return;au=t;let c2=false;for(let i=0;i<N;i++){const a=age[i];if(!a)continue;c2=true;const k=1-(t-a[0])/7;if(k<=0){set(tr,i,0,-5,0,.001);age[i]=null}else set(tr,i,a[1],.075,a[2],[.045*k,1,a[3]],a[4])}if(c2)tr.instanceMatrix.needsUpdate=true})}

 /* ---------- 건물만 한 크리스마스트리 ---------- */
 {const G=new T.Group();G.position.set(0,0,TZ);S.add(G);const mats=[],mt=q=>{mats.push(q);return q},hit='xmas',gr=['#1f6b3a','#24763f','#2a8246'].map(k=>mt(new T.MeshStandardMaterial({color:k,roughness:.9,flatShading:true,emissive:'#0f3a20',emissiveIntensity:.5}))),sw=mt(new T.MeshStandardMaterial({color:'#ffffff',roughness:.95,flatShading:true,emissive:'#9fb6c8',emissiveIntensity:.25}));
  nos(mesh(new T.CylinderGeometry(3.5,3.7,.3,40),M('#f8fcff',{roughness:.95}),0,.15,0,G,hit));nos(mesh(new T.TorusGeometry(3.6,.12,8,48).rotateX(PI/2),M('#d8334a',{roughness:.5}),0,.3,0,G));cyl(.62,.8,2.6,mt(M('#6a4426')),0,1.4,0,G,hit,14);
  const TI=7,tier=[];for(let i=0;i<TI;i++){const r=4.5*(1-i/7.7),h=4.3-i*.33,y=1.75+i*1.95;tier.push([r,h,y]);const jag=(R0,H0,sg,am)=>{const g=new T.ConeGeometry(R0,H0,sg,2),p=g.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)<-H0*.49){const a=Math.round(Math.atan2(p.getX(k),p.getZ(k))/(PI*2/sg)),q=a%2;p.setX(k,p.getX(k)*(q?1.07:.9));p.setZ(k,p.getZ(k)*(q?1.07:.9));p.setY(k,p.getY(k)-(q?am:0))}g.computeVertexNormals();return g};
   const m=mesh(jag(r,h,22,.32),gr[i%3],0,y+h/2,0,G,hit);m.rotation.y=i*.5;const w=nos(mesh(jag(r*.62,h*.52,14,.26),sw,0,y+h*.76,0,G,hit));w.rotation.y=i*.9}
  const im=(g,m,k)=>{const q=new T.InstancedMesh(g,m,k);q.castShadow=false;q.frustumCulled=false;G.add(q);return q},O=new T.Object3D(),set=(q,i,x,y,z,s)=>{O.position.set(x,y,z);O.rotation.set(0,0,0);O.scale.setScalar(s);O.updateMatrix();q.setMatrixAt(i,O.matrix)};
  /* 방울 */
  const OR=[[],[],[],[]];tier.forEach(([r,h,y],i)=>{const n=Math.round(r*3.6)+2;for(let k=0;k<n;k++){const a=k/n*6.283+i*.7;OR[(k+i)%4].push([Math.cos(a)*r*1.0,y-.12,Math.sin(a)*r*1.0,.27-i*.014]);if(k%2){const f=.42,b=a+.25;OR[(k+i+2)%4].push([Math.cos(b)*r*(1-f)*1.06,y+h*f,Math.sin(b)*r*(1-f)*1.06,.2])}}});
  ['#e8304a','#f2c230','#f4f8ff','#3f7fe0'].forEach((k,j)=>{const I=im(new T.SphereGeometry(1,14,10),mt(new T.MeshStandardMaterial({color:k,roughness:.18,metalness:.45,emissive:k,emissiveIntensity:.28})),OR[j].length);OR[j].forEach((v,i)=>set(I,i,v[0],v[1],v[2],v[3]))});
  /* 금빛 리본과 반짝이 전구: 아래에서 위로 감아 올라가요 */
  const env=y=>{for(let i=TI-1;i>=0;i--){const [r,h,q]=tier[i];if(y>=q)return Math.max(.12,r*(1-(y-q)/h))*1.03+.06}return tier[0][0]};
  const hel=(off,turn,n)=>{const a=[];for(let i=0;i<=n;i++){const f=i/n,y=2+f*13.2,an=off+f*turn*6.283,r=env(y)+.05;a.push(new T.Vector3(Math.cos(an)*r,y,Math.sin(an)*r))}return a};
  nos(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hel(0,5.5,200)),420,.1,6),mt(new T.MeshStandardMaterial({color:'#ffd24a',metalness:.55,roughness:.3,emissive:'#c98a1e',emissiveIntensity:.45})),0,0,0,G));
  const lt=hel(PI,8,420);['#fff2b0','#ff8f8f','#9fffb0','#9fd4ff'].forEach((k,j)=>{const q=lt.filter((_,i)=>i%4===j),m=mt(new T.MeshBasicMaterial({color:k})),I=im(new T.SphereGeometry(.105,7,6),m,q.length),c0=new T.Color(k);q.forEach((v,i)=>set(I,i,v.x,v.y,v.z,1));anims.push(t=>m.color.copy(c0).multiplyScalar(.45+.55*Math.max(0,Math.sin(t*2+j*1.57))))});
  /* 별 */
  const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.52:1.25;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const sg=new T.ExtrudeGeometry(s,{depth:.28,bevelEnabled:true,bevelSize:.06,bevelThickness:.08,bevelSegments:1});sg.translate(0,0,-.14);const star=new T.Group();star.position.set(0,17.1,0);G.add(star);const sm=mt(new T.MeshStandardMaterial({color:'#ffe27a',emissive:'#ffb92e',emissiveIntensity:.75,roughness:.3,metalness:.3}));nos(mesh(sg,sm,0,0,0,star));const s2=nos(mesh(sg,sm,0,0,0,star));s2.rotation.y=PI/2;const gl=glowSprite('#ffe28a',9,9,.6,S,0,17.1,TZ),g2=glowSprite('#ffd08a',15,17,.2,S,0,8,TZ);anims.push(t=>{star.rotation.y=t*.5;gl.material.opacity=.5+Math.sin(t*2.2)*.16;g2.material.opacity=.2+Math.sin(t*1.3)*.05});
  /* 선물 상자 */
  const PC=['#e8455a','#3f8fd8','#f2c230','#58b368','#f4efe4','#a06be0'];for(let i=0;i<13;i++){const a=i/13*6.283+.15,r=2.75+(i%3)*.22,k=.62+(i*37%10)/22,g=new T.Group();g.position.set(Math.cos(a)*r,.3,Math.sin(a)*r);g.rotation.y=i*.8;G.add(g);const h=k*(i%2?.8:1.05),rb=M(i%2?'#ffffff':'#ffd76a',{roughness:.4});box(k,h,k,M(PC[i%6],{roughness:.55}),0,h/2,0,g,hit);nos(box(k*1.02,h*1.01,k*.18,rb,0,h/2,0,g));nos(box(k*.18,h*1.01,k*1.02,rb,0,h/2,0,g));[-1,1].forEach(q=>{const b=nos(mesh(new T.TorusGeometry(k*.15,k*.045,6,12),rb,q*k*.14,h+k*.1,0,g));b.rotation.z=q*.6})}
  P.addObs(0,TZ,3.25,3.25);Z.bake(T,S,[G],mats);
  /* 트리 뒤로 돌아가면 양이 보이게 비쳐 보여요 */
  let f=1;anims.push((t,dt)=>{const m=getMe(),hx=cam.position.x-m.x,hz=cam.position.z-m.z,l2=hx*hx+hz*hz||1,u=cl((-m.x*hx+(TZ-m.z)*hz)/l2,0,1),d=Math.hypot(m.x+hx*u,m.z+hz*u-TZ),y=1+(cam.position.y-1)*u,want=u>.02&&d<4&&y<1.5+(4.6-d)*3.4?.16:1;f+=(want-f)*Math.min(1,(dt||.02)*6);const tr=f<.98;mats.forEach(q=>{if(q.transparent!==tr){q.transparent=tr;q.needsUpdate=true}q.opacity=tr?f:1});s2.visible=star.visible=!tr||f>.6})}

 /* ---------- 야외 카페: 예배당과 4호실 사이 ---------- */
 {const wood=M('#a8703f',{roughness:.75}),dk=M('#33261e',{roughness:.6}),cr=M('#fff6e6',{roughness:.8}),mtl=M('#c9d0d8',{metalness:.6,roughness:.3}),hit='cafe',stripe=(a,b)=>canvasTex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*32,0,32,h)}});
  const at0=S.children.length,keep=[];const g=new T.Group();g.position.set(27.3,0,-27.2);g.rotation.y=-PI/4;S.add(g);
  box(5.4,.16,3.6,M('#d8cbb6'),0,.08,0,g);box(5.2,3.3,.18,cr,0,1.75,-1.6,g,hit);[-2.55,2.55].forEach(x=>{box(.18,3.3,2,cr,x,1.75,-.65,g,hit);box(.16,3.3,.16,wood,x,1.75,1.05,g)});box(5.6,.22,3.7,wood,0,3.5,-.2,g,hit);nos(box(5.5,.12,3.6,M('#fbfdff',{roughness:1}),0,3.66,-.2,g));
  box(5,1.05,.7,wood,0,.62,.95,g,hit);box(5.2,.1,.9,cr,0,1.2,.95,g,hit);for(let i=0;i<9;i++)nos(box(.05,.9,.04,dk,-2.2+i*.55,.62,1.32,g));
  const aw=nos(mesh(new T.PlaneGeometry(5.6,1.5),M('#ffffff',{map:stripe('#fff8ea','#b5483a'),side:T.DoubleSide}),0,3.1,1.75,g,hit));aw.rotation.x=-.75;
  const sg=canvasTex(1024,220,(x,w,h)=>{x.fillStyle='#3a261c';x.fillRect(0,0,w,h);x.strokeStyle='#ffd98a';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff3d6';x.font=`700 104px ${FB}`;x.fillText('도심당 야외 카페',w/2,h/2+6)});nos(mesh(new T.PlaneGeometry(4.7,1.01),new T.MeshBasicMaterial({map:sg,side:T.DoubleSide}),0,4.2,.9,g,hit));[-1.9,1.9].forEach(x=>cyl(.04,.04,.7,dk,x,3.75,.88,g,null,6));
  const mn=canvasTex(512,360,(x,w,h)=>{x.fillStyle='#22302a';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffe6a8';x.font=`700 46px ${FB}`;x.fillText('오늘의 음료',w/2,48);x.fillStyle='#ffffff';x.font=`400 38px ${F}`;['따뜻한 코코아','생강차','우유 라떼','붕어빵'].forEach((s,i)=>x.fillText(s,w/2,120+i*58))});nos(mesh(new T.PlaneGeometry(1.9,1.34),new T.MeshBasicMaterial({map:mn}),-1.2,2.35,-1.49,g));
  [0,1].forEach(j=>{box(2,.07,.4,wood,1.3,1.95+j*.62,-1.36,g);for(let i=0;i<6;i++)nos(cyl(.08,.07,.18,M(['#e8f0f4','#e8845a','#7fb2a0'][(i+j)%3]),.5+i*.32,2.08+j*.62,-1.32,g,null,10))});
  box(1,.62,.55,mtl,-1.3,1.56,.9,g,hit);box(1.06,.1,.6,dk,-1.3,1.9,.9,g);[-.22,.22].forEach(x=>cyl(.05,.05,.16,dk,-1.3+x,1.42,1.2,g,null,8));cyl(.42,.42,.05,cr,1.1,1.28,.95,g,null,24);const dm=nos(mesh(new T.SphereGeometry(.4,18,10,0,PI*2,0,PI/2),new T.MeshStandardMaterial({color:'#e8f6ff',transparent:true,opacity:.35,roughness:.05}),1.1,1.3,.95,g));dm.renderOrder=3;cyl(.27,.27,.2,M('#f4b6c4'),1.1,1.41,.95,g,null,18);mesh(new T.SphereGeometry(.06,8,6),M('#e0304a'),1.1,1.55,.95,g);
  nos(mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:'#ffe9b0'}),-1,3.05,.6,g));nos(mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:'#ffe9b0'}),1,3.05,.6,g));glowSprite('#ffd08a',7,5,.42,g,0,2.4,1);P.addObs(27.3,-27.2,2.8,1.9,-PI/4);
  /* 탁자 · 의자 · 파라솔 */
  const seat=(x,z,a,b)=>{const q=new T.Group();q.position.set(x,0,z);q.rotation.y=a;S.add(q);const h={k:'bench',b};box(.62,.08,.6,wood,0,.46,0,q,h);box(.62,.56,.07,wood,0,.82,-.29,q,h);[-.26,.26].forEach(u=>[-.24,.24].forEach(v=>nos(cyl(.03,.03,.46,dk,u,.23,v,q,null,6))));nos(box(.54,.06,.5,M('#c8503f',{roughness:.95}),0,.53,.02,q,h));P.seats.push({x:x+Math.sin(a)*.08,z:z+Math.cos(a)*.08,y:.44,r:a,ax:x+Math.cos(a)*.85,az:z-Math.sin(a)*.85,b})};
  const shade=[],steam=[],TB=[[20,-15.4,'#c8503f','#fff6e6',3],[26.2,-15.2,'#2f7f78','#fff6e6',3],[19.6,-21.6,'#d89a2f','#fff6e6',3],[25.6,-20.6,'#c8503f','#fff6e6',2],[19.6,-28,'#2f7f78','#fff6e6',3]];TB.forEach(([x,z,a,b,n],i)=>{cyl(.78,.78,.07,cr,x,.78,z,null,null,28);cyl(.8,.8,.03,wood,x,.735,z,null,null,28);cyl(.06,.06,.74,dk,x,.37,z,null,null,10);cyl(.36,.4,.06,dk,x,.03,z,null,null,20);
   cyl(.045,.045,3,cr,x,1.5,z,null,null,8);const cv=stripe(a,b);const pm=[];const pr=mesh(new T.ConeGeometry(1.95,.8,8,1,true),M('#ffffff',{map:cv,side:T.DoubleSide,roughness:.9}),x,3.02,z);pr.rotation.y=.39;const sn=nos(mesh(new T.ConeGeometry(1.05,.45,8,1,true),M('#ffffff',{roughness:1}),x,3.24,z));sn.rotation.y=.39;mesh(new T.SphereGeometry(.08,8,6),wood,x,3.48,z);pm.push(pr.material,sn.material);keep.push(sn.material);shade.push({x,z,pm,f:1});
   for(let k=0;k<n;k++){const q=k/n*6.283+i*.8+.4,r=1.32;seat(x+Math.sin(q)*r,z+Math.cos(q)*r,q+PI,20+i*3+k);const cx=x+Math.sin(q)*.48,cz=z+Math.cos(q)*.48;if(k<2){cyl(.13,.13,.015,cr,cx,.825,cz,null,null,14);cyl(.075,.055,.13,M(['#ffffff','#e8845a','#7fb2a0'][(i+k)%3]),cx,.89,cz,null,null,12);nos(cyl(.065,.065,.01,M('#6a3f24'),cx,.952,cz,null,null,12));if(!k){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#ffffff',transparent:true,opacity:.3,depthWrite:false}));S.add(s);steam.push([s,cx,cz,i])}}}
   nos(cyl(.09,.07,.14,M('#e8e0d4'),x+.02,.88,z+.16,null,null,10));P.addObs(x,z,.72,.72)});
  anims.push(t=>steam.forEach(([s,x,z,i])=>{const f=(t*.45+i*.37)%1;s.position.set(x+Math.sin(t*1.4+i)*.04,1.02+f*.5,z);s.scale.set(.16+f*.2,.26+f*.3,1);s.material.opacity=.34*(1-f)}));
  /* 앉은 양이 보이게, 앞을 가리는 파라솔은 비쳐 보여요 */
  anims.push((t,dt)=>{const m=getMe();if(m.x<14||m.z>-8){return}const k=cl(2.1/Math.max(2.2,cam.position.y-1),0,1),px=m.x+(cam.position.x-m.x)*k,pz=m.z+(cam.position.z-m.z)*k;shade.forEach(q=>{const w=Math.hypot(q.x-px,q.z-pz)<2.5?.2:1;if(Math.abs(q.f-w)<.01)return;q.f+=(w-q.f)*Math.min(1,(dt||.02)*6);const tr=q.f<.97;q.pm.forEach(a=>{if(a.transparent!==tr){a.transparent=tr;a.depthWrite=!tr;a.needsUpdate=true}a.opacity=tr?q.f:1})})});
  /* 화분 울타리 */
  const pot=M('#6f4c33',{roughness:.85}),hd=M('#3f7a46',{roughness:1}),fl=['#ff8fa8','#ffd76a','#ffffff'];const row=(x,z,w,d)=>{box(w,.55,d,pot,x,.28,z);nos(box(w-.12,.06,d-.12,M('#3a2a1e'),x,.56,z));const n=Math.round(Math.max(w,d)/.62);for(let i=0;i<n;i++){const f=(i+.5)/n-.5,m=mesh(new T.IcosahedronGeometry(.36,1),hd,x+(w>d?f*w:0),.8,z+(w>d?0:f*d));m.scale.y=.9;if(i%2)nos(mesh(new T.SphereGeometry(.09,7,5),M(fl[i%3]),m.position.x+.12,1.1,m.position.z+.1))}};
  [[19.2,-31.1,4.2,.7],[24.2,-31.1,4.2,.7],[31.1,-23.2,.7,4.2],[31.1,-18,.7,4.2],[31.1,-12.8,.7,3.4]].forEach(a=>{row(...a);P.addObs(a[0],a[1],a[2]/2,a[3]/2)});
  /* 알전구 줄 */
  const PL=[[17.6,-12.6],[31,-11.6],[17.4,-24.6],[30.9,-21.2],[17.2,-30.6],[23.6,-30.6]];PL.forEach(([x,z])=>{cyl(.06,.08,4.1,dk,x,2.05,z,null,null,8)});const bp=[],lp=[];[[0,1],[0,3],[2,3],[1,2],[2,5],[4,2]].forEach(([a,b])=>{const A=PL[a],Bq=PL[b],n=Math.round(Math.hypot(A[0]-Bq[0],A[1]-Bq[1])/1.05),f=k=>[A[0]+(Bq[0]-A[0])*k,4-Math.sin(k*PI)*.75,A[1]+(Bq[1]-A[1])*k];for(let i=0;i<n;i++){lp.push(...f(i/n),...f((i+1)/n));if(i)bp.push(f(i/n))}});
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));S.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:'#2a211b'})));const I=new T.InstancedMesh(new T.SphereGeometry(.1,8,6),new T.MeshBasicMaterial({color:'#ffe9a8'}),bp.length),O=new T.Object3D();bp.forEach((v,i)=>{O.position.set(v[0],v[1]-.12,v[2]);O.updateMatrix();I.setMatrixAt(i,O.matrix);if(i%4===1)glowSprite('#ffd98a',1.5,1.5,.45,S,v[0],v[1]-.12,v[2])});I.frustumCulled=false;S.add(I);
  /* 난로 · 메뉴판 */
  [[22.8,-18],[22.6,-25]].forEach(([x,z])=>{cyl(.26,.32,.5,dk,x,.25,z,null,null,16);cyl(.05,.05,1.7,mtl,x,1.3,z,null,null,8);nos(cyl(.2,.2,.34,new T.MeshBasicMaterial({color:'#ff8a3a'}),x,2.25,z,null,null,14));mesh(new T.ConeGeometry(.6,.28,20),mtl,x,2.6,z);glowSprite('#ff9a4a',3.2,3.2,.5,S,x,2.2,z);P.addObs(x,z,.35,.35)});
  {const q=new T.Group();q.position.set(18.4,0,-11.9);q.rotation.y=-.55;S.add(q);const bd=canvasTex(320,420,(x,w,h)=>{x.fillStyle='#6a4426';x.fillRect(0,0,w,h);x.fillStyle='#22302a';x.fillRect(18,18,w-36,h-36);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffe6a8';x.font=`700 56px ${FB}`;x.fillText('야외 카페',w/2,86);x.fillStyle='#fff';x.font=`400 32px ${F}`;x.fillText('따뜻한 코코아',w/2,168);x.fillText('한 잔 하고 가세요',w/2,212);x.strokeStyle='#ffffff';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(118,276);x.lineTo(126,352);x.lineTo(186,352);x.lineTo(194,276);x.closePath();x.stroke();x.beginPath();x.arc(202,310,20,-1.3,1.6);x.stroke();[138,158,178].forEach(a=>{x.beginPath();x.moveTo(a,262);x.quadraticCurveTo(a+8,252,a,242);x.stroke()})});[-1,1].forEach(s=>{const m=nos(mesh(new T.PlaneGeometry(1.05,1.38),new T.MeshBasicMaterial({map:bd}),0,.72,s*.2,q,hit));m.rotation.set(s>0?-.22:.22,s>0?0:PI,0,'YXZ')});P.addObs(18.4,-11.9,.5,.3,-.55)}
  Z.bake(T,S,S.children.slice(at0),keep)}
 const an=P.anim;P.anim=(t,dt)=>{an(t,dt);anims.forEach(f=>f(t,dt))}};
Z.CAFE={x:25.1,z:-24.9,r:PI*.75};Z.MENU=['따뜻한 코코아','향긋한 생강차','부드러운 우유 라떼','갓 구운 붕어빵'];
})();
