/* 도심당 · 꾸미기 셋트와 바닥후광
   셋트: 뽑기 기계 5대 × 5종 + 텃밭 수확 셋트 6종. 바닥후광: 텃밭 직위 3종 + 다트·농구 순위 6종 */
(()=>{
const Z=window.DSD_DRESS={},F='"Gowun Dodum",sans-serif';
Z.MACH={w:{n:'겨울',c:'#2f86b8',b:'#dff3fd',neon:'#4fd8ff',top:'santa'},b:{n:'꽃과 봄',c:'#e0629c',b:'#ffe3ef',neon:'#ff8fc0',top:'wreath'},a:{n:'동물 친구',c:'#3f9d78',b:'#def6e8',neon:'#7fe0a8',top:'bunny'},p:{n:'파티',c:'#c98a2a',b:'#fff3d2',neon:'#ffd23f',top:'crown'},d:{n:'도심당',c:'#7a5ac0',b:'#ece4ff',neon:'#c3a6ff',top:'beret'}};
/* p: 소품 모양들(@ 뒤는 높이 조절) · f: 양옆 털에 붙는 핀 · m: 뽑기 기계 · y: 모아야 하는 작물 */
Z.SETS={
 's-santa':{n:'산타',m:'w',p:'santa bell gift',f:'fribbon'},'s-snow':{n:'눈꽃',m:'w',p:'earmuff blush pomscarf cocoa',f:'fsnow'},'s-cozy':{n:'붕어빵 나들이',m:'w',p:'hat glasses muffler bungeo',f:'fbutton'},'s-night':{n:'별밤 산책',m:'w',p:'beret starneck flashlight',f:'fmoon'},'s-carol':{n:'캐럴',m:'w',p:'santa scarf lantern',f:'fnote'},
 's-fairy':{n:'꽃요정',m:'b',p:'wreath blush lei bouquet',f:'fflower'},'s-butter':{n:'나비 정원',m:'b',p:'headband lace',f:'fbutter'},'s-picnic':{n:'봄 소풍',m:'b',p:'strawhat scarf backpack',f:'fcherry'},'s-rain':{n:'비 오는 날',m:'b',p:'beret pomscarf umbrella',f:'frainbow'},'s-lucky':{n:'행운',m:'b',p:'wreath bowtie',f:'fclover'},
 's-bunny':{n:'토끼',m:'a',p:'bunny blush heartneck',f:'fheart'},'s-chick':{n:'병아리',m:'a',p:'chick bowtie',f:'fberry'},'s-cat':{n:'고양이',m:'a',p:'headband whisker bell',f:'fbutton'},'s-rudolph':{n:'루돌프',m:'a',p:'antler rednose scarf',f:'fsnow'},'s-deer':{n:'꽃사슴',m:'a',p:'antler blush lei',f:'fclover'},
 's-birth':{n:'생일 파티',m:'p',p:'party starglass bowtie balloon',f:'fstar'},'s-king':{n:'임금님',m:'p',p:'crown goldglass pearl',f:'fheart'},'s-candy':{n:'사탕 가게',m:'p',p:'headband heartglass heartneck lollipop',f:'fcandy'},'s-singer':{n:'인기 가수',m:'p',p:'sunglass starneck',f:'fnote'},'s-gent':{n:'신사',m:'p',p:'beret mustache bowtie umbrella',f:''},
 's-angel':{n:'천사',m:'d',p:'wreath lace wings',f:'fcloud'},'s-bible':{n:'말씀 묵상',m:'d',p:'squareglass crossneck minibible',f:'fcross'},'s-pilgrim':{n:'순례자',m:'d',p:'strawhat crossneck backpack',f:'fcross'},'s-choir':{n:'찬양대',m:'d',p:'beret lace',f:'fnote'},'s-shepherd':{n:'목동',m:'d',p:'strawhat muffler lantern',f:'fclover'},
 's-ysprout':{n:'새싹',p:'lettucehat sproutpin@.17',f:'fclover',y:['sprout','lettuce']},'s-yfield':{n:'텃밭 농부',p:'pumpkinhat carrotbag cornbag',f:'',y:['carrot','corn','pumpkin']},'s-yorchard':{n:'과수원',p:'applehat fruitbasket',f:'fflower',y:['apple','citrus','peach']},
 's-yflower':{n:'꽃밭',p:'rosecrown tulipband@.06 sunneck',f:'fflower',y:['tulip','sunflower','rose']},'s-yhouse':{n:'하우스',p:'melonhat tomatoneck berrybag',f:'fberry',y:['berry','tomato','melon']},'s-yfarm':{n:'동물농장',p:'clovercrown cowbell chickpal ducktube',f:'',y:['egg','duckegg','milk','clover']}};
/* 양장점 옷 (이삭으로 사는 전신 의상, couture.js) */
Object.assign(Z.SETS,DSD_COUTURE.LIST);
Z.AURAS={
 'a-earl':{n:'백작 후광',k:'rank',t:3,by:'텃밭 백작이 되면 받아요'},'a-marquis':{n:'후작 후광',k:'rank',t:2,by:'텃밭 후작이 되면 받아요'},'a-duke':{n:'공작 후광',k:'rank',t:1,by:'텃밭 공작이 되면 받아요'},
 'a-dart1':{n:'다트 황금 후광',k:'dart',t:1,by:'다트 1~3등'},'a-dart2':{n:'다트 은빛 후광',k:'dart',t:2,by:'다트 4~10등'},'a-dart3':{n:'다트 구릿빛 후광',k:'dart',t:3,by:'다트 11~30등'},
 'a-hoop1':{n:'농구 황금 후광',k:'hoop',t:1,by:'농구 1~3등'},'a-hoop2':{n:'농구 은빛 후광',k:'hoop',t:2,by:'농구 4~10등'},'a-hoop3':{n:'농구 구릿빛 후광',k:'hoop',t:3,by:'농구 11~30등'}};
const {SETS,AURAS}=Z;Z.of=m=>Object.keys(SETS).filter(k=>SETS[k].m===m);
Z.parts=id=>(SETS[id].p||'').split(' ').filter(Boolean).map(s=>{const [i,y]=s.split('@');return{id:i,y:+y||0}});
/* 예전에 낱개로 모은 소품은 그 소품이 들어 있는 셋트로 바꿔 드려요 */
const HOME={capeearl:'a-earl',capemarquis:'a-marquis',capeduke:'a-duke',citrushat:'s-yorchard',peachpin:'s-yorchard'};
Object.keys(SETS).forEach(k=>{Z.parts(k).map(p=>p.id).concat(SETS[k].f||[]).forEach(i=>{if(!HOME[i])HOME[i]=k})});Z.HOME=HOME;
Z.own=a=>[...new Set((Array.isArray(a)?a:[]).map(i=>SETS[i]||AURAS[i]?i:HOME[i]).filter(Boolean))];
Z.wear=w=>{w=w&&typeof w==='object'?w:{};if('set'in w||'aura'in w)return{set:SETS[w.set]?w.set:'',aura:AURAS[w.aura]?w.aura:''};
 const v=['head','body','neck','face'].map(k=>HOME[w[k]]).filter(Boolean);return{set:v.find(i=>SETS[i])||'',aura:v.find(i=>AURAS[i])||''}};
Z.sig=w=>{w=Z.wear(w);return w.set||w.aura?w.set+'~'+w.aura:''};
Z.parse=k=>{k=String(k||'');if(k.includes('~')){const q=k.split('~');return Z.wear({set:q[0],aura:q[1]})}const a=k.split('|')[0].split(',');return Z.wear({head:a[0],neck:a[1],body:a[2],face:a[3]})};
Z.tier=p=>p>0&&p<=3?1:p>0&&p<=10?2:p>0&&p<=30?3:0;

/* ---------- 바닥후광 모양 ---------- */
const TC=[null,['#ffd84a','#8a5a00','#fff6c8'],['#cfe2f5','#3c5a7c','#ffffff'],['#d98a4a','#5a2c10','#ffe2c4']],RC={'a-earl':['#4f8dff','#122a72','#dfeaff'],'a-marquis':['#a45cff','#36106a','#ffe08a'],'a-duke':['#ff3a58','#6e0a1c','#ffd84a']};
const crown=(x,X,Y,s)=>{x.beginPath();x.moveTo(X-s,Y+s*.6);x.lineTo(X-s*1.1,Y-s*.5);x.lineTo(X-s*.45,Y+.05*s);x.lineTo(X,Y-s*.85);x.lineTo(X+s*.45,Y+.05*s);x.lineTo(X+s*1.1,Y-s*.5);x.lineTo(X+s,Y+s*.6);x.closePath();x.fill()};
const ringText=(x,s,r,f,c)=>{x.fillStyle=c;x.font=`700 ${f}px ${F}`;x.textAlign='center';x.textBaseline='middle';const ch=[...s],ws=ch.map(q=>x.measureText(q).width+2),sum=ws.reduce((a,b)=>a+b,0),n=Math.max(1,Math.round(2*Math.PI*r/sum)),gap=(2*Math.PI*r/n-sum)/ch.length;let a=0;for(let k=0;k<n;k++)ch.forEach((q,i)=>{const w=ws[i]+gap;a+=w/2/r;x.save();x.rotate(a);x.translate(0,-r);x.fillText(q,0,0);x.restore();a+=w/2/r})};
/* 원판 그림 (가운데가 0,0 · 반지름 250) */
Z.disc=(x,id)=>{const A=AURAS[id],[c,dk,lt]=A.k==='rank'?RC[id]:TC[A.t];
 const gl=x.createRadialGradient(0,0,190,0,0,252);gl.addColorStop(0,c);gl.addColorStop(.72,c);gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.beginPath();x.arc(0,0,252,0,7);x.fill();
 x.fillStyle=dk;x.beginPath();x.arc(0,0,226,0,7);x.fill();x.strokeStyle=lt;x.lineWidth=A.t===1?7:4;x.beginPath();x.arc(0,0,226,0,7);x.stroke();
 const R=176;
 if(A.k==='dart'){for(let i=0;i<20;i++){const a0=(i-.5)*Math.PI/10,a1=a0+Math.PI/10,seg=(r,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(0,0);x.arc(0,0,r,a0,a1);x.fill()};const e=i%2;seg(R,e?'#e4322f':'#1f9a55');seg(R-20,e?'#f6e7c4':'#1c1c22');seg(R*.6,e?'#e4322f':'#1f9a55');seg(R*.6-16,e?'#f6e7c4':'#1c1c22')}x.fillStyle='#1f9a55';x.beginPath();x.arc(0,0,30,0,7);x.fill();x.fillStyle='#e4322f';x.beginPath();x.arc(0,0,15,0,7);x.fill()}
 else if(A.k==='hoop'){const g=x.createRadialGradient(-50,-60,10,0,0,R);g.addColorStop(0,'#ffa04a');g.addColorStop(1,'#d9601a');x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.save();x.clip();x.strokeStyle='#24140c';x.lineWidth=11;x.beginPath();x.moveTo(-R,0);x.lineTo(R,0);x.moveTo(0,-R);x.lineTo(0,R);x.stroke();[-1,1].forEach(s=>{x.beginPath();x.arc(s*R*1.25,0,R*.92,0,7);x.stroke()});x.restore();x.beginPath();x.arc(0,0,R,0,7);x.stroke()}
 else{const g=x.createRadialGradient(0,0,10,0,0,R);g.addColorStop(0,lt);g.addColorStop(.45,c);g.addColorStop(1,dk);x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.strokeStyle=lt;x.lineWidth=5;for(let k=0;k<(4-A.t);k++){x.beginPath();for(let i=0;i<=4;i++){const a=i*Math.PI/2+k*Math.PI/2/(4-A.t);x.lineTo(Math.cos(a)*R*.94,Math.sin(a)*R*.94)}x.stroke()}x.beginPath();x.arc(0,0,R,0,7);x.stroke()}
 if(A.k==='rank'){const n=[0,12,10,8][A.t];x.fillStyle=lt;for(let i=0;i<n;i++){x.save();x.rotate(i/n*Math.PI*2);crown(x,0,-201,15);x.restore()}}
 else ringText(x,(A.k==='dart'?'다트 ':'농구 ')+['','TOP 3','TOP 10','TOP 30'][A.t]+'  ★  ',201,32,lt)};
const cache={};
Z.aura=(c,id)=>{const {T,canvasTex,M,mc,sphereG}=c,A=AURAS[id],[col,dk,lt]=A.k==='rank'?RC[id]:TC[A.t];
 const s=cache.s||(cache.s={disc:new T.CircleGeometry(1,40).rotateX(-Math.PI/2),pil:new T.CylinderGeometry(1,1,1,28,1,true),rod:new T.CylinderGeometry(1,1,1,8),cone:new T.ConeGeometry(1,1,8),fin:new T.PlaneGeometry(1,1),tor:new T.TorusGeometry(1,.09,6,20),oct:new T.OctahedronGeometry(1),
  beam:canvasTex(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,.7)');x.fillStyle=g;x.fillRect(0,0,w,h)}),ball:M('#ee7a2a',{roughness:.5,emissive:'#5a2404'})});
 const m=cache[id]||(cache[id]={d:new T.MeshBasicMaterial({map:canvasTex(512,512,(x)=>{x.clearRect(0,0,512,512);x.save();x.translate(256,256);Z.disc(x,id);x.restore()}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),b:new T.MeshBasicMaterial({map:s.beam,color:col,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),k:M(col,{metalness:.35,roughness:.3,emissive:dk}),l:M(lt,{metalness:.2,roughness:.35,emissive:dk})});
 const g=new T.Group(),add=(ge,ma,p)=>{const o=new T.Mesh(ge,ma);o.userData.keep=1;(p||g).add(o);return o},R=[0,1.32,1.12,.98][A.t];
 const d=add(s.disc,m.d);d.scale.setScalar(R);d.position.y=.05;d.renderOrder=1;
 const pl=A.t<3||A.k==='rank'?add(s.pil,m.b):null;if(pl){const h=A.t===1?1.5:A.t===2?.75:.45;pl.scale.set(R*.93,h,R*.93);pl.position.y=h/2+.05;pl.renderOrder=3}
 const n=[0,6,4,2][A.t],orb=[];for(let i=0;i<n;i++){const o=new T.Group();g.add(o);orb.push(o);
  if(A.k==='dart'){const b=add(s.rod,m.k,o);b.scale.set(.022,.26,.022);const p=add(s.cone,m.l,o);p.scale.set(.02,.12,.02);p.position.y=.19;[0,1].forEach(k=>{const f=add(s.fin,m.l,o);f.material=cache.fin||(cache.fin=M('#e4322f',{side:T.DoubleSide,emissive:'#4a0a0a'}));f.scale.set(.15,.13,1);f.position.y=-.15;f.rotation.y=k*Math.PI/2})}
  else if(A.k==='hoop'){add(sphereG,s.ball,o).scale.setScalar(.12);const dkm=mc('#24140c');[[0,0],[Math.PI/2,0],[0,Math.PI/2]].forEach(([a,b])=>{const t=add(s.tor,dkm,o);t.scale.setScalar(.117);t.rotation.set(a,b,0)})}
  else{const q=add(s.oct,i%2?m.l:m.k,o);q.scale.set(.06,.1,.06)}}
 return{g,tick(t){d.rotation.y=t*.35;orb.forEach((o,i)=>{const a=t*(A.k==='hoop'?1.1:.9)+i/n*Math.PI*2;if(A.k==='hoop'){o.position.set(Math.cos(a)*R*.95,.17+Math.abs(Math.sin(t*3+i*1.3))*.5,Math.sin(a)*R*.95);o.rotation.set(t*4+i,0,0)}
  else if(A.k==='dart'){o.position.set(Math.cos(a)*R*.95,.5+Math.sin(t*2+i)*.1,Math.sin(a)*R*.95);o.rotation.set(0,-a,0);o.rotateX(Math.PI/2)}
  else{o.position.set(Math.cos(a)*R*.95,.35+Math.sin(t*1.8+i*2)*.14,Math.sin(a)*R*.95);o.rotation.y=t*2}});if(pl)pl.material.opacity=.75+Math.sin(t*2.4)*.2}}};
})();
