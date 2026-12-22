const log=t=>{document.getElementById('log').textContent+=t+'\n'};
addEventListener('securitypolicyviolation',e=>log('위반 '+e.effectiveDirective+' '+e.blockedURI));
const C=window.CHAPEL_CONFIG,h={apikey:C.supabaseKey};
fetch(C.supabaseUrl+'/auth/v1/settings',{headers:h}).then(r=>log('서버 '+r.status)).catch(e=>log('서버 실패 '+e));
const ch=supabase.createClient(C.supabaseUrl,C.supabaseKey,{auth:{persistSession:false}}).channel('t-check');ch.subscribe(s=>log('실시간 '+s));
document.fonts.load('16px "Gowun Dodum"').then(f=>log('글꼴 '+f.length));
const a=new Audio('https://upload.wikimedia.org/wikipedia/commons/transcoded/2/21/Amazing_Grace_US_Marine_Band.ogg/Amazing_Grace_US_Marine_Band.ogg.mp3');a.oncanplay=()=>log('찬송가 재생 가능');a.onerror=()=>log('찬송가 실패');a.load();
const s=document.createElement('script');s.src='https://js.tosspayments.com/v2/standard';s.onload=()=>log('토스 준비됨');s.onerror=()=>log('토스 실패');document.head.appendChild(s);
document.getElementById('pay').onclick=async()=>{try{const p=TossPayments('test_ck_c19Gq4Nb1WUa7AZ6fwtn5lWiAGtI0ivsBY').payment({customerKey:TossPayments.ANONYMOUS});const b=location.origin+location.pathname;await p.requestPayment({method:'CARD',amount:{currency:'KRW',value:1000},orderId:'CHECK-'+Date.now(),orderName:'점검',successUrl:b,failUrl:b})}catch(e){log('결제 '+(e.code||e.message))}};
