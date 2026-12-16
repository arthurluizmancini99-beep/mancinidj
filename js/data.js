/* =========================================================
   MANCINI — conteúdo do site
   >>> Para atualizar o site, edite só este arquivo. <<<
   Cada faixa pode tocar de 2 jeitos:
     `sc` = link da faixa no SoundCloud (toca no player do site)
     `yt` = ID do vídeo no YouTube (o que vem depois de "watch?v=")
   `cover` = capa (link ou arquivo em assets/img/). Sem capa, o site gera uma.
   `soon: true` = aparece como "Em breve" (sem tocar).
   ========================================================= */
window.MC_DATA = {
  artist: 'Mancini',
  /* Booking pelo WhatsApp: número com DDI + DDD, só dígitos */
  whatsapp: '5535992550605',
  whatsappLabel: '(35) 99255-0605',
  whatsappText: 'Olá, Mancini! Vim pelo site e quero falar sobre booking.',
  // Opcional: URL do Formspree/Getform para o formulário enviar por e-mail em vez de abrir o WhatsApp.
  formEndpoint: '',

  /* Contatos da seção Booking (o WhatsApp entra automático no topo) */
  contacts: [
    { key: 'contact.instagram', label: '@mancinidj', url: 'https://www.instagram.com/mancinidj' },
    { key: 'contact.soundcloud', label: 'Faixas e sets', url: 'https://soundcloud.com/arthur-531193897' }
  ],

  /* Redes (menu e rodapé) — para adicionar Spotify/YouTube, copie uma linha */
  socials: [
    { name: 'Instagram', url: 'https://www.instagram.com/mancinidj' },
    { name: 'SoundCloud', url: 'https://soundcloud.com/arthur-531193897' }
  ],

  /* link do WhatsApp com mensagem pronta */
  wa(text) { return 'https://wa.me/' + this.whatsapp + '?text=' + encodeURIComponent(text || this.whatsappText); },

  /* Destaque (seção vermelha com o recorte) — quando lançar, troque soon:false e coloque o `sc` */
  latest: { soon: true, sc: '', title: 'M.E.R (My Escape Room)', l1: 'My', l2: 'Escape', l3: 'Room', meta: 'Mancini · M.E.R', artists: 'Mancini' },

  /* Faixas e sets do SoundCloud — `featured` define a ordem na home */
  tracks: [
    { sc: 'https://soundcloud.com/arthur-531193897/warmup-house-music', title: 'Warmup House', artists: 'Mancini', year: 2026, featured: 1,
      cover: 'https://i1.sndcdn.com/artworks-EQEIBmHUy9i0RloC-5EGr8Q-t500x500.jpg' },
    { sc: 'https://soundcloud.com/arthur-531193897/ibiza-vibes-set', title: 'Sunset Vibes', artists: 'Mancini', year: 2026, featured: 3,
      cover: 'https://i1.sndcdn.com/artworks-Q0l9p3s0xVYyCCKe-ojbxcA-t500x500.jpg' },
    { soon: true, title: 'M.E.R (My Escape Room)', artists: 'Mancini', year: 2026, featured: 4 },
    { soon: true, title: 'Bola de Meia (Afro House Edit)', artists: 'Mancini', year: 2026, featured: 5 }
  ],

  /* Sets em vídeo — aparecem em "Ao vivo" e na aba "Sets" (EDITAR nomes, locais e datas) */
  sets: [
    { video: 'assets/video/set-2.mp4', thumb: 'assets/img/set-2.jpg', title: 'Night Session', place: 'Local do evento', year: 2026 },
    { video: 'assets/video/set-4.mp4', thumb: 'assets/img/set-4.jpg', title: 'Live no Deck', place: 'Local do evento', year: 2026 },
    { video: 'assets/video/set-1.mp4', thumb: 'assets/img/set-1.jpg', title: 'Day Set', place: 'Local do evento', year: 2026 }
  ],

  /* Agenda — `link` = página de ingressos; `private: true` = evento fechado (sem link); `tba: true` = "Em breve" (sem link) */
  tour: [
    { date: '05.12.26', event: 'Farrazinha', city: 'Guaxupé, MG', link: '' },
    { date: '11.12.26', event: 'Roça Grill', city: 'Guaxupé, MG', private: true },
    { date: '11.12.26', event: 'Triade Sunset', city: 'Guaxupé, MG', link: '' },
    { date: '18.12.26', event: 'Evento privado', city: 'Uberlândia, MG', private: true },
    { date: '26.12.26', event: 'A ser anunciado', city: 'Guaxupé, MG', tba: true }
  ],

  /* Capa: própria > thumbnail do YouTube > capa gerada */
  cover(it) {
    if (it.cover) return it.cover;
    if (it.yt) return 'https://i.ytimg.com/vi/' + it.yt + '/hqdefault.jpg';
    return this.ph(it.title);
  },
  /* capa gerada (também usada se a capa não carregar) */
  ph(title) {
    const hue = [...String(title)].reduce((a, c) => a + c.charCodeAt(0), 0);
    const bg = ['#e2321b', '#efe8dc', '#161616'][hue % 3];
    const fg = bg === '#efe8dc' ? '#0b0b0b' : '#efe8dc';
    const t = String(title).replace(/[&<>"']/g, '').slice(0, 22).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/><text x="24" y="70" font-family="monospace" font-size="16" fill="${fg}" opacity=".7">MANCINI</text><text x="200" y="260" text-anchor="middle" font-family="Impact,Anton,sans-serif" font-size="200" fill="${fg}" opacity=".12">?</text><text x="24" y="370" font-family="Impact,Anton,sans-serif" font-size="30" fill="${fg}">${t}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
};
