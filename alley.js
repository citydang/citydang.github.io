/* 도심당 · 도심 골목 — 내 양 꾸미기 · 소품 뽑기 · 네컷사진
   모두 무료. 결제·후원과 연결하지 않아요. 소품과 꾸미기 정보는 이 기기(브라우저)에만 저장돼요. */
(function(){
'use strict';
const D=window.DSD;if(!D)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const F='"Gowun Dodum",sans-serif',FB='"Gowun Batang",serif';
const Z=window.DSD_DRESS,SETS=D.SETS,AURAS=D.AURAS,SIDS=Object.keys(SETS),AIDS=Object.keys(AURAS),shownIds=own=>SIDS.filter(i=>!SETS[i].g||own.includes(i)||DSD_COUTURE.onSale(i)); /* 끝난 시즌의 옷은 가진 것만 보여요 */

/* ---------- 공통 오버레이 ---------- */
const css=document.createElement('style');css.textContent=`
.ov{position:absolute;inset:0;z-index:12;background:rgba(251,240,218,.985);display:flex;color:#4a3020;font-family:${F}}
.ov[hidden]{display:none}
.ov .stage{flex:1;min-width:0;display:grid;place-items:center;padding:10px;position:relative}
.ov .side2{width:min(300px,42vw);background:#fbf2e0;border-left:1px solid rgba(168,112,62,.41);padding:12px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.ov h3{margin:0;color:#94561c;font:700 20px/1.2 ${FB}}
.ov .exit{position:absolute;top:calc(8px + env(safe-area-inset-top));left:calc(10px + env(safe-area-inset-left));z-index:8;display:flex;align-items:center;gap:4px;min-height:48px;padding:0 20px 0 12px;border:0;border-radius:24px;background:#f2c46d;color:#1d1f23;font:700 17px ${F};box-shadow:0 3px 10px rgba(0,0,0,.35)}
#boothOv .stage,#dressOv .stage{padding-top:calc(64px + env(safe-area-inset-top))}
.ov .mt{color:#765d47;font-size:13px;line-height:1.5;margin:0}
.ov .row{display:flex;flex-wrap:wrap;gap:6px}
.ov .chip{border:1px solid rgba(168,112,62,.47);background:#fffaf0;color:#4a3020;border-radius:12px;padding:8px 10px;font:14px ${F};min-height:40px}
.ov .chip[aria-pressed=true]{background:#f2c46d;color:#1d1f23;border-color:#a8703e;font-weight:700}
.ov .chip:disabled{opacity:.4}
.ov .big{border:0;border-radius:14px;padding:12px 14px;font:700 16px ${F};background:#f2c46d;color:#1d1f23;min-height:48px}
.ov .big.sub{background:#fff6e4;color:#4a3020;font-weight:400}
.ov canvas{max-width:100%;max-height:100%;border-radius:12px;touch-action:none}
.ov .bagb{position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));z-index:3;min-height:48px;padding:0 16px;border:2px solid #a8703e;border-radius:24px;background:#fffaf0;color:#94561c;font:700 15px ${F}}
.play{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:calc(64px + env(safe-area-inset-top)) 10px calc(8px + env(safe-area-inset-bottom))}
.play .tabs{display:flex;gap:6px}.play .tabs .chip{padding:8px 12px;white-space:nowrap}.play .say{margin:0;color:#94561c;font:700 16px/1.35 ${F};text-align:center;min-height:22px}.play .foot{text-align:center}
.mach{flex:1;min-height:0;width:min(100%,560px);max-height:720px;display:grid;grid-template:"g g" minmax(0,1fr) "p a" auto / 1fr 1fr;gap:10px;padding:10px;border-radius:22px;box-sizing:border-box;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18)}
.mach .glass{grid-area:g;min-width:0;min-height:0;display:grid;place-items:center;overflow:hidden}.mach canvas{max-width:none;max-height:none;border-radius:14px;cursor:pointer}
.mach .pad{grid-area:p;justify-self:center;align-self:center;display:grid;grid-template:". u ." 52px "l d r" 52px / 52px 52px 52px;gap:6px}.mach .pad.none{visibility:hidden}.mach .pad.lr button:nth-child(1),.mach .pad.lr button:nth-child(3){visibility:hidden}
.mach .pad button{border:0;border-radius:14px;background:#fffaf0;color:#94561c;font:700 21px ${F};padding:0;touch-action:none;-webkit-user-select:none;user-select:none;box-shadow:0 4px 0 rgba(0,0,0,.35)}.mach .pad button:active{transform:translateY(3px);box-shadow:none}
.mach{background-image:linear-gradient(rgba(255,244,222,.34),rgba(255,236,205,.12))}.mach .act span{background:#fff6e2;border:2px solid #a8743f;border-radius:10px;padding:2px 9px}
.mach .act{grid-area:a;justify-self:center;align-self:center;display:grid;gap:6px;justify-items:center;color:#4a3020;font:700 15px ${F}}
.mach .act button{width:92px;height:92px;border-radius:50%;border:5px solid #fff;background:#d8332f;color:#fff;font:700 19px ${F};box-shadow:0 5px 0 rgba(0,0,0,.35)}.mach .act button:disabled{opacity:.55}
.turn{position:absolute;left:10px;right:10px;bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;pointer-events:none;text-align:center;font-size:14px}.turn button{pointer-events:auto;width:48px;height:48px;border:0;border-radius:50%;background:#fffaf0;color:#94561c;font-size:22px;flex:none}.turn span{background:rgba(255,248,234,.93);padding:5px 10px;border-radius:12px}
#dPrev{width:min(100%,520px,calc(100vh - 84px));height:auto;aspect-ratio:1;cursor:grab}
.ov .items{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:8px}.ov .item{position:relative;display:grid;justify-items:center;align-content:center;gap:2px;min-height:82px;padding:6px 4px;border:2px solid transparent;border-radius:14px;background:#fffaf0;color:#4a3020;font:13px/1.25 ${F};box-sizing:border-box}
.ov .item[aria-pressed=true]{border-color:#a8703e;background:#fff6e4}.ov .item i{position:absolute;top:4px;right:4px;background:#f2c46d;color:#1d1f23;font:700 11px ${F};border-radius:8px;padding:1px 6px}.ov .item.off{background:#fbf2e0;color:#765d47}.ov .item.sett{min-height:112px}.ov .item.sett span{font-weight:700;font-size:13.5px}.ov .item.sett small{font-size:11.5px;line-height:1.3;color:#765d47;word-break:keep-all}.ov .item.sett small:empty{display:none}.ov .item.sett.off canvas{filter:grayscale(.85);opacity:.5}.ov .item.lux{background:linear-gradient(#fff6e4,#fbf2e0);border-color:rgba(168,112,62,.74)}.ov .item.lux canvas{background:none}.ov .item.lux.off canvas{filter:none;opacity:.8}.ov .item em{font:700 28px ${F};color:#4a5672}.ov .item canvas{border-radius:12px;background:#dfe7f3}
.bag{flex:1;overflow:auto;padding:calc(66px + env(safe-area-inset-top)) 16px 24px;display:flex;flex-direction:column;gap:8px}.bag>*{width:100%;max-width:760px;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box;flex:none}.bag h4{margin:8px 0 0;color:#94561c;font:700 16px ${F}}.bag h3 b{color:#4a3020}#bagOv{z-index:14;background:#fdf4e1}#clawOv{background:rgba(251,240,218,.985)}
.wl{columns:170px;column-gap:12px}.wl figure{margin:0 0 12px;break-inside:avoid;background:#fff;border-radius:10px;padding:6px;display:grid;gap:6px;color:#3a3440}.wl img{width:100%;display:block;border-radius:6px}.wl figcaption{font-size:13px;text-align:center}
#toast{z-index:40!important}
@media (orientation:landscape) and (max-height:560px){.play .tabs{position:absolute;top:12px;left:50%;transform:translateX(-50%)}.play .foot{display:none}.mach{width:min(100%,860px);grid-template:"p g a" minmax(0,1fr) / 172px minmax(0,1fr) 122px}}
.ov .thumbs.four{grid-template-columns:repeat(4,1fr)}.ov .row.two{display:grid;grid-template-columns:1fr 1fr}
.ov .shr{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ov .shr .big:first-child{grid-column:1/-1}.ov .big.ig{background:#c8327e;color:#fff}.ov .big.kk{background:#fee500;color:#191600}
.ov .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s}
.ov .thumbs{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.ov .thumbs button{border:2px solid transparent;border-radius:10px;padding:0;background:#fffaf0;overflow:hidden;color:#4a3020;font:12px ${F}}
.ov .thumbs button[aria-pressed=true]{border-color:#a8703e}
.ov .thumbs canvas{display:block;width:100%;height:auto;border-radius:0}
.ov .res{position:absolute;inset:0;background:rgba(255,248,234,.93);display:grid;place-items:center;z-index:4}
.ov .res .card{background:#fbf2e0;border:1px solid rgba(168,112,62,.54);border-radius:18px;padding:16px;max-width:min(420px,92%);text-align:center;display:grid;gap:10px}
.ov .res{overflow:auto;place-items:start}.ov .res .card{margin:auto}
.ov .res img{max-width:100%;max-height:46vh;border-radius:10px;margin:0 auto;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}
.ov .bcv{width:min(100%,720px,calc((100vh - 78px)*4/3));height:auto;aspect-ratio:4/3}
.ov .edit{display:grid;gap:8px;border-top:1px solid rgba(168,112,62,.27);padding-top:8px}
.ov .sl{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:8px;font-size:14px}.ov .sl input{width:100%;min-height:32px;accent-color:#c07a3a}
.ov textarea{width:100%;box-sizing:border-box;resize:none;border-radius:10px;border:1px solid rgba(168,112,62,.61);background:#fff9ec;color:#4a3020;font:16px/1.4 ${F};padding:8px 10px;-webkit-user-select:text;user-select:text}
.ov .dot{width:36px;height:36px;border-radius:50%;border:2px solid rgba(168,112,62,.35);flex:none;padding:0;min-height:0}.ov .dot[aria-pressed=true]{outline:3px solid #a8703e;outline-offset:2px}
@media (max-width:640px) and (orientation:portrait){.ov{flex-direction:column}.ov .bcv{width:min(100%,calc((50vh - 78px)*4/3))}#dPrev{width:min(100%,calc(52vh - 80px))}.ov .side2{width:auto;border-left:0;border-top:1px solid rgba(168,112,62,.41);max-height:48%}}
`;document.head.appendChild(css);
function overlay(id){let el=$(id);if(el)return el;el=document.createElement('div');el.id=id;el.className='ov';el.hidden=true;($('app')||document.body).appendChild(el);return el}
function close(el){el.hidden=true;el.innerHTML=''}

/* ---------- 셋트·후광 그림 (내 양이 입은 모습을 찍어서 사용) ---------- */
const picC={};function pic(id){const k=id+'|'+D.me().wool;if(picC[k])return picC[k];const au=!!AURAS[id],im=lambShot({pose:'idle',size:440,ang:au?.5:-.4,wear:au?{set:'',aura:id}:{set:id,aura:''},floor:au,near:!au}),c=document.createElement('canvas');c.width=c.height=220;if(SETS[id]&&SETS[id].g)c.getContext('2d').drawImage(im,30,30,380,380,0,0,220,220);else c.getContext('2d').drawImage(im,au?48:26,au?62:20,au?344:388,au?344:388,0,0,220,220);return picC[k]=c}
D.shot=o=>lambShot(o);D.picCanvas=(...a)=>picCanvas(...a);D.setPic=id=>pic(id).toDataURL();
const picCanvas=(id,sz,now)=>{const c=document.createElement('canvas');c.width=c.height=220;c.style.width=c.style.height=sz+'px';const go=()=>c.getContext('2d').drawImage(pic(id),0,0);if(now||picC[id+'|'+D.me().wool])go();else PQ.push([c,go])&&PQ.length===1&&requestAnimationFrame(pump);return c};
/* 목록 그림은 한 장면에 두 장씩 천천히 만들어 버벅이지 않게 해요 */
const PQ=[];function pump(){for(let i=0;i<2&&PQ.length;i++){const [c,go]=PQ[0];if(c.isConnected)go();PQ.shift()}if(PQ.length)requestAnimationFrame(pump)}
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const btn=(cls,text,fn,on)=>{const b=mk('button',cls,text);if(on!=null)b.setAttribute('aria-pressed',on);b.onclick=fn;return b};
const EXIT='<button class="exit" type="button"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>나가기</button>';

/* ---------- 양 사진 (소품 반영) ---------- */
let R3=null;
function r3(){if(R3)return;const T=D.T,cv=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);
 const sc=new T.Scene();sc.add(new T.HemisphereLight('#ffffff','#9aa4b8',.95));const dl=new T.DirectionalLight('#fff4e0',.75);dl.position.set(2,4,5);sc.add(dl);R3={r,sc,cam:new T.PerspectiveCamera(32,1,.1,50),L:null,wool:null}}
function lambShot(o){const size=o.size||600;r3();
 const me=D.me();if(!R3.L||R3.wool!==me.wool){if(R3.L)R3.sc.remove(R3.L.g);R3.L=D.makeLamb(R3.sc,me.wool,true);R3.wool=me.wool;R3.L.lab.visible=false;R3.L.accSig=null}
 const L=R3.L,q0=o.wear||D.accWear(),w=o.floor?q0:{set:q0.set,aura:''};if(L.accSig!==D.accSig(w))D.applyAcc(L,w);
 const p=o.pose||'hello',act=p==='pray'?'pray':p==='sit'?'sit':'idle';
 L.x=0;L.z=0;L.y=p==='jump'?.45:0;L.r=o.ang==null?-.35:o.ang;
 D.poseLamb(L,{act,nick:'',seated:p==='sit'},o.t||1.3);L.lab.visible=false;L.bub.visible=false;L.glow.material.opacity=p==='pray'?.5:0;
 L.head.rotation.set(p==='pray'?.35:0,0,p==='hello'?.22:p==='heart'?-.18:p==='wink'?.12:0);
 L.eyes.forEach((e,i)=>e.scale.y=(p==='wink'&&i===1)?.008:.04);
 L.legs.forEach((lg,i)=>{lg.rotation.x=p==='jump'?(i<2?-.5:.5):0});
 R3.r.setSize(size,size,false);const cam=R3.cam;const cu=w.set&&SETS[w.set]&&SETS[w.set].g;if(o.floor&&cu){cam.position.set(0,3.7,8.4);cam.lookAt(0,1,0)}else if(o.couture||cu){cam.position.set(0,1.95,o.dist||6.9);cam.lookAt(0,o.ly||1.02,0)}else if(o.floor){cam.position.set(0,3.6,6.9);cam.lookAt(0,.86,0)}else{cam.position.set(0,o.near?1.45:1.55,o.near?5.3:6.2);cam.lookAt(0,o.near?1.1:1.2,0)}cam.updateMatrixWorld();
 R3.r.setClearColor(0x000000,0);R3.r.render(R3.sc,cam);return R3.r.domElement}
/* 화면에서 누른 곳의 털·얼굴 위치 찾기 */

/* ---------- 내 양 꾸미기: 셋트 하나 + 바닥후광 하나 ---------- */
const howTo=id=>AURAS[id]?AURAS[id].by:SETS[id].g?`${DSD_COUTURE.SEASONS[SETS[id].s].n} · 이삭 ${SETS[id].g.toLocaleString('ko-KR')}`:SETS[id].m?Z.MACH[SETS[id].m].n+' 기계에서 뽑아요':'텃밭 수확으로 받아요';
const tile=(id,has,on,fn,quiet)=>{const o=SETS[id]||AURAS[id],b=btn('item sett'+(has?'':' off')+(o.g?' lux':''),null,fn,has?on:null);b.append(picCanvas(id,76),mk('span','',o.n),mk('small','',has||quiet?'':howTo(id)));if(has&&on)b.append(mk('i','',AURAS[id]?'켜짐':'착용 중'));return b};
D.openDress=(focus)=>{const el=overlay('dressOv');const st=D.accState();let tab=AURAS[focus]?'aura':'set',ang=-.45,alive=true,raf=0;
 el.innerHTML=`${EXIT}<div class="stage"><canvas id="dPrev" width="720" height="720"></canvas><div class="turn"><button id="tL" aria-label="왼쪽으로 돌리기">↺</button><span id="dTip">끌어서 양을 돌려 보세요</span><button id="tR" aria-label="오른쪽으로 돌리기">↻</button></div></div><div class="side2" id="dSide"></div>`;
 el.hidden=false;el.querySelector('.exit').onclick=()=>{alive=false;close(el)};
 const cv=$('dPrev'),side=$('dSide'),save=()=>D.saveAcc(st);
 const wearNow=()=>({set:st.own.includes(st.wear.set)?st.wear.set:'',aura:st.own.includes(st.wear.aura)?st.wear.aura:''});
 const paint=()=>{raf=0;if(!alive)return;const w=wearNow(),im=lambShot({pose:'idle',size:720,ang,wear:w,near:1,floor:!!w.aura}),x=cv.getContext('2d');const g=x.createRadialGradient(360,340,40,360,360,420);g.addColorStop(0,w.aura?'#6b5240':'#fff6e4');g.addColorStop(1,w.aura?'#3a2618':'#e6c899');x.fillStyle=g;x.fillRect(0,0,720,720);if(!w.aura){x.fillStyle='rgba(90,52,20,.3)';x.beginPath();x.ellipse(360,616,170,26,0,0,7);x.fill()}x.drawImage(im,0,0,720,720)};
 const draw=()=>{if(!raf)raf=requestAnimationFrame(paint)};
 let drag=null;cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}drag={x:e.clientX,a:ang}};cv.onpointermove=e=>{if(drag){ang=drag.a+(e.clientX-drag.x)/cv.clientWidth*4;draw()}};cv.onpointerup=cv.onpointercancel=()=>{drag=null};
 $('tL').onclick=()=>{ang-=.6;draw()};$('tR').onclick=()=>{ang+=.6;draw()};
 const render=()=>{side.innerHTML='';const SI=shownIds(st.own),ids=tab==='set'?SI:AIDS,own=ids.filter(i=>st.own.includes(i)),tr=mk('div','row');side.append(mk('h3','','내 양 꾸미기'));if(window.DSD_SAVE){DSD_SAVE.row(side);DSD_SAVE.again=()=>{if(alive)render()}}tr.append(btn('chip',`셋트 ${SI.filter(i=>st.own.includes(i)).length}/${SI.length}`,()=>{tab='set';render()},tab==='set'),btn('chip',`바닥후광 ${AIDS.filter(i=>st.own.includes(i)).length}/${AIDS.length}`,()=>{tab='aura';render()},tab==='aura'));side.append(tr);const wr=mk('div','row');wr.style.gridTemplateColumns='repeat(4,1fr)';wr.style.display='grid';Object.entries(D.WOOL).forEach(([k,w])=>{const b=btn('chip wl','',()=>{D.me().wool=k;D.LS.set('wool',k);const y=side.scrollTop;render();side.scrollTop=y;draw()},D.me().wool===k);b.setAttribute('aria-label',w.n);b.title=w.n;b.innerHTML='<i style="display:block;width:26px;height:26px;margin:auto;border-radius:50%;background:'+w.body+';box-shadow:inset 0 -3px 0 rgba(0,0,0,.15)"></i>';wr.append(b)});side.append(wr);
  const g=mk('div','items'),n=btn('item',tab==='set'?'벗기':'끄기',()=>{st.wear[tab]='';save();render();draw()},!st.wear[tab]);g.append(n);
  own.concat(ids.filter(i=>!own.includes(i))).forEach(id=>{const has=own.includes(id);g.append(tile(id,has,st.wear[tab]===id,()=>{if(!has){D.toast(howTo(id));return}st.wear[tab]=id;save();const y=side.scrollTop;render();side.scrollTop=y;draw()}))});side.append(g);
  if(tab==='set')side.append(btn('big','양장점 구경하기',()=>{alive=false;close(el);D.go('o')}),btn('big sub','셋트 뽑으러 가기',()=>{alive=false;close(el);D.visit('g','w')}));else side.append(btn('big sub','다트·농구 순위 보기',()=>{alive=false;close(el);DSD_RANK.open('dart')}),mk('p','mt','다트와 농구 후광은 순위 안에 있는 동안 켤 수 있어요.'));
  side.append(btn('big sub','네컷사진 찍으러 가기',()=>{alive=false;close(el);D.visit('f','b1')}),mk('p','mt','꾸민 모습은 다른 방문자에게도 보여요. '+(window.DSD_SAVE&&DSD_SAVE.on?'셋트는 계정에 자동으로 저장되고 있어요.':'셋트는 이 기기의 브라우저에만 저장돼서, 방문 기록을 지우거나 기기를 바꾸면 사라져요.')))};
 render();draw()};

