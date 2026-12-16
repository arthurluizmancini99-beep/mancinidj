/* =========================================================
   MANCINI — textos PT / EN
   data-i18n="chave"        → textContent
   data-i18n-html="chave"   → innerHTML (aceita <br>)
   data-i18n-ph="chave"     → placeholder
   data-i18n-aria="chave"   → aria-label
   ========================================================= */
(function () {
  const dict = {
    pt: {
      'skip': 'Pular para o conteúdo',
      'nav.menu': 'Abrir menu', 'nav.close': 'Fechar menu', 'nav.player': 'Player',
      'menu.home': 'Início', 'menu.about': 'Sobre', 'menu.music': 'Música', 'menu.tour': 'Agenda', 'menu.live': 'Ao vivo', 'menu.contact': 'Booking',
      'hero.left': 'Mancini — DJ',
      'hero.right': 'Todos os estilos. Qualquer pista.',
      'hero.scroll': 'Role',
      'about.kicker': 'Sobre Mancini',
      'about.title': 'Desde sempre apaixonado pela música.',
      'about.p1': 'Mancini é DJ e toca todos os estilos. É apaixonado pela música desde sempre, e leva consigo as referências que marcaram essa história: a house music, a MPB e a disco.',
      'about.p2': 'Cada set é montado lendo o público: do warm-up tranquilo ao pico da noite, ele transita entre gêneros sem perder a energia e sem fórmula pronta.',
      'about.p3': 'Se apresenta em todo tipo de ambiente — clubes, baladas, festas particulares e eventos corporativos —, sempre com o mesmo objetivo: fazer a pista se sentir em casa.',
      'latest.label': 'Próximo lançamento', 'latest.play': 'Play', 'latest.pause': 'Pause', 'latest.soon': 'Em breve',
      'releases.title': 'Todos<br>lançamentos', 'releases.all': 'Músicas e sets', 'releases.playlists': 'Playlists', 'releases.sets': 'Sets em vídeo',
      'releases.allYears': 'Todos', 'releases.play': 'Play', 'releases.pause': 'Pause', 'releases.open': 'Abrir no YouTube', 'releases.openSc': 'Abrir no SoundCloud', 'releases.soon': 'Em breve', 'releases.empty': 'Nada por aqui ainda.',
      'covers.kicker': 'Discografia', 'covers.title': 'Arraste para explorar', 'covers.hint': 'Arraste · Role · Clique para tocar',
      'tour.dates': 'Próximas datas', 'tour.live': 'Vem pra pista.', 'tour.title': 'Agenda',
      'tour.date': 'Data', 'tour.event': 'Evento', 'tour.city': 'Cidade', 'tour.tickets': 'Ingressos', 'tour.private': 'Fechado', 'tour.tba': 'Em breve',
      'lives.title': 'Ao vivo', 'lives.play': 'Assistir', 'lives.close': 'Fechar',
      'contact.text': 'Clubes, baladas, festas particulares e eventos corporativos. Conta a ideia que a gente monta o set.',
      'contact.whatsapp': 'WhatsApp:', 'contact.instagram': 'Instagram:', 'contact.soundcloud': 'SoundCloud:', 'contact.waBtn': 'Chamar no WhatsApp',
      'form.title': 'Mande sua mensagem', 'form.name': 'Nome', 'form.email': 'Seu WhatsApp ou e-mail', 'form.subject': 'Assunto', 'form.message': 'Mensagem',
      'form.send': 'Enviar no WhatsApp', 'form.sending': 'Enviando…', 'form.req': 'Campo obrigatório', 'form.mail': 'E-mail inválido', 'form.contact': 'Informe um WhatsApp ou e-mail válido',
      'form.invalid': 'Confira os campos destacados.', 'form.ok': 'Mensagem enviada. Valeu!', 'form.okMail': 'Abrindo seu e-mail…', 'form.okWa': 'Abrindo o WhatsApp com sua mensagem…', 'form.err': 'Não deu pra enviar. Tente de novo.',
      'player.none': 'Adicione o link do SoundCloud desta faixa em js/data.js', 'player.soon': 'Em breve — ainda não lançada.', 'player.openSc': 'Ouvir no SoundCloud', 'player.now': 'Tocando agora', 'player.blocked': 'Este vídeo só toca no YouTube',
      'footer.top': 'Voltar ao topo', 'footer.rights': 'Todos os direitos reservados.', 'footer.tag': 'DJ · Todos os estilos'
    },
    en: {
      'skip': 'Skip to content',
      'nav.menu': 'Open menu', 'nav.close': 'Close menu', 'nav.player': 'Player',
      'menu.home': 'Home', 'menu.about': 'About', 'menu.music': 'Music', 'menu.tour': 'Tour', 'menu.live': 'Live', 'menu.contact': 'Booking',
      'hero.left': 'Mancini — DJ',
      'hero.right': 'Every style. Any dance floor.',
      'hero.scroll': 'Scroll',
      'about.kicker': 'About Mancini',
      'about.title': 'In love with music, always.',
      'about.p1': 'Mancini is a DJ who plays every style. He has always been in love with music, and carries the references that shaped that story: house music, MPB and disco.',
      'about.p2': 'Every set is built by reading the crowd: from a laid-back warm-up to peak time, he moves across genres without losing energy and without a fixed formula.',
      'about.p3': 'He performs in all kinds of settings — clubs, parties, private events and corporate events — always with the same goal: making the dance floor feel at home.',
      'latest.label': 'Next release', 'latest.play': 'Play', 'latest.pause': 'Pause', 'latest.soon': 'Coming soon',
      'releases.title': 'All<br>releases', 'releases.all': 'Tracks & mixes', 'releases.playlists': 'Playlists', 'releases.sets': 'Video sets',
      'releases.allYears': 'All', 'releases.play': 'Play', 'releases.pause': 'Pause', 'releases.open': 'Open on YouTube', 'releases.openSc': 'Open on SoundCloud', 'releases.soon': 'Soon', 'releases.empty': 'Nothing here yet.',
      'covers.kicker': 'Discography', 'covers.title': 'Drag to explore', 'covers.hint': 'Drag · Scroll · Click to play',
      'tour.dates': 'Upcoming dates', 'tour.live': 'See you on the floor.', 'tour.title': 'Tour',
      'tour.date': 'Date', 'tour.event': 'Event', 'tour.city': 'City', 'tour.tickets': 'Tickets', 'tour.private': 'Private', 'tour.tba': 'Soon',
      'lives.title': 'Live', 'lives.play': 'Watch', 'lives.close': 'Close',
      'contact.text': 'Clubs, parties, private and corporate events. Tell us the idea and we will build the set.',
      'contact.whatsapp': 'WhatsApp:', 'contact.instagram': 'Instagram:', 'contact.soundcloud': 'SoundCloud:', 'contact.waBtn': 'Message on WhatsApp',
      'form.title': 'Send a message', 'form.name': 'Name', 'form.email': 'Your WhatsApp or email', 'form.subject': 'Subject', 'form.message': 'Message',
      'form.send': 'Send on WhatsApp', 'form.sending': 'Sending…', 'form.req': 'Required field', 'form.mail': 'Invalid email', 'form.contact': 'Enter a valid phone or email',
      'form.invalid': 'Check the highlighted fields.', 'form.ok': 'Message sent. Thanks!', 'form.okMail': 'Opening your email…', 'form.okWa': 'Opening WhatsApp with your message…', 'form.err': 'Could not send. Try again.',
      'player.none': 'Add this track’s SoundCloud link in js/data.js', 'player.soon': 'Coming soon — not released yet.', 'player.openSc': 'Listen on SoundCloud', 'player.now': 'Now playing', 'player.blocked': 'This video only plays on YouTube',
      'footer.top': 'Back to top', 'footer.rights': 'All rights reserved.', 'footer.tag': 'DJ · Every style'
    }
  };

  let lang = 'pt';
  try { lang = localStorage.getItem('mc-lang') || 'pt'; } catch (e) { /* sem storage */ }
  if (!dict[lang]) lang = 'pt';

  const t = (k) => (dict[lang] && dict[lang][k]) ?? dict.pt[k] ?? k;

  function apply(root = document) {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === lang));
  }

  function set(l) {
    if (!dict[l] || l === lang) return;
    lang = l;
    try { localStorage.setItem('mc-lang', l); } catch (e) { /* ok */ }
    apply();
    document.dispatchEvent(new CustomEvent('mc:lang', { detail: { lang } }));
  }

  window.MC_I18N = { t, set, apply, get lang() { return lang; } };
  apply();
})();
