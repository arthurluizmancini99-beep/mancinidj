/* =========================================================
   MANCINI — componentes de conteúdo
   [data-releases]  lista com abas + filtro de ano + capa que segue o mouse
   [data-covers]    carrossel curvo 3D (arrastar, rolar, clicar)
   [data-tour]      tabela de datas
   [data-lives]     3 cards acordeão com vídeo
   [data-mails]     e-mails de contato
   [data-form]      formulário com validação
   ========================================================= */
(function () {
  const D = window.MC_DATA;
  const { t } = window.MC_I18N;
  const hasGsap = () => typeof window.gsap !== 'undefined';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const extUrl = (it) => it.sc || (it.list ? 'https://www.youtube.com/playlist?list=' + it.list : it.yt ? 'https://www.youtube.com/watch?v=' + it.yt : '');
  const fallback = (title) => `onerror="this.onerror=null;this.src=MC_DATA.ph(this.dataset.t)" data-t="${esc(title)}"`;
  const isOn = (it) => window.MCPlayer && window.MCPlayer.playing && window.MCPlayer.current === it;

  /* registro: botões usam data-play="chave" e o player acha o item aqui */
  const ITEMS = window.MC_ITEMS = {};
  const reg = (key, it) => { ITEMS[key] = it; return key; };
  const arrow = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 42L42 22M26 22h16v16" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

  /* ---------------- LANÇAMENTOS ---------------- */
  document.querySelectorAll('[data-releases]').forEach((root) => {
    const listEl = root.querySelector('.rel__list');
    const tabs = root.querySelectorAll('.rel__tab');
    const year = root.querySelector('.year');
    const yearBtn = year.querySelector('.year__btn');
    const yearVal = year.querySelector('.year__val');
    const yearList = year.querySelector('.year__list');
    const limit = +root.dataset.limit || 0;
    const sources = {
      tracks: () => D.tracks.slice().sort((a, b) => (b.year - a.year) || ((a.featured || 99) - (b.featured || 99))),
      playlists: () => D.playlists || [],
      sets: () => D.sets.map((s) => { s.artists = s.artists || s.place || 'Set'; return s; })
    };
    const state = { tab: 'tracks', year: 'all' };
    const items = () => sources[state.tab]().filter((it) => state.year === 'all' || it.year === state.year);

    function buildYears() {
      const ys = [...new Set(sources[state.tab]().map((i) => i.year))].sort((a, b) => b - a);
      yearList.innerHTML = ['all', ...ys].map((y) =>
        `<button role="option" data-year="${y}" class="${y === state.year ? 'is-active' : ''}" aria-selected="${y === state.year}">${y === 'all' ? t('releases.allYears') : y}</button>`).join('');
      yearVal.textContent = state.year === 'all' ? t('releases.allYears') : state.year;
    }

    function render(animate) {
      let list = items();
      const total = list.length;
      if (limit) list = list.slice(0, limit);
      listEl.innerHTML = total ? list.map((it, i) => {
        const key = reg(state.tab + '-' + i + '-' + state.year, it);
        const url = extUrl(it);
        const setIdx = D.sets.indexOf(it);
        const playBtn = it.soon
          ? `<span class="row__play is-soon">${t('releases.soon')}</span>`
          : setIdx > -1 && it.video
            ? `<button class="row__play" data-live="${setIdx}">${t('lives.play')}</button>`
            : `<button class="row__play${isOn(it) ? ' is-playing' : ''}" data-play="${key}">${t(isOn(it) ? 'releases.pause' : 'releases.play')}</button>`;
        return `
        <li class="row" data-cover="${esc(D.cover(it))}">
          <div>
            <h3 class="row__title">${esc(it.title)}</h3>
            <p class="row__artists">${esc(it.artists)}</p>
          </div>
          <div class="row__btns">
            ${playBtn}
            ${url ? `<a class="row__open" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${t(it.sc ? 'releases.openSc' : 'releases.open')}: ${esc(it.title)}">${arrow}</a>` : `<span class="row__open is-off">${arrow}</span>`}
          </div>
        </li>`;
      }).join('') : `<li class="rel__empty">${t('releases.empty')}</li>`;
      if (animate && hasGsap() && !reduce) gsap.fromTo(listEl.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .06, ease: 'expo.out' });
      window.ScrollTrigger && ScrollTrigger.refresh();
    }

    tabs.forEach((tab) => tab.addEventListener('click', () => {
      state.tab = tab.dataset.tab;
      tabs.forEach((x) => { x.classList.toggle('is-active', x === tab); x.setAttribute('aria-selected', x === tab); });
      if (!items().length) state.year = 'all';
      buildYears(); render(true);
    }));
    yearBtn.addEventListener('click', () => {
      const on = !year.classList.contains('is-open');
      year.classList.toggle('is-open', on); yearBtn.setAttribute('aria-expanded', on);
    });
    yearList.addEventListener('click', (e) => {
      const b = e.target.closest('[data-year]'); if (!b) return;
      state.year = b.dataset.year === 'all' ? 'all' : +b.dataset.year;
      year.classList.remove('is-open'); yearBtn.setAttribute('aria-expanded', false);
      buildYears(); render(true);
    });
    document.addEventListener('click', (e) => { if (!year.contains(e.target)) { year.classList.remove('is-open'); yearBtn.setAttribute('aria-expanded', false); } });
    document.addEventListener('mc:lang', () => { buildYears(); render(false); });
    document.addEventListener('mc:player', () => {
      listEl.querySelectorAll('.row__play[data-play]').forEach((b) => {
        const on = isOn(ITEMS[b.dataset.play]);
        b.classList.toggle('is-playing', on);
        b.textContent = t(on ? 'releases.pause' : 'releases.play');
      });
    });

    /* capa que segue o cursor (só desktop) */
    const hc = document.getElementById('hoverCover');
    if (hc && window.matchMedia('(hover: hover)').matches) {
      const img = hc.querySelector('img');
      let x = 0, y = 0, cx = 0, cy = 0, run = false;
      const loop = () => { cx += (x - cx) * .15; cy += (y - cy) * .15; hc.style.left = cx + 'px'; hc.style.top = cy + 'px'; if (run) requestAnimationFrame(loop); };
      listEl.addEventListener('mousemove', (e) => {
        x = e.clientX; y = e.clientY;
        const row = e.target.closest('.row');
        if (row && !e.target.closest('.row__btns')) {
          if (img.getAttribute('src') !== row.dataset.cover) img.src = row.dataset.cover;
          hc.classList.add('is-on');
          if (!run) { run = true; cx = x; cy = y; loop(); }
        } else hc.classList.remove('is-on');
      });
      listEl.addEventListener('mouseleave', () => { hc.classList.remove('is-on'); run = false; });
    }

    buildYears(); render(false);
  });

  /* ---------------- CARROSSEL CURVO 3D ---------------- */
  document.querySelectorAll('[data-covers]').forEach((stage) => {
    const track = stage.querySelector('.covers__track');
    const now = stage.parentElement.querySelector('.covers__now');
    // repete as faixas até ter cartas suficientes para fechar a curva
    const list = [];
    while (list.length < 10) list.push(...D.tracks);
    const N = list.length;
    track.innerHTML = list.map((it, i) => `
      <button class="ccard${it.soon ? ' is-soon' : ''}" data-i="${i}" aria-label="Play — ${esc(it.title)}">
        <span class="ccard__img"><img src="${esc(D.cover(it))}" alt="" loading="lazy" draggable="false" ${fallback(it.title)}></span>
        <span class="ccard__meta"><span class="ccard__num">${String(D.tracks.indexOf(it) + 1).padStart(2, '0')} · ${it.soon ? t('releases.soon') : it.year}</span><span class="ccard__t">${esc(it.title)}</span></span>
        <span class="ccard__play" aria-hidden="true"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="27"/><path d="M22 17l15 10-15 10z"/></svg></span>
      </button>`).join('');
    const cards = [...track.children];

    let pos = 0, target = 0, vel = 0, dragging = false, startX = 0, startT = 0, moved = 0, visible = false, lastCenter = -1;
    const wrap = (v) => ((v % N) + N) % N;
    const playIdx = (i) => { if (window.MCPlayer) { window.MCPlayer.play(list[i]); window.MCPlayer.open(true); } };

    function frame() {
      if (!dragging && !reduce) target += 0.0016;                  // deriva lenta
      const prev = pos;
      pos += (target - pos) * 0.085;                                // inércia
      vel += ((pos - prev) - vel) * 0.2;
      const w = cards[0].offsetWidth || 300;
      const spacing = w * 0.86;
      const bend = Math.max(-1, Math.min(1, vel * 18));             // "entorta" com a velocidade
      cards.forEach((c, i) => {
        let o = wrap(i - pos);
        if (o > N / 2) o -= N;
        const a = Math.abs(o);
        if (a > 6.5) { c.style.visibility = 'hidden'; return; }
        c.style.visibility = 'visible';
        const x = o * spacing;
        const z = -a * a * w * 0.09;
        const y = a * a * w * 0.035;
        const ry = -o * 16 + bend * 18;
        const rz = o * 2.2 + bend * 4;
        const s = 1 - Math.min(a, 4) * 0.04;
        c.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;
        c.style.zIndex = 100 - Math.round(a * 10);
        c.style.opacity = a > 5.5 ? (6.5 - a) : 1;
        c.classList.toggle('is-center', a < 0.5);
      });
      const center = wrap(Math.round(pos));
      if (center !== lastCenter && now) {
        lastCenter = center;
        now.innerHTML = `<b>${String(D.tracks.indexOf(list[center]) + 1).padStart(2, '0')}</b> — ${esc(list[center].title)} · ${esc(list[center].soon ? t('releases.soon') : list[center].artists)}`;
      }
      if (visible) requestAnimationFrame(frame);
    }
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) requestAnimationFrame(frame); }).observe(stage);

    stage.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; startX = e.clientX; startT = target;
      stage.classList.add('is-drag');
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
      target = startT - dx / ((cards[0].offsetWidth || 300) * 0.86);
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false; stage.classList.remove('is-drag');
      target = Math.round(target);
      if (moved < 6) {                                            // foi clique, não arrasto
        const c = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.classList && el.classList.contains('ccard'));
        if (c) {
          const i = +c.dataset.i;
          let o = wrap(i - pos); if (o > N / 2) o -= N;
          if (Math.abs(o) > .5) target = Math.round(pos + o);       // traz pro centro
          else playIdx(i);                                         // já no centro: toca
        }
      }
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target += e.deltaX / 300; }
    }, { passive: false });
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { target = Math.round(target) + 1; e.preventDefault(); }
      if (e.key === 'ArrowLeft') { target = Math.round(target) - 1; e.preventDefault(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playIdx(wrap(Math.round(pos))); }
    });
    /* rolar a página também gira o carrossel */
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { if (!dragging) target += s.getVelocity() / 9000; } });
  });

  /* ---------------- AGENDA ---------------- */
  document.querySelectorAll('[data-tour]').forEach((root) => {
    function render() {
      const limit = +root.dataset.limit || D.tour.length;
      root.innerHTML = `
        <div class="tr tr--head" role="row"><span>${t('tour.date')}</span><span>${t('tour.event')}</span><span class="tr__city">${t('tour.city')}</span><span></span></div>
        ${D.tour.slice(0, limit).map((s) => {
          if (s.private || s.tba) return `<div class="tr tr--row is-private" role="row"><span>${esc(s.date)}</span><span class="tr__ev">${esc(s.event)}</span><span class="tr__city">${esc(s.city)}</span><span class="tr__tix">${t(s.tba ? 'tour.tba' : 'tour.private')}</span></div>`;
          const href = s.link || 'https://www.google.com/search?q=' + encodeURIComponent(`${s.event} ${s.city} ingressos`);
          return `<a class="tr tr--row" role="row" href="${esc(href)}" target="_blank" rel="noopener">
            <span>${esc(s.date)}</span><span class="tr__ev">${esc(s.event)}</span><span class="tr__city">${esc(s.city)}</span><span class="tr__tix">${t('tour.tickets')}</span></a>`;
        }).join('')}`;
    }
    render();
    document.addEventListener('mc:lang', render);
  });

  /* ---------------- AO VIVO (acordeão) ---------------- */
  document.querySelectorAll('[data-lives]').forEach((row) => {
    const sets = D.sets.slice(0, 3);
    row.dataset.count = sets.length;
    row.innerHTML = sets.map((s, i) => `
      <article class="live" data-i="${i}">
        <button class="live__thumb" aria-label="${t('lives.play')}: ${esc(s.title)}">
          <img class="live__bg" src="${esc(s.thumb || D.cover(s))}" alt="" loading="lazy" ${fallback(s.title)}>
          <span class="live__ic" aria-hidden="true"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="27"/><path d="M22 17l15 10-15 10z"/></svg></span>
        </button>
        <div class="live__info"><strong>${esc(s.title)}</strong><small>${[esc(s.place), s.year].filter(Boolean).join(' · ')}</small></div>
        <div class="live__frame"><div></div></div>
        <button class="live__close" aria-label="${t('lives.close')}">×</button>
      </article>`).join('');
    const cards = [...row.children];
    const players = new Map();

    function collapse() {
      row.classList.remove('has-active');
      cards.forEach((c) => c.classList.remove('is-active'));
      players.forEach((p) => { try { p.pauseVideo ? p.pauseVideo() : p.pause(); } catch (e) { /* ok */ } });
      setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 900);
    }
    cards.forEach((card, i) => {
      card.querySelector('.live__thumb').addEventListener('click', async () => {
        cards.forEach((c) => c.classList.toggle('is-active', c === card));
        row.classList.add('has-active');
        window.MCPlayer && window.MCPlayer.pause();
        const frameBox = card.querySelector('.live__frame');
        players.forEach((p, k) => { if (k !== i) { try { p.pauseVideo ? p.pauseVideo() : p.pause(); } catch (e) { /* ok */ } } });
        if (players.has(i)) { const p = players.get(i); p.playVideo ? p.playVideo() : p.play().catch(() => {}); }
        else if (sets[i].video) {
          frameBox.innerHTML = `<video src="${esc(sets[i].video)}" poster="${esc(sets[i].thumb || '')}" controls autoplay playsinline></video>`;
          const v = frameBox.querySelector('video'); players.set(i, v); v.play().catch(() => {});
        }
        else if (!sets[i].yt) { frameBox.innerHTML = `<p class="live__empty">${t('player.none')}</p>`; }
        else players.set(i, await window.MCYT.create(frameBox.querySelector('div'), sets[i].yt, { onError: () => window.MCYT.blocked(frameBox, sets[i].yt, sets[i].thumb) }));
        setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 900);
      });
      card.querySelector('.live__close').addEventListener('click', collapse);
    });
  });

  /* ---------------- E-MAILS ---------------- */
  document.querySelectorAll('[data-mails]').forEach((box) => {
    const render = () => {
      box.innerHTML = `<p><span>${t('contact.whatsapp')}</span><br><a href="${esc(D.wa())}" target="_blank" rel="noopener">${esc(D.whatsappLabel)}</a></p>` +
        D.contacts.map((m) => `<p><span>${t(m.key)}</span><br><a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.label)}</a></p>`).join('') +
        `<a class="btn btn--wa" href="${esc(D.wa())}" target="_blank" rel="noopener"><span class="btn__txt">${t('contact.waBtn')}</span><span class="btn__ic" aria-hidden="true">↗</span></a>`;
    };
    render(); document.addEventListener('mc:lang', render);
  });

  /* ---------------- FORMULÁRIO ---------------- */
  document.querySelectorAll('[data-form]').forEach((form) => {
    const status = form.querySelector('.form__status');
    const btn = form.querySelector('[type="submit"]');
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

    function check(field) {
      const wrap = field.closest('.field'); if (!wrap) return true;
      const v = field.value.trim();
      let msg = '';
      if (!v) msg = t('form.req');
      else if (field.type === 'email' && !emailOk(v)) msg = t('form.mail');
      else if (field.dataset.contact && !emailOk(v) && v.replace(/\D/g, '').length < 10) msg = t('form.contact');
      wrap.classList.toggle('is-invalid', !!msg);
      wrap.querySelector('.field__err').textContent = msg;
      field.setAttribute('aria-invalid', !!msg);
      return !msg;
    }
    form.querySelectorAll('input[required], textarea[required]').forEach((f) => {
      f.addEventListener('blur', () => f.value && check(f));
      f.addEventListener('input', () => f.closest('.field').classList.contains('is-invalid') && check(f));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form__status'; status.textContent = '';
      const fields = [...form.querySelectorAll('input[required], textarea[required]')];
      const ok = fields.map(check).every(Boolean);
      if (!ok) { status.classList.add('is-err'); status.textContent = t('form.invalid'); fields.find((f) => f.getAttribute('aria-invalid') === 'true').focus(); return; }
      if (form._gotcha && form._gotcha.value) return;              // honeypot anti-spam
      const data = Object.fromEntries(new FormData(form)); delete data._gotcha;
      const label = btn.querySelector('.btn__txt');
      btn.disabled = true; label.textContent = t('form.sending');
      try {
        if (D.formEndpoint) {
          const r = await fetch(D.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
          if (!r.ok) throw new Error('HTTP ' + r.status);
          status.textContent = t('form.ok');
        } else {
          const msg = `Olá, Mancini! Sou ${data.name} (${data.email}).\nAssunto: ${data.subject}\n\n${data.message}`;
          const w = window.open(D.wa(msg), '_blank');     // nova aba; se o navegador bloquear, abre na mesma
          if (w) w.opener = null; else location.href = D.wa(msg);
          status.textContent = t('form.okWa');
        }
        status.classList.add('is-ok'); form.reset();
      } catch (err) {
        status.classList.add('is-err'); status.textContent = t('form.err');
      } finally {
        btn.disabled = false; label.textContent = t('form.send');
      }
    });
  });

  /* ---------------- DESTAQUE: textos vindos do data.js ---------------- */
  document.querySelectorAll('[data-latest]').forEach((el) => { const v = D.latest[el.dataset.latest]; if (v) el.textContent = v; });
  const latestBtn = document.querySelector('[data-play-latest]');
  if (latestBtn) {
    reg('latest', D.latest);
    const label = () => { latestBtn.querySelector('.btn-play__txt').textContent = t(D.latest.soon ? 'latest.soon' : isOn(D.latest) ? 'latest.pause' : 'latest.play'); };
    if (D.latest.soon) { latestBtn.classList.add('is-soon'); latestBtn.disabled = true; } else latestBtn.dataset.play = 'latest';
    label();
    document.addEventListener('mc:player', label);
    document.addEventListener('mc:lang', label);
  }

  /* "Assistir" na aba Sets: rola até "Ao vivo" e abre o card */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-live]'); if (!b) return;
    const card = document.querySelector(`[data-lives] .live[data-i="${b.dataset.live}"] .live__thumb`);
    const sec = document.getElementById('ao-vivo'); if (!card || !sec) return;
    sec.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => card.click(), 900);
  });
})();
