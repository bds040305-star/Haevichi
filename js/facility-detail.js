(() => {
    'use strict';
    const byId = id => document.getElementById(id);
    const slug = new URLSearchParams(location.search).get('facility');
    const data = window.facilityCatalog[slug];
    if (!data) {
        window.location.replace('./facility.html'); return;
    }
    document.title = '해비치 호텔 & 리조트 제주 - ' + data.name;
    byId('facility-title').textContent = data.title;
    byId('facility-subtitle').textContent = data.name;
    byId('facility-desc').textContent = data.desc;
    const hero = byId('facility-hero');
    hero.src = data.hero;
    hero.alt = data.name + ' 대표 이미지';
    const photo = byId('facility-photo'), gallery = byId('facility-gallery');
    const previous = gallery.querySelector('.is-prev'), next = gallery.querySelector('.is-next');
    gallery.querySelector('.facility-gallery-count')?.remove();
    if (data.captions) gallery.classList.add('is-art-gallery');
    const caption = document.createElement('p');
    if(data.captions){caption.className='facility-gallery-caption';caption.setAttribute('aria-live','polite');gallery.append(caption);}
    let index = 0;
    const show = () => {
        photo.src = data.photos[index];
        photo.alt = data.captions ? data.captions[index] : data.name + ' 사진 ' + (index+1);
        if(data.captions) caption.textContent=data.captions[index];
    };
    show();
    if (data.photos.length < 2) [previous,next].forEach(el=>el.hidden=true);
    function step(direction) {index = (index + direction + data.photos.length) % data.photos.length; show();}
    previous.addEventListener('click',()=>step(-1));
    next.addEventListener('click',()=>step(1));
    gallery.addEventListener('keydown',e=>{
        if(data.photos.length < 2 || !['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    });
    let touchStart;
    gallery.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});
    gallery.addEventListener('touchend',e=>{
        if(data.photos.length<2||touchStart===undefined)return;
        const delta=e.changedTouches[0].clientX-touchStart;
        if(Math.abs(delta)>55)step(delta>0?-1:1);touchStart=undefined;
    },{passive:true});
    const el=(tag,content,cls)=>{const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n;};
    const meta = byId('facility-meta');
    const icons={'운영시간':'./images/figma/0184dc8baf5b81b7.svg','운영 일정':'./images/figma/b9c216c10e92ffa7.svg','정기 휴장':'./images/figma/b9c216c10e92ffa7.svg','이용 안내':'./images/figma/b9c216c10e92ffa7.svg','위치':'./images/icon/location_bk.svg','이용 대상':'./images/icon/person.svg'};
    for(const [label,value] of data.fields.filter(([label])=>icons[label])) {
        const li=el('li'),img=el('img'),box=el('div');
        img.src=icons[label];img.alt='';
        box.append(el('strong',value),el('span',label));li.append(img,box);meta.append(li);
    }
    if(!meta.children.length)meta.hidden=true;
    const guide=byId('facility-guide');
    for(const [label,value] of data.fields) {
        const dl=el('dl'); dl.append(el('dt',label),el('dd',value));guide.append(dl);
    }
    const info=byId('facility-info');
    const appendList=(parent,heading,items)=>{
        parent.append(el('h4',heading));const ul=el('ul');items.forEach(item=>ul.append(el('li',item)));parent.append(ul);
    };
    data.info.forEach(([heading,items])=>appendList(info,heading,items));
    if(!info.children.length)info.hidden=true;
    const rules=byId('facility-rules');
    data.rules.forEach(([heading,items])=>{const wrap=el('div','','detail-rule-item');appendList(wrap,heading,items);rules.append(wrap)});
    if(rules.children.length)rules.hidden=false;
    const contact=byId('facility-contact');
    if(data.phone){contact.href='tel:'+data.phone;contact.textContent='문의 '+data.phone;}
    if(data.source){const link=el('a','운영 안내 확인','facility-official-link');link.href=data.source;link.target='_blank';link.rel='noopener';byId('facility-guide').append(link);}
})();
