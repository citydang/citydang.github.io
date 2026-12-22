/* 앱 속 브라우저(카카오톡·스레드·인스타 등)에서 아래로 끌어도 창이 닫히지 않게 하기 */
(()=>{const ua=navigator.userAgent;window.DSD_INAPP=/Barcelona|Threads/i.test(ua)?'스레드 앱':/Instagram/i.test(ua)?'인스타그램 앱':/KAKAOTALK/i.test(ua)?'카카오톡':/FBAN|FBAV/.test(ua)?'페이스북 앱':/NAVER\(inapp/i.test(ua)?'네이버 앱':/ Line\//i.test(ua)?'라인':'';
 /* 1) 페이지를 가운데(300)에 붙잡아 두기: 앱은 맨 위에 있을 때만 창을 내려요 */
 const root=document.documentElement,Y=300,typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
 if(navigator.maxTouchPoints>0&&window.top===window.self){root.classList.add('hold');
  const pin=()=>{if(!typing()&&Math.abs(window.scrollY-Y)>1)window.scrollTo(0,Y)};pin();
  ['load','pageshow','resize','orientationchange','scroll'].forEach(k=>window.addEventListener(k,pin,{passive:true}));document.addEventListener('touchstart',pin,{passive:true,capture:true});document.addEventListener('focusout',()=>setTimeout(pin,250));document.addEventListener('visibilitychange',pin);setTimeout(pin,400);setTimeout(pin,1500);
  /* 앱의 주소창이 접혔다 펴져도 끄는 동안에는 화면 크기를 바꾸지 않아요 */
  let touching=false,tm=0;const fit=()=>{if(touching)return;root.style.setProperty('--ah',innerHeight+'px')},later=()=>{clearTimeout(tm);tm=setTimeout(fit,180)};fit();
  document.addEventListener('touchstart',()=>{touching=true},{passive:true,capture:true});['touchend','touchcancel'].forEach(k=>document.addEventListener(k,e=>{if(!e.touches.length){touching=false;later()}},{passive:true,capture:true}));
  ['resize','orientationchange','pageshow'].forEach(k=>window.addEventListener(k,later))}
 /* 2) 끄는 동작은 스크롤되는 창 안에서만 쓰고, 그 밖에서는 앱으로 넘기지 않기 */
 let sx=0,sy=0,ax='';
 const room=(n,d,k)=>{for(let p=n;p&&p!==document.body&&p!==root;p=p.parentElement){const y=k==='y',max=y?p.scrollHeight-p.clientHeight:p.scrollWidth-p.clientWidth,at=y?p.scrollTop:p.scrollLeft;if(max<=1||!/auto|scroll/.test(getComputedStyle(p)[y?'overflowY':'overflowX']))continue;if(d>0?at>0:at<max-1)return true}return false};
 document.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;ax='';if(e.target.id==='scene'&&e.cancelable)e.preventDefault()},{passive:false});
 document.addEventListener('touchmove',e=>{if(!e.cancelable)return;const n=e.target;if(n.tagName==='CANVAS'||e.touches.length>1){e.preventDefault();return}
  if(n.type==='range')return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(!dx&&!dy)return;if(!ax)ax=Math.abs(dy)>=Math.abs(dx)?'y':'x';
  if(!room(n,ax==='y'?dy:dx,ax))e.preventDefault()},{passive:false});
})();
