/* 도심당 · 영상 녹화 (관리자 전용) — adminmark.js가 관리자로 확인된 기기에서만 불러와요
   3D 화면만 녹화돼요. 버튼·안내 글자·지도는 영상에 들어가지 않아요. 영상은 서버로 보내지 않고 이 기기에서만 만들어요 */
(()=>{
const $=i=>document.getElementById(i),cv=$('scene'),view=$('view'),app=$('app'),phone=navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<900;
const R=window.DSD_REC={size:null,solo:false,nolab:false},MAX=180;
let S={r:'9:16',q:phone?720:1080,snd:1,solo:1,lab:1};try{S=Object.assign(S,JSON.parse(localStorage.getItem('dsd.rec')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('dsd.rec',JSON.stringify(S))}catch(e){}};
const st=document.createElement('style');st.textContent=`
#recBtn{position:absolute;right:10px;bottom:12px;z-index:6;display:flex;align-items:center;gap:7px;height:44px;padding:0 14px 0 12px;border-radius:22px;border:1px solid rgba(168,112,62,.55);background:rgba(251,242,224,.90);color:#4a3020;font-size:14px}
#recBtn i,#recBar i{width:14px;height:14px;border-radius:50%;background:#ff4b45;display:block}
.sopen #recBtn,.recm #recBtn,.gdopen #recBtn,body:has(#gate:not([hidden])) #recBtn,body:has(#goPop:not([hidden])) #recBtn{display:none}
#recP{position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:rgba(74,47,28,.61);padding:12px;overflow:auto}#recP[hidden]{display:none}
.recb{width:min(420px,100%);background:#fffaf0;border:1px solid var(--gold);border-radius:18px;padding:14px 16px;color:var(--ink)}
.recb h3{margin:0 0 10px;font:700 20px/1.2 "Gowun Batang",serif;color:var(--gold2)}.recb p{margin:8px 0;font-size:13.5px;color:#765d47;line-height:1.55}
.recg{display:flex;gap:7px;margin:4px 0 12px}.recg button{flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:14px;line-height:1.25;padding:4px}.recg button[aria-pressed=true]{border-color:var(--gold2);color:var(--gold2);background:#fff6e4}
.recl{font-size:13px;color:var(--mute)}.recc{display:flex;align-items:center;gap:10px;min-height:42px;font-size:15px}.recc input{width:21px;height:21px;accent-color:#c07a3a}
.recb .go{margin-top:8px}.recs{width:100%;min-height:44px;margin-top:8px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink)}
.recb video{display:block;max-width:100%;max-height:46vh;margin:0 auto;border-radius:12px;background:#fff9ec}
.recb textarea{width:100%;box-sizing:border-box;height:74px;border-radius:10px;border:1px solid var(--line);background:#fbf2e0;color:#4a3020;font-size:12.5px;padding:8px}
#recBar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:8;display:flex;gap:8px;align-items:center;padding:7px 9px;border-radius:26px;background:rgba(255,249,236,.86);border:1px solid rgba(168,112,62,.25);color:#4a3020;font-size:14px;white-space:nowrap}#recBar[hidden]{display:none}
#recBar b{min-width:44px;font-variant-numeric:tabular-nums}#recBar button{height:42px;padding:0 15px;border-radius:21px;border:0;background:#fff6e4;color:#4a3020;font-size:14px}#recBar .st{background:#ff4b45;font-weight:700}#recBar i{animation:recbl 1s steps(2) infinite}#recBar.wait i{animation:none;opacity:.35}@keyframes recbl{50%{opacity:.2}}
.recm #app{grid-template-rows:minmax(0,1fr)!important}.recm #rail,.recm #app>footer,.recm #app>.biz,.recm .hud,.recm #mini,.recm #miniT,.recm #toast,.recm #bigmap{display:none!important}.recm #view{background:#fff9ec}.recm #scene{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
.recm #goPop{bottom:78px}`;document.head.append(st);
const btn=document.createElement('button');btn.id='recBtn';btn.type='button';btn.innerHTML='<i></i>영상 녹화';view.append(btn);
const P=document.createElement('div');P.id='recP';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-label','영상 녹화');app.append(P);
const bar=document.createElement('div');bar.id='recBar';bar.hidden=true;view.append(bar);
const RT={'9:16':[9,16],'1:1':[1,1],'16:9':[16,9]},esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const dims=()=>{const [a,b]=RT[S.r],m=S.q;return a<=b?[m,Math.round(m*b/a/2)*2]:[Math.round(m*a/b/2)*2,m]};
const MIME=()=>window.MediaRecorder?['video/mp4;codecs=avc1.4d0028,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'':'';
const can=()=>!!(cv.captureStream&&MIME());
/* ---------- 영상 저장 폴더 (PC 크롬) ---------- 
   한 번 고른 폴더(예: 구글 드라이브 안의 폴더)를 기억해 두고, 녹화가 끝나면 그 폴더에만 바로 저장해요. 크롬의 다운로드 위치는 바꾸지 않아요 */
let dir=null;const canDir='showDirectoryPicker' in window;
const idb=(m,f)=>new Promise((ok,no)=>{const o=indexedDB.open('dsd-rec',1);o.onupgradeneeded=()=>o.result.createObjectStore('h');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('h',m),r=f(t.objectStore('h'));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=()=>{o.result.close();no(t.error)}}});
if(canDir)idb('readonly',t=>t.get('dir')).then(h=>{if(!h)return;dir=h;const b=P.querySelector('[data-x=dir]');if(b)b.textContent=h.name+' · 바꾸기'},()=>{});
const allow=async ask=>{if(!dir)return false;try{const o={mode:'readwrite'};if(await dir.queryPermission(o)==='granted')return true;return ask?await dir.requestPermission(o)==='granted':false}catch(e){return false}};
async function pick(){let h;try{h=await window.showDirectoryPicker({id:'dsdrec',mode:'readwrite'})}catch(e){if(e&&e.name!=='AbortError')DSD.toast('이 폴더는 쓸 수 없어요. 안에 새 폴더를 만들어 골라 주세요');return false}dir=h;idb('readwrite',t=>t.put(h,'dir')).catch(()=>{});return true}
async function toDir(ask){const o=out,m=$('recMsg'),say=t=>{if(m&&m.isConnected)m.textContent=t};if(!o||!dir)return false;if(!await allow(ask)){say('폴더에 저장하려면 아래 버튼을 눌러 허용해 주세요');return false}
 say('‘'+dir.name+'’ 폴더에 저장하고 있어요…');try{const f=await dir.getFileHandle(o.name,{create:true}),w=await f.createWritable();await w.write(o.file);await w.close();if((await f.getFile()).size!==o.file.size)throw 0;o.saved=true;say('‘'+dir.name+'’ 폴더에 저장했어요 · '+o.name);const b=P.querySelector('[data-x=todir]');if(b)b.hidden=true;return true}catch(e){say('폴더에 저장하지 못했어요. 구글 드라이브가 켜져 있는지 확인하거나 [기기에 저장]을 눌러 주세요');return false}}
/* ---------- 고르는 창 ---------- */
function setup(){const g=(k,l)=>`<div class="recg" data-k="${k}">`+l.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`).join('')+'</div>',c=(k,t)=>`<label class="recc"><input type="checkbox" data-c="${k}"${S[k]?' checked':''}>${t}</label>`;
 P.innerHTML=`<div class="recb"><h3>영상 녹화</h3>`+(can()?`<span class="recl">화면 비율</span>${g('r',[['9:16','세로 9:16<br>쇼츠·릴스'],['1:1','정사각 1:1<br>피드'],['16:9','가로 16:9<br>유튜브']])}<span class="recl">화질</span>${g('q',[[720,'보통 720p'],[1080,'고화질 1080p']])}${c('snd','찬송·효과음 함께 녹음')}${c('solo','다른 방문자는 안 나오게')}${c('lab','양 이름표 숨기기')}${canDir?`<span class="recl">영상 저장 폴더</span><button type="button" class="recs" data-x="dir" style="margin-top:4px">${dir?esc(dir.name)+' · 바꾸기':'폴더 고르기 (구글 드라이브 등)'}</button>`:''}<p>버튼과 안내 글자는 영상에 들어가지 않아요. 한 번에 최대 3분까지 찍을 수 있어요.</p><button type="button" class="go" data-x="ready">촬영 화면 열기</button>`:`<p>이 브라우저에서는 녹화할 수 없어요. 크롬 최신 버전에서 열어 주세요.</p>`)+`<button type="button" class="recs" data-x="close">닫기</button></div>`;P.hidden=false}
P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.closest('.recg');if(g){S[g.dataset.k]=g.dataset.k==='q'?+b.dataset.v:b.dataset.v;save();g.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));return}
 const x=b.dataset.x;if(x==='close'){P.hidden=true;P.textContent='';drop()}else if(x==='dir')pick().then(o=>{if(o)setup()});else if(x==='ready'){if(dir)allow(true).then(stage);else stage()}else if(x==='todir'){if(dir)toDir(true);else pick().then(o=>{if(o)toDir(true)})}else if(x==='again'){drop();stage()}else if(x==='save')down();else if(x==='share')share();else if(x==='copy')navigator.clipboard.writeText(P.querySelector('textarea').value).then(()=>DSD.toast('복사했어요'),()=>{})});
P.addEventListener('change',e=>{const k=e.target.dataset.c;if(k){S[k]=e.target.checked?1:0;save()}});
/* ---------- 촬영 화면 ---------- */
function place(){if(!R.size)return;const [w,h]=R.size,W=view.clientWidth,H=view.clientHeight,k=Math.min(W/w,H/h);cv.style.width=Math.round(w*k)+'px';cv.style.height=Math.round(h*k)+'px'}
function stage(){P.hidden=true;P.textContent='';R.size=dims();R.solo=!!S.solo;R.nolab=!!S.lab;document.body.classList.add('recm');place();requestAnimationFrame(place);waitBar()}
function leave(){R.size=null;R.solo=R.nolab=false;document.body.classList.remove('recm');cv.style.width=cv.style.height='';bar.hidden=true;$('goPop').hidden=true;window.dispatchEvent(new Event('resize'))}
new ResizeObserver(place).observe(view);
function waitBar(){bar.className='wait';bar.innerHTML='<button type="button" class="st" data-b="go">● 녹화 시작</button><button type="button" data-b="move">이동</button><button type="button" data-b="out">나가기</button>';bar.hidden=false}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.b;if(k==='go')start();else if(k==='stop')stop();else if(k==='out')leave();else if(k==='move'){const p=$('goPop');p.hidden=!p.hidden}});
/* ---------- 녹화 ---------- */
let rec=null,chunks=[],t0=0,tick=0,nodes=[],songs=new Map(),out=null;
function sound(stream){const {AC,master}=DSD_AU();if(!AC)return;const d=AC.createMediaStreamDestination();master.connect(d);nodes=[[master,d]];stream.addTrack(d.stream.getAudioTracks()[0]);
 /* 찬송은 다른 주소의 음원이라, 재생 중인 소리를 따로 받아서 섞어요 (곡이 바뀌면 다시 이어요) */
 const g=AC.createGain();g.gain.value=0;g.connect(d);let src=null,key='';nodes.poll=()=>{const H=DSD_HY,A=H.el;if(!A||H.synth||!DSD_HYON()){g.gain.value=0;return}g.gain.setTargetAtTime(A.paused?0:Math.min(1,A.volume*1.6),AC.currentTime,.08);if(H.h&&!A.paused)songs.set(H.h.t,H.h);
  if(key!==H.key&&A.readyState>2&&!A.paused){try{const s=A.captureStream();if(s.getAudioTracks().length){if(src)src.disconnect();src=AC.createMediaStreamSource(s);src.connect(g);key=H.key}}catch(e){nodes.bad=true;key=H.key}}};nodes.poll()}
function start(){const type=MIME(),stream=cv.captureStream(30);songs=new Map();nodes=[];if(S.snd)try{sound(stream)}catch(e){nodes.bad=true}
 const px=R.size[0]*R.size[1];chunks=[];try{rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:px>1.2e6?12e6:6e6,audioBitsPerSecond:160000})}catch(e){DSD.toast('녹화를 시작하지 못했어요');return}
 rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};rec.onerror=()=>stop();rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(tick);nodes.forEach(([a,b])=>{try{a.disconnect(b)}catch(e){}});const m=(rec.mimeType||type).split(';')[0],sec=(Date.now()-t0)/1000;rec=null;leave();if(!chunks.length){document.body.append('');DSD.toast('영상이 만들어지지 않았어요. 다시 찍어 주세요');return}done(new Blob(chunks,{type:m}),m,sec)};
 rec.start(1000);t0=Date.now();$('goPop').hidden=true;bar.className='';bar.innerHTML='<i></i><b>0:00</b><button type="button" data-b="move">이동</button><button type="button" class="st" data-b="stop">■ 정지</button>';
 tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000),b=bar.querySelector('b');if(b)b.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(nodes.poll)nodes.poll();if(s>=MAX)stop()},250)}
function stop(){if(rec&&rec.state!=='inactive')rec.stop()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec)stop()});
function drop(){if(out){URL.revokeObjectURL(out.url);out=null}}
function done(blob,m,sec){drop();const d=new Date(),z=n=>String(n).padStart(2,'0'),ext=m.includes('mp4')?'mp4':'webm',name=`dosimdang_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.${ext}`,file=new File([blob],name,{type:m});out={url:URL.createObjectURL(blob),name,file};
 const cr=[...songs.values()].filter(h=>h.l!=='PD'&&h.l!=='CC0').map(h=>`♪ ${h.t} — ${h.w} (${h.l}, Wikimedia Commons)`),sa=[...songs.values()].some(h=>/SA/.test(h.l)),sh=!!(navigator.canShare&&navigator.canShare({files:[file]}));
 P.innerHTML=`<div class="recb"><h3>영상이 만들어졌어요</h3><video controls playsinline src="${out.url}"></video><p>${Math.max(1,Math.round(sec))}초 · ${(blob.size/1048576).toFixed(1)}MB · ${ext.toUpperCase()}${ext==='webm'?'<br>이 브라우저는 WEBM으로만 만들어요. 인스타그램에는 안 올라갈 수 있으니 크롬을 최신으로 업데이트해 주세요.':''}</p>`+(cr.length?`<span class="recl">영상 설명에 꼭 넣어 주세요 (음원 출처)</span><textarea readonly>${esc(cr.join('\n'))}</textarea>${sa?'<p>이 음원은 같은 이용 조건(CC BY-SA)으로 공유해야 해요. 부담되면 소리 없이 찍고 SNS 음악을 넣으세요.</p>':''}<button type="button" class="recs" data-x="copy">출처 복사</button>`:'')+(canDir?`<p id="recMsg" role="status" style="color:var(--gold2)"></p><button type="button" class="go" data-x="todir">${dir?'‘'+esc(dir.name)+'’ 폴더에 저장':'저장 폴더 고르고 저장'}</button><button type="button" class="recs" data-x="save">기기에 저장</button>`:`<button type="button" class="go" data-x="save">기기에 저장</button>`)+`${sh?'<button type="button" class="recs" data-x="share">SNS로 공유</button>':''}<button type="button" class="recs" data-x="again">다시 찍기</button><button type="button" class="recs" data-x="close">닫기</button></div>`;P.hidden=false;R.last=out;if(dir)toDir(false)}
function down(){if(!out)return;const a=document.createElement('a');a.href=out.url;a.download=out.name;document.body.append(a);a.click();a.remove()}
async function share(){try{await navigator.share({files:[out.file]})}catch(e){if(e&&e.name!=='AbortError')DSD.toast('공유하지 못했어요. 저장한 뒤 올려 주세요')}}
btn.onclick=setup;R.open=setup;
if(new URLSearchParams(location.search).get('rec')){const w=setInterval(()=>{if($('gate').hidden){clearInterval(w);setup()}},400)}
})();
