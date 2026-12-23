/* 도심당 · 나눔관 — 1~3호실 한 건물(서쪽), 4~6호실 한 건물(동쪽)
   안은 출입구 하나로 들어가는 한 공간에 부스 3개가 나란히 있고, 부스마다 후원 모집을 따로 알려요
   부스 내용은 content.js의 rooms 에서 호실별로 바꿔요. 비워 두면 '후원 공고 모집 중'으로 보여요 */
(()=>{
const F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif',CC=window.CENTER_CONTENT||{};
const DEF={1:['식당','아이들의 따뜻한 한 끼','#c8623a','#fff1e2'],2:['','','#2f8f7a','#e6f6f0'],3:['','','#3f6fb5','#e8f0fb'],4:['공부방','아이들의 배움과 체험','#4f8f3f','#eef7e4'],5:['','','#a8518f','#fbeaf5'],6:['','','#b8862f','#fbf3df']};
const Z=window.DSD_ROOMS={BZ:{1:0,2:16.5,3:29.6,4:-2.3,5:13.1,6:28.5},IN:{r:16.5,s:13.1},BX:[-8.8,0,8.8],names:{r:'1~3호실',s:'4~6호실'}};
const str=v=>String(v==null?'':v).trim(),url=u=>/^(https:\/\/|photos\/)[^\s"'<>]+$/.test(str(u))?str(u):'';
Z.info=n=>{const c=(CC.rooms||{})[n]||{},d=DEF[n],o={n,name:str(c.name)||d[0],sub:str(c.sub)||d[1],color:/^#[0-9a-f]{6}$/i.test(c.color||'')?c.color:d[2],tint:d[3],title:str(c.title),desc:str(c.desc),period:str(c.period),img:url(c.img),fallback:url(c.fallback),link:/^https:\/\//.test(str(c.link))?str(c.link):'',btn:str(c.btn),account:str(c.account),contact:str(c.contact),photos:(Array.isArray(c.photos)?c.photos:[]).filter(p=>p&&url(p.src))};o.live=!!o.title;return o};
const fits=(x,t,max,f,w,fam)=>{do{x.font=`${w||700} ${f}px ${fam||F}`;f-=2}while(x.measureText(t).width>max&&f>16)};
const wrap=(x,t,max)=>{const L=[];String(t).split('\n').forEach(p=>{let l='';p.split(' ').forEach(w=>{const q=l?l+' '+w:w;if(x.measureText(q).width>max&&l){L.push(l);l=w}else l=q});L.push(l)});return L};
/* 글꼴이 늦게 오면 글자를 다시 그려요 */
const text=(c,w,h,draw)=>{const t=c.canvasTex(w,h,draw);if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(()=>{const x=t.image.getContext('2d');x.setTransform(1,0,0,1,0,0);x.shadowBlur=0;x.clearRect(0,0,w,h);draw(x,w,h);t.needsUpdate=true});return t};
const heart=(x,X,Y,s)=>{x.beginPath();x.moveTo(X,Y+s*.9);x.bezierCurveTo(X-s*1.5,Y-s*.1,X-s*.9,Y-s*1.1,X,Y-s*.35);x.bezierCurveTo(X+s*.9,Y-s*1.1,X+s*1.5,Y-s*.1,X,Y+s*.9);x.fill()};

/* ================= 바깥: 긴 건물 한 채 ================= */
Z.ext=(c,side)=>{
 const {T,S,P,box,cyl,mesh,M,glowSprite,roofBoard}=c,g=new T.Group();g.position.set(side*24,0,0);g.rotation.y=-side*Math.PI/2;S.add(g);
 const u=z=>side*z,W=side<0,nos=W?[1,2,3]:[4,5,6],segs=W?[[-6.4,6.5],[9.9,36.2]]:[[-10,36.2]],H=9.4,FZ=5.6,bays=W?[[-6.4,6.5],[9.9,23.05],[23.05,36.2]]:[[-10,5.4],[5.4,20.8],[20.8,36.2]];
 const stone=M('#efe7d8',{roughness:.75}),stone2=M('#ddd2bd',{roughness:.8}),dk=M('#26262b',{metalness:.55,roughness:.35}),gd=M('#c9a45c',{metalness:.55,roughness:.35}),lit=new T.MeshBasicMaterial({color:'#ffe9b8'}),glassU=new T.MeshStandardMaterial({color:'#7d9bb3',roughness:.12,metalness:.5});
 const bar=(z0,z1,y,h,d,m,zz,hit)=>box(z1-z0,h,d,m,u((z0+z1)/2),y,zz,g,hit);
 bays.forEach(([a,b],i)=>bar(a,b,H/2,H,FZ*2,stone,0,{k:'bld',n:nos[i]}));
 if(W)bar(6.5,9.9,7.35,4.1,FZ*2,stone,0,{k:'bld',n:1});
 const z0=segs[0][0],z1=segs[segs.length-1][1];
 bar(z0-.3,z1+.3,H+.2,.42,FZ*2+.8,stone2,.1);bar(z0-.32,z1+.32,H+.02,.08,.1,gd,FZ+.52);bar(z0,z1,5.35,.32,.5,stone2,FZ+.12);bar(z0,z1,5.15,.07,.12,lit,FZ+.3);segs.forEach(([a,b])=>bar(a,b,.22,.44,.24,dk,FZ+.06));
 bar(z0+.6,z1-.6,H+.95,1.1,.06,new T.MeshStandardMaterial({color:'#cfe0ec',transparent:true,opacity:.32}),FZ-.1);
 /* 위층: 길게 이어진 창과 세로 기둥 */
 bar(z0+.5,z1-.5,7.3,2.7,.06,glassU,FZ+.03);for(let z=z0+.5;z<=z1-.4;z+=1.32)box(.2,3.3,.34,stone,u(z),7.3,FZ+.14,g);[6.05,8.55].forEach(y=>bar(z0+.4,z1-.4,y,.1,.2,gd,FZ+.2));
 /* 건물 이름 */
 const mid=(z0+z1)/2+(W?2:3),nm=text(c,1280,176,(x,w,h)=>{x.fillStyle='#26262b';x.fillRect(0,0,w,h);x.strokeStyle='#c9a45c';x.lineWidth=7;x.strokeRect(9,9,w-18,h-18);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#ffe6ae';x.font=`700 100px ${FB}`;x.fillText(W?'1 ~ 3호실':'4 ~ 6호실',w*.33,h/2+4);x.fillStyle='#f3b7a2';heart(x,w*.575,h/2-2,20);x.fillStyle='#ffffff';x.font=`700 58px ${F}`;x.fillText('후원 나눔관',w*.79,h/2+3)});
 box(11.6,1.75,.2,dk,u(mid),7.3,FZ+.42,g,{k:'bld',n:nos[1]});const np=mesh(new T.PlaneGeometry(11.4,1.57),new T.MeshBasicMaterial({map:nm}),u(mid),7.3,FZ+.54,g,{k:'bld',n:nos[1]});np.castShadow=false;
 /* 앞면: 출입구는 가운데 한 곳뿐, 양옆은 안쪽 부스를 보여 주는 쇼윈도 */
 bays.forEach(([a,b],i)=>{const n=nos[i],q=Z.info(n),zc=Z.BZ[n],bw=Math.min(12.4,b-a-.8),hit={k:'bld',n},cm=M(q.color,{roughness:.7}),door=i===1,DW=5.4,ww=door?(bw-DW)/2-.3:bw/2-.3,wx=door?DW/2+.25+ww/2:bw/4;
  const sw=c.canvasTex(320,256,(x,w,h)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'#fff6e2');l.addColorStop(1,'#f1d8ae');x.fillStyle=l;x.fillRect(0,0,w,h);x.fillStyle=q.color;x.globalAlpha=.9;x.fillRect(0,0,w,26);x.globalAlpha=1;x.fillStyle='#b98a5a';x.fillRect(0,h-42,w,42);
   [60,160,260].forEach((X,k)=>{const l=x.createRadialGradient(X,34,2,X,34,80);l.addColorStop(0,'rgba(255,255,240,.9)');l.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=l;x.fillRect(X-80,20,160,120)});
   if(n===1){[70,160,250].forEach((X,k)=>{x.fillStyle='#ffffff';x.beginPath();x.ellipse(X,190,34,12,0,0,7);x.fill();x.fillStyle=['#d9822b','#6fae4a','#c0453b'][k];x.beginPath();x.arc(X,176,22,Math.PI,0);x.fill()})}
   else if(n===4){for(let k=0;k<14;k++){x.fillStyle=['#c0453b','#2f6f9e','#e8c547','#3f8f6a'][k%4];x.fillRect(38+k*17,140+(k%3)*8,13,74-(k%3)*8)}x.fillStyle='#4f9fe0';x.beginPath();x.arc(266,110,26,0,7);x.fill()}
   else [[80,58],[165,74],[250,52]].forEach(([X,s],k)=>{x.fillStyle=[q.color,'#ffffff',q.color][k];x.fillRect(X-s/2,214-s,s,s);x.fillStyle=k===1?q.color:'#ffe08a';x.fillRect(X-5,214-s,10,s);x.fillRect(X-s/2,214-s*.6,s,8);x.beginPath();x.arc(X-9,214-s-6,9,0,7);x.arc(X+9,214-s-6,9,0,7);x.fill()});
   x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(60,0);x.lineTo(130,0);x.lineTo(40,h);x.lineTo(-30,h);x.fill()}),wm=new T.MeshBasicMaterial({map:sw});
  [-1,1].forEach(s=>{const X=u(zc)+s*wx;const p=mesh(new T.PlaneGeometry(ww,3.6),wm,X,2.35,FZ+.05,g,hit);p.castShadow=false;box(ww+.24,.16,.2,gd,X,4.2,FZ+.08,g);box(ww+.24,.16,.24,gd,X,.52,FZ+.1,g);[-1,1].forEach(k=>box(.13,3.8,.2,gd,X+k*(ww/2+.06),2.35,FZ+.08,g))});
  if(door){const dg=new T.MeshStandardMaterial({color:'#dbe8ee',roughness:.08,metalness:.25,transparent:true,opacity:.6}),glow=c.canvasTex(256,192,(x,w,h)=>{const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'#fff3d6');l.addColorStop(1,'#e9cda0');x.fillStyle=l;x.fillRect(0,0,w,h);nos.forEach((m,k)=>{const p=Z.info(m),X=18+k*76;x.fillStyle=p.color;x.fillRect(X,50,68,20);x.fillStyle=p.tint;x.fillRect(X,70,68,58);x.fillStyle='#ffffff';x.fillRect(X+14,78,40,28);x.fillStyle='#a8744a';x.fillRect(X+8,112,52,16)});x.fillStyle='#cdb48c';x.beginPath();x.moveTo(0,h);x.lineTo(18,132);x.lineTo(w-18,132);x.lineTo(w,h);x.fill()});
   const gp=mesh(new T.PlaneGeometry(DW,4.1),new T.MeshBasicMaterial({map:glow}),u(zc),2.1,FZ+.04,g,hit);gp.castShadow=false;box(DW,4.1,.06,dg,u(zc),2.1,FZ+.12,g,hit);[-DW/2,-DW/4,0,DW/4,DW/2].forEach((k,e)=>box(e===0||e===4?.24:.09,4.3,.26,gd,u(zc)+k,2.15,FZ+.16,g));[-.24,.24].forEach(k=>box(.07,1.3,.14,dk,u(zc)+k,1.9,FZ+.34,g));
   box(DW+1.6,.34,2.9,dk,u(zc),4.5,FZ+1.45,g,hit);box(DW+1.64,.08,2.94,gd,u(zc),4.34,FZ+1.45,g);[-1,1].forEach(k=>cyl(.1,.12,4.3,gd,u(zc)+k*(DW/2+.55),2.15,FZ+2.6,g,null,12));
   const it=text(c,1024,150,(x,w,h)=>{x.fillStyle='#26262b';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffe6ae';x.font=`700 92px ${F}`;x.fillText('출입구',w/2,h/2+5);x.font=`400 48px ${F}`;x.fillStyle='#ffffff';x.fillText(nos[0]+'호실',w*.2,h/2+5);x.fillText(nos[2]+'호실',w*.8,h/2+5)}),ip=mesh(new T.PlaneGeometry(DW+1.4,1),new T.MeshBasicMaterial({map:it}),u(zc),4.52,FZ+2.93,g,hit);ip.castShadow=false;box(DW+1.6,1.12,.1,gd,u(zc),4.52,FZ+2.86,g,hit);
   box(DW-.6,.06,3.4,M('#9c2f35',{roughness:.85}),u(zc),.05,FZ+1.8,g);glowSprite('#ffdf9e',9,6,.28,g,u(zc),2.6,FZ+1.6)}
  /* 차양 */
  if(!door){const aw=c.canvasTex(256,32,(x,w,h)=>{for(let k=0;k<16;k++){x.fillStyle=k%2?'#fffaf0':q.color;x.fillRect(k*16,0,16,h)}}),am=M('#ffffff',{map:aw,side:T.DoubleSide,roughness:.8});const av=mesh(new T.PlaneGeometry(bw,1.35),am,u(zc),4.55,FZ+.62,g,hit);av.rotation.x=-1.02;const af=mesh(new T.PlaneGeometry(bw,.3),am,u(zc),4.05,FZ+1.2,g);af.castShadow=false}
  /* 간판 */
  const st=text(c,1024,128,(x,w,h)=>{x.fillStyle=q.color;x.fillRect(0,0,w,h);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#ffffff';const t=n+'호실'+(q.name?'  '+q.name:'');x.font=`700 78px ${F}`;const a1=x.measureText(t).width,s1=q.live?q.title:q.sub||'후원 공고 모집 중';x.font=`400 44px ${F}`;const m=Math.min(520,x.measureText(s1).width),X=(w-a1-m-46)/2;x.textAlign='left';x.font=`700 78px ${F}`;x.fillText(t,X,h/2+4);x.fillStyle='#ffeec2';fits(x,s1,520,44,400);x.fillText(s1,X+a1+46,h/2+5)});
  box(9.3,1.26,.24,dk,u(zc),5.98,FZ+.62,g,hit);const sp=mesh(new T.PlaneGeometry(9.1,1.12),new T.MeshBasicMaterial({map:st}),u(zc),5.98,FZ+.75,g,hit);sp.castShadow=false;
  [-1,1].forEach(s=>{const X=u(zc)+s*(bw/2+.1);box(.5,5.2,.5,stone2,X,2.6,FZ+.18,g);box(.64,.2,.64,gd,X,5.05,FZ+.18,g);const bl=mesh(new T.SphereGeometry(.17,10,8),lit,X,3.6,FZ+.62,g);bl.castShadow=false;box(.9,.62,.9,M('#8a7a66'),u(zc)+s*(door?DW/2+1.6:2.6),.33,FZ+(door?1.1:1.5),g);const sh=mesh(new T.IcosahedronGeometry(.52,1),M('#4d8a4a',{flatShading:true}),u(zc)+s*(door?DW/2+1.6:2.6),1.02,FZ+(door?1.1:1.5),g);sh.scale.y=1.2})});
 if(W){/* 내 텃밭으로 가는 통로 */
  bar(6.5,9.9,5.1,.36,FZ*2+.3,stone2,0);[6.5,9.9].forEach(z=>box(.12,5,FZ*2,stone2,u(z),2.5,0,g));bar(6.62,9.78,4.86,.06,FZ*2-.6,new T.MeshBasicMaterial({color:'#fff0c8'}),0);
  const gt=text(c,512,112,(x,w,h)=>{x.fillStyle='#2c6b3a';x.fillRect(0,0,w,h);x.strokeStyle='#c9f7a8';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffffff';x.font=`700 58px ${F}`;x.fillText('내 텃밭 가는 길',w/2,h/2+3)});const gp=mesh(new T.PlaneGeometry(3.3,.72),new T.MeshBasicMaterial({map:gt}),u(8.2),5.62,FZ+.42,g,'garden');gp.castShadow=false}
 roofBoard(g,W?'cafeBoard':'schoolBoard',W?7.85:6.4,W?5.85:6.4,11.5,9.7,1.6);
 const pl=new T.PointLight('#ffdca8',.4,15,1.6);pl.position.set(0,3.2,FZ+3);g.add(pl);
 segs.forEach(([a,b])=>P.addObsQ.push([side*24,(a+b)/2,FZ,(b-a)/2]));
 return segs.map(([a,b])=>[side*24-FZ-.6,side*24+FZ+.6,H+.6,a-.3,b+.3])};

/* ================= 안: 한 공간에 부스 3개 ================= */
Z.room=(R,c,side)=>{
 const {T,box,cyl,mesh,M,glowSprite}=c,S=R.scene,nos=side<0?[1,2,3]:[4,5,6],W=13.5,D=8.5,H=6.2,FR=-2.6,BW=8.3;R.wide=true;R.nos=nos;R.obst=null;
 S.background=new T.Color('#17120e');S.add(new T.HemisphereLight('#fff6e6','#7a6a56',.68),new T.AmbientLight('#fff2de',.1));
 const sun=new T.DirectionalLight('#fff3dc',.33);sun.position.set(2.5,H,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-14,right:14,top:11,bottom:-11,near:.5,far:22});sun.shadow.bias=-.0008;S.add(sun);
 const gd=M('#d0a95c',{metalness:.5,roughness:.32}),wl=M('#f3ebdd',{roughness:.9}),dk=M('#2b2622',{roughness:.5}),wd=M('#a8744a',{roughness:.55}),wt=M('#fffaf2',{roughness:.6}),lit=new T.MeshBasicMaterial({color:'#fff2cf'});
 /* 대리석 바닥 */
 const fl=c.canvasTex(512,512,(x,w,h)=>{x.fillStyle='#ece4d6';x.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#e2d7c4':'#f3ecdf';x.fillRect(i*256+3,j*256+3,250,250)}x.globalAlpha=.25;for(let k=0;k<26;k++){x.strokeStyle=k%2?'#fff':'#a99878';x.lineWidth=1+Math.random()*1.5;x.beginPath();let a=Math.random()*w,b=Math.random()*h;x.moveTo(a,b);for(let s=0;s<4;s++){a+=(Math.random()-.5)*160;b+=(Math.random()-.4)*110;x.lineTo(a,b)}x.stroke()}x.globalAlpha=1;x.fillStyle='#c9a45c';[[0,0],[256,256],[512,512],[0,512],[512,0],[256,0],[0,256],[512,256],[256,512]].forEach(([a,b])=>{x.save();x.translate(a,b);x.rotate(Math.PI/4);x.fillRect(-17,-17,34,34);x.restore()})});
 fl.wrapS=fl.wrapT=T.RepeatWrapping;fl.repeat.set(6,3.8);fl.anisotropy=4;mesh(new T.PlaneGeometry(W*2,D*2).rotateX(-Math.PI/2),M('#e6dccc',{map:fl,roughness:.45}),0,0,0,null,'floor');
 box(W*2+.4,H,.3,wl,0,H/2,-D-.15);box(W*2+.4,H,.3,wl,0,H/2,D+.15);[-1,1].forEach(s=>{box(.3,H,D*2,wl,s*(W+.15),H/2,0);box(.06,1,D*2,dk,s*(W-.03),.5,0);box(.08,.06,D*2,gd,s*(W-.04),1.02,0)});
 const ce=new T.Mesh(new T.PlaneGeometry(W*2,D*2),M('#fbf5ea'));ce.rotation.x=Math.PI/2;ce.position.y=H;S.add(ce);
 /* 천장 조명 띠 */
 [-8.8,0,8.8].forEach(x=>{box(5.4,.1,.16,lit,x,H-.06,3.4).castShadow=false;box(5.4,.1,.16,lit,x,H-.06,-.2).castShadow=false;box(.16,.1,3.7,lit,x-2.7,H-.06,1.6).castShadow=false;box(.16,.1,3.7,lit,x+2.7,H-.06,1.6).castShadow=false});
 /* 매장 */
 const post=(q,pm)=>{const W1=900,H1=660,cv=document.createElement('canvas');cv.width=W1;cv.height=H1;const x=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.anisotropy=4;pm.map=t;
  const draw=im=>{x.fillStyle=q.tint;x.fillRect(0,0,W1,H1);x.textAlign='center';x.textBaseline='middle';
   if(im){const bh=q.title?150:0,k=Math.min(W1/im.naturalWidth,(H1-bh)/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,m=Math.max(W1/im.naturalWidth,(H1-bh)/im.naturalHeight);x.save();x.beginPath();x.rect(0,0,W1,H1-bh);x.clip();x.filter='blur(22px) brightness(.9)';x.drawImage(im,(W1-im.naturalWidth*m)/2,(H1-bh-im.naturalHeight*m)/2,im.naturalWidth*m,im.naturalHeight*m);x.filter='none';x.drawImage(im,(W1-w)/2,(H1-bh-h)/2,w,h);x.restore();if(bh){x.fillStyle=q.color;x.fillRect(0,H1-bh,W1,bh);x.fillStyle='#ffffff';fits(x,q.title,W1-60,62);x.fillText(q.title,W1/2,H1-bh+56);if(q.period){fits(x,q.period,W1-80,34,400);x.fillStyle='#ffeec2';x.fillText(q.period,W1/2,H1-bh+114)}}}
   else{x.fillStyle=q.color;x.fillRect(0,0,W1,22);x.fillRect(0,H1-22,W1,22);x.globalAlpha=.12;heart(x,W1/2,H1/2,230);x.globalAlpha=1;
    if(q.live){x.fillStyle=q.color;x.font=`700 40px ${F}`;x.fillText(`${q.n}호실${q.name?' · '+q.name:''}`,W1/2,96);x.fillStyle='#2b2622';x.font=`700 78px ${FB}`;const L=wrap(x,q.title,W1-110).slice(0,2);L.forEach((l,i)=>x.fillText(l,W1/2,205+i*94));let y=205+L.length*94;x.font=`400 40px ${F}`;x.fillStyle='#4a4038';wrap(x,q.desc,W1-130).slice(0,3).forEach((l,i)=>x.fillText(l,W1/2,y+10+i*56));if(q.period){x.fillStyle=q.color;x.font=`700 38px ${F}`;x.fillText(q.period,W1/2,H1-74)}}
    else{x.fillStyle=q.color;x.font=`700 46px ${F}`;x.fillText(q.name?`${q.name} · ${q.sub}`:`${q.n}호실`,W1/2,120);x.fillStyle='#2b2622';x.font=`700 88px ${FB}`;x.fillText('후원 공고 모집 중',W1/2,250);x.fillStyle='#4a4038';x.font=`400 42px ${F}`;x.fillText('도움이 필요한 이웃의 이야기를',W1/2,362);x.fillText('이 부스에서 함께 알려 드려요',W1/2,420);x.fillStyle=q.color;x.beginPath();x.moveTo(W1/2-210,500);x.arcTo(W1/2+250,500,W1/2+250,590,44);x.arcTo(W1/2+250,590,W1/2-250,590,44);x.arcTo(W1/2-250,590,W1/2-250,500,44);x.arcTo(W1/2-250,500,W1/2+250,500,44);x.fill();x.fillStyle='#ffffff';x.font=`700 42px ${F}`;x.fillText('눌러서 신청하기  ›',W1/2,547)}}
   t.needsUpdate=true};
  draw(null);const ld=(s,f)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{draw(im)}catch(e){}};im.onerror=()=>{if(f)ld(f,'')};im.src=s};if(q.img)ld(q.img,q.fallback)};
 R.stand={};
 nos.forEach((n,i)=>{const q=Z.info(n),X=Z.BX[i],hit={k:'shop',n},cm=M(q.color,{roughness:.65}),tm=M(q.tint,{roughness:.85}),g=new T.Group();g.position.set(X,0,0);S.add(g);
  box(BW,.03,D+FR,M(i===1?'#c79a6b':'#b98b5e',{roughness:.5}),0,.016,(-D+FR)/2,g,hit);box(BW,.035,.1,gd,0,.02,FR,g);
  box(BW,H,.12,tm,0,H/2,-D+.07,g,hit);box(BW,.9,.16,cm,0,.45,-D+.12,g);box(BW,.06,.2,gd,0,.92,-D+.13,g);
  /* 간판 */
  box(BW+.1,H-4.05,.5,dk,0,(H+4.05)/2,FR,g,hit);box(BW+.1,.08,.56,gd,0,4.05,FR,g);
  const st=text(c,1024,190,(x,w,h)=>{x.fillStyle=q.color;x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,238,194,.75)';x.lineWidth=5;x.strokeRect(10,10,w-20,h-20);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffffff';x.font=`700 88px ${FB}`;x.fillText(`${n}호실${q.name?' '+q.name:''}`,w/2,76);x.fillStyle='#ffeec2';const s=q.live?q.title:q.sub||'후원 공고 모집 중';fits(x,s,w-90,44,400);x.fillText(s,w/2,150)});
  const sp=mesh(new T.PlaneGeometry(6.9,1.28),new T.MeshBasicMaterial({map:st}),0,4.95,FR+.27,g,hit);sp.castShadow=false;glowSprite(q.color,9,3,.2,g,0,4.9,FR+.5);
  /* 부스 사이 낮은 칸막이와 기둥 */
  [-1,1].forEach(s=>{const x=s*(BW/2+.12);if(s<0||i===2){box(.2,1.7,D+FR,wt,x,.85,(-D+FR)/2,g);box(.28,.08,D+FR,wd,x,1.74,(-D+FR)/2,g);cyl(.2,.23,4.1,wt,x,2.05,FR+.02,g,null,16);cyl(.29,.29,.14,gd,x,3.98,FR+.02,g,null,16);cyl(.31,.31,.22,gd,x,.11,FR+.02,g,null,16)}
   box(.36,.05,3.4,wd,s*(BW/2-.22),1.2,-5.9,g)});
  /* 가운데 큰 안내판 */
  box(4.7,3.5,.12,gd,0,2.42,-D+.22,g,hit);const pm=new T.MeshBasicMaterial();const p=mesh(new T.PlaneGeometry(4.5,3.3),pm,0,2.42,-D+.3,g,hit);p.castShadow=false;post(q,pm);[-1.5,0,1.5].forEach(x=>{cyl(.05,.08,.2,dk,x,4.55,-D+1.2,g,null,8);glowSprite('#ffe9bf',1.7,1.7,.4,g,x,4.3,-D+.9)});
  /* 진열대 */
  box(4.2,.86,.9,wt,0,.43,-6.3,g,hit);box(4.3,.08,1,wd,0,.9,-6.3,g,hit);box(4.2,.16,.92,cm,0,.1,-6.3,g);
  const by=.94;
  if(n===1){[-1.5,-.5,.5,1.5].forEach((x,k)=>{cyl(.25,.25,.03,wt,x,by+.02,-6.3,g);cyl(.19,.12,.13,M(['#fdf6e8','#d9e8f2'][k%2]),x,by+.1,-6.3,g);const f=mesh(new T.SphereGeometry(.17,12,8),M(['#fffdf5','#e08a3a','#6fae4a','#d9523f'][k]),x,by+.16,-6.3,g);f.scale.y=.6})}
  else if(n===4){for(let k=0;k<9;k++)box(.1,.42+(k%3)*.06,.32,M(['#c0453b','#2f6f9e','#e8c547','#3f8f6a','#8a5aa0'][k%5]),-1.7+k*.13,by+.22+(k%3)*.03,-6.35,g);mesh(new T.SphereGeometry(.26,18,12),M('#4f9fe0',{roughness:.4}),.5,by+.44,-6.3,g);cyl(.03,.03,.2,gd,.5,by+.12,-6.3,g);cyl(.18,.18,.04,gd,.5,by+.02,-6.3,g);cyl(.13,.11,.24,M('#e8654f'),1.4,by+.12,-6.3,g);['#ffd23f','#4fb0f0','#6fcf7f'].forEach((k,j)=>cyl(.018,.018,.36,M(k),1.34+j*.06,by+.3,-6.3,g,null,6))}
  else[[-1.4,.44],[-.55,.58],[.5,.4],[1.35,.54]].forEach(([x,s],k)=>{const m=k%2?wt:cm,rb=k%2?cm:M('#ffd98a');box(s,s,s,m,x,by+s/2,-6.3,g);box(s+.01,s+.01,.09,rb,x,by+s/2,-6.3,g);box(.09,s+.01,s+.01,rb,x,by+s/2,-6.3,g);[-1,1].forEach(a=>{const b=mesh(new T.SphereGeometry(.09,8,6),rb,x+a*.08,by+s+.05,-6.3,g);b.scale.set(1.2,.6,.7)})});
  /* 옆 선반 소품 */
  [-1,1].forEach(s=>[1.23].forEach((y,r)=>[-7,-6.2,-5.4,-4.7].forEach((z,k)=>{const x=s*(BW/2-.27),v=(k+r+(s>0?1:0))%3;if(v===0)box(.24,.3,.24,k%2?cm:wt,x,y+.15,z,g);else if(v===1){cyl(.09,.12,.2,wt,x,y+.1,z,g,null,10);const b=mesh(new T.SphereGeometry(.15,8,6),M('#5f9f55'),x,y+.3,z,g);b.scale.y=.9}else{const b=mesh(new T.SphereGeometry(.14,10,8),M(['#f2b8b0','#f2d28a','#b8d8c0'][(k+n)%3]),x,y+.14,z,g);b.castShadow=false}})));
  /* 참여 안내대 */
  {const k=new T.Group();k.position.set(2.75,0,-3.85);k.rotation.y=-.35;g.add(k);cyl(.07,.09,1.1,gd,0,.55,0,k,hit,10);cyl(.36,.4,.06,gd,0,.03,0,k);const b=box(1.25,.86,.08,dk,0,1.42,0,k,hit);b.rotation.x=-.35;const bt=text(c,384,264,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle=q.color;heart(x,w/2,84,40);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#2b2622';x.font=`700 46px ${F}`;x.fillText(q.live?'함께하기':'신청하기',w/2,176);x.font=`400 30px ${F}`;x.fillStyle='#6a5c4c';x.fillText('눌러 주세요',w/2,224)});const bp=mesh(new T.PlaneGeometry(1.15,.77),new T.MeshBasicMaterial({map:bt}),0,1.435,.048,k,hit);bp.rotation.x=-.35;bp.castShadow=false}
  const l=new T.PointLight('#ffe6bd',.55,9,1.5);l.position.set(X,3.7,-4.6);S.add(l)});
 /* 가운데 통로: 벤치와 화분 */
 R.seats=[];[-4.4,4.4].forEach((X,b)=>{box(3,.12,.62,wd,X,.46,1.7,null,{k:'bench',b});[-1.2,1.2].forEach(o=>box(.12,.42,.56,dk,X+o,.21,1.7,null,{k:'bench',b}));[-1.95,1.95].forEach(o=>{cyl(.36,.28,.66,wt,X+o,.33,1.7);[0,1,2].forEach(k=>{const s=mesh(new T.IcosahedronGeometry(.36-.05*k,1),M(k%2?'#5f9f55':'#4a8a4a',{flatShading:true}),X+o+(k-1)*.12,.86+k*.26,1.7);s.scale.y=1.1})});[-.95,0,.95].forEach(o=>R.seats.push({x:X+o,z:1.66,y:.5,r:Math.PI,ax:X+o,az:.75,b}))});
 /* 나가는 문 */
 box(3.4,3.7,.14,M('#5a3a22',{roughness:.45}),0,1.85,D-.06,null,'door');box(.06,3.7,.18,gd,0,1.85,D-.1);[-.3,.3].forEach(x=>mesh(new T.SphereGeometry(.08,10,8),gd,x,1.6,D-.2));[-1.75,1.75].forEach(x=>box(.14,3.8,.2,gd,x,1.9,D-.08));box(3.7,.14,.2,gd,0,3.8,D-.08);
 const et=text(c,256,64,(x,w,h)=>{x.fillStyle='#2a1a10';x.fillRect(0,0,w,h);x.fillStyle='#f2d28a';x.font=`700 34px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText('광장으로',w/2,h/2)});const es=mesh(new T.PlaneGeometry(1.8,.45),new T.MeshBasicMaterial({map:et}),0,4.2,D-.07);es.rotation.y=Math.PI;es.castShadow=false;
 R.cam={target:new T.Vector3(0,1.5,1.5),az:0,el:.2,rad:10.5,radBase:10.5,follow:true,box:{x:W-.6,y:H-.5,zmin:-D+.5,zmax:D-.4}};
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),bay=x=>Z.BX.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
 /* 진열대와 벽은 비켜서 */
 R.walk=(x,z)=>{x=cl(x,-W+.9,W-.9);z=cl(z,-5.2,D-.8);if(z<-1.9){const b=bay(x);x=cl(x,b-3.1,b+3.1)}else if(z>1.05&&z<2.35&&Math.abs(Math.abs(x)-4.4)<2.5)z=z<1.7?.9:2.5;return[x,z]};
 const hitB=(a,b)=>{for(let t=0;t<=1;t+=.04){const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(z>1.05&&z<2.35&&Math.abs(Math.abs(x)-4.4)<2.45)return true}return false};
 R.route=(ax,az,bx,bz)=>{const p=[{x:ax,z:az}],A=az<-1.9,B=bz<-1.9;if((A||B)&&!(A&&B&&bay(ax)===bay(bx))){if(A)p.push({x:ax,z:-1.4});if(B)p.push({x:bx,z:-1.4})}p.push({x:bx,z:bz});const o=[];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(hitB(a,b)){const g=[-8.8,0,8.8].reduce((m,v)=>Math.abs(v-a.x)+Math.abs(v-b.x)<Math.abs(m-a.x)+Math.abs(m-b.x)?v:m);o.push({x:g,z:a.z<1.7?Math.min(a.z,.8):Math.max(a.z,2.6)},{x:g,z:b.z<1.7?Math.min(b.z,.8):Math.max(b.z,2.6)})}if(i<p.length-1)o.push(b)}return o};
 R.spawn={x:0,z:D-.8,r:Math.PI}};
})();
