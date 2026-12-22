const cfg=window.CHAPEL_CONFIG||{},$=id=>document.getElementById(id);
const DB=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const won=n=>(Number(n)||0).toLocaleString('ko-KR')+'원';
const msg=(id,t,bad)=>{const e=$(id);e.textContent=t;e.className=bad?'err':'ok'};
let seasons=[];

$('send').onclick=async()=>{const em=$('em').value.trim();if(!em)return;$('send').disabled=true;
 const {error}=await DB.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}});
 $('send').disabled=false;msg('lmsg',error?'보내지 못했어요: '+error.message:'메일을 보냈어요. 받은편지함(스팸함 포함)에서 로그인 링크를 눌러 주세요.',!!error)};
$('out').onclick=async()=>{await DB.auth.signOut();location.reload()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,section').forEach(x=>x.classList.remove('on'));b.classList.add('on');$(b.dataset.s).classList.add('on');({sales:()=>{loadSales();loadMgr()},settle:loadSettle,support:loadSupport,report:loadReports,photos:loadPhotos,stats:loadStats})[b.dataset.s]?.()});

async function start(){const {data:{session}}=await DB.auth.getSession();if(!session){$('login').hidden=false;return}
 $('who').textContent=session.user.email;$('out').hidden=false;
 const {data:ok}=await DB.rpc('dsd_is_admin');if(!ok){$('login').innerHTML='<h2>관리자 계정이 아니에요</h2><p class="mute">'+esc(session.user.email)+' 은(는) 관리자로 등록되지 않았어요.</p>';return}
 $('login').hidden=true;$('app').hidden=false;try{localStorage.setItem('dsd.nostat','1')}catch(e){}await loadSeasons()}
DB.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_IN'&&$('app').hidden)start()});

async function upload(file,folder){const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');const path=`${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
 const {error}=await DB.storage.from('dsd').upload(path,file,{contentType:file.type||'image/jpeg'});if(error)throw error;return DB.storage.from('dsd').getPublicUrl(path).data.publicUrl}

/* 시즌 */
async function loadSeasons(){const {data}=await DB.from('mural_seasons').select('*').order('id',{ascending:false});seasons=data||[];
 $('sList').innerHTML=seasons.map(s=>`<tr><td>${esc(s.title)}</td><td>${s.starts_on} ~ ${s.ends_on}</td><td>${s.grid}×${s.grid}</td><td>${won(s.price)}</td><td>${s.status==='active'?'진행 중':'종료'}</td><td><button class="btn sub" style="margin:0;padding:5px 10px" data-id="${s.id}" data-st="${s.status==='active'?'ended':'active'}">${s.status==='active'?'종료하기':'다시 진행'}</button></td></tr>`).join('')||'<tr><td colspan="6" class="mute">시즌이 없어요</td></tr>';
 $('sList').querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(!confirm(b.dataset.st==='ended'?'이 시즌을 종료할까요? 종료하면 더 이상 칸을 살 수 없어요.':'이 시즌을 다시 진행할까요?'))return;await DB.from('mural_seasons').update({status:b.dataset.st}).eq('id',b.dataset.id);loadSeasons()});
 document.querySelectorAll('.sSel').forEach(sel=>{const v=sel.value;sel.innerHTML=seasons.map(s=>`<option value="${s.id}">${esc(s.title)} (${s.starts_on}~${s.ends_on})</option>`).join('');if(v)sel.value=v})}
$('nSave').onclick=async()=>{const t=$('nTitle').value.trim(),a=$('nStart').value,b=$('nEnd').value,g=+$('nGrid').value,p=+$('nPrice').value;
 if(!t||!a||!b||b<a){msg('nMsg','이름과 기간을 확인해 주세요',1);return}if(!(g>=5&&g<=60)){msg('nMsg','칸 수는 5~60 사이로 넣어 주세요',1);return}
 try{let img=$('nPath').value.trim()||'mural/season-1.png';const f=$('nImg').files[0];if(f)img=await upload(f,'murals');
  const {error}=await DB.from('mural_seasons').insert({title:t,starts_on:a,ends_on:b,grid:g,price:p,image_url:img});if(error)throw error;msg('nMsg','시즌을 만들었어요');loadSeasons()}catch(e){msg('nMsg','실패: '+e.message,1)}};

