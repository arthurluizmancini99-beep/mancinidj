# Site Mancini — template

Estrutura e interações replicadas do site do LIU (liu-site-oficial.vercel.app), reescritas com a identidade do Mancini (paleta tinta e concreto: preto, creme e vermelho).
Site estático: HTML + CSS + JS puro, sem build. Bibliotecas via CDN: GSAP 3.12.5 + ScrollTrigger e Lenis 1.1.13.

## Estrutura
```
index.html          páginas e seções (ordem: hero, sobre, destaque, lançamentos, discografia, agenda, ao vivo, booking)
css/style.css       todo o visual; variáveis de cor/fonte no :root
js/data.js          >>> CONTEÚDO: músicas, playlists, sets, agenda, e-mails, redes <<<
js/i18n.js          textos PT/EN (bio, títulos, botões)
js/layout.js        navbar de vidro, menu tela cheia, player, footer, cursor
js/player.js        player do YouTube na navbar + fila
js/sections.js      lista com filtros, carrossel 3D, agenda, cards ao vivo, formulário
js/main.js          animações (preloader, revelações, pins, parallax, scroll suave)
assets/             coloque aqui suas fotos, vídeos e logo (ver abaixo)
```

## O que editar
1. **js/data.js** — faixas (link do SoundCloud em `sc` ou ID do YouTube em `yt`), sets em vídeo, agenda, WhatsApp e redes.
   O player da navbar toca o SoundCloud direto no site. `soon: true` marca uma faixa como "Em breve".
2. **js/i18n.js** — bio (`about.p1..p3`), frases do hero, textos do booking.
3. **css/style.css** — cores em `--black`, `--white` (creme), `--accent` (vermelho).
4. **Logo** — hoje é a letra "M" com o "?" vermelho (`.mark`). Para usar o seu SVG, troque os `<span class="mark">M</span>` em `index.html` e `js/layout.js` por `<img src="assets/svg/logo.svg" alt="">`.

## Mídia (já incluída — para trocar, substitua o arquivo mantendo o nome)
| Arquivo | Onde aparece | Tamanho sugerido |
|---|---|---|
| assets/video/hero.mp4 e hero-mobile.mp4 | fundo do topo | 1920×1080 / 720×1280, até ~8 MB, sem áudio |
| assets/video/hero-poster.jpg | frame enquanto o vídeo carrega | 1920×1080 |
| assets/img/about.jpg | foto grande do "Sobre" | 1920×1280 |
| assets/img/latest-cutout.webp | destaque: recorte com fundo transparente na frente do título | ~900×1600 |
| assets/video/set-1..3.mp4 + assets/img/set-1..3.jpg | cards "Ao vivo" e aba Sets | vertical, até ~5 MB |
| assets/img/tour.jpg | foto que encolhe na agenda | 1200×1500 |
| assets/img/contact.jpg | foto pequena do booking | 720×900 |
| assets/img/menu-1..6.jpg | foto que troca no menu ao passar o mouse | 1200×1500 |

## Contato e formulário
O formulário abre o WhatsApp (35) 99255-0605 com a mensagem do visitante já escrita. Número, Instagram e SoundCloud ficam no `data.js` (`whatsapp`, `contacts`, `socials`).
Se um dia quiser receber por e-mail, crie um form grátis no Formspree e cole a URL em `formEndpoint`.

## Publicar (grátis)
- **Vercel**: crie um repositório no GitHub com esta pasta → vercel.com → Add New Project → importe o repo → Deploy (sem configurar nada).
- **Netlify**: arraste a pasta inteira em app.netlify.com/drop.
- Testar no PC: abra a pasta no VS Code e use a extensão Live Server (abrir o index.html direto com duplo clique também funciona, mas o player do YouTube precisa de servidor).

## Efeitos incluídos
Preloader com contador e logo que voa até a navbar · navbar de vidro que some ao descer · menu tela cheia com troca de foto · scroll suave (Lenis) · cursor customizado · títulos que sobem palavra por palavra · texto do "Sobre" que acende com a rolagem (seção presa no desktop) · destaque em camadas com botão Play · lista de lançamentos com abas, filtro de ano e capa que segue o mouse · carrossel curvo 3D arrastável que gira com a rolagem · foto da agenda que começa em tela cheia e encolhe · tabela de datas com hover invertido · cards "Ao vivo" que expandem e tocam o vídeo · "Booking" com letras esticando e letra cursiva se desenhando · formulário com validação e anti-spam · footer com nome gigante se abrindo · PT/EN com memória · respeita "reduzir movimento".
