/* 방문 세기 · 안내 창 이동 세기 */
(()=>{const $=i=>document.getElementById(i),t=new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
$('nGo').addEventListener('click',e=>{const k=e.currentTarget.dataset.k;if(k)DSD_STAT(k+'_go')});
try{const K='dsd.seen',last=localStorage.getItem(K);if(!window.DSD_DB||localStorage.getItem('dsd.nostat')==='1')return;if(!last)DSD_STAT('new');if(last!==t){localStorage.setItem(K,t);DSD_STAT('visit')}}catch(e){}})();