/* ---------- 내 셋트 (보관함) ---------- */
D.openBag=()=>{const el=overlay('bagOv');el.innerHTML=`${EXIT}<div class="bag" id="bagIn"></div>`;el.hidden=false;el.querySelector('.exit').onclick=()=>{close(el);if(!$('clawOv')||$('clawOv').hidden)return;if(D.clawRefresh)D.clawRefresh()};
 const box=$('bagIn');const render=()=>{const st=D.accState(),SI=shownIds(st.own);box.innerHTML='';const h=mk('h3','','내 셋트 ');h.append(mk('b','',`${SI.filter(i=>st.own.includes(i)).length} / ${SI.length}`));box.append(h,mk('p','mt','가진 셋트를 누르면 바로 입거나 벗어요.'));
  [['양장점',SI.filter(i=>SETS[i].g).reverse()],...Object.keys(Z.MACH).map(m=>[Z.MACH[m].n+' 기계',Z.of(m)]),['텃밭 수확',SIDS.filter(i=>SETS[i].y)]].forEach(([t,ids])=>{box.append(mk('h4','',`${t} ${ids.filter(id=>st.own.includes(id)).length}/${ids.length}`));const g=mk('div','items');
   ids.forEach(id=>{const has=st.own.includes(id),on=st.wear.set===id;g.append(tile(id,has,on,()=>{if(!has){D.toast(howTo(id));return}st.wear.set=on?'':id;D.saveAcc(st);const y=box.scrollTop;render();box.scrollTop=y},1))});box.append(g)})};
 render()};

