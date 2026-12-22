const b=(window.CENTER_CONTENT||{}).business||{},L=[['상호','name'],['대표자','ceo'],['사업자등록번호','bizNo'],['통신판매업 신고번호','salesNo'],['주소','address'],['연락처','phone']];
document.getElementById('biz').innerHTML=L.map(([k,v])=>'<tr><td>'+k+'</td><td>'+(b[v]?String(b[v]).replace(/[<>&]/g,''):'준비 중')+'</td></tr>').join('');
