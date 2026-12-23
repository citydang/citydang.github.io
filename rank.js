/* 도심당 · 다트·농구 순위와 명예의 전당, 물고기 최고 기록
   이름을 받지 않고, 정해진 낱말로 만든 별명과 점수만 서버에 올려요 (supabase/ranks.sql). 서버가 준비되기 전에는 '준비 중'으로 보여요 */
(()=>{
const R=window.DSD_RANK={ok:null,pos:{},rows:{},fish:null},Z=window.DSD_DRESS,F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif',K='chapel.rk';
const A='씩씩한 다정한 반가운 포근한 용감한 느긋한 부지런한 상냥한 든든한 따뜻한 환한 싱그러운 명랑한 차분한 슬기로운 재빠른 고마운 산뜻한 듬직한 해맑은 신나는 정다운 똑똑한 푸른 빛나는 귀여운 힘찬 맑은 기쁜 소중한'.split(' '),B='양 아기양 목동 병아리 토끼 고양이 다람쥐 참새 비둘기 사슴 오리 거북이 부엉이 고래 돌고래 펭귄 강아지 꿀벌 나비 무당벌레 해바라기 민들레 도토리 감귤 단호박 별 달 구름 등불 종'.split(' ');
const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(v=>v.toString(16).padStart(2,'0')).join('');return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5')};
const roll=()=>({a:Math.random()*30|0,b:Math.random()*30|0,c:1+Math.random()*99|0}),int=(v,m,x)=>Number.isInteger(v)&&v>=m&&v<=x;
const id=()=>{let d=null;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}if(!d||!/^[0-9a-f-]{36}$/.test(d.id||'')||!int(d.a,0,29)||!int(d.b,0,29)||!int(d.c,1,99)){d={id:uuid(),...roll()};save(d)}return d},save=d=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}};
R.nick=q=>`${A[q.a]||A[0]} ${B[q.b]||B[0]} ${q.c}`;R.me=()=>R.nick(id());
const GN=R.GN={dart:'다트',hoop:'농구'};
/* 서버에 표가 아직 없으면 조용히 쉬었다가 10분 뒤 다시 봐요 */
let rest=0;const rpc=async(f,p)=>{const db=window.DSD_DB;if(!db||Date.now()<rest)return null;try{const {data,error}=await db.rpc(f,p);if(error){if(/PGRST202|42883|404/.test(error.code||'')||/could not find/i.test(error.message||'')){R.ok=false;rest=Date.now()+6e5}return null}R.ok=true;return data==null?true:data}catch(e){return null}};
/* 순위 안에 있는 동안만 켤 수 있는 바닥후광 */
const LP='chapel.rkpos';try{const o=JSON.parse(localStorage.getItem(LP));if(o&&Date.now()-o.t<864e5)R.pos={dart:o.dart|0,hoop:o.hoop|0}}catch(e){}
const setPos=(g,p)=>{R.pos[g]=p|0;try{localStorage.setItem(LP,JSON.stringify({...R.pos,t:Date.now()}))}catch(e){}if(window.DSD&&DSD.saveAcc)DSD.saveAcc(DSD.accState())};
R.auras=()=>['dart','hoop'].map(g=>{const t=Z.tier(R.pos[g]);return t?'a-'+g+t:''}).filter(Boolean);
R.boot=async()=>{const l=await rpc('rank_mine',{p_pid:id().id});if(Array.isArray(l))['dart','hoop'].forEach(g=>{const q=l.find(o=>o.game===g);setPos(g,q?q.pos:0)})};
setTimeout(()=>R.boot(),6000);
const clean=l=>(Array.isArray(l)?l:[]).map(q=>({pos:q.pos|0,id:+q.id||0,a:q.a|0,b:q.b|0,c:q.c|0,score:q.score|0,me:!!q.me})).filter(q=>q.pos>0);
R.load=async(g,force)=>{const o=R.rows[g];if(!force&&o&&Date.now()-o.t<45000)return o.l;const l=await rpc('rank_top',{p_game:g,p_pid:id().id});if(!Array.isArray(l))return o?o.l:null;const c=clean(l);R.rows[g]={t:Date.now(),l:c};const m=c.find(q=>q.me);setPos(g,m?m.pos:0);if(R.paint)R.paint(g,c);return c};
R.submit=async(g,score)=>{if(!(score>0))return null;const d=id(),p=await rpc('rank_put',{p_game:g,p_pid:d.id,p_a:d.a,p_b:d.b,p_c:d.c,p_score:score});if(typeof p!=='number')return null;const was=Z.tier(R.pos[g]);setPos(g,p);const t=Z.tier(p);R.load(g,true);return{pos:p,up:t&&(!was||t<was)?t:0}};
/* ---------- 벽에 거는 명예의 전당 그림 ---------- */
const TC=['','#ffd84a','#cfe2f5','#e09a5c'],rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
R.draw=(x,w,h,g,l)=>{const c=g==='dart'?'#ff6f9f':'#ff9a4a',bg=x.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#241b45');bg.addColorStop(1,'#14102a');x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle='#d9ad55';x.lineWidth=16;x.strokeRect(10,10,w-20,h-20);x.strokeStyle=c;x.lineWidth=4;x.strokeRect(28,28,w-56,h-56);
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffe6a8';x.font=`700 74px ${FB}`;x.fillText(GN[g]+' 명예의 전당',w/2,88);
 const T=[...(l||[]).filter(q=>q.pos<=30)],at=p=>T.find(q=>q.pos===p),fit=(t,m,f)=>{do{x.font=`700 ${f}px ${F}`;f-=2}while(x.measureText(t).width>m&&f>14)};
 [[2,-1],[1,0],[3,1]].forEach(([p,s])=>{const q=at(p),W=(w-150)/3,X=w/2+s*(W+20),Y=p===1?146:166,H=p===1?178:150;x.fillStyle='rgba(255,216,74,.13)';rr(x,X-W/2,Y,W,H,18);x.fill();x.strokeStyle='#ffd84a';x.lineWidth=p===1?6:3;x.stroke();x.fillStyle='#ffd84a';x.font=`700 ${p===1?54:44}px ${F}`;x.fillText(p+'등',X,Y+36);x.fillStyle=q?'#fff':'#8f88ad';fit(q?R.nick(q):'자리가 비었어요',W-30,p===1?44:36);x.fillText(q?R.nick(q):'자리가 비었어요',X,Y+H*.55);if(q){x.fillStyle='#ffe9a8';x.font=`700 ${p===1?42:34}px ${F}`;x.fillText(q.score+'점',X,Y+H*.83)}});
 const row=(p,X,Y,W,H,f)=>{const q=at(p),t=Z.tier(p);x.fillStyle=t===2?'rgba(207,226,245,.12)':'rgba(224,154,92,.1)';rr(x,X,Y,W,H-5,9);x.fill();x.textAlign='left';x.fillStyle=TC[t];x.font=`700 ${f}px ${F}`;x.fillText(p+'',X+12,Y+H/2-1);x.fillStyle=q?'#fff':'#6d678c';fit(q?R.nick(q):'—',W-f*4.6,f);x.fillText(q?R.nick(q):'—',X+f*1.9,Y+H/2-1);if(q){x.textAlign='right';x.fillStyle='#ffe9a8';x.font=`700 ${f}px ${F}`;x.fillText(q.score,X+W-12,Y+H/2-1)}x.textAlign='center'};
 /* 4~10등은 왼쪽 한 줄, 11~30등은 오른쪽 두 줄 */
 const Y0=392,L=(w-120)*.36,M=(w-120)*.31;x.fillStyle=TC[2];x.font=`700 30px ${F}`;x.fillText('4~10등',50+L/2,Y0-26);x.fillStyle=TC[3];x.fillText('11~30등',60+L+M+6,Y0-26);const hh=h-Y0-46;for(let i=0;i<7;i++)row(4+i,50,Y0+i*hh/7,L,hh/7,32);for(let i=0;i<20;i++)row(11+i,60+L+(i/10|0)*(M+10),Y0+(i%10)*hh/10,M,hh/10,25);
 if(!T.length){x.fillStyle='rgba(16,12,34,.72)';rr(x,w*.18,h*.55,w*.64,110,22);x.fill();x.fillStyle='#fff';x.font=`700 42px ${F}`;x.fillText(R.ok===true?'첫 번째 기록의 주인공을 기다려요':'순위를 준비하고 있어요',w/2,h*.55+56)}};