/* ---------- 셋트 뽑기 (기계 5대) ---------- */
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function clawDay(){let c=D.LS.get('claw',{d:'',n:0,miss:0});if(c.d!==todayKey())c={d:todayKey(),n:0,miss:0};if(window.DSD_ALL)c.n=0;return c}
const MACH=Z.MACH;
D.openClaw=(part)=>{const el=overlay('clawOv');el.innerHTML=`${EXIT}<button class="bagb" type="button" id="cBag"></button>
 <div class="play"><div class="tabs" id="cTabs"></div><p class="say" id="cSay" role="status"></p>
 <div class="mach" id="cM"><div class="glass" id="cG"><canvas id="cCv" width="720" height="560"></canvas></div>
  <div class="pad" id="cPad"><button data-m="0,-1" style="grid-area:u" aria-label="뒤로">▲</button><button data-m="-1,0" style="grid-area:l" aria-label="왼쪽">◀</button><button data-m="0,1" style="grid-area:d" aria-label="앞으로">▼</button><button data-m="1,0" style="grid-area:r" aria-label="오른쪽">▶</button></div>
  <div class="act"><button id="cDrop" type="button"></button><span id="cLeft"></span></div></div>
 <p class="mt foot">모든 기계를 합쳐 하루 3번 무료예요. 두 번 놓치면 세 번째는 꼭 나와요.</p></div>`;
 el.hidden=false;let alive=true,part0=MACH[part]?part:'w',busy=false;const cv=$('cCv'),x=cv.getContext('2d'),W=720,H=560;
 const quit=()=>{alive=false;clearInterval(held);removeEventListener('keydown',key);removeEventListener('resize',fit);D.clawRefresh=null;close(el)};el.querySelector('.exit').onclick=quit;
 $('cBag').onclick=()=>{if(!busy)D.openBag()};
 const say=t=>{if(alive)$('cSay').textContent=t};
 const poolOf=k=>{const own=window.DSD_ALL?[]:D.accState().own;return Z.of(k).filter(id=>!own.includes(id))};
 const info=()=>{if(!alive)return;const c=clawDay();$('cLeft').textContent=`오늘 ${Math.max(0,3-c.n)}번 남음`;$('cBag').textContent=`내 셋트 ${D.accState().own.filter(i=>SETS[i]).length}/${shownIds(D.accState().own).length}`};
 let toys=[],claw;
 const setup=()=>{claw={u:.5,v:.5,y:0,open:1,hold:null};const mx=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]),spot=mx([[.16,.2],[.5,.16],[.84,.22],[.3,.7],[.7,.72]]);/* 한 기계 안에 같은 셋트는 하나씩만 */toys=mx(poolOf(part0)).slice(0,5).map((id,n)=>({id,u:spot[n][0]+(Math.random()-.5)*.08,v:spot[n][1]+(Math.random()-.5)*.08}))};
 const icon=(x,id,cx,cy,r)=>x.drawImage(pic(id),cx-r*1.35,cy-r*1.6,r*2.7,r*2.7);
 const fl=(u,v)=>{const s=.72+v*.4;return{x:W/2+(u-.5)*560*s,y:300+v*190,s}};
 const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
 const label=(t,y,s)=>{x.fillStyle='#3a3440';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${s||30}px ${F}`;x.fillText(t,W/2,y)};
 const draw=()=>{if(!alive)return;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,MACH[part0].b);g.addColorStop(1,'#f3edf7');x.fillStyle=g;x.fillRect(0,0,W,H);const empty=!poolOf(part0).length&&!busy;
  {/* 주름 커튼, 전구, 푹신한 바닥 */
   for(let i=0;i<18;i++){const a=i*40;const q=x.createLinearGradient(a,0,a+40,0);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(90,50,40,.13)');x.fillStyle=q;x.fillRect(a,0,40,282)}
   const q=x.createLinearGradient(0,280,0,H);q.addColorStop(0,'#e9d6b8');q.addColorStop(1,'#fff4de');x.fillStyle=q;x.beginPath();x.moveTo(70,280);x.lineTo(650,280);x.lineTo(W,H);x.lineTo(0,H);x.fill();x.fillStyle='rgba(120,76,38,.22)';x.fillRect(70,278,580,5);
   x.fillStyle='#fffaf0';for(let r=0;r<5;r++)for(let i=0;i<=11;i++){const v=r/4,s=.72+v*.4,X=W/2+(i-5.5)*52*s*1.12,Y=292+v*250;x.globalAlpha=.55;x.beginPath();x.ellipse(X+(r%2)*22,Y,27*s,12*s,0,0,7);x.fill()}x.globalAlpha=1;
   x.shadowColor='#ffc860';x.shadowBlur=14;x.fillStyle='#fff0c0';for(let i=0;i<15;i++){x.beginPath();x.arc(24+i*48,52+Math.sin(i*1.25)*7,6,0,7);x.fill()}x.shadowBlur=0;
   toys.slice().sort((a,b)=>a.v-b.v).forEach(t=>{if(t===claw.hold)return;const p=fl(t.u,t.v);x.fillStyle='rgba(40,20,60,.16)';x.beginPath();x.ellipse(p.x,p.y+32*p.s,58*p.s,13*p.s,0,0,7);x.fill();icon(x,t.id,p.x,p.y,68*p.s)});
   const p=fl(claw.u,claw.v),top=26,cy=top+54+claw.y*(p.y-top-108);x.fillStyle='rgba(40,20,60,.3)';x.beginPath();x.ellipse(p.x,p.y+30*p.s,34*p.s,10*p.s,0,0,7);x.fill();
   x.lineCap='round';x.strokeStyle='#7a808a';x.lineWidth=12;x.beginPath();x.moveTo(0,top);x.lineTo(W,top);x.stroke();x.strokeStyle='#8a909a';x.lineWidth=6;x.beginPath();x.moveTo(p.x,top);x.lineTo(p.x,cy);x.stroke();
   if(claw.hold)icon(x,claw.hold.id,p.x,cy+112,62);x.fillStyle='#e0b040';rr(p.x-26,cy-14,52,26,8);x.fill();const op=claw.open*26;x.strokeStyle='#6a707a';x.lineWidth=9;[-1,1].forEach(s=>{x.beginPath();x.moveTo(p.x+s*16,cy+10);x.lineTo(p.x+s*(28+op),cy+44);x.lineTo(p.x+s*(12+op*.5),cy+76);x.stroke()})}
  if(empty){x.fillStyle='rgba(255,255,255,.88)';x.fillRect(0,200,W,140);label('이 기계의 셋트를 모두 모았어요',250);label('다른 기계도 뽑아 보세요',296,22)}};
 const fit=()=>{if(!alive)return;const g=$('cG'),w=g.clientWidth,h=g.clientHeight,s=Math.min(w/W,h/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px'};
 const mode=q=>{if(busy)return;part0=q;setup();const t=$('cTabs');t.innerHTML='';Object.keys(MACH).forEach(z=>t.append(btn('chip',MACH[z].n,()=>mode(z),z===q)));$('cM').style.backgroundColor=MACH[q].c;$('cDrop').textContent='내리기';say(clawDay().n>=3?'오늘 뽑기를 모두 했어요. 자정에 다시 채워져요':'화살표로 집게를 옮기고 [내리기]를 누르세요');info();draw();fit()};
 let held=0;const step=(a,b)=>{if(busy)return;claw.u=Math.min(.94,Math.max(.06,claw.u+a*.022));claw.v=Math.min(.92,Math.max(.08,claw.v+b*.03));draw()};
 const tapMove=step;
 $('cPad').querySelectorAll('button').forEach(b=>{const [a,c]=b.dataset.m.split(',').map(Number);b.onpointerdown=e=>{e.preventDefault();tapMove(a,c);clearInterval(held);held=setInterval(()=>step(a,c),50)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearInterval(held);b.onclick=e=>{if(e.detail===0)tapMove(a,c)};b.oncontextmenu=e=>e.preventDefault()});
 let gd=false;const gm=e=>{const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,py=(e.clientY-r.top)/r.height*H;if(busy)return;const v=Math.min(.92,Math.max(.08,(py-300)/190));claw.v=v;claw.u=Math.min(.94,Math.max(.06,.5+(px-W/2)/(560*(.72+v*.4))));draw()};
 cv.onpointerdown=e=>{e.preventDefault();gd=true;gm(e)};cv.onpointermove=e=>{if(gd)gm(e)};cv.onpointerup=cv.onpointercancel=cv.onpointerleave=()=>{gd=false};
 const key=e=>{if($('bagOv')&&!$('bagOv').hidden)return;if(el.querySelector('.res'))return;const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();tapMove(m[0],m[1])}else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('cDrop').click()}};addEventListener('keydown',key);addEventListener('resize',fit);
 const anim=(ms,fn)=>new Promise(r=>{const t0=performance.now();const f=t=>{if(!alive)return r();const k=Math.max(0,Math.min(1,(t-t0)/ms));fn(k);draw();k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
 const to=(o,p,v,ms)=>{const a=o[p];return anim(ms,k=>{o[p]=a+(v-a)*k})};
 const give=id=>{const s=D.accState();if(!s.own.includes(id)){s.own.push(id);D.saveAcc(s)}const c=clawDay();c.miss=0;D.LS.set('claw',c);info();if(alive)result(id);if(window.DSD_SAVE)DSD_SAVE.got('claw')};
 const lose=t=>{const c=clawDay();c.miss=(c.miss||0)+1;D.LS.set('claw',c);info();say(t+(c.n<3?' 한 번 더 해 볼까요?':' 내일 다시 만나요.'))};
 $('cDrop').onclick=async()=>{if(busy)return;const pool=poolOf(part0);if(!pool.length){say('이 기계의 셋트는 모두 모았어요. 다른 기계를 골라 보세요');return}const c=clawDay();if(c.n>=3){say('오늘 뽑기 3번을 모두 했어요. 자정에 다시 채워져요');return}
  busy=true;$('cDrop').disabled=true;c.n++;D.LS.set('claw',c);info();const sure=(window.DSD_ALL||c.n===3)&&c.miss>=2;
  {say('내려가요…');let best=null,bd=9;toys.forEach(t=>{const d=Math.hypot(t.u-claw.u,(t.v-claw.v)*.8);if(d<bd){bd=d;best=t}});const win=best&&(sure||bd<.06||(bd<.11&&Math.random()<.75));if(sure&&best){best.u=claw.u;best.v=claw.v}
   await to(claw,'y',1,900);await to(claw,'open',0,300);if(win)claw.hold=best;await to(claw,'y',0,900);if(win){toys=toys.filter(t=>t!==best);await anim(300,()=>{});give(best.id);setup()}else{await to(claw,'open',1,300);lose('아쉬워요!')}}
  busy=false;if(alive){$('cDrop').disabled=false;draw()}};
 const result=id=>{const n=SETS[id].n+' 셋트';say(n+' 획득!');const r=mk('div','res'),c=mk('div','card');c.append(mk('h3','',n+' 획득!'));const ic=picCanvas(id,170,1);ic.style.margin='0 auto';c.append(ic,mk('p','mt','입어 보고 새 모습으로 사진도 찍어 보세요.'));const put=()=>{const s=D.accState();s.wear.set=id;D.saveAcc(s)};
  c.append(btn('big','바로 입기',()=>{put();say(n+'를 입었어요');r.remove()}));
  const w=mk('div','row');w.style.justifyContent='center';w.append(btn('chip','보관함에 넣기',()=>{say('[내 셋트]에서 언제든 볼 수 있어요');r.remove()}),btn('chip','네컷사진 찍기',()=>{put();quit();D.visit('f','b1')}));c.append(w);r.append(c);el.append(r)};
 D.clawRefresh=()=>{info();draw()};mode(part0);requestAnimationFrame(fit)};

/* ---------- 네컷사진 배경 ---------- */
const BGS=[['fountain','만남의 광장 분수'],['chapel','예배당 앞'],['glass','스테인드글라스'],['train','꼬마 기차'],['night','도심 야경'],['alley','눈 오는 골목'],['tree','성탄 트리'],['sunrise','새해 해돋이'],['garden','내 텃밭']];
function bg(x,W,H,k){let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const sky=(a,b)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)};
 const snow=n=>{x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<n;i++){x.beginPath();x.arc(r()*W,r()*H,1+r()*3*W/600,0,7);x.fill()}};
 const blds=(col,win,base,maxH)=>{for(let i=0;i<14;i++){const w=W*(.06+r()*.08),bx=i*W/12-W*.04,h=H*(.15+r()*maxH);x.fillStyle=col;x.fillRect(bx,base-h,w,h);if(win){x.fillStyle=win;for(let yy=base-h+8;yy<base-8;yy+=H*.035)for(let xx=bx+5;xx<bx+w-6;xx+=W*.022)if(r()<.55)x.fillRect(xx,yy,W*.01,H*.016)}}};
 const ground=(c,y)=>{x.fillStyle=c;x.fillRect(0,y,W,H-y)};
 switch(k){
  case'fountain':sky('#7fb7ea','#dfeefa');blds('#c7d3df',null,H*.62,.3);ground('#d9cdb6',H*.62);x.fillStyle='#e9e2d4';x.beginPath();x.ellipse(W*.5,H*.8,W*.42,H*.12,0,0,7);x.fill();x.fillStyle='#7fb2d8';x.beginPath();x.ellipse(W*.5,H*.78,W*.36,H*.08,0,0,7);x.fill();
   x.fillStyle='#e9e2d4';x.fillRect(W*.47,H*.5,W*.06,H*.26);x.beginPath();x.ellipse(W*.5,H*.5,W*.14,H*.04,0,0,7);x.fill();x.fillStyle='rgba(200,235,255,.8)';for(let i=0;i<10;i++){x.beginPath();x.arc(W*(.42+r()*.16),H*(.4+r()*.1),3*W/600,0,7);x.fill()}snow(40);break;
  case'chapel':sky('#8cc0ee','#e8f2fb');blds('#b8c4d0',null,H*.66,.3);ground('#cfc4ae',H*.66);x.fillStyle='#efede8';x.fillRect(W*.15,H*.22,W*.7,H*.48);x.fillStyle='#3a3f55';x.fillRect(W*.12,H*.19,W*.76,H*.05);
   x.fillStyle='#f6e7c8';x.fillRect(W*.4,H*.3,W*.2,H*.4);x.fillStyle='#b9875a';for(let i=0;i<9;i++)x.fillRect(W*.4+i*W*.025,H*.3,W*.006,H*.2);x.fillStyle='#ffd98a';x.fillRect(W*.495,H*.42,W*.01,H*.12);x.fillRect(W*.47,H*.455,W*.06,H*.014);
   x.fillStyle='#2a2e35';x.fillRect(W*.4,H*.5,W*.2,H*.04);x.fillStyle='#fff';x.font=`700 ${W*.026}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText('도심당 예배당',W*.5,H*.52);snow(40);break;
  case'glass':{x.fillStyle='#1d1530';x.fillRect(0,0,W,H);const cx=W/2,cy=H*.42,R=Math.min(W,H)*.36;const cols=['#c0453b','#2f6f9e','#e8c547','#3f8f6a','#8a5ab0','#e07a3a'];
   for(let i=0;i<12;i++){x.fillStyle=cols[i%6];x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*Math.PI/6,(i+1)*Math.PI/6);x.fill()}x.fillStyle=cols[2];x.beginPath();x.arc(cx,cy,R*.35,0,7);x.fill();
   x.strokeStyle='#120c1c';x.lineWidth=W*.008;for(let i=0;i<12;i++){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+R*Math.cos(i*Math.PI/6),cy+R*Math.sin(i*Math.PI/6));x.stroke()}x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.beginPath();x.arc(cx,cy,R*.35,0,7);x.stroke();
   const lg=x.createRadialGradient(cx,cy,R*.2,cx,cy,R*1.6);lg.addColorStop(0,'rgba(255,240,200,.35)');lg.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=lg;x.fillRect(0,0,W,H);ground('#3a2a22',H*.8);break}
  case'train':sky('#9ccbf0','#eef6fc');blds('#c9d3de',null,H*.6,.25);ground('#d6ccb8',H*.6);x.fillStyle='#6b4a32';for(let i=0;i<14;i++)x.fillRect(i*W/13,H*.78,W*.03,H*.06);x.fillStyle='#9aa1aa';x.fillRect(0,H*.79,W,H*.012);x.fillRect(0,H*.825,W,H*.012);
   [[.12,'#c8423b'],[.42,'#3f6fb5'],[.68,'#e0b040']].forEach(([px,c],i)=>{x.fillStyle=c;x.fillRect(W*px,H*.56,W*.24,H*.2);x.fillStyle='#2a2e35';[.05,.19].forEach(o=>{x.beginPath();x.arc(W*(px+o),H*.77,H*.035,0,7);x.fill()});if(!i){x.fillRect(W*(px+.15),H*.44,W*.05,H*.12);x.fillStyle='#fff3c4';x.beginPath();x.arc(W*(px+.02),H*.63,H*.02,0,7);x.fill()}});snow(40);break;
  case'night':sky('#0d1630','#2a3560');x.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<50;i++){x.fillRect(r()*W,r()*H*.4,2,2)}blds('#1a2242','#ffd98a',H*.85,.55);ground('#141a30',H*.85);x.fillStyle='#fff6d8';x.beginPath();x.arc(W*.8,H*.18,H*.06,0,7);x.fill();break;
  case'alley':sky('#2a2340','#5a4a6e');blds('#3a3440','#ffcf8a',H*.75,.5);ground('#d8d4de',H*.75);[[.2,'#ff6fae','네컷'],[.72,'#4fd8ff','뽑기']].forEach(([px,c,t])=>{x.shadowColor=c;x.shadowBlur=W*.03;x.strokeStyle=c;x.lineWidth=W*.006;x.strokeRect(W*(px-.09),H*.3,W*.18,H*.1);x.fillStyle='#fff';x.font=`700 ${W*.04}px ${F}`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,W*px,H*.35);x.shadowBlur=0});
   x.fillStyle='#1f1f24';[.08,.92].forEach(px=>{x.fillRect(W*px,H*.3,W*.012,H*.45);const lg=x.createRadialGradient(W*px,H*.3,2,W*px,H*.3,W*.12);lg.addColorStop(0,'rgba(255,217,138,.8)');lg.addColorStop(1,'rgba(255,217,138,0)');x.fillStyle=lg;x.fillRect(W*(px-.12),H*.18,W*.24,H*.24);x.fillStyle='#1f1f24'});snow(110);break;
  case'tree':{sky('#1b2a4a','#3b4d7a');ground('#e8eef6',H*.8);const cx=W/2;x.fillStyle='#2f6142';for(let i=0;i<4;i++){const y=H*(.18+i*.15),w=W*(.12+i*.08);x.beginPath();x.moveTo(cx,y);x.lineTo(cx-w,y+H*.2);x.lineTo(cx+w,y+H*.2);x.fill()}x.fillStyle='#6b4a32';x.fillRect(cx-W*.03,H*.78,W*.06,H*.06);
   x.fillStyle='#ffd27a';x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?H*.025:H*.06;x.lineTo(cx+Math.cos(a)*rr,H*.15+Math.sin(a)*rr)}x.fill();['#e0453a','#ffd27a','#7fd0ff','#ffffff'].forEach((c,j)=>{x.fillStyle=c;for(let i=0;i<7;i++){x.beginPath();x.arc(cx+(r()-.5)*W*.5*(.3+r()),H*(.28+r()*.45),H*.014,0,7);x.fill()}});snow(70);break}
  case'sunrise':{sky('#f8b27a','#ffe9c4');const g=x.createRadialGradient(W/2,H*.68,10,W/2,H*.68,H*.5);g.addColorStop(0,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,200,140,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#e8543a';x.beginPath();x.arc(W/2,H*.7,H*.16,Math.PI,0);x.fill();
   x.fillStyle='#6a5a7a';x.beginPath();x.moveTo(0,H*.7);x.lineTo(W*.2,H*.5);x.lineTo(W*.38,H*.7);x.lineTo(W*.6,H*.55);x.lineTo(W*.8,H*.7);x.lineTo(W,H*.58);x.lineTo(W,H);x.lineTo(0,H);x.fill();x.fillStyle='#3e3550';x.fillRect(0,H*.82,W,H*.18);
   x.fillStyle='#7a2a20';x.font=`700 ${W*.06}px ${FB}`;x.textAlign='center';x.textBaseline='middle';x.fillText('Happy New Year',W/2,H*.2);break}
 }}
