/* Haevichi Figma redesign – local, fictional reservation simulation.
   No network submission, payment, account service, or email delivery. */
(() => {
  'use strict';
  const app=document.querySelector('main[data-page]'),root=document.querySelector('#hd-dialog-root');
  if(!app)return;
  const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>Array.from(e.querySelectorAll(s));
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>Number(n).toLocaleString('ko-KR')+'원';
  const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const datePlus=(v,n)=>{const d=new Date(v+'T12:00:00');d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const dateLabel=s=>String(s||'').replaceAll('-','.');
  const nights=(a,b)=>Math.max(1,Math.round((Date.parse(b)-Date.parse(a))/86400000));
  const initial=()=>({search:{property:'hotel',checkin:datePlus(today(),1),checkout:datePlus(today(),3),guests:[{adults:2,children:0}],promo:''},compare:[],room:null,plan:null,bookingMode:null,guest:null,booking:null,bookings:[],loggedIn:false});
  let state=initial();
  try{const raw=JSON.parse(sessionStorage.getItem('haevichi-demo-v1')||'null');if(raw)state={...state,...raw,search:{...state.search,...raw.search}}}catch{}
  if(!Array.isArray(state.bookings))state.bookings=[];if(state.booking&&!state.bookings.some(b=>b.ref===state.booking.ref))state.bookings.push(state.booking);
  const q=new URLSearchParams(location.search), page=app.dataset.page;
  const portfolioPreview=q.get('portfolioPreview')==='1';
  let previewSeed=false;
  const save=()=>{if(previewSeed)return;try{sessionStorage.setItem('haevichi-demo-v1',JSON.stringify(state))}catch{}};
  const assets='images/figma/';
  const propNames={hotel:'Haevichi Hotel Jeju',resort:'Haevichi Resort Jeju',rolling:'Rollinghills Hotel'};
  const roomData=[
    ['superior','수페리어','Superior','47338362cc6d2e55.png','킹 베드 / 세미더블 2개 택1','빌리지뷰',2,3,'46.8㎡',232000],
    ['deluxe','디럭스','Deluxe','30965388852e536d.png','킹 베드 / 세미더블 2개 택1','시사이드뷰',2,3,'46.8㎡',296000],
    ['executive','이그제큐티브','Executive','dd612d9dbef41dd6.png','킹 베드 / 세미더블 2개 택1','오션프론트뷰',2,3,'46.8㎡',338000],
    ['ondol','온돌','Ondol','4f4564d3be06b874.png','온돌바닥','빌리지뷰',2,3,'46.8㎡',392200],
    ['ocean','오션 스위트','Ocean Suite','c988ae30aa3200d2.png','킹 베드 1개','오션뷰',2,3,'93.0㎡',480550],
    ['king','킹 스위트','King Suite','b1a5ba07c81a2311.png','킹 베드 1개','오션뷰 / 빌리지뷰',2,3,'93.0㎡',520000],
    ['family','패밀리 스위트','Family Suite','b15734fcc89b93b8.png','킹 베드 + 더블 베드','오션뷰 / 빌리지뷰',4,5,'93.0㎡',620550],
    ['ondol-suite','온돌 스위트','Ondol Suite','61c7c70ba9075c8f.png','온돌바닥','빌리지뷰',4,5,'93.0㎡',620550],
    ['royal','해비치 / 로얄 스위트','Haevichi Royal Suite','0a45cb6fc3d1bc89.png','킹 베드 1개 + 세미더블 2개','오션뷰',4,5,'188.0㎡',null],
    ['presidential','프레지덴셜 스위트','Presidential Suite','85d361653ee681a4.png','킹 베드 + 더블 베드 2개','전망 문의',4,6,'317.0㎡',null],
    ['honors','아니스지 스페이스','Honors Space','0b4f44240b72751a.png','킹 베드 + 더블 베드 2개 + 소파 베드','객실 타입별 상이',4,6,'317.0㎡',null]
  ].map(([id,name,en,img,bed,view,base,max,area,price])=>({id,name,en,img:assets+img,bed,view,base,max,area,price,property:'hotel'}));
  // Room facts: original design and official resort room pages, brochure and FAQ.
  // Areas are supply/gross areas where published; uncertain fields use a regular inquiry label.
  const resortData=[
    ['junior','주니어 스위트','Junior Suite','standard_suite1.png','킹 베드 2개','오션뷰 / 빌리지뷰',2,4,'106.0㎡ (공급)',240000],
    ['resort-ocean','오션 스위트','Ocean Suite','standard_suite2.png','킹 베드 3개','오션뷰',4,6,'427.7㎡ (공급)',320000],
    ['palm','팜 스위트','Palm Suite','standard_suite3.png','킹 베드 3개','오션뷰',4,6,'325.6㎡ (공급)',340000],
    ['junior-terrace','주니어 스위트 테라스','Junior Suite Terrace','premium_suite1.png','킹 베드 2개','오션뷰 · 테라스',2,4,'106.0㎡ (공급)',360000],
    ['classic','클래식 스위트','Classic Suite','premium_suite2.png','킹 베드 2개 / 온돌방 2개','오션뷰 / 빌리지뷰',4,6,'106.0㎡ (공급)',380000],
    ['grand','그랜드 스위트','Grand Suite','premium_suite3.png','킹 베드 1개 + 온돌방','오션뷰 / 빌리지뷰',4,6,'106.0㎡ (공급)',440000],
    ['stone','시그니처 돌 스위트','Signature Dol Suite','signature_suite1.png','더블 베드 1개','오션뷰',2,4,'106.0㎡ (공급)',480000],
    ['wind','시그니처 바람 스위트','Signature Baram Suite','signature_suite2.png','더블 베드 2개','빌리지뷰',2,4,'106.0㎡ (공급)',480000],
    ['sunset','시그니처 노을 스위트','Signature Noeul Suite','signature_suite3.png','더블 베드 1개','오션뷰',2,4,'162.0㎡ (공급)',480000],
    ['master','마스터 스위트','Master Suite','special_suiteroom1.png','킹 베드 2개','오션뷰 / 빌리지뷰',4,6,'162.0㎡ (공급)',null]
  ].map(([id,name,en,img,bed,view,base,max,area,price])=>({id,name,en,img:'images/resortoverview_section/'+img,bed,view,base,max,area,price,property:'resort',example:true}));
  const all=[...roomData,...resortData], getRoom=id=>all.find(r=>r.id===id);
  state.compare=Array.isArray(state.compare)?[...new Set(state.compare)].filter(id=>getRoom(id)).slice(0,3):[];
  const totals=(s=state.search)=>({rooms:s.guests.length,adults:s.guests.reduce((n,g)=>n+Number(g.adults),0),children:s.guests.reduce((n,g)=>n+Number(g.children),0)});
  const validSearch=s=>s&&propNames[s.property]&&s.checkin>=today()&&s.checkout>s.checkin&&nights(s.checkin,s.checkout)<=30&&Array.isArray(s.guests)&&s.guests.length>=1&&s.guests.length<=4&&s.guests.every(g=>g.adults>=1&&g.adults<=4&&g.children>=0&&g.children<=5&&g.adults+g.children<=6);
  if(!validSearch(state.search)){state.search=initial().search;save()}
  if(page==='reservation'&&q.has('checkin')&&q.has('checkout')){
    let guests=state.search.guests;try{if(q.has('guests'))guests=JSON.parse(q.get('guests'))}catch{}
    const fromURL={property:q.get('property')||state.search.property,checkin:q.get('checkin'),checkout:q.get('checkout'),guests,promo:q.get('promo')||''};
    if(validSearch(fromURL)){state.search=fromURL;save()}
  }
  if(q.has('property')&&propNames[q.get('property')]){state.search.property=q.get('property');save()}
  if(q.has('room')&&getRoom(q.get('room'))){const r=getRoom(q.get('room'));state.room=r.id;state.search.property=r.property;save()}
  const selected=()=>getRoom(state.room)||roomData[0];
  const byProperty=()=>all.filter(r=>r.property===state.search.property);
  const adultLimit=r=>r.property==='resort'&&['stone','sunset'].includes(r.id)?2:Math.min(r.max,4);
  const fit=r=>state.search.guests.every(g=>g.adults+g.children<=r.max&&g.adults<=adultLimit(r));
  const safeURL=(name,query={})=>name+'?'+new URLSearchParams({...query,v:'20261225m'});
  const go=(name,params={})=>{save();location.href=safeURL(name,params)};
  const primary=(label,attrs='')=>'<button class="hd-btn" type="button" '+attrs+'>'+esc(label)+'</button>';
  const outline=(label,attrs='')=>'<button class="hd-btn outline" type="button" '+attrs+'>'+esc(label)+'</button>';
  const link=(label,url,cl='hd-btn')=>'<a class="'+cl+'" href="'+esc(url)+'">'+esc(label)+'</a>';
  const title=(en,ko)=>'<div class="hd-page-title"><h2>'+esc(en)+'</h2><p>'+esc(ko)+'</p></div>';
  const membership=()=>'<section class="hd-membership"><div class="hd-container"><div><h2>Haevichi Membership</h2><p>해비치 멤버십과 함께 특별한 혜택을 경험해 보세요.</p>'+link('멤버십혜택 자세히보기　→','membership.html','hd-btn outline small')+'</div><div class="hd-membership-images"><div class="hd-membership-card"><img src="'+assets+'0240127b09f9866d.webp" alt="Rolling Hills 멤버십" loading="eager"></div><div class="hd-membership-card hd-membership-genesis"><img src="'+assets+'f3a2d3260ce01aa4.webp" alt="Haevichi Genesis 멤버십" loading="eager"></div></div></div></section>';
  let toastTimer;
  function toast(msg){const t=$('.hd-toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3300)}
  let openedRoom=q.get('plan')==='1'?state.room:null, packageMode=q.get('mode')==='package', trayCollapsed=false, roomGallery=0, myTab='reservations', historyFilter='all';
  const planOptions=r=>{
    const base=r.price||0;
    return [
      {id:'room-only',name:'스탠다드타입 '+r.name+' (Room only)',price:base,tag:'비회원가'},
      {id:'member',name:'스탠다드타입 '+r.name+' (Room only)',price:Math.round(base*.878/100)*100,tag:'회원가'},
      {id:'breakfast',name:'Room+Breakfast',price:base+46400,tag:'비회원가'},
      {id:'member-breakfast',name:'Room+Breakfast',price:Math.max(0,base+26000),tag:'회원가'},
      {id:'draw-grow',name:'Room+[키즈프로그램] Draw & Grow',price:base+68400,tag:'패키지'}
    ];
  };
  const activePlan=()=>planOptions(selected()).find(p=>p.id===state.plan)||planOptions(selected())[0];
  const totalPrice=()=>Math.round(activePlan().price*nights(state.search.checkin,state.search.checkout)*totals().rooms*(state.guest?.discount?0.95:1));
  const occupancy=r=>r.base+'인 (최대 '+r.max+'인'+(r.property==='resort'&&['stone','sunset'].includes(r.id)?' · 성인 최대 2인':'')+')';
  const spec=r=>'<dl class="hd-spec"><dt>침대타입</dt><dd>'+esc(r.bed)+'</dd><dt>객실전망</dt><dd>'+esc(r.view)+'</dd><dt>기준인원</dt><dd>'+esc(occupancy(r))+'</dd><dt>객실면적</dt><dd>'+esc(r.area)+'</dd></dl>';
  function roomCard(r){
    const count=state.compare.includes(r.id);
    return '<article class="hd-room-card" data-room="'+r.id+'"><div class="hd-room-row"><div class="hd-room-img"><a class="hd-room-image-link" href="'+safeURL('room-detail.html',{room:r.id})+'"><img src="'+r.img+'" alt="'+esc(r.name)+' 객실" loading="lazy"></a><button type="button" class="hd-compare-toggle" data-action="compare-toggle" data-room-id="'+r.id+'" aria-pressed="'+count+'">⌕ 객실비교</button></div><div class="hd-room-info"><h3><a href="'+safeURL('room-detail.html',{room:r.id})+'">'+esc(r.name)+'</a></h3>'+spec(r)+'<div class="hd-price-row"><div><small>'+(!fit(r)?'인원 조건 확인':'1박기준')+'</small><strong>'+(r.price==null?'전화문의':money(r.price)+'~')+'</strong></div>'+primary(r.price==null?'문의하기':'예약하기','data-action="'+(r.price==null?'contact':'room-rates')+'" data-room-id="'+r.id+'"'+(!fit(r)&&r.price!==null?' disabled':''))+'</div></div></div>'+(openedRoom===r.id?ratePanel(r):'')+'</article>';
  }
  function ratePanel(r){
    if(r.price==null)return '';
    return '<section class="hd-rate-panel" aria-label="'+esc(r.name)+' 상품 선택">'+planOptions(r).map(p=>'<div class="hd-rate-row"><div><p>'+esc(p.name)+'</p>'+(p.id.includes('breakfast')||p.id==='draw-grow'?'<small>상품 옵션</small>':'')+'</div><div><span class="hd-rate-label">'+esc(p.tag)+'</span><strong>'+money(p.price)+'</strong></div><button type="button" data-action="plan" data-room-id="'+r.id+'" data-plan="'+p.id+'">선택</button></div>').join('')+'</section>';
  }
  function renderTray(){
    $('.hd-compare-tray',app)?.remove();
    const rooms=state.compare.map(getRoom).filter(Boolean);
    if(!rooms.length)return;
    const inDetail=page==='room';const tray=document.createElement(inDetail?'div':'aside');tray.className='hd-compare-tray'+(inDetail?' hd-detail-tray':'');if(inDetail)tray.setAttribute('role','group');tray.setAttribute('aria-label','객실 비교');
    if(inDetail){tray.innerHTML='<h3>객실 비교 <span>'+rooms.length+'/3</span></h3><ul class="hd-detail-compare-list">'+rooms.map(x=>'<li><span>'+esc(x.name)+' <small>'+(x.property==='hotel'?'호텔':'리조트')+'</small></span><button type="button" data-action="compare-toggle" data-room-id="'+x.id+'" aria-label="'+esc(x.name)+' 비교에서 삭제">×</button></li>').join('')+'</ul>'+primary('객실비교하기','data-action="compare-open"'+(rooms.length<2?' disabled':''))+link('다른 객실 찾기',safeURL('reservation.html',{property:selected().property}),'hd-btn outline small');$('.hd-book-panel',app)?.append(tray);return;}
    tray.innerHTML='<h3>객실 비교 <span>'+rooms.length+'/3</span></h3>'+(trayCollapsed?'':Array.from({length:3},(_,i)=>rooms[i]?'<div class="hd-compare-slot"><img src="'+rooms[i].img+'" alt=""><p>'+esc(rooms[i].name)+' <small>'+ (rooms[i].property==='hotel'?'호텔':'리조트')+'</small></p><button type="button" data-action="compare-toggle" data-room-id="'+rooms[i].id+'" aria-label="'+esc(rooms[i].name)+' 비교에서 삭제">×</button></div>':'<div class="hd-compare-slot"><span class="hd-demo-note">비교할 객실 추가</span></div>').join('')+primary('객실비교하기','data-action="compare-open"'+(rooms.length<2?' disabled':''))+(page==='room'?link('다른 객실 찾기',safeURL('reservation.html',{property:selected().property}),'hd-btn outline small'):''))+'<button type="button" class="hd-tray-collapse" data-action="tray">'+(trayCollapsed?'펼치기 ↓':'접기 ↑')+'</button>';app.append(tray)
  }
  function renderReservation(){
    const t=totals(),rows=byProperty();
    app.innerHTML=title('Reservation','객실예약')+'<section class="hd-container"><ul class="hd-tabs" role="tablist" aria-label="숙소 유형"><li><button role="tab" data-action="property" data-value="hotel" aria-selected="'+(state.search.property==='hotel')+'">Hotel</button></li><li><button role="tab" data-action="property" data-value="resort" aria-selected="'+(state.search.property==='resort')+'">Resort</button></li></ul><div class="hd-search-summary"><span>'+esc(propNames[state.search.property])+' · '+dateLabel(state.search.checkin)+' – '+dateLabel(state.search.checkout)+' · 객실 '+t.rooms+' / 성인 '+t.adults+' / 어린이 '+t.children+'</span><button type="button" data-action="search">조건 변경</button></div><p class="hd-demo-note">표시된 요금은 예시이며 실제 예약·결제는 진행되지 않습니다.</p><div class="hd-choice-row"><button type="button" data-action="mode" data-value="room" aria-pressed="'+!packageMode+'">객실별</button><button type="button" data-action="mode" data-value="package" aria-pressed="'+packageMode+'">상품별(패키지옵션)</button></div><div class="hd-room-list">'+(rows.length?rows.map(r=>roomCard(r)).join(''):'<div class="hd-empty-state">'+(state.search.property==='rolling'?'롤링힐스 호텔은 공식 사이트에서 객실을 확인할 수 있습니다.<br><a class="hd-btn" href="https://www.haevichi.com/rollinghills/ko" target="_blank" rel="noopener noreferrer">롤링힐스 호텔 객실 안내</a><br>':'선택한 숙소의 객실 정보가 없습니다.<br>')+outline('다른 숙소 선택','data-action="search"')+'</div>')+'</div></section>'+membership();
    if(packageMode){for(const r of rows.filter(r=>r.price!==null)){const card=$('[data-room="'+r.id+'"]',app);if(!$('.hd-rate-panel',card))card.insertAdjacentHTML('beforeend',ratePanel(r))}}
    renderTray()
  }
  function renderCompare(){
    const rs=state.compare.map(getRoom).filter(Boolean);
    if(rs.length<2){app.innerHTML=title('Reservation','객실 비교')+'<section class="hd-container"><div class="hd-empty-state">비교할 객실을 두 개 이상 선택해 주세요.<br>'+link('객실 목록','reservation.html')+'</div></section>';return}
    const row=(label,fn)=>'<tr><th scope="row">'+label+'</th>'+rs.map(r=>'<td>'+fn(r)+'</td>').join('')+'</tr>';
    app.innerHTML=title('Reservation','객실 비교')+'<section class="hd-container"><div class="hd-search-summary"><a href="reservation.html">← 객실 목록</a><span>'+rs.length+'/3 객실</span></div><table class="hd-compare-table"><caption>선택한 객실의 전망, 침대, 인원과 금액을 한눈에 비교하세요.</caption><thead><tr><th scope="col">객실</th>'+rs.map(r=>'<th scope="col"><a href="'+safeURL('room-detail.html',{room:r.id})+'"><img src="'+r.img+'" alt="'+esc(r.name)+'"><strong>'+esc(r.name)+'</strong></a></th>').join('')+'</tr></thead><tbody>'+row('숙소',r=>r.property==='hotel'?'호텔':'리조트')+row('침대타입',r=>esc(r.bed))+row('객실전망',r=>esc(r.view))+row('기준인원',r=>occupancy(r))+row('객실면적',r=>esc(r.area))+row('1박 기준',r=>r.price===null?'전화문의':money(r.price))+row('예약',r=>r.price===null?primary('문의하기','data-action="contact" data-contact-type="room"'):!fit(r)?'<p class="hd-compare-mismatch">인원 조건 확인</p>'+outline('조건 변경','data-action="search"'):link('예약하기',safeURL('reservation.html',{room:r.id,plan:1})))+'</tbody></table><div class="hd-dual-actions">'+link('객실 추가','reservation.html','hd-btn outline')+'</div></section>'+membership()
  }
  function renderRoom(){
    const r=selected(),t=totals();
    const detailHero=id=>id==='honors'?assets+'0b4f44240b72751a.png':'images/room-detail/'+id+'.webp';
    const detailPhotos=[assets+'6bca1f86eecc17db.png',detailHero('ocean'),assets+'651d5d58a49b9717.png'];
    const photos=r.id==='ocean'?[r.img,...detailPhotos]:[detailHero(r.id)];
    roomGallery=Math.min(roomGallery,photos.length-1);
    app.innerHTML='<section class="hd-room-detail-title"><p class="hd-eyebrow">'+(r.property==='hotel'?'HAEVICHI HOTEL · JEJU':'HAEVICHI RESORT · JEJU')+'</p><h2>'+esc(r.en)+'</h2><h3>'+esc(r.name)+'</h3><p>'+(r.id==='ocean'?'하늘과 맞닿은 바다 풍경이 펼쳐지는 욕조와 편안한 침실에서 여유로운 휴식을 누려보세요.':'제주의 편안한 휴식 공간을 사진과 객실 정보로 확인해 보세요.')+'</p></section><div class="hd-container"><section class="hd-gallery" aria-label="객실 사진"><div class="hd-gallery-stage"><img class="hd-gallery-main" src="'+photos[roomGallery]+'" alt="'+esc(r.name)+' 객실 사진 '+(roomGallery+1)+'">'+(photos.length>1?'<button class="hd-gallery-prev" data-action="gallery" data-value="'+((roomGallery+photos.length-1)%photos.length)+'" aria-label="이전 사진">‹</button><button class="hd-gallery-next" data-action="gallery" data-value="'+((roomGallery+1)%photos.length)+'" aria-label="다음 사진">›</button>':'')+'</div>'+(photos.length>1?'<div class="hd-gallery-thumbs" aria-label="객실 사진 선택">'+photos.map((p,i)=>'<button type="button" data-action="gallery" data-value="'+i+'" aria-pressed="'+(i===roomGallery)+'"><img src="'+p+'" alt="객실 사진 '+(i+1)+' 보기" loading="lazy"></button>').join('')+'</div>':'')+'</section><dl class="hd-room-summary">'+[['침대 타입',r.bed],['객실전망',r.view],['기준인원',occupancy(r)],['객실 면적',r.area]].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><div class="hd-room-detail-layout"><div><section class="hd-info-panel"><h3>이용안내</h3><div class="hd-service-box"><p>윈터가든(실내외 수영장, 피트니스 클럽) 무료 이용</p><p>체크인/체크아웃<br>· 체크인 15시, 체크아웃 12시</p><p>Extra Bed 및 인원 추가<br>· 기준: '+esc(occupancy(r))+'<br>· 추가 인원은 객실별 안내를 확인해 주세요.</p><p>룸 서비스　<a href="dining.html" style="text-decoration:underline">메뉴보기</a></p></div></section><section class="hd-info-panel"><h3>어메니티</h3><div class="hd-floor-tabs" aria-label="어메니티 분류">'+['침실/거실','욕실','미니바','시설'].map((n,i)=>'<button data-action="amenity" data-value="'+i+'" aria-pressed="'+(i===0)+'">'+n+'</button>').join('')+'</div><p id="hd-amenities">DVD Player　　TV　　개인금고<br>전화기　　실내용 슬리퍼　　거위털 이불 및 베개</p></section>'+(r.id==='ocean'?'<section class="hd-info-panel"><h3>객실평면도</h3><img src="'+assets+'f3e786fffd6e8e2a.webp" alt="오션 스위트 객실 평면도"><p class="hd-demo-note">※ 객실 구조 및 배치는 객실별로 상이할 수 있습니다.</p></section>':'')+'</div><aside class="hd-book-panel"><h3>'+(r.price===null?'<strong>객실 요금 문의</strong>':'KRW <strong>'+r.price.toLocaleString('ko-KR')+'</strong> <small>/ 박</small>')+'</h3><div class="hd-record"><div><dt>체크인</dt><dd>'+dateLabel(state.search.checkin)+'</dd></div><div><dt>체크아웃</dt><dd>'+dateLabel(state.search.checkout)+'</dd></div><div><dt>객실/인원</dt><dd>객실 '+t.rooms+' / 성인 '+t.adults+' / 어린이 '+t.children+'</dd></div></div>'+outline('조건 변경','data-action="search"')+(r.price===null?primary('문의하기','data-action="contact" data-contact-type="room"'):primary('이 객실로 예약하기','data-action="room-book" data-room-id="'+r.id+'"'))+outline(state.compare.includes(r.id)?'비교 목록에 담김':'비교 목록에 담기','data-detail-compare data-action="compare-toggle" data-room-id="'+r.id+'" aria-pressed="'+state.compare.includes(r.id)+'"')+'</aside></div><section class="hd-info-panel"><h3>이용규정</h3><div class="hd-notice-box">예약 취소 및 노쇼 규정은 상품별 이용 조건을 확인해 주세요.</div></section><section class="hd-info-panel"><h3>다른 객실 둘러보기</h3><div class="hd-other-rooms">'+all.filter(x=>x.property===r.property&&x.id!==r.id).map(x=>'<a href="'+safeURL('room-detail.html',{room:x.id})+'"><img loading="lazy" src="'+x.img+'" alt="'+esc(x.name)+'"><strong>'+esc(x.name)+'</strong><p>'+esc(x.area)+' · '+esc(x.view)+'</p></a>').join('')+'</div></section></div>'+membership();renderTray()
  }
  function field(label,name,placeholder,type='text',value='',required=true){return '<label class="hd-field"><span class="hd-label">'+label+(required?' <span class="hd-required">*</span>':'')+'</span><input name="'+name+'" type="'+type+'" placeholder="'+esc(placeholder)+'" value="'+esc(value)+'" '+(required?'required':'')+' autocomplete="off"></label>'}
  function bookSummary(){
    const r=selected(),p=activePlan(),t=totals();
    return '<aside class="hd-book-summary"><h3>예약객실</h3><img src="'+r.img+'" alt="'+esc(r.name)+'"><h4>'+esc(p.name)+'</h4><p>객실 타입 : '+esc(r.name)+'<br>투숙 기간 : '+dateLabel(state.search.checkin)+' ~ '+dateLabel(state.search.checkout)+' · '+nights(state.search.checkin,state.search.checkout)+' Nights<br>객실 '+t.rooms+' · 성인 '+t.adults+' · 어린이 '+t.children+'</p><div class="total"><span>최종금액</span><strong id="hd-total">'+money(totalPrice())+'</strong></div></aside>'
  }
  function renderGuest(){
    if(!state.room||!state.plan||selected().price===null){
      if(!portfolioPreview){go('reservation.html');return}
      previewSeed=true;state.room='superior';state.plan='room-only';state.bookingMode='guest';state.guest=null;state.search={...initial().search};
    }
    if(state.bookingMode==='member'&&!state.loggedIn){go('login.html',{tab:'member',next:'reservation'});return}
    if(state.bookingMode!=='member'){state.bookingMode='guest';state.plan=guestPlanId(state.plan);save()}
    const g=state.guest||{},domains=['naver.com','gmail.com','daum.net','hanmail.net','example.com','직접 입력'],terms=['이용 약관 동의','개인정보 수집 및 이용 동의','취소 규정 및 고지 동의','마케팅 정보 활용 및 광고성 정보 수신을 위한 개인정보 이용 동의'],termNotes=['체험 예약 과정에서 실제 숙박 계약이 체결되지 않습니다.','입력 정보는 현재 브라우저에서 처리되며 외부로 전송되지 않습니다.','체험 예약과 취소는 실제 예약에 영향을 주지 않습니다.','마케팅 정보 수신에 실제 동의하거나 광고가 발송되지 않습니다.'];
    app.innerHTML=title('Reservation','객실예약')+'<div class="hd-container"><div class="hd-form-layout"><form id="hd-guest-form"><section class="hd-form-section"><h3>예약자 정보</h3><p class="hd-demo-note">실제 개인정보를 입력하지 마세요. 입력 내용은 외부로 전송되지 않습니다.</p><button type="button" class="hd-btn outline small" data-action="fill-demo">예시 정보 입력</button><div class="hd-form-grid" style="margin-top:20px">'+field('Family Name(성)','family','Hong','text',g.family)+field('First Name(이름)','first','Gildong','text',g.first)+'</div></section><section class="hd-form-section">'+field('휴대폰 번호','phone','숫자만 입력해주세요','tel',g.phone)+'</section><section class="hd-form-section"><label class="hd-label" for="hd-email-user">이메일 <span class="hd-required">*</span></label><div class="hd-field-row"><div class="hd-field"><input name="emailUser" id="hd-email-user" placeholder="이메일 아이디" required value="'+esc(g.emailUser)+'"></div><span>@</span><div class="hd-field"><select name="domain" aria-label="이메일 도메인">'+domains.map(d=>'<option '+(g.domain===d?'selected':'')+'>'+d+'</option>').join('')+'</select></div></div><div class="hd-field" id="hd-custom-domain" '+(g.domain==='직접 입력'?'':'hidden')+'><input name="customDomain" aria-label="직접 입력 도메인" placeholder="example.com" value="'+esc(g.customDomain)+'"></div></section><section class="hd-form-section"><h3>도착 예정시간</h3><p class="hd-form-note">도착예정시간을 선택해주세요.</p><label class="hd-field"><select name="arrival" aria-label="도착 예정시간"><option value="">선택 안함</option>'+Array.from({length:10},(_,i)=>i+14).map(h=>'<option '+(g.arrival===h+':00'?'selected':'')+'>'+h+':00</option>').join('')+'</select></label></section><section class="hd-form-section"><label class="hd-field"><span class="hd-label">요청 사항</span><textarea name="requests" placeholder="객실 투숙 시 원하시는 요청사항을 기재해 주세요.">'+esc(g.requests)+'</textarea></label></section><section class="hd-form-section"><label class="hd-label" for="hd-promo">프로모션코드</label><div class="hd-field-row"><div class="hd-field"><input id="hd-promo" name="promo" placeholder="프로모션코드 입력" value="'+esc(g.promo||state.search.promo)+'"></div><button class="hd-btn outline" type="button" data-action="promo">쿠폰적용</button></div><p id="hd-promo-status" class="hd-form-note">'+(g.discount?'쿠폰 5% 적용':'프로모션 코드: HAEVICHI5')+'</p></section><section class="hd-form-section"><h3>결제방식</h3><div class="hd-radio-row"><label><input type="radio" name="payment" value="선결제" '+(g.payment==='후불결제'?'':'checked')+'>선결제</label><label><input type="radio" name="payment" value="후불결제" '+(g.payment==='후불결제'?'checked':'')+'>후불결제</label></div><div class="hd-notice-box">· 실제 결제는 진행되지 않습니다.</div></section><section class="hd-form-section"><h3>이용조건</h3><div class="hd-consent"><label><input type="checkbox" id="hd-all-terms">전체 동의</label>'+terms.map((t,i)=>'<details><summary><span class="'+(i<3?'hd-required':'')+'">['+(i<3?'필수':'선택')+']</span> '+t+'</summary><p>'+esc(termNotes[i])+'</p></details>').join('')+'</div><div class="hd-consent-list">'+terms.map((t,i)=>'<label><input type="checkbox" name="terms" value="'+i+'" '+(i<3?'required':'')+' '+(g.terms?.includes(String(i))?'checked':'')+'><span class="'+(i<3?'hd-required':'')+'">['+(i<3?'필수':'선택')+']</span> '+t+'</label>').join('')+'</div></section><section class="hd-policy"><strong>[취소규정안내]</strong><p>1. 비수기<br>체크인 4일 전: 위약금 없음 · 3일 전: 30% · 2일 전: 50%<br>2. 성수기 (7/17 – 8/16)<br>체크인 6일 전: 위약금 없음 · 실제 규정은 공고된 약관을 확인해 주세요.</p></section><div class="hd-form-actions"><button type="submit" class="hd-btn">예약 정보 확인</button></div></form>'+bookSummary()+'</div></div>';
    if(innerWidth<=1024){const form=$('#hd-guest-form');const summary=$('.hd-book-summary');form.insertBefore(summary,$('.hd-form-actions',form))}
    bindGuest();
  }
  function collectGuest(){
    const f=$('#hd-guest-form'),d=new FormData(f),g=Object.fromEntries(d);g.terms=d.getAll('terms');g.discount=!!state.guest?.discount&&String(g.promo||'').trim().toUpperCase()==='HAEVICHI5';return g
  }
  function bindGuest(){
    const f=$('#hd-guest-form');$('input[name=promo]',f).addEventListener('input',()=>{if(state.guest?.discount&&String($('input[name=promo]',f).value).trim().toUpperCase()!=='HAEVICHI5'){state.guest.discount=false;save();$('#hd-total').textContent=money(totalPrice());$('#hd-promo-status').textContent='쿠폰이 변경되었습니다. 다시 적용해 주세요.';}});const sync=()=>{$('#hd-all-terms').checked=$$('input[name=terms]',f).every(x=>x.checked)};
    $('#hd-all-terms').addEventListener('change',e=>{$$('input[name=terms]',f).forEach(c=>c.checked=e.target.checked)});
    $$('input[name=terms]',f).forEach(c=>c.addEventListener('change',sync));sync();
    $('select[name=domain]',f).addEventListener('change',e=>{const custom=$('#hd-custom-domain');custom.hidden=e.target.value!=='직접 입력';$('input',custom).required=!custom.hidden});
    f.addEventListener('submit',e=>{e.preventDefault();const g=collectGuest();if(!/^\d{9,11}$/.test(g.phone.replace(/\D/g,''))){toast('휴대폰 번호를 확인해 주세요.');$('input[name=phone]',f).focus();return}if(g.domain==='직접 입력'&&!/^\S+\.\S+$/.test(g.customDomain||'')){toast('이메일 도메인을 확인해 주세요.');return}previewSeed=false;state.guest=g;go('reservation-confirm.html')});
  }
  const record=rows=>'<dl class="hd-record">'+rows.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
  function pendingRows(){const t=totals(),r=selected(),p=activePlan(),g=state.guest||{};return [['숙소',propNames[r.property]],['객실',r.name+' 룸'],['선택 상품',p.name+' · '+p.tag],['예약 방식',state.bookingMode==='member'?'회원':'비회원'],['체크인',dateLabel(state.search.checkin)],['체크아웃',dateLabel(state.search.checkout)],['투숙 인원','성인 '+t.adults+'명 · 어린이 '+t.children+'명 · 객실 '+t.rooms+'개'],['숙박 기간',nights(state.search.checkin,state.search.checkout)+'박'],['1박 객실 요금',money(p.price)],...(g.discount?[['프로모션','5% 할인']]:[]),['결제 방식',g.payment||'선결제'],['최종 금액',money(totalPrice())+' (세금 포함)']]}
  function bookedRows(b){return [['예약 번호',b.ref],['객실',b.roomName+' 룸'],['체크인',dateLabel(b.checkin)],['체크아웃',dateLabel(b.checkout)],['투숙 인원','성인 '+b.adults+'명 · 어린이 '+b.children+'명'+(b.rooms>1?' · 객실 '+b.rooms+'개':'')]]}
  function renderConfirm(){
    if(!state.guest||!state.plan){go('reservation.html');return}
    app.innerHTML='<section class="hd-confirm-wrap"><p class="hd-eyebrow">Reservation</p><h2>예약 정보 확인</h2><p>예약을 완료하기 전에 선택한 내용을 확인해 주세요.</p>'+record(pendingRows())+'<div class="hd-dual-actions">'+link('정보 수정　→','reservation-guest.html','hd-btn outline')+primary('예약 확정','data-action="confirm"')+'</div></section>'
  }
  function renderComplete(){
    const example=portfolioPreview&&!state.booking;
    const b=state.booking||(example?{ref:'DEMO-2026',roomName:'오션 스위트',checkin:datePlus(today(),1),checkout:datePlus(today(),3),adults:2,children:0,nights:2,bookingMode:'guest',payment:'선결제',total:961100}:null);
    if(!b){go('reservation.html');return}
    app.innerHTML='<section class="hd-complete-wrap"><div class="hd-complete-check" aria-hidden="true">✓</div><h2>예약이 완료되었습니다</h2><p>'+(example?'포트폴리오 화면 예시 · 실제 예약 및 이메일 발송은 하지 않습니다.':'실제 예약 및 이메일 발송은 이루어지지 않습니다.')+'</p><div class="hd-ref"><span>예약 번호</span><strong>'+esc(b.ref)+'</strong></div>'+record([['객실',b.roomName+' 룸'],['체크인',dateLabel(b.checkin)+' 15:00~'],['체크아웃',dateLabel(b.checkout)+' ~12:00'],['투숙 인원','성인 '+b.adults+'명 · 어린이 '+b.children+'명 · '+b.nights+'박'],['예약 방식',b.bookingMode==='member'?'회원':'비회원'],['결제 방식',b.payment],['최종 금액',money(b.total)+' (세금 포함)']])+'<div class="hd-notice-box">· '+(example?'예시 예약번호입니다. 실제 체험 예약은 객실 선택부터 진행해 주세요.':'예약 내역은 현재 브라우저에서 확인할 수 있습니다.')+'</div><div class="hd-dual-actions">'+link('예약조회','login.html?tab=guest')+link('홈화면으로','index.html')+'</div></section>'
  }
  function renderHistory(){
    const b=(q.has('ref')?state.bookings.find(x=>x.ref===q.get('ref')):state.booking);
    app.innerHTML='<section class="hd-confirm-wrap"><p class="hd-eyebrow">Reservation</p><h2>예약 내역</h2><p>객실 및 투숙 일정을 확인할 수 있습니다.</p>'+(b?record([...bookedRows(b),['예약 방식',b.bookingMode==='member'?'회원':'비회원'],['결제 방식',b.payment||'선결제'],['최종 금액',money(b.total)+' (세금 포함)'],['예약 상태',b.cancelled?'예약취소':'예약확정']]):'<div class="hd-empty-state">조회할 예약 내역이 없습니다.</div>')+'<div class="hd-dual-actions">'+link('다시 조회　→','login.html?tab=guest','hd-btn outline')+link('홈으로','index.html')+'</div></section>'
  }
  function renderLogin(tab=q.get('tab')||'member'){
    if(!['member','membership','guest'].includes(tab))tab='member';
    const member=tab==='member',guest=tab==='guest', b=state.booking;
    document.querySelectorAll('.hd-bottom-nav a').forEach(a=>{const href=a.getAttribute('href'); if(href==='./login.html?tab=guest'||href==='./login.html'){if((guest&&href.endsWith('?tab=guest'))||(!guest&&href==='./login.html'&&!state.loggedIn))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}});
    app.innerHTML='<section class="hd-login"><h2>로그인</h2><ul class="hd-tabs" role="tablist" aria-label="로그인 방법">'+[['member','회원'],['membership','회원권'],['guest','비회원(예약조회)']].map(([v,n])=>'<li><button role="tab" data-action="login-tab" data-value="'+v+'" aria-selected="'+(tab===v)+'">'+n+'</button></li>').join('')+'</ul><form id="hd-login-form" data-login-type="'+tab+'">'+(guest?field('예약번호','ref','예약번호를 입력하세요','text','')+field('예약자명','name','예약자명을 입력하세요','text','')+field('휴대폰번호','phone','숫자만 입력하세요','tel','')+ (b?outline('최근 예약 정보 입력','data-action="fill-lookup"'):'')+ '<button type="submit" class="hd-btn">예약조회</button>'+outline('회원으로 로그인','data-action="login-tab" data-value="member"'):field(member?'아이디':'회원권 번호','id',member?'아이디를 입력하세요':'번호를 입력하세요','text','')+field('비밀번호','password','비밀번호를 입력하세요','password','')+(member?'<label class="hd-check"><input type="checkbox"> 아이디 저장</label>':'')+'<button type="submit" class="hd-btn">로그인</button>'+('<button type="button" class="hd-demo-login" data-action="demo-login">체험 계정으로 로그인</button>')+'<div class="hd-login-links">'+(member?'<button type="button" disabled>회원가입</button><span>|</span><button type="button" disabled>아이디 찾기</button><span>|</span>':'')+'<button type="button" disabled>'+(member?'비밀번호 찾기':'회원권 비밀번호 찾기')+'</button></div>'+(member?'<div class="hd-social-separator">간편 로그인</div><div class="hd-social"><button type="button" class="naver" data-action="demo-login" aria-label="네이버 로그인 체험"><img src="'+assets+'79ece50da32801ef.svg" alt=""></button><button type="button" class="kakao" data-action="demo-login" aria-label="카카오 로그인 체험"><img src="'+assets+'38712d1b6c7ada79.svg" alt=""></button><button type="button" data-action="demo-login" aria-label="구글 로그인 체험"><img src="'+assets+'9b99117c26f65e22.svg" alt=""></button></div>':''))+'<p class="hd-demo-note">실제 계정이나 비밀번호를 입력하지 마세요.</p></form></section>';
    $('#hd-login-form').addEventListener('submit',e=>{
      e.preventDefault();const f=new FormData(e.target);
      if(guest){const match=state.bookings.find(x=>x.ref.toLowerCase()===String(f.get('ref')).trim().toLowerCase()&&x.name.replace(/\s/g,'')===String(f.get('name')).replace(/\s/g,'')&&x.phoneLast===String(f.get('phone')).replace(/\D/g,'').slice(-4));if(!match){toast('입력하신 정보와 일치하는 예약 내역이 없습니다.');return}state.booking=match;go('reservation-history.html',{ref:match.ref})}
      else finishLogin()
    })
  }
  function renderMy(){
    const b=state.booking;
    const tabs=[['reservations','예약확인'],['inquiries','나의 문의 내역'],['sns','SNS 로그인 연동'],['profile','나의 정보관리'],['membership','유료 멤버십']];
    let content='';
    if(myTab==='reservations'){
      const visible=state.bookings.filter(x=>historyFilter==='all'||historyFilter==='confirmed'&&!x.cancelled||historyFilter==='cancelled'&&x.cancelled);
      const cancel=x=>outline('예약취소','data-action="cancel-booking" data-ref="'+esc(x.ref)+'"'+(x.cancelled?' disabled':''));
      const history=x=>safeURL('reservation-history.html',{ref:x.ref});
      content='<h4 class="hd-my-list-title">객실예약 내역</h4><ul class="hd-demo-note"><li>· 예약번호를 클릭하시면 상세한 정보를 확인 하실 수 있습니다.</li><li>· 현재 브라우저의 예약 내역만 표시됩니다.</li><li>· 실제 예약·결제는 진행되지 않습니다.</li></ul><div class="hd-filter"><label for="hd-history-filter">조회</label><select id="hd-history-filter"><option value="all">전체</option><option value="confirmed" '+(historyFilter==='confirmed'?'selected':'')+'>예약확정</option><option value="cancelled" '+(historyFilter==='cancelled'?'selected':'')+'>예약취소</option></select></div><table><thead><tr><th>번호</th><th>분류</th><th>예약번호</th><th>투숙기간</th><th>예약상태</th><th>예약취소</th></tr></thead><tbody>'+visible.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>객실</td><td><a href="'+history(x)+'">'+esc(x.ref)+'</a></td><td>'+dateLabel(x.checkin)+' – '+dateLabel(x.checkout)+'</td><td>'+(x.cancelled?'예약취소':'예약확정')+'</td><td>'+cancel(x)+'</td></tr>').join('')+'</tbody></table>'+visible.map(x=>'<article class="hd-mobile-record"><h4>'+esc(x.roomName)+' 룸 <span>'+(x.cancelled?'예약취소':'예약확정')+'</span></h4><dl><dt>예약번호</dt><dd><a href="'+history(x)+'">'+esc(x.ref)+'</a></dd><dt>투숙기간</dt><dd>'+dateLabel(x.checkin)+' – '+dateLabel(x.checkout)+'</dd></dl><p>성인 '+x.adults+'명 · 어린이 '+x.children+'명</p>'+cancel(x)+'</article>').join('')+(!visible.length?'<p class="hd-empty">예약내역이 없습니다.</p>':'');
    }else if(myTab==='membership')content='<div class="hd-empty-state">멤버십 혜택을 확인해 보세요.<br>'+link('멤버십','membership.html')+'</div>';
    else if(myTab==='profile')content='<div class="hd-empty-state">등록된 개인정보가 없습니다.<br>'+outline('로그아웃','data-action="logout"')+'</div>';
    else content='<div class="hd-empty-state">'+(myTab==='sns'?'연동된 SNS 계정이 없습니다.':'등록된 문의 내역이 없습니다.')+'</div>';
    app.innerHTML='<section class="hd-my hd-container"><h2>MY PAGE</h2><h3><strong>고객</strong> 님 환영합니다!</h3><div class="hd-my-tabs" role="tablist">'+tabs.map(([v,n])=>'<button role="tab" data-action="my-tab" data-value="'+v+'" aria-selected="'+(myTab===v)+'"'+(v==='sns'?' disabled':'')+'>'+n+'</button>').join('')+'</div>'+content+'</section>';
    $('#hd-history-filter')?.addEventListener('change',e=>{historyFilter=e.target.value;renderMy()});
  }
  const conciergeHero=assets+'a995d40c6fbc6e29.webp';
  const serviceHero=()=>'<div class="hd-service-hero" style="background-image:linear-gradient(#0002,#0002),url('+conciergeHero+')"><h2>CONCIERGE</h2></div>';
  const serviceNavigation=()=>'<nav class="hae-category-nav" aria-label="컨시어지 상세 메뉴"><ul>'+[['concierge','Floor Guide','concierge.html'],['happy','Happy Service','happy-service.html'],['luggage','Luggage Storage','luggage-storage.html'],['bike','Bike Rental Service','bike-rental.html']].map(([key,label,url])=>'<li>'+(page===key?'<span aria-current="page">'+label+'</span>':'<a href="'+url+'?v=20261225k">'+label+'</a>')+'</li>').join('')+'</ul></nav>';
  const serviceCards=[
    ['Happy Service','호텔을 찾으시는 임산부와 어린이들을 위해 대여서비스를 운영하고 있습니다.','happy-service.html'],
    ['Luggage Storage','벨 데스크에서 짐 보관 서비스를 실시하고 있습니다. 체크인 전 또는 체크인 후, 짐을 보관하시고 편안한 여행을 즐겨보세요.','luggage-storage.html'],
    ['Bike Rental Service','제주의 풍경을 가장 가까이에서 즐기실 수 있도록 자전거 대여 서비스를 운영하고 있습니다.','bike-rental.html']
  ];
  const contactCards=[['대표(익스프레스)','064-780-8100',''],['객실 예약문의','064-780-8000','rsvn@haevichi.com'],['행사/단체 문의','064-780-8524','sales@haevichi.com'],['해비치 멤버십 문의','02-6270-7045','membership@haevichi.com']];
  const stats=rows=>'<div class="hd-service-stats">'+rows.map(([ico, label,sub])=>'<div class="hd-service-stat"><i><img src="'+assets+ico+'" alt=""></i><div><strong>'+esc(label)+'</strong>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div></div>').join('')+'</div>';
  const serviceButtons=()=>'<div class="hd-service-buttons">'+outline('공유하기','data-action="share"')+primary('문의하기','data-action="contact"')+'</div>';
  function renderConcierge(){
    app.innerHTML=serviceHero()+'<section class="hd-service-content hd-container">'+serviceNavigation()+'<h2 class="hd-service-title">CONCIERGE</h2><p class="hd-service-desc">해비치 호텔 &amp; 리조트의 층별 정보를 안내해 드립니다.</p><div class="hd-floor-tabs" aria-label="층별 정보">'+['B1F','1F','2–8F','9F'].map((n,i)=>'<button type="button" data-action="floor" data-value="'+i+'" aria-pressed="'+(i===0)+'"'+(i>0?' disabled':'')+'>'+n+'</button>').join('')+'</div><h3 class="hd-service-section-title">Floor Guide</h3><div id="hd-floor-view"><img class="hd-floor-img" src="'+assets+'8d948ee1cc4b0610.webp" alt="해비치 층별 안내도"></div><h3 class="hd-service-section-title">Service</h3><div class="hd-concierge-cards">'+serviceCards.map(([n,d,l])=>'<article><h3>'+n+'</h3><p>'+d+'</p>'+link('대여/이용정보　→',l,'hd-btn outline small')+'</article>').join('')+'</div><h3 class="hd-service-section-title">Contacts</h3><div class="hd-concierge-cards">'+contactCards.map(([n,t,e])=>'<article><h3>'+n+'</h3>'+(e?'<a href="mailto:'+e+'">'+e+'</a>':'')+'<a href="tel:'+t.replaceAll('-','')+'">'+t+'</a></article>').join('')+'</div>'+serviceButtons()+'</section>'
  }
  function renderHappy(){
    app.innerHTML=serviceHero()+'<section class="hd-service-content hd-container">'+serviceNavigation()+'<h2 class="hd-service-title">Happy Service</h2><p class="hd-service-desc">호텔을 찾으시는 임산부와 어린이들을 위해 대여서비스를 운영하고 있습니다.</p><img class="hd-service-photo" src="'+assets+'71ea6acd0d3bcb32.webp" alt="해피 키즈 렌탈 서비스 유모차">'+stats([['9aba587652e9382f.svg','상시 운영 서비스','운영 안내'],['956f49747c1f7009.svg','064-780-8100','문의'],['ab3b2da04a7757b4.svg','무료 (일부 유료)','가격 안내']])+'<h3 class="hd-service-section-title">서비스 안내</h3><div class="hd-service-box hd-service-grid"><div><h3>해피 키즈 렌탈 서비스 <small style="color:#1a5fa1">※ 제한된 수량으로 조기마감 될 수 있습니다.</small></h3><strong>무료 대여 용품</strong><ul>'+['유아용 침대 (12개월까지 가능)','젖병 소독기','보틀 워머','유모차','유아용 욕조','유아용 변기 커버','침대 가드','유아용 발판','가습기','공기청정기','제습기','어린이용 슬리퍼'].map(n=>'<li>'+n+'</li>').join('')+'</ul></div><div><h3>유모차 대여 조건</h3><p>적정 기준 : 0~36개월, 몸무게는 15kg까지 가능<br>이용 범위 : 호텔&amp;리조트 야외 구역까지 제한</p><h3 style="margin-top:24px">대여 용품</h3><p>태블릿 PC　1일　KRW 10,000 대여 (현장 대여)<br>자전거　3시간　KRW 5,000 대여 (현장 대여)</p></div></div><img class="hd-service-photo" src="'+assets+'f169b0fc8b0aa338.webp" alt="임산부를 위한 해피 맘 서비스" loading="lazy"><h3 class="hd-service-section-title" style="margin-top:140px">서비스 안내</h3><div class="hd-service-box"><h3>해피 맘 렌탈 서비스 <small style="color:#1a5fa1">※ 제한된 수량으로 조기마감 될 수 있습니다.</small></h3><strong>무료 대여 용품</strong><ul><li>드림지니 임산부 바디필로우</li><li>가습기</li><li>공기청정기</li><li>요가매트</li></ul></div><div class="hd-service-rules"><strong>이용규정</strong>제한된 수량으로 조기마감 될 수 있음<br>자전거는 현장 상황 및 기상 악화 시 이용이 제한될 수 있음<br>사전 예약 불가 용품 : 태블릿 PC / 자전거<br>분실 및 파손 시 책임비용 발생</div>'+serviceButtons()+'</section>'
  }
  function renderBike(){
    app.innerHTML=serviceHero()+'<section class="hd-service-content hd-container">'+serviceNavigation()+'<h2 class="hd-service-title">Bike Rental Service</h2><p class="hd-service-desc">제주의 풍경을 가장 가까이에서 즐기실 수 있도록 자전거 대여 서비스를 운영하고 있습니다.</p><img class="hd-service-photo" src="'+assets+'e94ad7801204afbd.webp" alt="해비치 자전거 대여 서비스">'+stats([['bebe384934d108bc.svg','09:00–18:00','운영 시간'],['921d8e81ebf7391c.svg','헬멧 착용 필수','자세한 내용은 안전규정 참고'],['ab3b2da04a7757b4.svg','5,000원','자전거 1대 요금']])+'<h3 class="hd-service-section-title">서비스 안내</h3><div class="hd-service-box"><h3>자전거 대여</h3><p>시간<br>09:00–18:00<br><br>장소<br>호텔 컨시어지 데스크 또는 호텔 도어데스크<br><br>대상<br>호텔&amp;리조트 투숙객<br><br>이용 시간<br>최대 3시간<br><br>요금<br>5,000원 / 자전거 1대</p></div><div class="hd-service-rules"><strong>이용규정</strong>헬멧 착용 필수 (미착용 시 대여 불가)<br>이용 시간 초과 시 추가 요금 5,000원 부과<br>상해 및 파손 보험 미가입<br>자전거 파손 및 분실 시 배상 비용 발생<br>이용 중 발생한 민·형사상 책임은 임차인 본인 부담<br>2인용·네발·영유아용 자전거 미구비<br>안전 보호구 및 자물쇠 대여 가능<br>기상 악화 시 안전을 위해 대여가 제한될 수 있습니다.</div>'+serviceButtons()+'</section>'
  }
  function renderLuggage(){app.innerHTML=serviceHero()+'<section class="hd-service-content hd-container">'+serviceNavigation()+'<h2 class="hd-service-title">Luggage Storage</h2><p class="hd-service-desc">'+serviceCards[1][1]+'</p><div class="hd-service-box"><h3>짐 보관 서비스</h3><p>체크인 전·체크아웃 후 벨 데스크에서 짐 보관 안내를 확인해 주세요.</p><p class="hd-demo-note">상세 이용 조건은 호텔에 문의해 주세요.</p></div>'+serviceButtons()+'</section>'}
  function openDialog(title,html,bind){
    const prev=document.activeElement;root.replaceChildren();
    const d=document.createElement('dialog');d.className='hd-dialog';d.setAttribute('aria-label',title);d.innerHTML='<header class="hd-dialog-header"><h2>'+esc(title)+'</h2><button type="button" data-action="dialog-close" aria-label="닫기">×</button></header>'+html;root.append(d);d.showModal();d.addEventListener('close',()=>{d.remove();if(prev?.isConnected)prev.focus()});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});bind?.(d);return d
  }
  const guestPlanId=id=>id==='member'?'room-only':id==='member-breakfast'?'breakfast':id;
  const memberPlanId=id=>id==='room-only'?'member':id==='breakfast'?'member-breakfast':id;
  function openBookingMode(){
    const r=selected(),p=activePlan(),guest=planOptions(r).find(x=>x.id===guestPlanId(p.id))||p,member=planOptions(r).find(x=>x.id===memberPlanId(p.id))||p;
    const n=nights(state.search.checkin,state.search.checkout),t=totals();
    const quote=x=>money(x.price*n*t.rooms);
    const detail='<div class="hd-mode-summary"><img src="'+r.img+'" alt="'+esc(r.name)+'"><div><p>'+esc(r.property==='hotel'?'해비치 호텔 제주':'해비치 리조트 제주')+'</p><h3>'+esc(r.name)+'</h3><p>'+esc(p.name)+'</p><p>'+dateLabel(state.search.checkin)+' – '+dateLabel(state.search.checkout)+' · '+n+'박</p><p>객실 '+t.rooms+' / 성인 '+t.adults+' / 어린이 '+t.children+'</p><strong>선택 금액 '+quote(p)+'</strong></div></div>';
    const d=openDialog('예약 방식 선택',detail+'<div class="hd-mode-actions"><p>비회원 예약 예상 금액 <strong>'+quote(guest)+'</strong></p>'+primary('비회원으로 예약하기','data-action="booking-mode" data-value="guest"')+'<p>회원 예약 예상 금액 <strong>'+quote(member)+'</strong></p>'+primary('회원으로 예약하기','data-action="booking-mode" data-value="member"')+'</div>');d.classList.add('hd-booking-mode-dialog');
  }
  function finishLogin(){
    state.loggedIn=true;
    if(q.get('next')==='reservation'&&state.bookingMode==='member'&&state.room&&state.plan&&fit(selected()))go('reservation-guest.html');else go('mypage.html');
  }
  function openSearch(){
    const s=structuredClone(state.search);let count=s.guests.length;
    const d=openDialog('객실 / 인원 및 숙박 일정','<form class="hd-dialog-form" id="hd-search-form"><label class="hd-field"><span>호텔 / 리조트</span><select name="property">'+Object.entries(propNames).map(([k,v])=>'<option value="'+k+'" '+(s.property===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><div class="hd-form-grid"><label class="hd-field">체크인<input name="checkin" type="date" required min="'+today()+'" value="'+s.checkin+'"></label><label class="hd-field">체크아웃<input name="checkout" type="date" required min="'+datePlus(s.checkin,1)+'" value="'+s.checkout+'"></label></div><div class="hd-guest-counters"></div><button type="button" class="hd-btn outline small" id="hd-add-guest">객실추가 ＋</button><p class="hd-demo-note">객실당 최대 6명까지 선택할 수 있습니다. 객실 유형별 최대 인원이 적용됩니다.</p><label class="hd-field">프로모션 코드<input name="promo" value="'+esc(s.promo)+'" placeholder="프로모션 코드 입력"></label><button class="hd-btn" type="submit">검색하기</button></form>',d=>{
      const f=$('form',d),wrap=$('.hd-guest-counters',d);
      function draw(){wrap.innerHTML=s.guests.map((g,i)=>'<div class="hd-guest-counter"><strong>객실 '+(i+1)+(i>0?'<button type="button" class="hd-btn outline small" data-remove="'+i+'" aria-label="객실 '+(i+1)+' 삭제">삭제</button>':'')+'</strong><label>성인<select data-counter="adults" data-index="'+i+'">'+[1,2,3,4].map(n=>'<option '+(g.adults===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>어린이<select data-counter="children" data-index="'+i+'">'+[0,1,2,3,4,5].map(n=>'<option '+(g.children===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div>').join('');$('#hd-add-guest',d).disabled=s.guests.length>=4}
      draw();wrap.addEventListener('change',e=>{const x=e.target;if(!x.dataset.counter)return;const g=s.guests[+x.dataset.index],n=+x.value;if(x.dataset.counter==='adults'&&n+g.children>6){g.children=6-n;toast('객실당 최대 6명으로 조정했어요.')}else if(x.dataset.counter==='children'&&n+g.adults>6){toast('객실당 최대 6명까지 선택할 수 있어요.');draw();return}g[x.dataset.counter]=n;draw()});
      wrap.addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b){s.guests.splice(+b.dataset.remove,1);draw()}});
      $('#hd-add-guest',d).addEventListener('click',()=>{if(s.guests.length<4)s.guests.push({adults:2,children:0});draw()});
      $('input[name=checkin]',f).addEventListener('change',e=>{const out=$('input[name=checkout]',f);out.min=datePlus(e.target.value,1);if(out.value<=e.target.value)out.value=datePlus(e.target.value,1)});
      f.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(f));const next={...s,...data};if(!validSearch(next)){toast('체크인·체크아웃과 객실 인원을 확인해 주세요. 최대 30박까지 선택할 수 있습니다.');return}if(state.search.property!==next.property){state.room=null;state.plan=null;state.bookingMode=null}state.search=next;save();d.close();if(page==='reservation'){openedRoom=null;renderReservation()}else go('reservation.html')});
    });
    return d;
  }
  function confirmBooking(){
    if(!state.guest||!state.plan)return;
    const t=totals(),g=state.guest,r=selected();
    if(!validSearch(state.search)||!fit(r)){toast('현재 객실과 투숙 조건을 다시 확인해 주세요.');return}
    const ref='UR-'+state.search.checkin.slice(0,4)+'-'+String(Date.now()).slice(-6);
    state.booking={ref,roomId:r.id,roomName:r.name,checkin:state.search.checkin,checkout:state.search.checkout,nights:nights(state.search.checkin,state.search.checkout),...t,payment:g.payment||'선결제',bookingMode:state.bookingMode||'guest',planName:activePlan().name,total:totalPrice(),name:g.family+g.first,phoneLast:g.phone.replace(/\D/g,'').slice(-4),cancelled:false};
    // Only the data needed to verify a demo booking is retained; credentials/email/phone are not.
    state.bookings.push(state.booking);state.guest=null;save();go('reservation-complete.html');
  }
  function render(){
    switch(page){case 'reservation':renderReservation();break;case 'compare':renderCompare();break;case 'room':renderRoom();break;case 'guest':renderGuest();break;case 'confirm':renderConfirm();break;case 'complete':renderComplete();break;case 'history':renderHistory();break;case 'login':renderLogin();break;case 'my':renderMy();break;case 'concierge':renderConcierge();break;case 'happy':renderHappy();break;case 'bike':renderBike();break;case 'luggage':renderLuggage();break}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,v=b.dataset.value,r=getRoom(b.dataset.roomId);
    e.preventDefault();
    switch(a){
      case 'menu':{const menu=$('#hd-mobile-menu');menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden));b.setAttribute('aria-label',menu.hidden?'메뉴 열기':'메뉴 닫기');break}
      case 'language':break;
      case 'dialog-close':b.closest('dialog')?.close();break;
      case 'search':openSearch();break;
      case 'property':if(state.search.property!==v){state.search.property=v;state.room=null;state.plan=null;state.bookingMode=null;openedRoom=null;save();renderReservation()}break;
      case 'mode':packageMode=v==='package';openedRoom=null;renderReservation();break;
      case 'compare-toggle':if(!r)break;{const i=state.compare.indexOf(r.id);if(i>=0)state.compare.splice(i,1);else if(state.compare.length>=3){toast('최대 3개의 객실을 비교할 수 있어요.');break}else state.compare.push(r.id);save();$$('[data-action=compare-toggle][data-room-id="'+r.id+'"]',app).forEach(c=>{c.setAttribute('aria-pressed',String(state.compare.includes(r.id)));if(c.hasAttribute('data-detail-compare'))c.textContent=state.compare.includes(r.id)?'비교 목록에 담김':'비교 목록에 담기';});trayCollapsed=false;renderTray();break}
      case 'tray':trayCollapsed=!trayCollapsed;renderTray();break;
      case 'compare-open':if(state.compare.length>=2)go('room-compare.html');break;
      case 'room-rates':if(r){if(!fit(r)){toast('현재 선택한 인원이 객실의 수용 인원을 초과해요.');break}if(openedRoom===r.id){openedRoom=null;$('.hd-rate-panel',b.closest('article'))?.remove()}else{openedRoom=r.id;$$('.hd-rate-panel',app).forEach(p=>p.remove());b.closest('article').insertAdjacentHTML('beforeend',ratePanel(r));$('.hd-rate-panel',b.closest('article')).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'})}}break;
      case 'room-book':if(r){if(!fit(r)){toast('인원 조건을 변경해 주세요.');openSearch();break}state.room=r.id;go('reservation.html',{room:r.id,plan:1})}break;
      case 'plan':if(r&&fit(r)&&planOptions(r).some(p=>p.id===b.dataset.plan)){state.room=r.id;state.search.property=r.property;state.plan=b.dataset.plan;state.bookingMode=null;state.guest=null;save();openBookingMode()}else toast('투숙 인원 조건을 확인해 주세요.');break;
      case 'booking-mode':{if(!state.room||!state.plan||!fit(selected()))return;state.bookingMode=v==='member'?'member':'guest';state.plan=state.bookingMode==='guest'?guestPlanId(state.plan):memberPlanId(state.plan);save();b.closest('dialog')?.close();if(state.bookingMode==='member'&&!state.loggedIn)go('login.html',{tab:'member',next:'reservation'});else go('reservation-guest.html');break}
      case 'gallery':{const keyboard=b.matches(':focus-visible');roomGallery=Number(v);renderRoom();if(keyboard)document.querySelector('[data-action=gallery][data-value="'+roomGallery+'"]')?.focus({preventScroll:true});break}
      case 'amenity':$$('[data-action=amenity]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));$('#hd-amenities').textContent=['DVD Player　　TV　　개인금고　　전화기　　실내용 슬리퍼　　거위털 이불 및 베개','욕조　　샤워 시설　　헤어드라이어　　타월','미니바　　생수　　객실 내 냉장고','인터넷　　객실 냉난방　　이용 안내'][+v];break;
      case 'fill-demo':{const f=$('#hd-guest-form');$('input[name=family]',f).value='Hong';$('input[name=first]',f).value='Gildong';$('input[name=phone]',f).value='01000000000';$('input[name=emailUser]',f).value='demo';$('select[name=domain]',f).value='example.com';$('#hd-custom-domain').hidden=true;$('input[name=customDomain]',f).required=false;toast('예약자 정보가 입력되었습니다. 이용조건을 확인해 주세요.');break}
      case 'promo':{const g=collectGuest();state.guest=g;const valid=String(g.promo||'').trim().toUpperCase()==='HAEVICHI5';state.guest.discount=valid;save();$('#hd-total').textContent=money(totalPrice());$('#hd-promo-status').textContent=valid?'쿠폰 5% 적용':'사용할 수 없는 프로모션 코드입니다.';break}
      case 'confirm':confirmBooking();break;
      case 'login-tab':renderLogin(v);history.replaceState(null,'',safeURL('login.html',{tab:v,...(q.get('next')==='reservation'?{next:'reservation'}:{})}));break;
      case 'demo-login':finishLogin();break;
      case 'fill-lookup':{const f=$('#hd-login-form'),b=state.booking;if(!b)break;$('input[name=ref]',f).value=b.ref;$('input[name=name]',f).value=b.name;$('input[name=phone]',f).value='0100000'+b.phoneLast;break}
      case 'my-tab':myTab=v;renderMy();break;
      case 'logout':state.loggedIn=false;go('login.html');break;
      case 'cancel-booking':{const ref=b.dataset.ref||state.booking?.ref;openDialog('예약취소','<p>선택한 예약을 취소하시겠습니까?</p><div class="hd-dual-actions" style="margin-top:24px">'+outline('돌아가기','data-action="dialog-close"')+primary('예약취소','data-action="cancel-confirm" data-ref="'+esc(ref)+'"')+'</div>');break}
      case 'cancel-confirm':{const record=state.bookings.find(x=>x.ref===b.dataset.ref)||state.booking;if(record){record.cancelled=true;if(state.booking?.ref===record.ref)state.booking=record;save()}}b.closest('dialog')?.close();renderMy();toast('예약이 취소되었습니다.');break;
      case 'floor':if(v!=='0')return;break;
      case 'share':{const u=location.href;navigator.clipboard?.writeText(u).then(()=>toast('페이지 링크를 복사했어요.')).catch(()=>openDialog('링크 공유','<label class="hd-field">페이지 주소<input readonly value="'+esc(u)+'"></label>'));if(!navigator.clipboard)openDialog('링크 공유','<label class="hd-field">페이지 주소<input readonly value="'+esc(u)+'"></label>');break}
      case 'contact':{const room=b.dataset.contactType==='room'||Boolean(b.dataset.roomId)||page==='room'||page==='compare'||page==='reservation';const d=openDialog('문의 안내','<div class="hd-contact-body"><p>문의 전화는 호텔 운영 시간에 이용할 수 있습니다.</p><p class="hd-contact-number">'+(room?'객실 예약 문의: 064-780-8000':'서비스 문의: 064-780-8100')+'</p>'+primary('확인','data-action="dialog-close"')+'</div>');d.classList.add('hd-contact-dialog');break}
    }
  });
  render();
  if(page==='reservation'&&q.get('search')==='1'){
    q.delete('search');history.replaceState(null,'',safeURL('reservation.html',Object.fromEntries(q)));openSearch();
  }
  if(page==='reservation'&&q.get('plan')==='1'&&openedRoom){requestAnimationFrame(()=>document.querySelector('[data-room=\"'+openedRoom+'\"]')?.scrollIntoView({block:'start'}))}
})();