/* 판매 현황 */
let stats={};
async function loadSales(){const id=+$('saSeason').value;if(!id)return;
 const {data:o}=await DB.from('mural_orders').select('*').eq('season_id',id).order('created_at',{ascending:false}).limit(500);const L=o||[];
 const {count:sold}=await DB.from('mural_cells').select('idx',{count:'exact',head:true}).eq('season_id',id).eq('status','sold');
 const paid=L.filter(x=>x.status==='paid'),test=L.filter(x=>x.status==='test'),pend=L.filter(x=>x.status==='pending'&&new Date(x.expires_at)>new Date());
 stats={season:id,cells:paid.reduce((a,x)=>a+x.cells.length,0),sales:paid.reduce((a,x)=>a+x.amount,0)};
 $('stCells').textContent=(sold||0)+'칸';$('stSales').textContent=won(stats.sales);$('stPend').textContent=pend.length+'건';$('stTest').textContent=test.length+'건';
 $('oList').innerHTML=L.map(x=>`<tr><td>${esc(x.order_no)}</td><td>${x.cells.length}칸</td><td>${won(x.amount)}</td><td><span class="pill ${x.status}">${({paid:'결제 완료',test:'테스트',pending:'결제 대기',expired:'만료',canceled:'취소'})[x.status]||x.status}</span></td><td>${x.paid_at?new Date(x.paid_at).toLocaleString('ko-KR'):''}</td></tr>`).join('')||'<tr><td colspan="5" class="mute">주문이 없어요</td></tr>'}
async function loadMgr(){const {data,error}=await DB.from('manager_orders').select('*').neq('status','pending').order('created_at',{ascending:false}).limit(300);if(error){$('mgSum').textContent='아직 서버에 이용권 표가 없어요 (supabase/manager.sql 실행 전)';$('mgList').innerHTML='';return}
 const L=data||[],p=L.filter(x=>x.status==='paid');$('mgSum').textContent=`판매 ${p.length}건 · ${won(p.reduce((a,x)=>a+x.amount,0))}`;
 $('mgList').innerHTML=L.map(x=>`<tr><td>${esc(x.order_no)}</td><td>${won(x.amount)}</td><td>${({paid:'결제 완료',test:'테스트',refunded:'환불'})[x.status]||esc(x.status)}</td><td>${x.paid_at?new Date(x.paid_at).toLocaleString('ko-KR'):''}</td><td>${x.status==='refunded'?'':`<button class="btn sub" style="margin:0;padding:4px 10px" data-o="${esc(x.order_no)}">환불 표시</button>`}</td></tr>`).join('')||'<tr><td colspan="5" class="mute">아직 없어요</td></tr>';
 $('mgList').querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(!confirm('토스페이먼츠에서 결제를 먼저 취소하셨나요? 확인을 누르면 이 이용권이 끝나요.'))return;const {error}=await DB.rpc('manager_refund',{p_order:b.dataset.o});if(error)alert('실패: '+error.message);loadMgr()})}
$('saSeason').onchange=loadSales;$('saReload').onclick=()=>{loadSales();loadMgr()};
$('clrTest').onclick=async()=>{if(!confirm('테스트로 산 칸과 주문을 모두 지울까요? (실제 결제 주문은 지워지지 않아요)'))return;const {data,error}=await DB.rpc('mural_clear_tests');msg('saMsg',error?'실패: '+error.message:`테스트 주문 ${data}건을 지웠어요`,!!error);loadSales()};

/* 정산 */
let receipts=[];
async function loadSettle(){const id=+$('seSeason').value;if(!id)return;const {data}=await DB.from('mural_settlements').select('*').eq('season_id',id).maybeSingle();
 $('seCells').value=data?data.sold_cells:'';$('seSales').value=data?data.sales:'';$('seDon').value=data?data.donated:'';$('seOpex').value=data?data.opex:'';$('seNote').value=data&&data.note||'';receipts=data?data.receipt_urls||[]:[];drawReceipts()}
