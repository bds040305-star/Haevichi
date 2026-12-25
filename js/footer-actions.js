/* The email policy link opens the same concise information as the official notice. */
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-email-policy]');
  if (!link || typeof HTMLDialogElement === 'undefined') return;
  event.preventDefault();
  const d = document.createElement('dialog');
  d.className = 'hae-policy-dialog';
  d.setAttribute('aria-labelledby', 'hae-policy-title');
  d.innerHTML = '<h2 id="hae-policy-title">이메일무단수집금지</h2><button class="hae-policy-x" type="button" aria-label="닫기">×</button><p>해비치 호텔 &amp; 리조트는 웹사이트에 게시된 이메일 주소의 무단 수집을 거부합니다. 자동화된 수집 도구 등으로 이메일 주소를 수집하지 말아 주세요.</p><a class="hae-policy-source" href="https://www.haevichi.com/ko/pc/html/common/pop_email_policy.html" target="_blank" rel="noopener noreferrer">공식 안내 확인</a><button class="hae-policy-confirm" type="button">확인</button>';
  document.body.append(d);
  d.querySelectorAll('button').forEach(b => b.addEventListener('click', () => d.close()));
  d.addEventListener('close', () => { d.remove(); link.focus(); }, { once: true });
  d.showModal();
});
