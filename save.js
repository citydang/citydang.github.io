/* 도심당 · 저장하기 — 카카오·구글 계정에 꾸미기 셋트 · 텃밭 · 낚시 기록을 저장해요
   로그인하지 않아도 모두 이용할 수 있어요. 기도 노트와 기도 횟수는 계정에 보내지 않아요.
   Supabase에서 카카오나 구글 로그인을 켜면 저장 안내와 [저장하기] 버튼이 저절로 나타나요. */
(()=>{
const $=i=>document.getElementById(i),KEYS=['acc','garden','fish','farm','mgr','rk','boat','camp'],LK='link'+KEYS.length, /* 저장 항목이 늘면 연결 기록도 새로 만들어, 열어 둔 예전 화면과 섞이지 않게 해요 */
 cfg=window.CHAPEL_CONFIG||{};
const get=(k,d)=>{try{const v=localStorage.getItem('chapel.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem('chapel.'+k,JSON.stringify(v));return true}catch(e){return false}};
const S=window.DSD_SAVE={on:false};
let prov={kakao:false,google:false},ses=null,ready=false,busy=false,queue=false,last='',lastPush=0,failed=false;
const toast=s=>window.DSD&&DSD.toast(s),can=()=>(prov.kakao||(prov.google&&!window.DSD_INAPP));
/* ---------- 닉네임: 한글만 1~4글자 또는 영어만 1~8글자. 서버도 같은 규칙으로 한 번 더 확인해요 ---------- */
const NRE=/^(?:[가-힣]{1,4}|[A-Za-z]{1,8})$/,PRE=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const N=window.DSD_NICK={me:'',pub:'',up:false,ok:v=>NRE.test(String(v||''))},NM=new Map();let want=new Set(),nt=0;
/* 다른 사람의 이름은 그 사람이 보낸 글자를 믿지 않고, 서버에 등록된 닉네임만 받아 와서 보여 줘요 */
N.of=u=>{if(!PRE.test(u||''))return'';const c=NM.get(u);if(!c||Date.now()-c.t>3e5){NM.set(u,{n:c?c.n:'',t:Date.now()});want.add(u);clearTimeout(nt);nt=setTimeout(async()=>{const l=[...want].slice(0,60);want=new Set();if(NM.size>600)NM.clear();try{const {data}=await DSD_DB.rpc('nick_of',{p_pub:l});(Array.isArray(data)?data:[]).forEach(q=>{if(PRE.test(q.pub)&&N.ok(q.nick))NM.set(q.pub,{n:q.nick,t:Date.now()})})}catch(e){}},400)}return c?c.n:''};
N.load=async()=>{try{const {data,error}=await DSD_DB.rpc('nick_mine'),q=Array.isArray(data)?data[0]:null;if(!error)N.up=true;N.me=q&&N.ok(q.nick)?q.nick:'';N.pub=q&&PRE.test(q.pub)?q.pub:'';if(window.DSD&&DSD.pres)DSD.pres()}catch(e){}};
N.set=async v=>{if(!N.ok(v))return'BAD';try{const {data,error}=await DSD_DB.rpc('nick_set',{p_nick:v});if(error)return'ERR';if(data==='OK'){await N.load();if(window.DSD_RANK&&DSD_RANK.link)DSD_RANK.link()}return data}catch(e){return'ERR'}};

/* ---------- 기록 모으기 · 합치기 ---------- */
const snap=()=>{const o={v:1};KEYS.forEach(k=>{const v=get(k,null);if(v&&typeof v==='object')o[k]=v});return o};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},arr=v=>Array.isArray(v)?v:[];
/* 두 기기에서 따로 모은 기록 합치기: 꾸미기 셋트는 모두, 수확 수와 물고기 기록은 더 큰 쪽, 밭은 나중에 돌본 쪽 */
function merge(a,b){a=obj(a);b=obj(b);const o={v:1},A=obj(a.acc),B=obj(b.acc),wa=obj(A.wear),wb=obj(B.wear),worn=w=>['set','aura','head','neck','body','face'].some(k=>w[k]);
 if(a.acc||b.acc)o.acc={own:[...new Set([...arr(A.own),...arr(B.own)])],wear:worn(wa)?wa:wb};
 if(a.garden||b.garden){const x=obj(a.garden),y=obj(b.garden),hx=obj(x.h),hy=obj(y.h),px=arr(x.p),py=arr(y.p),h={};Object.keys({...hx,...hy}).forEach(k=>h[k]=Math.max(hx[k]|0,hy[k]|0));
  o.garden={p:Array.from({length:Math.max(px.length,py.length)},(_,i)=>{const m=px[i],n=py[i];return m&&n?((+n.w||0)>(+m.w||0)?n:m):m||n||null}),h}}
 if(a.fish||b.fish){const x=obj(obj(a.fish).s),y=obj(obj(b.fish).s),s={};Object.keys({...x,...y}).forEach(k=>{const m=obj(x[k]),n=obj(y[k]);s[k]={n:Math.max(m.n|0,n.n|0),cm:Math.max(+m.cm||0,+n.cm||0),k:Math.max(m.k==null?m.n|0:m.k|0,n.k==null?n.n|0:n.k|0)}});o.fish={s}}
 if(a.mgr||b.mgr){const x=obj(a.mgr),y=obj(b.mgr);o.mgr=x.o||!y.o?{...y,...x}:{...x,...y}}
 if(a.rk||b.rk)o.rk=a.rk||b.rk;if(a.boat||b.boat)o.boat=a.boat||b.boat;if(a.camp||b.camp){const x=obj(a.camp),y=obj(b.camp),u=obj(x.site),w=obj(y.site),st=x.site&&y.site?((+w.t||0)>(+u.t||0)?w:u):x.site||y.site;o.camp={...y,...x,own:[...new Set([...arr(x.own),...arr(y.own)])],...(x.rf||y.rf?{rf:1}:{}),...(st?{site:st}:{})}}
 if((a.farm||b.farm)&&window.DSD_FARM)o.farm=DSD_FARM.merge(a.farm,b.farm);
 return o}
S._t={merge,snap};
function apply(d,wipe){d=obj(d);KEYS.forEach(k=>{if(d[k]&&typeof d[k]==='object')put(k,d[k]);else if(wipe)try{localStorage.removeItem('chapel.'+k)}catch(e){}});
 try{if(window.DSD&&DSD.saveAcc)DSD.saveAcc(DSD.accState());if(window.DSD_GARDEN&&DSD_GARDEN.Y)DSD_GARDEN.Y.sync();if(window.DSD_SITE)DSD_SITE.reload()}catch(e){}}

/* ---------- 서버와 맞추기 ---------- */
async function push(ver){const u=ses.user.id,d=snap(),j=JSON.stringify(d),{data:v,error}=await DSD_DB.rpc('save_put',{p_data:d,p_ver:ver||0});lastPush=Date.now();if(error)throw error;if(v>0){put(LK,{u,ver:v,j});return true}return false}
async function sync(tries){const u=ses.user.id,{data:row,error}=await DSD_DB.from('user_saves').select('data,ver').maybeSingle();if(error)throw error;if(!ses||ses.user.id!==u)return;
 const link=get(LK,null),cur=snap(),same=link&&link.u===u,other=link&&link.u&&link.u!==u,dirty=!same||JSON.stringify(cur)!==link.j;let ok=true;
 if(!row){if(other)apply({},true);ok=await push(0)}
 else if(same&&row.ver===link.ver){if(dirty)ok=await push(row.ver)}
 else{const more=KEYS.some(k=>cur[k]&&!row.data[k]);apply(other||(same&&!dirty)?row.data:merge(cur,row.data),other);const j=JSON.stringify(snap());put(LK,{u,ver:row.ver,j});if(!other&&(dirty||more))ok=await push(row.ver)}
 if(!ok&&(tries||0)<2)return sync((tries||0)+1)}
async function run(){if(busy||!ses)return;busy=true;try{await sync(0);ready=true;failed=false}catch(e){failed=true}busy=false}
async function tick(now){if(!ses||busy||document.hidden&&!now)return;if(!ready){if(Date.now()-lastPush>30000){lastPush=Date.now();run()}return}
 const link=get(LK,null);if(!link||link.u!==ses.user.id)return;const j=JSON.stringify(snap());if(j===link.j){last=j;return}
 if(!now&&(j!==last||Date.now()-lastPush<8000)){last=j;return}
 busy=true;try{if(!await push(link.ver)){busy=false;return run()}failed=false}catch(e){failed=true;lastPush=Date.now()}busy=false}
setInterval(()=>tick(false),4000);document.addEventListener('visibilitychange',()=>{if(document.hidden)tick(true);else if(ses&&ready)run()});

/* ---------- 로그인 ---------- */
async function login(p){put('back',{sc:window.DSD&&DSD.me().sc,t:Date.now()});const {error}=await DSD_DB.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+location.pathname}});if(error)toast('연결하지 못했어요. 잠시 뒤 다시 눌러 주세요')}
function setSes(s){const was=!!ses,old=ses&&ses.user.id;ses=s||null;S.on=!!ses;if(ses&&(!was||old!==ses.user.id)){ready=false;const b=get('back',null);
  N.load().then(()=>{if(window.DSD_RANK&&DSD_RANK.link)DSD_RANK.link()});run().then(()=>{if(b&&Date.now()-b.t<6e5){try{localStorage.removeItem('chapel.back')}catch(e){}back(b.sc);toast(failed?'계정은 연결됐어요. 기록은 잠시 뒤 다시 저장할게요':'계정을 연동했어요. 이제 자동으로 저장돼요');if(!N.me)setTimeout(()=>{if(ses&&N.up&&!N.me&&pop.hidden&&nk.hidden)S.nick(true)},1800)}})}
 if(!ses){ready=false;if(N.pub){N.me=N.pub='';if(window.DSD&&DSD.pres)DSD.pres()}}S.btn()}
/* 로그인하고 돌아오면 있던 곳으로 */
function back(sc){const e=$('enter');if(!$('gate').hidden&&e)e.click();{if(sc&&sc!=='p'){const b=document.querySelector(`[data-go="${sc}"]`);if(b)setTimeout(()=>b.click(),500)}}}
async function boot(){const db=window.DSD_DB;if(!db)return;
 const q=new URLSearchParams(location.hash.slice(1)+'&'+location.search.slice(1));if(q.get('error')){try{localStorage.removeItem('chapel.back')}catch(e){}history.replaceState(null,'',location.pathname);setTimeout(()=>toast('저장 연결을 취소했어요'),900)}
 db.auth.onAuthStateChange((e,s)=>setTimeout(()=>setSes(s),0));
 try{const r=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/auth/v1/settings',{headers:{apikey:cfg.supabaseKey}}),d=await r.json();prov={kakao:!!d.external.kakao,google:!!d.external.google}}catch(e){}
 /* 닉네임 서버 표가 준비된 뒤에만 닉네임 안내를 보여요 */
 try{const {error}=await db.rpc('nick_of',{p_pub:[]});if(!error)N.up=true}catch(e){}
 S.btn()}

/* ---------- 안내 창과 버튼 ---------- */
const css=document.createElement('style');css.textContent=`
#svPop{position:absolute;inset:0;z-index:16;display:grid;place-items:center;background:rgba(74,47,28,.51);padding:14px;overflow:auto}#svPop[hidden]{display:none}
#svPop>div{width:min(350px,100%);box-sizing:border-box;background:#fbf2e0;border:1px solid var(--gold);border-radius:20px;padding:18px 16px 14px;display:grid;gap:9px;text-align:center}#svPop h3{margin:0;font:700 21px/1.3 "Gowun Batang",serif;color:var(--gold2)}#svPop p{margin:0 0 4px;font-size:14.5px;line-height:1.55;color:var(--ink);word-break:keep-all}#svPop small{font-size:12.5px;line-height:1.5;color:var(--mute);word-break:keep-all}#svPop small a{color:var(--gold2)}
#svPop button{min-height:50px;border-radius:13px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:700 16px "Gowun Dodum",sans-serif}#svPop .kk{background:#fee500;color:#191600;border:0}#svPop .gg{background:#fff;color:#1f1f1f;border:0}#svPop input{min-height:52px;border-radius:13px;border:1px solid var(--gold);background:#fff9ec;color:#4a3020;font:700 20px "Gowun Dodum",sans-serif;text-align:center;padding:0 12px;width:100%;box-sizing:border-box}#svPop .err{color:#b83a2c;min-height:20px;margin:0;font-size:13.5px}#svPop .ok{background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08;border:0}#svPop .no{border:0;background:none;color:var(--mute);font-weight:400;min-height:44px}
#nkOv{position:fixed;left:0;right:0;top:0;height:100%;z-index:90;background:#fff9ec;display:flex;overflow:auto;box-sizing:border-box;padding:10px 16px}#nkOv[hidden]{display:none}#nkOv form{margin:auto;width:min(380px,100%);display:grid;gap:7px;text-align:center}#nkOv h3{margin:0;font:700 21px/1.25 "Gowun Batang",serif;color:var(--gold2)}#nkOv p{margin:0;font-size:14.5px;line-height:1.45;color:var(--ink);word-break:keep-all}#nkOv p span{display:block;font-size:13px;color:var(--mute)}#nkOv input{height:50px;border-radius:13px;border:2px solid var(--gold);background:#fff9ec;color:#4a3020;font:700 20px "Gowun Dodum",sans-serif;text-align:center;padding:0 12px;width:100%;box-sizing:border-box;outline:0}#nkOv input::placeholder{color:#765d47;font-weight:400}#nkOv .err{color:#b83a2c;min-height:19px;font-size:13.5px;line-height:19px}#nkOv .rw{display:grid;grid-template-columns:1fr 2fr;gap:9px}#nkOv button{height:48px;border-radius:13px;font:700 17px "Gowun Dodum",sans-serif}#nkOv .no{border:1px solid var(--line);background:none;color:var(--ink);font-weight:400}#nkOv .ok{border:0;background:linear-gradient(#f2d28a,#d9ad55);color:#2a1d08}
.svon #rail button{min-width:56px}.svrow{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;min-height:50px;flex:none;box-sizing:border-box;border:0;border-radius:13px;background:#fee500;color:#191600;font:700 16px "Gowun Dodum",sans-serif;padding:0 10px}.svrow.me{background:none;border:1px solid var(--gold);color:var(--gold2)}.svrow svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
`;document.head.appendChild(css);
const pop=document.createElement('div');pop.id='svPop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','저장하기');$('view').append(pop);
const close=()=>{pop.hidden=true;S.btn()};pop.onclick=e=>{if(e.target===pop)close()};
const add=(box,t,c,f)=>{const b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;b.onclick=f;box.append(b);return b};
S.open=()=>{const w=document.createElement('div');pop.innerHTML='';pop.append(w);
 if(ses){const u=ses.user,p=(u.app_metadata||{}).provider;w.innerHTML=`<h3>${N.me?N.me+' 님':'내 계정'}</h3><p>${p==='kakao'?'카카오 계정에':p==='google'?'구글 계정에':'로그인한 계정에'} 자동으로 저장되고 있어요. 다른 휴대폰에서도 같은 계정으로 로그인하면 이어서 할 수 있어요.</p>`;
if(N.up)add(w,N.me?'닉네임 바꾸기':'닉네임 정하기','ok',()=>S.nick());add(w,'닫기','',close);add(w,'로그아웃','no',async()=>{await tick(true);await DSD_DB.auth.signOut({scope:'local'});close();toast('로그아웃했어요. 이 기기의 기록은 그대로 남아 있어요')});
  let sure=false;const d=add(w,'저장 기록과 계정 삭제','no',async()=>{if(!sure){sure=true;d.textContent='정말 삭제할까요? 되돌릴 수 없어요';return}const {error}=await DSD_DB.rpc('save_leave');if(error){toast('삭제하지 못했어요. 잠시 뒤 다시 눌러 주세요');return}try{localStorage.removeItem('chapel.'+LK)}catch(e){}ses=null;S.on=false;await DSD_DB.auth.signOut({scope:'local'});close();toast('계정에 저장된 기록을 삭제했어요')})}
 else{w.innerHTML='<h3>계정을 연동할까요?</h3><p>지금까지 모은 것은 이 브라우저에만 있어요. 연동하면 휴대폰을 바꿔도 꾸미기 셋트, 텃밭, 이삭, 낚시 도감이 그대로 이어져요.'+(N.up?' 내 양에 닉네임도 달 수 있어요.':'')+'</p>';
  if(prov.kakao)add(w,'카카오로 연동하기','kk',()=>login('kakao'));if(prov.google&&!window.DSD_INAPP)add(w,'구글로 연동하기','gg',()=>login('google'));add(w,'나중에 할게요','no',close);
  const s=document.createElement('small');s.innerHTML=(prov.google&&window.DSD_INAPP?'구글 연동은 인터넷 브라우저로 열었을 때 할 수 있어요.<br>':'')+'만 14세 이상만 연동할 수 있어요. 연동하면 <a href="privacy.html" target="_blank">개인정보처리방침</a>에 동의하게 돼요.';w.append(s)}
 pop.hidden=false};
/* 닉네임 정하기: 뒤 화면을 모두 가리고, 키패드 위에 남은 공간에만 창을 맞춰요 */
const nk=document.createElement('div');nk.id='nkOv';nk.hidden=true;nk.setAttribute('role','dialog');nk.setAttribute('aria-modal','true');nk.setAttribute('aria-label','닉네임 정하기');document.body.append(nk);
const nkFit=()=>{if(nk.hidden)return;const v=window.visualViewport;nk.style.top=(v?v.offsetTop:0)+'px';nk.style.height=(v?v.height:innerHeight)+'px'};
if(window.visualViewport)['resize','scroll'].forEach(k=>visualViewport.addEventListener(k,nkFit));addEventListener('resize',nkFit);
let nkHold=false;const nkClose=()=>{if(nk.hidden)return;const a=document.activeElement;if(a&&nk.contains(a))a.blur();nk.hidden=true;nk.innerHTML='';window.DSD_HOLD=nkHold;S.btn();if(S.again)S.again()};
S.nick=first=>{if(!ses){S.open();return}pop.hidden=true;if(nk.hidden)nkHold=!!window.DSD_HOLD;window.DSD_HOLD=true;const w=document.createElement('form');w.noValidate=true;nk.innerHTML='';nk.append(w);w.innerHTML=`<h3>${first?'닉네임을 정해 볼까요?':'닉네임'}</h3><p>한글 4글자 또는 영어 8글자까지<span>띄어쓰기 · 숫자 · 기호는 쓸 수 없어요</span></p>`;
 const i=document.createElement('input'),e=document.createElement('p'),r=document.createElement('div');i.type='text';i.maxLength=12;i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.enterKeyHint='done';i.value=N.me;i.setAttribute('aria-label','닉네임');i.placeholder='예) 양치기 또는 Sheep';e.className='err';e.setAttribute('role','status');r.className='rw';w.append(i,e,r);
 const why=v=>!v?'닉네임을 적어 주세요':/^[가-힣]+$/.test(v)&&v.length>4?'한글은 4글자까지예요':/^[A-Za-z]+$/.test(v)&&v.length>8?'영어는 8글자까지예요':!N.ok(v)?'한글만, 또는 영어만 쓸 수 있어요':'';i.oninput=()=>{const v=i.value.trim();e.textContent=v&&!/[ㄱ-ㅎㅏ-ㅣ]$/.test(v)?why(v):''};
 add(r,first?'나중에':'취소','no',nkClose);const go=add(r,'저장','ok',null);go.type='submit';
 w.onsubmit=async q=>{q.preventDefault();if(go.disabled)return;const v=i.value.trim(),x=why(v);if(x){e.textContent=x;return}go.disabled=true;const c=await N.set(v);go.disabled=false;if(c==='OK'){nkClose();toast(`반가워요, ${v} 님`);return}e.textContent=c==='TAKEN'?'이미 있는 닉네임이에요. 다른 이름을 적어 주세요':c==='WAIT'?'오늘은 더 바꿀 수 없어요. 내일 다시 해 주세요':c==='BAD'?'쓸 수 없는 닉네임이에요. 다른 이름을 적어 주세요':'지금은 저장하지 못했어요. 잠시 뒤 다시 해 주세요'};
 ['pointerdown','keydown'].forEach(k=>nk.addEventListener(k,q=>q.stopPropagation()));nk.hidden=false;nkFit();if(!first)i.focus()};
/* 처음 무언가를 했을 때 한 번씩만 물어봐요 (뽑기 · 게임 · 구매 · 심기 · 수확 · 낚시) */
S.got=k=>{if(ses||!can())return;const a=obj(get('ask',{}));if(a[k])return;a[k]=1;put('ask',a);queue=true};
const free=()=>pop.hidden&&nk.hidden&&!(window.DSD_FISH&&DSD_FISH.on)&&(!$('gdPop')||$('gdPop').hidden)&&(!$('fsCard')||$('fsCard').hidden)&&!document.querySelector('.ov:not([hidden]) .res');
setInterval(()=>{if(!queue||!free())return;queue=false;if(!ses&&can())S.open()},700);
/* [저장하기]: 안내를 넘긴 사람에게만 보이고, 저장한 사람에게는 사라져요 */
S.btn=()=>{const b=document.querySelector('#rail [data-a="save"]');if(!b)return;const show=!ses&&can()&&Object.keys(obj(get('ask',{}))).length>0&&DSD.me().sc==='p';b.hidden=!show;document.body.classList.toggle('svon',show)};
S.row=box=>{if(!ses&&!can())return;const b=add(box,'','svrow'+(ses?' me':''),S.open),t=document.createElement('span');t.textContent=ses?(N.me?N.me+' 님 · 내 계정':N.up?'내 계정 · 닉네임':'내 계정'):'저장하기 (계정 연동)';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500"/><path d="M12 20v-7M9.200 15.500L12 12.700l2.800 2.800"/></svg>';b.append(t)};
boot();
})();
