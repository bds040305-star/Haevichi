/*예약바 팝업*/
//호텔/리조트 선택 팝업창
let selectHotelBtn = document.querySelector(".select-hotel a");//클릭할 영역
let selectDateBtn = document.querySelector(".select-date a");   // 체크인/체크아웃 클릭 영역

let roomPopup = document.querySelector('.room-popup');//객실/성인/어린이 열릴 팝업
let hotelPop = document.querySelector(".hotel-popup");//호텔/리조트 열릴 팝업
let datePop = document.querySelector(".date-popup");//날짜 선택 열릴 팝업

const addRoomBtn = document.querySelector('.add-room-btn');
const roomList = document.querySelector('.select-room-list');
const roomTemplate = roomList?.querySelector('.addRoom')?.cloneNode(true); // 객실1 원본을 깨끗한 상태로 미리 복제해서 보관
const roomCountDisplay = document.querySelector('.re-data.select-room span'); // 예약바에 표시되는 객실 수 (1 → 2)
const adultTotalDisplay = document.querySelector('.re-data.select-adult span'); // 예약바에 표시되는 성인 총 인원수
const childTotalDisplay = document.querySelector('.re-data.select-child span'); // 예약바에 표시되는 어린이 총 인원수
const bookBtn = document.querySelector('.reservation-wrap .re-right button'); // 예약바의 '예약하기' 버튼 (헤더/모바일메뉴의 동명 버튼과 구분)
const promoInput = document.querySelector('#promo-code'); // 프로모션 코드 입력 input
let roomCount = roomList ? roomList.querySelectorAll('.addRoom').length : 1;

// 객실, 성인, 어린이 타겟 영역 (각 영역 전체 클릭 또는 .re-data 클릭)
let roomTrigger = document.querySelector('.select-room')?.closest('div');
let adultTrigger = document.querySelector('.select-adult')?.closest('div');
let childTrigger = document.querySelector('.select-child')?.closest('div');

let closehotelBtn = hotelPop?.querySelector(".close-btn"); // 닫기 버튼
let closedateBtn = datePop?.querySelector(".close-btn"); // 닫기 버튼
let closeroomBtn = roomPopup?.querySelector('.close-btn');
// 팝업 내부 버튼

const selectBtn = roomPopup?.querySelector('.select-btn');
const dateSelectBtn = datePop?.querySelector(".select-btn"); // 날짜 팝업 선택완료 버튼
const hotelBtns = document.querySelectorAll(".hotel-popup .btn-list:first-of-type .popup-btn");
const selectCompleteBtn = hotelPop?.querySelector(".select-btn"); // 선택완료 버튼

const targetP = document.querySelector(".re-data.select-hotel");  // value 속성이 변경될 p 태그
const targetA = targetP?.querySelector("a");                       // 화면 텍스트가 변경될 a 태그

// 모든 팝업을 열기 전에 다른 팝업들을 닫아주는 통합 함수
const closeAllPopups = () => {
    if (hotelPop) hotelPop.style.display = "none";
    if (datePop) datePop.style.display = "none";
    if (roomPopup) roomPopup.style.display = "none";
};

// 외부 영역 클릭 시 팝업 닫기 이벤트 추가
document.addEventListener("click", (e) => {
    // 클릭된 요소가 팝업 자체 내부인지 확인
    const isInsideHotelPop = hotelPop?.contains(e.target);
    const isInsideDatePop = datePop?.contains(e.target);
    const isInsideRoomPop = roomPopup?.contains(e.target);

    // 클릭된 요소가 팝업을 열어주는 버튼(트리거)들 내부인지 확인
    const isHotelBtn = selectHotelBtn?.contains(e.target);
    const isDateBtn = selectDateBtn?.contains(e.target);
    const isRoomTrigger = e.target.closest('.mobile-guest-summary') || roomTrigger?.contains(e.target) ||
                          adultTrigger?.contains(e.target) || 
                          childTrigger?.contains(e.target);

    // 팝업 내부도 아니고, 팝업을 여는 버튼도 아닌 '바깥 영역'을 클릭했을 때만 팝업 닫기
    if (!isInsideHotelPop && !isInsideDatePop && !isInsideRoomPop &&
        !isHotelBtn && !isDateBtn && !isRoomTrigger) {
        closeAllPopups();
    }
});

// 프로모션코드 입력 영역 포커스/클릭 시 모든 팝업 닫기
promoInput?.addEventListener("focus", closeAllPopups);
promoInput?.addEventListener("click", closeAllPopups);

