// 우측 빠른 연락 메뉴 (PC 전용 · 전 페이지 공통)
// 연락처를 바꿀 때는 아래 세 값만 수정하면 됩니다.
(function () {
  var KAKAO = 'https://pf.kakao.com/_xaxokDX/chat';
  var TEL = '010-8677-3480';
  var MAIL = 'nasms88@naver.com';

  var path = location.pathname;
  var isHome = path === '/' || /\/index(\.html)?$/.test(path);
  var quoteHref = path.indexOf('/gov') === 0 ? '/?type=gov#contact' : (isHome ? '#contact' : '/#contact');

  var I = {
    kakao: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.86 5.32 4.66 6.74l-.95 3.48c-.09.33.29.6.58.41l4.15-2.75c.51.07 1.03.12 1.56.12 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/></svg>',
    top: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>'
  };

  var el = document.createElement('aside');
  el.className = 'qm' + (document.getElementById('mobileBar') ? ' qm-760' : '');
  el.setAttribute('aria-label', '빠른 연락');
  el.innerHTML =
    '<a class="qm-item qm-kakao" href="' + KAKAO + '" target="_blank" rel="noopener" data-cta="qm-kakao">' +
      '<span class="qm-ic">' + I.kakao + '</span><span class="qm-lb">카톡</span><span class="qm-tip">카카오톡 1:1 상담</span></a>' +
    '<a class="qm-item" href="tel:+82' + TEL.replace(/-/g, '').slice(1) + '" data-cta="qm-call">' +
      '<span class="qm-ic">' + I.phone + '</span><span class="qm-lb">전화</span><span class="qm-tip">' + TEL + ' · 평일 07–22시</span></a>' +
    '<button type="button" class="qm-item" data-copy="' + MAIL + '" data-cta="qm-mail">' +
      '<span class="qm-ic">' + I.mail + '</span><span class="qm-lb">메일</span><span class="qm-tip">' + MAIL + ' · 클릭하면 복사</span></button>' +
    '<a class="qm-item qm-quote" href="' + quoteHref + '" data-cta="qm-quote">' +
      '<span class="qm-ic">' + I.quote + '</span><span class="qm-lb">견적</span><span class="qm-tip">프로젝트 상담 · 견적 요청</span></a>' +
    '<div class="qm-sep" aria-hidden="true"></div>' +
    '<button type="button" class="qm-item qm-top" aria-label="맨 위로">' +
      '<span class="qm-ic">' + I.top + '</span><span class="qm-lb">TOP</span></button>';
  document.body.appendChild(el);

  // 이메일: 클릭하면 주소 복사 (복사가 안 되는 환경이면 메일 앱 열기)
  var mailBtn = el.querySelector('[data-copy]');
  var tip = mailBtn.querySelector('.qm-tip');
  var tipText = tip.textContent;
  mailBtn.addEventListener('click', function () {
    var done = function () {
      tip.textContent = '메일 주소를 복사했어요';
      mailBtn.classList.add('copied');
      setTimeout(function () { mailBtn.classList.remove('copied'); tip.textContent = tipText; }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(MAIL).then(done, function () { location.href = 'mailto:' + MAIL; });
    } else {
      location.href = 'mailto:' + MAIL;
    }
  });

  el.querySelector('.qm-top').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
