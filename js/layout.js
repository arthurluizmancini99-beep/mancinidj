/* =========================================================
   MANCINI — navbar, menu, player (casca), footer e cursor
   Injetados em <div data-mc="header"> e <div data-mc="footer">
   ========================================================= */
(function () {
  const D = window.MC_DATA;
  const I = window.MC_I18N;
  const here = location.pathname.split('/').pop() || 'index.html';
  const home = here === 'index.html' ? '' : 'index.html';

  const links = [
    ['menu.home', home + '#top', 'assets/img/menu-1.jpg'],
    ['menu.about', home + '#sobre', 'assets/img/menu-2.jpg'],
    ['menu.music', home + '#lancamentos', 'assets/img/menu-3.jpg'],
    ['menu.tour', home + '#agenda', 'assets/img/menu-4.jpg'],
    ['menu.live', home + '#ao-vivo', 'assets/img/menu-5.jpg'],
    ['menu.contact', home + '#contato', 'assets/img/menu-6.jpg']
  ];
  const socials = [...D.socials, { name: 'WhatsApp', url: D.wa() }].map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join('');

  const header = document.querySelector('[data-mc="header"]');
  if (header) {
    header.outerHTML = `
    <header class="nav" id="nav">
      <div class="nav__bar">
        <button class="nav__burger" id="menuBtn" aria-controls="menu" aria-expanded="false" data-i18n-aria="nav.menu"><span></span><span></span><span></span></button>
        <a class="nav__logo" id="navLogo" href="${home}#top" aria-label="Mancini"><span class="logo"></span></a>
        <button class="nav__play" id="playerBtn" aria-controls="player" aria-expanded="false" data-i18n-aria="nav.player">
          <svg class="nav__play-icon" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="21"/><path d="M17 13l12 8-12 8z"/></svg>
          <span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </button>
        <div class="player" id="player">
          <div class="player__now">
            <div class="player__video"><img class="player__cover" alt=""></div>
            <div>
              <span class="player__kicker" data-i18n="player.now">Tocando agora</span>
              <strong class="player__title">—</strong>
              <span class="player__artists"></span>
              <div class="player__ctrl">
                <button class="pbtn" data-p="prev" aria-label="Anterior">⏮</button>
                <button class="pbtn pbtn--main" data-p="toggle" aria-label="Play/Pause">▶</button>
                <button class="pbtn" data-p="next" aria-label="Próxima">⏭</button>
              </div>
              <div class="player__prog"><i></i></div>
              <p class="player__msg" role="status"></p>
            </div>
          </div>
          <ol class="player__queue"></ol>
        </div>
      </div>
      <div class="nav__langs">
        <button class="lang" data-lang="pt">PT</button>
        <button class="lang" data-lang="en">EN</button>
      </div>
    </header>

    <div class="menu" id="menu" aria-hidden="true">
      <div class="menu__bg"></div>
      <nav class="menu__in" aria-label="Menu">
        <ul class="menu__list">
          ${links.map(([k, href, img], i) => `
            <li><a class="menu__link" href="${href}" data-img="${img}">
              <span class="menu__num">${String(i + 1).padStart(2, '0')}</span>
              <span class="menu__txt"><span data-i18n="${k}"></span></span>
            </a></li>`).join('')}
        </ul>
        <div class="menu__media ph ph--red"><img id="menuImg" src="${links[0][2]}" alt="" onerror="this.style.opacity=0"></div>
        <div class="menu__foot">${socials}</div>
      </nav>
    </div>
    <div class="cursor" id="cursor" aria-hidden="true"></div>`;
  }

  const footer = document.querySelector('[data-mc="footer"]');
  if (footer) {
    footer.outerHTML = `
    <footer class="footer">
      <div class="footer__top">
        <div class="footer__col"><span class="footer__k">Booking</span><a href="${D.wa()}" target="_blank" rel="noopener">WhatsApp ${D.whatsappLabel}</a></div>
        <div class="footer__col footer__soc">${socials}</div>
        <div class="footer__col"><a href="#top" class="footer__up" data-i18n="footer.top">Voltar ao topo</a></div>
      </div>
      <div class="footer__logo" aria-hidden="true"><span class="footer__word logo"></span></div>
      <div class="footer__bottom"><span>© ${new Date().getFullYear()} Mancini. <span data-i18n="footer.rights"></span></span><span data-i18n="footer.tag">DJ · Todos os estilos</span></div>
    </footer>`;
  }

  I.apply();
})();