// 1. 호텔/리조트 선택 팝업창 열기
selectHotelBtn?.addEventListener("click", (e) => {
    e.preventDefault(); // a 태그의 기본 스크롤 이동 동작 방지
    closeAllPopups();   // 다른 팝업 닫기
    if (hotelPop) hotelPop.style.display = "flex";
});

// 2. 호텔/리조트 선택 팝업창 닫기
closehotelBtn?.addEventListener("click", () => {
    if (hotelPop) hotelPop.style.display = "none";
});

// 3. 호텔/리조트 선택 버튼 클릭 이벤트 (.on 클래스 토글 & 값 임시 저장)
hotelBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        // 1) 모든 버튼에서 .on 클래스 제거 후 클릭된 버튼에 추가
        hotelBtns.forEach(item => item.classList.remove("on"));
        btn.classList.add("on");

        // 2) 클릭된 버튼의 value와 텍스트 가져오기
        const selectedValue = btn.getAttribute("value"); // "resort" 또는 "hotel"
        const selectedText = btn.textContent;             // "해비치 리조트 제주" 등

        // 3) p태그 value 속성과 a태그 화면 텍스트를 즉시 동시에 업데이트
        if (targetP) targetP.setAttribute("value", selectedValue);
        if (targetA) targetA.textContent = selectedText;
    });
});

function placeDatePopup(){
    if(!datePop||datePop.style.display!=="flex")return;
    const bar=document.querySelector('.reservation-wrap'), header=document.querySelector('.site-header');
    if(!bar)return;
    const br=bar.getBoundingClientRect(), top=(header?.getBoundingClientRect().bottom||0)+8;
    const room=Math.max(220,window.innerHeight-top-16);
    datePop.style.maxHeight=room+'px';
    const h=Math.min(datePop.scrollHeight,room);
    const y=Math.max(top,Math.min(br.top-h,window.innerHeight-h-8));
    datePop.style.bottom=(br.bottom-y-h)+'px';
}
window.addEventListener('resize',placeDatePopup,{passive:true});
window.addEventListener('scroll',placeDatePopup,{passive:true});

// 4. 날짜 선택 열릴 팝업 팝업창 열기
selectDateBtn?.addEventListener("click", (e) => {
    e.preventDefault(); // a 태그의 기본 스크롤 이동 동작 방지
    closeAllPopups();   // 다른 팝업 닫기
    if (datePop) {
        datePop.style.display = "flex";
        placeDatePopup();
    }
});

// 5. 날짜 선택 열릴 팝업 팝업창 닫기
closedateBtn?.addEventListener("click", () => {
    if (datePop) datePop.style.display = "none";
});

// 5. 객실/성인/어린이 팝업 닫기
closeroomBtn?.addEventListener("click", () => {
    if (roomPopup) roomPopup.style.display = "none";
});

// 5-1. 객실/인원 팝업 선택완료 버튼 클릭 이벤트 (팝업 닫기)
selectBtn?.addEventListener("click", () => {
    if (roomPopup) roomPopup.style.display = "none";
});

// 6. 객실/성인/어린이 팝업 열기 함수
const openRoomPopup = () => {
    if (roomPopup) {
        closeAllPopups(); // 다른 팝업 닫기
        roomPopup.style.left = "550px"; // 객실 팝업 left 위치 지정
        roomPopup.style.display = 'block';
    }
};

// 6-1. 모든 객실의 성인/어린이 인원수를 합산해서 예약바에 반영하는 함수
const updateTotalGuestCounts = () => {
    let adultTotal = 0;
    let childTotal = 0;

    roomList?.querySelectorAll('.addRoom').forEach(room => {
        room.querySelectorAll('.item-list > div').forEach(group => {
            const isChild = group.querySelector('strong')?.textContent.trim() === '어린이';
            const count = parseInt(group.querySelector('.count-wrap span')?.textContent, 10) || 0;
            if (isChild) {
                childTotal += count;
            } else {
                adultTotal += count;
            }
        });
    });

    if (adultTotalDisplay) adultTotalDisplay.textContent = adultTotal;
    if (childTotalDisplay) childTotalDisplay.textContent = childTotal;
    const mobileSummary = document.querySelector('#mobile-guest-value');
    if (mobileSummary) mobileSummary.textContent = (roomCount>1 ? '객실 '+roomCount+'개 · ' : '')+'성인 '+adultTotal+'명 · 어린이 '+childTotal+'명';
};

