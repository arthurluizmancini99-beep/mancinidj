/* =========================================================
   MANCINI — player da navbar (SoundCloud + YouTube)
   window.MCYT      → cria players do YouTube em qualquer lugar
   window.MCPlayer  → player global (fila = MC_DATA.tracks)
   Evento 'mc:player' avisa o resto do site quando toca/pausa
   ========================================================= */
(function () {
  const D = window.MC_DATA;
  const { t } = window.MC_I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const loadScript = (src, ready) => new Promise((res) => {
    if (ready()) return res();
    const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = () => res(); document.head.appendChild(s);
  });

  /* ---------- YouTube ---------- */
  let ytP = null;
  function ytApi() {
    if (ytP) return ytP;
    ytP = new Promise((res) => {
      if (window.YT && window.YT.Player) return res(window.YT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); res(window.YT); };
      loadScript('https://www.youtube.com/iframe_api', () => false);
    });
    return ytP;
  }
  const all = new Set();
  window.MCYT = {
    async create(holder, id, opts = {}) {
      const YT = await ytApi();
      return new Promise((res) => {
        const p = new YT.Player(holder, {
          videoId: id,
          playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, ...(opts.list ? { listType: 'playlist', list: opts.list } : {}) },
          events: {
            onReady: () => res(p),
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.PLAYING) all.forEach((o) => { if (o !== p) { try { o.pauseVideo(); } catch (_) { /* ok */ } } });
              opts.onState && opts.onState(e);
            },
            onError: (e) => { opts.onError && opts.onError(e); res(p); }
          }
        });
        all.add(p);
      });
    },
    blocked(box, id, thumb) {
      box.innerHTML = `<a class="yt-blocked" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">
        <img src="${thumb || 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'}" alt=""><span>${t('player.blocked')} ↗</span></a>`;
    }
  };

  /* ---------- player da navbar ---------- */
  const btn = $('#playerBtn'), box = $('#player');
  if (!btn || !box) return;
  const ui = {
    media: $('.player__video', box), cover: $('.player__cover', box), title: $('.player__title', box), artists: $('.player__artists', box),
    toggle: $('[data-p="toggle"]', box), prog: $('.player__prog i', box), msg: $('.player__msg', box), queue: $('.player__queue', box)
  };
  const queue = () => D.tracks;
  const scSrc = (url) => 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) +
    '&auto_play=true&visual=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&color=%23e2321b';

  const P = {
    engine: null, yt: null, sc: null, current: null, playing: false, idx: -1, pos: 0, dur: 0,
    open(on) {
      const v = on ?? !box.classList.contains('is-open');
      box.classList.toggle('is-open', v);
      btn.setAttribute('aria-expanded', v);
    },
    emit() {
      btn.classList.toggle('is-playing', this.playing);
      ui.toggle.textContent = this.playing ? '❚❚' : '▶';
      ui.queue.querySelectorAll('li').forEach((li, i) => li.classList.toggle('is-on', i === this.idx));
      document.dispatchEvent(new CustomEvent('mc:player', { detail: { playing: this.playing } }));
    },
    show(item) {
      this.current = item;
      this.idx = queue().indexOf(item);
      ui.title.textContent = item.title;
      ui.artists.textContent = item.artists || '';
      ui.cover.src = D.cover(item);
      ui.msg.textContent = '';
    },
    stop() {
      try { this.yt && this.yt.pauseVideo(); } catch (e) { /* ok */ }
      try { this.sc && this.sc.pause(); } catch (e) { /* ok */ }
    },
    async play(item) {
      this.show(item);
      this.stop();
      box.classList.remove('is-sc', 'is-yt');
      if (item.sc) return this.playSC(item);
      if (item.yt) return this.playYT(item);
      this.engine = null; this.playing = false;
      ui.msg.textContent = item.soon ? t('player.soon') : t('player.none');
      this.emit();
    },
    async playSC(item) {
      this.engine = 'sc'; box.classList.add('is-sc');
      if (this.sc) { this.sc.load(item.sc, { auto_play: true, visual: true, show_comments: false, hide_related: true, color: '#e2321b' }); return; }
      const f = document.createElement('iframe');
      f.className = 'player__sc'; f.allow = 'autoplay'; f.title = 'SoundCloud'; f.src = scSrc(item.sc);
      ui.media.appendChild(f);
      await loadScript('https://w.soundcloud.com/player/api.js', () => window.SC && window.SC.Widget);
      if (!window.SC) { ui.msg.innerHTML = `<a href="${item.sc}" target="_blank" rel="noopener">${t('player.openSc')} ↗</a>`; return; }
      const W = window.SC.Widget, E = W.Events;
      this.sc = W(f);
      this.sc.bind(E.PLAY, () => { if (this.engine === 'sc') { this.playing = true; this.emit(); } });
      this.sc.bind(E.PAUSE, () => { if (this.engine === 'sc') { this.playing = false; this.emit(); } });
      this.sc.bind(E.FINISH, () => { this.playing = false; this.next(); });
      this.sc.bind(E.PLAY_PROGRESS, (e) => { this.pos = e.relativePosition || 0; });
      this.sc.bind(E.ERROR, () => { ui.msg.textContent = t('player.blocked'); });
    },
    async playYT(item) {
      this.engine = 'yt'; box.classList.add('is-yt');
      if (this.yt && this.yt.loadVideoById) { this.yt.loadVideoById(item.yt); return; }
      const holder = document.createElement('div'); holder.id = 'ytAudio'; ui.media.appendChild(holder);
      this.yt = await window.MCYT.create(holder, item.yt, {
        list: item.list,
        onState: (e) => {
          if (this.engine !== 'yt') return;
          const S = window.YT.PlayerState;
          this.playing = e.data === S.PLAYING;
          if (e.data === S.ENDED) this.next();
          this.emit();
        },
        onError: () => { ui.msg.textContent = t('player.blocked'); this.playing = false; this.emit(); }
      });
    },
    pause() { this.stop(); },
    toggle(item) {
      if (item && item !== this.current) return this.play(item);
      if (!this.current) return this.play(queue()[0]);
      if (!this.engine) return this.play(this.current);
      if (this.engine === 'sc') this.sc ? this.sc.toggle() : null;
      else this.playing ? this.yt.pauseVideo() : this.yt.playVideo();
    },
    next() { const q = queue(); this.play(q[(this.idx + 1) % q.length]); },
    prev() { const q = queue(); this.play(q[(this.idx - 1 + q.length) % q.length]); }
  };
  window.MCPlayer = P;

  ui.queue.innerHTML = queue().map((it, i) => `<li><button data-q="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${it.title.replace(/</g, '&lt;')}${it.soon ? ` <em>${t('releases.soon')}</em>` : ''}</button></li>`).join('');
  ui.queue.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); b && P.play(queue()[+b.dataset.q]); });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    if (b.dataset.p === 'toggle') P.toggle(); else P[b.dataset.p]();
  });
  ui.cover.addEventListener('error', () => { if (P.current) ui.cover.src = D.ph(P.current.title); });
  btn.addEventListener('click', () => { P.open(); if (!P.current) P.show(queue()[0]); });
  document.addEventListener('click', (e) => { if (!box.contains(e.target) && !btn.contains(e.target) && !e.target.closest('[data-play],[data-covers]')) P.open(false); });

  /* botões [data-play="chave"] tocam o item registrado em window.MC_ITEMS */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-play]'); if (!b) return;
    const item = window.MC_ITEMS && window.MC_ITEMS[b.dataset.play];
    if (!item) return;
    P.toggle(item); P.open(true);
  });

  /* barra de progresso */
  setInterval(() => {
    if (P.engine === 'sc') { ui.prog.style.transform = `scaleX(${P.pos})`; return; }
    if (P.engine === 'yt' && P.yt && P.yt.getDuration) {
      const d = P.yt.getDuration() || 0;
      ui.prog.style.transform = `scaleX(${d ? P.yt.getCurrentTime() / d : 0})`;
    }
  }, 500);
})();