function drawReceipts(){$('seThumbs').innerHTML=receipts.map((u,i)=>`<figure><a href="${esc(u)}" target="_blank"><img src="${esc(u)}"></a><button data-i="${i}">삭제</button></figure>`).join('');$('seThumbs').querySelectorAll('button').forEach(b=>b.onclick=()=>{receipts.splice(+b.dataset.i,1);drawReceipts()})}
$('seSeason').onchange=loadSettle;
$('seFill').onclick=async()=>{$('saSeason').value=$('seSeason').value;await loadSales();$('seCells').value=stats.cells;$('seSales').value=stats.sales};
$('seSave').onclick=async()=>{try{const files=[...$('seFiles').files];for(const f of files)receipts.push(await upload(f,'receipts'));$('seFiles').value='';
 const row={season_id:+$('seSeason').value,sold_cells:+$('seCells').value||0,sales:+$('seSales').value||0,donated:+$('seDon').value||0,opex:+$('seOpex').value||0,note:$('seNote').value.trim()||null,receipt_urls:receipts,published_at:new Date().toISOString()};
 const {error}=await DB.from('mural_settlements').upsert(row);if(error)throw error;msg('seMsg','저장했어요. 사이트에 공개됐어요');drawReceipts()}catch(e){msg('seMsg','실패: '+e.message,1)}};

/* 센터 후원 확인 */
async function loadSupport(){const {data}=await DB.from('center_support').select('*').order('confirmed_on',{ascending:false}).order('id',{ascending:false});
 $('cuList').innerHTML=(data||[]).map(r=>`<tr><td>${esc(r.month)}</td><td>${won(r.amount)}</td><td>${r.confirmed_on}</td><td>${esc(r.note||'')}</td><td><button class="btn sub" style="margin:0;padding:4px 10px" data-id="${r.id}">삭제</button></td></tr>`).join('')||'<tr><td colspan="5" class="mute">아직 없어요</td></tr>';
 $('cuList').querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(!confirm('이 기록을 지울까요?'))return;await DB.from('center_support').delete().eq('id',b.dataset.id);loadSupport()})}
$('cuSave').onclick=async()=>{const m=$('cuMonth').value,a=$('cuAmt').value,d=$('cuDate').value;if(!m||a===''||!d){msg('cuMsg','월, 금액, 확인 날짜를 넣어 주세요',1);return}
 const {error}=await DB.from('center_support').insert({month:m,amount:+a,confirmed_on:d,note:$('cuNote').value.trim()||null});msg('cuMsg',error?'실패: '+error.message:'저장했어요',!!error);if(!error){$('cuAmt').value='';$('cuNote').value='';loadSupport()}};

/* 후원 보고 */
async function loadReports(){const {data}=await DB.from('support_reports').select('*').order('month',{ascending:false}).order('id',{ascending:false});
 $('rpList').innerHTML=(data||[]).map(r=>`<div style="border-bottom:1px solid var(--line);padding:10px 0"><b>${esc(r.month)} · ${esc(r.title)}</b> <button class="btn sub" style="margin:0 0 0 8px;padding:3px 10px" data-id="${r.id}">삭제</button><div class="mute" style="white-space:pre-wrap">${esc(r.body||'')}</div><div class="thumbs">${(r.image_urls||[]).map(u=>`<a href="${esc(u)}" target="_blank"><img src="${esc(u)}"></a>`).join('')}</div></div>`).join('')||'<p class="mute">아직 없어요</p>';
 $('rpList').querySelectorAll('button').forEach(b=>b.onclick=async()=>{if(!confirm('이 보고를 지울까요?'))return;await DB.from('support_reports').delete().eq('id',b.dataset.id);loadReports()})}
$('rpSave').onclick=async()=>{const m=$('rpMonth').value,t=$('rpTitle').value.trim();if(!m||!t){msg('rpMsg','월과 제목을 넣어 주세요',1);return}
 try{const urls=[];for(const f of [...$('rpFiles').files])urls.push(await upload(f,'reports'));const {error}=await DB.from('support_reports').insert({month:m,title:t,body:$('rpBody').value.trim()||null,image_urls:urls});if(error)throw error;
  msg('rpMsg','올렸어요');$('rpTitle').value='';$('rpBody').value='';$('rpFiles').value='';loadReports()}catch(e){msg('rpMsg','실패: '+e.message,1)}};

