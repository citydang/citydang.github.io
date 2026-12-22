{
const $=id=>document.getElementById(id);
/* ================= storage & data ================= */
const LS={get(k,d){try{const v=localStorage.getItem('chapel.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('chapel.'+k,JSON.stringify(v))}catch(e){}}};
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=dkey(new Date());
let stats=LS.get('stats',{days:0,last:'',total:0,todayN:0,candles:0,day:''});
if(stats.day!==today){stats.day=today;stats.todayN=0;stats.candles=0}
let notes=LS.get('notes',[]);if(!Array.isArray(notes))notes=[];
const WOOL={
 white:{n:'흰 양',body:'#fbf7ef',face:'#f0d9bb',leg:'#4a3a33'},
 cream:{n:'크림 양',body:'#f2deb6',face:'#6e4a31',leg:'#4a3226'},
 gray:{n:'구름 양',body:'#d4dae2',face:'#4a4f5c',leg:'#363a44'},
 black:{n:'까만 양',body:'#4a4344',face:'#efd8bb',leg:'#241f20'}
};
/* 성경전서 개역한글판(1961) — 2011년 저작재산권 보호기간 소멸 */
const VERSES=[["여호와는 나의 목자시니 내가 부족함이 없으리로다", "시편 23:1"], ["수고하고 무거운 짐진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라", "마태복음 11:28"], ["아무것도 염려하지 말고 오직 모든 일에 기도와 간구로 너희 구할 것을 감사함으로 하나님께 아뢰라 그리하면 모든 지각에 뛰어난 하나님의 평강이 그리스도 예수 안에서 너희 마음과 생각을 지키시리라", "빌립보서 4:6-7"], ["두려워 말라 내가 너와 함께 함이니라 놀라지 말라 나는 네 하나님이 됨이니라 내가 너를 굳세게 하리라 참으로 너를 도와 주리라 참으로 나의 의로운 오른손으로 너를 붙들리라", "이사야 41:10"], ["평안을 너희에게 끼치노니 곧 나의 평안을 너희에게 주노라 내가 너희에게 주는 것은 세상이 주는 것 같지 아니하니라 너희는 마음에 근심도 말고 두려워하지도 말라", "요한복음 14:27"], ["항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라 이는 그리스도 예수 안에서 너희를 향하신 하나님의 뜻이니라", "데살로니가전서 5:16-18"], ["하나님은 우리의 피난처시요 힘이시니 환난 중에 만날 큰 도움이시라", "시편 46:1"], ["사람이 마음으로 자기의 길을 계획할지라도 그 걸음을 인도하는 자는 여호와시니라", "잠언 16:9"], ["나 여호와가 말하노라 너희를 향한 나의 생각은 내가 아나니 재앙이 아니라 곧 평안이요 너희 장래에 소망을 주려 하는 생각이라", "예레미야 29:11"], ["오직 여호와를 앙망하는 자는 새 힘을 얻으리니 독수리의 날개 치며 올라감 같을 것이요 달음박질하여도 곤비치 아니하겠고 걸어가도 피곤치 아니하리로다", "이사야 40:31"], ["내가 산을 향하여 눈을 들리라 나의 도움이 어디서 올꼬 나의 도움이 천지를 지으신 여호와에게서로다", "시편 121:1-2"], ["너희 염려를 다 주께 맡겨 버리라 이는 저가 너희를 권고하심이니라", "베드로전서 5:7"], ["네 짐을 여호와께 맡겨 버리라 너를 붙드시고 의인의 요동함을 영영히 허락지 아니하시리로다", "시편 55:22"], ["우리가 알거니와 하나님을 사랑하는 자 곧 그 뜻대로 부르심을 입은 자들에게는 모든 것이 합력하여 선을 이루느니라", "로마서 8:28"], ["내가 네게 명한 것이 아니냐 마음을 강하게 하고 담대히 하라 두려워 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라 하시니라", "여호수아 1:9"], ["여호와는 나의 빛이요 나의 구원이시니 내가 누구를 두려워하리요 여호와는 내 생명의 능력이시니 내가 누구를 무서워하리요", "시편 27:1"], ["그러므로 내일 일을 위하여 염려하지 말라 내일 일은 내일 염려할 것이요 한 날 괴로움은 그 날에 족하니라", "마태복음 6:34"], ["하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 저를 믿는 자마다 멸망치 않고 영생을 얻게 하려 하심이니라", "요한복음 3:16"], ["사랑은 오래 참고 사랑은 온유하며 투기하는 자가 되지 아니하며 사랑은 자랑하지 아니하며 교만하지 아니하며 무례히 행치 아니하며 자기의 유익을 구치 아니하며 성내지 아니하며 악한 것을 생각지 아니하며 불의를 기뻐하지 아니하며 진리와 함께 기뻐하고 모든 것을 참으며 모든 것을 믿으며 모든 것을 바라며 모든 것을 견디느니라", "고린도전서 13:4-7"], ["너의 길을 여호와께 맡기라 저를 의지하면 저가 이루시고", "시편 37:5"], ["여호와의 자비와 긍휼이 무궁하시므로 우리가 진멸되지 아니함이니이다 이것이 아침마다 새로우니 주의 성실이 크도소이다", "예레미야애가 3:22-23"], ["예수 그리스도는 어제나 오늘이나 영원토록 동일하시니라", "히브리서 13:8"], ["내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라", "빌립보서 4:13"], ["지존자의 은밀한 곳에 거하는 자는 전능하신 자의 그늘 아래 거하리로다 내가 여호와를 가리켜 말하기를 저는 나의 피난처요 나의 요새요 나의 의뢰하는 하나님이라 하리니", "시편 91:1-2"]];
let vIdx=Math.abs(Math.floor(new Date(today).getTime()/864e5))%VERSES.length;
const GREETS=['안녕하세요','평안하세요','반가워요','함께 기도해요','오늘도 힘내세요','감사합니다','축복합니다','아멘'];

/* 식당·공부방 전시 내용 — content.js에서 채워요 */
const CONTENT=(()=>{const u=window.CENTER_CONTENT||{},r=u.restaurant||{},st=u.study||{},d=u.donate||{},bd=u.board||{};const arr=v=>Array.isArray(v)?v:[];
 return{center:String(u.center||''),restaurant:{month:String(r.month||''),meals:arr(r.meals),photos:arr(r.photos)},study:{study:arr(st.study),trip:arr(st.trip)},apply:{email:String((u.apply||{}).email||'').trim(),form:String((u.apply||{}).form||'').trim()},ad:arr(u.ad),donate:{restaurant:String(d.restaurant||''),study:String(d.study||''),how:String(d.how||''),account:String(d.account||''),contact:String(d.contact||''),link:String(d.link||'')},board:{notices:arr(bd.notices).map(v=>String(v||'').slice(0,60)).filter(Boolean),thanks:arr(bd.thanks).map(v=>String(v||'').slice(0,40)).filter(Boolean)}}})();
function safeSrc(s){s=String(s||'');if(/^https:\/\//.test(s))return s;if(/^[\w\-./가-힣 ()]+$/.test(s)&&!s.includes('..')&&!s.startsWith('/'))return s;return ''}
function photoList(g){return g==='ad'?CONTENT.ad:g==='meal'?CONTENT.restaurant.photos:g==='trip'?CONTENT.study.trip:CONTENT.study.study}

/* ================= me ================= */
let me={sc:'p',x:0,z:9,y:0,r:Math.PI,path:[],seat:-1,target:-1,goal:'',act:'idle',nick:'',wool:'white',say:{i:-1,n:0},emo:0};
const sw=LS.get('wool','white');if(WOOL[sw])me.wool=sw;
let entered=false;
const wb=$('wools');
wb.innerHTML=Object.entries(WOOL).map(([k,w])=>`<button type="button" data-w="${k}" aria-pressed="${k===me.wool}"><i style="background:${w.body}"></i>${w.n}</button>`).join('');
wb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;me.wool=b.dataset.w;wb.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('greets').innerHTML=GREETS.map((g,i)=>`<button type="button" data-i="${i}">${g}</button>`).join('');

function saveStats(){LS.set('stats',stats);renderStats()}
function renderStats(){$('mine').innerHTML=`함께한 날 <b>${Math.max(1,stats.days|0)}</b>일`}
let tt;function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2400)}
const PANEL={bible:['bible'],menu:['sMenu'],photos:['sPhotos'],donate:['sDonate'],reports:['sReports'],greet:['sGreet'],pray:['sPray','sSeat'],go:['goPop'],dress:['dressOv'],wall:['wallOv'],shoot:['boothOv'],play:['clawOv']};
const shown=id=>{const e=$(id);return !!e&&!e.hidden};
function panelSync(){document.body.classList.toggle('sopen',[...document.querySelectorAll('.side')].some(s=>!s.hidden));document.querySelectorAll('#rail button').forEach(b=>{const p=PANEL[b.dataset.a];if(p)b.classList.toggle('on',p.some(shown))})}
function openS(id){if(window.DSD_GARDEN)DSD_GARDEN.close();document.querySelectorAll('.side').forEach(s=>{if(s.id!==id&&!s.hidden)closeS(s.id)});$('goPop').hidden=true;$(id).hidden=false;panelSync()}
function closeS(id){$(id).hidden=true;if(id==='sPray')endPray(false);panelSync()}
/* 창이 어떤 방법으로 닫혀도 미니맵이 다시 보이게 */
{const o=new MutationObserver(()=>panelSync());document.querySelectorAll('.side').forEach(e=>o.observe(e,{attributes:true,attributeFilter:['hidden']}))}
window.DSD_PANEL=()=>panelSync();window.DSD_PRAY=()=>startPray();
function closeGo(){$('goPop').hidden=true;panelSync()}
document.querySelectorAll('.side').forEach(s=>s.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeS(s.id)}));
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.side:not([hidden])').forEach(s=>closeS(s.id))});

/* ================= audio ================= */
let AC=null,master=null;
function audio(){try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.55;master.connect(AC.destination)}if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
let bellSwing=0;
function bell(vol=1){bellSwing=1;const a=audio();if(!a)return;const t=a.currentTime;
 [[1,.5],[2.01,.26],[2.76,.18],[4.1,.1],[5.4,.06]].forEach(([r,g])=>{const o=a.createOscillator(),v=a.createGain();o.type='sine';o.frequency.value=392*r;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*.6*vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+4/Math.sqrt(r));o.connect(v);v.connect(master);o.start(t);o.stop(t+4.2)})}
function chime(hi){const a=audio();if(!a)return;const t=a.currentTime;(hi?[2093,2637,3136]:[1568,2349]).forEach((f,i)=>{const o=a.createOscillator(),v=a.createGain();o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(0,t+i*.07);v.gain.linearRampToValueAtTime(.06,t+i*.07+.01);v.gain.exponentialRampToValueAtTime(.0001,t+i*.07+1.2);o.connect(v);v.connect(master);o.start(t+i*.07);o.stop(t+1.5)})}
/* public-domain hymn tune (New Britain) */
const F={D4:293.66,E4:329.63,G4:392,A4:440,B4:493.88,D5:587.33};
const TUNE=[['D4',1],['G4',2],['B4',.5],['G4',.5],['B4',2],['A4',1],['G4',2],['E4',1],['D4',2],['D4',1],['G4',2],['B4',.5],['G4',.5],['B4',2],['A4',1],['D5',3],['D5',2],['B4',1],['D5',2],['B4',.5],['G4',.5],['B4',2],['A4',1],['G4',2],['E4',1],['D4',2],['D4',1],['G4',2],['B4',.5],['G4',.5],['B4',2],['A4',1],['G4',3]];
let hymnNodes=[],hymnOn=false,hymnEnd=null;
function organ(f,t,d,g){[[1,'sine',.16],[2,'triangle',.05],[3,'sine',.025],[.5,'sine',.05]].forEach(([m,ty,gg])=>{const o=AC.createOscillator(),v=AC.createGain();o.type=ty;o.frequency.value=f*m;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(gg*g,t+.06);v.gain.setValueAtTime(gg*g,t+d*.9);v.gain.linearRampToValueAtTime(0,t+d*.9+.18);o.connect(v);v.connect(master);o.start(t);o.stop(t+d+.3);hymnNodes.push(o)})}
function organTune(){const a=audio();if(!a)return;let t=a.currentTime+.15;const beat=.66,total=TUNE.reduce((s,n)=>s+n[1],0)*beat;
 organ(98,t,total,.6);organ(146.83,t,total,.35);TUNE.forEach(([n,b])=>{organ(F[n],t,b*beat,1);t+=b*beat});hymnEnd=setTimeout(()=>{hymnNodes=[];if(hymnOn&&HY.synth)organTune()},(total+4)*1000)}
/* 24시간 찬송 방송: 곡을 고르지 않고, 서버 시각에 맞춰 모두가 같은 부분을 들어요 */
const HY={el:null,mode:'',key:'',off:0,synced:false,timer:0,fade:0,fails:0,synth:false,wait:false,h:null};
window.DSD_HY=HY;const hyNow=()=>Date.now()+HY.off;
async function hySync(){if(HY.synced)return;HY.synced=true;try{const a=Date.now(),r=await fetch('hymns.js?clock='+a,{method:'HEAD',cache:'no-store'}),b=Date.now(),d=Date.parse(r.headers.get('date')||'');if(d)HY.off=Math.abs(d+500-(a+b)/2)<1500?0:d+500-(a+b)/2}catch(e){}}
function hyUnlock(){if(!HY.el){HY.el=new Audio();HY.el.preload='auto';HY.el.addEventListener('ended',()=>setTimeout(hyTick,300));HY.el.addEventListener('error',()=>{if(HY.el.dataset.k==='1'&&hymnOn)hyFail()});HY.el.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';const p=HY.el.play();p&&p.catch(()=>{});hySync()}}
const hyVol=h=>clamp(Math.pow(10,(-27-h.d)/20),.12,1);
function hyFade(to,ms,then){clearInterval(HY.fade);const A=HY.el,from=A.volume,t0=Date.now();HY.fade=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/ms);A.volume=clamp(from+(to-from)*k,0,1);if(k>=1){clearInterval(HY.fade);then&&then()}},50)}
function hyPlay(){const p=HY.el.play();p&&p.then(()=>{HY.wait=false},e=>{if(e&&e.name==='NotAllowedError'&&!HY.wait){HY.wait=true;toast('화면을 한 번 누르면 찬송이 흘러나와요')}})}
function hyFail(){HY.fails++;if(HY.fails>=3){HY.synth=true;HY.el.pause();hyLabel();if(!hymnNodes.length)organTune();return}const c=window.hymnAt(HY.mode,hyNow()),L=window.HYMNS[HY.mode].filter(h=>h!==HY.h&&(!h.x||HY.h.x));hyLoad(L[(HY.fails*5)%L.length],0,c.key)}
function hyLoad(h,pos,key){const A=HY.el;HY.h=h;HY.key=key;HY.len=h.s;clearInterval(HY.fade);A.dataset.k='1';A.volume=0;A.src='https://upload.wikimedia.org/wikipedia/commons/'+h.f;const my=key;
 A.onloadedmetadata=()=>{if(HY.key!==my||!hymnOn)return;const c=window.hymnAt(HY.mode,hyNow()),p=c.key===my&&c.h===h?c.pos:pos;if(p>1.5&&p<A.duration-1)A.currentTime=p};
 A.onplaying=()=>{HY.fails=0;if(HY.key!==my)return;hyFade(hyVol(h),1400);const c=window.hymnAt(HY.mode,hyNow());if(c.key===my&&c.h===h&&Math.abs(A.currentTime-c.pos)>3&&c.pos<A.duration-2&&!A.dataset.fix){A.dataset.fix='1';A.currentTime=c.pos+.4}};delete A.dataset.fix;hyPlay();hyLabel()}
function hyTick(){if(!hymnOn||HY.synth||!HY.el)return;const c=window.hymnAt(HY.mode,hyNow());if(c.key!==HY.key){if(c.pos>c.h.s)return;hyLoad(c.h,c.pos,c.key)}else if(HY.el.paused&&!HY.el.ended&&!HY.wait)hyPlay()}
/* 곡 정보는 닫아 두는 것이 기본, 음표 옆 버튼으로 열고 닫아요 */
let hyOpen=false;$('hyInfo').onclick=()=>{hyOpen=!hyOpen;hyLabel()};
function hyLabel(){const e=$('nowH'),i=$('hyInfo');i.hidden=!hymnOn;i.setAttribute('aria-expanded',hyOpen);i.setAttribute('aria-label',hyOpen?'곡 정보 닫기':'곡 정보 열기');e.hidden=!hymnOn||!hyOpen;if(!hymnOn)return;const h=HY.h;e.textContent='';const b=document.createElement('span'),q=document.createElement('small');if(HY.synth||!h){b.textContent='♪ 나 같은 죄인 살리신';q.textContent='오르간 반주'}else{b.textContent='♪ '+h.t;q.textContent=h.w+' · 출처 보기'}e.append(b,q)}
function hymnStart(mode){hyUnlock();audio();if(!window.HYMNS)return;hymnEndSynth();HY.mode=mode;HY.key='';HY.fails=0;HY.synth=false;hymnOn=true;hyTick();if(!HY.key)hyLabel();clearInterval(HY.timer);HY.timer=setInterval(hyTick,1000);setHymnBtn();pres()}
function hymnEndSynth(){clearTimeout(hymnEnd);hymnNodes.forEach(o=>{try{o.stop()}catch(e){}});hymnNodes=[]}
function hymn(mode){mode=mode==='inst'?'inst':'voice';if(hymnOn&&HY.mode===mode){LS.set('hymn','off');HY.all=false;stopHymn();toast('찬송을 껐어요. 버튼을 누르면 다시 들려요');return}LS.set('hymn',mode);HY.all=true;hymnStart(mode)}
/* 화면 왼쪽 위 버튼: 어느 장소에서나 켜고 끄기. 직접 켠 찬송은 장소를 옮겨도 이어져요 */
$('hyBtn').onclick=()=>{if(hymnOn)hymn(HY.mode);else{const m=LS.get('hymn','voice');hymn(m==='inst'?'inst':'voice')}};
function hymnAuto(){const m=LS.get('hymn','voice');if(m!=='off')hymnStart(m==='inst'?'inst':'voice')}
function stopHymn(){hymnOn=false;clearInterval(HY.timer);hymnEndSynth();HY.key='';if(HY.el&&!HY.el.paused)hyFade(0,500,()=>{if(!hymnOn)HY.el.pause()});hyLabel();setHymnBtn();pres()}
document.addEventListener('pointerup',()=>{if(HY.el&&HY.wait&&hymnOn){HY.wait=false;HY.key='';hyTick()}},true);
function setHymnBtn(){[['bHymn','voice','찬송가 듣기','찬송가 끄기'],['bInst','inst','반주만 듣기','반주 끄기']].forEach(([i,m,a,b])=>{const e=$(i),on=hymnOn&&HY.mode===m;e.classList.toggle('on',on);e.setAttribute('aria-pressed',on);e.querySelector('span').textContent=on?b:a});const h=$('hyBtn');h.classList.toggle('on',hymnOn);h.title=hymnOn?'찬송가 끄기':'찬송가 듣기';h.setAttribute('aria-label',h.title)}

/* ================= actions ================= */
let fx={goRoom(){},seatRandom(){},sparkle(){},hearts(){},bubble(){},enter(){},exit(){}};
function needEnter(){if(!entered){toast('먼저 들어가기를 눌러 주세요');return true}return false}
function lightCandle(){if(needEnter())return;stats.candles=(stats.candles|0)+1;saveStats();chime();toast('촛불을 밝혔어요 · 오늘 '+stats.candles+'개');pres()}
let curV=VERSES[vIdx];
function setPV(v){curV=v;const pv=$('pverse');pv.textContent=v[0];const s=document.createElement('small');s.textContent=v[1]+' (개역한글판)';pv.append(s)}
$('pnext').onclick=()=>{vIdx=(vIdx+1+Math.floor(Math.random()*(VERSES.length-1)))%VERSES.length;$('pmore').hidden=true;setPV(VERSES[vIdx])};
/* 마음에 맞는 말씀 찾기 — 적은 글의 낱말로 마음 상태를 고르고 개역한글판 구절을 골라 줘요 (저장·전송 없음) */
const THEMES={"worry": [["아무것도 염려하지 말고 오직 모든 일에 기도와 간구로 너희 구할 것을 감사함으로 하나님께 아뢰라 그리하면 모든 지각에 뛰어난 하나님의 평강이 그리스도 예수 안에서 너희 마음과 생각을 지키시리라", "빌립보서 4:6-7"], ["그러므로 내일 일을 위하여 염려하지 말라 내일 일은 내일 염려할 것이요 한 날 괴로움은 그 날에 족하니라", "마태복음 6:34"], ["너희 염려를 다 주께 맡겨 버리라 이는 저가 너희를 권고하심이니라", "베드로전서 5:7"], ["네 짐을 여호와께 맡겨 버리라 너를 붙드시고 의인의 요동함을 영영히 허락지 아니하시리로다", "시편 55:22"], ["주께서 심지가 견고한 자를 평강에 평강으로 지키시리니 이는 그가 주를 의뢰함이니이다", "이사야 26:3"]], "fear": [["두려워 말라 내가 너와 함께 함이니라 놀라지 말라 나는 네 하나님이 됨이니라 내가 너를 굳세게 하리라 참으로 너를 도와 주리라 참으로 나의 의로운 오른손으로 너를 붙들리라", "이사야 41:10"], ["내가 네게 명한 것이 아니냐 마음을 강하게 하고 담대히 하라 두려워 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라 하시니라", "여호수아 1:9"], ["여호와는 나의 빛이요 나의 구원이시니 내가 누구를 두려워하리요 여호와는 내 생명의 능력이시니 내가 누구를 무서워하리요", "시편 27:1"], ["내가 사망의 음침한 골짜기로 다닐지라도 해를 두려워하지 않을 것은 주께서 나와 함께 하심이라 주의 지팡이와 막대기가 나를 안위하시나이다", "시편 23:4"], ["하나님이 우리에게 주신 것은 두려워하는 마음이 아니요 오직 능력과 사랑과 근신하는 마음이니", "디모데후서 1:7"]], "sad": [["여호와는 마음이 상한 자에게 가까이 하시고 중심에 통회하는 자를 구원하시는도다", "시편 34:18"], ["애통하는 자는 복이 있나니 저희가 위로를 받을 것임이요", "마태복음 5:4"], ["모든 눈물을 그 눈에서 씻기시매 다시 사망이 없고 애통하는 것이나 곡하는 것이나 아픈 것이 다시 있지 아니하리니 처음 것들이 다 지나갔음이러라", "요한계시록 21:4"], ["그 노염은 잠깐이요 그 은총은 평생이로다 저녁에는 울음이 기숙할지라도 아침에는 기쁨이 오리로다", "시편 30:5"], ["상심한 자를 고치시며 저희 상처를 싸매시는도다", "시편 147:3"]], "tired": [["수고하고 무거운 짐진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라", "마태복음 11:28"], ["오직 여호와를 앙망하는 자는 새 힘을 얻으리니 독수리의 날개 치며 올라감 같을 것이요 달음박질하여도 곤비치 아니하겠고 걸어가도 피곤치 아니하리로다", "이사야 40:31"], ["내게 이르시기를 내 은혜가 네게 족하도다 이는 내 능력이 약한 데서 온전하여짐이라 하신지라 이러므로 도리어 크게 기뻐함으로 나의 여러 약한 것들에 대하여 자랑하리니 이는 그리스도의 능력으로 내게 머물게 하려 함이라", "고린도후서 12:9"], ["우리가 선을 행하되 낙심하지 말지니 피곤하지 아니하면 때가 이르매 거두리라", "갈라디아서 6:9"], ["내가 산을 향하여 눈을 들리라 나의 도움이 어디서 올꼬 나의 도움이 천지를 지으신 여호와에게서로다", "시편 121:1-2"]], "lonely": [["너는 마음을 강하게 하고 담대히 하라 그들을 두려워 말라 그들 앞에서 떨지 말라 이는 네 하나님 여호와 그가 너와 함께 행하실 것임이라 반드시 너를 떠나지 아니하시며 버리지 아니하시리라 하고", "신명기 31:6"], ["내 부모는 나를 버렸으나 여호와는 나를 영접하시리이다", "시편 27:10"], ["돈을 사랑치 말고 있는 바를 족한 줄로 알라 그가 친히 말씀하시기를 내가 과연 너희를 버리지 아니하고 과연 너희를 떠나지 아니하리라 하셨느니라", "히브리서 13:5"], ["내가 너희에게 분부한 모든 것을 가르쳐 지키게 하라 볼지어다 내가 세상 끝날까지 너희와 항상 함께 있으리라 하시니라", "마태복음 28:20"], ["여인이 어찌 그 젖 먹는 자식을 잊겠으며 자기 태에서 난 아들을 긍휼히 여기지 않겠느냐 그들은 혹시 잊을지라도 나는 너를 잊지 아니할 것이라", "이사야 49:15"]], "way": [["너는 마음을 다하여 여호와를 의뢰하고 네 명철을 의지하지 말라 너는 범사에 그를 인정하라 그리하면 네 길을 지도하시리라", "잠언 3:5-6"], ["사람이 마음으로 자기의 길을 계획할지라도 그 걸음을 인도하는 자는 여호와시니라", "잠언 16:9"], ["내가 너의 갈 길을 가르쳐 보이고 너를 주목하여 훈계하리로다", "시편 32:8"], ["주의 말씀은 내 발에 등이요 내 길에 빛이니이다", "시편 119:105"], ["나 여호와가 말하노라 너희를 향한 나의 생각은 내가 아나니 재앙이 아니라 곧 평안이요 너희 장래에 소망을 주려 하는 생각이라", "예레미야 29:11"], ["너희가 우편으로 치우치든지 좌편으로 치우치든지 네 뒤에서 말소리가 네 귀에 들려 이르기를 이것이 정로니 너희는 이리로 행하라 할 것이며", "이사야 30:21"]], "thanks": [["항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라 이는 그리스도 예수 안에서 너희를 향하신 하나님의 뜻이니라", "데살로니가전서 5:16-18"], ["이 날은 여호와의 정하신 것이라 이 날에 우리가 즐거워하고 기뻐하리로다", "시편 118:24"], ["감사함으로 그 문에 들어가며 찬송함으로 그 궁정에 들어가서 그에게 감사하며 그 이름을 송축할지어다", "시편 100:4"], ["주 안에서 항상 기뻐하라 내가 다시 말하노니 기뻐하라", "빌립보서 4:4"]], "relation": [["서로 인자하게 하며 불쌍히 여기며 서로 용서하기를 하나님이 그리스도 안에서 너희를 용서하심과 같이 하라", "에베소서 4:32"], ["누가 뉘게 혐의가 있거든 서로 용납하여 피차 용서하되 주께서 너희를 용서하신 것과 같이 너희도 그리하고", "골로새서 3:13"], ["할 수 있거든 너희로서는 모든 사람으로 더불어 평화하라", "로마서 12:18"], ["내 사랑하는 형제들아 너희가 알거니와 사람마다 듣기는 속히 하고 말하기는 더디 하며 성내기도 더디 하라 사람의 성내는 것이 하나님의 의를 이루지 못함이니라", "야고보서 1:19-20"], ["유순한 대답은 분노를 쉬게 하여도 과격한 말은 노를 격동하느니라", "잠언 15:1"]], "guilt": [["만일 우리가 우리 죄를 자백하면 저는 미쁘시고 의로우사 우리 죄를 사하시며 모든 불의에서 우리를 깨끗케 하실 것이요", "요한일서 1:9"], ["여호와께서 말씀하시되 오라 우리가 서로 변론하자 너희 죄가 주홍 같을지라도 눈과 같이 희어질 것이요 진홍같이 붉을지라도 양털같이 되리라", "이사야 1:18"], ["그러므로 이제 그리스도 예수 안에 있는 자에게는 결코 정죄함이 없나니", "로마서 8:1"], ["그런즉 누구든지 그리스도 안에 있으면 새로운 피조물이라 이전 것은 지나갔으니 보라 새 것이 되었도다", "고린도후서 5:17"], ["여호와의 자비와 긍휼이 무궁하시므로 우리가 진멸되지 아니함이니이다 이것이 아침마다 새로우니 주의 성실이 크도소이다", "예레미야애가 3:22-23"]], "sick": [["여호와여 주는 나의 찬송이시오니 나를 고치소서 그리하시면 내가 낫겠나이다 나를 구원하소서 그리하시면 내가 구원을 얻으리이다", "예레미야 17:14"], ["내 영혼아 여호와를 송축하며 그 모든 은택을 잊지 말지어다 저가 네 모든 죄악을 사하시며 네 모든 병을 고치시며", "시편 103:2-3"], ["그가 찔림은 우리의 허물을 인함이요 그가 상함은 우리의 죄악을 인함이라 그가 징계를 받음으로 우리가 평화를 누리고 그가 채찍에 맞음으로 우리가 나음을 입었도다", "이사야 53:5"], ["여호와께서 쇠약한 병상에서 저를 붙드시고 저의 병중 그 자리를 다 고쳐 펴시나이다", "시편 41:3"]], "work": [["무슨 일을 하든지 마음을 다하여 주께 하듯 하고 사람에게 하듯 하지 말라", "골로새서 3:23"], ["너희는 먼저 그의 나라와 그의 의를 구하라 그리하면 이 모든 것을 너희에게 더하시리라", "마태복음 6:33"], ["나의 하나님이 그리스도 예수 안에서 영광 가운데 그 풍성한 대로 너희 모든 쓸 것을 채우시리라", "빌립보서 4:19"], ["너의 길을 여호와께 맡기라 저를 의지하면 저가 이루시고", "시편 37:5"], ["너의 행사를 여호와께 맡기라 그리하면 너의 경영하는 것이 이루리라", "잠언 16:3"]], "family": [["자식은 여호와의 주신 기업이요 태의 열매는 그의 상급이로다", "시편 127:3"], ["모든 겸손과 온유로 하고 오래 참음으로 사랑 가운데서 서로 용납하고", "에베소서 4:2"], ["가로되 주 예수를 믿으라 그리하면 너와 네 집이 구원을 얻으리라 하고", "사도행전 16:31"], ["마땅히 행할 길을 아이에게 가르치라 그리하면 늙어도 그것을 떠나지 아니하리라", "잠언 22:6"]], "love": [["사랑은 오래 참고 사랑은 온유하며 투기하는 자가 되지 아니하며 사랑은 자랑하지 아니하며 교만하지 아니하며 무례히 행치 아니하며 자기의 유익을 구치 아니하며 성내지 아니하며 악한 것을 생각지 아니하며 불의를 기뻐하지 아니하며 진리와 함께 기뻐하고 모든 것을 참으며 모든 것을 믿으며 모든 것을 바라며 모든 것을 견디느니라", "고린도전서 13:4-7"], ["사랑 안에 두려움이 없고 온전한 사랑이 두려움을 내어쫓나니 두려움에는 형벌이 있음이라 두려워하는 자는 사랑 안에서 온전히 이루지 못하였느니라", "요한일서 4:18"], ["내 계명은 곧 내가 너희를 사랑한 것같이 너희도 서로 사랑하라 하는 이것이니라", "요한복음 15:12"], ["사랑은 이웃에게 악을 행치 아니하나니 그러므로 사랑은 율법의 완성이니라", "로마서 13:10"]], "hope": [["보라 내가 새 일을 행하리니 이제 나타낼 것이라 너희가 그것을 알지 못하겠느냐 정녕히 내가 광야에 길과 사막에 강을 내리니", "이사야 43:19"], ["소망의 하나님이 모든 기쁨과 평강을 믿음 안에서 너희에게 충만케 하사 성령의 능력으로 소망이 넘치게 하시기를 원하노라", "로마서 15:13"], ["믿음은 바라는 것들의 실상이요 보지 못하는 것들의 증거니", "히브리서 11:1"], ["여호와의 자비와 긍휼이 무궁하시므로 우리가 진멸되지 아니함이니이다 이것이 아침마다 새로우니 주의 성실이 크도소이다", "예레미야애가 3:22-23"]], "general": [["여호와는 나의 목자시니 내가 부족함이 없으리로다", "시편 23:1"], ["평안을 너희에게 끼치노니 곧 나의 평안을 너희에게 주노라 내가 너희에게 주는 것은 세상이 주는 것 같지 아니하니라 너희는 마음에 근심도 말고 두려워하지도 말라", "요한복음 14:27"], ["우리가 알거니와 하나님을 사랑하는 자 곧 그 뜻대로 부르심을 입은 자들에게는 모든 것이 합력하여 선을 이루느니라", "로마서 8:28"], ["여호와는 네게 복을 주시고 너를 지키시기를 원하며 여호와는 그 얼굴로 네게 비취사 은혜 베푸시기를 원하며 여호와는 그 얼굴을 네게로 향하여 드사 평강 주시기를 원하노라 할지니라 하라", "민수기 6:24-26"]]};
const MOOD={
 crisis:{w:['죽고 싶','죽고싶','자살','사라지고 싶','사라지고싶','끝내고 싶','살기 싫','살고 싶지','삶을 끝','죽어버리','죽는 게','자해','목숨','극단적','없어지고 싶','없어지고싶','죽을래','안 깨어났'],l:'',c:''},
 worry:{w:['걱정','불안','염려','초조','긴장','잠이 안','잠을 못','불면','조마','막막','어떡하','어떻게 하지','신경 쓰'],l:'걱정과 불안 속에 있는 분께',c:'걱정이 많은 하루였나 봐요. 그 무게를 잠시 내려놓아도 괜찮아요'},
 fear:{w:['무서','무섭','두려','겁','공포','떨려','떨리'],l:'두려운 마음이 드는 분께',c:'두려운 마음이 드는 건 자연스러운 일이에요. 혼자 견디지 않아도 돼요'},
 sad:{w:['슬프','슬퍼','슬픔','우울','눈물','울고','울었','울어','상실','떠나보','돌아가셨','잃었','잃어','이별','헤어','마음이 아프','속상','서러','허전'],l:'마음이 아픈 분께',c:'많이 아프셨겠어요. 울어도 괜찮아요, 위로가 곁에 있어요'},
 tired:{w:['지쳐','지친','지침','피곤','힘들','힘든','힘이 없','번아웃','버거','벅차','쉬고 싶','무기력','의욕'],l:'지치고 힘든 분께',c:'정말 애쓰셨어요. 오늘은 조금 쉬어 가도 괜찮아요'},
 lonely:{w:['외로','외롭','혼자','고독','쓸쓸','아무도','버림','소외','왕따'],l:'외로움을 느끼는 분께',c:'혼자라고 느껴질 때에도 당신은 잊히지 않았어요'},
 way:{w:['진로','결정','선택','고민','방향','미래','앞날','갈피','모르겠','어디로','계획','이직','전공','입시','갈림길'],l:'길을 찾고 있는 분께',c:'어느 길로 가야 할지 막막할 때, 한 걸음씩 비춰 주는 빛을 구해 보세요'},
 thanks:{w:['감사','고마','기쁘','기뻐','기쁨','행복','좋은 일','합격','축하','설레'],l:'감사와 기쁨이 있는 분께',c:'감사한 마음이 가득하네요. 그 기쁨을 오래 간직하세요'},
 relation:{w:['화가','화나','분노','미워','미움','싫어','용서','다퉜','싸웠','싸움','갈등','서운','배신','상처 받','상처를 받','상사','동료'],l:'사람 때문에 마음이 다친 분께',c:'사람 때문에 마음이 다쳤군요. 먼저 내 마음부터 돌봐 주세요'},
 guilt:{w:['죄책','후회','잘못','실수','죄를','자책','부끄','미안'],l:'지난 일이 마음에 걸리는 분께',c:'지난 일로 스스로를 너무 다그치지 마세요. 다시 시작할 수 있어요'},
 sick:{w:['아파','아프','병원','수술','질병','투병','건강','진단','치료','통증','입원'],l:'몸이 아픈 분께',c:'몸이 아픈 시간은 마음도 함께 지치게 하죠. 회복을 위해 함께 기도해요'},
 work:{w:['직장','회사','업무','일이 많','돈','경제','빚','월급','사업','장사','취업','면접','시험','공부','실적','영업','매출','생계'],l:'일과 삶의 무게를 지는 분께',c:'일과 생계의 무게가 크게 느껴지는 날이네요. 오늘 할 몫만 해도 충분해요'},
 family:{w:['가족','부모','엄마','아빠','어머니','아버지','자녀','아이','아들','딸','남편','아내','육아','형제','자매'],l:'가족을 생각하는 분께',c:'가족을 향한 마음이 느껴져요. 그 사랑이 지켜지도록 기도해요'},
 love:{w:['사랑','연애','짝사랑','남자친구','여자친구','남친','여친','고백'],l:'사랑하는 마음을 품은 분께',c:'사랑하는 마음은 소중해요. 그 마음이 따뜻하게 자라길 바라요'},
 hope:{w:['새로운','새출발','새 출발','시작','희망','소망','다시','회복'],l:'새로운 시작 앞에 선 분께',c:'새로운 시작을 앞두고 있군요. 그 길에 소망이 함께하길 바라요'}
};
let lastFound='';
function findVerse(text){
 const t=' '+text.replace(/\s+/g,' ')+' ';
 if(MOOD.crisis.w.some(w=>t.includes(w)))return{k:'crisis',v:THEMES.sad[0]};
 const sc=Object.keys(MOOD).filter(k=>k!=='crisis').map((k,i)=>[k,MOOD[k].w.reduce((n,w)=>n+(t.includes(w)?1:0),0)+(/thanks|love|hope/.test(k)?-.1:k==='sad'?.05:0),i]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
 const k=sc[0]?sc[0][0]:'general',k2=sc[1]&&sc[1][1]>=.9?sc[1][0]:'',m=MOOD[k]||{l:'오늘 당신에게',c:'어떤 마음이든 괜찮아요. 적어 주신 마음 곁에 이 말씀을 놓아 드려요'};
 const pool=THEMES[k].filter(v=>v[1]!==lastFound);const v=pool[Math.floor(Math.random()*pool.length)]||THEMES[k][0];lastFound=v[1];
 return{k,v,label:m.l,words:[m.c+'.'].concat(k2?[MOOD[k2].c+'.']:[])};
}
function crisisBox(box){box.innerHTML='';const b=document.createElement('b');b.textContent='지금 많이 힘드시군요';const tel=n=>{const a=document.createElement('a');a.href='tel:'+n;a.textContent=n;return a};box.append(b,'여기까지 적어 주셔서 고마워요. 이 마음을 혼자 견디지 않으셨으면 해요. 지금 바로 이야기 나눌 수 있는 곳이 있어요. 자살예방상담전화 ',tel('109'),' (24시간). 당장 위험하다면 ',tel('119'),'에 연락해 주세요. 가까이 있는 믿을 만한 사람에게 "지금 같이 있어 줘"라고 말해 보는 것도 좋아요.')}
$('pfind').onclick=()=>{const text=$('ptext').value.trim(),more=$('pmore');if(!text){toast('먼저 마음을 적어 주세요');$('ptext').focus();return}
 const r=findVerse(text);if(r.k==='crisis'){more.innerHTML='';const d=document.createElement('div');d.className='hx';crisisBox(d);more.append(d)}
 else{setPV(r.v);DSD_MIND.render(more,r,text)}
 more.hidden=false;chime(true);(r.k==='crisis'?more:$('pverse')).scrollIntoView({block:'start',behavior:'smooth'})};
$('pbible').onclick=()=>{DSD_BIBLE.open();panelSync()};
let prayT0=0,prayTick=null;
let pickMode=false;
function startPray(){
 if(needEnter())return;
 if(me.sc!=='c'){fx.enter(()=>startPray());return}
 if(me.seat<0||me.path.length){openS('sSeat');return}
 beginPray();
}
function beginPray(){
 pickMode=false;
 me.path=[];me.goal='';me.act='pray';if(me.seat<0)me.r=Math.PI;pres();
 setPV(curV);
 prayT0=Date.now();$('ptime').textContent='0:00';clearInterval(prayTick);
 prayTick=setInterval(()=>{const s=Math.floor((Date.now()-prayT0)/1000);$('ptime').textContent=Math.floor(s/60)+':'+pad(s%60)},1000);
 $('pmore').hidden=true;openS('sPray');
}
function endPray(amen){
 clearInterval(prayTick);
 if(me.act==='pray')me.act=me.seat>=0?'sit':'idle';
 if(!amen){pres();return}
 const txt=$('ptext').value.trim();
 if(txt){notes.unshift({id:Date.now(),d:today,t:txt.slice(0,500),a:false});LS.set('notes',notes)}
 $('ptext').value='';
 stats.todayN=(stats.todayN|0)+1;stats.total=(stats.total|0)+1;saveStats();
 fx.sparkle(me.x,me.y+1.6,me.z,26);chime(true);
 toast('기도를 드렸어요'+(txt?' · 노트에 담았어요':''));pres();
}
$('amen').onclick=()=>{$('sPray').hidden=true;endPray(true)};
function renderNotes(){
 const a=notes.filter(n=>n.a).length;
 $('nsum').innerHTML=`기도 제목 <b>${notes.length}</b>개 · 응답 받은 기도 <b>${a}</b>개`;
 const ul=$('nlist');ul.innerHTML='';
 if(!notes.length){ul.innerHTML='<li class="empty" style="display:block">아직 적은 기도 제목이 없어요. 기도할 때 적으면 여기에 모여요.</li>';return}
 notes.forEach(n=>{const li=document.createElement('li');if(n.a)li.className='done';
  const p=document.createElement('p');p.textContent=n.t;
  const ck=document.createElement('div');ck.className='ck';
  const y=document.createElement('button');y.textContent=n.a?'응답됨':'응답';y.className=n.a?'yes':'';y.onclick=()=>{n.a=!n.a;LS.set('notes',notes);if(n.a){chime(true);toast('감사해요, 응답 받은 기도로 표시했어요')}renderNotes()};
  const del=document.createElement('button');del.textContent='삭제';del.onclick=()=>{notes=notes.filter(x=>x!==n);LS.set('notes',notes);renderNotes()};
  ck.append(y,del);const sm=document.createElement('small');sm.textContent=String(n.d||'');
  li.append(p,ck,sm);ul.append(li)});
}
function setTxt(id,v,ph){const e=$(id);e.textContent=v||ph||'';e.classList.toggle('ph',!v)}
function openDonate(){
 const k=me.sc==='s'?'study':me.sc==='r'?'restaurant':'',D=CONTENT.donate;
 $('dCenter').textContent=CONTENT.center?CONTENT.center+(k==='study'?' 공부방':k?' 식당':''):'';$('dCenter').hidden=!CONTENT.center;
 if(!k){setTxt('dIntro','','아이들의 따뜻한 한 끼와 배움, 세상을 만나는 체험에 함께해 주세요')}else setTxt('dIntro',D[k],k==='study'?'아이들이 마음껏 배우고 세상을 경험할 수 있도록 함께해 주세요':'아이들이 매일 따뜻한 한 끼를 먹을 수 있도록 함께해 주세요');
 const ready=!!(D.account&&D[k]);if(!ready)setTxt('dIntro','','후원 정보를 준비하고 있어요');
 setTxt('dAcc',ready?D.account:'','준비 중이에요');setTxt('dContact',ready?D.contact:'','준비 중이에요');
 $('dRep').onclick=()=>openReports();openS('sDonate');DSD_STAT('donate_open');$('dCopy').hidden=!ready;$('dCopy').onclick=async()=>{try{await navigator.clipboard.writeText(D.account);toast('계좌번호를 복사했어요');DSD_STAT('acct_copy')}catch(e){toast('복사하지 못했어요. 길게 눌러 복사해 주세요')}};
 const box=$('dConf'),db=window.DSD_DB;box.hidden=true;if(!db||!ready)return;
 db.from('center_support').select('month,amount,confirmed_on').order('confirmed_on',{ascending:false}).order('id',{ascending:false}).limit(1).then(({data})=>{const r=data&&data[0];if(!r){box.hidden=true;return}
  const m=String(r.confirmed_on).match(/\d{4}-(\d{2})-(\d{2})/);box.innerHTML=`도심당 후원 · 센터 계좌 확인 금액 <b>${(Number(r.amount)||0).toLocaleString('ko-KR')}원</b> <span style="opacity:.8">(${m?(+m[1])+'월 '+(+m[2])+'일':''} 확인)</span>`;box.hidden=false}).catch(()=>{});
}
function openReports(){openS('sReports');const L=$('rList'),db=window.DSD_DB;if(!db){L.innerHTML='<p class="note">지금은 불러올 수 없어요</p>';return}
 db.from('support_reports').select('*').order('month',{ascending:false}).order('id',{ascending:false}).limit(60).then(({data,error})=>{if(error||!data||!data.length){L.innerHTML='<p class="note">아직 올라온 보고가 없어요</p>';return}
  L.innerHTML=data.map(r=>`<div class="rep"><span class="m">${esc(r.month)}</span><h4>${esc(r.title)}</h4>${r.body?`<p>${esc(r.body)}</p>`:''}${(r.image_urls||[]).length?`<div class="imgs">${r.image_urls.filter(u=>/^https:\/\//.test(u)).map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="영수증"></a>`).join('')}</div>`:''}</div>`).join('')}).catch(()=>{L.innerHTML='<p class="note">지금은 불러올 수 없어요</p>'});
}
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
/* 방문 통계: 날짜별 횟수 합계만 보내요. 이름·주소·적은 글은 보내지 않아요 (관리자 기기는 세지 않아요) */
window.DSD_STAT=k=>{try{if(localStorage.getItem('dsd.nostat')==='1')return;const db=window.DSD_DB;if(db)db.rpc('stat_hit',{p_kind:k}).then(()=>{},()=>{})}catch(e){}};
function openNotice(o){$('nGo').dataset.k=o.k||'';if(o.k)DSD_STAT(o.k+'_open');$('nTitle').textContent=o.title;const im=$('nImg');if(o.img){im.hidden=false;im.onerror=()=>{if(o.fb&&im.src.indexOf(o.fb)<0)im.src=o.fb;else im.hidden=true};im.src=o.img}else im.hidden=true;
 $('nBody').innerHTML=o.html;const g=$('nGo');if(o.link&&/^https:\/\/[^\s"'<>]+$/.test(o.link)){g.href=o.link;g.textContent=o.btn;g.hidden=false}else g.hidden=true;openS('sNotice')}
function openAdNotice(it){const top=Array.isArray(it.top)?it.top:[],bot=Array.isArray(it.bottom)?it.bottom:[];
 openNotice({k:'fund',title:String(it.cap||'후원 공고'),img:safeSrc(it.src),fb:safeSrc(it.fallback||''),link:String(it.link||''),btn:'모금 페이지로 이동해서 함께하기',
  html:(top[1]?'<p class="hl">'+esc(top[1])+'</p>':'')+(it.desc?'<p>'+esc(it.desc).replace(/\n/g,'<br>')+'</p>':'')+(bot[0]?'<p>'+esc(bot[0])+'</p>':'')+(top[0]?'<p class="meta">'+esc(top[0])+'</p>':'')})}
function openApplyNotice(){const f=String(CONTENT.apply.form||''),ok=/^https:\/\/(docs\.google\.com\/forms|forms\.gle)\/[^\s"'<>]+$/.test(f);
 openNotice({k:'apply',title:'후원 공고 신청',link:ok?f:'',btn:'후원 공고 신청하기',
  html:'<p class="hl">도움이 필요한 아이와 이웃이 있나요?</p><p>도심당의 전광판·식당·공부방에 여러분의 후원 공고를 올려, 이곳을 찾는 분들께 함께 알려 드려요.</p>'+
   '<ul><li><b>전광판</b> — 광장 예배당 정면, 가장 눈에 띄는 자리</li><li><b>식당</b> — 아이들의 식사를 돕는 후원</li><li><b>공부방</b> — 교육·체험을 돕는 후원</li></ul>'+
   '<ol><li>구글폼에서 공고 위치를 고르고</li><li>사업계획서(목적·내용·기간·예산 등)를 작성하면</li><li>검토 후 게시 여부를 연락드려요</li></ol>'+
   '<p class="meta">공고 이미지는 '+esc(CONTENT.apply.email||'')+' 으로 보내 주세요</p>'});if(!ok)$('nGo').hidden=true;
 if(!ok){const g=$('nGo');g.removeAttribute('href');g.textContent='사이트에서 신청서 작성하기';g.hidden=false;g.onclick=e=>{e.preventDefault();openApply()}}else $('nGo').onclick=null}
function openApply(){const em=CONTENT.apply.email;$('apErr').hidden=true;$('apSend').textContent=/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em)?'메일로 신청서 보내기':'메일로 신청서 보내기 (접수 메일 준비 중)';openS('sApply')}
function apText(){const v=id=>$(id).value.trim(),locs=[...document.querySelectorAll('#apForm input[name=loc]:checked')].map(i=>i.value);
 return {locs,title:v('apTitle'),body:['[도심당 후원 공고 신청서]','','1. 후원 공고 위치: '+(locs.join(', ')||'-'),'','2. 후원 신청 내용 (사업계획서)','■ 신청 단체·기관: '+v('apOrg'),'■ 담당자: '+v('apName')+' / 연락처: '+v('apTel')+(v('apMail')?' / 이메일: '+v('apMail'):''),'■ 사업명: '+v('apTitle'),'■ 사업 목적·필요성:\n'+(v('apWhy')||'-'),'■ 대상과 주요 내용:\n'+(v('apWhat')||'-'),'■ 기간: '+(v('apFrom')||'-')+' ~ '+(v('apTo')||'-'),'■ 목표 금액·물품: '+(v('apGoal')||'-'),'■ 예산 사용 계획:\n'+(v('apBudget')||'-'),'■ 기대 효과:\n'+(v('apEffect')||'-'),'■ 모금·소개 링크: '+(v('apLink')||'-'),'','※ 공고 이미지를 첨부해 주세요.'].join('\n')}}
function apCheck(){const t=apText(),err=[];if(!t.locs.length)err.push('공고 위치');['apOrg','apName','apTel','apTitle'].forEach(id=>{if(!$(id).value.trim())err.push($(id).previousElementSibling?$(id).previousElementSibling.textContent.replace('*','').trim():id)});
 if(err.length){$('apErr').textContent='꼭 적어 주세요: '+err.join(', ');$('apErr').hidden=false;return null}if(!$('apAgree').checked){$('apErr').textContent='정보 이용 동의에 체크해 주세요';$('apErr').hidden=false;return null}$('apErr').hidden=true;return t}
$('apForm').addEventListener('submit',e=>{e.preventDefault();const t=apCheck();if(!t)return;const em=CONTENT.apply.email;
 if(!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em)){$('apErr').textContent='아직 접수 메일 주소가 준비되지 않았어요. 신청서 내용 복사 후 문의처로 보내 주세요.';$('apErr').hidden=false;return}
 location.href='mailto:'+em+'?subject='+encodeURIComponent('[도심당 후원 공고 신청] '+t.title)+'&body='+encodeURIComponent(t.body)});
$('apCopy').onclick=async()=>{const t=apCheck();if(!t)return;try{await navigator.clipboard.writeText(t.body);toast('신청서 내용을 복사했어요')}catch(e){toast('복사하지 못했어요. 길게 눌러 직접 복사해 주세요')}};
function openMenu(){
 $('mMonth').textContent=CONTENT.restaurant.month||'';const b=$('mBody');b.innerHTML='';const ms=CONTENT.restaurant.meals;
 if(!ms.length){b.innerHTML='<p class="empty">이달의 식단표가 곧 올라와요</p>'}
 else{const t=document.createElement('table');t.className='mtab';ms.forEach(m=>{const tr=t.insertRow();tr.insertCell().textContent=String((m&&m.d)||'');tr.insertCell().textContent=String((m&&m.m)||'')});b.append(t)}
 openS('sMenu');
}
let pGroup='meal',pIdx=0;
function openPhotos(g,i){
 if(g)pGroup=g;pIdx=i||0;
 const tabs=$('pTabs');tabs.innerHTML='';
 const gs=pGroup==='ad'?[['ad','홍보']]:pGroup==='meal'?[['meal','아이들 식사 시간']]:[['study','공부하는 모습'],['trip','체험 활동']].filter(([g])=>g==='study'||photoList(g).some(p=>p&&safeSrc(p.src)));
 $('pTitle').textContent=pGroup==='ad'?'도심당 홍보':pGroup==='meal'?'식당 사진':'공부방 사진';
 if(gs.length>1)gs.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.className=k===pGroup?'on':'';b.onclick=()=>openPhotos(k,0);tabs.append(b)});
 renderPhoto();openS('sPhotos');
}
function renderPhoto(){
 const list=photoList(pGroup).filter(p=>p&&safeSrc(p.src));const big=$('pBig'),th=$('pThumbs');th.innerHTML='';
 if(!list.length){big.hidden=true;th.innerHTML='<p class="empty" style="grid-column:1/-1">사진을 준비하고 있어요</p>';return}
 big.hidden=false;pIdx=Math.min(pIdx,list.length-1);const cur=list[pIdx];$('pImg').src=safeSrc(cur.src);$('pImg').alt=String(cur.cap||'');$('pCap').textContent=String(cur.cap||'');
 list.forEach((p,i)=>{const b=document.createElement('button');b.className=i===pIdx?'on':'';b.setAttribute('aria-label',String(p.cap||'사진 '+(i+1)));const im=document.createElement('img');im.src=safeSrc(p.src);im.alt='';im.loading='lazy';b.append(im);b.onclick=()=>{pIdx=i;renderPhoto()};th.append(b)});
}
function greet(i){me.say={i,n:(me.say.n|0)+1};fx.bubble('me',GREETS[i]);pres(true);netFx('say',i);$('sGreet').hidden=true}
$('greets').addEventListener('click',e=>{const b=e.target.closest('button');if(b)greet(+b.dataset.i)});
function heart(){if(needEnter())return;me.emo=(me.emo|0)+1;fx.hearts(me.x,me.y+1.8,me.z);chime(true);pres(true);netFx('emo')}
$('seatRand').onclick=()=>{$('sSeat').hidden=true;fx.seatRandom()};
$('seatPick').onclick=()=>{$('sSeat').hidden=true;pickMode=true;toast('앉고 싶은 의자를 눌러 주세요')};
$('seatHere').onclick=()=>{$('sSeat').hidden=true;beginPray()};
const ACTS_UI={bible(){if(needEnter())return;document.querySelectorAll('.side').forEach(s=>{if(!s.hidden&&s.id!=='sPray')closeS(s.id)});DSD_BIBLE.open();panelSync()},go(){if(needEnter())return;document.querySelectorAll('.side').forEach(s=>{if(!s.hidden)closeS(s.id)});$('goPop').hidden=false;panelSync()},enterG(){if(needEnter())return;fx.goRoom('g')},enterF(){if(needEnter())return;fx.goRoom('f')},play(){if(needEnter())return;goUse('head')},shoot(){if(needEnter())return;goUse('b1')},wall(){if(needEnter())return;goUse('wall')},dress:()=>{if(window.DSD&&DSD.openDress)DSD.openDress()},
 enterR(){if(needEnter())return;fx.goRoom('r')},gdSeed(){DSD_GARDEN.act('seed')},gdWater(){DSD_GARDEN.act('water')},gdHarvest(){DSD_GARDEN.act('harvest')},gdBasket(){DSD_GARDEN.act('basket')},gdZone(){DSD_GARDEN.act('zone')},gdMgr(){DSD_GARDEN.act('mgr')},enterS(){if(needEnter())return;fx.goRoom('s')},
 donate:()=>openDonate(),mural:()=>{if(window.openMural){openMural();DSD_STAT('mural_open')}},reports:()=>openReports(),menu:()=>openMenu(),photos(){openPhotos(me.sc==='r'?'meal':'study',0)},
 enterC(){if(needEnter())return;fx.enter()},exitC(){if(needEnter())return;fx.exit()},
 save(){if(window.DSD_SAVE)DSD_SAVE.open()},greet(){if(needEnter())return;openS('sGreet')},heart,
 pray:startPray,candle:lightCandle,bell(){if(needEnter())return;bell()},hymn(){if(needEnter())return;hymn('voice')},inst(){if(needEnter())return;hymn('inst')},
 notes(){renderNotes();openS('sNotes')}
};
$('rail').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;DSD_FISH.stop();audio();if(window.muralOpen&&window.muralOpen()){closeMural();if(b.dataset.a==='mural')return}const mine=PANEL[b.dataset.a]||[],same=mine.some(shown);if(window.DSD_BIBLE&&DSD_BIBLE.isOpen()){DSD_BIBLE.close();if(same)return}$('bigmap').hidden=true;document.querySelectorAll('.ov').forEach(o=>{if(!o.hidden){const x=o.querySelector('.exit');x&&x.click()}});if(b.dataset.a!=='go')$('goPop').hidden=true;if(same){mine.forEach(i=>{if(!shown(i))return;$(i).classList.contains('side')?closeS(i):$(i).hidden=true});panelSync();return}setTimeout(panelSync,60);ACTS_UI[b.dataset.a]&&ACTS_UI[b.dataset.a]()});
$('goPop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;closeGo();if(b.dataset.go)fx.goRoom(b.dataset.go)});
function setRail(){document.body.classList.add('rdy');document.body.classList.toggle('iny',me.sc==='y');document.body.classList.toggle('inc',me.sc==='c');$('goPop').hidden=true;document.querySelectorAll('#goPop [data-go]').forEach(b=>{b.hidden=b.dataset.go===me.sc});if(me.sc!=='p')me.ride=false;if(window.updRide)updRide();if(window.updMini)updMini();if(window.DSD_BIBLE&&DSD_BIBLE.isOpen())DSD_BIBLE.close();if(me.sc!=='p'&&window.muralOpen&&window.muralOpen())closeMural();document.querySelectorAll('#rail button').forEach(b=>{b.hidden=!!b.dataset.sc&&!b.dataset.sc.split(' ').includes(me.sc)});$('place').textContent=me.sc==='c'?'도심당 예배당':me.sc==='r'?'식당':me.sc==='s'?'공부방':me.sc==='g'?'뽑기방':me.sc==='f'?'사진관':me.sc==='y'?'내 텃밭':'만남의 광장';if(me.sc==='f'&&window.DSD&&DSD.loadWall)DSD.loadWall();panelSync();const sv=document.querySelector('#rail [data-a="save"]');if(sv)sv.hidden=true;if(window.DSD_SAVE)DSD_SAVE.btn()}

/* ================= who is here now: Supabase (own site) or Claude room (artifact) ================= */
let room=null,peers=[],lastPres=0,presTimer=null,NET='solo';
const r2=v=>Math.round(v*100)/100;
const ACTS=new Set(['idle','walk','sit','pray']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* --- Supabase Realtime --- */
let sbCh=null,sbSig='',sbLast=0,sbTimer=null;
const myId=(()=>{try{let v=sessionStorage.getItem('chapel.id');if(!v){v=Math.random().toString(36).slice(2,12);sessionStorage.setItem('chapel.id',v)}return v}catch(e){return Math.random().toString(36).slice(2,12)}})();
const sbPeers=new Map(); /* id -> {meta, sim} */
/* 잘못된 값이나 가짜 접속이 쏟아져도 느려지지 않게: 300명까지만 따라가고, 화면에는 가까운 40명까지만 그려요 */
const PEER_MAX=300,PEER_SHOW=40,okN=v=>typeof v==='number'&&isFinite(v),okXZ=(x,z)=>okN(x)&&okN(z)&&Math.abs(x)<200&&Math.abs(z)<200;
function sbState(){
 const a=me.act==='pray'?(me.seat>=0?'prays':'pray'):(me.act==='sit'?'sit':me.act==='walk'?'walk':'idle');
 const p=me.act==='walk'?me.path.slice(0,8).map(q=>[r2(q.x),r2(q.z)]):[];
 return{sc:me.sc,n:'',w:me.wool,x:r2(me.x),z:r2(me.z),r:r2(me.r),a,c:stats.candles|0,h:hymnOn?1:0,p,k:window.DSD_ACCSIG?window.DSD_ACCSIG():''};
}
function sigOf(s){return JSON.stringify(s.a==='walk'?{...s,x:0,z:0,r:0}:s)}
function sbSend(force){
 if(!sbCh||!entered)return;
 const sig=sigOf(sbState());
 if(!force&&sig===sbSig)return;
 const go=()=>{const s=sbState();sbSig=sigOf(s);sbLast=Date.now();sbCh.track(s).catch(()=>{})};
 clearTimeout(sbTimer);
 if(force||Date.now()-sbLast>350)go();else sbTimer=setTimeout(go,360);
}
function sbFx(k,i){if(sbCh)sbCh.send({type:'broadcast',event:'fx',payload:{id:myId,k,i}}).catch(()=>{})}
function sbStart(cfg){
 try{
  const cli=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey,{realtime:{params:{eventsPerSecond:8}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'dsd-rt'}});
  sbCh=cli.channel('forest-chapel',{config:{presence:{key:myId},broadcast:{self:false}}});
  sbCh.on('presence',{event:'sync'},()=>{
   const st=sbCh.presenceState(),seen=new Set();
   for(const id in st){if(seen.size>=PEER_MAX)break;if(id===myId||id.length>40)continue;const m=st[id]&&st[id][st[id].length-1];if(!m||!okXZ(m.x,m.z))continue;seen.add(id);
    let P=sbPeers.get(id);if(!P){P={sim:{x:m.x,z:m.z,r:okN(m.r)?m.r:0,path:[],act:'idle'},sayN:0,sayI:-1,emo:0,meta:null,t:Date.now()};sbPeers.set(id,P)}
    if(P.meta!==m){P.meta=m;P.t=Date.now();
     if(m.a==='walk'&&Array.isArray(m.p)&&m.p.length){P.sim.path=m.p.slice(0,8).filter(q=>Array.isArray(q)&&q.length===2&&okXZ(+q[0],+q[1])).map(q=>({x:+q[0],z:+q[1]}));P.sim.act='walk'}
     else{P.sim.path=[{x:m.x,z:m.z}];P.sim.act='settle';P.sim.r=okN(m.r)?m.r:P.sim.r}}}
   for(const id of [...sbPeers.keys()])if(!seen.has(id))sbPeers.delete(id);
   updCount();
  });
  sbCh.on('broadcast',{event:'fx'},({payload})=>{const P=payload&&sbPeers.get(String(payload.id));if(!P)return;if(payload.k==='say'&&Number.isInteger(payload.i)){P.sayI=payload.i;P.sayN++}if(payload.k==='emo')P.emo++});
  sbCh.subscribe(s=>{if(s==='SUBSCRIBED'){NET='sb';sbSend(true)}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'||s==='CLOSED'){NET='sb-wait'}updCount()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(NET==='sb')sbSend(true);else{try{sbCh.subscribe()}catch(e){}}}});
  addEventListener('pagehide',()=>{try{sbCh.untrack()}catch(e){}});
 }catch(e){NET='solo'}
}
let lastSim=performance.now();
function sbOthers(){
 const now=performance.now(),dt=Math.min(.1,(now-lastSim)/1000);lastSim=now;const out=[];
 for(const [id,P] of sbPeers){const m=P.meta,s=P.sim;if(!m)continue;
  if(s.path.length){const q=s.path[0],dx=q.x-s.x,dz=q.z-s.z,d=Math.hypot(dx,dz),sp=5.2*dt;
   if(s.act==='walk'&&d>.01)s.r=Math.atan2(dx,dz);
   if(d<=sp||(s.act==='settle'&&d<.02)){s.x=q.x;s.z=q.z;s.path.shift()}else if(s.act==='settle'){s.x+=dx*Math.min(1,dt*6);s.z+=dz*Math.min(1,dt*6)}else{s.x+=dx/d*sp;s.z+=dz/d*sp}
   if(!s.path.length&&s.act==='walk')s.act='idle'}
  if(m.sc!==me.sc||me.sc==='y')continue;
  const a=String(m.a||'idle'),walking=s.act==='walk';
  out.push({peer:id,acc:typeof m.k==='string'?m.k.slice(0,320):'',x:clamp(s.x,-32,32),z:clamp(s.z,-32,100),r:walking?s.r:(okN(m.r)?m.r:s.r),nick:(WOOL[m.w]||WOOL.white).n,wool:WOOL[m.w]?m.w:'white',act:walking?'walk':(a==='prays'?'pray':ACTS.has(a)&&a!=='walk'?a:'idle'),seated:!walking&&(a==='sit'||a==='prays'),c:clamp(m.c|0,0,15),h:m.h===1,sayI:P.sayI,sayN:P.sayN,emo:P.emo,idle:Date.now()-P.t>300000});
 }
 if(out.length>PEER_SHOW){const d=o=>Math.hypot(o.x-me.x,o.z-me.z);out.sort((a,b)=>d(a)-d(b));out.length=PEER_SHOW}
 return out;
}
/* --- send / count --- */
function pres(force){
 if(!entered)return;
 if(NET==='sb'){sbSend(force);return}
 if(!room)return;
 const send=()=>{lastPres=Date.now();room.presence({k:window.DSD_ACCSIG?window.DSD_ACCSIG():'',sc:me.sc,nick:'',wool:me.wool,x:r2(me.x),z:r2(me.z),r:r2(me.r),act:me.act,s:me.seat>=0?1:0,c:stats.candles|0,h:hymnOn?1:0,say:me.say,emo:me.emo|0}).catch(()=>{})};
 if(force||Date.now()-lastPres>160)send();else{clearTimeout(presTimer);presTimer=setTimeout(send,170)}
}
function netFx(k,i){if(NET==='sb')sbFx(k,i)}
function updCount(){
 let all=1,here=1;
 if(NET==='sb'){const ms=[...sbPeers.values()].map(P=>P.meta).filter(Boolean);all=ms.length+1;here=me.sc==='y'?1:ms.filter(m=>m.sc===me.sc).length+1}
 else if(room){const vs=peers.filter(p=>p.kind==='viewer');all=Math.max(1,vs.length);here=Math.max(1,vs.filter(p=>p.sameTab||((p.presence||{}).sc===me.sc)).length)}
 const on=NET==='sb'||NET==='room',e=$('here');e.hidden=!on;if(!on)return;
 const h=`<i class="net on"></i>지금 <b>${all}</b>명 접속 중`+(entered&&all>1?` · 여기 <b>${here}</b>명`:'');if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}
}
const CFG=window.CHAPEL_CONFIG||{};
if(CFG.supabaseUrl&&CFG.supabaseKey&&window.supabase){NET='sb-wait';sbStart(CFG)}
else (async()=>{
 try{room=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){room=null}
 if(!room)return;NET='room';
 room.onPeers(ch=>{peers=ch.peers;updCount()},()=>{room=null;peers=[];updCount()});
 if(entered)pres(true);
})();
function others(){
 if(me.sc==='y')return[];
 if(NET==='sb')return sbOthers();
 const out=[];
 for(const p of peers){
  if(p.sameTab||p.kind!=='viewer')continue;
  const s=p.presence||{};if(s.sc!==me.sc||!okXZ(s.x,s.z))continue;
  const say=s.say&&typeof s.say==='object'?s.say:{};
  out.push({peer:p.peer,acc:typeof s.k==='string'?s.k.slice(0,320):'',x:clamp(s.x,-32,32),z:clamp(s.z,-32,100),r:typeof s.r==='number'?s.r:Math.PI,nick:(WOOL[s.wool]||WOOL.white).n,wool:WOOL[s.wool]?s.wool:'white',act:ACTS.has(s.act)?s.act:'idle',seated:s.s===1,c:clamp(s.c|0,0,15),h:s.h===1,sayI:Number.isInteger(say.i)?say.i:-1,sayN:say.n|0,emo:s.emo|0,idle:Date.now()-p.updatedAt>120000});
 }
 return out;
}

/* ================= 3D ================= */
if(!window.THREE){$('load').textContent='3D 화면을 불러오지 못했어요. 잠시 후 다시 열어 주세요.'}
else{
const T=THREE;
const cv=$('scene');
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true});
/* 기기에 맞는 화질: 휴대폰은 1.5배로 시작하고, 계속 느리면 한 단계씩 낮춰요. 맞춘 단계는 기억해요 */
const QL=[[2,1],[1.5,2],[1.25,3],[1,4],[.8,6]],touchDev=navigator.maxTouchPoints>0;
let qi=clamp(LS.get('gq',touchDev?1:0)|0,touchDev?1:0,QL.length-1);
const setQ=i=>{qi=i;renderer.setPixelRatio(Math.min(QL[i][0],window.devicePixelRatio||1))};setQ(qi);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
let qN=0,qT=0,qBad=0,qWait=0,fc=0,lastSc='',lastSlow=0;
function tuneQ(ms,now){
 if(document.hidden||ms>400||now<qWait){qN=qT=0;return}
 qT+=ms;if(++qN<45&&qT<1500)return;const a=qT/qN;qN=qT=0;
 if(a>30){if(++qBad>=2&&qi<QL.length-1){qBad=0;setQ(qi+1);LS.set('gq',qi);qWait=now+1500;renderer.shadowMap.needsUpdate=true}}else qBad=0}
const cam=new T.PerspectiveCamera(55,1.6,.3,400);
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{}));
let B=null;
function mesh(geo,mat,x,y,z,parent,hit){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(parent||B.scene).add(m);if(hit){m.userData.hit=hit;B.hits.push(m)}return m}
const box=(w,h,d,mat,x,y,z,p,hit)=>mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,p,hit);
const cyl=(rt,rb,h,mat,x,y,z,p,hit,seg)=>mesh(new T.CylinderGeometry(rt,rb,h,seg||20),mat,x,y,z,p,hit);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
const glowTex=canvasTex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const glowSprite=(col,sx,sy,op,parent,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:op}));s.scale.set(sx,sy,1);s.position.set(x,y,z);(parent||B.scene).add(s);return s};
const goldM=M('#d4a94f',{metalness:.75,roughness:.3});
const brassM=M('#c8a050',{metalness:.6,roughness:.35});
function glassTex(pal,round){return canvasTex(256,round?256:512,(x,w,h)=>{
 x.save();x.beginPath();if(round){x.arc(128,128,124,0,Math.PI*2)}else{x.moveTo(6,h-4);x.lineTo(6,128);x.arc(128,128,122,Math.PI,0);x.lineTo(250,h-4);x.closePath()}x.clip();
 if(round){for(let r=0;r<12;r++){x.fillStyle=pal[r%pal.length];x.beginPath();x.moveTo(128,128);x.arc(128,128,130,r*Math.PI/6,(r+1)*Math.PI/6);x.fill()}
  x.fillStyle=pal[2];x.beginPath();x.arc(128,128,46,0,Math.PI*2);x.fill();x.strokeStyle='#2b1d14';x.lineWidth=5;for(let r=0;r<12;r++){x.beginPath();x.moveTo(128,128);x.lineTo(128+130*Math.cos(r*Math.PI/6),128+130*Math.sin(r*Math.PI/6));x.stroke()}x.beginPath();x.arc(128,128,46,0,Math.PI*2);x.stroke();x.beginPath();x.arc(128,128,88,0,Math.PI*2);x.stroke();x.fillStyle='#fff3cf';x.fillRect(122,96,12,64);x.fillRect(108,112,40,12)}
 else{for(let r=0;r<10;r++)for(let c=0;c<4;c++){x.fillStyle=pal[(r*3+c*2)%pal.length];x.fillRect(c*64,r*52,64,52)}
  x.strokeStyle='#2b1d14';x.lineWidth=5;for(let c=1;c<4;c++){x.beginPath();x.moveTo(c*64,0);x.lineTo(c*64,h);x.stroke()}for(let r=1;r<10;r++){x.beginPath();x.moveTo(0,r*52);x.lineTo(w,r*52);x.stroke()}}
 const g=x.createRadialGradient(128,h*.38,8,128,h*.38,h*.6);g.addColorStop(0,'rgba(255,245,215,.45)');g.addColorStop(1,'rgba(255,245,215,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.restore();x.strokeStyle='#c9a14a';x.lineWidth=10;x.beginPath();if(round){x.arc(128,128,123,0,Math.PI*2)}else{x.moveTo(6,h-4);x.lineTo(6,128);x.arc(128,128,122,Math.PI,0);x.lineTo(250,h-4);x.closePath()}x.stroke();
})}
function textTex(text,w,h,font,fg,bg){return canvasTex(w,h,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=fg;x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+2,w-20)})}

