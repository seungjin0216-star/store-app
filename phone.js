/* 📱 직원 폰 허용 · 접속 기록 (26-12-27) — 백석·원당 직원앱이 같이 씀 · 서버 = 사장앱 _phones.mjs
   ⚠️ 이 파일이 못 떠도 앱은 그대로 돕니다. 지금은 아무것도 막지 않습니다 (신청·기록만)
   ⚠️ 표는 이 폰에만 저장 · 보낼 때 pt 로 붙음 → 나중에 서버가 확인해 막음 */
(function(){
  const K='phonePass-'+STORE.code, api=(a,body)=>fetch(STORE.pushApi+'?a='+a,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(async r=>{ const j=await r.json(); if(!r.ok) throw new Error(j.error||r.status); return j; });
  const 이폰=(()=>{ const u=navigator.userAgent||''; return /iPhone/i.test(u)?'아이폰':/iPad/i.test(u)?'아이패드':/SM-|Galaxy|SamsungBrowser/i.test(u)?'갤럭시':/Android/i.test(u)?'안드로이드':'컴퓨터'; })();
  let P=null; try{ P=JSON.parse(localStorage.getItem(K)||'null'); }catch(e){}
  const 저장=()=>{ try{ localStorage.setItem(K,JSON.stringify(P)); }catch(e){} };
  const bar=document.createElement('div'); bar.id='phoneBar'; const 첫=$('#t-today')||$('#t-home'); 첫.before(bar);
  function 그리기(){
    const s=P&&P.state;
    bar.innerHTML = s==='ok'||!LIVE ? '' :
      s==='wait' ? `<div class="banner warn"><span class="em">⏳</span><div style="flex:1"><b>사장님 허용을 기다리는 중 · ${esc(P.no)}</b><span>사장님께 이 번호를 알려 주세요. 앱은 그대로 쓰면 됩니다</span></div></div>` :
      `<div class="banner warn"><span class="em">📱</span><div style="flex:1"><b>${s==='off'?'사용이 끊긴 폰입니다':'이 폰을 등록해 주세요'}</b><span>${s==='off'?'계속 쓰려면 다시 신청해 주세요':'처음 한 번만 하면 됩니다'}</span></div><button class="icon-btn on" id="phoneGo" style="align-self:center">신청</button></div>`;
  }
  window.폰표=()=>P&&P.token||undefined;
  let 마지막=0, 한일={};
  async function 알림주소(){ try{ const r=await navigator.serviceWorker.getRegistration(), s=r&&await r.pushManager.getSubscription(); return s?s.endpoint:undefined; }catch(e){ return undefined; } }   // 끊으면 매장 알림도 멈추게
  window.폰잇기=()=>알리기('link');
  async function 알리기(ev){ if(!LIVE||!P||!P.token) return;
    try{ const j=await api('phoneping',{token:P.token,ev,ep:await 알림주소()}); const 전=P.state; P.state=j.state==='none'?'off':j.state; if(j.no) P.no=j.no; 저장(); if(전!==P.state){ 그리기(); if(P.state==='ok') toast('✅ 이 폰이 허용됐습니다'); } }catch(e){} }
  const 이름표=b=>b.type==='food_order'||b.type==='cart_send'?'식자재 발주':b.type==='order'?'고기 발주':b.type==='stock'?'고기 입고':b.type==='holiday_add'?'휴무 넣기':
    b.action==='complete'?'마감 완료':b.action==='completeOpen'?'오픈 완료':b.action==='direct'?'금액 입력':b.action==='toggleMonthly'?'청소 체크':b.base64?'영수증 사진':'';
  window.폰일=b=>{ const n=이름표(b||{}); if(!n||Date.now()-(한일[n]||0)<10*60e3) return; 한일[n]=Date.now(); 알리기(n); };   // 같은 일은 10분에 한 번
  const 원래=API.post; API.post=function(url,body){ if(/script\.google\.com/.test(url)&&body){ 폰일(body); if(폰표()) body={...body,pt:폰표()}; } return 원래.call(API,url,body); };
  const 열림=()=>{ if(Date.now()-마지막<10*60e3) return; 마지막=Date.now(); 알리기('open'); };
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') 열림(); });
  setInterval(()=>{ if(document.visibilityState==='visible'&&P&&P.state==='wait') 알리기('open'); },20000);
  document.addEventListener('click',async e=>{
    if(e.target.closest('#phoneGo')) return openSheet(`<h2>📱 이 폰 등록</h2><p style="color:var(--muted);margin:6px 0 12px">사장님이 허용하면 계속 쓸 수 있습니다. 이 폰으로 앱을 연 시각과 발주·마감을 누른 시각이 사장님께 보입니다.</p>
      <input id="phoneName" maxlength="10" placeholder="이름" autocomplete="name" style="width:100%;font:inherit;font-size:17px;padding:14px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:inherit">
      <button class="big-btn" id="phoneSend">사용 신청</button><button class="link-btn" data-act="close">닫기</button>`);
    const b=e.target.closest('#phoneSend'); if(!b||b.disabled) return;
    const name=$('#phoneName').value.trim(); if(!name){ toast('이름을 적어 주세요'); return; }
    b.disabled=true; b.textContent='보내는 중…';
    try{ const j=await api('phonereq',{code:STORE.code,name,ua:이폰}); P={token:j.token,no:j.no,state:'wait'}; 저장(); 폰잇기(); closeSheet(); 그리기(); toast('신청했습니다'); window.scrollTo(0,0); }
    catch(er){ b.disabled=false; b.textContent='사용 신청'; toast(/Failed|Load|Network/i.test(er.message)?'인터넷이 끊겼습니다. 다시 눌러 주세요':er.message); }
  });
  그리기(); setTimeout(열림,2500);
})();
