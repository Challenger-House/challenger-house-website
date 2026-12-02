// Landing v2 (2 Dec 2026): the house changes with each beat, and the EN/DE switch.
(function () {
  var root = document.documentElement;

  // header height, so the sticky house sits just under the sticky nav
  var nav = document.querySelector('.site-nav');
  function navHeight() {
    root.style.setProperty('--nav-h', (nav ? nav.offsetHeight : 0) + 'px');
  }
  navHeight();
  window.addEventListener('resize', navHeight);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(navHeight);

  // one class string on the SVG per beat; CSS does the rest
  var svg = document.getElementById('iso');
  var fig = document.querySelector('.stick');
  var beats = Array.prototype.slice.call(document.querySelectorAll('[data-state]'));
  var cur = null;
  function apply(state) {
    if (state === cur || !svg) return;
    cur = state;
    svg.setAttribute('class', 'iso ' + state);
    if (/\bcore\b/.test(state)) fig.setAttribute('data-cap', ''); else fig.removeAttribute('data-cap');
  }
  // on narrow screens the labels are drawn larger, so the frame widens to hold them
  var VB_WIDE = svg && svg.getAttribute('viewBox');
  var VB_NARROW = '-62 46 934 664';
  function frame() {
    if (!svg) return;
    svg.setAttribute('viewBox', window.matchMedia('(max-width:959px)').matches ? VB_NARROW : VB_WIDE);
  }
  frame();
  window.addEventListener('resize', frame);

  function update() {
    var narrow = window.matchMedia('(max-width:959px)').matches;
    var mid = window.innerHeight * (narrow ? 0.66 : 0.55);
    var st = beats.length ? beats[0].getAttribute('data-state') : 'core';
    beats.forEach(function (b) { if (b.getBoundingClientRect().top <= mid) st = b.getAttribute('data-state'); });
    apply(st);
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  // EN / DE. ?lang=de (or #de) opens the German page directly, for sharing.
  function setLang(l) {
    l = l === 'de' ? 'de' : 'en';
    root.lang = l === 'de' ? 'de' : 'en-GB';
    Array.prototype.forEach.call(document.querySelectorAll('.langs button'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-l') === l ? 'true' : 'false');
    });
    if (svg) svg.setAttribute('aria-label', svg.getAttribute('data-aria-' + l));
    try { localStorage.setItem('ch-lang', l); } catch (e) {}
    navHeight();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.langs button'), function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-l')); });
  });
  var asked = null;
  try { asked = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (!asked && location.hash === '#de') asked = 'de';
  var saved = null;
  try { saved = localStorage.getItem('ch-lang'); } catch (e) {}
  setLang(asked || saved || 'en');
})();