/* ================================================================
   SCENE A — 만남의 광장 (outside)
   ================================================================ */
/* 건물 지붕 전광판 — content.js의 cafeBoard(식당) · schoolBoard(공부방). 사진만 보이고, 누르면 안내 창 → '○○ 이동하기' */
const BOARDS={};
function roofBoard(par,key,bw,bh,y0,roof,z){const CB=(window.CENTER_CONTENT||{})[key]||{},L=(Array.isArray(CB.src)?CB.src:[CB.src]).map(safeSrc).filter(Boolean),n=L.length;if(!n)return;const fr=M('#1d1f23',{metalness:.6,roughness:.35}),W0=bw*n,lg=W0/2-.5;
 for(let i=0;i<=n;i++)box(.28,y0-roof,.28,fr,-lg+2*lg*i/n,(y0+roof)/2,z,par);box(W0+(n>1?.4:1.15),.2,.6,fr,0,roof+.15,z,par);box(W0+.4,bh+.4,.3,fr,0,y0+bh/2,z,par,key);
 /* 사진이 여러 장이면 같은 크기로 옆으로 이어 붙여요 */
 L.forEach((src,i)=>{const cv=document.createElement('canvas');cv.width=n>1?768:1024;cv.height=Math.round(cv.width*bh/bw);const tx=new T.CanvasTexture(cv);tx.anisotropy=4;const id=i?key+i:key;
  const scr=new T.Mesh(new T.PlaneGeometry(bw,bh),new T.MeshBasicMaterial({map:tx}));scr.position.set((i-(n-1)/2)*bw,y0+bh/2,z+.17);scr.userData.hit=id;P.hits.push(scr);par.add(scr);
  const draw=im=>{const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.fillStyle='#14161b';x.fillRect(0,0,W,H);if(im){const k=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;x.drawImage(im,(W-w)/2,(H-h)/2,w,h)}tx.needsUpdate=true};
  draw(null);const im=new Image();im.onload=()=>draw(im);im.src=src;
  BOARDS[id]=()=>openNotice({title:String(CB.title||''),img:src,link:String(CB.link||''),btn:String(CB.title||'')+' 이동하기',k:'shop',html:''})})}