const POSES=[['hello','인사'],['pray','기도'],['heart','하트'],['jump','점프'],['sit','앉기'],['wink','윙크']];
const FRAMES=[['cream','크림'],['navy','네이비'],['xmas','성탄'],['ny','새해']];
function poseDeco(x,W,H,p){x.save();x.textAlign='center';x.textBaseline='middle';
 const heart=(cx,cy,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(cx,cy+s*.3);x.bezierCurveTo(cx-s,cy-s*.5,cx-s*.4,cy-s*1.1,cx,cy-s*.45);x.bezierCurveTo(cx+s*.4,cy-s*1.1,cx+s,cy-s*.5,cx,cy+s*.3);x.fill()};
 if(p==='hello'){x.fillStyle='#fff';x.strokeStyle='#2a2e35';x.lineWidth=W*.006;const bx=W*.72,by=H*.22;x.beginPath();x.ellipse(bx,by,W*.11,H*.07,0,0,7);x.fill();x.stroke();x.fillStyle='#2a2e35';x.font=`700 ${W*.045}px ${F}`;x.fillText('안녕!',bx,by)}
 if(p==='heart'){heart(W*.72,H*.24,W*.06,'#ff5d8f');heart(W*.82,H*.36,W*.035,'#ff8fb0');heart(W*.26,H*.3,W*.04,'#ff7aa5')}
 if(p==='jump'){x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=W*.008;x.lineCap='round';[[.4,.9],[.5,.92],[.6,.9]].forEach(([px,py])=>{x.beginPath();x.moveTo(W*px,H*py);x.lineTo(W*px,H*(py+.05));x.stroke()})}
 if(p==='wink'){x.fillStyle='#ffe08a';[[.7,.25,.03],[.78,.35,.02],[.28,.3,.022]].forEach(([px,py,r])=>{x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*W*.4:r*W;x.lineTo(W*px+Math.cos(a)*rr,H*py+Math.sin(a)*rr)}x.fill()})}
 if(p==='pray'){const g=x.createRadialGradient(W/2,H*.5,10,W/2,H*.5,W*.4);g.addColorStop(0,'rgba(255,230,160,.35)');g.addColorStop(1,'rgba(255,230,160,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
 x.restore()}
/* ---------- 실제 도심당 3D 배경 ---------- */
const PLACE={fountain:'만남의 광장',chapel:'예배당 앞',glass:'예배당 안',train:'꼬마 기차',night:'도심당의 밤',alley:'도심 골목',tree:'성탄 광장',sunrise:'새해 아침',garden:'내 텃밭'};
let bgCache={};
function bgCanvas(k){if(bgCache[k])return bgCache[k];let c=null;try{c=D.snap&&D.snap(k,720,540)}catch(e){console.warn('snap',e)}
 if(!c){c=document.createElement('canvas');c.width=720;c.height=540;bg(c.getContext('2d'),720,540,k)}
 const x=c.getContext('2d'),t='도심당',n=PLACE[k]||'';x.textBaseline='middle';x.textAlign='left';x.font=`700 30px ${FB}`;const w1=x.measureText(t).width;x.font=`400 18px ${F}`;const w2=x.measureText(n).width;
 x.fillStyle='rgba(20,27,44,.78)';x.beginPath();x.roundRect?x.roundRect(18,18,w1+w2+44,46,23):x.rect(18,18,w1+w2+44,46);x.fill();
 x.fillStyle='#f2d28a';x.font=`700 30px ${FB}`;x.fillText(t,34,42);x.fillStyle='#ffffff';x.font=`400 18px ${F}`;x.fillText(n,34+w1+12,43);
 return bgCache[k]=c}
let poseCache={};
function poseImg(p){const key=p+'|'+D.me().wool+'|'+D.accSig(D.accWear());if(poseCache[key])return poseCache[key];const im=lambShot({pose:p,size:800,ang:-.35});const c=document.createElement('canvas');c.width=c.height=800;c.getContext('2d').drawImage(im,0,0);return poseCache[key]=c}
const PEN=[['#ffffff','흰색'],['#2a2e35','검정'],['#ff3f5f','빨강'],['#ff8fc0','분홍'],['#ffd23f','노랑'],['#43b56a','초록'],['#3f9fe8','파랑'],['#8a5fd0','보라']];
function shootCut(c,bgKey,pose,pos,ink){const W=c.width,H=c.height,x=c.getContext('2d');x.drawImage(bgCanvas(bgKey),0,0,W,H);
 const s=H*1.08;x.save();x.translate(W/2+pos.x*W,H*.86+pos.y*H);x.scale(pos.s,pos.s);x.translate(-W/2,-H*.86);
 x.fillStyle='rgba(20,20,35,.24)';x.beginPath();x.ellipse(W/2,H*.86,W*.13,H*.03,0,0,7);x.fill();
 if(pose==='pray')poseDeco(x,W,H,pose);x.drawImage(poseImg(pose),(W-s)/2,H-s*.97,s,s);if(pose!=='pray')poseDeco(x,W,H,pose);x.restore();
 if(ink)x.drawImage(ink,0,0,W,H)}

/* ---------- 네컷사진 ---------- */
D.openBooth=(bg0)=>{const el=overlay('boothOv');const CW=720,CH=540;bgCache={};poseCache={};
 const S={same:true,bgs:Array(4).fill(PLACE[bg0]?bg0:'fountain'),poses:['hello','heart','jump','wink'],cut:0,frame:'cream',layout:'strip',shots:[null,null,null,null],step:1,busy:false,
  pos:[0,1,2,3].map(()=>({x:0,y:0,s:1})),ink:[0,1,2,3].map(()=>({st:[],cv:null})),mode:'move',pen:{c:'#ff3f5f',w:10,er:false}};
 el.innerHTML=`${EXIT}<div class="stage"><canvas id="bCv" width="${CW}" height="${CH}" class="bcv"></canvas><div class="flash" id="bFl"></div></div>
 <div class="side2" id="bSide"></div>`;
 el.hidden=false;let alive=true;el.querySelector('.exit').onclick=()=>{alive=false;close(el)};
 const cv=$('bCv'),side=$('bSide');
 const cutArgs=k=>[S.bgs[k],S.poses[k],S.pos[k],S.ink[k].cv];
 const preview=()=>{const k=S.cut;if(S.shots[k])cv.getContext('2d').drawImage(S.shots[k],0,0);else shootCut(cv,...cutArgs(k))};
 const update=k=>{if(S.shots[k])shootCut(S.shots[k],...cutArgs(k));if(k===S.cut)preview()};
 /* 그리기: 선을 투명한 판에 그려 사진 위에 얹어요 */
 const inkCv=k=>{const q=S.ink[k];if(!q.cv){q.cv=document.createElement('canvas');q.cv.width=CW;q.cv.height=CH}return q.cv};
 const seg=(x,t,i)=>{const p=t.p,a=p[i-1]||p[0],b=p[i],m=(q,r)=>[(q[0]+r[0])/2,(q[1]+r[1])/2];x.globalCompositeOperation=t.er?'destination-out':'source-over';x.strokeStyle=t.c;x.lineWidth=t.w;x.lineCap=x.lineJoin='round';x.beginPath();if(i===0){x.moveTo(b[0],b[1]);x.lineTo(b[0]+.1,b[1])}else{const s0=i>1?m(p[i-2],a):a,e=m(a,b);x.moveTo(s0[0],s0[1]);x.quadraticCurveTo(a[0],a[1],e[0],e[1])}x.stroke();x.globalCompositeOperation='source-over'};
 const redraw=k=>{const x=inkCv(k).getContext('2d');x.clearRect(0,0,CW,CH);S.ink[k].st.forEach(t=>t.p.forEach((_,i)=>seg(x,t,i)));update(k)};
 /* 사진 위에서 끌기: 양 옮기기 또는 그리기 */
 let drag=null,raf=0;const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 const canDrag=()=>(S.step===2||S.step===3)&&!S.busy;const later=k=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(alive)update(k)})};
 cv.onpointerdown=e=>{if(!canDrag()||drag)return;e.preventDefault();const [u,v]=pt(e),k=S.cut;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(S.mode==='draw'){const t={c:S.pen.c,w:S.pen.er?S.pen.w*2.4:S.pen.w,er:S.pen.er,p:[[u*CW,v*CH]]};S.ink[k].st.push(t);seg(inkCv(k).getContext('2d'),t,0);drag={id:e.pointerId,k,t};later(k)}else{const o=S.pos[k];drag={id:e.pointerId,k,o,u,v,x:o.x,y:o.y}}};
 cv.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.t){const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];(ev.length?ev:[e]).forEach(q=>{const [u,v]=pt(q),t=drag.t,l=t.p[t.p.length-1],n=[u*CW,v*CH];if(Math.hypot(n[0]-l[0],n[1]-l[1])<2)return;t.p.push(n);seg(inkCv(drag.k).getContext('2d'),t,t.p.length-1)})}
  else{const [u,v]=pt(e),cl=(n,a,b)=>Math.max(a,Math.min(b,n));drag.o.x=cl(drag.x+u-drag.u,-.5,.5);drag.o.y=cl(drag.y+v-drag.v,-.6,.35)}later(drag.k)};
 cv.onpointerup=cv.onpointercancel=e=>{if(!drag||drag.id!==e.pointerId)return;const k=drag.k,t=drag.t;drag=null;if(t)redraw(k)};
 const bgThumbs=sel=>{const w=mk('div','thumbs');BGS.forEach(([k,n],i)=>{const b=btn('',null,()=>{if(S.same){S.bgs=[k,k,k,k];S.shots=[null,null,null,null]}else{S.bgs[S.cut]=k;S.shots[S.cut]=null}render()},sel===k);const c=document.createElement('canvas');c.width=160;c.height=120;
   const put=()=>{if(alive)c.getContext('2d').drawImage(bgCanvas(k),0,0,160,120)};if(bgCache[k])put();else setTimeout(put,60+i*90);b.append(c,document.createTextNode(n));w.append(b)});return w};
 const cutTabs=()=>{const r=mk('div','row');for(let i=0;i<4;i++)r.append(btn('chip',(i+1)+'컷',()=>{S.cut=i;render()},S.cut===i));return r};
 const slider=(label,o,min,max)=>{const l=mk('label','sl',label),i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=.05;i.value=o.s;i.oninput=()=>{o.s=+i.value;update(S.cut)};l.append(i);return l};
 const editor=()=>{const k=S.cut,p=S.pos[k],w=mk('div','edit'),m=mk('div','row two');[['draw','그리기'],['move','양 옮기기']].forEach(([q,n])=>m.append(btn('chip',n,()=>{S.mode=q;render()},S.mode===q)));w.append(m);
  if(S.mode==='move'){const l=mk('label','sl','양 크기'),i=document.createElement('input');i.type='range';i.min=.4;i.max=1.6;i.step=.05;i.value=p.s;i.oninput=()=>{p.s=+i.value;update(k)};l.append(i);w.append(mk('p','mt','사진 속 양을 끌면 원하는 곳으로 옮겨져요.'),l,btn('chip','양 위치 처음으로',()=>{Object.assign(p,{x:0,y:0,s:1});update(k);render()}));return w}
  w.append(mk('p','mt','사진 위에 손가락이나 마우스로 그려 보세요.'));
  const cs=mk('div','row');PEN.forEach(([c,n])=>{const b=btn('dot','',()=>{S.pen.c=c;S.pen.er=false;render()},!S.pen.er&&S.pen.c===c);b.style.background=c;b.setAttribute('aria-label',n+' 펜');cs.append(b)});
  const ws=mk('div','row');[['가늘게',5],['보통',10],['굵게',22]].forEach(([n,q])=>ws.append(btn('chip',n,()=>{S.pen.w=q;render()},S.pen.w===q)));ws.append(btn('chip','지우개',()=>{S.pen.er=!S.pen.er;render()},S.pen.er));
  const us=mk('div','row');us.append(btn('chip','한 획 취소',()=>{S.ink[k].st.pop();redraw(k)}),btn('chip','모두 지우기',()=>{S.ink[k].st=[];redraw(k)}));w.append(cs,ws,us);return w};
 const render=()=>{if(!alive)return;const top=side.scrollTop,same=side.dataset.st===String(S.step);side.dataset.st=S.step;side.innerHTML='';cv.style.cursor=canDrag()?'grab':'';
  side.append(mk('h3','','도심당 네컷사진'),mk('p','mt',['','1. 배경 고르기','2. 포즈와 위치 정하기','3. 그리고 꾸미기','4. 프레임 고르기'][S.step]));
  if(S.step===1){const m=mk('div','row');[['같은 배경',true],['컷마다 다르게',false]].forEach(([t,v])=>m.append(btn('chip',t,()=>{S.same=v;if(v)S.bgs=S.bgs.map(()=>S.bgs[S.cut]);render()},S.same===v)));side.append(m);
   if(!S.same)side.append(cutTabs());side.append(bgThumbs(S.bgs[S.cut]),btn('big','다음 · 포즈 고르기',()=>{S.step=2;S.cut=0;render()}))}
  if(S.step===2){side.append(cutTabs());const r=mk('div','row');POSES.forEach(([k,n])=>r.append(btn('chip',n,()=>{S.poses[S.cut]=k;render()},S.poses[S.cut]===k)));
   side.append(r,editor(),btn('big','바로 촬영하기',()=>{S.step=3;S.mode='draw';shootAll()}),btn('big sub','이전',()=>{S.step=1;S.shots=[null,null,null,null];render()}))}
  if(S.step===3){const g=mk('div','thumbs four');
   S.shots.forEach((sh,i)=>{const b=btn('',null,()=>{if(S.busy)return;S.cut=i;render()},S.cut===i);if(sh){const c=document.createElement('canvas');c.width=160;c.height=120;c.getContext('2d').drawImage(sh,0,0,160,120);b.append(c)}b.append(document.createTextNode((i+1)+'컷'));g.append(b)});side.append(g);
   if(!S.busy){const r=mk('div','row');POSES.forEach(([k,n])=>r.append(btn('chip',n,()=>{S.poses[S.cut]=k;update(S.cut);render()},S.poses[S.cut]===k)));side.append(editor(),btn('big','다음 · 프레임 고르기',()=>{S.step=4;render()}),mk('p','mt','이 컷의 포즈 바꾸기'),r)}}
  if(S.step===4){const f=mk('div','row');FRAMES.forEach(([k,n])=>f.append(btn('chip',n,()=>{S.frame=k;render()},S.frame===k)));
   const l=mk('div','row');[['strip','세로 네 칸 (스토리)'],['grid','2×2 (게시물)']].forEach(([k,n])=>l.append(btn('chip',n,()=>{S.layout=k;render()},S.layout===k)));
   side.append(f,l,btn('big','완성 · 저장과 공유',finish),btn('big sub','사진 고치러 가기',()=>{S.step=3;render()}));
   const fin=compose();const x=cv.getContext('2d');x.fillStyle='#efe0c2';x.fillRect(0,0,CW,CH);const s=Math.min(CW/fin.width,CH/fin.height);x.drawImage(fin,(CW-fin.width*s)/2,(CH-fin.height*s)/2,fin.width*s,fin.height*s);return}
  preview();if(same)side.scrollTop=top};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 /* 기다림 없이 바로 네 컷 촬영 */
 const shootAll=async()=>{if(S.busy)return;S.busy=true;S.shots=[null,null,null,null];const fl=$('bFl');for(let i=0;i<4;i++){S.cut=i;const c=document.createElement('canvas');c.width=CW;c.height=CH;shootCut(c,...cutArgs(i));S.shots[i]=c;render();fl.style.transition='none';fl.style.opacity=.85;void fl.offsetWidth;fl.style.transition='opacity .2s';fl.style.opacity=0;await sleep(230);if(!alive)return}S.cut=0;S.busy=false;render()};
 const compose=()=>{const fr={cream:{bg:'#f6efe2',fg:'#5a3a22',ac:'#c9a14a'},navy:{bg:'#1f2a44',fg:'#f2d28a',ac:'#f2c46d'},xmas:{bg:'#b3283a',fg:'#ffffff',ac:'#2f6142'},ny:{bg:'#fffaf0',fg:'#b3283a',ac:'#e0a83a'}}[S.frame];
  const cw=640,ch=480,m=32,gap=20,foot=120;const grid=S.layout==='grid';const W=grid?m*2+cw*2+gap:m*2+cw,H=grid?m+ch*2+gap+foot:m+ch*4+gap*3+foot;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=fr.bg;x.fillRect(0,0,W,H);
  let q=5;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  if(S.frame==='xmas'){x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<60;i++){x.beginPath();x.arc(rn()*W,rn()*H,2+rn()*3,0,7);x.fill()}}
  if(S.frame==='ny'){x.fillStyle='rgba(232,84,58,.18)';x.beginPath();x.arc(W-90,90,70,0,7);x.fill()}
  S.shots.forEach((sh,i)=>{const cx=grid?m+(i%2)*(cw+gap):m,cy=grid?m+Math.floor(i/2)*(ch+gap):m+i*(ch+gap);x.fillStyle=fr.ac;x.fillRect(cx-4,cy-4,cw+8,ch+8);if(sh)x.drawImage(sh,cx,cy,cw,ch)});
  const d=new Date(),ds=d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0');
  x.fillStyle=fr.fg;x.textAlign='center';x.textBaseline='middle';x.font=`700 40px ${FB}`;x.fillText('도심당',W/2,H-foot/2-14);x.font=`400 24px ${F}`;x.fillText(ds+'  ·  citydang.github.io',W/2,H-foot/2+26);return c};
 /* 완성: 공유 · 저장 */
 const finish=()=>{const url=compose().toDataURL('image/jpeg',.93),bin=atob(url.split(',')[1]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const file=new File([u8],'citydang-4cut-'+Date.now()+'.jpg',{type:'image/jpeg'}),inApp=/KAKAOTALK|Barcelona|Threads|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytimeApp/i.test(navigator.userAgent);
  let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const r=mk('div','res');r.innerHTML=`<div class="card"><h3>사진이 완성됐어요</h3><img id="fImg" alt="도심당 네컷사진">
   <div class="shr"><button class="big" id="fShare">공유하기</button><button class="big ig" id="fIg">인스타그램</button><button class="big kk" id="fKk">카카오톡</button></div>
   <div class="row" style="justify-content:center"><button class="chip" id="fWall">사진 벽에 걸기</button><button class="chip" id="fSave">사진 저장</button><button class="chip" id="fLink">도심당 링크 복사</button><button class="chip" id="fOk">닫기</button></div>
   <p class="mt" id="fMsg">${inApp?'인스타·카톡 안에서 열면 저장과 공유가 막힐 수 있어요. 사진을 <b>길게 눌러 저장</b>하거나, 메뉴에서 다른 브라우저로 열어 주세요.':mobile?'버튼을 누르면 휴대폰의 공유 창이 열려요. 보낼 앱을 고르면 사진이 전달돼요.':'사진을 저장하거나 복사해서 보낼 수 있어요.'}</p>
   <p class="mt" style="color:#94561c">완성한 사진은 사진관 벽에도 걸 수 있어요.</p></div>`;
  el.appendChild(r);$('fImg').src=url;$('fOk').onclick=()=>r.remove();const msg=t=>{$('fMsg').textContent=t};
  const dl=()=>{try{const u=URL.createObjectURL(file),a=document.createElement('a');a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)}catch(e){}};
  $('fSave').onclick=()=>{dl();msg('저장을 시작했어요. 저장되지 않았다면 사진을 길게 눌러 저장하세요.')};
  $('fWall').onclick=async()=>{const b=$('fWall');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='이대로 걸기';msg('사진 벽은 누구나 볼 수 있어요. 이름, 연락처, 사람 얼굴은 그리지 마세요. 괜찮으면 [이대로 걸기]를 누르세요.');return}b.disabled=true;msg('사진을 보내고 있어요…');const e=await postWall(compose(),S.layout);if(e){b.disabled=false;msg(e)}else{b.textContent='보냈어요';msg('사진을 보냈어요. 관리자가 확인하면 모두의 사진 벽에 걸려요.')}};
  $('fLink').onclick=async()=>{try{await navigator.clipboard.writeText('https://citydang.github.io');msg('링크를 복사했어요.')}catch(e){msg('복사가 막혔어요. 주소는 citydang.github.io 예요.')}};
  const copy=async t=>{try{const png=new Promise((ok,no)=>compose().toBlob(b=>b?ok(b):no(),'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);msg(t)}catch(e){dl();msg('사진 저장을 시작했어요. 저장한 사진을 대화창이나 게시물에 올려 주세요.')}};
  const sheet=async app=>{msg(app?`공유 창에서 ${app}을 고르세요.`:'공유 창에서 보낼 앱을 고르세요.');try{await navigator.share({files:[file]})}catch(e){if(e&&e.name!=='AbortError'){dl();msg('이 화면에서는 공유 창이 막혀 있어요. 사진을 길게 눌러 저장한 뒤 올려 주세요.')}}};
  const noSheet=app=>{dl();msg(`이 화면에서는 공유 창을 열 수 없어요. 사진을 길게 눌러 저장한 뒤 ${app}에 올려 주세요.`)};
  $('fShare').onclick=()=>can?sheet(''):mobile?noSheet('앱'):copy('사진을 복사했어요. 원하는 곳에 붙여넣기(Ctrl+V) 하세요.');
  $('fIg').onclick=()=>{if(mobile){can?sheet('인스타그램'):noSheet('인스타그램');return}dl();window.open('https://www.instagram.com/','_blank','noopener');msg('사진을 저장하고 인스타그램을 열었어요. [만들기]에서 저장한 사진을 고르세요.')};
  $('fKk').onclick=()=>{if(mobile){can?sheet('카카오톡'):noSheet('카카오톡');return}copy('사진을 복사했어요. 카카오톡 대화창에 붙여넣기(Ctrl+V) 하세요.')}};
 render()};

/* ---------- 모두의 사진 벽 ---------- */
let wall=[];const mine=()=>{const a=D.LS.get('myphotos',[]);return Array.isArray(a)?a:[]};const okImg=u=>typeof u==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u);
const wallList=()=>{const has=new Set(wall.map(w=>w.id));return mine().filter(m=>!has.has(m.id)).map(m=>({...m,k:'m'+m.id,wait:1})).concat(wall.map(w=>({...w,k:'w'+w.id})))};
const wallErr=m=>/BUSY|FULL/.test(m)?'지금은 사진이 많이 들어왔어요. 잠시 뒤에 다시 걸어 주세요.':'사진을 보내지 못했어요. 잠시 뒤에 다시 해 주세요.';
async function postWall(c,layout){const db=window.DSD_DB;if(!db)return '이 화면에서는 사진 벽에 연결할 수 없어요. citydang.github.io 에서 걸어 주세요.';
 const w=layout==='grid'?520:300,q=document.createElement('canvas');q.width=w;q.height=Math.round(c.height*w/c.width);const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,q.width,q.height);let u='';for(const k of [.82,.7,.55]){u=q.toDataURL('image/jpeg',k);if(u.length<118000)break}
 try{const {data,error}=await db.rpc('photo_submit',{p_img:u,p_layout:layout});if(error)return wallErr(error.message||'');const r=Array.isArray(data)?data[0]:data;D.LS.set('myphotos',[{id:r.id,token:r.token,img:u,layout}].concat(mine()).slice(0,5));D.loadWall();return ''}catch(e){return wallErr('')}}
