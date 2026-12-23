/* 도심당 · 나눔관 — 1~3호실 한 건물(서쪽), 4~6호실 한 건물(동쪽)
   안은 출입구 하나로 들어가는 한 공간에 부스 3개가 나란히 있고, 부스마다 후원 모집을 따로 알려요
   부스 내용은 content.js의 rooms 에서 호실별로 바꿔요. 비워 두면 '후원 공고 모집 중'으로 보여요 */
(()=>{
const F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif',CC=window.CENTER_CONTENT||{};
const DEF={1:['식당','아이들의 따뜻한 한 끼','#c8623a','#fff1e2'],2:['','','#2f8f7a','#e6f6f0'],3:['','','#3f6fb5','#e8f0fb'],4:['공부방','아이들의 배움과 체험','#4f8f3f','#eef7e4'],5:['','','#a8518f','#fbeaf5'],6:['','','#b8862f','#fbf3df']};
const Z=window.DSD_ROOMS={BZ:{1:.7,2:14.9,3:29.1,4:-2.3,5:13.1,6:28.5},IN:{r:14.9,s:13.1},BX:[-8.8,0,8.8],names:{r:'1~3호실',s:'4~6호실'}};
const str=v=>String(v==null?'':v).trim(),url=u=>/^(https:\/\/|photos\/)[^\s"'<>]+$/.test(str(u))?str(u):'';
Z.info=n=>{const c=(CC.rooms||{})[n]||{},d=DEF[n],o={n,name:str(c.name)||d[0],sub:str(c.sub)||d[1],color:/^#[0-9a-f]{6}$/i.test(c.color||'')?c.color:d[2],tint:d[3],title:str(c.title),org:str(c.org),desc:str(c.desc),period:str(c.period),img:url(c.img),fallback:url(c.fallback),link:/^https:\/\//.test(str(c.link))?str(c.link):'',btn:str(c.btn),account:str(c.account),contact:str(c.contact),photos:(Array.isArray(c.photos)?c.photos:[]).filter(p=>p&&url(p.src))};o.live=!!o.title;return o};
const fits=(x,t,max,f,w,fam)=>{do{x.font=`${w||700} ${f}px ${fam||F}`;f-=2}while(x.measureText(t).width>max&&f>16)};
const wrap=(x,t,max)=>{const L=[];String(t).split('\n').forEach(p=>{let l='';p.split(' ').forEach(w=>{const q=l?l+' '+w:w;if(x.measureText(q).width>max&&l){L.push(l);l=w}else l=q});L.push(l)});return L};
/* 글꼴이 늦게 오면 글자를 다시 그려요 */
const text=(c,w,h,draw)=>{const t=c.canvasTex(w,h,draw);if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(()=>{const x=t.image.getContext('2d');x.setTransform(1,0,0,1,0,0);x.shadowBlur=0;x.clearRect(0,0,w,h);draw(x,w,h);t.needsUpdate=true});return t};
const heart=(x,X,Y,s)=>{x.beginPath();x.moveTo(X,Y+s*.9);x.bezierCurveTo(X-s*1.5,Y-s*.1,X-s*.9,Y-s*1.1,X,Y-s*.35);x.bezierCurveTo(X+s*.9,Y-s*1.1,X+s*1.5,Y-s*.1,X,Y+s*.9);x.fill()};

/* 간판 글: 후원 프로젝트 이름, 그 아래 (상호명) */
const signs=(x,w,h,q,f1,f2,fam)=>{const tag=w*.16;x.fillStyle=q.color;x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,0,tag,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffeec2';fits(x,q.n+'호실',tag-24,f2*1.15);x.fillText(q.n+'호실',tag/2,h/2+3);
 const cx=(w+tag)/2,mw=w-tag-50;x.fillStyle='#ffffff';const t=q.live?q.title:'후원 프로젝트 모집 중';fits(x,t,mw,f1,700,fam);x.fillText(t,cx,h*.38);x.fillStyle='#ffeec2';const s=q.live?(q.org?'('+q.org+')':q.period||q.sub):'(함께할 기관을 기다려요)';fits(x,s,mw,f2,400);x.fillText(s,cx,h*.77)};

/* ================= 바깥: 긴 건물 한 채 ================= */
Z.ext=(c,side)=>{
 const {T,S,P,box,cyl,mesh,M,glowSprite,roofBoard}=c,g=new T.Group();g.position.set(side*24,0,0);g.rotation.y=-side*Math.PI/2;S.add(g);
 const u=z=>side*z,W=side<0,nos=W?[1,2,3]:[4,5,6],segs=[[W?-6.4:-10,36.2]],H=9.4,FZ=5.6,bays=W?[[-6.4,7.8],[7.8,22],[22,36.2]]:[[-10,5.4],[5.4,20.8],[20.8,36.2]];
 const stone=M('#efe7d8',{roughness:.75}),stone2=M('#ddd2bd',{roughness:.8}),dk=M('#26262b',{metalness:.55,roughness:.35}),gd=M('#c9a45c',{metalness:.55,roughness:.35}),lit=new T.MeshBasicMaterial({color:'#ffe9b8'}),glassU=new T.MeshStandardMaterial({color:'#7d9bb3',roughness:.12,metalness:.5});
 const bar=(z0,z1,y,h,d,m,zz,hit)=>box(z1-z0,h,d,m,u((z0+z1)/2),y,zz,g,hit);
 bays.forEach(([a,b],i)=>bar(a,b,H/2,H,FZ*2,stone,0,{k:'bld',n:nos[i]}));
 const z0=segs[0][0],z1=segs[segs.length-1][1];
 bar(z0-.3,z1+.3,H+.2,.42,FZ*2+.8,stone2,.1);bar(z0-.32,z1+.32,H+.02,.08,.1,gd,FZ+.52);bar(z0,z1,5.35,.32,.5,stone2,FZ+.12);bar(z0,z1,5.15,.07,.12,lit,FZ+.3);segs.forEach(([a,b])=>bar(a,b,.22,.44,.24,dk,FZ+.06));
 bar(z0+.6,z1-.6,H+.95,1.1,.06,new T.MeshStandardMaterial({color:'#cfe0ec',transparent:true,opacity:.32}),FZ-.1);
 /* 위층: 길게 이어진 창과 세로 기둥 */
 bar(z0+.5,z1-.5,7.3,2.7,.06,glassU,FZ+.03);for(let z=z0+.5;z<=z1-.4;z+=1.32)box(.2,3.3,.34,stone,u(z),7.3,FZ+.14,g);[6.05,8.55].forEach(y=>bar(z0+.4,z1-.4,y,.1,.2,gd,FZ+.2));
 /* 메인 간판: 후원센터 */
 const nm=text(c,1024,220,(x,w,h)=>{x.fillStyle='#26262b';x.fillRect(0,0,w,h);x.strokeStyle='#c9a45c';x.lineWidth=8;x.strokeRect(11,11,w-22,h-22);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#ffe6ae';x.font=`700 132px ${FB}`;x.fillText('후원센터',w/2,h/2+6);x.fillStyle='#f3b7a2';heart(x,w*.13,h/2-2,30);heart(x,w*.87,h/2-2,30)}),mz=Z.BZ[nos[1]];
 box(10.4,2.3,.3,dk,u(mz),9.95,FZ+.55,g,{k:'bld',n:nos[1]});const np=mesh(new T.PlaneGeometry(10.1,2.17),new T.MeshBasicMaterial({map:nm}),u(mz),9.95,FZ+.71,g,{k:'bld',n:nos[1]});np.castShadow=false;glowSprite('#ffdf9e',15,5,.2,g,u(mz),9.95,FZ+1);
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
  const st=text(c,1280,236,(x,w,h)=>signs(x,w,h,q,94,58));
  box(11,2.06,.24,dk,u(zc),6.5,FZ+.62,g,hit);const sp=mesh(new T.PlaneGeometry(10.8,1.9),new T.MeshBasicMaterial({map:st}),u(zc),6.5,FZ+.75,g,hit);sp.castShadow=false;
  [-1,1].forEach(s=>{const X=u(zc)+s*(bw/2+.1);box(.5,5.2,.5,stone2,X,2.6,FZ+.18,g);box(.64,.2,.64,gd,X,5.05,FZ+.18,g);const bl=mesh(new T.SphereGeometry(.17,10,8),lit,X,3.6,FZ+.62,g);bl.castShadow=false;box(.9,.62,.9,M('#8a7a66'),u(zc)+s*(door?DW/2+1.6:2.6),.33,FZ+(door?1.1:1.5),g);const sh=mesh(new T.IcosahedronGeometry(.52,1),M('#4d8a4a',{flatShading:true}),u(zc)+s*(door?DW/2+1.6:2.6),1.02,FZ+(door?1.1:1.5),g);sh.scale.y=1.2})});
 roofBoard(g,W?'cafeBoard':'schoolBoard',W?7.85:6.4,W?5.85:6.4,11.9,9.7,1.6);
 const pl=new T.PointLight('#ffdca8',.4,15,1.6);pl.position.set(0,3.2,FZ+3);g.add(pl);
 segs.forEach(([a,b])=>P.addObsQ.push([side*24,(a+b)/2,FZ,(b-a)/2]));
 return segs.map(([a,b])=>[side*24-FZ-.6,side*24+FZ+.6,H+.6,a-.3,b+.3])};

/* ================= 안: 한 공간에 부스 3개 — 한 칸이 예전 식당·공부방과 같은 18 × 16 ================= */
Z.BX=[-18.25,0,18.25];
Z.room=(R,c,side)=>{
 const {T,box,cyl,mesh,M,glowSprite}=c,S=R.scene,nos=side<0?[1,2,3]:[4,5,6],BW=18,GX=18.25,W=GX+BW/2+.15,D=11.5,DF=17,ZM=(DF-D)/2,ZL=D+DF,H=7.2,FR=4.5,L0=5.15;R.wide=true;R.nos=nos;R.obst=null;
 S.background=new T.Color('#17120e');S.add(new T.HemisphereLight('#fff6e6','#7a6a56',.72),new T.AmbientLight('#fff2de',.12));
 const sun=new T.DirectionalLight('#fff3dc',.33);sun.position.set(3,H+3,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-29,right:29,top:20,bottom:-18,near:.5,far:38});sun.shadow.bias=-.0008;S.add(sun);
 const gd=M('#d0a95c',{metalness:.5,roughness:.32}),wl=M('#f3ebdd',{roughness:.9}),dk=M('#2b2622',{roughness:.5}),wd=M('#a8744a',{roughness:.55}),wt=M('#fffaf2',{roughness:.6}),lit=new T.MeshBasicMaterial({color:'#fff2cf'}),leaf=[M('#5f9f55',{flatShading:true}),M('#4a8a4a',{flatShading:true})];
 const nos0=(m)=>{m.castShadow=false;return m};
 const obs=R.obs=[],ob=(i,cx,cz,hw,hd)=>obs.push({i,cx,cz,hw,hd});
 /* 대리석 바닥 */
 const fl=c.canvasTex(512,512,(x,w,h)=>{x.fillStyle='#ece4d6';x.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#e2d7c4':'#f3ecdf';x.fillRect(i*256+3,j*256+3,250,250)}x.globalAlpha=.25;for(let k=0;k<26;k++){x.strokeStyle=k%2?'#fff':'#a99878';x.lineWidth=1+Math.random()*1.5;x.beginPath();let a=Math.random()*w,b=Math.random()*h;x.moveTo(a,b);for(let s=0;s<4;s++){a+=(Math.random()-.5)*160;b+=(Math.random()-.4)*110;x.lineTo(a,b)}x.stroke()}x.globalAlpha=1;x.fillStyle='#c9a45c';[[0,0],[256,256],[512,512],[0,512],[512,0],[256,0],[0,256],[512,256],[256,512]].forEach(([a,b])=>{x.save();x.translate(a,b);x.rotate(Math.PI/4);x.fillRect(-17,-17,34,34);x.restore()})});
 fl.wrapS=fl.wrapT=T.RepeatWrapping;fl.repeat.set(12,6.4);fl.anisotropy=4;mesh(new T.PlaneGeometry(W*2,ZL).rotateX(-Math.PI/2),M('#d8cdbb',{map:fl,roughness:.5}),0,0,ZM,null,'floor');
 nos0(box(W*2+.4,H,.3,wl,0,H/2,-D-.15));nos0(box(W*2+.4,H,.3,wl,0,H/2,DF+.15));[-1,1].forEach(s=>{nos0(box(.3,H,ZL,wl,s*(W+.15),H/2,ZM));box(.06,1,ZL,dk,s*(W-.03),.5,ZM);box(.08,.06,ZL,gd,s*(W-.04),1.02,ZM)});
 const ce=new T.Mesh(new T.PlaneGeometry(W*2,ZL),M('#fbf5ea'));ce.rotation.x=Math.PI/2;ce.position.set(0,H,ZM);S.add(ce);
 nos0(box(W*2-3,.1,.22,lit,0,H-.06,13.6));nos0(box(W*2-3,.1,.22,lit,0,H-.06,8.2));
 const post=(q,pm)=>{const W1=900,H1=660,cv=document.createElement('canvas');cv.width=W1;cv.height=H1;const x=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.anisotropy=4;pm.map=t;
  const draw=im=>{x.fillStyle=q.tint;x.fillRect(0,0,W1,H1);x.textAlign='center';x.textBaseline='middle';
   if(im){const bh=q.title?150:0,k=Math.min(W1/im.naturalWidth,(H1-bh)/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,m=Math.max(W1/im.naturalWidth,(H1-bh)/im.naturalHeight);x.save();x.beginPath();x.rect(0,0,W1,H1-bh);x.clip();x.filter='blur(22px) brightness(.9)';x.drawImage(im,(W1-im.naturalWidth*m)/2,(H1-bh-im.naturalHeight*m)/2,im.naturalWidth*m,im.naturalHeight*m);x.filter='none';x.drawImage(im,(W1-w)/2,(H1-bh-h)/2,w,h);x.restore();if(bh){x.fillStyle=q.color;x.fillRect(0,H1-bh,W1,bh);x.fillStyle='#ffffff';fits(x,q.title,W1-60,62);x.fillText(q.title,W1/2,H1-bh+56);if(q.period){fits(x,q.period,W1-80,34,400);x.fillStyle='#ffeec2';x.fillText(q.period,W1/2,H1-bh+114)}}}
   else{x.fillStyle=q.color;x.fillRect(0,0,W1,22);x.fillRect(0,H1-22,W1,22);x.globalAlpha=.12;heart(x,W1/2,H1/2,230);x.globalAlpha=1;
    if(q.live){x.fillStyle=q.color;x.font=`700 40px ${F}`;x.fillText(q.org||q.n+'호실',W1/2,96);x.fillStyle='#2b2622';x.font=`700 78px ${FB}`;const L=wrap(x,q.title,W1-110).slice(0,2);L.forEach((l,i)=>x.fillText(l,W1/2,205+i*94));let y=205+L.length*94;x.font=`400 40px ${F}`;x.fillStyle='#4a4038';wrap(x,q.desc,W1-130).slice(0,3).forEach((l,i)=>x.fillText(l,W1/2,y+10+i*56));if(q.period){x.fillStyle=q.color;x.font=`700 38px ${F}`;x.fillText(q.period,W1/2,H1-74)}}
    else{x.fillStyle=q.color;x.font=`700 46px ${F}`;x.fillText(q.name?`${q.name} · ${q.sub}`:`${q.n}호실`,W1/2,120);x.fillStyle='#2b2622';x.font=`700 88px ${FB}`;x.fillText('후원 공고 모집 중',W1/2,250);x.fillStyle='#4a4038';x.font=`400 42px ${F}`;x.fillText('도움이 필요한 이웃의 이야기를',W1/2,362);x.fillText('이 부스에서 함께 알려 드려요',W1/2,420);x.fillStyle=q.color;x.beginPath();x.moveTo(W1/2-210,500);x.arcTo(W1/2+250,500,W1/2+250,590,44);x.arcTo(W1/2+250,590,W1/2-250,590,44);x.arcTo(W1/2-250,590,W1/2-250,500,44);x.arcTo(W1/2-250,500,W1/2+250,500,44);x.fill();x.fillStyle='#ffffff';x.font=`700 42px ${F}`;x.fillText('눌러서 신청하기  ›',W1/2,547)}}
   t.needsUpdate=true};
  draw(null);const ld=(s,f)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{draw(im)}catch(e){}};im.onerror=()=>{if(f)ld(f,'')};im.src=s};if(q.img)ld(q.img,q.fallback)};
 const photo=(p,q,m)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=384;const x=cv.getContext('2d'),t=new T.CanvasTexture(cv);m.map=t;const dr=im=>{x.fillStyle='#fffaf0';x.fillRect(0,0,512,384);if(im){const k=Math.max(480/im.naturalWidth,352/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;x.save();x.beginPath();x.rect(16,16,480,352);x.clip();x.drawImage(im,256-w/2,192-h/2,w,h);x.restore()}else{x.fillStyle=q.tint;x.fillRect(16,16,480,352);x.fillStyle=q.color;x.globalAlpha=.55;heart(x,256,160,46);x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';x.font=`400 32px ${F}`;x.fillText('사진이 걸릴 자리',256,280)}t.needsUpdate=true};dr(null);if(p){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{dr(im)}catch(e){}};im.src=p.src}};
 const panel=(q,ti,lines)=>text(c,480,640,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle=q.color;x.fillRect(0,0,w,104);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffffff';x.font=`700 48px ${F}`;x.fillText(ti,w/2,55);x.fillStyle='#3a3028';x.font=`400 34px ${F}`;x.textAlign='left';let y=162;lines.forEach(l=>{wrap(x,l,w-76).forEach(t=>{if(y<h-24)x.fillText(t,38,y);y+=48});y+=20})});
 R.stand={};R.seats=[];R.walls=[];
 nos.forEach((n,i)=>{const q=Z.info(n),X=Z.BX[i],hit={k:'shop',n},cm=M(q.color,{roughness:.65}),tm=M(q.tint,{roughness:.85}),g=new T.Group();g.position.set(X,0,0);S.add(g);
  const dp=D+FR,mz=(FR-D)/2;
  box(BW,.03,dp,M(i===1?'#c79a6b':'#b98b5e',{roughness:.5}),0,.016,mz,g,hit).castShadow=false;box(BW,.035,.12,gd,0,.02,FR,g);
  nos0(box(BW,H,.12,tm,0,H/2,-D+.07,g,hit));box(BW,.9,.16,cm,0,.45,-D+.12,g);box(BW,.06,.2,gd,0,.92,-D+.13,g);
  const rug=mesh(new T.CircleGeometry(3.6,40).rotateX(-Math.PI/2),cm,0,.04,-3.2,g,hit);nos0(rug);nos0(mesh(new T.CircleGeometry(3.2,40).rotateX(-Math.PI/2),M('#a08c68',{roughness:.95}),0,.05,-3.2,g,hit));
  /* 간판: 프로젝트 이름 / (상호명) */
  box(BW+.4,H-L0,.5,dk,0,(H+L0)/2,FR,g,hit);box(BW+.4,.09,.56,gd,0,L0,FR,g);
  const st=text(c,1280,200,(x,w,h)=>{signs(x,w,h,q,82,48,FB);x.strokeStyle='rgba(255,238,194,.75)';x.lineWidth=5;x.strokeRect(9,9,w-18,h-18)});
  nos0(mesh(new T.PlaneGeometry(10.2,1.6),new T.MeshBasicMaterial({map:st}),0,6.17,FR+.27,g,hit));glowSprite(q.color,13,4,.18,g,0,6.1,FR+.5);
  /* 부스 사이 벽(천장까지)과 앞쪽 기둥 — 호실마다 따로 막힌 공간이에요 */
  [-1,1].forEach(s=>{const x=s*(BW/2+.12),inn=i+s>=0&&i+s<=2;R.walls.push(nos0(box(.12,H,dp,tm,s*(BW/2+.05),H/2,mz,g,hit)));box(.08,.9,dp,cm,s*(BW/2-.03),.45,mz,g).castShadow=false;box(.12,.06,dp,gd,s*(BW/2-.04),.92,mz,g).castShadow=false;box(.06,.07,dp,gd,s*(BW/2-.03),5.05,mz,g).castShadow=false;
   if(inn&&s>0)ob(-1,X+x,mz,.2,dp/2);if(s<0||i===2){box(.62,L0,.62,wt,x,L0/2,FR+.02,g);box(.74,.18,.74,gd,x,L0-.1,FR+.02,g);box(.78,.26,.78,gd,x,.13,FR+.02,g)}
   /* 옆 진열대와 소품 */
   box(.9,.8,5,wt,s*(BW/2-.6),.4,-6.8,g,hit);box(1,.08,5.1,wd,s*(BW/2-.6),.84,-6.8,g,hit);ob(i,X+s*(BW/2-.6),-6.8,.5,2.55);
   [-8.6,-7.6,-6.6,-5.6,-4.8].forEach((z,k)=>{const xx=s*(BW/2-.6),y=.88,v=(k+(s>0?1:0))%3;if(v===0){box(.42,.5,.42,k%2?cm:wt,xx,y+.25,z,g);box(.1,.51,.43,gd,xx,y+.25,z,g)}else if(v===1){cyl(.16,.2,.3,wt,xx,y+.15,z,g,null,10);mesh(new T.IcosahedronGeometry(.28,1),leaf[k%2],xx,y+.5,z,g)}else{mesh(new T.SphereGeometry(.24,12,10),M(['#f2b8b0','#f2d28a','#b8d8c0'][(k+n)%3]),xx,y+.24,z,g)}});
   /* 벽에 건 액자: 한쪽 벽에 3장씩 */
   [-8.1,-3.9,.3].forEach((pz,r)=>{const e=new T.Group();e.position.set(s*(BW/2-.06),3.15,pz);e.rotation.y=-s*Math.PI/2;g.add(e);const pm=new T.MeshBasicMaterial();nos0(box(3.5,2.68,.1,wd,0,0,0,e,hit));nos0(box(3.3,2.48,.12,gd,0,0,.01,e,hit));nos0(mesh(new T.PlaneGeometry(3.2,2.4),pm,0,0,.08,e,hit));photo(q.photos[(s<0?0:3)+r],q,pm);nos0(box(1,.07,.14,gd,0,1.66,.16,e));glowSprite('#ffe9bf',2.6,1.5,.22,e,0,1.25,.3)});
   /* 안내판 두 장 */
   box(3.3,4.35,.1,gd,s*6.3,3.5,-D+.22,g,hit);const t=q.live?(s<0?panel(q,'이런 이야기예요',[q.desc||q.title]):panel(q,'함께하는 방법',[q.period?'기간  '+q.period:'','부스를 누르면 자세한 안내와 참여 버튼이 나와요','후원은 각 기관의 모금 페이지나 계좌로 직접 이루어져요'].filter(Boolean))):(s<0?panel(q,'기다리는 이야기',['아이들의 식사와 배움','이웃의 치료와 돌봄','겨울나기와 생필품 나눔','함께 떠나는 체험 활동']):panel(q,'신청하는 방법',['1. 부스를 눌러 신청서를 열어요','2. 희망 위치에 '+n+'호실을 적어요','3. 사업계획서를 작성해요','4. 검토 후 연락드려요']));nos0(mesh(new T.PlaneGeometry(3.1,4.13),new T.MeshBasicMaterial({map:t}),s*6.3,3.5,-D+.29,g,hit));
   /* 앉는 자리 */
   const b=i*2+(s>0?1:0),bx=s*3.1;box(2.6,.12,.62,wd,bx,.46,-1.2,g,{k:'bench',b});[-1,1].forEach(o=>box(.12,.42,.54,dk,bx+o,.21,-1.2,g,{k:'bench',b}));[-.75,.05,.85].forEach(o=>R.seats.push({x:X+bx+o,z:-1.24,y:.5,r:Math.PI,ax:X+bx+o,az:-2.1,b}));ob(i,X+bx,-1.2,1.35,.36);
   /* 화분 */
   [[8.2,3.6],[8.1,-10.6]].forEach(([a,z])=>{cyl(.42,.32,.8,wt,s*a,.4,z,g);[0,1,2].forEach(k=>{const m=mesh(new T.IcosahedronGeometry(.5-.08*k,1),leaf[k%2],s*a+(k-1)*.1,1.1+k*.42,z,g);m.scale.y=1.1});ob(i,X+s*a,z,.42,.42)})});
  /* 가운데 큰 안내판과 진열대 */
  box(7.5,5.5,.14,gd,0,3.72,-D+.23,g,hit);const pm=new T.MeshBasicMaterial();nos0(mesh(new T.PlaneGeometry(7.2,5.28),pm,0,3.72,-D+.32,g,hit));post(q,pm);[-2.4,0,2.4].forEach(x=>{glowSprite('#ffe9bf',1.8,1.8,.22,g,x,6.7,-D+.9)});
  const pz=-9.7;box(5.6,.72,1,wt,0,.36,pz,g,hit);box(5.8,.08,1.1,wd,0,.76,pz,g,hit);box(5.6,.16,1.02,cm,0,.1,pz,g);ob(i,X,pz,2.9,.55);
  const by=.8;
  if(n===1){[-2,-.7,.7,2].forEach((x,k)=>{cyl(.36,.36,.04,wt,x,by+.02,pz,g);cyl(.28,.18,.18,M(['#fdf6e8','#d9e8f2'][k%2]),x,by+.13,pz,g);const f=mesh(new T.SphereGeometry(.25,12,8),M(['#fffdf5','#e08a3a','#6fae4a','#d9523f'][k]),x,by+.21,pz,g);f.scale.y=.6})}
  else if(n===4){for(let k=0;k<11;k++)box(.14,.44+(k%3)*.06,.42,M(['#c0453b','#2f6f9e','#e8c547','#3f8f6a','#8a5aa0'][k%5]),-2.4+k*.18,by+.22+(k%3)*.03,pz,g);mesh(new T.SphereGeometry(.32,18,12),M('#4f9fe0',{roughness:.4}),.9,by+.5,pz,g);cyl(.03,.03,.2,gd,.9,by+.12,pz,g);cyl(.22,.22,.04,gd,.9,by+.02,pz,g);cyl(.17,.14,.3,M('#e8654f'),2,by+.15,pz,g);['#ffd23f','#4fb0f0','#6fcf7f'].forEach((k,j)=>cyl(.022,.022,.42,M(k),1.93+j*.07,by+.38,pz,g,null,6))}
  else[[-2,.46],[-.8,.62],[.6,.44],[1.9,.58]].forEach(([x,s],k)=>{const m=k%2?wt:cm,rb=k%2?cm:M('#ffd98a');box(s,s,s,m,x,by+s/2,pz,g);box(s+.01,s+.01,.1,rb,x,by+s/2,pz,g);box(.1,s+.01,s+.01,rb,x,by+s/2,pz,g);[-1,1].forEach(a=>{const b=mesh(new T.SphereGeometry(.1,8,6),rb,x+a*.09,by+s+.05,pz,g);b.scale.set(1.2,.6,.7)})});
  /* 참여 안내대 */
  {const k=new T.Group(),kx=4.4,kz=-6.2;k.position.set(kx,0,kz);k.rotation.y=-.4;g.add(k);cyl(.08,.1,1.2,gd,0,.6,0,k,hit,10);cyl(.42,.46,.07,gd,0,.035,0,k);const b=box(1.6,1.1,.08,dk,0,1.6,0,k,hit);b.rotation.x=-.35;const bt=text(c,384,264,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle=q.color;heart(x,w/2,84,40);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#2b2622';x.font=`700 46px ${F}`;x.fillText(q.live?'함께하기':'신청하기',w/2,176);x.font=`400 30px ${F}`;x.fillStyle='#6a5c4c';x.fillText('눌러 주세요',w/2,224)});const bp=nos0(mesh(new T.PlaneGeometry(1.48,1.02),new T.MeshBasicMaterial({map:bt}),0,1.616,.046,k,hit));bp.rotation.x=-.35;ob(i,X+kx,kz,.5,.5)}
  /* 천장 조명 */
  [[-5,-6],[5,-6],[-5,0],[5,0]].forEach(([x,z])=>{cyl(.02,.02,.7,dk,x,H-.35,z,g,null,6);const s=nos0(mesh(new T.ConeGeometry(.5,.4,18,1,true),M(q.color,{side:T.DoubleSide}),x,H-.8,z,g));nos0(mesh(new T.SphereGeometry(.15,10,8),lit,x,H-.94,z,g));glowSprite('#ffe3b0',2.6,2.6,.3,g,x,H-1,z)});
  const l=new T.PointLight('#ffe6bd',.5,17,1.4);l.position.set(X,5.4,-5);S.add(l)});
 [-22,-13,-5,5,13,22].forEach(x=>{cyl(.5,.38,.95,wt,x,.48,DF-.9);[0,1,2].forEach(k=>{const m=mesh(new T.IcosahedronGeometry(.62-.1*k,1),leaf[k%2],x+(k-1)*.1,1.35+k*.5,DF-.9);m.scale.y=1.1});ob(-1,x,DF-.9,.5,.5)});
 /* 나가는 문 */
 box(3.4,3.7,.14,M('#5a3a22',{roughness:.45}),0,1.85,DF-.06,null,'door');box(.06,3.7,.18,gd,0,1.85,DF-.1);[-.3,.3].forEach(x=>mesh(new T.SphereGeometry(.08,10,8),gd,x,1.6,DF-.2));[-1.75,1.75].forEach(x=>box(.14,3.8,.2,gd,x,1.9,DF-.08));box(3.7,.14,.2,gd,0,3.8,DF-.08);
 const et=text(c,256,64,(x,w,h)=>{x.fillStyle='#2a1a10';x.fillRect(0,0,w,h);x.fillStyle='#f2d28a';x.font=`700 34px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText('광장으로',w/2,h/2)});const es=nos0(mesh(new T.PlaneGeometry(1.8,.45),new T.MeshBasicMaterial({map:et}),0,4.2,DF-.07));es.rotation.y=Math.PI;
 R.cam={target:new T.Vector3(0,1.5,1),az:0,el:.2,rad:10.5,radBase:10.5,follow:true,box:{x:W-.6,y:H-.5,zmin:-D+.5,zmax:DF-.4},solids:[],occ:R.walls};
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lim=(x,z)=>[cl(x,-W+.8,W-.8),cl(z,-D+.8,DF-.8)];
 const inO=(x,z,m)=>obs.find(o=>Math.abs(x-o.cx)<o.hw+m&&Math.abs(z-o.cz)<o.hd+m);
 R.walk=(x,z)=>{[x,z]=lim(x,z);for(let k=0;k<4;k++){const o=inO(x,z,.4);if(!o)break;const dx=x-o.cx,dz=z-o.cz,px=o.hw+.45-Math.abs(dx),pz=o.hd+.45-Math.abs(dz);if(px<pz)x=o.cx+Math.sign(dx||1)*(o.hw+.45);else z=o.cz+Math.sign(dz||1)*(o.hd+.45);[x,z]=lim(x,z)}return[x,z]};
 const clear=(ax,az,bx,bz,l)=>{const n=Math.max(2,Math.ceil(Math.hypot(bx-ax,bz-az)/.25));for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(l.some(o=>Math.abs(x-o.cx)<o.hw+.28&&Math.abs(z-o.cz)<o.hd+.28))return false}return true};
 const bay=x=>x<-GX/2?0:x>GX/2?2:1;
 R.route=(ax,az,bx,bz)=>{if(clear(ax,az,bx,bz,obs))return[];const N=[{x:ax,z:az},{x:bx,z:bz}],A=bay(ax),B=bay(bx);obs.forEach(o=>{if(o.i>=0&&o.i!==A&&o.i!==B)return;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{const x=o.cx+u*(o.hw+.5),z=o.cz+v*(o.hd+.5);if(Math.abs(x)<W-.5&&z>-D+.5&&z<DF-.5&&!inO(x,z,.28))N.push({x,z})})});
  const d=N.map(()=>1e9),pv=N.map(()=>-1),dn=N.map(()=>false);d[0]=0;for(;;){let u=-1;for(let i=0;i<N.length;i++)if(!dn[i]&&d[i]<1e9&&(u<0||d[i]<d[u]))u=i;if(u<0||u===1)break;dn[u]=true;for(let v=0;v<N.length;v++){if(dn[v])continue;const e=d[u]+Math.hypot(N[v].x-N[u].x,N[v].z-N[u].z);if(e<d[v]&&clear(N[u].x,N[u].z,N[v].x,N[v].z,obs)){d[v]=e;pv[v]=u}}}
  if(pv[1]<0)return[];const o=[];for(let v=pv[1];v>0;v=pv[v])o.unshift({x:N[v].x,z:N[v].z});return o};
 R.spawn={x:0,z:DF-.8,r:Math.PI}};
})();
