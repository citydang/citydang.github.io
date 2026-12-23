/* 도심당 · 첫 화면 — 3D를 불러오는 동안에도 양을 고르고 [들어가기]를 눌러 둘 수 있어요.
   다녀간 적이 있으면 묻지 않고 바로 들어가요. 다 불러오면 app.js가 이어받아요 */
/* 글꼴은 화면을 막지 않게 따로 받고, 다 받으면 간판 글씨를 다시 그려요 */
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=Gowun+Dodum&display=swap';const p=new Promise(r=>{l.onload=l.onerror=r});document.head.append(l);window.DSD_FONTS=f=>p.then(()=>{if(document.fonts){f();setTimeout(()=>document.fonts.ready.then(f),60)}})}
(()=>{const $=i=>document.getElementById(i),g=$('gate'),b=$('enter'),w=$('wools'),G=window.DSD_GO={want:false,ready:false};
const get=k=>{try{return JSON.parse(localStorage.getItem('chapel.'+k))}catch(e){return null}};
const mark=v=>w.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w===v));
const cur=get('wool');if(cur)mark(cur);
w.addEventListener('click',e=>{const q=e.target.closest('button');if(!q||G.ready)return;mark(q.dataset.w);try{localStorage.setItem('chapel.wool',JSON.stringify(q.dataset.w))}catch(e){}});
b.addEventListener('click',()=>{if(G.ready)return;G.want=true;b.textContent='광장을 여는 중이에요…'});
if((get('stats')||{}).last){G.want=true;g.classList.add('quick')}
/* 오래 걸리거나 막히면 첫 화면을 그대로 보여 줘요 */
setTimeout(()=>{if(!G.ready)g.classList.remove('quick')},15000);
/* 다시 올 때 빨리 열리게 파일을 이 기기에 담아 둬요 (주소에 버전이 적힌 파일만) */
if(location.hostname==='citydang.github.io'&&navigator.serviceWorker)addEventListener('load',()=>setTimeout(()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),4000));
})();
