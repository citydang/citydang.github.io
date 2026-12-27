/* 한끼양 · 마음 보내기 — 텃밭에서 키운 작물로 아이들에게 응원하는 마음을 보내요
   실제 음식이나 돈이 가는 것이 아니에요. 고른 작물·개수·정해진 말만 서버에 더해요 (supabase/heart.sql). 글을 직접 쓰지 않아서 나쁜 말이 섞일 수 없어요 */
(()=>{
const H=window.DSD_HEART={sum:null},$=i=>document.getElementById(i),K='chapel.heart',MAX=50;
const MSG=H.MSG=['오늘도 맛있게 먹어요','밥은 꼭 챙겨 먹어요','든든하게 먹고 힘내요','멀리서 응원하고 있어요'];
const num=n=>(+n||0).toLocaleString('ko-KR'),toast=s=>DSD.toast(s),mine=()=>{try{return Math.max(0,JSON.parse(localStorage.getItem(K)).n|0)}catch(e){return 0}},add=n=>{try{localStorage.setItem(K,JSON.stringify({n:mine()+n}))}catch(e){}};
/* 서버가 아직 준비되지 않았으면 작물을 쓰지 않고 알려 줘요 */
const rpc=async(f,p)=>{const db=window.DSD_DB;if(!db)return{off:true};try{const {data,error}=await db.rpc(f,p||{});if(error)return/PGRST202|42883|404/.test(error.code||'')||/could not find/i.test(error.message||'')?{off:true}:{err:String(error.message||'')};return{data}}catch(e){return{err:'NET'}}};
const css=document.createElement('style');css.textContent=`
.htt{text-align:center;padding:11px 12px;margin:0 0 10px;border:1px solid var(--gold);border-radius:14px;background:var(--card);color:var(--ink);font-size:14.5px;line-height:1.5}.htt b{display:block;font:700 25px "Gowun Batang",serif;color:var(--gold2);font-variant-numeric:tabular-nums}
.htm{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 12px}.htm button{min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:400 14.5px "Gowun Dodum",sans-serif;padding:6px 8px;word-break:keep-all}.htm .on{border:2px solid var(--gold);color:var(--gold2);font-weight:700}
`;document.head.appendChild(css);
let msg=0,busy=false;
const total=()=>{const e=$('htSum');if(!e)return;const s=H.sum;e.innerHTML=s==null?'아이들에게 보낼 작물을 골라 주세요':`<b>${num(s)}개</b>모두가 지금까지 보낸 마음이에요`};
H.load=async()=>{const r=await rpc('heart_total');if(r.data!=null&&!isNaN(r.data)){H.sum=+r.data;total()}return H.sum};
H.open=()=>{const F=DSD_FARM,ui=DSD_GARDEN.ui,c=F.crops(),C=DSD_GARDEN.CROPS,me=mine();
 ui.open({k:'gold'},ui.head('이삭')+F.tabs('heart')+`<div class="htt" id="htSum" role="status"></div><h4 class="gdh">함께 보낼 말</h4><div class="htm">${MSG.map((m,i)=>`<button type="button" data-m="${i}" aria-pressed="${i===msg}"${i===msg?' class="on"':''}>${m}</button>`).join('')}</div><h4 class="gdh">보낼 작물</h4>`+
  (c.length?`<div class="gdl ex">${c.map(q=>{const n=Math.min(MAX,q.n);return`<div><img alt="" src="${DSD_GARDEN.Y.icon(q.k)}"><span>${C[q.k].n} ${num(q.n)}개<small>한 번에 ${MAX}개까지 보내요</small></span><button type="button" data-h="${q.k}" data-n="${n}" aria-label="${C[q.k].n} ${n}개 마음 보내기">${n}개 보내기</button></div>`}).join('')}</div>`:'<p>아직 보낼 작물이 없어요. 텃밭에서 수확하면 여기에 모여요.</p>')+
  `<p>${me?`내가 보낸 마음 <b>${num(me)}개</b>. `:''}보낸 작물은 이삭으로 바꿀 수 없어요. 마음을 전하는 놀이라서 실제 음식이나 돈이 가지는 않아요. 실제 후원은 광장의 센터 안내에서 할 수 있어요.</p>`);
 const p=$('gdPop');F.bind();total();H.load();
 p.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{msg=+b.dataset.m;p.querySelectorAll('[data-m]').forEach(o=>{const on=o===b;o.classList.toggle('on',on);o.setAttribute('aria-pressed',on)})});
 p.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>send(b.dataset.h,+b.dataset.n))};
async function send(k,n){if(busy)return;const q=DSD_FARM.crops().find(o=>o.k===k);if(!q||q.n<n){H.open();return}busy=true;
 try{const r=await rpc('heart_send',{p_pid:DSD_RANK.id().id,p_crop:k,p_n:n,p_msg:msg});
  if(r.off){toast('마음 우체통을 준비하고 있어요. 작물은 그대로 있어요');return}
  if(r.err||r.data==null){toast(/SLOW_DOWN/.test(r.err||'')?'오늘 보낼 수 있는 만큼 모두 보냈어요. 내일 또 보내 주세요':'지금은 보내지 못했어요. 작물은 그대로 있어요');return}
  DSD_FARM.give(k,n);add(n);H.sum=+r.data;toast(`${DSD_GARDEN.CROPS[k].n} ${n}개에 마음을 담아 보냈어요`);if(window.DSD_SAVE)DSD_SAVE.got('harvest');
  if($('htSum')){const y=$('gdPop').scrollTop;H.open();$('gdPop').scrollTop=y}
 }finally{busy=false}}
})();