/* ---------- 크게 보기 ---------- */
const css=document.createElement('style');css.textContent=`
.hof{flex:1;overflow:auto;padding:calc(66px + env(safe-area-inset-top)) 14px 24px}.hof>div{max-width:560px;margin:0 auto;display:grid;gap:10px}.hof h3{font-size:24px;text-align:center}.hof .ht{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hof .ht .chip{min-height:46px;font-size:16px}
.hof .hm{background:#1f2a44;border:1px solid #f2c46d;border-radius:16px;padding:11px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:15px}.hof .hm b{color:#fff;font-size:17px}.hof .hm button{margin-left:auto}
.hof .tl{margin:8px 0 0;font:700 16px ${F};display:flex;align-items:center;gap:8px}.hof .tl canvas{width:46px;height:46px}.hof .tl small{font-weight:400;font-size:13px;color:#cfc9ba}
.hof ol{list-style:none;margin:0;padding:0;display:grid;gap:5px}.hof li{display:flex;align-items:center;gap:10px;min-height:42px;padding:0 12px;border-radius:12px;background:#1a2338;font-size:16px}.hof li i{font:700 17px ${F};min-width:32px}.hof li span{flex:1;min-width:0}.hof li b{color:#ffe9a8;font-variant-numeric:tabular-nums}.hof li.me{outline:2px solid #f2c46d;background:#2c3a5c}.hof li.no{color:#7f7a90}.hof li button{border:0;border-radius:9px;background:#5a2430;color:#ffd9dc;min-height:34px;padding:0 10px;font:13px ${F}}`;document.head.append(css);
const disc=a=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.translate(80,80);x.scale(.31,.31);Z.disc(x,a);return c};
R.open=g=>{let el=document.getElementById('hofOv');if(!el){el=document.createElement('div');el.id='hofOv';el.className='ov';(document.getElementById('app')||document.body).append(el)}el.style.zIndex=15;el.style.background='rgba(8,11,20,.97)';el.hidden=false;
 el.innerHTML='<button class="exit" type="button"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>나가기</button><div class="hof"><div></div></div>';el.querySelector('.exit').onclick=()=>{el.hidden=true;el.innerHTML=''};const box=el.querySelector('.hof>div');
 const mk=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
 const render=(l,wait)=>{box.innerHTML='';box.append(mk('h3','',GN[g]+' 명예의 전당'));const tb=mk('div','ht');['dart','hoop'].forEach(k=>{const b=mk('button','chip',GN[k]);b.setAttribute('aria-pressed',k===g);b.onclick=()=>{g=k;go()};tb.append(b)});box.append(tb);
  const me=(l||[]).find(q=>q.me),h=mk('div','hm');h.append(mk('span','','내 별명'),mk('b','',R.me()),mk('span','',me?`${me.pos}등 · ${me.score}점`:'아직 기록이 없어요'));const n=mk('button','chip','별명 바꾸기');n.onclick=async()=>{const d={...id(),...roll()};save(d);render(l);await rpc('rank_name',{p_pid:d.id,p_a:d.a,p_b:d.b,p_c:d.c});R.fish=null;if(l&&me)render(await R.load(g,true))};h.append(n);box.append(h);
  if(!l)box.append(mk('p','mt',wait?'순위를 불러오고 있어요…':R.ok===false?'순위 서버를 준비하고 있어요. 준비되면 지금까지의 최고 점수부터 올라가요.':'지금은 순위를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.'));
  [[1,1,3],[2,4,10],[3,11,30]].forEach(([t,a,b])=>{const h4=mk('div','tl');h4.style.color=TC[t];const s=mk('div','',`${a}~${b}등`);s.append(document.createElement('br'),mk('small','',Z.AURAS['a-'+g+t].n+'을 켤 수 있어요'));h4.append(disc('a-'+g+t),s);box.append(h4);const ol=mk('ol');for(let p=a;p<=b;p++){const q=(l||[]).find(v=>v.pos===p);if(!q){if(t===3)break;}const li=mk('li',q?q.me?'me':'':'no'),i=mk('i','',p);i.style.color=TC[t];li.append(i,mk('span','',q?R.nick(q):'비어 있어요'));if(q){li.append(mk('b','',q.score+'점'));if(window.DSD_ALL){const d=mk('button','','삭제');d.onclick=async()=>{if(d.textContent==='삭제'){d.textContent='정말 삭제';return}await rpc('rank_del',{p_id:q.id});render(await R.load(g,true))};li.append(d)}}ol.append(li)}if(ol.children.length)box.append(ol);else box.append(mk('p','mt','아직 아무도 없어요. 30등 안에 들면 이곳에 별명이 올라가요.'))})};
 const go=async()=>{const k=g;render(R.rows[g]&&R.rows[g].l,true);if(!me0[g]){me0[g]=1;const b=DSD.LS.get(g+'Best',0)|0;if(b)await R.submit(g,b)}const l=await R.load(g);if(k===g&&!el.hidden)render(l)};go()};
const me0={};
/* 낚시 최고 기록: 낚시한 뒤 잠시 모았다가 서버 기록보다 큰 것만 올려요 */
let ft=0;R.fishSoon=()=>{clearTimeout(ft);ft=setTimeout(()=>R.fishSync().catch(()=>{}),15000)};
R.fishSync=async()=>{const s=DSD_FISH._t.load().s,o={};Object.keys(s).forEach(i=>{const q=R.fish&&R.fish[i];if(s[i].cm>0&&(!q||s[i].cm>q.cm))o[i]=s[i].cm});const d=id();if(Object.keys(o).length)await rpc('fish_put',{p_pid:d.id,p_a:d.a,p_b:d.b,p_c:d.c,p_list:o});const l=await rpc('fish_top',{p_pid:d.id});if(Array.isArray(l)){R.fish={};l.forEach(q=>{R.fish[q.fish|0]={cm:+q.cm||0,a:q.a|0,b:q.b|0,c:q.c|0,me:!!q.me}})}return R.fish};
})();
