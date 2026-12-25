(() => {
  'use strict';
  const nav=document.querySelector('[data-facility-siblings]');
  if(!nav)return;
  const groups=[
    ['Spa&Fitness',[['indoor-pool','트윈 풀 (실내)'],['outdoor-pool','트윈 풀 (야외)'],['third-pool','더 써드 풀 (야외)'],['sauna','사우나'],['spa-ara','스파 아라'],['fitness-center','피트니스센터'],['tennis-court','테니스코트']]],
    ['Convenience',[['marie','마리'],['convenience-store','편의점'],['business-center','비즈니스센터']]],
    ['Kids',[['nolmung','놀멍'],['entertainment-zone','엔터테인먼트 존']]],
    ['Gallery',[['gallery','갤러리존']]]
  ];
  const current=nav.dataset.facilitySiblings||new URLSearchParams(location.search).get('facility');
  const group=groups.find(([,items])=>items.some(([id])=>id===current));
  if(!group){nav.hidden=true;return;}
  nav.setAttribute('aria-label',group[0]+' 시설 상세 메뉴');
  const ul=document.createElement('ul');
  for(const [id,name] of group[1]){
    const li=document.createElement('li'),item=document.createElement(id===current?'span':'a');
    item.textContent=name;
    if(id===current)item.setAttribute('aria-current','page');
    else item.href=id==='indoor-pool'?'./facility-ss.html?v=20261225k':'./facility-detail.html?facility='+encodeURIComponent(id)+'&v=20261225k';
    li.append(item);ul.append(li);
  }
  nav.replaceChildren(ul);
})();