/* 방문 통계 */
async function loadStats(){const K=[['visit','방문자'],['new','처음 온 방문자'],['enter','광장 입장'],['chapel','예배당 입장'],['gate_go','첫 화면 모금 누름'],['fund_open','희망버스 안내 열람'],['fund_go','희망버스 모금 페이지 이동'],['donate_open','후원 안내 열람'],['acct_copy','계좌 복사'],['apply_open','후원 공고 신청 안내'],['apply_go','신청서로 이동'],['mural_open','벽화 열람'],['shop_open','쇼핑몰 안내 열람'],['shop_go','쇼핑몰 이동']];
 const day=n=>new Date(Date.now()+9*3600e3-n*864e5).toISOString().slice(0,10),{data,error}=await DB.from('stat_daily').select('day,kind,n').gte('day',day(89)).limit(5000);
 if(error){$('stTop').innerHTML='<p class="err">불러오지 못했어요: '+esc(error.message)+'</p>';return}
 const M={};data.forEach(r=>{(M[r.day]=M[r.day]||{})[r.kind]=r.n});const sum=(k,a,b)=>{let s=0;for(let i=a;i<b;i++)s+=((M[day(i)]||{})[k]||0);return s},f=n=>n.toLocaleString('ko-KR');
 const v=sum('visit',0,30),fo=sum('fund_open',0,30)+sum('donate_open',0,30),go=sum('gate_go',0,30)+sum('fund_go',0,30);
 $('stTop').innerHTML=[['오늘 방문자',f(sum('visit',0,1))+'명'],['최근 7일',f(sum('visit',0,7))+'명'],['최근 30일',f(v)+'명'],['30일 후원·모금 안내 열람',f(fo)+'번'],['30일 모금 페이지 이동',f(go)+'번'+(v?' <span class="mute">방문자 100명당 '+(go/v*100).toFixed(1)+'번</span>':'')],['30일 계좌 복사',f(sum('acct_copy',0,30))+'번']].map(([a,b])=>`<div><span class="mute">${a}</span><b>${b}</b></div>`).join('');
 $('stSum').innerHTML='<tr><th>항목</th><th>오늘</th><th>어제</th><th>최근 7일</th><th>그 전 7일</th><th>최근 30일</th><th>최근 90일</th></tr>'+K.map(([k,t])=>`<tr><td>${t}</td>${[[0,1],[1,2],[0,7],[7,14],[0,30],[0,90]].map(([a,b])=>`<td>${f(sum(k,a,b))}</td>`).join('')}</tr>`).join('');
 $('stDay').innerHTML='<tr><th>날짜</th>'+K.map(([,t])=>`<th>${t}</th>`).join('')+'</tr>'+Array.from({length:30},(_,i)=>`<tr><td style="white-space:nowrap">${day(i).slice(5).replace('-','/')}</td>${K.map(([k])=>`<td>${f((M[day(i)]||{})[k]||0)}</td>`).join('')}</tr>`).join('')}

/* 사진 벽 */
async function loadPhotos(){for(const [st,id] of [['pending','phWait'],['approved','phOn']]){const {data,error}=await DB.from('booth_photos').select('id,img,created_at').eq('status',st).order('id',{ascending:st==='pending'}).limit(60);const box=$(id);box.innerHTML='';if(error||!data||!data.length){box.innerHTML='<p class="mute">'+(error?'불러오지 못했어요':'사진이 없어요')+'</p>';continue}
 data.forEach(r=>{if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.img))return;const f=document.createElement('figure'),i=document.createElement('img');i.src=r.img;f.append(i);const d=document.createElement('div');d.className='mute';d.textContent=new Date(r.created_at).toLocaleString('ko-KR');f.append(d);
  const b=(t,c,fn)=>{const q=document.createElement('button');q.className='btn '+c;q.textContent=t;q.onclick=async()=>{q.disabled=true;const {error}=await fn();if(error)alert('실패: '+error.message);loadPhotos()};f.append(q)};
  b(st==='pending'?'걸기':'내리기',st==='pending'?'':'sub',()=>DB.from('booth_photos').update({status:st==='pending'?'approved':'pending'}).eq('id',r.id));b('지우기','red',async()=>confirm('이 사진을 완전히 지울까요?')?DB.from('booth_photos').delete().eq('id',r.id):{});box.append(f)})}}

start();