const P={scene:new T.Scene(),hits:[],seats:[]};B=P;
{
 const S=P.scene;S.fog=new T.Fog('#d4e6f4',55,140);
 const EXT=64;P.EXT=EXT;const ZEND=31+EXT;
 const sky=new T.Mesh(new T.SphereGeometry(170,24,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:canvasTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3d86d6');g.addColorStop(.3,'#6aaee8');g.addColorStop(.48,'#bfe0f7');g.addColorStop(.52,'#e4f1fa');g.addColorStop(.6,'#d4e6f4');g.addColorStop(1,'#c8d8e4');x.fillStyle=g;x.fillRect(0,0,w,h)})}));S.add(sky);P.sky=sky;S.background=new T.Color('#c8d8e4');sky.renderOrder=-1;
 const sp=new Float32Array(900);for(let i=0;i<300;i++){const a=rnd()*Math.PI*2,e=.15+rnd()*1.3;sp[i*3]=Math.cos(a)*Math.cos(e)*88;sp[i*3+1]=Math.sin(e)*88;sp[i*3+2]=Math.sin(a)*Math.cos(e)*88}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));{const cl=new T.Group();const cm=new T.MeshBasicMaterial({color:'#ffffff',fog:false,transparent:true,opacity:.92});for(let i=0;i<14;i++){const a=i/14*Math.PI*2+rnd()*.3,e=.28+rnd()*.32,cx=Math.cos(a)*Math.cos(e)*86,cy=Math.sin(e)*86,cz=Math.sin(a)*Math.cos(e)*86,pf=new T.Group();for(let k=0;k<5;k++){const b=new T.Mesh(new T.SphereGeometry(3+rnd()*2.5,10,8),cm);b.position.set((k-2)*3.4+rnd(),rnd()*1.6,rnd()*2);b.scale.y=.55;pf.add(b)}pf.position.set(cx,cy,cz);pf.lookAt(0,cy,0);cl.add(pf)}S.add(cl);P.clouds=cl}
 S.add(new T.HemisphereLight('#dceaff','#7d8a6a',.62));
 const moon=new T.DirectionalLight('#fff1d6',.78);moon.position.set(16,32,12);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:90});moon.shadow.bias=-.0006;moon.shadow.normalBias=.05;S.add(moon);
 /* ground */
 mesh(new T.PlaneGeometry(320,320).rotateX(-Math.PI/2),M('#5a5e66',{roughness:.95}),0,-.03,0);
 const stone=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#b9ad98';x.fillRect(0,0,w,h);for(let r=40;r<260;r+=36){const n=Math.round(r/7);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;x.fillStyle=`hsl(${32+rnd()*10},${14+rnd()*8}%,${58+rnd()*12}%)`;x.beginPath();x.arc(256,256,r+17,a,a+Math.PI*2/n-.02);x.arc(256,256,r-17,a+Math.PI*2/n-.02,a,true);x.fill()}}x.strokeStyle='rgba(80,64,48,.35)';x.lineWidth=2;for(let r=22;r<260;r+=36){x.beginPath();x.arc(256,256,r,0,Math.PI*2);x.stroke()}});
 mesh(new T.CircleGeometry(12.8,64).rotateX(-Math.PI/2),M('#ffffff',{map:stone,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),0,.05,0,null,'floor');
 const ring=mesh(new T.RingGeometry(12.8,13.3,64).rotateX(-Math.PI/2),M('#8d7a5f',{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),0,.05,0);
 mesh(new T.PlaneGeometry(5,4).rotateX(-Math.PI/2),M('#a89c86',{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,.03,-13.6,null,'floor');
 /* fountain */
 const stoneM=M('#d8d0c0',{roughness:.6});
 cyl(2.6,2.8,.7,stoneM,0,.35,0,null,'fountain',40);
 const water=new T.MeshStandardMaterial({color:'#4f8fc6',emissive:'#1d4a7a',emissiveIntensity:.15,roughness:.15,metalness:.2,transparent:true,opacity:.9});
 const waterTex=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,160,210,.6)';x.lineWidth=3;for(let i=0;i<14;i++){x.beginPath();x.arc(128,128,i*10,0,Math.PI*2);x.stroke()}});
 water.map=waterTex;
 const wd=mesh(new T.CircleGeometry(2.35,40).rotateX(-Math.PI/2),water,0,.66,0,null,'fountain');wd.castShadow=false;
 cyl(.35,.5,1.6,stoneM,0,1,0,null,'fountain');cyl(1.1,.4,.3,stoneM,0,1.85,0,null,'fountain',30);
 const w2=mesh(new T.CircleGeometry(1,30).rotateX(-Math.PI/2),water,0,1.99,0);w2.castShadow=false;
 cyl(.12,.18,.7,stoneM,0,2.3,0);
 const jetM=new T.MeshBasicMaterial({color:'#bfe3ff',transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false});
 const jet=new T.Mesh(new T.ConeGeometry(.9,1.1,24,1,true),jetM);jet.position.set(0,2.35,0);jet.rotation.x=Math.PI;S.add(jet);
 glowSprite('#7fc4ff',7,3,.25,S,0,.9,0);
 const fl=new T.PointLight('#8fc9ff',.7,10,1.6);fl.position.set(0,1.6,0);S.add(fl);
 const dropN=60,dropP=new Float32Array(dropN*3),drops=[];for(let i=0;i<dropN;i++)drops.push({a:rnd()*Math.PI*2,t:rnd()});
 const dropG=new T.BufferGeometry();dropG.setAttribute('position',new T.BufferAttribute(dropP,3));
 S.add(new T.Points(dropG,new T.PointsMaterial({color:'#d8f0ff',size:.08,transparent:true,opacity:.8,depthWrite:false})));
 P.anim=(t,dt)=>{P.sky.position.set(cam.position.x,0,cam.position.z);if(P.clouds)P.clouds.position.set(cam.position.x,0,cam.position.z);if(P.cars)P.cars(t,dt);if(P.board)P.board(t);if(P.clouds)P.clouds.rotation.y=t*.004;if(P.blink)P.blink.forEach((b,i)=>b.material.opacity=(Math.sin(t*2+i)>.6)?.95:.1);if(P.clock&&(t|0)%5===0)P.clock();waterTex.offset.set(Math.sin(t*.4)*.02,Math.cos(t*.3)*.02);jet.scale.y=1+Math.sin(t*3)*.05;
  drops.forEach((d,i)=>{d.t=(d.t+dt*.7)%1;const r=.2+d.t*.9;dropP[i*3]=Math.cos(d.a)*r;dropP[i*3+1]=2.7+d.t*.5-d.t*d.t*1.6;dropP[i*3+2]=Math.sin(d.a)*r});dropG.attributes.position.needsUpdate=true};
 /* 겨울: 눈 내리기 */
 {const N=6000,TOP=30,pos=new Float32Array(N*3),spd=new Float32Array(N),ph=new Float32Array(N);
  for(let i=0;i<N;i++){pos[i*3]=(rnd()-.5)*96;pos[i*3+1]=rnd()*TOP;pos[i*3+2]=-40+rnd()*(EXT+110);spd[i]=1.1+rnd()*1.3;ph[i]=rnd()*6.28}
  const sg2=new T.BufferGeometry();sg2.setAttribute('position',new T.BufferAttribute(pos,3));
  const flake=canvasTex(32,32,(x,w,h)=>{const r=x.createRadialGradient(16,16,0,16,16,15);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');x.clearRect(0,0,w,h);x.fillStyle=r;x.fillRect(0,0,w,h)});
  const snowP=new T.Points(sg2,new T.PointsMaterial({map:flake,size:.55,transparent:true,depthWrite:false,opacity:1,fog:true}));snowP.frustumCulled=false;S.add(snowP);
  const base=P.anim;P.anim=(t,dt)=>{base(t,dt);const d=Math.min(dt,.05);for(let i=0;i<N;i++){const k=i*3;pos[k+1]-=spd[i]*d;pos[k]+=Math.sin(t*.7+ph[i])*d*.45;pos[k+2]+=Math.cos(t*.5+ph[i])*d*.25;if(pos[k+1]<0){pos[k+1]=TOP;pos[k]=(rnd()-.5)*96;pos[k+2]=-40+rnd()*(EXT+110)}}sg2.attributes.position.needsUpdate=true};}
 /* benches (seatable) */
 const woodM=M('#7a4b2c'),ironM=M('#2b2a2e',{metalness:.6,roughness:.5});
 [45,135,225,315].forEach((deg,bi)=>{const a=deg*Math.PI/180,R=7.4;const g=new T.Group();g.position.set(Math.sin(a)*R,0,Math.cos(a)*R);g.rotation.y=a+Math.PI;S.add(g);
  const hit={k:'bench',b:bi};
  box(2.4,.1,.6,woodM,0,.45,0,g,hit);box(2.4,.45,.08,woodM,0,.78,-.32,g,hit);
  [-1.05,1.05].forEach(x=>{box(.08,.45,.6,ironM,x,.22,0,g);box(.08,.6,.08,ironM,x,.75,-.32,g)});
  [-.6,.6].forEach(o=>{const tx=Math.cos(a),tz=-Math.sin(a);const x=g.position.x+tx*o-Math.sin(a)*.24,z=g.position.z+tz*o-Math.cos(a)*.24;P.seats.push({x,z,y:.42,r:a+Math.PI,ax:x-Math.sin(a)*.8,az:z-Math.cos(a)*.8,b:bi})});
 });
 /* flowers (instanced) */
 const flG=new T.SphereGeometry(.12,8,6),flN=160,flI=new T.InstancedMesh(flG,M('#ffffff'),flN);const m4=new T.Matrix4(),col=new T.Color();const fcols=['#f6a6c1','#fff2a8','#ffffff','#c9a6ff','#ff9a8a'];
 for(let i=0;i<flN;i++){const a=rnd()*Math.PI*2,R=13.6+rnd()*1.2;if(Math.abs(Math.sin(a)*R)<3||Math.abs(Math.cos(a)*R)<3||(Math.cos(a)*R>6&&Math.abs(Math.sin(a)*R)<11.5))continue;m4.makeTranslation(Math.sin(a)*R,.15+rnd()*.15,Math.cos(a)*R);flI.setMatrixAt(i,m4);flI.setColorAt(i,col.set(fcols[i%5]))}
 S.add(flI);
 mesh(new T.RingGeometry(13.3,15.2,64).rotateX(-Math.PI/2),M('#355f3e'),0,.012,0);
 /* 남쪽 산책로 (호실 거리) */
 {const pv=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#b9ad98';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(${32+rnd()*8},${12+rnd()*8}%,${60+rnd()*10}%)`;x.fillRect(i*32+1,j*32+1,30,30)}});pv.wrapS=pv.wrapT=T.RepeatWrapping;pv.repeat.set(5,(ZEND-7)/4);
  mesh(new T.PlaneGeometry(22,ZEND-7).rotateX(-Math.PI/2),M('#ffffff',{map:pv,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,.03,(ZEND+7)/2,null,'floor');
  [-11.2,11.2].forEach(x=>box(.4,.18,ZEND-7,M('#8d7a5f'),x,.09,(ZEND+7)/2));}

 /* ---------- city around the plaza block ---------- */
 const paver=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#7e786e';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`hsl(34,${8+rnd()*6}%,${48+rnd()*9}%)`;x.fillRect(i*32+1,j*32+1,30,30)}});
 paver.wrapS=paver.wrapT=T.RepeatWrapping;paver.repeat.set(32,(64+EXT)/2);
 mesh(new T.PlaneGeometry(64,64+EXT).rotateX(-Math.PI/2),M('#ffffff',{map:paver,roughness:.9}),0,-.012,EXT/2);
 const curbM=M('#9a958c');
 [[0,32.2+EXT,64.8,.4],[0,-32.2,64.8,.4],[32.2,EXT/2,.4,64.8+EXT],[-32.2,EXT/2,.4,64.8+EXT]].forEach(([x,z,w,d])=>box(w,.16,d,curbM,x,.08,z));
 const dashM=new T.MeshBasicMaterial({color:'#cfc9b6'}),dashH=new T.PlaneGeometry(2,.2).rotateX(-Math.PI/2),dashV=new T.PlaneGeometry(.2,2).rotateX(-Math.PI/2);
 for(let k=-40;k<=40+EXT;k+=4){(k<=40?[[k,36+EXT,dashH],[k,-36,dashH],[36,k,dashV],[-36,k,dashV]]:[[36,k,dashV],[-36,k,dashV]]).forEach(([x,z,g])=>{const m=new T.Mesh(g,dashM);m.position.set(x,-.005,z);S.add(m)})}
 for(let k=44;k<=100;k+=4){[[k,0,dashH],[-k,0,dashH],[0,k+EXT,dashV],[0,-k,dashV]].forEach(([x,z,g])=>{const m=new T.Mesh(g,dashM);m.position.set(x,-.005,z);S.add(m)})}
 /* crosswalk stripes */
 [[0,36+EXT,1],[0,-36,1],[36,0,0],[-36,0,0]].forEach(([cx,cz,h])=>{for(let i=-3;i<=3;i++){const m=new T.Mesh(new T.PlaneGeometry(h?.6:6,h?6:.6).rotateX(-Math.PI/2),dashM);m.position.set(cx+(h?i*1.1:0),-.004,cz+(h?0:i*1.1));S.add(m)}});
 /* skyline */
 const winTex=[0,1,2].map(v=>{const t=canvasTex(128,256,(x,w,h)=>{x.fillStyle=['#d6dbe2','#e2d8ca','#bcc8d2'][v];x.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let c=0;c<8;c++){const t=rnd();x.fillStyle=t<.5?'#6f8fae':t<.8?'#8fb2d2':'#b9d4ea';x.fillRect(c*16+3,r*16+4,10,9)}});t.wrapS=t.wrapT=T.RepeatWrapping;return t});
 const bMats=winTex.map(t=>new T.MeshStandardMaterial({color:'#ffffff',map:t,roughness:.6,metalness:.1}));
 const capM=M('#9aa0a8');P.blink=[];
 for(let gx=-84;gx<=84;gx+=14)for(let gz=-84;gz<=84+EXT;gz+=14){
  if(Math.abs(gx)<44&&gz>-44&&gz<44+EXT)continue;if(Math.abs(gx)<8||Math.abs(gz)<8)continue;if(rnd()<.12)continue;
  const w=7+rnd()*5,d=7+rnd()*5,h=8+rnd()*rnd()*48,bx=gx+(rnd()-.5)*3,bz=gz+(rnd()-.5)*3;
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,su=Math.max(w,d)/8,sv=h/16;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);
  const m=new T.Mesh(g,bMats[Math.abs(gx*7+gz*3)%3]);m.position.set(bx,h/2,bz);S.add(m);
  const cp=new T.Mesh(new T.BoxGeometry(w+.3,.5,d+.3),capM);cp.position.set(bx,h+.25,bz);S.add(cp);
  if(h>32)P.blink.push(glowSprite('#ff4a4a',1.4,1.4,.5,S,bx,h+1,bz));
 }
 /* ---------- traffic (right-hand) ---------- */
 const carCols=['#c8423b','#f2f2f2','#2b2f3a','#3f6fb5','#e0b040','#5a6b5e','#9aa3ad'];
 const glassC=M('#1d2a3a',{roughness:.2,metalness:.4}),tireM=M('#111111'),headM=new T.MeshBasicMaterial({color:'#fff6d8'}),tailM=new T.MeshBasicMaterial({color:'#ff3a3a'});
 const wheelG=new T.CylinderGeometry(.32,.32,.25,12);wheelG.rotateZ(Math.PI/2);
 function makeCar(i){const g=new T.Group();const bm=M(carCols[i%carCols.length],{roughness:.35,metalness:.4});const bus=i%6===4;
  const L=bus?6.4:3.8,W=bus?2.1:1.7,H=bus?2.3:.75;
  box(W,H,L,bm,0,.35+H/2,0,g);
  if(bus)box(W+.02,.6,L*.86,glassC,0,1.85,.1,g);else box(W*.88,.55,L*.5,glassC,0,1.38,-.2,g);
  [[-W/2,L*.32],[W/2,L*.32],[-W/2,-L*.32],[W/2,-L*.32]].forEach(([x,z])=>mesh(wheelG,tireM,x,.32,z,g));
  [-W*.33,W*.33].forEach(x=>{const h=new T.Mesh(new T.BoxGeometry(.32,.16,.05),headM);h.position.set(x,.78,L/2+.01);g.add(h);const tl=new T.Mesh(new T.BoxGeometry(.32,.16,.05),tailM);tl.position.set(x,.78,-L/2-.01);g.add(tl)});
  glowSprite('#fff2c8',2.4,1.2,.45,g,0,.8,L/2+1.3);glowSprite('#ff5040',1.6,.8,.35,g,0,.8,-L/2-.6);
  S.add(g);return g}
 const carRing=[];for(let lane=0;lane<2;lane++)for(let k=0;k<5;k++){const R=lane?37.6:34.4;carRing.push({g:makeCar(lane*5+k),R,dir:lane?-1:1,s:(k/5)*(8*R+2*EXT)+lane*9,v:6.5+rnd()*2.5})}
 const av=[];[[0,-1],[0,1],[1,0],[-1,0]].forEach((a,ai)=>[1,-1].forEach((lane,li)=>av.push({g:makeCar(10+ai*2+li),a,lane,d:41+rnd()*70,v:8+rnd()*3})));
 const sq=(s,R)=>{const L1=2*R+EXT,L2=2*R,P2=2*L1+2*L2;s=((s%P2)+P2)%P2;if(s<L1)return[R,-R+s,0,1];s-=L1;if(s<L2)return[R-s,R+EXT,-1,0];s-=L2;if(s<L1)return[-R,R+EXT-s,0,-1];s-=L1;return[-R+s,-R,1,0]};
 P.cars=(t,dt)=>{
  carRing.forEach(c=>{c.s+=c.v*dt*c.dir;const [x,z,dx,dz]=sq(c.s,c.R);c.g.position.set(x,0,z);const tr=Math.atan2(dx*c.dir,dz*c.dir);let d=tr-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.g.rotation.y+=d*Math.min(1,dt*9)});
  av.forEach(c=>{c.d+=c.v*dt*c.lane;if(c.d>112)c.d=41;if(c.d<41)c.d=112;const [ax,az]=c.a,off=az>0?EXT:0;c.g.position.set(ax*c.d-az*1.6*c.lane,0,az*(c.d+off)+ax*1.6*c.lane);c.g.rotation.y=Math.atan2(ax*c.lane,az*c.lane)});
 };
 /* paved crossings over the lawn ring */
 mesh(new T.PlaneGeometry(8,3.2).rotateX(-Math.PI/2),M('#a89c86',{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),-16.15,.03,0,null,'floor');
 mesh(new T.PlaneGeometry(4.5,3.2).rotateX(-Math.PI/2),M('#a89c86',{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),14.4,.03,0,null,'floor');
 /* ---------- WEST: 식당 (모던 키친) ---------- */
 {
  const cafe=new T.Group();cafe.position.set(-25,0,0);cafe.rotation.y=Math.PI/2;S.add(cafe);
  const charM=M('#34373d',{roughness:.6}),blackM=M('#1d1f23',{metalness:.6,roughness:.35}),whiteM=M('#f3f1ec',{roughness:.8});
  const slat=canvasTex(256,128,(x,w,h)=>{x.fillStyle='#8a5a34';x.fillRect(0,0,w,h);for(let i=0;i<32;i++){x.fillStyle=`hsl(${26+rnd()*6},${46+rnd()*10}%,${44+rnd()*10}%)`;x.fillRect(i*8,0,6,h)}});slat.wrapS=T.RepeatWrapping;slat.repeat.set(3,1);
  const woodM=M('#ffffff',{map:slat,roughness:.7});
  box(12,4.2,11,charM,0,2.1,0,cafe,'cafe');
  box(12.6,4.3,12.2,woodM,0,6.25,.6,cafe,'cafe');box(12.8,.25,12.4,whiteM,0,8.5,.6,cafe);
  const inside=canvasTex(512,160,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff1d6');g.addColorStop(1,'#e8c9a0');x.fillStyle=g;x.fillRect(0,0,w,h);
   x.fillStyle='#c79a6a';x.fillRect(0,h*.68,w,h*.32);
   for(let i=0;i<4;i++){const cx=64+i*128;x.fillStyle='#a8774a';x.fillRect(cx-44,h*.6,88,8);x.fillStyle='#5a3a22';x.fillRect(cx-40,h*.64,4,28);x.fillRect(cx+36,h*.64,4,28);
    x.strokeStyle='#333';x.lineWidth=2;x.beginPath();x.moveTo(cx,0);x.lineTo(cx,38);x.stroke();const lg=x.createRadialGradient(cx,46,2,cx,46,46);lg.addColorStop(0,'rgba(255,236,190,.95)');lg.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=lg;x.fillRect(cx-46,0,92,100);x.fillStyle='#2b2b2b';x.beginPath();x.moveTo(cx-14,48);x.lineTo(cx+14,48);x.lineTo(cx+7,36);x.lineTo(cx-7,36);x.fill()}
   x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(40,0);x.lineTo(110,0);x.lineTo(20,h);x.lineTo(-50,h);x.fill()});
  const glassM=new T.MeshBasicMaterial({map:inside});
  const gp=new T.Mesh(new T.PlaneGeometry(11.4,3.7),glassM);gp.position.set(0,1.95,5.52);cafe.add(gp);
  [-5.7,-3.4,-1.1,1.1,3.4,5.7].forEach(x=>box(.08,3.9,.1,blackM,x,1.95,5.56,cafe));box(11.6,.12,.12,blackM,0,3.85,5.56,cafe);box(11.6,.1,.12,blackM,0,.05,5.56,cafe);
  box(2,3.1,.1,new T.MeshStandardMaterial({color:'#bcd2dc',roughness:.1,metalness:.3,transparent:true,opacity:.55}),0,1.55,5.6,cafe,'cafe');box(.06,1.2,.12,M('#b07a4a'),.35,1.5,5.7,cafe);
  const sw=new T.Mesh(new T.PlaneGeometry(9,1.3),new T.MeshStandardMaterial({color:'#7fa6c2',roughness:.15,metalness:.4}));sw.position.set(0,5.4,6.72);cafe.add(sw);
  [-4.5,-1.5,1.5,4.5].forEach(x=>box(.08,1.4,.08,blackM,x,5.4,6.75,cafe));
  const sgT=canvasTex(640,120,(x,w,h)=>{x.fillStyle='#1d1f23';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.font='700 62px "Gowun Dodum",sans-serif';x.textBaseline='middle';x.textAlign='left';x.fillText('식당',34,h/2);x.fillStyle='#f2c46d';x.fillRect(178,h/2-26,4,52);x.fillStyle='#e8e3d6';x.font='400 34px "Gowun Dodum",sans-serif';x.fillText('아이들의 따뜻한 한 끼',204,h/2)});
  const sg=new T.Mesh(new T.PlaneGeometry(6,1.12),new T.MeshBasicMaterial({map:sgT}));sg.position.set(0,7.35,6.73);cafe.add(sg);
  /* 지붕 전광판 */
  roofBoard(cafe,'cafeBoard',7.85,5.85,10.7,8.6,2.4);
  /* terrace */
  box(12,.14,3.4,M('#a77a52',{roughness:.7}),0,.07,7.3,cafe,'cafe');
  [-3.6,3.6].forEach(x=>{const z=7.6;cyl(.45,.45,.05,whiteM,x,.78,z,cafe,'cafe');cyl(.04,.06,.76,blackM,x,.39,z,cafe);cyl(.035,.035,2.6,blackM,x,1.4,z,cafe);box(2.6,.06,2.6,whiteM,x,2.7,z,cafe);
   [-.8,.8].forEach(o=>{box(.42,.05,.42,blackM,x+o,.47,z,cafe);box(.42,.46,.04,blackM,x+o,.72,z+(o>0?.2:-.2),cafe)})});
  const plantM=M('#3f7a4a',{flatShading:true});[-5.4,5.4].forEach(x=>{box(1,.7,1,M('#cfcac0'),x,.35,8.4,cafe);const pl=mesh(new T.IcosahedronGeometry(.6,0),plantM,x,1.05,8.4,cafe);pl.scale.y=1.3});
  [-5.7,5.7].forEach(x=>{box(.12,2.6,.12,blackM,x,1.3,6.2,cafe)});
  const cl=new T.PointLight('#ffd9a8',.25,12,1.6);cl.position.set(-17.5,2.6,0);S.add(cl);
 }
 /* ---------- EAST: 공부방 (모던 러닝센터) ---------- */
 {
  const sch=new T.Group();sch.position.set(23.5,0,0);sch.rotation.y=-Math.PI/2;S.add(sch);
  const wM=M('#f6f5f1',{roughness:.8}),dk=M('#2c3138',{roughness:.5,metalness:.3}),glassB=new T.MeshStandardMaterial({color:'#8fb6d4',roughness:.12,metalness:.45});
  box(20,9.6,14,wM,0,4.8,0,sch,'school');
  const inT=canvasTex(640,150,(x,w,h)=>{x.fillStyle='#f5efe2';x.fillRect(0,0,w,h);x.fillStyle='#d8c39e';x.fillRect(0,h*.72,w,h*.28);
   for(let i=0;i<6;i++){const cx=50+i*108;x.fillStyle='#e0c595';x.fillRect(cx-36,h*.6,72,7);x.fillStyle=['#6fa8dc','#f28b82','#7cc6a4'][i%3];x.fillRect(cx-14,h*.66,28,22)}
   x.fillStyle='#b98a5a';x.fillRect(10,20,70,h*.55);x.fillRect(w-80,20,70,h*.55);for(let r=0;r<3;r++)for(let b=0;b<6;b++){x.fillStyle=['#c0453b','#2f6f9e','#e8c547','#3f8f6a'][(r+b)%4];x.fillRect(14+b*11,26+r*24,8,18);x.fillRect(w-76+b*11,26+r*24,8,18)}
   x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(160,0);x.lineTo(240,0);x.lineTo(150,h);x.lineTo(70,h);x.fill()});
  const gIn=new T.Mesh(new T.PlaneGeometry(18.6,3.4),new T.MeshBasicMaterial({map:inT}));gIn.position.set(0,1.9,7.02);sch.add(gIn);
  for(let k=-9.3;k<=9.31;k+=3.1)box(.1,3.6,.12,dk,k,1.9,7.06,sch);box(18.8,.14,.14,dk,0,3.65,7.06,sch);
  const up=new T.Mesh(new T.PlaneGeometry(18.6,3.8),glassB);up.position.set(0,6.6,7.02);sch.add(up);
  const pal=['#f4b860','#7cc6a4','#6fa8dc','#f28b82','#b39ddb'];
  for(let i=0;i<24;i++){const x=-9.2+i*.8;box(.2,4.4,.7,M(pal[i%5],{roughness:.6}),x,6.6,7.35,sch)}
  box(20.4,.5,14.4,dk,0,9.85,0,sch);box(19.4,.3,13.4,M('#7fb36a',{roughness:.9}),0,10.2,0,sch);
  const shrubM=M('#4f8f4a',{flatShading:true});for(let i=0;i<7;i++){const s=mesh(new T.IcosahedronGeometry(.55,0),shrubM,-8+i*2.7,10.6,5.6,sch);s.scale.y=.8}
  box(20.4,.9,.06,new T.MeshStandardMaterial({color:'#cfe3f0',transparent:true,opacity:.35}),0,10.55,7.2,sch);
  /* entrance */
  box(3.4,3.3,.14,new T.MeshStandardMaterial({color:'#a9c8de',roughness:.1,metalness:.3,transparent:true,opacity:.6}),0,1.65,7.08,sch,'school');
  box(8,.36,3.4,wM,0,3.9,8.7,sch,'school');[-3.6,3.6].forEach(x=>cyl(.1,.1,3.7,dk,x,1.85,10.1,sch,null,12));
  const sT=canvasTex(720,80,(x,w,h)=>{x.fillStyle='#2c3138';x.fillRect(0,0,w,h);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#ffffff';x.font='700 46px "Gowun Dodum",sans-serif';x.fillText('공부방',w/2,h/2+2);pal.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(w/2+96+i*22,h/2,7,0,7);x.fill();x.beginPath();x.arc(w/2-96-i*22,h/2,7,0,7);x.fill()})});
  const ss=new T.Mesh(new T.PlaneGeometry(8,.9),new T.MeshBasicMaterial({map:sT}));ss.position.set(0,3.95,10.42);sch.add(ss);
  const bT=canvasTex(720,140,(x,w,h)=>{x.fillStyle='rgba(0,0,0,0)';x.clearRect(0,0,w,h);x.textBaseline='middle';x.textAlign='left';x.fillStyle='#2c3138';x.font='700 84px "Gowun Dodum",sans-serif';x.fillText('우리 공부방',10,h/2)});
  const big=new T.Mesh(new T.PlaneGeometry(4.1,.8),new T.MeshBasicMaterial({map:bT,transparent:true}));big.position.set(-6.6,9.2,7.03);sch.add(big);
  roofBoard(sch,'schoolBoard',6.4,6.4,11.6,10.3,4.2);
  const sl=new T.PointLight('#e6f0ff',.3,12,1.6);sl.position.set(15,3,0);S.add(sl);
 }

 /* the church */
 const ch=new T.Group();ch.position.set(0,0,-20);S.add(ch);
 const wallW=M('#e9e1d2',{roughness:.7}),roofM=M('#3a3f55',{roughness:.6}),trimG=M('#b89a62',{metalness:.3,roughness:.5});
 /* ---------- NORTH: 도심당 예배당 (2026 모던) ---------- */
 const conM=M('#efede8',{roughness:.85}),metM=M('#2a2e35',{metalness:.6,roughness:.35}),oakM=M('#b9875a',{roughness:.6});
 box(28,12,11.6,conM,0,6,-.4,ch,'door');
 box(31,.7,13.6,conM,0,12.35,.2,ch);box(31.2,.12,13.8,metM,0,11.97,.2,ch);
 /* 가운데 유리 커튼월 + 목재 루버 */
 const cwT=canvasTex(512,640,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe2f1');g.addColorStop(.45,'#f6e7c8');g.addColorStop(1,'#e8c48e');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(150,100,55,.45)';x.lineWidth=3;for(let i=0;i<10;i++){x.beginPath();x.moveTo(0,40+i*22);x.lineTo(w,40+i*22);x.stroke()}
  for(let i=0;i<5;i++){const cx=60+i*98;x.fillStyle='rgba(255,240,200,.9)';x.beginPath();x.arc(cx,290,9,0,7);x.fill();x.strokeStyle='rgba(60,50,40,.5)';x.lineWidth=2;x.beginPath();x.moveTo(cx,250);x.lineTo(cx,282);x.stroke()}
  x.fillStyle='rgba(255,215,140,.8)';x.fillRect(w/2-10,330,20,170);x.fillRect(w/2-56,380,112,20);
  x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.moveTo(60,0);x.lineTo(180,0);x.lineTo(40,h);x.lineTo(-80,h);x.fill()});
 const cw=new T.Mesh(new T.PlaneGeometry(9,11.6),new T.MeshBasicMaterial({map:cwT}));cw.position.set(0,5.8,5.42);ch.add(cw);
 for(let i=0;i<=6;i++)box(.1,11.6,.14,metM,-4.5+i*1.5,5.8,5.48,ch);[4.6,8.2].forEach(y=>box(9.1,.1,.14,metM,0,y,5.48,ch));
 for(let i=0;i<19;i++)box(.14,6.6,.3,oakM,-4.5+i*.5,8.4,5.85,ch);
 box(9.4,.18,.5,oakM,0,5.05,5.9,ch);
 /* 입구 캐노피 + 유리문 */
 box(8,.3,3.4,metM,0,4.75,7.1,ch);
 const nT=canvasTex(800,80,(x,w,h)=>{x.fillStyle='#2a2e35';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.font='700 44px "Gowun Dodum",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('도심당 예배당',w/2,h/2+2);x.fillStyle='#e3bd6a';x.fillRect(w/2-200,h/2-1,40,2);x.fillRect(w/2+160,h/2-1,40,2)});
 const np=new T.Mesh(new T.PlaneGeometry(8,.8),new T.MeshBasicMaterial({map:nT}));np.position.set(0,4.75,8.81);ch.add(np);
 const dGl=new T.MeshStandardMaterial({color:'#e8d2a8',roughness:.1,metalness:.2,transparent:true,opacity:.7});
 box(3.4,4.4,.12,dGl,0,2.2,5.56,ch,'door');box(.06,4.4,.16,metM,0,2.2,5.6,ch);[-.3,.3].forEach(x=>box(.07,1.6,.14,oakM,x,1.6,5.72,ch));
 [-2.6,2.6].forEach(x=>box(.12,4.6,.12,metM,x*1.4,2.3,8.7,ch));
 /* 오른쪽 — 후원 공고 신청 게시판 (1:1) */
 const lM=new T.MeshBasicMaterial({color:'#ffd88f'});
 box(7.9,7.9,.3,metM,9.4,5.6,5.55,ch,{k:'apply'});box(8.4,.12,.5,metM,9.4,9.7,5.75,ch);
 const apDraw=(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#22304f');gr.addColorStop(1,'#141c30');x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(242,210,138,.55)';x.lineWidth=6;x.strokeRect(36,36,w-72,h-72);x.textAlign='center';x.textBaseline='middle';
  x.fillStyle='#f2d28a';x.font='700 46px "Gowun Dodum",sans-serif';x.fillText('함께 나눠요',w/2,130);
  x.font='700 118px "Gowun Batang",serif';x.fillText('후원 공고 신청',w/2,250);
  x.fillStyle='#fff6df';x.font='700 50px "Gowun Dodum",sans-serif';x.fillText('도움이 필요한 아이와 이웃이 있나요?',w/2,350);
  x.fillStyle='#e8e3d6';x.font='400 40px "Gowun Dodum",sans-serif';x.fillText('여러분의 이야기를 도심당이 함께 알릴게요',w/2,414);
  ['전광판','식당','공부방'].forEach((t,i)=>{const cx=w/2+(i-1)*250;x.fillStyle='rgba(217,173,85,.16)';x.fillRect(cx-105,470,210,76);x.strokeStyle='#d9ad55';x.lineWidth=4;x.strokeRect(cx-105,470,210,76);x.fillStyle='#f2d28a';x.font='700 42px "Gowun Dodum",sans-serif';x.fillText(t,cx,510)});
  x.fillStyle='#e8e3d6';x.font='400 40px "Gowun Dodum",sans-serif';x.fillText('사업계획서를 보내 주시면 검토 후 게시해요',w/2,680);
  x.fillStyle='#f2d28a';const bw=520,bh=100,by=860;x.beginPath();x.moveTo(w/2-bw/2+50,by-bh/2);x.arcTo(w/2+bw/2,by-bh/2,w/2+bw/2,by+bh/2,50);x.arcTo(w/2+bw/2,by+bh/2,w/2-bw/2,by+bh/2,50);x.arcTo(w/2-bw/2,by+bh/2,w/2-bw/2,by-bh/2,50);x.arcTo(w/2-bw/2,by-bh/2,w/2+bw/2,by-bh/2,50);x.fill();
  x.fillStyle='#1b2540';x.font='700 46px "Gowun Dodum",sans-serif';x.fillText('눌러서 신청하기  ›',w/2,by+3)};const apT=canvasTex(1024,1024,apDraw);
 const apP=new T.Mesh(new T.PlaneGeometry(7.5,7.5),new T.MeshBasicMaterial({map:apT}));apP.position.set(9.4,5.6,5.72);apP.userData.hit={k:'apply'};P.hits.push(apP);ch.add(apP);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{const cv=apT.image;apDraw(cv.getContext('2d'),cv.width,cv.height);apT.needsUpdate=true});
 /* 왼쪽 — 1:1 광고판 */
 box(7.9,7.9,.3,metM,-9.4,5.6,5.55,ch,{k:'ad'});
 const adT=canvasTex(512,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f6d48b');g.addColorStop(1,'#e58f5a');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(w*.82,h*.2,120,0,7);x.fill();x.beginPath();x.arc(w*.1,h*.92,90,0,7);x.fill();
  x.fillStyle='#ffffff';x.fillRect(w/2-10,70,20,110);x.fillRect(w/2-44,104,88,18);
  x.textAlign='center';x.fillStyle='#3a2414';x.font='700 76px "Gowun Batang",serif';x.fillText('도심당',w/2,270);
  x.font='400 34px "Gowun Dodum",sans-serif';x.fillText('도심 속 작은 예배당',w/2,320);
  x.fillStyle='#ffffff';x.fillRect(70,358,w-140,3);x.fillStyle='#3a2414';x.font='700 32px "Gowun Dodum",sans-serif';x.fillText('아이들의 한 끼와 배움에',w/2,412);x.fillText('함께해 주세요',w/2,456)});
 const adM=new T.MeshBasicMaterial({map:adT});const adP=new T.Mesh(new T.PlaneGeometry(7.5,7.5),adM);adP.position.set(-9.4,5.6,5.72);adP.userData.hit={k:'ad'};P.hits.push(adP);ch.add(adP);
 box(8.4,.12,.5,metM,-9.4,9.7,5.75,ch);
 P.adInit=()=>{const list=CONTENT.ad.filter(p=>p&&safeSrc(p.src));if(!list.length)return;const tx=[];let cur=0;P.adCur=()=>cur;
  const fitTex=(img,it)=>{const cv=document.createElement('canvas');cv.width=cv.height=1024;const g=cv.getContext('2d');const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
   const fs=Math.min(1024/iw,1024/ih),dw=iw*fs,dh=ih*fs,ox=(1024-dw)/2,oy=(1024-dh)/2,top=Array.isArray(it.top)?it.top.map(String):[],bot=Array.isArray(it.bottom)?it.bottom.map(String):[],F='"Gowun Dodum","Noto Sans KR",sans-serif';
   const fitF=(t,max,size)=>{let f=size;do{g.font=`700 ${f}px ${F}`;f-=2}while(g.measureText(t).width>max&&f>18)};
   const draw=()=>{g.clearRect(0,0,1024,1024);
    if(oy>=110&&(top.length||bot.length)){const bgc=String(it.bg||'#2a1f16');g.fillStyle=bgc;g.fillRect(0,0,1024,1024);g.drawImage(img,ox,oy,dw,dh);
     g.fillStyle='#f3c74b';g.fillRect(0,oy-6,1024,6);g.fillRect(0,oy+dh,1024,6);g.textAlign='center';g.textBaseline='middle';
     if(top[0]){fitF(top[0],900,30);const w=g.measureText(top[0]).width+56,h=48,y=oy*.32;g.fillStyle='#f3c74b';g.beginPath();g.moveTo(512-w/2+24,y-h/2);g.arcTo(512+w/2,y-h/2,512+w/2,y+h/2,24);g.arcTo(512+w/2,y+h/2,512-w/2,y+h/2,24);g.arcTo(512-w/2,y+h/2,512-w/2,y-h/2,24);g.arcTo(512-w/2,y-h/2,512+w/2,y-h/2,24);g.fill();g.fillStyle='#2a1f16';g.fillText(top[0],512,y+2)}
     if(top[1]){fitF(top[1],940,52);g.fillStyle='#fff6df';g.fillText(top[1],512,oy*.72)}
     const by=oy+dh+6,bh=1024-by;
     if(bot[0]){fitF(bot[0],940,40);g.fillStyle='#fff6df';g.fillText(bot[0],512,by+bh*.34)}
     if(bot[1]){fitF(bot[1],600,34);const w=g.measureText(bot[1]).width+80,h=58,y=by+bh*.72;g.fillStyle='#fee500';g.beginPath();g.moveTo(512-w/2+29,y-h/2);g.arcTo(512+w/2,y-h/2,512+w/2,y+h/2,29);g.arcTo(512+w/2,y+h/2,512-w/2,y+h/2,29);g.arcTo(512-w/2,y+h/2,512-w/2,y-h/2,29);g.arcTo(512-w/2,y-h/2,512+w/2,y-h/2,29);g.fill();g.fillStyle='#3a1d1d';g.fillText(bot[1],512,y+2)}
    }else{const cs=Math.max(1024/iw,1024/ih);g.filter='blur(28px) brightness(.85)';g.drawImage(img,(1024-iw*cs)/2,(1024-ih*cs)/2,iw*cs,ih*cs);g.filter='none';g.drawImage(img,ox,oy,dw,dh)}};
   draw();const t=new T.CanvasTexture(cv);t.anisotropy=4;if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{draw();t.needsUpdate=true});return t};
  const loadAd=(it,i,src,fb)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{tx[i]=fitTex(im,it);if(i===cur){adM.map=tx[i];adM.needsUpdate=true}}catch(e){if(fb)loadAd(it,i,fb,'')}};im.onerror=()=>{if(fb)loadAd(it,i,fb,'')};im.src=src};
  list.forEach((it,i)=>loadAd(it,i,safeSrc(it.src),safeSrc(it.fallback||'')));
  if(list.length>1)setInterval(()=>{for(let k=1;k<=list.length;k++){const n=(cur+k)%list.length;if(tx[n]){cur=n;adM.map=tx[n];adM.needsUpdate=true;break}}},8000)};
   /* 계단·조경 */
 [0,1,2].forEach(i=>box(12-i*1.2,.15,.6,stoneM,0,.075+i*.15,7.4-i*.55,ch));
 [-1,1].forEach(s=>{box(8,.5,1.4,conM,s*9.4,.25,6.6,ch);for(let k=0;k<7;k++){const b=mesh(new T.IcosahedronGeometry(.45,0),M('#5a9a5a',{flatShading:true}),s*(6+k*1.15),.75,6.6,ch);b.scale.y=.7}});
 const dl=new T.PointLight('#ffc27a',1.1,12,1.6);dl.position.set(0,3.5,-13);S.add(dl);
 /* ---------- 2·3호실(서쪽), 5·6호실(동쪽): 공사 중 ---------- */
 const roomSolids=[];
 [[2,-1,16],[3,-1,30],[5,1,16],[6,1,30]].forEach(([no,side,z])=>{
  const g=new T.Group();g.position.set(side*21.5,0,z);g.rotation.y=-side*Math.PI/2;S.add(g);const hit='room'+no;
  const cM=M('#c9c6bf',{roughness:.9}),dM=M('#55565a',{roughness:.6});
  box(12,8.4,11,cM,0,4.2,0,g,hit);box(12.4,.35,11.4,dM,0,8.55,0,g);
  [-5.4,-1.8,1.8,5.4].forEach(x=>box(.18,8.2,.18,M('#e0a43a',{metalness:.3}),x,4.1,5.9,g));[2.8,5.6].forEach(y=>box(11.2,.14,.14,M('#e0a43a',{metalness:.3}),0,y,5.9,g));
  const bt=canvasTex(640,420,(x,w,h)=>{x.fillStyle='#fff8e6';x.fillRect(0,0,w,h);for(let i=-2;i<22;i++){x.fillStyle=i%2?'#1f1f22':'#f2c230';x.beginPath();x.moveTo(i*36,0);x.lineTo(i*36+36,0);x.lineTo(i*36+8,30);x.lineTo(i*36-28,30);x.fill();x.beginPath();x.moveTo(i*36,h-30);x.lineTo(i*36+36,h-30);x.lineTo(i*36+8,h);x.lineTo(i*36-28,h);x.fill()}
   x.fillStyle='#2a2e35';x.textAlign='center';x.textBaseline='middle';x.font='700 118px "Gowun Dodum",sans-serif';x.fillText(no+'호실',w/2,140);
   x.fillStyle='#c0392b';x.fillRect(w/2-150,215,300,74);x.fillStyle='#ffffff';x.font='700 54px "Gowun Dodum",sans-serif';x.fillText('공사 중',w/2,254);
   x.fillStyle='#555';x.font='400 34px "Gowun Dodum",sans-serif';x.fillText('새로운 이웃을 기다리고 있어요',w/2,340)});
  const bn=new T.Mesh(new T.PlaneGeometry(9.6,6.3),new T.MeshBasicMaterial({map:bt}));bn.position.set(0,4.4,5.56);bn.userData.hit=hit;P.hits.push(bn);g.add(bn);
  const coneM=M('#ff7a1a'),stripeM=M('#ffffff');[-4,-1.3,1.3,4].forEach(x=>{const c=mesh(new T.ConeGeometry(.28,.75,12),coneM,x,.38,7.6,g);mesh(new T.CylinderGeometry(.17,.2,.12,12),stripeM,x,.45,7.6,g)});
  [-2.7,2.7].forEach(x=>{box(2.2,.32,.08,M('#f2c230'),x,.85,7,g,hit);[-1,1].forEach(o=>box(.08,.9,.08,dM,x+o,.45,7,g))});
  const x0=side*21.5;roomSolids.push([Math.min(x0-6,x0+6),Math.max(x0-6,x0+6),8.8,z-6.2,z+6.2]);
 });
 /* ---------- 도심 골목: 네컷사진(서) · 소품 뽑기(동) ---------- */
 {const AZ=44;
  const shop=(side,hit,title,sub,neon,inside)=>{const g=new T.Group();g.position.set(side*21.5,0,AZ);g.rotation.y=-side*Math.PI/2;S.add(g);
   const wallM=M('#3a3440',{roughness:.85}),dk=M('#1d1f23',{metalness:.5,roughness:.4});
   box(12,8.4,11,wallM,0,4.2,0,g,hit);box(12.4,.35,11.4,dk,0,8.55,0,g);
   const inT=canvasTex(640,300,inside);const gp=new T.Mesh(new T.PlaneGeometry(10.6,4.6),new T.MeshBasicMaterial({map:inT}));gp.position.set(0,2.5,5.52);gp.userData.hit=hit;P.hits.push(gp);g.add(gp);
   [-5.3,-1.8,1.8,5.3].forEach(x=>box(.12,4.8,.12,dk,x,2.5,5.58,g));box(10.8,.14,.14,dk,0,4.86,5.58,g);
   const aw=canvasTex(256,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f6f2ea':neon;x.fillRect(i*32,0,32,h)}});const awn=new T.Mesh(new T.PlaneGeometry(11,1.3),M('#ffffff',{map:aw,side:T.DoubleSide}));awn.position.set(0,5.25,6.1);awn.rotation.x=-.6;g.add(awn);
   const nT=canvasTex(1024,260,(x,w,h)=>{x.fillStyle='#120f18';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.shadowColor=neon;x.shadowBlur=36;x.strokeStyle=neon;x.lineWidth=10;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#ffffff';x.font='700 120px "Gowun Dodum",sans-serif';x.fillText(title,w/2,h/2-18);x.shadowBlur=18;x.fillStyle=neon;x.font='400 46px "Gowun Dodum",sans-serif';x.fillText(sub,w/2,h/2+76)});
   const nm=new T.Mesh(new T.PlaneGeometry(8.4,2.13),new T.MeshBasicMaterial({map:nT}));nm.position.set(0,7,5.58);nm.userData.hit=hit;P.hits.push(nm);g.add(nm);
   glowSprite(neon,11,4,.35,g,0,7,6);const pl=new T.PointLight(neon,.6,11,1.8);pl.position.set(0,5.5,8);g.add(pl);
   const x0=side*21.5;roomSolids.push([x0-6,x0+6,8.8,AZ-6.2,AZ+6.2])};
  shop(-1,'booth','네컷사진','도심당 포토 부스 · 무료','#ff6fae',(x,w,h)=>{x.fillStyle='#2a1f2e';x.fillRect(0,0,w,h);x.fillStyle='#ff9cc8';x.fillRect(40,30,200,h-30);for(let i=0;i<9;i++){x.fillStyle=i%2?'#ff7fb6':'#ffb3d4';x.fillRect(40+i*22,30,22,h-30)}
   x.fillStyle='#fff6e8';x.font='700 34px "Gowun Dodum",sans-serif';x.textAlign='center';x.fillText('PHOTO',140,90);
   [300,390,480,570].forEach((cx,i)=>{x.fillStyle='#ffffff';x.fillRect(cx-34,40+(i%2)*20,68,210);for(let k=0;k<4;k++){x.fillStyle=['#7fb2d8','#f2c46d','#f6a6c1','#9ed3a4'][(k+i)%4];x.fillRect(cx-28,46+(i%2)*20+k*50,56,44)}});
   const lg=x.createRadialGradient(140,140,10,140,140,140);lg.addColorStop(0,'rgba(255,255,255,.35)');lg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=lg;x.fillRect(0,0,w,h)});
  shop(1,'claw','소품 뽑기','하루 3번 무료 · 양 꾸미기','#4fd8ff',(x,w,h)=>{x.fillStyle='#16202e';x.fillRect(0,0,w,h);[110,320,530].forEach((cx,i)=>{x.fillStyle=['#ff6fae','#f2c46d','#7fe0a8'][i];x.fillRect(cx-85,30,170,250);x.fillStyle='rgba(200,235,255,.55)';x.fillRect(cx-70,50,140,140);
   x.strokeStyle='#d8dde3';x.lineWidth=3;x.beginPath();x.moveTo(cx,52);x.lineTo(cx,100);x.stroke();x.beginPath();x.moveTo(cx-14,116);x.lineTo(cx,100);x.lineTo(cx+14,116);x.stroke();
   for(let k=0;k<7;k++){x.fillStyle=['#e0453a','#f6f2ea','#2f6b8f','#e0b040','#c9a6ff'][k%5];x.beginPath();x.arc(cx-55+k*18,172-(k%2)*8,11,0,7);x.fill()}x.fillStyle='#1d1f23';x.fillRect(cx-40,210,80,40)})});
  /* 골목 가로등 */
  const lm=M('#1f1f24',{metalness:.5,roughness:.4}),bm=new T.MeshBasicMaterial({color:'#fff1c8'});
  [[-10.4,37],[10.4,37],[-10.4,51],[10.4,51]].forEach(([x,z])=>{cyl(.08,.11,4.2,lm,x,2.1,z,null,null,10);box(.9,.12,.12,lm,x+(x<0?.4:-.4),4.15,z);const b=mesh(new T.SphereGeometry(.2,12,8),bm,x+(x<0?.8:-.8),4,z);b.castShadow=false;glowSprite('#ffd98a',2.4,2.4,.55,S,x+(x<0?.8:-.8),4,z)});
  const al=new T.PointLight('#ffd9a0',.5,16,1.6);al.position.set(0,4,AZ);S.add(al);
  /* 골목 아치 */
  const arT=canvasTex(1024,150,(x,w,h)=>{x.fillStyle='#1a1622';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ffd27a';x.shadowBlur=24;x.fillStyle='#ffe08a';x.font='700 84px "Gowun Batang",serif';x.fillText('도심 골목',w/2,h/2+4)});
  [-11,11].forEach(x=>cyl(.14,.14,6.4,lm,x,3.2,36.5,null,null,10));box(22.6,.3,.3,lm,0,6.4,36.5);
  const ar=new T.Mesh(new T.PlaneGeometry(7,1.03),new T.MeshBasicMaterial({map:arT,side:T.DoubleSide}));ar.position.set(0,5.7,36.5);S.add(ar);
 }
 P.cam={target:new T.Vector3(0,1,4),az:0,el:.5,rad:14,radBase:14,follow:true,solids:[[-15.6,15.6,12.8,-27,-14.4],[-32,-18.5,9,-6.5,6.5],[15.5,31,14.5,-11,11],...roomSolids]};
 window.DSD3D={P,T,box,M,setB:v=>{B=v},getB:()=>B};
 /* 이동: 블록 안 어디든 (건물·분수만 피해서) */
 P.obs=[];P.addObs=(cx,cz,hw,hd,rot=0)=>P.obs.push({cx,cz,hw,hd,c:Math.cos(rot),s:Math.sin(rot)});
 P.inObs=(x,z,m=.35)=>P.obs.find(o=>{const dx=x-o.cx,dz=z-o.cz,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;return Math.abs(lx)<o.hw+m&&Math.abs(lz)<o.hd+m});
 P.addObs(0,-20.4,14.3,6);P.addObs(-24.5,0,6.3,6.6);P.addObs(23.5,0,7.2,10.2);P.addObs(0,0,2.9,2.9);
 [[-1,16],[-1,30],[1,16],[1,30],[-1,44],[1,44]].forEach(([sd,z])=>P.addObs(sd*21.5,z,5.7,6.2));
 P.walk=(x,z)=>{x=clamp(x,-31,31);z=clamp(z,-31,P.EXT+31);for(let k=0;k<3;k++){const o=P.inObs(x,z,.4);if(!o)break;const dx=x-o.cx,dz=z-o.cz;let lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;const px=o.hw+.45-Math.abs(lx),pz=o.hd+.45-Math.abs(lz);if(px<pz)lx=Math.sign(lx||1)*(o.hw+.45);else lz=Math.sign(lz||1)*(o.hd+.45);x=o.cx+lx*o.c+lz*o.s;z=o.cz-lx*o.s+lz*o.c}return[clamp(x,-31,31),clamp(z,-31,P.EXT+31)]};
 /* 건물을 돌아가는 길 찾기 (모서리 잇기) */
 P.clear=(ax,az,bx,bz)=>{const n=Math.max(2,Math.ceil(Math.hypot(bx-ax,bz-az)/.3));for(let i=1;i<n;i++){const t=i/n;if(P.inObs(ax+(bx-ax)*t,az+(bz-az)*t,.3))return false}return true};
 P.route=(ax,az,bx,bz)=>{if(P.clear(ax,az,bx,bz))return[];const N=[{x:ax,z:az},{x:bx,z:bz}];
  P.obs.forEach(o=>[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{const lx=u*(o.hw+.8),lz=v*(o.hd+.8),x=o.cx+lx*o.c+lz*o.s,z=o.cz-lx*o.s+lz*o.c;if(Math.abs(x)<31.5&&z>-31.5&&z<P.EXT+31.5&&!P.inObs(x,z,.3))N.push({x,z})}));
  const dist=N.map(()=>1e9),prev=N.map(()=>-1),done=N.map(()=>false);dist[0]=0;
  for(;;){let u=-1;for(let i=0;i<N.length;i++)if(!done[i]&&dist[i]<1e9&&(u<0||dist[i]<dist[u]))u=i;if(u<0||u===1)break;done[u]=true;
   for(let v=0;v<N.length;v++){if(done[v])continue;const d=dist[u]+Math.hypot(N[v].x-N[u].x,N[v].z-N[u].z);if(d<dist[v]&&P.clear(N[u].x,N[u].z,N[v].x,N[v].z)){dist[v]=d;prev[v]=u}}}
  if(prev[1]<0)return[];const out=[];for(let v=prev[1];v>0;v=prev[v])out.unshift({x:N[v].x,z:N[v].z});return out};
 /* 바닥에 군데군데 쌓인 눈 */
 {const blob=canvasTex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<9;i++){const cx=60+rnd()*136,cy=60+rnd()*136,r=30+rnd()*50,g=x.createRadialGradient(cx,cy,r*.2,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.96)');g.addColorStop(.7,'rgba(250,252,255,.85)');g.addColorStop(1,'rgba(250,252,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}});
  const sm=new T.MeshLambertMaterial({color:'#ffffff',map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
  const pg=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);let n=0;
  for(let t=0;t<700&&n<170;t++){const x=(rnd()-.5)*62,z=-30+rnd()*(P.EXT+61);if(P.inObs(x,z,.8))continue;if(Math.hypot(x,z)<3.6)continue;const sc=1.6+rnd()*3.4;const m=new T.Mesh(pg,sm);m.position.set(x,.08+rnd()*.01,z);m.rotation.y=rnd()*6.28;m.scale.set(sc,1,sc*(.6+rnd()*.6));m.receiveShadow=true;S.add(m);n++}}
 /* 눈사람 */
 {const snowM=M('#fbfdff',{roughness:.95}),coalM=M('#1c1c1f'),carM=M('#f07a28'),scarfM=M('#c8333a'),stickM=M('#5a3a22');
  const snowman=(x,z,ry,hat)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const hit='snowman';
   mesh(new T.SphereGeometry(.78,20,16),snowM,0,.7,0,g,hit);mesh(new T.SphereGeometry(.55,20,16),snowM,0,1.68,0,g,hit);mesh(new T.SphereGeometry(.38,20,16),snowM,0,2.38,0,g,hit);
   [-.13,.13].forEach(ex=>mesh(new T.SphereGeometry(.05,8,6),coalM,ex,2.47,.33,g));[0,1,2].forEach(i=>mesh(new T.SphereGeometry(.055,8,6),coalM,0,1.92-i*.22,.52-i*.02,g));
   const nose=mesh(new T.ConeGeometry(.06,.32,10),carM,0,2.38,.5,g);nose.rotation.x=Math.PI/2;
   const sc=new T.Mesh(new T.TorusGeometry(.4,.09,8,20),scarfM);sc.rotation.x=Math.PI/2;sc.position.set(0,2.08,0);g.add(sc);box(.16,.5,.06,scarfM,.2,1.85,.38,g);
   [-1,1].forEach(sd=>{const a=cyl(.03,.03,1.1,stickM,sd*.85,1.9,0,g);a.rotation.z=sd*-.9});
   if(hat){cyl(.32,.32,.05,coalM,0,2.7,0,g);cyl(.22,.22,.42,coalM,0,2.93,0,g);cyl(.225,.225,.08,scarfM,0,2.78,0,g)}
   P.addObs(x,z,.8,.8)};
  snowman(9.2,-7.4,-.9,true);snowman(-4.6,24,.6,false);}
 /* ---------- 도심당 트레일 (레일 + 꼬마 기차) ---------- */
 {const R=8.4,zN=21.5,zS=P.EXT+22,Ls=zS-zN,L=2*Ls+2*Math.PI*R;
  const path=s=>{s=((s%L)+L)%L;if(s<Ls)return{x:-R,z:zS-s,dx:0,dz:-1};s-=Ls;if(s<Math.PI*R){const a=s/R;return{x:-R*Math.cos(a),z:zN-R*Math.sin(a),dx:R*Math.sin(a)/R,dz:-Math.cos(a)}}s-=Math.PI*R;if(s<Ls)return{x:R,z:zN+s,dx:0,dz:1};s-=Ls;const a=s/R;return{x:R*Math.cos(a),z:zS+R*Math.sin(a),dx:-Math.sin(a),dz:Math.cos(a)}};
  P.trailPath=path;P.trailLen=L;P.trailR=R;P.trailZ=[zN,zS];
  const step=.7,n=Math.floor(L/step),slpI=new T.InstancedMesh(new T.BoxGeometry(1.5,.08,.24),M('#6b4a32',{roughness:.9}),n),railI=new T.InstancedMesh(new T.BoxGeometry(.08,.1,1),M('#9aa1aa',{metalness:.7,roughness:.35}),n*2);
  const m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),sc=new T.Vector3(),ps=new T.Vector3();
  for(let i=0;i<n;i++){const a=path(i*step),b=path((i+1)*step),h=Math.atan2(a.dx,a.dz);q.setFromAxisAngle(up,h);m4.compose(ps.set(a.x,.07,a.z),q,sc.set(1,1,1));slpI.setMatrixAt(i,m4);
   [-1,1].forEach((sd,k)=>{const ox=Math.cos(h)*.5*sd,oz=-Math.sin(h)*.5*sd,ax=a.x+ox,az=a.z+oz,bx=b.x+Math.cos(Math.atan2(b.dx,b.dz))*.5*sd,bz=b.z-Math.sin(Math.atan2(b.dx,b.dz))*.5*sd,len=Math.hypot(bx-ax,bz-az)+.02;q.setFromAxisAngle(up,Math.atan2(bx-ax,bz-az));m4.compose(ps.set((ax+bx)/2,.15,(az+bz)/2),q,sc.set(1,1,len));railI.setMatrixAt(i*2+k,m4)})}
  slpI.receiveShadow=true;railI.castShadow=true;S.add(slpI);S.add(railI);
  /* 타는 곳 */
  const stZ=26,st=new T.Group();st.position.set(-R-1.7,0,stZ);S.add(st);
  box(1.8,.32,7,M('#cfc8ba'),0,.16,0,st,'station');box(.08,.34,7,M('#f2c230'),.86,.34,0,st);
  [-3,3].forEach(z=>cyl(.07,.07,2.8,M('#2a2e35',{metalness:.5}),-.6,1.6,z,st,null,8));box(2.1,.12,7.4,M('#2f6b8f'),-.1,3.05,0,st);
  const stT=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#2f6b8f';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.textAlign='center';x.textBaseline='middle';x.font='700 52px "Gowun Dodum",sans-serif';x.fillText('도심당 트레일',w/2,48);x.font='400 30px "Gowun Dodum",sans-serif';x.fillStyle='#ffe08a';x.fillText('타는 곳 · 누르면 탑승',w/2,98)});
  const sgn=new T.Mesh(new T.PlaneGeometry(2.6,.65),new T.MeshBasicMaterial({map:stT,side:T.DoubleSide}));sgn.position.set(-.1,2.55,0);sgn.rotation.y=Math.PI/2;sgn.userData.hit='station';P.hits.push(sgn);st.add(sgn);
  P.trailStationS=zS-stZ;
  {const st2=new T.Group();st2.position.set(R+1.7,0,44);st2.rotation.y=Math.PI;S.add(st2);
   box(1.8,.32,7,M('#cfc8ba'),0,.16,0,st2,'station');box(.08,.34,7,M('#f2c230'),.86,.34,0,st2);
   [-3,3].forEach(z=>cyl(.07,.07,2.8,M('#2a2e35',{metalness:.5}),-.6,1.6,z,st2,null,8));box(2.1,.12,7.4,M('#8f3a6b'),-.1,3.05,0,st2);
   const t2=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#8f3a6b';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.textAlign='center';x.textBaseline='middle';x.font='700 50px "Gowun Dodum",sans-serif';x.fillText('도심 골목 정류장',w/2,48);x.font='400 30px "Gowun Dodum",sans-serif';x.fillStyle='#ffe08a';x.fillText('네컷사진 · 소품 뽑기',w/2,98)});
   const s2=new T.Mesh(new T.PlaneGeometry(2.6,.65),new T.MeshBasicMaterial({map:t2,side:T.DoubleSide}));s2.position.set(-.1,2.55,0);s2.rotation.y=Math.PI/2;s2.userData.hit='station';P.hits.push(s2);st2.add(s2);}
  P.trailStops=[P.trailStationS,Ls+Math.PI*R+(44-zN)];
  /* 꼬마 기차 (기관차 + 객차 2량) */
  const cars=[],cols=['#c8423b','#3f6fb5','#e0b040'];
  cols.forEach((c,i)=>{const g=new T.Group();S.add(g);const bm=M(c,{roughness:.45,metalness:.2}),dk=M('#2a2e35',{metalness:.4,roughness:.5}),wh=M('#f4efe4');
   box(1.4,.18,2.1,dk,0,.36,0,g,'tram');[-.55,.55].forEach(x=>[-.6,.6].forEach(z=>{const w=cyl(.2,.2,.12,dk,x+(x>0?.08:-.08),.24,z,g,null,12);w.rotation.z=Math.PI/2}));
   if(i===0){box(1.3,1.1,1.2,bm,0,.98,-.35,g,'tram');box(1.1,.05,.9,M('#bcd2dc',{metalness:.3,roughness:.1}),0,1.25,.29,g);cyl(.38,.38,1,bm,0,.85,.55,g,'tram',16).rotation.x=Math.PI/2;cyl(.13,.16,.5,dk,0,1.45,.75,g,null,10);box(1.42,.1,1.32,dk,0,1.58,-.35,g);
    const hl=new T.Mesh(new T.CircleGeometry(.13,12),new T.MeshBasicMaterial({color:'#fff3c4'}));hl.position.set(0,.85,1.06);g.add(hl)}
   else{box(1.3,.45,2,bm,0,.68,0,g,'tram');box(1.1,.12,1.8,wh,0,.86,0,g,'tram');[-.5,.5].forEach(z=>box(1.1,.4,.1,bm,0,1.06,z,g));[-.62,.62].forEach(x=>box(.08,.3,1.9,dk,x,1.05,0,g))}
   cars.push(g)});
  let ts=P.trailStationS+3,dwell=4;const gap=2.45;
  P.tramSeat=()=>{const a=path(ts-gap*1-.1);return{x:a.x,z:a.z,r:Math.atan2(a.dx,a.dz)}};
  P.tramPose=s0=>cars.forEach((g,i)=>{const a=path(s0-i*gap);g.position.set(a.x,0,a.z);g.rotation.y=Math.atan2(a.dx,a.dz)});
  const base=P.anim;P.anim=(t,dt)=>{base(t,dt);const d=Math.min(dt,.05);
   if(dwell>0){dwell-=d;if(dwell<=0)ts+=.2}else{let toSt=1e9,tgt=0;P.trailStops.forEach(st=>{const q=((st-ts)%L+L)%L;if(q<toSt){toSt=q;tgt=st}});const v=toSt<6?Math.max(.6,toSt*.55):3.2;if(toSt<6&&v*d>=toSt){ts=tgt;dwell=6}else ts+=v*d}
   cars.forEach((g,i)=>{const a=path(ts-i*gap);g.position.set(a.x,0,a.z);g.rotation.y=Math.atan2(a.dx,a.dz)})};}

 P.spawn={x:0,z:9,r:Math.PI};
}

/* ================================================================
   SCENE B — 도심 속 작은 예배당 (inside, luxurious)
   ================================================================ */
const C={scene:new T.Scene(),hits:[],seats:[]};B=C;
const ROWS=[-4.4,-2,.4,2.8,5.2],LANE=.9;
let flames=[],candleLight,flameGlow,bellPivot;
{
 const S=C.scene;S.background=new T.Color('#120d0a');
 S.add(new T.HemisphereLight('#fff0d8','#3a2418',.5));
 S.add(new T.AmbientLight('#ffe8c8',.12));
 const spot=new T.SpotLight('#ffe6bf',1.1,30,.55,.6,1);spot.position.set(0,8.5,2);spot.target.position.set(0,1,-8);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0006;S.add(spot);S.add(spot.target);
 /* floor: marble checker */
 const marble=canvasTex(256,256,(x,w,h)=>{const cs=['#efe8da','#2d3f3a'];for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=cs[(i+j)%2];x.fillRect(i*128,j*128,128,128)}x.globalAlpha=.18;x.strokeStyle='#ffffff';for(let k=0;k<14;k++){x.lineWidth=.6+rnd()*1.4;x.beginPath();let px=rnd()*w,py=rnd()*h;x.moveTo(px,py);for(let s=0;s<5;s++){px+=(rnd()-.5)*90;py+=(rnd()-.3)*60;x.lineTo(px,py)}x.stroke()}x.globalAlpha=1;x.strokeStyle='rgba(201,161,74,.55)';x.lineWidth=2;x.strokeRect(0,0,w,h);x.beginPath();x.moveTo(128,0);x.lineTo(128,h);x.moveTo(0,128);x.lineTo(w,128);x.stroke()});
 marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(3.5,5.5);
 mesh(new T.PlaneGeometry(14,22).rotateX(-Math.PI/2),M('#ffffff',{map:marble,roughness:.28,metalness:.05}),0,0,0,null,'floor');
 /* walls */
 const plaster=M('#efe4cf',{roughness:.9}),walnut=M('#4a2c1c',{roughness:.55}),velvet=M('#7a1620',{roughness:.95});
 box(.3,5.4,22,plaster,-7.15,2.7,0);box(.3,5.4,22,plaster,7.15,2.7,0);
 box(14.6,10,.3,plaster,0,5,-11.15);box(14.6,10,.3,plaster,0,5,11.15);
 [[-6.98,0,'x'],[6.98,0,'x']].forEach(([x])=>{box(.06,1.3,22,walnut,x,.65,0);box(.08,.08,22,goldM,x,1.32,0)});
 box(14,1.3,.06,walnut,0,.65,10.98);box(14,.08,.08,goldM,0,1.32,10.97);
 box(.12,.2,22,goldM,-7,5.3,0);box(.12,.2,22,goldM,7,5.3,0);
 /* vaulted ceiling with gold ribs */
 const starTex=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#1c2748';x.fillRect(0,0,w,h);x.fillStyle='#d9b45e';for(let i=0;i<40;i++){const px=rnd()*w,py=rnd()*h,s=1.5+rnd()*2.5;x.beginPath();for(let k=0;k<8;k++){const rr=k%2?s*.4:s;const a=k*Math.PI/4;x.lineTo(px+Math.cos(a)*rr,py+Math.sin(a)*rr)}x.fill()}});
 starTex.wrapS=starTex.wrapT=T.RepeatWrapping;starTex.repeat.set(3,4);
 const vault=new T.Mesh(new T.CylinderGeometry(7,7,22,40,1,true,Math.PI/2,Math.PI),new T.MeshStandardMaterial({color:'#ffffff',map:starTex,side:T.BackSide,roughness:.8}));
 vault.rotation.x=Math.PI/2;vault.scale.set(1,1,.6);vault.position.set(0,5.4,0);S.add(vault);
 for(let z=-10;z<=10;z+=4){const rib=new T.Mesh(new T.TorusGeometry(7,.1,8,40,Math.PI),goldM);rib.scale.set(1,.6,1);rib.position.set(0,5.4,z);S.add(rib)}
 const ridge=box(.18,.18,22,goldM,0,9.6,0);ridge.castShadow=false;
 /* columns + arches */
 const colM=M('#f4efe6',{roughness:.35});
 [-8,-4,0,4,8].forEach(z=>[-1,1].forEach(s=>{const x=s*6.3;cyl(.36,.4,4.8,colM,x,2.6,z,null,null,24);box(.95,.3,.95,goldM,x,.15,z);box(.95,.35,.95,goldM,x,5.1,z);mesh(new T.TorusGeometry(.42,.06,8,24),goldM,x,4.85,z).rotation.x=Math.PI/2}));
 [-6,-2,2,6].forEach(z=>[-1,1].forEach(s=>{const a=new T.Mesh(new T.TorusGeometry(2,.12,8,24,Math.PI),goldM);a.position.set(s*6.3,5.25,z);a.rotation.y=Math.PI/2;a.scale.set(1,.45,1);S.add(a)}));
 /* side stained glass */
 const palA=['#2f6f9e','#e7a93b','#3f8f6a','#b9463f','#5a4f9e','#f0cf6e'],palB=['#7a2b56','#2f6f9e','#e7c35b','#3f8f6a','#c45a3a'];
 [-6,-2,2,6].forEach((z,i)=>[-1,1].forEach(s=>{const g=new T.Mesh(new T.PlaneGeometry(1.3,2.6),new T.MeshBasicMaterial({map:glassTex(i%2?palA:palB,false),transparent:true}));g.position.set(s*6.98,3,z);g.rotation.y=-s*Math.PI/2;S.add(g);glowSprite(i%2?'#ffd59a':'#c8b6ff',3,4,.12,S,s*6.2,2.6,z)}));
 /* altar area */
 const marbleW=M('#f2ece0',{roughness:.3});
 box(14,.6,4,marbleW,0,.3,-9,null,'floor');box(14,.04,.06,goldM,0,.61,-7.02);
 box(6,.4,.5,marbleW,0,.2,-6.75,null,'floor');box(6,.2,.5,marbleW,0,.1,-6.25,null,'floor');
 /* back wall: velvet drape + gold cross + rose window */
 const drape=canvasTex(256,256,(x,w,h)=>{for(let i=0;i<w;i++){const v=Math.sin(i/w*Math.PI*14)*.5+.5;x.fillStyle=`rgb(${90+v*50|0},${14+v*10|0},${22+v*10|0})`;x.fillRect(i,0,1,h)}});
 mesh(new T.PlaneGeometry(4.6,6.2),new T.MeshStandardMaterial({map:drape,roughness:.9}),0,3.7,-10.98);
 box(4.9,.16,.16,goldM,0,6.8,-10.9);
 const crossG=new T.Group();crossG.position.set(0,3.9,-10.8);S.add(crossG);
 box(.32,3.4,.18,goldM,0,0,0,crossG,'verse');box(1.9,.32,.18,goldM,0,.65,0,crossG,'verse');
 glowSprite('#ffd98a',4.5,5.5,.35,crossG,0,.3,.2);
 const rw=new T.Mesh(new T.CircleGeometry(1.25,40),new T.MeshBasicMaterial({map:glassTex(palA,true)}));rw.position.set(0,8,-10.98);S.add(rw);
 glowSprite('#ffe3b0',4.5,4.5,.25,S,0,8,-10.6);
 /* altar table */
 box(2.8,1,1.1,M('#f8f4ea',{roughness:.8}),0,1.1,-9.5,null,'verse');box(2.82,.08,1.12,goldM,0,1.4,-9.5);box(.5,.9,.02,M('#7a1620'),0,1.15,-8.94);box(.06,.5,.025,goldM,0,1.2,-8.92);box(.3,.06,.025,goldM,0,1.32,-8.92);
 const book=box(.6,.08,.45,M('#5a1a1f'),0,1.65,-9.5);book.rotation.y=.1;
 [-1,1].forEach(s=>{cyl(.05,.12,.9,goldM,s*1.1,2.05,-9.6);cyl(.04,.04,.25,M('#f6efe0'),s*1.1,2.62,-9.6);const f=mesh(new T.SphereGeometry(.06,8,6),new T.MeshBasicMaterial({color:'#ffcf5c'}),s*1.1,2.82,-9.6);f.scale.y=1.8;f.castShadow=false;glowSprite('#ffb84d',.9,.9,.6,S,s*1.1,2.85,-9.55)});
 /* lily vases */
 [-2.4,2.4].forEach(x=>{cyl(.25,.18,.7,goldM,x,.95,-9.8);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;mesh(new T.SphereGeometry(.16,10,8),M('#fbf8f0'),x+Math.cos(a)*.28,1.5+(i%3)*.12,-9.8+Math.sin(a)*.28)}mesh(new T.SphereGeometry(.3,10,8),M('#3d6b45'),x,1.4,-9.8)});
 /* pulpit */
 const pul=new T.Group();pul.position.set(-3,.6,-7.9);pul.rotation.y=.35;S.add(pul);
 box(1.1,1.2,.8,walnut,0,.6,0,pul,'verse');box(1.3,.1,1,walnut,0,1.25,-.05,pul,'verse');box(1.12,.06,.82,goldM,0,.05,0,pul);
 box(.06,.5,.02,goldM,0,.7,.41,pul);box(.3,.06,.02,goldM,0,.82,.41,pul);
 /* organ */
 const org=new T.Group();org.position.set(-5.4,.6,-9.8);S.add(org);
 box(2.4,1.4,1.2,walnut,0,.7,.4,org,'organ');box(2.1,.1,.4,M('#f5efe2'),0,1.3,.95,org,'organ');box(2.1,.1,.4,M('#f5efe2'),0,1.5,.8,org,'organ');
 for(let k=0;k<9;k++){const h=2.2+Math.sin(k/8*Math.PI)*2.4;cyl(.11,.11,h,goldM,-1+k*.25,1.4+h/2,-.3,org,'organ',14)}
 box(2.6,.3,.5,walnut,0,1.45,-.3,org);
 /* candle stand */
 const cs=new T.Group();cs.position.set(5.4,.6,-9);cs.scale.setScalar(1.25);S.add(cs);
 box(1.9,.35,1.1,brassM,0,.175,0,cs,'candle');box(1.6,.35,.8,brassM,0,.525,-.05,cs,'candle');box(1.3,.35,.5,brassM,0,.875,-.1,cs,'candle');
 const candleG=new T.CylinderGeometry(.045,.045,.26,8),waxM=M('#f6efe0'),flameG=new T.SphereGeometry(.07,8,6),flameM=new T.MeshBasicMaterial({color:'#ffcf5c'});
 [[.35,.45,6,1.6],[.7,.25,5,1.3],[1.05,-.1,4,1]].forEach(([y,z,n,span])=>{for(let i=0;i<n;i++){const x=-span/2+span*(i+.5)/n;mesh(candleG,waxM,x,y+.13,z,cs,'candle');const f=new T.Mesh(flameG,flameM);f.position.set(x,y+.34,z);f.visible=false;cs.add(f);flames.push(f)}});
 candleLight=new T.PointLight('#ffb84d',0,7,1.8);candleLight.position.set(0,1.6,.3);cs.add(candleLight);
 flameGlow=glowSprite('#ffb84d',3.2,2.6,0,cs,0,1,-.2);
 /* bell in gold frame */
 const bf=new T.Group();bf.position.set(3.4,.6,-8.3);S.add(bf);
 [-.7,.7].forEach(x=>cyl(.06,.08,2.4,walnut,x,1.2,0,bf,'bell',10));box(1.7,.14,.14,goldM,0,2.4,0,bf,'bell');
 bellPivot=new T.Group();bellPivot.position.set(0,2.33,0);bf.add(bellPivot);
 const lat=new T.LatheGeometry([[0,0],[.34,0],[.3,.08],[.22,.3],[.17,.55],[.12,.62],[0,.64]].map(p=>new T.Vector2(p[0],p[1])),24);
 mesh(lat,goldM,0,-.72,0,bellPivot,'bell');mesh(new T.SphereGeometry(.07,10,8),brassM,0,-.75,0,bellPivot);
 /* chandeliers */
 [-6,-.5,5].forEach(z=>{const l=new T.PointLight('#ffd6a0',.7,13,1.5);l.position.set(0,6.3,z);S.add(l)});
 [-6,-.5,5].forEach(z=>[-3.6,3.6].forEach(cx=>{const g=new T.Group();g.position.set(cx,6.9,z);S.add(g);
  cyl(.02,.02,2.4,goldM,0,1.2,0,g,null,6);const rg=new T.Mesh(new T.TorusGeometry(.9,.05,8,32),goldM);rg.rotation.x=Math.PI/2;g.add(rg);
  const rg2=new T.Mesh(new T.TorusGeometry(.5,.04,8,24),goldM);rg2.rotation.x=Math.PI/2;rg2.position.y=.35;g.add(rg2);
  mesh(new T.SphereGeometry(.14,12,10),goldM,0,.1,0,g);
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2;const x=Math.cos(a)*.9,zz=Math.sin(a)*.9;cyl(.03,.03,.18,M('#f6efe0'),x,.1,zz,g,null,6);const b=mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:'#ffe2a0'}),x,.24,zz,g);b.castShadow=false}
  glowSprite('#ffd08a',3.2,3.2,.5,g,0,.2,0)}));
 /* carpet */
 box(2.2,.02,16.5,velvet,0,.012,2.6,null,'floor');box(.1,.025,16.5,goldM,-1.05,.014,2.6);box(.1,.025,16.5,goldM,1.05,.014,2.6);
 /* pews */
 const pewM=M('#3e2416',{roughness:.5}),cushM=M('#8a1c26',{roughness:.95});
 ROWS.forEach((z,ri)=>[-1,1].forEach(side=>{
  const g=new T.Group();g.position.set(side*3.0,0,z);S.add(g);const hit={k:'pew',row:ri,side};
  box(3.8,.1,.7,pewM,0,.42,-.02,g,hit);box(3.7,.08,.62,cushM,0,.5,-.04,g,hit);
  box(3.8,.66,.09,pewM,0,.8,.36,g,hit);box(3.9,.07,.15,pewM,0,1.15,.36,g,hit);box(3.9,.025,.16,goldM,0,1.195,.36,g);
  [-1.92,1.92].forEach(x=>{box(.12,1.05,.86,pewM,x,.52,0,g,hit);mesh(new T.SphereGeometry(.08,10,8),goldM,x,1.1,.36,g)});
  [-1.25,0,1.25].forEach(o=>C.seats.push({x:side*3+o,z:z-.22,y:.46,r:Math.PI,ax:side*3+o,az:z-.8,row:ri}));
 }));
 const pinTex=canvasTex(64,96,(x)=>{const g=x.createRadialGradient(32,30,2,32,30,30);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.5,'rgba(255,214,130,.9)');g.addColorStop(1,'rgba(255,214,130,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#ffd98a';x.beginPath();x.moveTo(20,62);x.lineTo(44,62);x.lineTo(32,90);x.fill()});
 C.marks=C.seats.map(st=>{const m=new T.Sprite(new T.SpriteMaterial({map:pinTex,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=9;m.scale.set(.5,.75,1);m.position.set(st.x,1.55,st.z);m.visible=false;S.add(m);return m});
 /* entrance doors (exit) */
 const doorM=M('#4a2814',{roughness:.5});
 box(3,4,.2,doorM,0,2,10.95,null,'door');mesh(new T.CylinderGeometry(1.5,1.5,.2,24,1,false,0,Math.PI),doorM,0,4,10.95,null,'door').rotation.set(Math.PI/2,0,Math.PI/2);
 box(.05,4,.22,goldM,0,2,10.9);[-.3,.3].forEach(x=>mesh(new T.SphereGeometry(.08,10,8),goldM,x,1.9,10.8));
 const exitSign=new T.Mesh(new T.PlaneGeometry(1.6,.4),new T.MeshBasicMaterial({map:textTex('광장으로',256,64,'700 34px "Gowun Dodum",sans-serif','#f2d28a','#2a1a10')}));exitSign.position.set(0,5.9,10.95);exitSign.rotation.y=Math.PI;S.add(exitSign);
 /* dust in the light */
 const moteN=60,moteP=new Float32Array(moteN*3),moteS=[];for(let i=0;i<moteN;i++)moteS.push({x:(rnd()-.5)*6,y:rnd()*6,z:-9+rnd()*12,s:.2+rnd()*.4,ph:rnd()*6});
 const moteG=new T.BufferGeometry();moteG.setAttribute('position',new T.BufferAttribute(moteP,3));
 S.add(new T.Points(moteG,new T.PointsMaterial({color:'#fff0c4',size:.05,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false})));
 C.anim=(t)=>{moteS.forEach((m,i)=>{moteP[i*3]=m.x+Math.sin(t*.4+m.ph)*.3;moteP[i*3+1]=(m.y+t*m.s*.25)%6.5;moteP[i*3+2]=m.z});moteG.attributes.position.needsUpdate=true};
 C.cam={target:new T.Vector3(0,1.4,2),az:0,el:.48,rad:11,radBase:11,follow:true,box:{x:6.4,y:8.8,zmin:-10.4,zmax:10.5}};
 C.walk=(x,z)=>{x=clamp(x,-5.6,5.6);z=clamp(z,-8.6,10.2);if(Math.abs(x)>4.1&&z<-7.6)z=-7.6;if(Math.abs(x+3)<.8&&Math.abs(z+7.9)<.7)z=-7.1;if(Math.abs(x-3.4)<1&&Math.abs(z+8.3)<.5)z=-7.6;return[x,z]};
 C.spawn={x:0,z:8.6,r:Math.PI};
}

/* ================================================================
   SCENE C/D — 식당 & 공부방 (사진 전시 공간)
   ================================================================ */
const R_={scene:new T.Scene(),hits:[],seats:[]},S_={scene:new T.Scene(),hits:[],seats:[]};
const photoPH=canvasTex(64,48,(x,w,h)=>{x.fillStyle='#f3ece0';x.fillRect(0,0,w,h)});
const texLoader=new T.TextureLoader();
function loadPhoto(mat,src){const u=safeSrc(src);if(!u)return;texLoader.load(u,t=>{const ia=t.image.width/t.image.height,fa=1.6/1.2;if(ia>fa){t.repeat.set(fa/ia,1);t.offset.set((1-fa/ia)/2,0)}else{t.repeat.set(1,ia/fa);t.offset.set(0,(1-ia/fa)/2)}t.anisotropy=4;mat.map=t;mat.needsUpdate=true},undefined,()=>{})}
function makeRoom(R,kind){
 B=R;const S=R.scene,isR=kind==='r',W=9,D=8,H=5.6;
 S.background=new T.Color('#1a140f');
 S.add(new T.HemisphereLight('#fff4e0','#5a4632',.85));S.add(new T.AmbientLight('#fff0dc',.2));
 const sun=new T.DirectionalLight('#fff1d8',.35);sun.position.set(3,H-.3,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:20});S.add(sun);
 const pl=canvasTex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(${isR?24+rnd()*6:34+rnd()*6},${isR?42+rnd()*8:32+rnd()*8}%,${isR?36+rnd()*7:62+rnd()*7}%)`;x.fillRect(0,i*32,w,32);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,i*32,w,2);const o=(i%2)*96+30;x.fillRect(o,i*32,2,32);x.fillRect(o+128,i*32,2,32)}});
 pl.wrapS=pl.wrapT=T.RepeatWrapping;pl.repeat.set(4.5,4);
 mesh(new T.PlaneGeometry(W*2,D*2).rotateX(-Math.PI/2),M('#ffffff',{map:pl,roughness:.7}),0,0,0,null,'floor');
 const wpT=isR?null:canvasTex(512,256,(x,w,h)=>{x.fillStyle='#f8f3e7';x.fillRect(0,0,w,h);for(let i=0;i<46;i++){const px=rnd()*w,py=rnd()*h,sc=.6+rnd()*.7;if(rnd()<.72){x.fillStyle=['#8fae94','#6f9a7a','#b8c9b0','#a3b8a6'][Math.floor(rnd()*4)];for(let k=0;k<3;k++){x.beginPath();x.moveTo(px,py-14*sc+k*6*sc);x.lineTo(px-6*sc-k*2*sc,py-4*sc+k*6*sc);x.lineTo(px+6*sc+k*2*sc,py-4*sc+k*6*sc);x.fill()}x.fillStyle='#9a8a74';x.fillRect(px-1,py+10*sc,2,4*sc)}else{x.fillStyle='#e0874a';x.beginPath();x.moveTo(px-8*sc,py);x.lineTo(px+4*sc,py-3*sc);x.lineTo(px+9*sc,py-9*sc);x.lineTo(px+8*sc,py+1*sc);x.lineTo(px-2*sc,py+5*sc);x.fill()}}});if(wpT){wpT.wrapS=wpT.wrapT=T.RepeatWrapping;wpT.repeat.set(4,1.4)}
 const wallM=isR?M('#f1e2c8',{roughness:.9}):M('#ffffff',{map:wpT,roughness:.9}),wainM=M(isR?'#7a4b2c':'#c9a77c',{roughness:.6}),trim=M(isR?'#b98a4f':'#8fb39a');
 box(W*2+.4,H,.3,wallM,0,H/2,-D-.15);box(W*2+.4,H,.3,wallM,0,H/2,D+.15);box(.3,H,D*2,wallM,-W-.15,H/2,0);box(.3,H,D*2,wallM,W+.15,H/2,0);
 {const wh=isR?1.1:.16;box(W*2,wh,.06,wainM,0,wh/2,-D+.02);box(.06,wh,D*2,wainM,-W+.02,wh/2,0);box(.06,wh,D*2,wainM,W-.02,wh/2,0)}
 box(W*2,.08,.08,trim,0,1.12,-D+.04);box(.08,.08,D*2,trim,-W+.04,1.12,0);box(.08,.08,D*2,trim,W-.04,1.12,0);
 const ceil=new T.Mesh(new T.PlaneGeometry(W*2,D*2),M('#f8f1e6'));ceil.rotation.x=Math.PI/2;ceil.position.y=H;S.add(ceil);
 [-4.5,0,4.5].forEach(z=>[-4,4].forEach(x=>{cyl(.015,.015,.5,M('#333'),x,H-.25,z,null,null,6);const sh=mesh(new T.ConeGeometry(.34,.28,20,1,true),M(isR?'#2f5a46':'#dfe9e3',{side:T.DoubleSide}),x,H-.62,z);sh.castShadow=false;mesh(new T.SphereGeometry(.1,10,8),new T.MeshBasicMaterial({color:'#fff1cf'}),x,H-.72,z).castShadow=false;glowSprite('#ffd9a0',2.2,2.2,.35,S,x,H-.8,z)}));
 [-3,3].forEach(z=>{const l=new T.PointLight('#ffe2b8',.55,14,1.5);l.position.set(0,H-1.2,z);S.add(l)});
 /* door back to the plaza */
 const doorM=M('#5a3a22',{roughness:.5});
 box(2.4,3.2,.15,doorM,0,1.6,D-.05,null,'door');box(.05,3.2,.17,goldM,0,1.6,D-.1);[-.25,.25].forEach(x=>mesh(new T.SphereGeometry(.07,10,8),goldM,x,1.5,D-.2));
 const es=new T.Mesh(new T.PlaneGeometry(1.6,.4),new T.MeshBasicMaterial({map:textTex('광장으로',256,64,'700 34px "Gowun Dodum",sans-serif','#f2d28a','#2a1a10')}));es.position.set(0,3.6,D-.06);es.rotation.y=Math.PI;S.add(es);
 /* photo frames — walls filled like a gallery */
 const frameMs=(isR?['#6b4226','#8a5a36','#4e2f1b']:['#b08a5a','#8fb39a','#c9a77c']).map(c=>M(c,{roughness:.5})),matM=M('#fbf6ec');
 const cnt={meal:0,study:0,trip:0},seen=new Set();
 const okList=g=>photoList(g).filter(p=>p&&safeSrc(p.src)),tripEmpty=!isR&&!okList('trip').length;
 const addFrame=(g0,px,py,pz,ry,fw,fh)=>{const fg=new T.Group();fg.position.set(px,py,pz);fg.rotation.y=ry;S.add(fg);
  const g=(g0==='trip'&&tripEmpty)?'study':g0,list=okList(g),c=cnt[g0]++,i=list.length?(c+(g0!==g?3:0))%list.length:c,hit={k:'photo',g,i};
  box(fw,fh,.07,frameMs[c%3],0,0,0,fg,hit);box(fw-.12,fh-.12,.02,matM,0,0,.04,fg);
  const pm=new T.MeshBasicMaterial({map:photoPH});const pic=new T.Mesh(new T.PlaneGeometry(fw-.3,fh-.3),pm);pic.position.z=.06;pic.userData.hit=hit;R.hits.push(pic);fg.add(pic);
  if(list.length)loadPhoto(pm,list[i].src)};
 const rows=[2.05,3.72],sideZ=[-6.8,-5.1,-3.4,-1.7,0,1.7,3.4,5.1,6.8];
 [-1,1].forEach(side=>{const g=isR?'meal':side<0?'study':'trip';
  rows.forEach(y=>sideZ.forEach(z=>addFrame(g,side*(W-.06),y,z,-side*Math.PI/2,1.5,1.15)));
  /* back wall, beside the board */
  [3.9,5.45,7.0].forEach((ax,k)=>{const x=side*ax;if(!isR&&k===2){addFrame(g,x,4.1,-D+.06,0,1.3,1);return}rows.forEach(y=>addFrame(g,x,y,-D+.06,0,1.4,1.1))});
  /* front wall, beside the door */
  [2.35,3.9,5.45,7.0].forEach(ax=>rows.forEach(y=>addFrame(g,side*ax,y,D-.06,Math.PI,1.4,1.1)));
  /* small row above the board */
  [.65,1.95].forEach(ax=>addFrame(isR?'meal':side<0?'study':'trip',side*ax,4.85,-D+.06,0,1.1,.85));
  const label=isR?'아이들 식사 시간':side<0?'공부하는 모습':tripEmpty?'우리 공부방 이야기':'체험 활동';
  const lb=new T.Mesh(new T.PlaneGeometry(3.4,.5),new T.MeshBasicMaterial({map:textTex(label,384,56,'700 34px "Gowun Dodum",sans-serif',isR?'#4a2c18':'#2f4a3c',isR?'#f6e7cc':'#e3efe6')}));
  lb.position.set(side*(W-.05),4.95,0);lb.rotation.y=-side*Math.PI/2;S.add(lb);
 });
 /* back wall board */
 if(isR){
  const mb=canvasTex(640,360,(x,w,h)=>{x.fillStyle='#2f4a3a';x.fillRect(0,0,w,h);x.strokeStyle='#a5794a';x.lineWidth=18;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#f6f1e2';x.textAlign='center';x.font='700 54px "Gowun Batang",serif';x.fillText('이달의 식단표',w/2,110);x.font='400 34px "Gowun Dodum",sans-serif';x.fillText(String(CONTENT.restaurant.month||'').slice(0,20)||'매일 따뜻한 한 끼',w/2,180);x.fillStyle='#f2d28a';x.font='400 28px "Gowun Dodum",sans-serif';x.fillText('눌러서 자세히 보기',w/2,280)});
  box(5.4,3.1,.12,M('#a5794a'),0,2.6,-D+.1,null,'menu');const mm=new T.Mesh(new T.PlaneGeometry(5.1,2.85),new T.MeshBasicMaterial({map:mb}));mm.position.set(0,2.6,-D+.17);mm.userData.hit='menu';R.hits.push(mm);S.add(mm);
  const tabM=M('#8a5a36',{roughness:.5}),benchM=M('#6b4226');
  [-3.4,3.4].forEach(x=>{box(1.4,.08,5,tabM,x,.78,-1,null,{k:'bench'});[[-.6,-3.3],[.6,-3.3],[-.6,1.3],[.6,1.3]].forEach(([dx,dz])=>box(.08,.74,.08,tabM,x+dx,.37,dz));
   [-1,1].forEach(s=>{const bi=R.seats.length?R.seats[R.seats.length-1].b+1:0,bx=x+s*1.05;box(.4,.06,5,benchM,bx,.46,-1,null,{k:'bench',b:bi});[-3.2,1.2].forEach(dz=>box(.36,.44,.08,benchM,bx,.22,dz,null,{k:'bench',b:bi}));
    [-3,-1.7,-.4,.9].forEach(z=>R.seats.push({x:bx,z,y:.46,r:-s*Math.PI/2,ax:bx+s*.75,az:z,b:bi}))});
   for(let k=0;k<4;k++){const z=-3+k*1.3;[-1,1].forEach(s=>{cyl(.2,.2,.04,M('#f6f1e6'),x+s*.38,.83,z);cyl(.12,.1,.05,M(s>0?'#d9a441':'#6f9a5a'),x+s*.38,.86,z)})}});
  R.obst=[[-4.7,-2.1,-3.8,1.8],[2.1,4.7,-3.8,1.8]];
 }else{
  const wb=canvasTex(640,320,(x,w,h)=>{x.fillStyle='#fbfbf8';x.fillRect(0,0,w,h);x.strokeStyle='#9aa6ad';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);x.fillStyle='#2f6f9e';x.textAlign='center';x.font='700 56px "Gowun Batang",serif';x.fillText('우리 공부방',w/2,120);x.fillStyle='#c0453b';x.font='400 34px "Gowun Dodum",sans-serif';x.fillText('오늘도 한 걸음씩 자라요',w/2,190);x.fillStyle='#3f8f6a';x.font='400 28px "Gowun Dodum",sans-serif';x.fillText('눌러서 사진 보기',w/2,262)});
  /* 앞쪽: 나무 수납장 위 TV, 이동식 화이트보드 (실제 공부방 배치) */
  const cabM=M('#c99a63',{roughness:.6}),dkM=M('#1c1e22',{roughness:.4}),mtM=M('#9aa0a6',{metalness:.5,roughness:.4});
  box(3.4,1,.7,cabM,-2,.5,-D+.5);box(.02,.9,.02,M('#8a6a44'),-2,.5,-D+.86);[-.12,.12].forEach(o=>box(.04,.3,.03,mtM,-2+o,.62,-D+.87));box(3.4,.03,.04,M('#a37a4a'),-2,.33,-D+.86);
  box(2.5,1.5,.1,dkM,-2,1.95,-D+.45);box(.5,.12,.3,dkM,-2,1.06,-D+.45);
  const tvT=canvasTex(512,300,(x,w,h)=>{x.fillStyle='#f2f4f7';x.fillRect(0,0,w,h);x.fillStyle='#14234a';x.fillRect(40,50,w-80,h-100);x.fillStyle='#fff';x.font='700 30px "Gowun Dodum",sans-serif';x.fillText('하얀 겨울에도 안전하게!',70,120);x.fillText('빙판길 · 통학차량 안전수칙',70,165);x.fillStyle='#f2a33a';x.fillRect(70,190,60,5)});
  const tv=new T.Mesh(new T.PlaneGeometry(2.3,1.3),new T.MeshBasicMaterial({map:tvT}));tv.position.set(-2,1.95,-D+.51);S.add(tv);
  box(.5,.06,.35,dkM,-3.2,1.03,-D+.5);box(.48,.02,.32,M('#3a6ea5'),-3.2,1.06,-D+.5);
  [1.0,3.6].forEach(x=>{box(.07,3.2,.07,mtM,x,1.6,-D+1.3);box(.07,.06,.9,mtM,x,.05,-D+1.3)});
  box(2.8,2,.08,M('#d9dde0'),2.3,2.3,-D+1.3,null,{k:'gallery'});const wm=new T.Mesh(new T.PlaneGeometry(2.66,1.86),new T.MeshBasicMaterial({map:wb}));wm.position.set(2.3,2.3,-D+1.35);wm.userData.hit={k:'gallery'};R.hits.push(wm);S.add(wm);
  /* 초록 책상을 붙인 긴 테이블 2줄 + 검은 의자(초록 방석) */
  const topM=M('#a3d64a',{roughness:.22,metalness:.05}),edgeM=M('#cfd3d6'),legM=M('#b9bec3',{metalness:.5,roughness:.4}),backM=M('#232528',{roughness:.5}),seatM=M('#b4d84e',{roughness:.6}),paperM=M('#fbfbf8');
  [-3.2,3.2].forEach(tx=>{for(let k=0;k<4;k++){const z=-3.5+k;
   [-1,1].forEach(s=>{box(1.17,.05,.96,topM,tx+s*.6,.77,z,null,{k:'bench'});box(1.17,.03,.96,edgeM,tx+s*.6,.735,z);[[s*1.1,-.42],[s*1.1,.42]].forEach(([dx,dz])=>box(.05,.72,.05,legM,tx+dx,.36,z+dz));
    const cx=tx+s*1.65,bi=R.seats.length;box(.48,.08,.48,seatM,cx,.46,z,null,{k:'bench',b:bi});box(.06,.52,.46,backM,cx+s*.25,.8,z,null,{k:'bench',b:bi});box(.03,.06,.4,backM,cx+s*.25,1.0,z);
    cyl(.03,.03,.42,legM,cx,.22,z,null,null,8);box(.42,.03,.42,legM,cx,.03,z);
    R.seats.push({x:cx,z,y:.48,r:-s*Math.PI/2,ax:cx+s*.8,az:z,b:bi});
    if(rnd()<.6)box(.3,.006,.42,paperM,tx+s*(.3+rnd()*.4),.8,z+(rnd()-.5)*.3)})}});
  const shelfM=M('#4a3426');[-7.2,7.2].forEach(x=>{box(2.2,3,.5,shelfM,x,1.5,-D+.35);for(let r=0;r<4;r++)for(let b=0;b<7;b++)box(.2,.5+rnd()*.15,.32,M(['#c0453b','#2f6f9e','#e8c547','#3f8f6a','#8a5aa0','#f2f2f2'][Math.floor(rnd()*6)]),x-.8+b*.26,.35+r*.72,-D+.45)});
  R.obst=[[-5.2,-1.2,-4.1,.1],[1.2,5.2,-4.1,.1]];
 }
 /* donation stand */
 {const ds=new T.Group();ds.position.set(5.4,0,-5);S.add(ds);R.obst=(R.obst||[]).concat([[4.8,6,-5.4,-4.6]]);
 const dtx=canvasTex(320,400,(x,w,h)=>{x.fillStyle='#fff8ec';x.fillRect(0,0,w,h);x.strokeStyle='#d9ad55';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#e2725b';x.beginPath();x.moveTo(160,190);x.bezierCurveTo(90,140,100,80,140,80);x.bezierCurveTo(152,80,160,92,160,100);x.bezierCurveTo(160,92,168,80,180,80);x.bezierCurveTo(220,80,230,140,160,190);x.fill();x.fillStyle='#4a2c18';x.textAlign='center';x.font='700 46px "Gowun Batang",serif';x.fillText('후원 안내',160,260);x.font='400 24px "Gowun Dodum",sans-serif';x.fillStyle='#8a6a40';const dk=isR?'restaurant':'study';if(CONTENT.donate.account&&CONTENT.donate[dk]){x.fillText(isR?'아이들의 맛있는 한 끼':'아이들의 배움과 체험',160,310);x.fillText('눌러서 보기',160,350)}else x.fillText('준비 중이에요',160,320)});
 cyl(.06,.08,1.3,goldM,0,.65,0,ds,'donate',10);cyl(.4,.45,.06,goldM,0,.03,0,ds,'donate');
 const bd=box(1.4,1.75,.06,M('#d9ad55'),0,2.05,0,ds,'donate');bd.rotation.x=-.12;
 const bp=new T.Mesh(new T.PlaneGeometry(1.3,1.62),new T.MeshBasicMaterial({map:dtx}));bp.position.set(0,2.05,.05);bp.rotation.x=-.12;bp.userData.hit='donate';R.hits.push(bp);ds.add(bp);
 glowSprite('#ffd27a',2.8,2.8,.3,ds,0,1.9,.3);}
 R.cam={target:new T.Vector3(0,1.2,2),az:0,el:.5,rad:9,radBase:9,follow:true,box:{x:W-.6,y:H-1.1,zmin:-D+.4,zmax:D-.4}};
 R.walk=(x,z)=>[clamp(x,-W+1,W-1),clamp(z,-D+1.3,D-.8)];
 R.spawn={x:0,z:D-.8,r:Math.PI};
}
makeRoom(R_,'r');makeRoom(S_,'s');if(P.adInit)P.adInit();

const G_={scene:new T.Scene(),hits:[],seats:[]},F_={scene:new T.Scene(),hits:[],seats:[]};
const Y_=DSD_GARDEN.build({T,canvasTex,textTex});B=P;
/* 광장 왼쪽: 내 텃밭 입구 */
{const hit='garden',wd=M('#8f5a38'),lf=M('#4f8f3f',{roughness:1}),gw=[6.75,9.65];gw.forEach(z=>cyl(.13,.15,3.4,wd,-15,1.7,z,null,hit,10));
 for(let i=0;i<=12;i++){const a=i/12*Math.PI,b=mesh(new T.SphereGeometry(.36,8,6),i%3===1?M('#ff9fc0'):lf,-15,3.2+Math.sin(a)*.8,8.2+Math.cos(a)*1.45,null,hit);b.scale.setScalar(i%3===1?.6:1)}
 const sg=mesh(new T.PlaneGeometry(2.5,.82),new T.MeshBasicMaterial({map:canvasTex(512,168,(x,w,h)=>{x.fillStyle='#fff3d6';x.fillRect(0,0,w,h);x.strokeStyle='#8f5a38';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#3f6f2f';x.font='700 84px "Gowun Batang",serif';x.textAlign='center';x.textBaseline='middle';x.fillText('내 텃밭',w/2,h/2+4)})}),-14.78,3.15,8.2,null,hit);sg.rotation.y=Math.PI/2;sg.castShadow=false;
 const ln=mesh(new T.PlaneGeometry(17.4,2.7).rotateX(-Math.PI/2),M('#86b75a',{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),-23.3,.035,8.2,null,hit);ln.castShadow=false;
 const dr=mesh(new T.PlaneGeometry(17.4,1.2).rotateX(-Math.PI/2),M('#d0b083',{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),-23.3,.045,8.2,null,hit);dr.castShadow=false;
 [[-17,7.2],[-18.6,9.2],[-20.4,7.2],[-22,9.2],[-24,7.2]].forEach(([x,z],i)=>{const s=mesh(new T.SphereGeometry(.2,8,6),M(['#ffd84f','#ff7fae','#ffffff'][i%3]),x,.35,z,null,hit);cyl(.025,.025,.35,lf,x,.17,z,null,null,6)});
 {const g=new T.Group();g.position.set(-13.4,0,6.1);g.rotation.y=.35;P.scene.add(g);cyl(.09,.1,2.5,wd,0,1.25,0,g,hit,8);const b=mesh(new T.PlaneGeometry(2.3,.78),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,map:canvasTex(512,174,(x,w,h)=>{x.beginPath();x.moveTo(8,h/2);x.lineTo(92,8);x.lineTo(w-8,8);x.lineTo(w-8,h-8);x.lineTo(92,h-8);x.closePath();x.fillStyle='#fff3d6';x.fill();x.lineWidth=12;x.strokeStyle='#8f5a38';x.stroke();x.fillStyle='#3f6f2f';x.font='700 78px "Gowun Batang",serif';x.textAlign='center';x.textBaseline='middle';x.fillText('내 텃밭',w/2+34,h/2+4)})}),0,2.25,.12,g,hit);b.castShadow=false}
 const hb=mesh(new T.BoxGeometry(1.4,4.6,3.6),new T.MeshBasicMaterial({visible:false}),-15,2.3,8.2,null,hit);hb.castShadow=false}
const SC={p:P,c:C,r:R_,s:S_,g:G_,f:F_,y:Y_},isRoom=sc=>sc!=='p'&&sc!=='c'&&sc!=='y';

/* ---------- lambs ---------- */
const sphereG=new T.SphereGeometry(1,16,12),legG=new T.CylinderGeometry(.06,.05,.42,8);
const matCache={};const mc=c=>matCache[c]||(matCache[c]=M(c,{roughness:1}));
function rrect(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
function labelTex(text,isMe){return canvasTex(512,128,(x,w)=>{x.font='600 50px "Gowun Dodum",sans-serif';const tw=Math.min(w-20,x.measureText(text).width+56);rrect(x,(w-tw)/2,22,tw,84,42);x.fillStyle='rgba(16,20,34,.8)';x.fill();if(isMe){x.strokeStyle='#e3bd6a';x.lineWidth=5;x.stroke()}x.fillStyle=isMe?'#f6d68f':'#f7f2e7';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,66,w-60)})}
function bubbleTex(text){return canvasTex(512,160,(x,w)=>{x.font='600 54px "Gowun Dodum",sans-serif';const tw=Math.min(w-20,x.measureText(text).width+70);rrect(x,(w-tw)/2,10,tw,104,30);x.fillStyle='#fffaf0';x.fill();x.beginPath();x.moveTo(w/2-16,112);x.lineTo(w/2,146);x.lineTo(w/2+16,112);x.fill();x.fillStyle='#2a2120';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,64,w-70)})}
/* ---------- 양 소품 ---------- */
const ACC={hat:{slot:'head',n:'털모자'},beret:{slot:'head',n:'베레모'},wreath:{slot:'head',n:'꽃 화관'},earmuff:{slot:'head',n:'귀마개'},
 scarf:{slot:'neck',n:'빨간 목도리'},bell:{slot:'neck',n:'금색 방울'},bowtie:{slot:'neck',n:'나비넥타이'},muffler:{slot:'neck',n:'체크 머플러'},
 santa:{slot:'head',n:'산타 모자'},crown:{slot:'head',n:'금색 왕관'},antler:{slot:'head',n:'루돌프 뿔'},headband:{slot:'head',n:'리본 머리띠'},
 glasses:{slot:'face',n:'동그란 안경'},sunglass:{slot:'face',n:'선글라스'},heartglass:{slot:'face',n:'하트 안경'},
 pearl:{slot:'neck',n:'진주 목걸이'},heartneck:{slot:'neck',n:'하트 목걸이'},
 gift:{slot:'body',n:'선물 꾸러미'},cocoa:{slot:'body',n:'코코아'},umbrella:{slot:'body',n:'우산'},lantern:{slot:'body',n:'작은 등불'},
 fstar:{slot:'fur',n:'별 핀'},fheart:{slot:'fur',n:'하트 핀'},fflower:{slot:'fur',n:'꽃 핀'},fribbon:{slot:'fur',n:'리본 핀'},fsnow:{slot:'fur',n:'눈꽃 핀'},fbutter:{slot:'fur',n:'나비 핀'},fberry:{slot:'fur',n:'딸기 핀'},fbutton:{slot:'fur',n:'단추'},fcross:{slot:'fur',n:'십자가 핀'},frainbow:{slot:'fur',n:'무지개 핀'},fclover:{slot:'fur',n:'네잎클로버'},fnote:{slot:'fur',n:'음표 핀'},
 backpack:{slot:'body',n:'작은 배낭'},bungeo:{slot:'body',n:'붕어빵'},flashlight:{slot:'body',n:'손전등'},balloon:{slot:'body',n:'풍선'},
 strawhat:{slot:'head',n:'밀짚모자'},party:{slot:'head',n:'고깔모자'},bunny:{slot:'head',n:'토끼 귀'},chick:{slot:'head',n:'병아리 모자'},
 starglass:{slot:'face',n:'별 안경'},goldglass:{slot:'face',n:'금테 안경'},squareglass:{slot:'face',n:'뿔테 안경'},blush:{slot:'face',n:'발그레 볼'},rednose:{slot:'face',n:'루돌프 코'},mustache:{slot:'face',n:'콧수염'},whisker:{slot:'face',n:'고양이 수염'},
 lei:{slot:'neck',n:'꽃 목걸이'},starneck:{slot:'neck',n:'별 목걸이'},crossneck:{slot:'neck',n:'십자가 목걸이'},pomscarf:{slot:'neck',n:'방울 목도리'},lace:{slot:'neck',n:'하얀 레이스 깃'},
 minibible:{slot:'body',n:'작은 성경책'},wings:{slot:'body',n:'천사 날개'},lollipop:{slot:'body',n:'막대사탕'},bouquet:{slot:'body',n:'꽃다발'},
 fmoon:{slot:'fur',n:'달 핀'},fcandy:{slot:'fur',n:'사탕 핀'},fcherry:{slot:'fur',n:'체리 핀'},fcloud:{slot:'fur',n:'구름 핀'},
 /* y: 텃밭에서만 얻는 소품 (뽑기에는 나오지 않아요) */
 sproutpin:{slot:'head',n:'새싹 머리핀',y:'새싹채소'},lettucehat:{slot:'head',n:'상추 모자',y:'상추'},tulipband:{slot:'head',n:'튤립 머리띠',y:'튤립'},pumpkinhat:{slot:'head',n:'호박 모자',y:'호박'},
 tomatoneck:{slot:'neck',n:'방울토마토 목걸이',y:'방울토마토'},sunneck:{slot:'neck',n:'해바라기 목도리',y:'해바라기'},carrotbag:{slot:'body',n:'당근 배낭',y:'당근'},berrybag:{slot:'body',n:'딸기 가방',y:'딸기'},
 rosecrown:{slot:'head',n:'장미 화관',y:'장미'},melonhat:{slot:'head',n:'수박 모자',y:'수박'},applehat:{slot:'head',n:'사과 모자',y:'사과'},citrushat:{slot:'head',n:'감귤 모자',y:'감귤'},peachpin:{slot:'head',n:'복숭아 머리핀',y:'복숭아'},clovercrown:{slot:'head',n:'클로버 화관',y:'네잎클로버'},
 cowbell:{slot:'neck',n:'젖소 방울',y:'우유'},cornbag:{slot:'body',n:'옥수수 가방',y:'옥수수'},chickpal:{slot:'body',n:'병아리 친구',y:'달걀'},ducktube:{slot:'body',n:'오리 튜브',y:'오리알'}};
const ACC_SLOTS=['head','neck','body','face'],FUR_IDS=Object.keys(ACC).filter(id=>ACC[id].slot==='fur');
const furNum=(v,m)=>Math.round(Math.max(-m,Math.min(m,Number(v)||0))*100)/100;
function normFur(a){const seen=new Set(),o=[];(Array.isArray(a)?a:[]).forEach(f=>{if(!f||!FUR_IDS.includes(f.id)||seen.has(f.id)||o.length>=8)return;seen.add(f.id);o.push({id:f.id,p:f.p==='h'?'h':'b',x:furNum(f.x,.8),y:furNum(f.y,.8),z:furNum(f.z,.8),s:Math.max(.6,Math.min(1.8,Number(f.s)||1))})});return o}
function normWear(w){const o={};ACC_SLOTS.forEach(sl=>{const id=w&&w[sl];o[sl]=ACC[id]&&ACC[id].slot===sl?id:''});o.fur=normFur(w&&w.fur);return o}
function accSig(w){w=normWear(w);return w.head+','+w.neck+','+w.body+','+w.face+(w.fur.length?'|'+w.fur.map(f=>[FUR_IDS.indexOf(f.id),f.p,Math.round(f.x*100),Math.round(f.y*100),Math.round(f.z*100),Math.round(f.s*10)].join(':')).join(';'):'')}
function parseAcc(k){const q=String(k||'').split('|'),a=q[0].split(',');return normWear({head:a[0],neck:a[1],body:a[2],face:a[3],fur:(q[1]||'').split(';').filter(Boolean).slice(0,8).map(t=>{const f=t.split(':');return{id:FUR_IDS[+f[0]],p:f[1],x:f[2]/100,y:f[3]/100,z:f[4]/100,s:f[5]/10}})})}
function accOwn(){const st=LS.get('acc',{own:[],wear:{}});return Array.isArray(st.own)?st.own.filter(id=>ACC[id]):[]}
/* DSD_ALL: 관리자로 로그인한 기기 — 소품을 모두 쓸 수 있어요 (뽑아서 모은 목록은 그대로 둬요) */
function accState(){const st=LS.get('acc',{own:[],wear:{}});return{own:window.DSD_ALL?Object.keys(ACC):accOwn(),wear:normWear(st.wear)}}
function accWear(){const st=accState();const w=st.wear;ACC_SLOTS.forEach(sl=>{if(w[sl]&&!st.own.includes(w[sl]))w[sl]=''});w.fur=w.fur.filter(f=>st.own.includes(f.id));return w}
let checkTex=null;
function flat(k,r,d){const s=new T.Shape();if(k==='star'){for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.45:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}}else{s.moveTo(0,-r);s.bezierCurveTo(-r*1.5,r*.1,-r*.85,r*1.15,0,r*.4);s.bezierCurveTo(r*.85,r*1.15,r*1.5,r*.1,0,-r)}return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10})}
function buildAcc(id){const g=new T.Group(),Mx=c=>mc(c);const S=(r,c,x,y,z,sx,sy,sz)=>{const m=mesh(sphereG,Mx(c),x,y,z,g);m.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));return m};
 switch(id){
  case'hat':{const d=new T.Mesh(new T.SphereGeometry(.25,16,10,0,Math.PI*2,0,Math.PI/2),Mx('#c8333a'));d.position.y=.2;g.add(d);const b=new T.Mesh(new T.TorusGeometry(.245,.055,8,20),Mx('#f6f2ea'));b.rotation.x=Math.PI/2;b.position.y=.21;g.add(b);S(.085,'#f6f2ea',0,.47,0);break}
  case'beret':{const c=new T.Mesh(new T.CylinderGeometry(.27,.25,.08,20),Mx('#2a3a5e'));c.position.set(.03,.34,-.02);c.rotation.z=.25;g.add(c);S(.03,'#2a3a5e',.05,.4,-.02);break}
  case'wreath':{const t=new T.Mesh(new T.TorusGeometry(.2,.035,8,24),Mx('#4f8f4a'));t.rotation.x=Math.PI/2;t.position.y=.3;g.add(t);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;S(.055,['#f6a6c1','#fff2a8','#ffffff','#c9a6ff'][i%4],Math.cos(a)*.2,.33,Math.sin(a)*.2)}break}
  case'earmuff':{[-1,1].forEach(sd=>S(.1,'#f4a6c1',sd*.27,.05,0));const b=new T.Mesh(new T.TorusGeometry(.27,.025,8,20,Math.PI),Mx('#9aa1aa'));b.position.y=.05;g.add(b);break}
  case'scarf':{const t=new T.Mesh(new T.TorusGeometry(.2,.07,8,20),Mx('#c8333a'));t.rotation.x=Math.PI/2;t.position.set(0,.84,.3);g.add(t);const tl=new T.Mesh(new T.BoxGeometry(.12,.34,.05),Mx('#c8333a'));tl.position.set(.13,.7,.48);tl.rotation.z=.2;g.add(tl);break}
  case'bell':{const t=new T.Mesh(new T.TorusGeometry(.18,.025,8,20),Mx('#c8333a'));t.rotation.x=Math.PI/2;t.position.set(0,.84,.32);g.add(t);const b=S(.075,'#e0b040',0,.74,.5);b.material=M('#e0b040',{metalness:.7,roughness:.25});break}
  case'bowtie':{[-1,1].forEach(sd=>{const c=new T.Mesh(new T.ConeGeometry(.08,.16,4),Mx('#c8333a'));c.rotation.z=sd*Math.PI/2;c.position.set(sd*.08,.8,.53);g.add(c)});S(.035,'#8f1f26',0,.8,.55);break}
  case'muffler':{if(!checkTex){checkTex=canvasTex(64,64,(x,w,h)=>{x.fillStyle='#2f6b8f';x.fillRect(0,0,w,h);x.fillStyle='rgba(242,196,109,.85)';for(let i=0;i<4;i++){x.fillRect(i*16+6,0,4,h);x.fillRect(0,i*16+6,w,4)}});checkTex.wrapS=checkTex.wrapT=T.RepeatWrapping;checkTex.repeat.set(4,1)}
   const cm=M('#ffffff',{map:checkTex,roughness:1});const t=new T.Mesh(new T.TorusGeometry(.2,.075,8,20),cm);t.rotation.x=Math.PI/2;t.position.set(0,.84,.3);g.add(t);const tl=new T.Mesh(new T.BoxGeometry(.13,.36,.05),cm);tl.position.set(-.13,.69,.48);tl.rotation.z=-.2;g.add(tl);break}
  case'santa':{const c=new T.Mesh(new T.ConeGeometry(.24,.5,20),Mx('#d02f38'));c.position.set(.03,.47,-.02);c.rotation.z=-.18;g.add(c);const b=new T.Mesh(new T.TorusGeometry(.235,.06,8,22),Mx('#ffffff'));b.rotation.x=Math.PI/2;b.position.y=.24;g.add(b);S(.08,'#ffffff',.08,.73,-.02);break}
  case'crown':{const m=M('#f0bf3c',{metalness:.45,roughness:.3});const c=new T.Mesh(new T.CylinderGeometry(.2,.18,.12,20,1,true),m);m.side=T.DoubleSide;c.position.y=.38;g.add(c);for(let i=0;i<6;i++){const a=i/6*Math.PI*2,k=new T.Mesh(new T.ConeGeometry(.055,.13,8),m);k.position.set(Math.cos(a)*.18,.49,Math.sin(a)*.18);g.add(k);S(.026,['#e0453a','#4f8fd0'][i%2],Math.cos(a)*.2,.38,Math.sin(a)*.2)}break}
  case'antler':{[-1,1].forEach(q=>{[[.12,.44,.32,-.35],[.2,.52,.18,-1],[.14,.58,.16,.3]].forEach(([x,y,h,r])=>{const c=new T.Mesh(new T.CylinderGeometry(.02,.026,h,8),Mx('#8a5a34'));c.position.set(q*x,y,0);c.rotation.z=q*r;g.add(c)})});const b=new T.Mesh(new T.TorusGeometry(.25,.022,8,22,Math.PI),Mx('#c8333a'));b.position.y=.08;g.add(b);break}
  case'headband':{const b=new T.Mesh(new T.TorusGeometry(.27,.028,8,24,Math.PI),Mx('#ff7fae'));b.position.y=.08;g.add(b);[-1,1].forEach(q=>S(.09,'#ff7fae',q*.09,.4,.02,1.1,.8,.45));S(.04,'#e0457f',0,.4,.05);break}
  case'glasses':case'sunglass':{const sun=id==='sunglass',m=Mx('#22252c');[-1,1].forEach(q=>{const t=new T.Mesh(new T.TorusGeometry(.068,.012,8,22),m);t.position.set(q*.085,.03,.265);g.add(t);if(sun){const l=new T.Mesh(new T.CircleGeometry(.066,20),M('#2b3350',{roughness:.2}));l.position.set(q*.085,.03,.268);g.add(l)}const a=new T.Mesh(new T.CylinderGeometry(.009,.009,.2,6),m);a.rotation.x=Math.PI/2;a.position.set(q*.155,.04,.17);g.add(a)});const br=new T.Mesh(new T.CylinderGeometry(.01,.01,.05,6),m);br.rotation.z=Math.PI/2;br.position.set(0,.045,.27);g.add(br);break}
  case'heartglass':{[-1,1].forEach(q=>{const h=new T.Mesh(flat('heart',.085,.02),Mx('#ff4f86'));h.position.set(q*.09,.03,.262);g.add(h);const a=new T.Mesh(new T.CylinderGeometry(.009,.009,.2,6),Mx('#ff4f86'));a.rotation.x=Math.PI/2;a.position.set(q*.16,.04,.17);g.add(a)});break}
  case'pearl':{for(let i=0;i<14;i++){const a=i/14*Math.PI*2;S(.036,'#fbf6ee',Math.cos(a)*.215,.83-Math.max(0,Math.sin(a))*.04,.32+Math.sin(a)*.2)}break}
  case'heartneck':{const t=new T.Mesh(new T.TorusGeometry(.2,.014,8,24),M('#e0b040',{metalness:.5,roughness:.3}));t.rotation.x=Math.PI/2;t.position.set(0,.83,.32);g.add(t);const h=new T.Mesh(flat('heart',.09,.04),Mx('#e0453a'));h.position.set(0,.74,.53);g.add(h);break}
  case'gift':{const b=new T.Mesh(new T.BoxGeometry(.26,.24,.26),Mx('#d02f38'));b.position.set(0,1.13,-.16);g.add(b);[[.05,.25,.27],[.27,.25,.05]].forEach(([a,h,c])=>{const r=new T.Mesh(new T.BoxGeometry(a,h,c),Mx('#ffe08a'));r.position.set(0,1.13,-.16);g.add(r)});[-1,1].forEach(q=>S(.055,'#ffe08a',q*.055,1.28,-.16,1.2,.7,.7));break}
  case'cocoa':{const c=new T.Mesh(new T.CylinderGeometry(.085,.07,.16,18),Mx('#d9483f'));c.position.set(.3,.74,.48);g.add(c);const t=new T.Mesh(new T.TorusGeometry(.045,.014,8,14),Mx('#d9483f'));t.position.set(.4,.74,.48);g.add(t);const k=new T.Mesh(new T.CylinderGeometry(.075,.075,.01,18),Mx('#6b4226'));k.position.set(.3,.818,.48);g.add(k);S(.028,'#ffffff',.28,.835,.5);S(.026,'#ffffff',.33,.832,.46);break}
  case'umbrella':{const st=new T.Mesh(new T.CylinderGeometry(.013,.013,1.05,8),Mx('#6b4a32'));st.position.set(.36,1.3,.1);g.add(st);const m=M('#4f8fd0',{side:T.DoubleSide}),c=new T.Mesh(new T.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/2.4),m);c.scale.y=.75;c.position.set(.36,1.5,.1);g.add(c);S(.03,'#ffe08a',.36,1.89,.1);break}
  case'lantern':{const m=Mx('#2a2e35');[[.6,.02],[.83,.02]].forEach(([y,h])=>{const c=new T.Mesh(new T.CylinderGeometry(.08,.09,h+.015,12),m);c.position.set(.34,y,.46);g.add(c)});const l=new T.Mesh(new T.CylinderGeometry(.065,.065,.2,12),new T.MeshBasicMaterial({color:'#ffd977'}));l.position.set(.34,.715,.46);g.add(l);const h=new T.Mesh(new T.TorusGeometry(.055,.01,8,16,Math.PI),m);h.position.set(.34,.84,.46);g.add(h);break}
  case'strawhat':{const m=Mx('#e6c67a');const b=new T.Mesh(new T.CylinderGeometry(.42,.42,.025,28),m);b.position.y=.25;g.add(b);const c=new T.Mesh(new T.CylinderGeometry(.19,.23,.18,22),m);c.position.y=.35;g.add(c);const r=new T.Mesh(new T.CylinderGeometry(.233,.236,.05,22),Mx('#c8333a'));r.position.y=.285;g.add(r);break}
  case'party':{const c=new T.Mesh(new T.ConeGeometry(.17,.42,20),Mx('#5fa8f0'));c.position.y=.46;g.add(c);for(let i=0;i<9;i++){const a=i*2.4,y=.3+i*.035,r=.17*(1-(y-.25)/.42);S(.026,['#ffd84f','#ff7fae','#ffffff'][i%3],Math.cos(a)*r,y,Math.sin(a)*r)}S(.065,'#ffd84f',0,.69,0);break}
  case'bunny':{const b=new T.Mesh(new T.TorusGeometry(.27,.02,8,24,Math.PI),Mx('#ffffff'));b.position.y=.08;g.add(b);[-1,1].forEach(q=>{const e=S(.1,'#ffffff',q*.11,.56,0,.62,2.3,.4);e.rotation.z=-q*.14;const n=S(.07,'#ffb3cb',q*.11,.55,.03,.5,2.3,.3);n.rotation.z=-q*.14});break}
  case'chick':{const d=new T.Mesh(new T.SphereGeometry(.27,18,12,0,Math.PI*2,0,Math.PI/2),Mx('#ffd84f'));d.position.y=.17;g.add(d);[-1,1].forEach(q=>S(.024,'#22252c',q*.09,.33,.21));const k=new T.Mesh(new T.ConeGeometry(.04,.08,8),Mx('#ff9430'));k.rotation.x=Math.PI/2;k.position.set(0,.28,.29);g.add(k);[-1,0,1].forEach(q=>{const f=S(.03,'#ffc21f',q*.035,.47,0,.6,1.6,.6);f.rotation.z=-q*.5});break}
  case'starglass':{[-1,1].forEach(q=>{const h=new T.Mesh(flat('star',.1,.02),Mx('#ffb21f'));h.position.set(q*.095,.03,.262);g.add(h);const a=new T.Mesh(new T.CylinderGeometry(.009,.009,.2,6),Mx('#ffb21f'));a.rotation.x=Math.PI/2;a.position.set(q*.17,.04,.17);g.add(a)});break}
  case'goldglass':case'squareglass':{const gold=id==='goldglass',m=gold?M('#e0b040',{metalness:.6,roughness:.25}):Mx('#6b3a26');[-1,1].forEach(q=>{const t=new T.Mesh(gold?new T.TorusGeometry(.078,.007,8,26):new T.TorusGeometry(.09,.017,6,4),m);if(!gold)t.rotation.z=Math.PI/4;t.position.set(q*.09,.03,.267);g.add(t);const a=new T.Mesh(new T.CylinderGeometry(.008,.008,.2,6),m);a.rotation.x=Math.PI/2;a.position.set(q*.165,.04,.17);g.add(a)});const br=new T.Mesh(new T.CylinderGeometry(.009,.009,.045,6),m);br.rotation.z=Math.PI/2;br.position.set(0,.045,.27);g.add(br);break}
  case'blush':{[-1,1].forEach(q=>S(.05,'#ff8fa8',q*.15,-.045,.215,1,.68,.4));break}
  case'rednose':{const n=S(.055,'#e8323c',0,-.045,.33);n.material=M('#e8323c',{roughness:.2});S(.013,'#ffd0d4',-.018,-.02,.375);break}
  case'mustache':{[-1,1].forEach(q=>{const a=S(.05,'#4a2f20',q*.05,-.085,.315,1.35,.55,.5);a.rotation.z=-q*.25;const b=S(.028,'#4a2f20',q*.125,-.078,.29,1.3,.6,.6);b.rotation.z=q*.6});break}
  case'whisker':{[-1,1].forEach(q=>[-1,0,1].forEach(k=>{const w=new T.Mesh(new T.CylinderGeometry(.011,.006,.22,6),Mx('#3a3440'));w.rotation.z=q*(Math.PI/2+k*.22);w.position.set(q*.2,-.05-k*.035,.25);g.add(w)}));S(.026,'#ff8fa8',0,-.035,.345,1.2,.8,.6);break}
  case'lei':{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;S(.058,['#ff7fae','#ffd84f','#ffffff','#ff9f5a'][i%4],Math.cos(a)*.215,.83-Math.max(0,Math.sin(a))*.05,.32+Math.sin(a)*.2,1,.8,1)}break}
  case'starneck':case'crossneck':{const m=M(id==='starneck'?'#c9d2dc':'#e0b040',{metalness:.5,roughness:.3});const t=new T.Mesh(new T.TorusGeometry(.2,.013,8,24),m);t.rotation.x=Math.PI/2;t.position.set(0,.83,.32);g.add(t);if(id==='starneck'){const h=new T.Mesh(flat('star',.09,.03),M('#ffcf3f',{metalness:.3,roughness:.35}));h.position.set(0,.73,.53);g.add(h)}else{const a=new T.Mesh(new T.BoxGeometry(.035,.19,.03),m),b=new T.Mesh(new T.BoxGeometry(.12,.035,.03),m);a.position.set(0,.71,.54);b.position.set(0,.74,.54);g.add(a,b)}break}
  case'pomscarf':{const t=new T.Mesh(new T.TorusGeometry(.2,.075,8,20),Mx('#4f9d6a'));t.rotation.x=Math.PI/2;t.position.set(0,.84,.3);g.add(t);[-1,1].forEach(q=>{const c=new T.Mesh(new T.CylinderGeometry(.014,.014,.16,6),Mx('#4f9d6a'));c.position.set(q*.07,.73,.5);c.rotation.z=q*.25;g.add(c);S(.055,'#ffffff',q*.09,.64,.51)});break}
  case'lace':{for(let i=0;i<16;i++){const a=i/16*Math.PI*2;S(.085,i%2?'#ffffff':'#e3d3f2',Math.cos(a)*.27,.8-Math.max(0,Math.sin(a))*.07,.32+Math.sin(a)*.27,1,.55,1)}S(.06,'#ff6f9f',0,.76,.64);break}
  case'minibible':{const c=new T.Mesh(new T.BoxGeometry(.2,.26,.07),Mx('#5a2c22'));c.position.set(.3,.74,.47);c.rotation.y=-.25;g.add(c);const p=new T.Mesh(new T.BoxGeometry(.185,.245,.058),Mx('#f6f0e0'));p.position.set(.309,.74,.468);p.rotation.y=-.25;g.add(p);const m=M('#e6b23a',{metalness:.45,roughness:.3});[[.022,.13,.0],[.08,.022,.022]].forEach(([w,h,y])=>{const b=new T.Mesh(new T.BoxGeometry(w,h,.012),m);b.position.set(.291,.75+y,.506);b.rotation.y=-.25;g.add(b)});break}
  case'wings':{[-1,1].forEach(q=>{[[.26,1.16,.17,-.55],[.38,1.1,.15,-.9],[.45,1.0,.12,-1.2]].forEach(([x,y,r,z])=>{const f=S(r,'#ffffff',q*x,y,-.1,.55,1.45,.3);f.rotation.z=q*z})});break}
  case'lollipop':{const c=new T.Mesh(new T.CylinderGeometry(.012,.012,.42,8),Mx('#ffffff'));c.position.set(.32,.76,.48);g.add(c);const d=new T.Mesh(new T.CylinderGeometry(.12,.12,.04,26),Mx('#ff7fae'));d.rotation.x=Math.PI/2;d.position.set(.32,1.03,.48);g.add(d);[.085,.05].forEach((r,i)=>{const t=new T.Mesh(new T.TorusGeometry(r,.012,6,24),Mx(i?'#ffd84f':'#ffffff'));t.position.set(.32,1.03,.502);g.add(t)});break}
  case'bouquet':{const c=new T.Mesh(new T.ConeGeometry(.12,.28,14),Mx('#f3dcc0'));c.rotation.x=Math.PI;c.position.set(.3,.72,.48);g.add(c);[[0,0,'#ff6f8f'],[.08,.02,'#ffd84f'],[-.08,.02,'#c9a6ff'],[.04,.08,'#ffffff'],[-.04,.08,'#ff9f5a']].forEach(([x,y,k])=>S(.058,k,.3+x,.89+y,.49));S(.03,'#4f8f4a',.42,.86,.47);S(.03,'#4f8f4a',.18,.86,.47);break}
  case'fmoon':{const p=new T.Shape();p.absarc(0,0,.1,.7,Math.PI*2-.7,false);p.absarc(.055,0,.075,Math.PI*2-1.05,1.05,true);g.add(new T.Mesh(new T.ExtrudeGeometry(p,{depth:.03,bevelEnabled:false,curveSegments:14}),M('#ffe27a',{metalness:.25,roughness:.4})));break}
  case'fcandy':{S(.055,'#ff6f9f',0,0,.025,1,1,.7);[-1,1].forEach(q=>{const c=new T.Mesh(new T.ConeGeometry(.045,.07,6),Mx('#ffd0e0'));c.rotation.z=q*Math.PI/2;c.position.set(q*.085,0,.02);c.scale.z=.5;g.add(c)});S(.014,'#ffffff',-.015,.02,.06);break}
  case'fcherry':{[-1,1].forEach(q=>{S(.045,'#d8232f',q*.05,-.04,.025);const c=new T.Mesh(new T.CylinderGeometry(.006,.006,.12,5),Mx('#3f7d3a'));c.position.set(q*.026,.035,.02);c.rotation.z=q*.45;g.add(c)});S(.035,'#4fa858',.035,.09,.02,1.4,.6,.4);break}
  case'fcloud':{[[-.06,-.01,.045],[0,.02,.06],[.065,-.005,.047],[0,-.02,.05]].forEach(([x,y,r])=>S(r,'#e8f3ff',x,y,.02,1,1,.55));break}
  case'sproutpin':{const c=new T.Mesh(new T.CylinderGeometry(.018,.022,.24,8),Mx('#6fae4a'));c.position.y=.4;g.add(c);[-1,1].forEach(q=>{const l=S(.12,'#7fd257',q*.12,.55,0,1.15,.32,.7);l.rotation.z=q*.45});break}
  case'lettucehat':{for(let i=0;i<10;i++){const a=i/10*Math.PI*2,l=S(.17,i%2?'#8fd65a':'#79c548',Math.cos(a)*.2,.25,Math.sin(a)*.2,.95,.5,.8);l.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5)}for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;S(.13,'#b5e678',Math.cos(a)*.1,.37,Math.sin(a)*.1,.9,.75,.9)}S(.1,'#d8f5a2',0,.46,0);break}
  case'tulipband':{const b=new T.Mesh(new T.TorusGeometry(.27,.024,8,24,Math.PI),Mx('#5fae45'));b.position.y=.08;g.add(b);[[-.15,.34,'#ffd23f',.35],[0,.4,'#ff5f86',0],[.15,.34,'#b48cff',-.35]].forEach(([x,y,c,r])=>{const o=new T.Group();o.position.set(x,y,0);o.rotation.z=r;g.add(o);const k=mesh(sphereG,Mx(c),0,.07,0,o);k.scale.set(.068,.095,.068);[0,1,2].forEach(i=>{const t=new T.Mesh(new T.ConeGeometry(.036,.09,6),Mx(c));t.position.set(Math.cos(i*2.1)*.036,.16,Math.sin(i*2.1)*.036);o.add(t)})});break}
  case'pumpkinhat':{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;S(.15,i%2?'#f58f22':'#ea7a12',Math.cos(a)*.13,.3,Math.sin(a)*.13,1,1.05,1)}const c=new T.Mesh(new T.CylinderGeometry(.025,.04,.13,8),Mx('#4f7f35'));c.position.set(0,.5,0);c.rotation.z=-.25;g.add(c);S(.08,'#5fae45',.1,.47,.02,1.3,.25,.8);break}
  case'tomatoneck':{for(let i=0;i<11;i++){const a=i/11*Math.PI*2,y=.83-Math.max(0,Math.sin(a))*.05,x=Math.cos(a)*.215,z=.32+Math.sin(a)*.2;S(.052,'#e8392a',x,y,z);S(.022,'#5fae45',x,y+.048,z,1.3,.5,1.3)}break}
  case'sunneck':{for(let i=0;i<18;i++){const a=i/18*Math.PI*2,l=S(.12,i%2?'#ffc91f':'#ffb000',Math.cos(a)*.31,.82-Math.max(0,Math.sin(a))*.09,.32+Math.sin(a)*.29,1.25,.34,.62);l.rotation.y=-a}const t=new T.Mesh(new T.TorusGeometry(.2,.055,8,22),Mx('#7a4a26'));t.rotation.x=Math.PI/2;t.position.set(0,.84,.31);g.add(t);break}
  case'carrotbag':{const c=new T.Mesh(new T.ConeGeometry(.15,.62,14),Mx('#ff8427'));c.position.set(.02,1.08,-.2);c.rotation.z=Math.PI-.55;g.add(c);[-.25,0,.25].forEach(q=>{const l=new T.Mesh(new T.ConeGeometry(.045,.3,6),Mx('#57b343'));l.position.set(.25+q*.3,1.45-q*.18,-.2);l.rotation.z=-.55-q*1.4;g.add(l)});break}
  case'berrybag':{S(.17,'#ea2f3b',.34,.74,.36,1,1.12,.75);const k=new T.Mesh(new T.ConeGeometry(.14,.18,14),Mx('#ea2f3b'));k.rotation.x=Math.PI;k.scale.z=.75;k.position.set(.34,.57,.36);g.add(k);for(let i=0;i<8;i++)S(.012,'#ffe08a',.27+(i%3)*.07,.66+Math.floor(i/3)*.07,.487);[-1,0,1].forEach(q=>{const l=S(.07,'#4fa045',.34+q*.075,.92,.38,1,.35,.8);l.rotation.z=-q*.5});const h=new T.Mesh(new T.TorusGeometry(.1,.016,8,18,Math.PI),Mx('#4fa045'));h.position.set(.34,.92,.36);g.add(h);break}
  case'rosecrown':{const t=new T.Mesh(new T.TorusGeometry(.22,.032,8,24),Mx('#3f7f3a'));t.rotation.x=Math.PI/2;t.position.y=.28;g.add(t);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,c=['#e0355a','#ff8fae','#fff2ea','#ff8fae'][i%4],x=Math.cos(a)*.22,z=Math.sin(a)*.22;S(.07,c,x,.32,z,1,.8,1);S(.04,c==='#e0355a'?'#b81f42':'#ffb9cb',x,.37,z,1,.7,1)}break}
  case'melonhat':{const d=new T.Mesh(new T.SphereGeometry(.28,20,12,0,Math.PI*2,0,Math.PI/2),Mx('#2f8f45'));d.position.y=.18;g.add(d);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;[0,1,2].forEach(k=>{const e=.25+k*.42;S(.045,'#14552a',Math.cos(a+k%2*.12)*Math.cos(e)*.27,.18+Math.sin(e)*.27,Math.sin(a+k%2*.12)*Math.cos(e)*.27,.7,1.3,.7)})}const b=new T.Mesh(new T.TorusGeometry(.275,.03,8,28),Mx('#ff5a5f'));b.rotation.x=Math.PI/2;b.position.y=.19;g.add(b);const c=new T.Mesh(new T.CylinderGeometry(.015,.02,.1,8),Mx('#6f8f3a'));c.position.y=.5;g.add(c);break}
  case'applehat':case'citrushat':{const ap=id==='applehat',c=ap?'#e8323c':'#ff9a2a';S(.26,c,0,.36,0,1,ap?.86:.74,1);if(!ap)S(.05,'#e07f12',0,.55,0,1,.3,1);const st=new T.Mesh(new T.CylinderGeometry(.014,.018,.13,8),Mx('#6a4a2a'));st.position.set(0,ap?.62:.6,0);st.rotation.z=.2;g.add(st);const l=S(.09,'#4f9f3a',.1,ap?.64:.62,0,1.2,.28,.7);l.rotation.z=.4;S(.045,'#ffffff',-.11,.46,.18,.6,1,.4);break}
  case'peachpin':{S(.12,'#ffb0b8',.13,.36,.12);S(.11,'#ff93a3',.2,.35,.12);const l=S(.08,'#5fae45',.1,.49,.12,1.2,.3,.7);l.rotation.z=-.5;const m=S(.07,'#6fbf50',.24,.48,.12,1.2,.3,.7);m.rotation.z=.5;break}
  case'clovercrown':{const t=new T.Mesh(new T.TorusGeometry(.22,.026,8,24),Mx('#3f8f3a'));t.rotation.x=Math.PI/2;t.position.y=.28;g.add(t);for(let i=0;i<7;i++){const a=i/7*Math.PI*2+Math.PI/2,x=Math.cos(a)*.24,z=Math.sin(a)*.24;for(let k=0;k<4;k++){const b=k*Math.PI/2+.78;S(.04,'#4fb85a',x-Math.sin(a)*Math.cos(b)*.045,.33+Math.sin(b)*.045,z+Math.cos(a)*Math.cos(b)*.045,1,1,1)}S(.02,'#ffffff',x*1.13,.33,z*1.13)}break}
  case'cowbell':{const t=new T.Mesh(new T.TorusGeometry(.2,.05,8,22),Mx('#ffffff'));t.rotation.x=Math.PI/2;t.position.set(0,.84,.31);g.add(t);for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3;S(.045,'#33302e',Math.cos(a)*.22,.85,.31+Math.sin(a)*.22,1,.9,1)}const m=M('#e0b040',{metalness:.6,roughness:.3}),b=new T.Mesh(new T.CylinderGeometry(.045,.085,.15,4),m);b.rotation.y=Math.PI/4;b.position.set(0,.7,.54);g.add(b);S(.024,'#8a6a20',0,.61,.54);break}
  case'cornbag':{const a=S(.1,'#ffd23f',.34,.76,.36,1,2.1,1);a.rotation.z=-.15;for(let r=0;r<5;r++)for(let k=0;k<4;k++)S(.022,'#ffe27a',.29+k*.035+r*.008,.64+r*.06,.455-Math.abs(k-1.5)*.012);[-1,1].forEach(q=>{const l=S(.1,'#6fb04a',.34+q*.08,.63,.35,.6,1.7,.9);l.rotation.z=-q*.3});break}
  case'chickpal':{S(.15,'#ffd84f',0,1.2,-.14,1,.95,1.1);S(.11,'#ffd84f',0,1.38,-.03);[-1,1].forEach(q=>{S(.015,'#22252c',q*.05,1.4,.065);S(.06,'#ffc21f',q*.14,1.2,-.14,.5,.8,1.1)});const k=new T.Mesh(new T.ConeGeometry(.026,.06,8),Mx('#ff9430'));k.rotation.x=Math.PI/2;k.position.set(0,1.36,.1);g.add(k);break}
  case'ducktube':{const t=new T.Mesh(new T.TorusGeometry(.5,.13,12,30),Mx('#ffd84f'));t.rotation.x=Math.PI/2;t.scale.set(1,1.2,1);t.position.set(0,.62,0);g.add(t);const n=S(.1,'#ffd84f',.5,.82,.36,.9,1.7,.9);n.rotation.z=-.15;S(.13,'#ffd84f',.53,1.02,.4);const k=S(.06,'#ff9430',.55,1,.53,1,.5,1.1);[-1,1].forEach(q=>S(.018,'#22252c',.53+q*.06,1.06,.51));break}
  case'fstar':g.add(new T.Mesh(flat('star',.1,.03),M('#ffcf3f',{metalness:.3,roughness:.4})));break;
  case'fheart':g.add(new T.Mesh(flat('heart',.1,.035),Mx('#ff4f7b')));break;
  case'fflower':{for(let i=0;i<5;i++){const a=i/5*Math.PI*2;S(.045,'#ff9cc4',Math.cos(a)*.055,Math.sin(a)*.055,.015,1,1,.5)}S(.034,'#ffd84f',0,0,.03);break}
  case'fribbon':{[-1,1].forEach(q=>{const c=new T.Mesh(new T.ConeGeometry(.065,.11,4),Mx('#8a5fd0'));c.rotation.z=q*Math.PI/2;c.position.set(q*.055,0,.02);c.scale.z=.5;g.add(c)});S(.028,'#6a42ac',0,0,.03);break}
  case'fsnow':{const m=M('#8fd4ff',{roughness:.4});for(let i=0;i<3;i++){const b=new T.Mesh(new T.BoxGeometry(.2,.022,.022),m);b.position.z=.015;b.rotation.z=i*Math.PI/3;g.add(b)}for(let i=0;i<6;i++){const a=i*Math.PI/3;S(.018,'#8fd4ff',Math.cos(a)*.1,Math.sin(a)*.1,.015)}break}
  case'fbutter':{[[-1,1,.052],[1,1,.052],[-1,-1,.038],[1,-1,.038]].forEach(([a,b,r])=>S(r,b>0?'#4fb0f0':'#9ad8ff',a*.05,b*.034,.02,1,1,.3));const c=new T.Mesh(new T.CylinderGeometry(.009,.009,.12,6),Mx('#2a2e35'));c.position.z=.03;g.add(c);break}
  case'fberry':{S(.065,'#e8323c',0,-.01,.03,1,1.15,.7);for(let i=0;i<6;i++)S(.007,'#ffe08a',(i%3-1)*.03,(i>2?-.03:.012),.076);[-1,0,1].forEach(q=>{const l=new T.Mesh(new T.ConeGeometry(.018,.05,5),Mx('#3f9d4a'));l.position.set(q*.025,.066,.035);l.rotation.z=-q*.9;g.add(l)});break}
  case'fbutton':{const c=new T.Mesh(new T.CylinderGeometry(.07,.07,.024,22),Mx('#3f8fd0'));c.rotation.x=Math.PI/2;c.position.z=.015;g.add(c);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>S(.011,'#1d3a5a',a*.021,b*.021,.028));break}
  case'fcross':{const m=M('#e6b23a',{metalness:.45,roughness:.3});const a=new T.Mesh(new T.BoxGeometry(.034,.19,.026),m),b=new T.Mesh(new T.BoxGeometry(.12,.034,.026),m);a.position.z=b.position.z=.015;b.position.y=.03;g.add(a,b);break}
  case'frainbow':{['#e8434a','#ff9f40','#ffd84f','#5fc06a','#4f9fe8'].forEach((c,i)=>{const t=new T.Mesh(new T.TorusGeometry(.115-i*.016,.0085,6,20,Math.PI),Mx(c));t.position.set(0,-.045,.015);g.add(t)});[-1,1].forEach(q=>S(.034,'#ffffff',q*.085,-.045,.02));break}
  case'fclover':{for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;S(.044,'#3fa858',Math.cos(a)*.05,Math.sin(a)*.05,.015,1,1,.4)}const c=new T.Mesh(new T.CylinderGeometry(.007,.007,.1,6),Mx('#2f7a40'));c.position.set(.022,-.08,.01);c.rotation.z=.3;g.add(c);break}
  case'fnote':{const m=Mx('#3a3f8f');S(.035,'#3a3f8f',-.05,-.06,.02,1.2,.9,.5);S(.035,'#3a3f8f',.045,-.045,.02,1.2,.9,.5);[[-.015,0],[.08,.015]].forEach(([a,b])=>{const c=new T.Mesh(new T.BoxGeometry(.012,.14,.012),m);c.position.set(a,b+.01,.02);g.add(c)});const t=new T.Mesh(new T.BoxGeometry(.108,.028,.012),m);t.position.set(.0325,.085,.02);t.rotation.z=.15;g.add(t);break}
  case'backpack':{const b=new T.Mesh(new T.BoxGeometry(.38,.32,.2),Mx('#8a5a34'));b.position.set(0,1.02,-.24);b.rotation.x=-.35;g.add(b);const f=new T.Mesh(new T.BoxGeometry(.32,.12,.04),Mx('#6b4226'));f.position.set(0,1.1,-.36);f.rotation.x=-.35;g.add(f);break}
  case'bungeo':{S(.12,'#d99a3a',.26,.74,.5,1.7,.65,.8);const tl=new T.Mesh(new T.ConeGeometry(.1,.16,4),Mx('#c98a2a'));tl.rotation.z=-Math.PI/2;tl.position.set(.53,.74,.5);g.add(tl);S(.022,'#5a3a22',.1,.77,.59);break}
  case'flashlight':{const c=new T.Mesh(new T.CylinderGeometry(.045,.055,.26,12),Mx('#2a2e35'));c.rotation.x=Math.PI/2;c.position.set(.3,.72,.42);g.add(c);const l=new T.Mesh(new T.CircleGeometry(.05,12),new T.MeshBasicMaterial({color:'#fff3a8'}));l.position.set(.3,.72,.556);g.add(l);
   const cone=new T.Mesh(new T.ConeGeometry(.32,1.1,18,1,true),new T.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}));cone.rotation.x=-Math.PI/2;cone.position.set(.3,.72,1.1);cone.castShadow=false;g.add(cone);break}
  case'balloon':{const st=new T.Mesh(new T.CylinderGeometry(.006,.006,1.05,4),Mx('#eeeeee'));st.position.set(.34,1.4,.05);g.add(st);S(.2,'#e0453a',.34,2.05,.05,1,1.15,1);break}
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.acc=1}});return g}
function applyAcc(L,w){w=normWear(w);if(L.accG)L.accG.forEach(o=>{if(o.parent)o.parent.remove(o);o.traverse(m=>{if(m.isMesh&&m.geometry!==sphereG)m.geometry.dispose()})});L.accG=[];
 ACC_SLOTS.forEach(sl=>{const id=w[sl];if(!id)return;const o=buildAcc(id);(sl==='head'||sl==='face'?L.head:L.g).add(o);L.accG.push(o)});
 w.fur.forEach(f=>{const o=buildAcc(f.id),h=f.p==='h',n=h?new T.Vector3(f.x/.06,(f.y-.06)/.07,f.z/.06):new T.Vector3(f.x/.176,(f.y-.06)/.144,f.z/.25);if(n.lengthSq()<1e-6)n.set(0,0,1);n.normalize();
  o.position.set(f.x,f.y,f.z).addScaledVector(n,.012);const up=Math.abs(n.y)>.95?new T.Vector3(0,0,-1):new T.Vector3(0,1,0);o.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(n,new T.Vector3(),up));o.scale.setScalar(f.s);(h?L.head:L.body).add(o);L.accG.push(o)});
 L.accSig=accSig(w)}
/* ---------- 뽑기방(g) · 사진관(f) 실내 ---------- */
function makeFun(R,kind){B=R;const S=R.scene,isG=kind==='g',W=9,D=8,H=5.8,anims=[];
 S.background=new T.Color(isG?'#141226':'#2a1c26');S.add(new T.HemisphereLight('#ffffff',isG?'#5a5080':'#8a6a78',isG?.8:.5));
 const sun=new T.DirectionalLight('#fff4e4',isG?.45:.28);sun.position.set(3,H-.2,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:22});S.add(sun);
 const fl=canvasTex(256,256,(x,w,h)=>{const c=isG?['#3a2f66','#4a3d80']:['#dba9bb','#efd3dd'];for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=c[(i+j)%2];x.fillRect(i*64,j*64,64,64)}});fl.wrapS=fl.wrapT=T.RepeatWrapping;fl.repeat.set(4.5,4);
 mesh(new T.PlaneGeometry(W*2,D*2).rotateX(-Math.PI/2),M('#ffffff',{map:fl,roughness:.45}),0,0,0,null,'floor');
 const wm=M(isG?'#2b2450':'#eec3d0',{roughness:.9}),tr=new T.MeshBasicMaterial({color:isG?'#4fd8ff':'#ff8fb8'});
 box(W*2+.4,H,.3,wm,0,H/2,-D-.15);box(W*2+.4,H,.3,wm,0,H/2,D+.15);box(.3,H,D*2,wm,-W-.15,H/2,0);box(.3,H,D*2,wm,W+.15,H/2,0);
 box(W*2,.06,.05,tr,0,H-.5,-D+.04);[-1,1].forEach(s=>box(.05,.06,D*2,tr,s*(W-.04),H-.5,0));
 const ce=new T.Mesh(new T.PlaneGeometry(W*2,D*2),M(isG?'#1d1838':'#fff6f8'));ce.rotation.x=Math.PI/2;ce.position.y=H;S.add(ce);
 [[-4.5,-2],[4.5,-2],[0,4]].forEach(([x,z],i)=>{const l=new T.PointLight(isG?['#ff9fd0','#8fd8ff','#ffe2b0'][i]:'#ffe9dc',isG?.55:.26,15,1.5);l.position.set(x,H-1.2,z);S.add(l)});
 box(2.4,3.2,.15,M('#5a3a22',{roughness:.5}),0,1.6,D-.05,null,'door');[-.25,.25].forEach(x=>mesh(new T.SphereGeometry(.07,10,8),goldM,x,1.5,D-.2));
 const es=new T.Mesh(new T.PlaneGeometry(1.6,.4),new T.MeshBasicMaterial({map:textTex('광장으로',256,64,'700 34px "Gowun Dodum",sans-serif','#f2d28a','#2a1a10')}));es.position.set(0,3.6,D-.06);es.rotation.y=Math.PI;S.add(es);
 const sign=(g,t,sub,c,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:canvasTex(512,Math.round(512*h/w),(q,a,b)=>{q.fillStyle='#15121f';q.fillRect(0,0,a,b);q.strokeStyle=c;q.lineWidth=10;q.strokeRect(8,8,a-16,b-16);q.textAlign='center';q.textBaseline='middle';q.fillStyle='#ffffff';q.font=`700 ${sub?62:70}px "Gowun Dodum",sans-serif`;q.fillText(t,a/2,sub?b*.38:b/2+3);if(sub){q.fillStyle=c;q.font='400 36px "Gowun Dodum",sans-serif';q.fillText(sub,a/2,b*.73)}})}));m.position.set(x,y,z);g.add(m);return m};
 const hitBox=(g,w,h,d,y,k)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.position.y=y;m.userData.hit=k;R.hits.push(m);g.add(m)};
 R.stand={};const put=(k,x,z,ry,c)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);R.stand[k]={x:x+Math.sin(ry)*2.1,z:z+Math.cos(ry)*2.1,r:ry+Math.PI};glowSprite(c,4.4,4.4,.22,g,0,2.2,-.4);return g};
 const dk=M('#1d1f2b',{metalness:.4,roughness:.4}),wh=M('#f6f2ea',{roughness:.5}),glass=new T.MeshStandardMaterial({color:'#cfefff',transparent:true,opacity:.16,roughness:.1,depthWrite:false});
 const toy=(g,id,x,y,z,s)=>{const o=buildAcc(id),b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),q=b.getSize(new T.Vector3()),k=s/Math.max(q.x,q.y,q.z);const p=new T.Group();o.scale.setScalar(k);o.position.set(-c.x*k,-c.y*k,-c.z*k);p.add(o);p.position.set(x,y,z);g.add(p);return p};
 const ids=sl=>Object.keys(ACC).filter(i=>ACC[i].slot===sl);
 if(isG){
  const cab=(g,c,h)=>{const m=M(c,{roughness:.35,metalness:.15});box(2.3,h,1.7,m,0,h/2,0,g);box(2.1,.1,.5,dk,0,h+.02,.75,g);mesh(new T.SphereGeometry(.12,14,10),M('#e0332f',{roughness:.3}),.6,h+.14,.8,g);return m};
  /* 부위별 집게 뽑기 기계 5대 */
  const claw=(k,x,z,ry,neon,col,label,top)=>{const g=put(k,x,z,ry,neon),m=cab(g,col,1.15);box(2.3,.35,1.7,m,0,3.2,0,g);[[-1.1,-.8],[1.1,-.8],[-1.1,.8],[1.1,.8]].forEach(([a,b])=>box(.08,1.9,.08,wh,a,2.1,b,g));const gl=new T.Mesh(new T.BoxGeometry(2.15,1.85,1.55),glass);gl.position.y=2.1;g.add(gl);box(2.2,1.9,.04,M(neon,{roughness:.8}),0,2.1,-.8,g);
   const p=ids(k);for(let i=0;i<9;i++)toy(g,p[i%p.length],-.72+(i%3)*.72,1.42,-.45+Math.floor(i/3)*.48,.52);
   const cl=new T.Group();g.add(cl);cyl(.02,.02,.7,wh,0,.35,0,cl);mesh(new T.SphereGeometry(.1,12,8),goldM,0,0,0,cl);for(let i=0;i<3;i++){const a=i*2.09,b=box(.04,.34,.04,wh,Math.cos(a)*.12,-.18,Math.sin(a)*.12,cl);b.rotation.z=Math.cos(a)*.4;b.rotation.x=-Math.sin(a)*.4}const ph=x*.7;anims.push(t=>cl.position.set(Math.sin(t*.7+ph)*.7,2.4,Math.cos(t*.5+ph)*.4));
   cyl(.05,.05,.3,dk,-.45,1.3,.8,g);mesh(new T.SphereGeometry(.1,12,8),M(neon),-.45,1.48,.8,g);box(.7,.4,.05,dk,.55,.45,.86,g);
   sign(g,label,'집게 뽑기',neon,2.3,.95,0,3.9,.5);const tp=toy(g,top,0,4.75,.3,.75);anims.push(t=>tp.rotation.y=Math.sin(t*.8+ph)*.6);hitBox(g,2.4,4.9,1.8,2.45,'m:'+k)};
  claw('head',-5.4,-6.7,0,'#ff8fc0','#e0629c','머리','crown');claw('face',0,-6.9,0,'#4fd8ff','#2f86b8','얼굴','sunglass');claw('neck',5.4,-6.7,0,'#ffd23f','#c98a2a','목','scarf');claw('body',-7.9,-1.2,Math.PI/2,'#ffb060','#d9742a','몸 · 손','gift');claw('fur',7.9,-1.2,-Math.PI/2,'#7fe0a8','#3f9d78','털 장식',ids('fur')[0]);
  const tl=new T.Mesh(new T.PlaneGeometry(6.4,.8),new T.MeshBasicMaterial({map:textTex('도심당 뽑기방 · 하루 3번 무료',768,96,'700 52px "Gowun Dodum",sans-serif','#ffe9a8','#1d1838')}));tl.position.set(0,H-.35,-D+.08);S.add(tl);tl.scale.setScalar(.8);
 }else{
  /* 사진 부스 3개 */
  [['b1',-5.4,'1번 부스','광장에서','#ff8fb8'],['b2',0,'2번 부스','도심당의 밤','#7f8fe8'],['b3',5.4,'3번 부스','성탄 광장','#5fb884']].forEach(([k,x,t,sub,c],i)=>{const g=put(k,x,-6.6,0,c),m=M(c,{roughness:.5});box(3,3.3,.12,m,0,1.65,-.95,g);box(.14,3.3,2,m,-1.45,1.65,0,g);box(.14,3.3,2,m,1.45,1.65,0,g);box(3.04,.14,2.1,m,0,3.32,0,g);
   const bd=canvasTex(256,256,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);[['#bfe4ff','#ffe9f2'],['#1b2550','#5a4f96'],['#dff2e4','#ffe9c8']][i].forEach((z,j)=>gr.addColorStop(j,z));q.fillStyle=gr;q.fillRect(0,0,w,h);q.fillStyle=i===1?'#ffe9a8':'#ffffff';for(let j=0;j<26;j++){q.beginPath();q.arc(rnd()*w,rnd()*h,2+rnd()*4,0,7);q.fill()}q.textAlign='center';q.font='700 46px "Gowun Batang",serif';q.fillStyle=i===1?'#ffe9a8':'#c8527e';q.fillText('도심당',w/2,h*.42)});const bp=new T.Mesh(new T.PlaneGeometry(2.7,3.1),new T.MeshBasicMaterial({map:bd}));bp.position.set(0,1.6,-.88);g.add(bp);
   const cm=M(['#ffd0e0','#c8d0ff','#c8efd4'][i],{side:T.DoubleSide});for(let j=0;j<5;j++)cyl(.1,.12,2.7,cm,-1.3+j*.17,1.9,.98,g,null,10);cyl(.03,.03,2.9,goldM,0,3.2,.98,g).rotation.z=Math.PI/2;
   cyl(.32,.32,.1,wh,.35,.62,-.25,g,null,20);cyl(.06,.06,.6,dk,.35,.3,-.25,g);box(.5,.36,.22,dk,1.18,1.7,.55,g);const le=cyl(.12,.12,.16,M('#3a4a6a',{roughness:.1}),1.02,1.7,.5,g);le.rotation.z=Math.PI/2;
   const rl=new T.Mesh(new T.TorusGeometry(.32,.05,10,30),new T.MeshBasicMaterial({color:'#fff6dc'}));rl.position.set(.35,2.7,-.8);g.add(rl);sign(g,t,sub,c,2.7,.95,0,3.95,.6);hitBox(g,3.1,4.4,2.1,2.2,k)});
  /* 꾸미기 거울 */
  {const g=put('mirror',7.7,4.6,-Math.PI/2,'#ffd98a');box(1.8,.8,.7,M('#b98a5a'),0,.4,0,g);const o=cyl(.85,.85,.08,goldM,0,2,-.2,g,null,32);o.rotation.x=Math.PI/2;const mi=new T.Mesh(new T.CircleGeometry(.76,32),M('#dff0fa',{metalness:.5,roughness:.12}));mi.position.set(0,2,-.15);g.add(mi);toy(g,'hat',-.5,1,.1,.45);toy(g,'crown',.05,1,.1,.4);toy(g,'glasses',.55,.95,.15,.4);sign(g,'내 양 꾸미기','','#ffd98a',1.9,.46,0,3.2,-.1);hitBox(g,1.9,3.5,1,1.75,'mirror')}
  /* 사진 벽 */
  const frames=[];[-1,1].forEach(s=>{const g=new T.Group();g.position.set(s*(W-.04),0,0);g.rotation.y=-s*Math.PI/2;S.add(g);const n=s<0?6:3,x0=s<0?-5:-1.2;for(let i=0;i<n;i++)[1.55,3.35].forEach(y=>{const x=(s<0?x0+i*2:x0-3.6+i*2)*(s<0?1:-1)*(s<0?-1:-1),q=new T.Group();q.position.set(x,y,.02);g.add(q);box(1.7,1.6,.06,M(['#ff9fc0','#ffd27a','#9fd0f0','#b0e0b8'][(i+(y>2?1:0))%4]),0,0,0,q);const mt=new T.MeshBasicMaterial({color:'#ffffff'}),p=new T.Mesh(new T.PlaneGeometry(1.5,1.4),mt);p.position.z=.04;p.userData.hit='wall';R.hits.push(p);q.add(p);frames.push({mt,p})});
   sign(g,'모두의 사진 벽','','#ff8fb8',3.6,.62,s<0?0:3.2,4.75,.05)});R.stand.wall={x:-6.2,z:0,r:-Math.PI/2};
  const blank=canvasTex(300,280,(x,w,h)=>{x.fillStyle='#fffafc';x.fillRect(0,0,w,h);x.strokeStyle='#f0bfd0';x.setLineDash([10,8]);x.lineWidth=4;x.strokeRect(16,16,w-32,h-32);x.fillStyle='#c8527e';x.textAlign='center';x.font='700 26px "Gowun Dodum",sans-serif';x.fillText('내 사진을',w/2,h/2-8);x.fillText('걸어 주세요',w/2,h/2+28)});frames.forEach(f=>f.mt.map=blank);
  R.setPhotos=list=>frames.forEach((f,i)=>{const it=list[i];if(f.id===(it&&it.k))return;f.id=it&&it.k;if(f.mt.map&&f.mt.map!==blank)f.mt.map.dispose();if(!it){f.mt.map=blank;f.mt.needsUpdate=true;return}const im=new Image();im.onload=()=>{if(f.id!==it.k)return;const t=canvasTex(300,280,(x,w,h)=>{x.fillStyle='#fffafc';x.fillRect(0,0,w,h);const s=Math.min((w-12)/im.width,(h-12)/im.height);x.drawImage(im,(w-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s)});f.mt.map=t;f.mt.needsUpdate=true};im.src=it.img});
  const tl=new T.Mesh(new T.PlaneGeometry(5.2,.65),new T.MeshBasicMaterial({map:textTex('도심당 사진관 · 무료',768,96,'700 54px "Gowun Dodum",sans-serif','#c8527e','#fff6f8')}));tl.position.set(0,H-.4,-D+.08);S.add(tl);
 }
 R.anim=t=>anims.forEach(f=>f(t));
 R.cam={target:new T.Vector3(0,1.2,2),az:0,el:.42,rad:9.5,radBase:9.5,follow:true,box:{x:W-.6,y:H-.6,zmin:-D+.4,zmax:D-.4}};
 R.walk=(x,z)=>[clamp(x,-W+2.6,W-2.6),clamp(z,-D+3.3,D-.8)];R.spawn={x:0,z:D-.8,r:Math.PI};
}
makeFun(G_,'g');makeFun(F_,'f');
function makeLamb(scene,wool,isMe){
 const w=WOOL[wool]||WOOL.white;B={scene,hits:[]};
 const g=new T.Group(),body=new T.Group(),head=new T.Group();g.add(body);
 const wm=mc(w.body),fm=mc(w.face),lm=mc(w.leg);
 [[0,0,0,.42,.38,.5],[.22,.06,.14,.3],[-.22,.06,.14,.3],[.22,.06,-.16,.3],[-.22,.06,-.16,.3],[0,.2,0,.32],[0,.2,-.25,.28],[0,.18,.25,.28],[0,.06,-.42,.12]].forEach(([x,y,z,a,b,c])=>{const m=mesh(sphereG,wm,x,y,z,body);m.scale.set(a,b||a,c||a)});
 body.position.y=.62;
 const legs=[];[[.16,.17],[-.16,.17],[.16,-.2],[-.16,-.2]].forEach(([x,z])=>legs.push(mesh(legG,lm,x,.21,z,g)));
 head.position.set(0,.98,.4);g.add(head);
 mesh(sphereG,fm,0,0,.04,head).scale.set(.2,.24,.21);
 [[-.09,.18,0,.13],[.09,.18,0,.13],[0,.22,-.05,.14],[0,.14,-.12,.15]].forEach(([x,y,z,r])=>mesh(sphereG,wm,x,y,z,head).scale.setScalar(r));
 [-1,1].forEach(s=>{const e=mesh(sphereG,fm,s*.24,.06,-.02,head);e.scale.set(.15,.05,.08);e.rotation.z=s*-.35});
 const dark=parseInt(w.face.slice(1,3),16)<120;const eyeM=mc(dark?'#ffffff':'#2a2120'),eyes=[];
 [-1,1].forEach(s=>{const e=mesh(sphereG,eyeM,s*.08,.03,.22,head);e.scale.set(.032,.04,.02);e.castShadow=false;eyes.push(e)});
 [-1,1].forEach(s=>{const b=mesh(sphereG,mc('#f2a3a3'),s*.13,-.05,.19,head);b.scale.set(.035,.022,.01);b.castShadow=false});
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#ffd27a',transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));glow.scale.set(2.4,2.4,1);glow.position.y=.9;g.add(glow);
 const lab=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false}));lab.scale.set(1.9,.475,1);lab.position.y=1.75;lab.renderOrder=10;g.add(lab);
 const bub=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false}));bub.scale.set(2.2,.69,1);bub.position.y=2.4;bub.renderOrder=11;bub.visible=false;g.add(bub);
 g.scale.setScalar(1.2);scene.add(g);
 return{g,body,head,legs,eyes,glow,lab,bub,bubUntil:0,scene,wool,isMe,labText:'',x:0,y:0,z:0,r:Math.PI,ph:Math.random()*6,sayN:-1,emo:-1};
}
function setLabel(L,text){if(L.labText===text)return;L.labText=text;if(L.lab.material.map)L.lab.material.map.dispose();L.lab.material.map=labelTex(text,L.isMe);L.lab.material.needsUpdate=true}
function showBubble(L,text){if(L.bub.material.map)L.bub.material.map.dispose();L.bub.material.map=bubbleTex(text);L.bub.material.needsUpdate=true;L.bub.visible=true;L.bubUntil=performance.now()+5000}
function disposeLamb(L){L.scene.remove(L.g);[L.lab,L.bub].forEach(s=>{if(s.material.map)s.material.map.dispose()})}
function poseLamb(L,st,t){
 const walk=st.act==='walk',low=st.act==='sit'||st.act==='pray'||st.seated;
 L.g.position.set(L.x,L.y,L.z);L.g.rotation.y=L.r;
 const bob=walk?Math.abs(Math.sin(t*11+L.ph))*.06:Math.sin(t*2+L.ph)*.012;
 L.body.position.y=(low?.42:.62)+bob;L.body.scale.z=st.seated?.8:1;L.head.position.y=(low?.8:.98)+bob;
 L.head.rotation.x=st.act==='pray'?.35:0;
 L.legs.forEach((l,i)=>{l.visible=!low;l.rotation.x=walk?Math.sin(t*11+L.ph+(i%2?Math.PI:0))*.5:0});
 L.eyes.forEach(e=>e.scale.y=st.act==='pray'?.008:.04);
 L.glow.material.opacity=st.act==='pray'?.45+.15*Math.sin(t*2.5):0;
 setLabel(L,st.nick+(st.act==='pray'?' · 기도 중':''));
 L.lab.position.y=(low?1.55:1.75)+bob;L.bub.position.y=L.lab.position.y+.62;
 L.lab.material.opacity=st.idle?.5:1;
 if(L.bub.visible&&performance.now()>L.bubUntil)L.bub.visible=false;
}

/* sparkles, hearts, notes */
const fxList=[];
const heartTex=canvasTex(64,64,(x)=>{x.fillStyle='#ff6f91';x.beginPath();x.moveTo(32,56);x.bezierCurveTo(4,36,6,10,22,10);x.bezierCurveTo(28,10,32,16,32,20);x.bezierCurveTo(32,16,36,10,42,10);x.bezierCurveTo(58,10,60,36,32,56);x.fill()});
const noteTex=canvasTex(64,64,(x)=>{x.fillStyle='#ffe3a0';x.font='48px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('♪',32,34)});
function spawnFx(scene,map,col,x,y,z,n,size,spread,vy,life,add){for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));s.position.set(x+(rnd()-.5)*spread,y,z+(rnd()-.5)*spread);s.scale.setScalar(size);scene.add(s);fxList.push({s,scene,vx:(rnd()-.5)*.8,vy:vy*(.6+rnd()*.8),vz:(rnd()-.5)*.8,t:0,life:life*(.8+rnd()*.5)})}}
fx.sparkle=(x,y,z,n)=>spawnFx(SC[me.sc].scene,glowTex,'#fff1c4',x,y,z,n,.18,.6,1,1.6,true);
fx.hearts=(x,y,z,scene)=>spawnFx(scene||SC[me.sc].scene,heartTex,'#ffffff',x,y,z,6,.45,.8,.9,2.2,false);

/* ---------- my lamb & peers ---------- */
let myLamb=null;const peerLambs=new Map();
fx.bubble=(who,text)=>{if(who==='me'&&myLamb)showBubble(myLamb,text)};


/* ---------- camera ---------- */
const tmpV=new T.Vector3(),occRay=new T.Raycaster();let baseFov=55;
function curCam(){return SC[me.sc].cam}
function placeCam(){
 const c=curCam();let r=c.rad;
 for(let i=0;i<30;i++){tmpV.set(c.target.x+r*Math.sin(c.az)*Math.cos(c.el),c.target.y+r*Math.sin(c.el),c.target.z+r*Math.cos(c.az)*Math.cos(c.el));
  const inSolid=c.solids&&c.solids.some(b=>tmpV.x>b[0]&&tmpV.x<b[1]&&tmpV.y<b[2]&&tmpV.z>b[3]&&tmpV.z<b[4]);
  if((!c.box||(Math.abs(tmpV.x)<c.box.x&&tmpV.y<c.box.y&&tmpV.z<c.box.zmax&&tmpV.z>c.box.zmin))&&!inSolid)break;r*=.93}
 if(c.solids&&me.sc!=='y'){if(!c.occ)c.occ=SC[me.sc].hits.filter(m=>['door','cafe','school','mural'].includes(m.userData.hit));
  const dir=tmpV.clone().sub(c.target),len=dir.length();dir.normalize();occRay.set(c.target,dir);occRay.far=len;
  const oh=occRay.intersectObjects(c.occ,false)[0];if(oh){r=Math.max(3,oh.distance-.6);tmpV.copy(c.target).addScaledVector(dir,r)}}
 cam.position.copy(tmpV);if(me.sc==='p'||me.sc==='y'){const lift=clamp((.34-c.el)/.26,0,1)*r*.38;cam.lookAt(c.target.x,c.target.y+lift,c.target.z)}else cam.lookAt(c.target);
 const f=Math.min(92,baseFov*(1+(c.rad/r-1)*.45));if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}
}
function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;baseFov=w/h<1?72:55;cam.fov=baseFov;cam.updateProjectionMatrix();
 [P,C,Y_].forEach(s=>{const nb=(s!==C?14:11)*(w/h<1?1.25:1);s.cam.rad=s.cam.rad/s.cam.radBase*nb;s.cam.radBase=nb});placeCam()}
const canvasRO=new ResizeObserver(resize);canvasRO.observe(cv);
const ptrs=new Map();let drag=null,pinch0=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const c=curCam();
 if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,az:c.az,el:c.el,moved:false};
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))*c.rad;if(drag)drag.moved=true}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const c=curCam();
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0)c.rad=clamp(pinch0/Math.max(20,d),c.radBase*.4,c.radBase*4);placeCam();return}
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)drag.moved=true;
 if(drag.moved){c.az=drag.az-dx*.002;if(DSD_FISH.on)DSD_FISH.drag();c.el=clamp(drag.el+dy*.0017,DSD_FISH.on?.45:me.sc==='p'||me.sc==='y'?.08:.12,DSD_FISH.on?1.45:1.2);placeCam()}});
function ptrEnd(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(ptrs.size===0){if(drag&&!drag.moved){if(shown('goPop'))closeGo();else tap(e)};drag=null;pinch0=0}}
cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();const c=curCam();c.rad=clamp(c.rad*(1+e.deltaY*.001),c.radBase*.4,c.radBase*4);placeCam()},{passive:false});

/* ---------- tapping & walking ---------- */
const ray=new T.Raycaster(),ndc=new T.Vector2(),floorPlane=new T.Plane(new T.Vector3(0,1,0),0);
function tap(e){
 if(!entered)return;audio();if(DSD_FISH.on){DSD_FISH.tap();return}
 const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
 ray.setFromCamera(ndc,cam);const S=SC[me.sc];
 if(pickMode&&me.sc==='c'){
  const pm=ray.intersectObjects(C.marks.filter(m=>m.visible),false)[0];
  let pi=pm?C.marks.indexOf(pm.object):-1;
  if(pi<0){const fp=new T.Vector3();const ph=ray.intersectObjects(S.hits,false)[0];const pt=ph?ph.point:(ray.ray.intersectPlane(floorPlane,fp)?fp:null);
   if(pt){let bd=1.4;C.seats.forEach((st,i)=>{const d=Math.hypot(st.x-pt.x,st.z-pt.z);if(d<bd&&!seatTaken(i)){bd=d;pi=i}})}}
  if(pi>=0){goSeat(pi,'pray');return}
 }
 const h=ray.intersectObjects(S.hits,false)[0];
 if(h){const k=h.object.userData.hit;
  if(k==='bell'){bell();return}if(k==='organ'){hymn(HY.mode||'voice');return}if(k==='candle'){lightCandle();return}if(k==='verse'){startPray();return}
  if(k==='booth'){walkTo(-14.8,44,'enterF');return}
  if(k==='claw'){walkTo(14.8,44,'enterG');return}
  if(SC[me.sc].stand){const q=typeof k==='string'?k.replace('m:',''):'';if(SC[me.sc].stand[q]){goUse(q);return}}
  if(BOARDS[k]){BOARDS[k]();return}
  if(k==='tram'||k==='station'){fx.board();return}
  if(k==='snowman'){toast('눈사람이 반갑게 인사해요. 따뜻한 겨울 보내세요');return}
  if(typeof k==='string'&&/^room\d$/.test(k)){toast(k.slice(4)+'호실은 공사 중이에요. 새로운 공간이 곧 들어와요');return}
  if(k==='door'){if(me.sc==='p'){walkTo(0,-12.8,'enter')}else if(me.sc==='c'){walkTo(0,10.1,'exit')}else{walkTo(0,7.4,'exit')}return}
  if(k.k==='up'){const a=DSD_FARM.B[k.b].at;DSD_GARDEN.close();walkTo(a[0],a[1],'up:'+k.b);return}
  if(k==='mgr'){DSD_MGR.open();return}
  if(k==='fish'){DSD_GARDEN.close();walkTo(DSD_FISH.STAND[0],DSD_FISH.STAND[1],'fish');return}
  if(k==='garden'){walkTo(-15.6,8.2,'enterY');return}
  if(k==='gexit'){walkTo(30,8.2,'exit');return}
  if(k.k==='plot'){const o=Y_.plots[k.i];DSD_GARDEN.close();Y_.mark(k.i);walkTo(o.sx,o.sz,'plot:'+k.i);return}
  if(k==='cafe'){walkTo(-18.5,0,'enterR');return}
  if(k==='school'){walkTo(15.4,0,'enterS');return}
  if(k==='menu'){openMenu();return}
  if(k==='apply'||k.k==='apply'){openApplyNotice();return}
  if(k==='mural'||k==='muralInfo'||k==='muralSettle'){if(window.openMural)openMural(k==='muralInfo'?'info':k==='muralSettle'?'settle':'');return}
  if(k==='donate'||k==='board'){openDonate();return}
  if(k.k==='gallery'){openPhotos('study');return}
  if(k.k==='photo'){openPhotos(k.g,k.i);return}
  if(k.k==='ad'){const L=CONTENT.ad.filter(p=>p&&safeSrc(p.src)),ci=P.adCur?P.adCur():0,it=L[ci];if(it){openAdNotice(it);return}openDonate();return}
  if(k==='fountain'){chime(true);fx.sparkle(0,2.6,0,14);toast('분수에 감사의 마음을 띄웠어요');return}
  if(k.k==='pew'||k.k==='bench'){let best=-1,bd=1e9;S.seats.forEach((s,i)=>{if(k.k==='pew'&&(s.row!==k.row||Math.sign(s.x)!==k.side))return;if(k.k==='bench'&&k.b!=null&&s.b!==k.b)return;const d=Math.hypot(s.x-h.point.x,s.z-h.point.z);if(d<bd){bd=d;best=i}});if(pickMode&&me.sc==='c'){if(seatTaken(best)){toast('다른 양이 앉아 있어요. 다른 의자를 골라 주세요');return}pickMode=false;goSeat(best,'pray')}else{if(me.sc!=='c'&&seatTaken(best)){const bs=S.seats[best];let alt=-1,ad=1e9;S.seats.forEach((q,i)=>{if(seatTaken(i)||i===me.seat)return;const d=Math.hypot(q.x-bs.x,q.z-bs.z)+(q.b===bs.b?0:3);if(d<ad){ad=d;alt=i}});if(alt<0){toast('빈자리가 없어요');return}best=alt;toast('옆 빈자리에 앉을게요')}goSeat(best)}return}
 }
 const p=new T.Vector3();if(!ray.ray.intersectPlane(floorPlane,p))return;if(me.sc==='y')DSD_GARDEN.close();
 walkTo(p.x,p.z);
}
function inPew(x,z){return ROWS.some(rz=>Math.abs(x)>LANE+.1&&Math.abs(x)<5.05&&z>rz-.5&&z<rz+.55)}
function crossesRows(z1,z2){return ROWS.some(rz=>rz+.55>Math.min(z1,z2)&&rz-.5<Math.max(z1,z2))}
function leavePath(){const pth=[];if(me.seat>=0){const s=SC[me.sc].seats[me.seat];pth.push({x:s.ax,z:s.az});if(me.sc==='c')pth.push({x:0,z:s.az})}me.seat=-1;if(me.act==='pray'||me.act==='sit')me.act='idle';return pth}
const lastPt=pth=>pth.length?pth[pth.length-1]:{x:me.x,z:me.z};
function goSeat(i,goal){if(i<0)return;pickMode=false;const s=SC[me.sc].seats[i];const pth=leavePath();const lp=lastPt(pth);
 if(me.sc==='c'){if(Math.abs(lp.x)>LANE&&crossesRows(lp.z,s.az))pth.push({x:0,z:lp.z});pth.push({x:0,z:s.az})}
 const ob=SC[me.sc].obst;if(ob){const zmax=Math.max(...ob.map(r=>r[3]))+.6,zmin=Math.min(...ob.map(r=>r[2]))-.6,wz=Math.abs(lp.z-zmax)<Math.abs(lp.z-zmin)?zmax:zmin;pth.push({x:lp.x,z:wz},{x:s.ax,z:wz})}
 pth.push({x:s.ax,z:s.az},{x:s.x,z:s.z});me.path=pth;me.target=i;me.goal=goal||''}
function seatTaken(i){const s=SC[me.sc].seats[i];return others().some(o=>o.seated&&Math.hypot(o.x-s.x,o.z-s.z)<.45)}
fx.seatRandom=()=>{const free=C.seats.map((s,i)=>i).filter(i=>!seatTaken(i));if(!free.length){toast('빈자리가 없어요. 이 자리에서 기도해요');beginPray();return}goSeat(free[Math.floor(Math.random()*free.length)],'pray');toast('빈자리로 가고 있어요')};
function useThing(k){if(!window.DSD)return;if(me.sc==='g')DSD.openClaw(k);else if(k==='mirror')DSD.openDress();else if(k==='wall')DSD.openWall();else DSD.openBooth({b1:'fountain',b2:'night',b3:'tree'}[k])}
function goUse(k){const q=SC[me.sc].stand[k];if(!q)return;if(Math.hypot(q.x-me.x,q.z-me.z)<.3){me.r=q.r;useThing(k);return}walkTo(q.x,q.z,'use:'+k)}
function walkTo(x,z,goal){
 pickMode=false;if(me.ride&&me.sc==='p'){toast('트레일에서 내리려면 위의 내리기 버튼을 눌러요');return}
 const S=SC[me.sc];[x,z]=goal?[x,z]:S.walk(x,z);
 if(me.sc==='c'&&inPew(x,z)){const rz=ROWS.find(rz=>z>rz-.5&&z<rz+.55);z=rz-.8}
 const pth=leavePath();const lp=lastPt(pth);
 if(me.sc==='c'&&crossesRows(lp.z,z)&&!(Math.abs(lp.x)<LANE&&Math.abs(x)<LANE)){const outer=Math.abs(lp.x)>5.1&&Math.abs(x)>5.1&&Math.sign(lp.x)===Math.sign(x);if(!outer)pth.push({x:0,z:lp.z},{x:0,z})}
 const ob=SC[me.sc].obst;if(ob){for(const r of ob){if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])z=r[3]+.6}const a=lastPt(pth);const hitR=ob.find(r=>{for(let t=.05;t<1;t+=.05){const px=a.x+(x-a.x)*t,pz=a.z+(z-a.z)*t;if(px>r[0]&&px<r[1]&&pz>r[2]&&pz<r[3])return true}return false});if(hitR){const fz=hitR[3]+.7;pth.push({x:a.x,z:Math.max(a.z,fz)},{x,z:Math.max(z,fz)})}}
 if(S.route){const a=lastPt(pth),route=S.route(a.x,a.z,x,z);route.forEach(q=>pth.push(q))}
 pth.push({x,z});me.path=pth;me.target=-1;me.goal=goal||''}
const groundY=(sc,x,z)=>isRoom(sc)||sc==='y'?0:sc==='c'?((z<=-7)?.6:(Math.abs(x)<=3&&z<=-6.5)?.4:(Math.abs(x)<=3&&z<=-6)?.2:0):(Math.abs(x)<3&&z<-12.6?Math.min(.54,(-12.6-z)*.4):0);

/* ---------- scene switching ---------- */
let busy=false;
function switchTo(sc,then){
 if(busy)return;busy=true;$('fade').classList.add('on');chime();
 setTimeout(()=>{
  document.querySelectorAll('.side:not([hidden])').forEach(s=>closeS(s.id));
  if(hymnOn&&sc!=='c'&&!HY.all)stopHymn();pickMode=false;const from=me.sc;
  me.sc=sc;me.seat=-1;me.target=-1;me.act='idle';me.goal='';const sp=SC[sc].spawn;me.x=sp.x;me.z=sp.z;me.r=sp.r;me.y=0;DSD_FISH.stop();DSD_GARDEN.close();
  const jr=k=>r2((Math.random()-.5)*k);
  if(sc==='c')me.path=[{x:jr(1.4),z:r2(6+Math.random()*1.2)}];
  else if(isRoom(sc))me.path=[{x:jr(3),z:r2(4.8+Math.random()*1.2)}];
  else if(sc==='y')me.path=[{x:r2(20+Math.random()),z:8.2},{x:r2(6+Math.random()*2),z:r2(7.6+Math.random())}];
  else if(from==='y'){me.x=-15.6;me.z=8.2;me.r=Math.PI/2;me.path=[{x:r2(-9.6+Math.random()),z:r2(8.4+Math.random())}]}
  else if(from==='r'){me.x=-18;me.z=0;me.r=Math.PI/2;me.path=[{x:r2(-10.6+Math.random()),z:jr(3)}]}
  else if(from==='s'){me.x=15;me.z=0;me.r=-Math.PI/2;me.path=[{x:r2(10.6-Math.random()),z:jr(3)}]}
  else if(from==='g'||from==='f'){const q=from==='g'?1:-1;me.x=q*14.8;me.z=44;me.r=-q*Math.PI/2;me.path=[{x:q*12.6,z:r2(48.4+Math.random())}]}
  else{me.r=0;me.path=[{x:jr(4),z:r2(-9.8+Math.random()*1.5)}]}
  const c=SC[sc].cam;c.az=0;if(sc==='c')c.target.set(0,1.4,2.9);else if(isRoom(sc))c.target.set(0,1.2,2.5);else c.target.set(me.x,1,me.z-3);
  if(myLamb){disposeLamb(myLamb);myLamb=null}
  for(const [k,L] of peerLambs){disposeLamb(L);peerLambs.delete(k)}
  setRail();updCount();placeCam();pres(true);if(sc==='c'){if(!hymnOn)hymnAuto();DSD_STAT('chapel')}
  $('fade').classList.remove('on');busy=false;
  toast(sc==='y'?DSD_GARDEN.hello():sc==='c'?'예배당에 들어왔어요. 의자를 누르면 앉아요':sc==='r'?'식당이에요. 벽의 사진과 식단표를 둘러보세요':sc==='s'?'공부방이에요. 의자를 누르면 앉아요':sc==='g'?'뽑기방이에요. 마음에 드는 기계를 누르세요':sc==='f'?'사진관이에요. 부스를 누르면 촬영해요':'만남의 광장이에요. 벤치에 앉거나 인사해 보세요');
  if(then)setTimeout(then,500);
 },480);
}
fx.enter=then=>{if(me.sc==='c'){then&&then();return}switchTo('c',then)};
fx.exit=()=>{if(me.sc==='p')return;switchTo('p')};
fx.goRoom=sc=>{if(me.sc===sc)return;switchTo(sc)};$('gdGold').onclick=()=>DSD_FARM.openEx();DSD_GARDEN.fx=(x,y,z,n)=>fx.sparkle(x,y,z,n);DSD_GARDEN.love=o=>fx.hearts(o.x,2,o.z,Y_.scene);
DSD_GARDEN.jump=(x,z,then)=>{if(me.sc!=='y')return;$('fade').classList.add('on');setTimeout(()=>{me.path=[];me.seat=-1;me.target=-1;me.goal='';me.act='idle';me.x=x;me.z=z;me.r=Math.PI;Y_.cam.az=0;Y_.cam.target.set(x,1,z-3);placeCam();pres(true);$('fade').classList.remove('on');if(then)then()},420)};
P.spawn={x:0,z:-12.4,r:0};

/* ---------- 골목 기능 연결 ---------- */
window.DSD_ACCSIG=()=>accSig(accWear());
window.DSD=Object.assign(window.DSD||{},{ACC,ACC_SLOTS,accState,accWear,normWear,accSig,applyAcc,buildAcc,parseAcc,makeLamb,poseLamb,WOOL,T,toast,LS,
 me:()=>me,setPhotos:l=>F_.setPhotos(l),saveAcc:st=>{LS.set('acc',{own:window.DSD_ALL?accOwn():st.own.filter(id=>ACC[id]),wear:normWear(st.wear)});if(myLamb)myLamb.accSig=null;pres(true)},
 visit:(sc,k)=>{if(needEnter())return;if(me.sc===sc){goUse(k);return}switchTo(sc,()=>goUse(k))},
 goto:(x,z)=>{if(me.sc!=='p'){toast('광장에서 갈 수 있어요');return}walkTo(x,z)}});
/* ---------- 네컷사진용 도심당 배경 찍기 (실제 3D 장면) ---------- */
{const VIEW={fountain:{p:[4.6,3,9.5],l:[-.8,3.1,-6]},chapel:{p:[0,2.3,-3.6],l:[0,4.6,-15]},glass:{c:1,p:[0,2.4,4.5],l:[0,4,-11]},train:{p:[-1.6,2.7,31],l:[-8.6,1.9,24.5]},
  night:{p:[0,2.8,10.5],l:[0,4.4,-8],night:1},alley:{p:[0,3,67],l:[0,4.2,44],night:1},tree:{p:[0,2.6,10.5],l:[0,4.2,-8],night:1,tree:1},sunrise:{p:[0,3.2,17],l:[0,7.4,-14],dawn:1},garden:{y:1,p:[0,3.4,9.5],l:[0,1.7,-14]}};
 const vc=new T.PerspectiveCamera(56,4/3,.3,400);let rt=null;
 DSD.snap=(k,W,H)=>{const v=VIEW[k];if(!v)return null;const sc=v.c?C.scene:v.y?Y_.scene:P.scene,undo=[];const set=(o,key,val)=>{const old=o[key];undo.push(()=>{o[key]=old});o[key]=val};
  const RW=W*2,RH=H*2;rt=rt||new T.WebGLRenderTarget(RW,RH);const buf=new Uint8Array(RW*RH*4);
  try{
   if(myLamb)set(myLamb.g,'visible',false);for(const [,L] of peerLambs)set(L.g,'visible',false);
   if(v.y){Y_.flies.forEach(f=>set(f.g,'visible',false));Y_.sync();Y_.mark(-1);Y_.sky.position.set(0,0,0);Y_.clouds.position.set(0,0,0);Y_.plots.forEach(o=>{set(o.o,'visible',false);set(o.d,'visible',false)})}
   else if(!v.c){P.hits.forEach(m=>{const h=m.userData.hit;if(BOARDS[h]||(h&&h.k==='ad'&&m.geometry.type==='PlaneGeometry'))set(m,'visible',false)}); /* 사람 사진은 배경에 넣지 않아요 */
    const ad=P.hits.find(m=>m.userData.hit&&m.userData.hit.k==='ad'&&m.geometry.type==='PlaneGeometry');if(ad&&ad.parent){const b=new T.Mesh(ad.geometry,new T.MeshBasicMaterial({map:canvasTex(512,512,(x,w,h)=>{x.fillStyle='#1f2a44';x.fillRect(0,0,w,h);x.strokeStyle='#d9ad55';x.lineWidth=8;x.strokeRect(24,24,w-48,h-48);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#f2d28a';x.font='700 130px "Gowun Batang",serif';x.fillText('도심당',w/2,h/2-24);x.fillStyle='#e8e3d6';x.font='400 38px "Gowun Dodum",sans-serif';x.fillText('도심 속 작은 예배당',w/2,h/2+86)})}));b.position.copy(ad.position);const pa=ad.parent;pa.add(b);undo.push(()=>{pa.remove(b);b.material.map.dispose();b.material.dispose()})}
    P.sky.position.set(v.p[0],0,v.p[2]);P.clouds.position.set(v.p[0],0,v.p[2]);if(P.tramPose)P.tramPose(P.trailStationS+1.4);
    if(v.night||v.dawn){const col=new T.Color(v.night?'#131c3a':'#f6b27c');set(P.sky,'visible',false);set(P.clouds,'visible',false);set(sc,'background',col);const fc=sc.fog.color.clone();undo.push(()=>sc.fog.color.copy(fc));sc.fog.color.copy(col);
     sc.children.forEach(o=>{if(o.isHemisphereLight||o.isDirectionalLight)set(o,'intensity',o.intensity*(v.night?.38:.85));if(o.isDirectionalLight){const c=o.color.clone();undo.push(()=>o.color.copy(c));o.color.set(v.night?'#9fb4ff':'#ffb070')}})}
    if(v.dawn){const g=new T.Group();const sun=new T.Mesh(new T.CircleGeometry(9,48),new T.MeshBasicMaterial({color:'#ff6a3d',fog:false}));sun.position.set(0,30,-60);g.add(sun);const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#ffd9a0',transparent:true,opacity:.7,depthWrite:false,fog:false}));gl.scale.set(60,60,1);gl.position.set(0,30,-61);g.add(gl);sc.add(g);undo.push(()=>sc.remove(g))}
    if(v.tree){const g=new T.Group();g.position.set(-4.4,0,-3.4);const add=(geo,c,x,y,z,b)=>{const m=new T.Mesh(geo,b?new T.MeshBasicMaterial({color:c}):M(c));m.position.set(x,y,z);g.add(m);return m};add(new T.CylinderGeometry(.3,.35,1,10),'#6b4a32',0,.5,0);
     [[2.3,2.6,2],[1.8,2.3,3.4],[1.3,2,4.7],[.8,1.5,5.8]].forEach(([r,h,y])=>add(new T.ConeGeometry(r,h,20),'#2f7a4c',0,y,0));const cs=['#ff5a4a','#ffd86b','#7fd4ff','#ffffff'];for(let i=0;i<56;i++){const y=1.1+i/56*4.9,r=2.15*(1-(y-1)/5.9)+.12,a=i*2.4;add(new T.SphereGeometry(.1,8,6),cs[i%4],Math.cos(a)*r,y,Math.sin(a)*r,1)}
     add(new T.OctahedronGeometry(.4),'#ffe08a',0,6.75,0,1);const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#ffd98a',transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}));gl.scale.set(3.4,3.4,1);gl.position.set(0,6.75,0);g.add(gl);sc.add(g);undo.push(()=>sc.remove(g))}}
   vc.position.set(...v.p);vc.lookAt(...v.l);vc.updateMatrixWorld();renderer.setRenderTarget(rt);renderer.clear();renderer.shadowMap.needsUpdate=true;renderer.render(sc,vc);renderer.readRenderTargetPixels(rt,0,0,RW,RH,buf);
  }finally{renderer.setRenderTarget(null);renderer.shadowMap.needsUpdate=true;undo.reverse().forEach(f=>f())}
  for(let i=3;i<buf.length;i+=4)buf[i]=255;
  const a=document.createElement('canvas');a.width=RW;a.height=RH;a.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf.buffer),RW,RH),0,0);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.save();x.translate(0,H);x.scale(1,-1);x.drawImage(a,0,0,W,H);x.restore();return c};}
/* ---------- 트레일 타기 ---------- */
window.updRide=()=>{$('rideOff').hidden=!(me.ride&&me.sc==='p')};
fx.board=()=>{if(me.sc!=='p'||me.ride)return;me.seat=-1;me.path=[];me.ride=true;updRide();toast('트레일에 탔어요. 천천히 한 바퀴 구경해요');pres(true)};
$('rideOff').onclick=()=>{if(!me.ride)return;me.ride=false;const [x,z]=P.walk(me.x*.72,me.z);me.x=x;me.z=z;me.act='idle';updRide();toast('트레일에서 내렸어요');pres(true)};
/* ---------- 미니맵 ---------- */
const MAPB=[
 {t:'r',x:-14,z:-26.2,w:28,h:11.8,c:'#e9e1d2',l:'예배당'},
 {t:'r',x:-30.5,z:-6.3,w:12.2,h:12.6,c:'#b07a4a',l:'1 식당'},
 {t:'r',x:16.5,z:-10,w:14,h:20,c:'#f2f0ea',l:'4 공부방'},
 {t:'r',x:-27,z:10,w:11,h:12,c:'#8c8a84',l:'2 공사중'},{t:'r',x:-27,z:24,w:11,h:12,c:'#8c8a84',l:'3 공사중'},
 {t:'r',x:16,z:10,w:11,h:12,c:'#8c8a84',l:'5 공사중'},{t:'r',x:16,z:24,w:11,h:12,c:'#8c8a84',l:'6 공사중'},
 {t:'r',x:-27,z:38,w:11,h:12,c:'#ff8fc0',l:'사진관'},{t:'r',x:16,z:38,w:11,h:12,c:'#6fd8f5',l:'뽑기방'}];
function drawMap(cv,cx,cz,sc,full){const x=cv.getContext('2d'),W=cv.width,H=cv.height,E=P.EXT||0;const X=v=>(v-cx)*sc+W/2,Z=v=>(v-cz)*sc+H/2;
 const fs=Math.max(11,Math.min(26,sc*2.1));x.textAlign='center';x.textBaseline='middle';
 if(me.sc==='y')DSD_GARDEN.drawMap(x,X,Z,sc,full,(t,a,b)=>{x.font=`700 ${fs}px "Gowun Dodum",sans-serif`;x.lineWidth=fs*.28;x.strokeStyle='rgba(255,255,255,.85)';x.lineJoin='round';x.strokeText(t,X(a),Z(b));x.fillStyle='#22301a';x.fillText(t,X(a),Z(b))});else{
 x.clearRect(0,0,W,H);x.fillStyle='#3e4148';x.fillRect(0,0,W,H);
 x.fillStyle='#8f897d';x.fillRect(X(-32),Z(-32),64*sc,(64+E)*sc);
 x.fillStyle='#c9bfa9';x.fillRect(X(-11),Z(7),22*sc,(E+24)*sc);
 x.fillStyle='#3f6a48';x.beginPath();x.arc(X(0),Z(0),15.2*sc,0,7);x.fill();x.fillStyle='#ddd1b9';x.beginPath();x.arc(X(0),Z(0),13.3*sc,0,7);x.fill();
 x.fillStyle='#7fb2d8';x.beginPath();x.arc(X(0),Z(0),2.8*sc,0,7);x.fill();
 if(P.trailPath){x.strokeStyle='#5b4636';x.lineWidth=Math.max(2,1.4*sc);x.beginPath();for(let s=0;s<=P.trailLen;s+=1.5){const a=P.trailPath(s);s?x.lineTo(X(a.x),Z(a.z)):x.moveTo(X(a.x),Z(a.z))}x.closePath();x.stroke();
  x.strokeStyle='#d8dde3';x.lineWidth=Math.max(1,.35*sc);x.setLineDash([sc*.8,sc*.8]);x.stroke();x.setLineDash([]);
  x.fillStyle='#2f6b8f';x.fillRect(X(-11),Z(22.5),1.8*sc,7*sc);x.fillStyle='#8f3a6b';x.fillRect(X(9.2),Z(40.5),1.8*sc,7*sc)}
 x.strokeStyle='#1d1f23';x.lineWidth=Math.max(3,.5*sc);x.beginPath();x.moveTo(X(-18.3),Z(-6.5));x.lineTo(X(-14.1),Z(-14.5));x.stroke();
 x.fillStyle='#8fc063';x.fillRect(X(-52),Z(-32),18*sc,(64+E)*sc);x.fillStyle='#d8bd8c';x.fillRect(X(-52),Z(7),36.5*sc,2.4*sc);
 MAPB.forEach(b=>{x.fillStyle=b.c;x.fillRect(X(b.x),Z(b.z),b.w*sc,b.h*sc);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;x.strokeRect(X(b.x),Z(b.z),b.w*sc,b.h*sc);
  if(full||sc>2.4){x.fillStyle='#1d1f23';x.font=`700 ${fs}px "Gowun Dodum",sans-serif`;x.fillText(b.l,X(b.x+b.w/2),Z(b.z+b.h/2))}});
 if(full){x.fillStyle='#ffffff';x.font=`700 ${fs}px "Gowun Dodum",sans-serif`;x.fillText('만남의 광장',X(0),Z(7.5));x.fillText('벽화',X(-19.5),Z(-11));x.fillStyle='#ffe08a';x.fillText('트레일',X(0),Z(P.EXT+16));x.fillStyle='#ffd27a';x.fillText('도심 골목',X(0),Z(36));x.fillStyle='#cfc6b0';x.fillText('더 넓어질 공간',X(0),Z(P.EXT+4));x.fillStyle='#22301a';x.fillText('◀',X(-37),Z(8.2));'내텃밭'.split('').forEach((c,i)=>x.fillText(c,X(-37),Z(13+i*3)))}
 try{others().forEach(o=>{if(o.sc!=='p')return;x.fillStyle='#ffffff';x.beginPath();x.arc(X(o.x),Z(o.z),Math.max(3,.6*sc),0,7);x.fill()})}catch(e){}
 }const px=X(me.x),pz=Z(me.z),rr=Math.max(6,1*sc);x.save();x.translate(px,pz);x.rotate(-me.r);x.fillStyle=me.sc==='y'?'#ff5a3c':'#f2c46d';x.strokeStyle='#1d1f23';x.lineWidth=2;x.beginPath();x.moveTo(0,rr*1.6);x.lineTo(rr,-rr*.8);x.lineTo(-rr,-rr*.8);x.closePath();x.fill();x.stroke();x.restore();
 x.fillStyle=me.sc==='y'?'#7a1f0c':'#f2c46d';x.font=`700 ${Math.max(11,fs*.9)}px "Gowun Dodum",sans-serif`;x.fillText('나',px,pz-rr*2.2)}
window.updMini=()=>{const show=entered&&(me.sc==='p'||me.sc==='y');const op=LS.get('mini',1)!==0,T0=$('miniT');$('mini').hidden=!show||!op;T0.hidden=!show;T0.classList.toggle('op',op);T0.setAttribute('aria-label',op?'미니맵 접기':'미니맵 펼치기');T0.innerHTML=op?'<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 4L3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500z"/><path d="M9 4v13.500M15 6.500V20"/></svg>';$('hyBtn').hidden=!entered;if(!show)$('bigmap').hidden=true};
/* 미니맵 접기·펼치기 (고른 상태를 기억해요) */
$('miniT').onclick=()=>{LS.set('mini',LS.get('mini',1)!==0?0:1);updMini()};
setInterval(()=>{if($('mini').hidden)return;drawMap($('mini'),me.x,me.z,264/60,false);if(!$('bigmap').hidden)drawBig()},150);
let bigSc=1;function drawBig(){const cv=$('bigCv'),E=P.EXT||0;drawMap(cv,me.sc==='y'?3.5:-3.5,E/2,bigSc,true)}
$('mini').onclick=()=>{const cv=$('bigCv'),E=P.EXT||0,availH=Math.min(innerHeight-90,900),availW=Math.min(innerWidth-40,900),wW=75,wH=E+72,dpr=Math.min(2,devicePixelRatio||1),s=Math.min(availW/wW,availH/wH);cv.style.width=(wW*s)+'px';cv.style.height=(wH*s)+'px';cv.width=Math.round(wW*s*dpr);cv.height=Math.round(wH*s*dpr);bigSc=s*dpr;$('bigmap').hidden=false;drawBig()};
$('bmX').onclick=()=>{$('bigmap').hidden=true};$('bigmap').addEventListener('click',e=>{if(e.target.id==='bigmap')$('bigmap').hidden=true});
$('bigCv').addEventListener('click',e=>{const cv=$('bigCv'),r=cv.getBoundingClientRect(),dpr=cv.width/r.width,E=P.EXT||0;const wx=((e.clientX-r.left)*dpr-cv.width/2)/bigSc+(me.sc==='y'?3.5:-3.5),wz=((e.clientY-r.top)*dpr-cv.height/2)/bigSc+E/2;$('bigmap').hidden=true;if(me.sc==='y'){DSD_GARDEN.close();if(wx>32.5){walkTo(30,8.2,'exit');return}}else if(wx<-32.5&&!me.ride){walkTo(-15.6,8.2,'enterY');return}if(me.ride){toast('트레일에서 내린 뒤 걸을 수 있어요');return}walkTo(wx,wz)});

/* ---------- loop ---------- */
let last=performance.now();
function frame(now){
 /* 입장 전에는 뒤 배경이라 천천히 그려요 */
 if(!entered&&now-lastSlow<60){requestAnimationFrame(frame);return}lastSlow=now;
 const t=now/1000,dt=Math.min(.05,(now-last)/1000),rawMs=now-last;last=now;
 const S=SC[me.sc];if(lastSc!==me.sc||!entered){lastSc=me.sc;qWait=now+2500;renderer.shadowMap.needsUpdate=true}
 tuneQ(rawMs,now);
 bellSwing*=Math.pow(.3,dt);if(bellPivot)bellPivot.rotation.z=Math.sin(t*7)*bellSwing*.45;
 if(entered){
  if(!myLamb||myLamb.wool!==me.wool||myLamb.scene!==S.scene){if(myLamb)disposeLamb(myLamb);myLamb=makeLamb(S.scene,me.wool,true);myLamb.x=me.x;myLamb.z=me.z}
  {const w=accWear();if(myLamb.accSig!==accSig(w))applyAcc(myLamb,w)}
  if(me.ride&&me.sc==='p'&&P.tramSeat){const q=P.tramSeat();me.x=q.x;me.z=q.z;me.r=q.r;me.path=[];me.act='sit';pres()}
  else if(me.path.length){
   const p=me.path[0],dx=p.x-me.x,dz=p.z-me.z,d=Math.hypot(dx,dz),sp=5.2*dt;
   me.act='walk';if(d>.01)me.r=Math.atan2(dx,dz);
   if(d<=sp){me.x=p.x;me.z=p.z;me.path.shift();
    if(!me.path.length){if(me.target>=0){me.seat=me.target;me.act='sit';me.r=S.seats[me.seat].r;if(me.goal==='pray'){me.goal='';setTimeout(beginPray,300)}}else{me.act='idle';if(me.goal==='enter')fx.enter();else if(me.goal==='exit')fx.exit();else if(me.goal==='enterR')switchTo('r');else if(me.goal==='enterS')switchTo('s');else if(me.goal==='enterG')switchTo('g');else if(me.goal==='enterF')switchTo('f');else if(me.goal==='enterY')switchTo('y');else if(me.goal.startsWith('up:')){const b=me.goal.slice(3);me.r=b==='barn'?2.6:b==='farm'?.6:Math.PI;DSD_FARM.openB(b)}else if(me.goal==='fish'){me.r=Math.PI;DSD_FISH.start()}else if(me.goal.startsWith('plot:')){const n=+me.goal.slice(5),o=Y_.plots[n];me.r=Math.atan2(o.x-me.x,o.z-me.z);DSD_GARDEN.openPlot(n)}else if(me.goal.startsWith('use:')){const k=me.goal.slice(4);me.r=SC[me.sc].stand[k].r;useThing(k)}me.goal=''}}}
   else{const nx=me.x+dx/d*sp,nz=me.z+dz/d*sp;if(S.inObs&&!me.goal&&S.inObs(nx,nz)){if(!S.inObs(nx,me.z))me.x=nx;else if(!S.inObs(me.x,nz))me.z=nz;else{me.path=[];me.act='idle'}}else{me.x=nx;me.z=nz}}
   if(me.sc==='p'){const r=Math.hypot(me.x,me.z);if(r<3.1&&r>0){me.x*=3.1/r;me.z*=3.1/r}}
   pres();
  }
  const gy=me.ride&&me.sc==='p'?.62:me.seat>=0&&!me.path.length?(S.seats[me.seat].y||.08):groundY(me.sc,me.x,me.z);me.y+=(gy-me.y)*Math.min(1,dt*10);
  let dr=me.r-myLamb.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));myLamb.r+=dr*Math.min(1,dt*10);
  myLamb.x=me.x;myLamb.z=me.z;myLamb.y=me.y;
  poseLamb(myLamb,{act:me.act,nick:'나',seated:(me.seat>=0&&!me.path.length)||!!me.ride},t);
  if(me.act==='pray'&&rnd()<dt*5)fx.sparkle(me.x,me.y+1.3,me.z,1);
  if(DSD_FISH.on&&me.sc==='y'){DSD_FISH.cam(S.cam,dt);placeCam()}else if(S.cam.follow){if(me.sc==='y')S.cam.target.y+=(1-S.cam.target.y)*Math.min(1,dt*3);const c=S.cam,room=isRoom(me.sc),tx=me.sc==='c'?me.x*.5:room?me.x*.4:me.x,tz=me.sc==='c'?clamp(me.z-3.5,-7,3):room?clamp(me.z-3,-5,2.5):me.z-3;c.target.x+=(tx-c.target.x)*Math.min(1,dt*1);c.target.z+=(tz-c.target.z)*Math.min(1,dt*1);placeCam()}
 }
 
 /* peers */
 const os=others(),seen=new Set();
 os.forEach(o=>{seen.add(o.peer);let L=peerLambs.get(o.peer);if(L&&L.wool===o.wool&&L.scene===S.scene&&L.accRaw!==o.acc){applyAcc(L,parseAcc(o.acc));L.accRaw=o.acc}
  if(!L||L.wool!==o.wool||L.scene!==S.scene){if(L)disposeLamb(L);L=makeLamb(S.scene,o.wool,false);applyAcc(L,parseAcc(o.acc));L.accRaw=o.acc;L.x=o.x;L.z=o.z;L.r=o.r;L.sayN=o.sayN;L.emo=o.emo;peerLambs.set(o.peer,L)}
  const k=Math.min(1,dt*8);L.x+=(o.x-L.x)*k;L.z+=(o.z-L.z)*k;
  let dr=o.r-L.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));L.r+=dr*k;
  const gy=o.seated?(me.sc==='c'?.46:.42):groundY(me.sc,L.x,L.z);L.y+=(gy-L.y)*k;
  if(o.sayN!==L.sayN){L.sayN=o.sayN;if(GREETS[o.sayI])showBubble(L,GREETS[o.sayI])}
  if(o.emo!==L.emo){L.emo=o.emo;fx.hearts(L.x,L.y+1.8,L.z,S.scene)}
  poseLamb(L,o,t)});
 for(const [k,L] of peerLambs)if(!seen.has(k)){disposeLamb(L);peerLambs.delete(k)}
 if(me.sc==='c'){
  C.marks.forEach((m,i)=>{m.visible=pickMode&&!seatTaken(i);if(m.visible){m.material.opacity=.6+.4*Math.sin(t*4+i);m.position.y=1.55+.08*Math.sin(t*3+i)}});
  const lit=Math.min(15,(stats.candles|0)+os.reduce((s,o)=>s+o.c,0));
  flames.forEach((f,i)=>{f.visible=i<lit;if(f.visible){const fl=1+Math.sin(t*13+i*1.7)*.12;f.scale.set(fl,1.8*fl,fl)}});
  candleLight.intensity=lit?(.5+lit*.09)*(1+Math.sin(t*9)*.05):0;flameGlow.material.opacity=lit?.12+lit*.025:0;
  if((hymnOn||os.some(o=>o.h))&&rnd()<dt*2.2)spawnFx(C.scene,noteTex,'#ffffff',-5.4+(rnd()-.5)*1.6,5.2,-10,1,.5,.3,.5,3.2,false);
 }
 S.anim&&S.anim(t,dt);
 for(let i=fxList.length-1;i>=0;i--){const p=fxList[i];p.t+=dt;p.s.position.x+=p.vx*dt*.4;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt*.4;p.s.material.opacity=Math.max(0,1-p.t/p.life);if(p.t>p.life){p.scene.remove(p.s);p.s.material.dispose();fxList.splice(i,1)}}
 if(++fc%QL[qi][1]===0)renderer.shadowMap.needsUpdate=true;
 renderer.render(S.scene,cam);
 requestAnimationFrame(frame);
}
P.cam.target.set(0,1,6);
resize();placeCam();setRail();
/* 광장에 있는 것을 불러오는 동안 한 번에 그래픽 카드로 올려 두어, 들어간 뒤 돌아볼 때 멈칫하지 않게 해요 */
{const off=[],wl=makeLamb(P.scene,me.wool,true);P.scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;off.push(o)}});try{renderer.render(P.scene,cam)}catch(e){}off.forEach(o=>{o.frustumCulled=true});disposeLamb(wl);renderer.shadowMap.needsUpdate=true}
$('load').remove();
requestAnimationFrame(frame);
}

/* ================= enter ================= */
$('enter').addEventListener('click',()=>{DSD_STAT('enter');hyUnlock();if(me.sc==='c')setTimeout(()=>{if(me.sc==='c'&&!hymnOn)hymnAuto()},400);
 me.nick=WOOL[me.wool].n;LS.set('wool',me.wool);
 if(stats.last!==today){stats.days=(stats.days|0)+1;stats.last=today}
 saveStats();entered=true;$('gate').hidden=true;if(window.updMini)updMini();
 audio();bell(.4);
 me.sc='p';me.x=0;me.z=11.5;me.r=Math.PI;me.path=[{x:r2((Math.random()-.5)*5),z:r2(7+Math.random()*2.5)}];me.target=-1;
 setRail();updCount();
 toast('도심당 만남의 광장에 오신 걸 환영해요');pres(true);
});
setRail();

/* keep the visitor inside across a new version */
function start(d){
 if(d&&d.entered&&typeof d.x==='number'){me.sc=d.sc==='c'?'c':'p';me.x=d.x;me.z=d.z;if(d.sc!=='c'&&d.sc!=='p'){me.x=0;me.z=9}entered=true;$('gate').hidden=true;setRail();pres(true)}
 renderStats();updCount();
}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({entered,sc:me.sc,x:r2(me.x),z:r2(me.z)}));
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data||{});
}
