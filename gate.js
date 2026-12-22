/* 첫 화면 모금 소개 + 방문 세기 */
(()=>{const $=i=>document.getElementById(i),C=window.CENTER_CONTENT||{},t=new Date(Date.now()+9*3600e3).toISOString().slice(0,10),L=Array.isArray(C.ad)?C.ad:[],f=L.find(a=>a&&a.gate&&(!a.starts||t>=a.starts)&&(!a.ends||t<=a.ends)&&/^https:\/\/[^\s"'<>]+$/.test(a.link||''));
if(f){$('gfT').textContent=f.gate;$('gfD').textContent=(f.gateSub||'')+(f.ends?' · '+(+f.ends.slice(5,7))+'월 '+(+f.ends.slice(8))+'일까지':'');$('gFund').href=f.link;$('gFund').hidden=false;$('gfN').hidden=false;$('gFund').addEventListener('click',()=>DSD_STAT('gate_go'))}
$('nGo').addEventListener('click',e=>{const k=e.currentTarget.dataset.k;if(k)DSD_STAT(k+'_go')});
try{const K='dsd.seen',last=localStorage.getItem(K);if(!window.DSD_DB||localStorage.getItem('dsd.nostat')==='1')return;if(!last)DSD_STAT('new');if(last!==t){localStorage.setItem(K,t);DSD_STAT('visit')}}catch(e){}})();
