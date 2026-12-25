/* Mobile-only Figma list navigation; desktop section layouts are preserved. */
(() => {
  const media=matchMedia('(max-width:767px)');
  const filters=[...document.querySelectorAll('[data-offer-filter]')];
  if(filters.length){
    const sections=[...document.querySelectorAll('.offers-section')];
    const cards=sections.flatMap(section=>[...section.querySelectorAll('.offers-card')].map(card=>({card,section,type:section.className.match(/(hotel|resort|dining|event|wellness)-section/)?.[1]})));
    const pages=document.querySelector('.mobile-offers-pages ul');let filter='all',page=1;
    function draw(){
      const eligible=cards.filter(x=>filter==='all'||x.type===filter),count=Math.max(1,Math.ceil(eligible.length/8));
      page=Math.min(page,count);
      cards.forEach(x=>x.card.classList.toggle('mobile-offer-hidden',!eligible.slice((page-1)*8,page*8).includes(x)));
      sections.forEach(x=>x.classList.toggle('mobile-offer-hidden',!x.querySelector('.offers-card:not(.mobile-offer-hidden)')));
      filters.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.offerFilter===filter)));
      pages.replaceChildren(...Array.from({length:count},(_,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=i+1;b.setAttribute('aria-label','오퍼 '+(i+1)+' 페이지');if(i+1===page)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=i+1;draw();document.querySelector('.mobile-offers-intro').scrollIntoView({behavior:'smooth',block:'start'})});li.append(b);return li}));
    }
    function selectHash(){const target=cards.find(x=>'#'+x.card.id===location.hash);if(target&&target.type){filter=target.type;page=1;draw();requestAnimationFrame(()=>target.card.scrollIntoView({block:'start'}));}else{const section=document.getElementById(location.hash.slice(1));const type=section?.className.match(/(hotel|resort|dining|event|wellness)-section/)?.[1];if(type){filter=type;page=1;}draw();if(section)requestAnimationFrame(()=>section.scrollIntoView({block:'start'}));}}
    filters.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.offerFilter;page=1;draw()}));selectHash();window.addEventListener('hashchange',selectHash);
  }
  const dining=[...document.querySelectorAll('[data-dining-filter]')];
  if(dining.length){
    const main=document.querySelector('#restaurant .dining-list'),bakery=document.querySelector('#bakery-bar'),empty=document.querySelector('.mobile-renewal-empty');
    function choose(value){
      main.classList.toggle('mobile-dining-hidden',value!=='restaurant');
      bakery.classList.toggle('mobile-dining-hidden',value!=='bakery-bar');
      empty.hidden=value!=='renewal';
      dining.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.diningFilter===value)));
    }
    function chooseHash(){const target=document.getElementById(location.hash.slice(1));choose(target&&bakery.contains(target)?'bakery-bar':'restaurant');if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
    dining.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.diningFilter)));chooseHash();window.addEventListener('hashchange',chooseHash);
  }
})();
