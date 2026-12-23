/* 도심당 · 다른 창을 보고 있어도 접속이 끊기지 않게, 화면과 따로 신호 시간을 재요 */
let t=0;addEventListener('message',e=>{if(e.data&&e.data.event==='start'){clearInterval(t);t=setInterval(()=>postMessage({event:'keepAlive'}),e.data.interval)}});
