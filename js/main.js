/* =========================================================
   MANCINI — animações e interações (GSAP + ScrollTrigger + Lenis)
   ========================================================= */
(function () {
  const I = window.MC_I18N;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Sem GSAP (CDN fora do ar): o site funciona estático */
  if (typeof window.gsap === 'undefined') {
    document.body.classList.remove('is-loading');
    $('#preloader') && $('#preloader').remove();
    $$('.word').forEach((w) => { w.style.opacity = 1; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- scroll suave (Lenis) ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target) => lenis ? lenis.scrollTo(target, { offset: 0, duration: 1.6 })
    : (typeof target === 'number' ? window.scrollTo({ top: target, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]'); if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname) return;
    const id = url.hash;
    if (id === '#top' || id === '#') { e.preventDefault(); closeMenu(); scrollTo(0); return; }
    const el = id && $(id); if (el) { e.preventDefault(); closeMenu(); scrollTo(el); }
  });

  /* ---------------- divisão de texto ---------------- */
  function splitWords(el) {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map((p) => {
      const tmp = document.createElement('div'); tmp.innerHTML = p;
      return tmp.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    }).join('<br>');
    return $$('.w > span', el);
  }
  function splitFill(el) {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(' ');
  }

  /* palavras sobem de baixo quando entram na tela */
  function initSplit(el, delay = 0) {
    const words = splitWords(el);
    if (el.dataset.revealed || reduce) return;
    gsap.set(words, { yPercent: 110 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => { el.dataset.revealed = 1; gsap.to($$('.w > span', el), { yPercent: 0, duration: 1.2, stagger: .045, ease: 'expo.out', delay }); }
    });
  }

  /* palavras "acendem" conforme a rolagem; num grupo, as colunas acendem em sequência */
  const fills = [];
  function paint(el, p) {
    const ws = el.querySelectorAll('.word'), n = ws.length;
    ws.forEach((w, i) => { w.style.opacity = Math.max(.15, Math.min(1, p * (n + 2) - i)); });
  }
  function initFill(el, opts) {
    (el.matches('[data-words]') ? [el] : $$('[data-words]', el)).forEach(splitFill);
    if (reduce) { $$('.word', el).forEach((w) => { w.style.opacity = 1; }); return; }
    const st = ScrollTrigger.create({ trigger: el, scrub: true, ...opts, onUpdate: (s) => paint(el, s.progress) });
    fills.push({ el, st });
    paint(el, st.progress);
  }

  const mm = gsap.matchMedia();
  $$('[data-split]').filter((el) => !el.closest('.hero')).forEach((el) => initSplit(el));
  $$('[data-words-group]').forEach((el) => {
    const sec = el.closest('.about');
    mm.add({ pin: '(min-width: 1024px)', flow: '(max-width: 1023px)' }, (ctx) => {
      initFill(el, sec && ctx.conditions.pin
        ? { trigger: sec, start: () => `top+=${Math.max(0, el.offsetTop + el.offsetHeight + 40 - innerHeight)} top`, end: '+=160%', pin: true, anticipatePin: 1, invalidateOnRefresh: true }
        : { start: 'top 85%', end: 'bottom 35%' });
    });
  });
  $$('[data-words]').filter((el) => !el.closest('[data-words-group]')).forEach((el) => initFill(el, { start: 'top 88%', end: 'top 15%' }));

  /* troca de idioma: refaz a divisão */
  document.addEventListener('mc:lang', () => {
    $$('[data-split]').forEach((el) => { el.dataset.revealed = 1; splitWords(el); });
    $$('[data-words]').forEach(splitFill);
    ScrollTrigger.refresh();
    fills.forEach(({ el, st }) => paint(el, st.progress));
  });
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => I.set(b.dataset.lang)));

  /* ---------------- NAVBAR: some ao descer, volta ao subir ---------------- */
  const nav = $('#nav');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      const y = s.scroll();
      nav.classList.toggle('is-scrolled', y > 60);
      nav.classList.toggle('is-hidden', y > 400 && y > lastY + 2);
      if (y < lastY - 2) nav.classList.remove('is-hidden');
      lastY = y;
    }
  });
  new MutationObserver(() => nav.classList.toggle('player-open', $('#playerBtn').getAttribute('aria-expanded') === 'true'))
    .observe($('#playerBtn'), { attributes: true, attributeFilter: ['aria-expanded'] });

  /* ---------------- MENU em tela cheia ---------------- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), menuImg = $('#menuImg');
  const menuTl = gsap.timeline({ paused: true })
    .fromTo('.menu__bg', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'expo.inOut' })
    .fromTo('.menu__txt > span', { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .06, ease: 'expo.out' }, '-=.35')
    .fromTo('.menu__num', { opacity: 0 }, { opacity: 1, stagger: .06, duration: .5 }, '<.1')
    .fromTo('.menu__media', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'expo.inOut' }, '<-.2')
    .fromTo('.menu__foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6 }, '-=.6');
  function openMenu() {
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    nav.classList.add('menu-open'); document.documentElement.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', I.t('nav.close'));
    lenis && lenis.stop();
    menuTl.timeScale(1).play();
  }
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', I.t('nav.menu'));
    nav.classList.remove('menu-open'); document.documentElement.classList.remove('menu-open');
    lenis && lenis.start();
    menuTl.timeScale(1.6).reverse().eventCallback('onReverseComplete', () => { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); });
  }
  menuBtn.addEventListener('click', () => menu.classList.contains('is-open') ? closeMenu() : openMenu());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  $$('.menu__link').forEach((a) => a.addEventListener('mouseenter', () => {
    if (menuImg.getAttribute('src') === a.dataset.img) return;
    menuImg.style.opacity = '';
    gsap.fromTo(menuImg, { opacity: .2, scale: 1.25 }, { opacity: 1, scale: 1.1, duration: 1, ease: 'expo.out' });
    menuImg.src = a.dataset.img;
  }));

  /* ---------------- cursor customizado ---------------- */
  const cursor = $('#cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: .45, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .45, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { cursor.classList.add('is-on'); xTo(e.clientX); yTo(e.clientY); });
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    document.addEventListener('pointerover', (e) => cursor.classList.toggle('is-hover', !!e.target.closest('a, button, [data-covers], input, textarea')));
  }

  /* ---------------- PRELOADER + entrada ---------------- */
  const pre = $('#preloader');
  const navLogo = $('#navLogo');

  function intro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if ($('#heroMedia')) {
      tl.fromTo('#heroMedia', { scale: 1.25 }, { scale: 1, duration: 2.4 }, 0);
      tl.fromTo('.hero__name .line > span', { yPercent: 110 }, { yPercent: 0, duration: 1.4 }, .5);
      $$('.hero [data-split]').forEach((el, i) => {
        const w = splitWords(el);
        tl.fromTo(w, { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: .05 }, .7 + i * .12);
      });
      tl.fromTo('.hero__scroll', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.4);
    }
    tl.fromTo('.nav__bar', { yPercent: -140, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2 }, .1);
    tl.fromTo('.nav__langs .lang', { y: -30, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: 1, clearProps: 'opacity,transform' }, .3);
    return tl;
  }

  if (pre && !reduce) {
    gsap.set(navLogo, { opacity: 0 });
    const count = $('#preCount'), bar = $('#preBar'), preLogo = $('#preLogo');
    const prog = { v: 0 };
    let loaded = 0;
    const video = $('#heroVideo');
    const waits = [
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise((r) => { if (!video || video.readyState >= 3) return r(); video.addEventListener('canplaythrough', r, { once: true }); video.addEventListener('error', r, { once: true }); setTimeout(r, 4000); }),
      new Promise((r) => setTimeout(r, 1400))
    ];
    const draw = () => { count.textContent = Math.round(prog.v); bar.style.transform = `scaleX(${prog.v / 100})`; };
    waits.forEach((p) => p.then(() => { loaded++; gsap.to(prog, { v: (loaded / waits.length) * 100, duration: .8, ease: 'power2.out', overwrite: true, onUpdate: draw }); }));
    gsap.fromTo(preLogo, { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: 1, ease: 'expo.out' });
    gsap.to(preLogo, { rotate: -4, yoyo: true, repeat: -1, duration: 1.2, ease: 'sine.inOut' });

    Promise.all(waits).then(() => new Promise((r) => setTimeout(r, 900))).then(() => {
      gsap.killTweensOf(preLogo);
      window.scrollTo(0, 0);
      const from = preLogo.getBoundingClientRect();
      const to = navLogo.getBoundingClientRect();
      gsap.timeline({ onComplete: () => { pre.remove(); document.body.classList.remove('is-loading'); ScrollTrigger.sort(); ScrollTrigger.refresh(); } })
        .to([count, bar], { opacity: 0, duration: .4 })
        .set(preLogo, { rotate: 0 })
        .to(preLogo, {                                            // logo voa até a navbar
          x: (to.left + to.width / 2) - (from.left + from.width / 2),
          y: (to.top + to.height / 2) - (from.top + from.height / 2),
          scale: to.width / from.width, duration: 1.3, ease: 'expo.inOut'
        }, .2)
        .to('.preloader__bg', { yPercent: -100, duration: 1.3, ease: 'expo.inOut' }, .35)
        .add(intro(), .7)
        .set(navLogo, { opacity: 1 }, 1.5)
        .set(preLogo, { opacity: 0 }, 1.5);
    });
  } else {
    pre && pre.remove();
    document.body.classList.remove('is-loading');
    intro();
  }

  /* ---------------- HERO: parallax na rolagem ---------------- */
  if ($('#hero') && !reduce) {
    gsap.to('#heroMedia', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__side--l', { xPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '60% top', scrub: true } });
    gsap.to('.hero__side--r', { xPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '60% top', scrub: true } });
    gsap.to('.hero__name', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    const v = $('#heroVideo');
    if (v) ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onLeave: () => v.pause(), onEnterBack: () => v.play().catch(() => {}) });
  }

  /* ---------------- parallax genérico: data-parallax="-12" ---------------- */
  $$('[data-parallax]').forEach((el) => {
    if (reduce) return;
    gsap.fromTo(el, { yPercent: -(+el.dataset.parallax) / 2 }, { yPercent: (+el.dataset.parallax) / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------------- DESTAQUE: camadas (fundo / título / recorte) ---------------- */
  if ($('.latest') && !reduce) {
    const latest = $('.latest');
    gsap.from($$('.latest__layer', latest), { scale: 1.08, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: latest, start: 'top 60%' } });
    gsap.from('.latest__title .line > span', { yPercent: 105, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: latest, start: 'top 70%' } });
    gsap.from('.btn-play', { scale: 0, opacity: 0, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: latest, start: 'top 45%' } });
  }

  /* ---------------- revelações genéricas ---------------- */
  $$('[data-reveal]').forEach((el) => {
    if (reduce) return;
    gsap.from(el, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('[data-reveal-img]').forEach((el) => {
    if (reduce) return;
    gsap.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const img = $('img', el);
    img && gsap.fromTo(img, { scale: 1.5 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 30%', scrub: true } });
  });

  if ($('.rel__list') && !reduce) {
    gsap.from('.rel__bar', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.rel', start: 'top 85%' } });
    ScrollTrigger.create({ trigger: '.rel__list', start: 'top 85%', once: true, onEnter: () => gsap.from('.rel__list > *', { y: 50, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out' }) });
  }
  if ($('.covers') && !reduce) gsap.from('.covers__stage', { opacity: 0, y: 80, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.covers', start: 'top 75%' } });

  /* ---------------- AGENDA: foto em tela cheia que encolhe até o lugar ---------------- */
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const pin = $('#tourPin'), photo = $('#tourPhoto');
    if (!pin || !photo) return;
    const getFrom = () => {
      const w = photo.offsetWidth, h = photo.offsetHeight, left = photo.offsetLeft, top = photo.offsetTop;
      const s = Math.max(innerWidth / w, innerHeight / h) * 1.01;
      return { x: innerWidth / 2 - (left + w / 2), y: innerHeight / 2 - (top + h / 2), scale: s };
    };
    gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top top', end: '+=120%', scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true } })
      .fromTo(photo, { x: () => getFrom().x, y: () => getFrom().y, scale: () => getFrom().scale }, { x: 0, y: 0, scale: 1, ease: 'power2.inOut', duration: 1 })
      .fromTo('#tourPhoto .tour__photo-in > *', { scale: 1.35 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.tour__word span', { yPercent: 120 }, { yPercent: 0, ease: 'expo.out', duration: .6 }, .45)
      .fromTo('.tour__top', { opacity: 0 }, { opacity: 1, duration: .3 }, .6);
  });
  if ($('[data-tour]') && !reduce) {
    ScrollTrigger.create({ trigger: '[data-tour]', start: 'top 85%', once: true, onEnter: () => gsap.from('[data-tour] .tr', { y: 24, opacity: 0, duration: .9, stagger: .04, ease: 'expo.out' }) });
  }

  /* ---------------- AO VIVO ---------------- */
  if ($('[data-lives]') && !reduce) {
    ScrollTrigger.create({
      trigger: '[data-lives]', start: 'top 80%', once: true,
      onEnter: () => gsap.fromTo('[data-lives] .live', { clipPath: 'inset(100% 0 0 0)', y: 80 }, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.5, stagger: .14, ease: 'expo.inOut', clearProps: 'clipPath,transform' })
    });
    $$('[data-lives] .live__bg').forEach((img) => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.closest('.live'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  /* ---------------- BOOKING: letras esticando + letra cursiva se desenhando ---------------- */
  const cTitle = $('.contact__title');
  if (cTitle) {
    const w = $('[data-chars]', cTitle);
    w.innerHTML = w.textContent.split('').map((c) => `<span class="ch">${c}</span>`).join('');
    if (!reduce) {
      gsap.fromTo($$('.ch', cTitle), { scaleY: 0, yPercent: 30 }, { scaleY: 1, yPercent: 0, ease: 'none', stagger: .08, scrollTrigger: { trigger: cTitle, start: 'top 95%', end: 'top 40%', scrub: 1 } });
      gsap.fromTo('.contact__title .script', { clipPath: 'inset(-30% 130% -30% -40%)' }, { clipPath: 'inset(-30% -40% -30% -40%)', ease: 'none', scrollTrigger: { trigger: cTitle, start: 'top 70%', end: 'top 35%', scrub: 1 } });
      $$('.field, .contact__mails p').forEach((el, i) => gsap.from(el, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', delay: (i % 4) * .06, scrollTrigger: { trigger: el, start: 'top 92%' } }));
    }
  }

  /* ---------------- FOOTER: nome gigante se abre ---------------- */
  const fl = $('.footer__word');
  if (fl && !reduce) {
    gsap.fromTo(fl, { clipPath: 'inset(0 50% 0 50%)', yPercent: 30 }, { clipPath: 'inset(0 0% 0 0%)', yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: 1 } });
    gsap.from('.footer__top > *', { y: 30, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });
  }

  /* recalcula na ordem da página (os pins empurram o que vem depois) */
  const resort = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
  resort();
  window.addEventListener('load', resort);
  document.fonts && document.fonts.ready.then(resort);
})();