D.loadWall=async()=>{D.setPhotos(wallList());const db=window.DSD_DB;if(!db)return;try{const {data,error}=await db.from('booth_photos').select('id,img,layout').eq('status','approved').order('id',{ascending:false}).limit(24);if(!error&&data)wall=data.filter(w=>okImg(w.img))}catch(e){}D.setPhotos(wallList());if(D.wallDraw)D.wallDraw()};
D.openWall=()=>{const el=overlay('wallOv');el.innerHTML=`${EXIT}<div class="bag" id="wIn"></div>`;el.hidden=false;el.querySelector('.exit').onclick=()=>{D.wallDraw=null;close(el)};const box=$('wIn');
 D.wallDraw=()=>{if(el.hidden)return;const y=box.scrollTop;box.innerHTML='';box.append(mk('h3','','모두의 사진 벽'),mk('p','mt','도심당에 다녀간 분들이 찍은 네컷사진이에요. 관리자가 확인한 사진만 걸려요.'),btn('big','사진 찍고 내 사진 걸기',()=>{D.wallDraw=null;close(el);D.openBooth()}));const L=wallList(),g=mk('div','wl');
  if(!L.length)box.append(mk('p','mt','아직 걸린 사진이 없어요. 첫 사진을 걸어 주세요.'));
  L.forEach(w=>{const f=mk('figure','');const i=document.createElement('img');i.src=w.img;i.alt='도심당 네컷사진';i.loading='lazy';f.append(i);if(w.wait)f.append(mk('figcaption','','확인 기다리는 중'));const m=mine().find(q=>q.id===w.id);if(m)f.append(btn('chip','내 사진 내리기',async e=>{const b=e.currentTarget;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='정말 내리기';return}b.disabled=true;const db=window.DSD_DB;let bad=!db;if(db){const {error}=await db.rpc('photo_remove',{p_id:m.id,p_token:m.token});bad=!!error}if(bad){b.disabled=false;b.textContent='내리지 못했어요. 다시';return}D.LS.set('myphotos',mine().filter(q=>q.id!==m.id));wall=wall.filter(q=>q.id!==m.id);D.loadWall()}));g.append(f)});box.append(g);box.scrollTop=y};
 D.wallDraw();D.loadWall()};
})();
