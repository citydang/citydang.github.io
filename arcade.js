/* 도심당 · 뽑기방의 무료 게임 — 농구공 던지기 · 풍선 터뜨리기
   결제·경품과 연결하지 않아요. 최고 점수만 이 기기에 남아요. 소리는 모두 브라우저가 바로 만들어 내요 */
(()=>{
const D=window.DSD;if(!D)return;
const $=i=>document.getElementById(i),F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif',rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const st=document.createElement('style');st.textContent=`
.gmv{flex:1;min-width:0;min-height:0;position:relative;overflow:hidden}.gmv canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;border-radius:0;touch-action:none;cursor:pointer;-webkit-user-select:none;user-select:none}
.gmh{position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));display:flex;gap:6px;pointer-events:none;z-index:3}.gmh div{min-width:58px;padding:5px 10px 6px;border-radius:14px;background:rgba(12,16,28,.82);text-align:center;font:700 21px/1.1 ${F};color:#fff;font-variant-numeric:tabular-nums}.gmh small{display:block;font:400 12px ${F};color:#cfd4e2}.gmh .hot{color:#ff8a7a}
.gmc{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(8,11,20,.55);padding:70px 14px 14px}.gmc[hidden]{display:none}.gmc>div{width:min(340px,100%);background:#141b2c;border:1px solid rgba(242,210,138,.5);border-radius:20px;padding:18px;text-align:center;display:grid;gap:10px;color:#e8e3d6}
.gmc h3{font-size:23px}.gmc p{margin:0;font-size:15px;line-height:1.55;word-break:keep-all}.gmc .pt{font:700 54px/1 ${F};color:#fff}.gmc .new{color:#ffd23f;font-weight:700}`;document.head.append(st);
/* ---------- 소리 ---------- */
let NB=null;const au=()=>{const a=window.DSD_AU?DSD_AU():{};if(!a.AC)return null;if(!NB){NB=a.AC.createBuffer(1,a.AC.sampleRate,a.AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return a};
const noise=(dur,vol,type,f0,f1,q,at)=>{const a=au();if(!a)return;const C=a.AC,t=C.currentTime+(at||0),s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=NB;b.type=type;b.Q.value=q||.7;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b);b.connect(g);g.connect(a.master);s.start(t,Math.random()*.4,dur+.02)};
const tone=(f0,f1,dur,vol,type,at)=>{const a=au();if(!a)return;const C=a.AC,t=C.currentTime+(at||0),o=C.createOscillator(),g=C.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(a.master);o.start(t);o.stop(t+dur+.02)};
const SND={
 /* 풍선 '펑': 고무가 찢어지는 순간의 딱 소리 + 공기가 터지는 소리 + 낮은 울림 */
 pop(size){const k=1.35-size*.5;noise(.012,1,'highpass',2500,1800,.5);noise(.17,1.35,'bandpass',1700*k,300*k,.6);tone(300*k,60*k,.17,.95,'triangle')},
 gold(){[1047,1319,1568,2093].forEach((f,i)=>tone(f,f*.998,.28,.22,'sine',.05+i*.055))},
 miss(){noise(.12,.18,'bandpass',900,2400,.8)},
 bounce(v){tone(165,82,.13,.85*v,'sine');noise(.03,.35*v,'lowpass',900,300)},
 rim(v){[740,1130,1875].forEach((f,i)=>tone(f,f*.99,.22-.04*i,.2*v,'triangle'))},
 swish(){noise(.3,.8,'bandpass',3600,1500,.7);noise(.2,.35,'highpass',5200,3200,.6,.05)},
 good(n){const b=[523,587,659,784,880][Math.min(4,n)];tone(b,b,.16,.26,'triangle');tone(b*1.5,b*1.5,.24,.22,'triangle',.08)},
 throw(){noise(.16,.22,'bandpass',500,1300,.8)},
 tick(){tone(880,880,.06,.2,'square')},go(){tone(1175,1175,.3,.24,'square')},
 end(){tone(392,392,.5,.28,'sawtooth');tone(311,311,.5,.22,'sawtooth')}};
D.arcadeSnd=SND;
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
/* ---------- 공통 틀: 시작 안내 → 셋 세기 → 시간 제한 → 결과 ---------- */
function frame(id,o){
 let el=$(id);if(!el){el=document.createElement('div');el.id=id;el.className='ov';($('app')||document.body).append(el)}
 el.innerHTML=`<button class="exit" type="button"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>나가기</button><div class="gmv"><canvas></canvas><div class="gmh"><div><small>점수</small><span data-k="s">0</span></div><div><small>시간</small><span data-k="t">${o.time}</span></div></div><div class="gmc"><div></div></div></div>`;el.hidden=false;
 const cv=el.querySelector('canvas'),x=cv.getContext('2d'),card=el.querySelector('.gmc'),box=card.firstElementChild,hs=el.querySelector('[data-k=s]'),ht=el.querySelector('[data-k=t]');
 const G={el,cv,x,W:1,H:1,score:0,left:o.time,run:false,t:0};let alive=true,last=0,cd=0,shownT=-1;
 const fit=()=>{const r=cv.parentElement.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);if(!r.width||!r.height)return;G.W=r.width;G.H=r.height;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);x.setTransform(d,0,0,d,0,0);if(o.fit)o.fit(G)};
 const ro=new ResizeObserver(fit);ro.observe(cv.parentElement);
 const quit=()=>{alive=false;ro.disconnect();removeEventListener('keydown',key);el.hidden=true;el.innerHTML=''};el.querySelector('.exit').onclick=quit;
 const key=e=>{if(!G.run||e.key!==' '&&e.key!=='Enter')return;if(o.key){e.preventDefault();o.key(G)}};addEventListener('keydown',key);
 G.add=n=>{G.score+=n;hs.textContent=G.score};
 const show=h=>{box.innerHTML=h;card.hidden=false;const b=box.querySelector('[data-go]');if(b){b.onclick=begin;b.focus({preventScroll:true})}const q=box.querySelector('[data-quit]');if(q)q.onclick=quit};
 const begin=()=>{au();card.hidden=true;G.score=0;hs.textContent='0';G.left=o.time;G.t=0;shownT=-1;cd=3.6;G.cnt=4;o.start(G)};
 const finish=()=>{G.run=false;SND.end();const b=D.LS.get(o.best,0)|0,nw=G.score>b;if(nw)D.LS.set(o.best,G.score);setTimeout(()=>{if(!alive)return;if(nw)SND.gold();show(`<h3>${nw?'새 최고 기록이에요!':'시간이 다 됐어요'}</h3><div class="pt">${G.score}</div><p>${o.sum(G)}<br><span class="${nw?'new':''}">최고 기록 ${Math.max(b,G.score)}점</span></p><button type="button" class="big" data-go>다시 하기</button><button type="button" class="big sub" data-quit>나가기</button>`)},700)};
 const loop=now=>{if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(.04,(now-last)/1000||0);last=now;G.t+=dt;
  if(cd>0){cd-=dt;const n=Math.ceil(cd-.6);if(n!==G.cnt){G.cnt=n;n>0?SND.tick():n===0&&SND.go()}if(cd<=.6&&!G.run&&G.left===o.time)G.run=true}
  if(G.run){G.left=Math.max(0,G.left-dt);const s=Math.ceil(G.left);if(s!==shownT){shownT=s;ht.textContent=s;ht.className=s<=5?'hot':'';if(s<=3&&s>0)SND.tick()}if(!G.left)finish()}
  o.draw(G,dt);
  if(cd>0){const n=Math.ceil(cd-.6);x.textAlign='center';x.textBaseline='middle';x.font=`700 ${Math.min(G.W,G.H)*.26}px ${F}`;x.lineWidth=10;x.strokeStyle='rgba(20,16,30,.75)';x.fillStyle='#ffffff';x.lineJoin='round';const s=n>0?String(n):'시작!';x.strokeText(s,G.W/2,G.H*.45);x.fillText(s,G.W/2,G.H*.45)}};
 cv.oncontextmenu=e=>e.preventDefault();fit();show(`<h3>${o.name}</h3><p>${o.how}</p><p class="mt">최고 기록 ${D.LS.get(o.best,0)|0}점 · 몇 번이든 무료예요</p><button type="button" class="big" data-go>시작하기</button>`);o.start(G);requestAnimationFrame(loop);G.quit=quit;return G}

/* ================= 농구공 던지기 ================= */
D.openHoop=()=>{const HY=3,HZ=3.4,RR=.38,BR=.19,CZ=2.2,CY=1.9,Gv=9.8;let balls,ready,wait,hx,fx,streak,made,shots,net,drag;
 const P=(G,X,Y,Z)=>{const f=G.H*.9/(Z+CZ);return[G.W/2+X*f,G.H*.42-(Y-CY)*f,f]};
 const toss=(G,tx,e)=>{if(!G.run||!ready)return;ready=false;wait=.42;shots++;const T=1.15,b={x:0,y:.75,z:0,r:0,c:0,hit:0,done:false};b.vx=tx/T;b.vz=(HZ+.02+e)/T;b.vy=(HY-b.y)/T+Gv*T/2;b.vr=rnd(-7,-4);balls.push(b);SND.throw()};
 const G=frame('hoopOv',{name:'농구공 던지기',time:45,best:'hoopBest',how:'공을 골대 쪽으로 쓸어 올려 던지세요. 연속으로 넣으면 점수가 커지고, 마지막 15초에는 골대가 움직여요.',
  start(){balls=[];ready=true;wait=0;hx=0;fx=[];streak=0;made=0;shots=0;net=0;drag=null},
  sum:()=>`${shots}번 던져 ${made}번 넣었어요`,key:G=>toss(G,hx+rnd(-.22,.22),rnd(-.16,.16)),
  draw(G,dt){const x=G.x,W=G.W,H=G.H;
   /* 배경 */
   let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a2352');g.addColorStop(.62,'#4b3b86');g.addColorStop(.62,'#c9854a');g.addColorStop(1,'#e8a865');x.fillStyle=g;x.fillRect(0,0,W,H);
   const hz=H*.62;x.strokeStyle='rgba(120,62,24,.35)';x.lineWidth=2;for(let i=-9;i<=9;i++){x.beginPath();x.moveTo(W/2+i*H*.05,hz);x.lineTo(W/2+i*H*.19,H);x.stroke()}x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=4;x.beginPath();x.ellipse(W/2,H*.8,H*.3,H*.075,0,0,7);x.stroke();
   for(let i=0;i<9;i++){const a=(i+.5)/9*W;x.fillStyle=i%2?'#ff8fc0':'#4fd8ff';x.globalAlpha=.25+.2*Math.sin(G.t*2+i);x.beginPath();x.arc(a,H*.035,5,0,7);x.fill()}x.globalAlpha=1;
   if(G.run&&G.left<15)hx=Math.sin((15-G.left)*1.25)*Math.min(.75,W/H*1.1);
   /* 골대 */
   const [bx,by,bf]=P(G,hx,HY,HZ+.42),w=1.6*bf,h=1.12*bf,ty=by-1.0*bf;x.fillStyle='#3a3f55';x.fillRect(bx-.07*bf,ty+h*.6,.14*bf,H*.62-ty-h*.6);x.fillStyle='#fbfaf6';rr(x,bx-w/2,ty,w,h,8);x.fill();x.strokeStyle='#e0603a';x.lineWidth=.055*bf;x.stroke();x.lineWidth=.035*bf;x.strokeRect(bx-.27*bf,by-.62*bf,.54*bf,.42*bf);x.fillStyle='#e0603a';x.font=`700 ${.17*bf}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText('도심당',bx,ty+.17*bf);
   const [rx,ry,rf]=P(G,hx,HY,HZ),ra=RR*rf,rb=ra*.3;x.fillStyle='#c94a28';x.fillRect(rx-.09*rf,by-.02*bf,.18*rf,.08*rf);
   const ball=b=>{const [a,c,f]=P(G,b.x,b.y,b.z),r=BR*f;x.save();x.translate(a,c);x.rotate(b.r);const q=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);q.addColorStop(0,'#ffb163');q.addColorStop(1,'#d9681f');x.fillStyle=q;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.strokeStyle='#5a2a10';x.lineWidth=Math.max(1.5,r*.07);x.stroke();x.beginPath();x.moveTo(-r,0);x.lineTo(r,0);x.moveTo(0,-r);x.lineTo(0,r);x.stroke();[-1,1].forEach(s=>{x.beginPath();x.arc(s*r*1.35,0,r*.95,s>0?Math.PI*.76:-Math.PI*.24,s>0?Math.PI*1.24:Math.PI*.24);x.stroke()});x.restore()};
   /* 움직임 */
   for(let k=0;k<2;k++){const d=dt/2;balls.forEach(b=>{const py=b.y;b.vy-=Gv*d;b.x+=b.vx*d;b.y+=b.vy*d;b.z+=b.vz*d;b.r+=b.vr*d;
     if(b.z+BR>HZ+.42&&b.z<HZ+.9&&b.vz>0&&Math.abs(b.x-hx)<.8+BR*.5&&b.y>HY-.15&&b.y<HY+1.05){b.z=HZ+.42-BR;b.vz*=-.42;b.vx*=.85;SND.bounce(.55)}
     const dx=b.x-hx,dz=b.z-HZ,L=Math.hypot(dx,dz)||.001,nx=b.x-(hx+dx/L*RR),ny=b.y-HY,nz=b.z-(HZ+dz/L*RR),q=Math.hypot(nx,ny,nz);
     if(q<BR*.82&&q>.0001){const a=nx/q,c=ny/q,e=nz/q,v=b.vx*a+b.vy*c+b.vz*e;if(v<0){b.vx-=1.5*v*a;b.vy-=1.5*v*c;b.vz-=1.5*v*e;if(v<-.8)SND.rim(Math.min(1,-v/5));b.hit=1}const u=BR*.82-q;b.x+=a*u;b.y+=c*u;b.z+=e*u}
     if(!b.done&&py>HY&&b.y<=HY&&L<RR-.04){b.done=true;b.in=1;made++;streak++;net=1;const p=(b.hit?2:3)+Math.min(3,streak-1);G.add(p);SND.swish();SND.good(streak-1);fx.push({t:0,s:'+'+p,m:b.hit?(streak>1?streak+'번 연속!':'골인!'):'깨끗하게 쏙!',x:hx});b.vx*=.3;b.vz*=.25;b.vy*=.55;if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}}
     if(!b.done&&b.y<HY-.5&&b.vy<0){b.done=true;streak=0}
     if(b.y<BR&&b.vy<0){b.y=BR;if(b.vy<-1.2)SND.bounce(Math.min(1,-b.vy/8)*.8);b.vy*=-.58;b.vx*=.8;b.vz*=.7;b.c++}})}
   balls=balls.filter(b=>b.c<4&&b.z>-1.6&&Math.abs(b.x)<6);if(!ready&&(wait-=dt)<=0)ready=true;
   /* 뒤 테두리 → 공 → 앞 테두리와 그물 */
   balls.forEach(b=>{const [a,,f]=P(G,b.x,0,b.z);x.fillStyle=`rgba(40,16,4,${cl(.34-b.y*.07,.06,.34)})`;x.beginPath();x.ellipse(a,P(G,b.x,0,b.z)[1],BR*f,BR*f*.3,0,0,7);x.fill()});
   x.lineCap='round';x.strokeStyle='#ff6a3a';x.lineWidth=.06*rf;x.beginPath();x.ellipse(rx,ry,ra,rb,0,Math.PI,0);x.stroke();
   const front=b=>b.z<HZ-.42||(b.y>HY+.02&&b.z<HZ+.4);balls.filter(b=>!front(b)).sort((a,b)=>b.z-a.z).forEach(ball);
   net=Math.max(0,net-dt*2.4);const nl=.5*rf*(1+Math.sin(net*9)*net*.3),nb=ra*(.58+net*.2);x.strokeStyle='rgba(255,255,255,.88)';x.lineWidth=2;for(let i=0;i<=8;i++){const a=i/8*Math.PI,b0=(i+1)/8*Math.PI,b1=(i-1)/8*Math.PI;[b0,b1].forEach(e=>{if(e<0||e>Math.PI+.01)return;x.beginPath();x.moveTo(rx+Math.cos(a)*ra,ry+Math.sin(a)*rb);x.lineTo(rx+Math.cos(e)*nb,ry+nl+Math.sin(e)*rb*.6);x.stroke()})}
   x.strokeStyle='#ff5a2a';x.lineWidth=.07*rf;x.beginPath();x.ellipse(rx,ry,ra,rb,0,0,Math.PI);x.stroke();balls.filter(front).sort((a,b)=>b.z-a.z).forEach(ball);
   /* 손에 든 공 */
   if(ready){const o=drag?{x:cl((drag.x-drag.x0)/H*1.2,-.5,.5),y:.75+cl((drag.y0-drag.y)/H*1.2,-.1,.45)}:{x:0,y:.75+Math.sin(G.t*3)*.02};ball({x:o.x,y:o.y,z:0,r:0});if(G.run&&!drag&&!shots){x.globalAlpha=.5+.4*Math.sin(G.t*5);x.fillStyle='#fff';x.font=`700 20px ${F}`;x.textAlign='center';x.fillText('위로 쓸어 올리세요',W/2,H*.7);x.globalAlpha=1}}
   fx.forEach(f=>{f.t+=dt;const [a,c]=P(G,f.x,HY+.5+f.t*.7,HZ);x.globalAlpha=cl(1.6-f.t*1.5,0,1);x.textAlign='center';x.lineJoin='round';x.strokeStyle='rgba(30,16,40,.8)';x.lineWidth=6;x.fillStyle='#ffe14a';x.font=`700 38px ${F}`;x.strokeText(f.s,a,c);x.fillText(f.s,a,c);x.fillStyle='#fff';x.font=`700 20px ${F}`;x.strokeText(f.m,a,c+32);x.fillText(f.m,a,c+32);x.globalAlpha=1});fx=fx.filter(f=>f.t<1.1);
   if(streak>1&&G.run){x.textAlign='center';x.fillStyle='#ffd23f';x.font=`700 18px ${F}`;x.fillText(streak+'번 연속',W/2,H*.965)}}});
 const cv=G.cv,pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.onpointerdown=e=>{e.preventDefault();au();if(!G.run)return;const [a,b]=pt(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}drag={x0:a,y0:b,x:a,y:b}};
 cv.onpointermove=e=>{if(!drag)return;[drag.x,drag.y]=pt(e)};
 cv.onpointercancel=()=>drag=null;
 cv.onpointerup=e=>{if(!drag)return;[drag.x,drag.y]=pt(e);const dx=drag.x-drag.x0,dy=drag.y0-drag.y,L=dy/G.H;drag=null;if(L<.05)return;
  /* 쓸어 올린 방향을 골대 높이까지 이은 곳을 겨눠요. 골대 가까이면 조금 도와줘요 */
  const [,sy]=P(G,0,.75,0),[,ry,rf]=P(G,0,HY,HZ);let tx=cl(dx/dy*(sy-ry)/rf,-2.4,2.4);const m=tx-hx;if(Math.abs(m)<.75)tx=hx+m*.42;const d=L-.36,e2=Math.abs(d)<.17?d*.35:Math.sign(d)*(.06+(Math.abs(d)-.17)*2.2);toss(G,tx,cl(e2,-.7,.7))};
 D._hoop={G,toss:(a,b)=>toss(G,a,b),hx:()=>hx}};

/* ================= 풍선 터뜨리기 ================= */
D.openPop=()=>{const COL=['#ff5a6e','#ff9f3a','#ffd23f','#56c97a','#4fb4f0','#9b7bf0','#ff8fc8'];let bs,bits,fx,next,n,combo,ct,taps;
 const G=frame('popOv',{name:'풍선 터뜨리기',time:40,best:'popBest',how:'떠오르는 풍선을 손가락으로 톡톡 누르면 펑 하고 터져요. 작은 풍선은 2점, 금색 별 풍선은 5점이에요. 소리를 켜고 해 보세요.',
  start(){bs=[];bits=[];fx=[];next=0;n=0;combo=0;ct=0;taps=0},sum:()=>`풍선 ${n}개를 터뜨렸어요`,
  draw(G,dt){const x=G.x,W=G.W,H=G.H,U=Math.min(W,H*.8);let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7cc8f5');g.addColorStop(1,'#fbe6f0');x.fillStyle=g;x.fillRect(0,0,W,H);
   x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<5;i++){const a=((i*.27+G.t*.012)%1.3-.15)*W,b=H*(.14+.17*(i*.37%1)*2),r=U*.055;[[0,0,1],[1.1,.2,.8],[-1.1,.25,.75],[.3,-.5,.8]].forEach(([p,q,s])=>{x.beginPath();x.arc(a+p*r,b+q*r,r*s,0,7);x.fill()})}
   if(G.run){next-=dt;if(next<=0){const k=1-G.left/40;next=rnd(.2,.42)*(1.15-k*.45);const gold=Math.random()<.07,sm=!gold&&Math.random()<.24,r=U*(gold?.075:sm?.062:rnd(.088,.115));bs.push({x:rnd(r*1.1,W-r*1.1),y:H+r*1.4,r,v:H*rnd(.17,.25)*(1+k*.75)*(sm?1.25:1),c:gold?'#ffc83a':COL[Math.random()*COL.length|0],p:gold?5:sm?2:1,gold,w:rnd(0,6),s:rnd(.6,1.4)})}}
   ct-=dt;if(ct<=0)combo=0;
   bs.forEach(b=>{b.y-=b.v*dt;b.w+=dt*b.s;b.dx=Math.sin(b.w*1.7)*b.r*.28;const a=b.x+b.dx,q=b.y,r=b.r;x.strokeStyle='rgba(90,80,110,.55)';x.lineWidth=2;x.beginPath();x.moveTo(a,q+r*1.18);x.quadraticCurveTo(a+Math.sin(b.w*3)*r*.3,q+r*1.8,a-Math.sin(b.w*2)*r*.2,q+r*2.4);x.stroke();
    x.fillStyle=b.c;x.beginPath();x.moveTo(a-r*.13,q+r*1.22);x.lineTo(a+r*.13,q+r*1.22);x.lineTo(a,q+r*1.02);x.fill();x.beginPath();x.moveTo(a,q+r*1.12);x.bezierCurveTo(a-r*.75,q+r*.75,a-r,q+r*.2,a-r,q-r*.12);x.bezierCurveTo(a-r,q-r*.75,a-r*.5,q-r*1.06,a,q-r*1.06);x.bezierCurveTo(a+r*.5,q-r*1.06,a+r,q-r*.75,a+r,q-r*.12);x.bezierCurveTo(a+r,q+r*.2,a+r*.75,q+r*.75,a,q+r*1.12);x.fill();
    const s=x.createRadialGradient(a-r*.35,q-r*.45,r*.05,a,q,r*1.15);s.addColorStop(0,'rgba(255,255,255,.6)');s.addColorStop(.35,'rgba(255,255,255,.08)');s.addColorStop(1,'rgba(40,10,50,.24)');x.fillStyle=s;x.fill();
    if(b.gold){x.fillStyle='#fff6d0';x.beginPath();for(let i=0;i<10;i++){const e=i*Math.PI/5-Math.PI/2,d=i%2?r*.2:r*.46;x.lineTo(a+Math.cos(e)*d,q+Math.sin(e)*d)}x.fill()}});bs=bs.filter(b=>b.y>-b.r*2.6);
   bits.forEach(b=>{b.t+=dt;b.vy+=H*1.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;x.save();x.globalAlpha=cl(1.5-b.t*2,0,1);x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle=b.c;x.beginPath();x.moveTo(-b.s,-b.s*.4);x.quadraticCurveTo(0,-b.s,b.s,-b.s*.2);x.quadraticCurveTo(b.s*.3,b.s*.5,-b.s*.6,b.s*.6);x.fill();x.restore()});bits=bits.filter(b=>b.t<.75);
   fx.forEach(f=>{f.t+=dt;if(f.t<.12){x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';for(let i=0;i<9;i++){const a=i*.698,r0=f.r*(.5+f.t*5),r1=f.r*(.9+f.t*7);x.beginPath();x.moveTo(f.x+Math.cos(a)*r0,f.y+Math.sin(a)*r0);x.lineTo(f.x+Math.cos(a)*r1,f.y+Math.sin(a)*r1);x.stroke()}}x.globalAlpha=cl(1.5-f.t*2,0,1);x.textAlign='center';x.textBaseline='middle';x.font=`700 ${f.g?40:30}px ${F}`;x.lineWidth=6;x.lineJoin='round';x.strokeStyle='rgba(60,30,80,.7)';x.fillStyle=f.g?'#ffe14a':'#fff';x.strokeText(f.s,f.x,f.y-f.t*60);x.fillText(f.s,f.x,f.y-f.t*60);x.globalAlpha=1});fx=fx.filter(f=>f.t<.75);
   if(combo>=5){x.textAlign='center';x.textBaseline='middle';x.font=`700 24px ${F}`;x.lineWidth=6;x.strokeStyle='rgba(120,40,90,.85)';x.fillStyle='#fff';x.strokeText(combo+'개 연속!',W/2,H*.95);x.fillText(combo+'개 연속!',W/2,H*.95)}}});
 const burst=b=>{const a=b.x+b.dx;SND.pop(cl(b.r/(Math.min(G.W,G.H*.8)*.115),0,1));if(b.gold)SND.gold();n++;combo++;ct=1.1;const p=b.p+(combo%10===0?5:0);G.add(p);fx.push({x:a,y:b.y,r:b.r,t:0,s:'+'+p,g:b.gold||combo%10===0});for(let i=0;i<13;i++){const e=rnd(0,6.28),v=G.H*rnd(.25,.75);bits.push({x:a+Math.cos(e)*b.r*.5,y:b.y+Math.sin(e)*b.r*.5,vx:Math.cos(e)*v,vy:Math.sin(e)*v-G.H*.15,a:e,va:rnd(-12,12),s:b.r*rnd(.14,.3),c:b.c,t:0})}if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}};
 const hit=(a,q)=>{for(let i=bs.length-1;i>=0;i--){const b=bs[i],m=Math.max(b.r*1.12,30);if(Math.hypot(a-b.x-(b.dx||0),(q-b.y)*.92)<m){bs.splice(i,1);burst(b);return true}}return false};
 G.cv.onpointerdown=e=>{e.preventDefault();au();if(!G.run)return;const r=G.cv.getBoundingClientRect();if(!hit(e.clientX-r.left,e.clientY-r.top)){SND.miss();combo=0}};
 D._pop={G,bs:()=>bs}};
})();
