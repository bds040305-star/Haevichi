/* Demo account state shared by the public header and mobile quick navigation. */
(() => {
  'use strict';
  const key = 'haevichi-demo-v1';
  const read = () => {
    try { return JSON.parse(sessionStorage.getItem(key) || '{}') || {}; }
    catch { return {}; }
  };
  const selector = 'header a[href="./login.html"], .hd-bottom-nav a[href="./login.html"]';
  function update() {
    const signedIn = read().loggedIn === true;
    document.querySelectorAll(selector).forEach(link => {
      const span = Array.from(link.querySelectorAll('span')).find(x => ['로그인','로그아웃'].includes(x.textContent.trim()));
      const label = span || link;
      if (!['로그인','로그아웃'].includes(label.textContent.trim())) return;
      label.textContent = signedIn ? '로그아웃' : '로그인';
      link.toggleAttribute('data-demo-logout', signedIn);
      if (signedIn) link.removeAttribute('aria-current');
      link.setAttribute('aria-label', signedIn ? '로그아웃' : '로그인');
    });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-demo-logout]');
    if (!link) return;
    event.preventDefault();
    const state = read();
    state.loggedIn = false;
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {}
    update();
    location.href = link.href;
  });
  update();
  window.addEventListener('pageshow', update);
  if(document.body.classList.contains('hae-mobile-page')){
    const media=matchMedia('(max-width:767px)');
    const hero=()=>document.body.classList.toggle('hae-mobile-hero-top',media.matches && window.scrollY<280);
    hero();window.addEventListener('scroll',hero,{passive:true});media.addEventListener('change',hero);
  }
})();