updateTotalGuestCounts(); // 페이지 로드 시 초기값 기준으로 한 번 계산
document.querySelector('.mobile-guest-summary')?.addEventListener('click',openRoomPopup);
const mobilePromo = document.querySelector('#mobile-promo-code');
mobilePromo?.addEventListener('input',()=>{if(promoInput)promoInput.value=mobilePromo.value});
promoInput?.addEventListener('input',()=>{if(mobilePromo)mobilePromo.value=promoInput.value});

// 6-2. -버튼이 최소값(성인 1, 어린이 0)일 때 색상을 Neutral-200으로 변경하는 함수
const updateMinusButtonColor = (countWrap) => {
    const minusBtn = countWrap.querySelector('button:first-of-type'); // - 버튼
    const count = parseInt(countWrap.querySelector('span')?.textContent, 10) || 0;
    const isChild = countWrap.parentElement.querySelector('strong')?.textContent.trim() === '어린이';
    const minCount = isChild ? 0 : 1; // 어린이 최소 0명 / 성인 최소 1명

    if (minusBtn) {minusBtn.disabled=count<=minCount;minusBtn.style.color = count <= minCount ? 'var(--Neutral-200)' : '';} // 최소값이면 회색, 아니면 기본색 복원
};

// 6-4. +버튼이 최대값(성인/어린이 모두 2명)일 때 색상을 Neutral-200으로 변경하는 함수
const updatePlusButtonColor = (countWrap) => {
    const plusBtn = countWrap.querySelector('button:last-of-type'); // + 버튼
    const count = parseInt(countWrap.querySelector('span')?.textContent, 10) || 0;
    const siblingCount=Array.from(countWrap.closest('.item-list')?.querySelectorAll('.count-wrap span')||[]).reduce((n,x)=>n+(Number(x.textContent)||0),0)-count;
    const isChild=countWrap.parentElement.querySelector('strong')?.textContent.trim()==='어린이';
    const maxCount=Math.min(isChild?5:4,6-siblingCount);

    if (plusBtn) {plusBtn.disabled=count>=maxCount;plusBtn.style.color = count >= maxCount ? 'var(--Neutral-200)' : '';} // 최대값이면 회색, 아니면 기본색 복원
};

// 6-5. 특정 객실 카드 안의 성인/어린이 -버튼/+버튼 상태를 모두 갱신하는 함수
const updateCounterButtonsInRoom = (room) => {
    room?.querySelectorAll('.count-wrap').forEach(countWrap => {
        updateMinusButtonColor(countWrap);
        updatePlusButtonColor(countWrap);
    });
};

// 페이지 로드 시 기존 객실1의 -버튼/+버튼 상태도 초기화
roomList?.querySelectorAll('.addRoom').forEach(updateCounterButtonsInRoom);

[roomTrigger, adultTrigger, childTrigger].forEach(trigger => {
    if (trigger) {
        trigger.style.cursor = 'pointer'; // 마우스 커서 포인터 스타일 추가
        trigger.addEventListener('click', () => {
            openRoomPopup();
        });
    }
});

// 7. 호텔 선택완료 버튼 클릭 이벤트 (p태그 value/텍스트 반영 & 날짜 팝업 열기)
selectCompleteBtn?.addEventListener("click", () => {
    closeAllPopups();            // 모든 팝업 일단 닫기
    if (datePop) {
        datePop.style.display = "flex";
        placeDatePopup();
    }
});

// 8. 날짜 선택 팝업 선택완료 버튼 클릭 이벤트 (날짜 팝업 닫기 & 객실 팝업 열기)
dateSelectBtn?.addEventListener("click", () => {
    openRoomPopup(); // openRoomPopup 함수 내부에서 closeAllPopups()를 호출해 자동 교체됨
});

// 9. 객실추가/삭제 토글 버튼 (버튼 하나가 상태에 따라 '+ 객실추가' ↔ '- 객실삭제'로 전환)
addRoomBtn?.addEventListener('click', () => {
    if (roomCount === 1) {
        // ------- 객실 추가 -------
        if (!roomTemplate) return;

        roomCount++;

        const newRoom = roomTemplate.cloneNode(true);
        newRoom.querySelector('p').textContent = `객실${roomCount}`;

        const counts = newRoom.querySelectorAll('.count-wrap span');
        if (counts[0]) counts[0].textContent = '2';
        if (counts[1]) counts[1].textContent = '0';

        roomList.prepend(newRoom);
        roomPopup?.classList.add('is-expanded');

        updateCounterButtonsInRoom(newRoom);

        addRoomBtn.textContent = '객실삭제';
        addRoomBtn.classList.add('is-delete');

        if (roomCountDisplay) roomCountDisplay.textContent = roomCount;
        updateTotalGuestCounts();
    } else {
        // ------- 객실 삭제 -------
        const topRoom = roomList?.querySelector('.addRoom');
        topRoom?.remove();

        roomCount--;

        roomPopup?.classList.remove('is-expanded');

        addRoomBtn.textContent = '객실추가';
        addRoomBtn.classList.remove('is-delete');

        if (roomCountDisplay) roomCountDisplay.textContent = roomCount;
        updateTotalGuestCounts();
    }
});

// 10. 객실별 성인/어린이 인원수 +/- 버튼
roomList?.addEventListener('click', (e) => {
    const countBtn = e.target.closest('.count-wrap button');
    if (!countBtn) return;

    const countWrap = countBtn.closest('.count-wrap');
    const countSpan = countWrap.querySelector('span');
    let count = parseInt(countSpan.textContent, 10);

    const isChild = countWrap.parentElement.querySelector('strong')?.textContent.trim() === '어린이';
    const MIN_COUNT = isChild ? 0 : 1;
    const siblingCount=Array.from(countWrap.closest('.item-list')?.querySelectorAll('.count-wrap span')||[]).reduce((n,x)=>n+(Number(x.textContent)||0),0)-count;
    const MAX_COUNT=Math.min(isChild?5:4,6-siblingCount);

    if (countBtn.textContent.trim() === '+') {
        if (count < MAX_COUNT) count++;
    } else {
        if (count > MIN_COUNT) count--;
    }

    countSpan.textContent = count;

    updateCounterButtonsInRoom(countWrap.closest('.addRoom'));
    updateTotalGuestCounts();
});


// 11. 실제 전송 없는 포트폴리오 예약 조건 연결.
(() => {
 const $=(sel,root=document)=>root.querySelector(sel), $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
 const format=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const today=format(new Date());
 const plus=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return format(d)};
 const stored=(()=>{try{return JSON.parse(sessionStorage.getItem('haevichi-demo-v1')||'{}')}catch{return {}}})();
 let cin=stored.search?.checkin>=today?stored.search.checkin:plus(today,1),cout=stored.search?.checkout>cin?stored.search.checkout:plus(cin,2), selecting='in';
 let month=new Date(cin+'T12:00:00');month.setDate(1);
 const calendar=$('#hae-home-calendar');
 function label(s){const d=new Date(s+'T12:00:00');return d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate()+' ('+'일월화수목금토'[d.getDay()]+')'}
 function showDates(){
  if($('.check-in strong',document))$('.check-in strong').textContent=label(cin);
  if($('.check-out strong',document))$('.check-out strong').textContent=cout?label(cout):'체크아웃 선택';
  if(selectDateBtn)selectDateBtn.textContent=label(cin)+(cout?' - '+label(cout):'');
 }
 const monthBase=new Date(today+'T12:00:00');monthBase.setDate(1);
 const addMonth=(m,n)=>new Date(m.getFullYear(),m.getMonth()+n,1);
 const monthKey=m=>m.getFullYear()+'-'+String(m.getMonth()+1).padStart(2,'0');
 const monthLabel=m=>monthKey(m).replace('-','.');
 let confirmed={cin,cout};
 function draw(focusDate){
  if(!calendar)return;
  const renderMonth=(m,offset)=>{
   const y=m.getFullYear(),n=m.getMonth(),first=new Date(y,n,1).getDay(),days=new Date(y,n+1,0).getDate();
   const options=Array.from({length:25},(_,i)=>addMonth(monthBase,i+offset)).map(d=>'<option value="'+monthKey(d)+'" '+(monthKey(d)===monthKey(m)?'selected':'')+'>'+monthLabel(d)+'</option>').join('');
   let s='<section class="hae-calendar-month"><h3><span class="hae-month-select-wrap"><select data-month-select="'+offset+'" aria-label="'+(offset?'다음 달 선택':'첫 달 선택')+'">'+options+'</select></span></h3><div class="hae-calendar-days">'+['일','월','화','수','목','금','토'].map((n,i)=>'<span class="'+(i===0?'sunday':'')+'">'+n+'</span>').join('')+'<span aria-hidden="true"></span>'.repeat(first);
   for(let i=1;i<=days;i++){const v=format(new Date(y,n,i)),sun=new Date(y,n,i).getDay()===0;const cls=[sun?'sunday':'',cout&&v>cin&&v<cout?'in-range':''].join(' ');s+='<button type="button" data-date="'+v+'" aria-label="'+v+'" aria-pressed="'+(v===cin||v===cout)+'" class="'+cls+'" '+(v<today?'disabled':'')+'>'+i+'</button>'}
   return s+'</div></section>'
  };
  const next=addMonth(month,1),atStart=monthKey(month)<=monthKey(monthBase),atEnd=monthKey(month)>=monthKey(addMonth(monthBase,24));
  calendar.innerHTML='<div class="hae-calendar-title"><button type="button" data-month="-1" aria-label="이전 달" '+(atStart?'disabled':'')+'></button><button type="button" data-month="1" aria-label="다음 달" '+(atEnd?'disabled':'')+'></button></div><div class="hae-calendar-months">'+renderMonth(month,0)+renderMonth(next,1)+'</div><p class="hae-calendar-message" role="status">'+(cout?label(cin)+' – '+label(cout):label(cin)+' · 체크아웃 날짜를 선택하세요.')+'</p>';
  showDates();
  if(dateSelectBtn)dateSelectBtn.disabled=!cout||cout<=cin||Math.round((Date.parse(cout)-Date.parse(cin))/86400000)>30;
  placeDatePopup();
  if(focusDate)calendar.querySelector('[data-date="'+focusDate+'"]')?.focus({preventScroll:true});
 }
 calendar?.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.month){month=addMonth(month,Number(b.dataset.month));draw();calendar.querySelector('[data-month="'+b.dataset.month+'"]')?.focus();return}const d=b.dataset.date;if(!d)return;if(selecting==='in'){cin=d;cout='';selecting='out'}else if(d<=cin){cin=d;cout='';selecting='out'}else{cout=d;selecting='in'}draw(d)});
 calendar?.addEventListener('change',e=>{const x=e.target.closest('[data-month-select]');if(!x)return;const date=new Date(x.value+'-01T12:00:00');month=addMonth(date,-Number(x.dataset.monthSelect));draw();calendar.querySelector('[data-month-select="'+x.dataset.monthSelect+'"]')?.focus()});
 function resetDraft(){({cin,cout}=confirmed);month=new Date(cin+'T12:00:00');month.setDate(1);selecting='in';draw()}
 selectDateBtn?.addEventListener('click',resetDraft);
 selectCompleteBtn?.addEventListener('click',resetDraft);
 dateSelectBtn?.addEventListener('click',()=>{if(!dateSelectBtn.disabled){confirmed={cin,cout};showDates()}});
 function cancelDates(){resetDraft();if(datePop)datePop.style.display='none';selectDateBtn?.focus()}
 datePop?.querySelector('.hae-date-cancel')?.addEventListener('click',cancelDates);
 closedateBtn?.addEventListener('click',cancelDates);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&datePop?.style.display==='flex')cancelDates()});
 if(stored.search?.property&&targetP){const btn=Array.from(hotelBtns).find(x=>x.value===stored.search.property);if(btn){hotelBtns.forEach(x=>x.classList.toggle('on',x===btn));targetP.setAttribute('value',btn.value);targetA.textContent=btn.textContent}}
 draw();
 bookBtn?.addEventListener('click',()=>{
  if(!cout||cout<=cin){if(datePop)datePop.style.display='flex';return}
  if(Math.round((Date.parse(cout)-Date.parse(cin))/86400000)>30){alert('최대 30박까지 선택할 수 있습니다.');return}
  const guests=Array.from(roomList?.querySelectorAll('.addRoom')||[]).map(room=>{const groups=room.querySelectorAll('.item-list > div');return {adults:Number(groups[0]?.querySelector('.count-wrap span')?.textContent||2),children:Number(groups[1]?.querySelector('.count-wrap span')?.textContent||0)}});
  const property=targetP?.getAttribute('value')||'hotel';
  let current=stored;try{current=JSON.parse(sessionStorage.getItem('haevichi-demo-v1')||'{}')}catch{}
  const next={...current,search:{property,checkin:cin,checkout:cout,guests:guests.length?guests:[{adults:2,children:0}],promo:promoInput?.value||''},compare:current.compare||[],room:null,plan:null,bookingMode:null,guest:null};
  try{sessionStorage.setItem('haevichi-demo-v1',JSON.stringify(next))}catch{}
  const params=new URLSearchParams({property,checkin:cin,checkout:cout,guests:JSON.stringify(next.search.guests),promo:next.search.promo});
  location.href='./reservation.html?'+params;
 });
})();
