(function () {
  'use strict';
  var D = window.ACERVO;
  var feed = document.getElementById('feed');
  var chipsEl = document.getElementById('chips');
  var somBtn = document.getElementById('som');
  var aGeral = document.getElementById('a-geral');
  var aPrim = document.getElementById('a-prim');
  var dica = document.getElementById('dica');
  var folha = document.getElementById('folha');

  var OFICIAL = 'https://www.churchofjesuschrist.org';
  var ORDEM_TEMAS = ['ordenancas', 'ministracao', 'jesus', 'escrituras', 'restauracao', 'familia', 'jovens', 'missionaria', 'fe', 'natal'];

  var S = { area: 'geral', filtro: 'todos', lista: [], cards: [], ativo: -1, som: false, curtidos: [], video: null, atual: null, itemFolha: null };

  /* ---------- armazenamento (pode falhar, nunca quebra) ---------- */
  function ler(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  S.curtidos = ler('acervo.curtidos', []);

  /* ---------- utilidades ---------- */
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
  function semente() {
    var s = null;
    try { s = sessionStorage.getItem('acervo.seed'); if (!s) { s = String(Math.floor(Math.random() * 1e9)); sessionStorage.setItem('acervo.seed', s); } } catch (e) {}
    return Number(s) || 12345;
  }
  function embaralhar(arr, seed) {
    var a = arr.slice(), x = seed;
    function rnd() { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function urlVideo(h) {
    var c = navigator.connection || {};
    var bom = !c.saveData && (c.effectiveType === '4g' || !c.effectiveType) && (c.downlink == null || c.downlink >= 6);
    return 'https://binary-lookup.churchofjesuschrist.org/v1/assets/' + h + '/' + (bom ? '720' : '360') + '/default.mp4';
  }
  function poster(h) { return OFICIAL + '/imgs/' + h + '/full/640,/0/default'; }
  function paginaOficial(it) { return OFICIAL + '/media/video/' + it.id + '?lang=por'; }
  function linkCompartilhar(it) {
    var base = location.href.split('#')[0].split('?')[0];
    return base + '?a=' + (S.area === 'primaria' ? 'p' : 'g') + '&v=' + encodeURIComponent(it.id);
  }
  function nomeTema(it) { return S.area === 'primaria' ? it.c : (D.temas[it.c] || ''); }

  /* ---------- player único (mantém a permissão de som ao trocar de vídeo) ---------- */
  function criarVideo() {
    var v = document.createElement('video');
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'auto'; v.muted = !S.som;
    v.addEventListener('timeupdate', function () {
      if (!S.atual || !v.duration) return;
      S.atual.querySelector('.prog i').style.width = (v.currentTime / v.duration * 100) + '%';
    });
    v.addEventListener('ended', proximo);
    v.addEventListener('error', function () { if (S.atual) S.atual.classList.add('falhou'); });
    v.addEventListener('playing', function () { if (S.atual) { S.atual.classList.remove('pausado', 'falhou'); } });
    return v;
  }
  function tocar() {
    var v = S.video; if (!v) return;
    v.muted = !S.som;
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      if (!v.muted) { v.muted = true; setSom(false, true); var q = v.play(); if (q && q.catch) q.catch(function () { if (S.atual) S.atual.classList.add('pausado'); }); }
      else if (S.atual) S.atual.classList.add('pausado');
    });
  }
  function ativar(i) {
    if (i === S.ativo || !S.cards[i]) return;
    var antigo = S.atual;
    if (S.video) { S.video.pause(); }
    if (antigo) { antigo.classList.remove('pausado', 'falhou'); var pr = antigo.querySelector('.prog i'); if (pr) pr.style.width = '0'; }
    S.ativo = i;
    var card = S.cards[i]; S.atual = card;
    var it = S.lista[i];
    [i - 1, i, i + 1].forEach(function (k) { var c = S.cards[k]; if (c) { var im = c.querySelector('img.poster'); if (im && !im.src) im.src = poster(S.lista[k].h); } });
    if (!S.video) S.video = criarVideo();
    var player = card.querySelector('.player');
    player.insertBefore(S.video, player.querySelector('.toque'));
    S.video.src = urlVideo(it.h);
    S.video.currentTime = 0;
    tocar();
  }
  function proximo() {
    var n = S.ativo + 1; if (n >= S.cards.length) n = 0;
    S.cards[n].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function alternar() {
    var v = S.video; if (!v || !S.atual) return;
    if (v.paused) { tocar(); S.atual.classList.remove('pausado'); } else { v.pause(); S.atual.classList.add('pausado'); }
  }

  /* ---------- som ---------- */
  function setSom(on, silencioso) {
    S.som = on;
    somBtn.textContent = on ? 'Som ligado' : 'Som desligado';
    somBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (S.video && !silencioso) S.video.muted = !on;
  }
  somBtn.addEventListener('click', function () { S.somManual = true; setSom(!S.som); });
  window.addEventListener('pointerdown', function () { if (!S.somManual) { S.somManual = true; setSom(true); } }, { once: true, capture: true });

  /* ---------- curtir ---------- */
  function curtido(id) { return S.curtidos.indexOf(id) >= 0; }
  function alternarCurtir(id, btn) {
    var i = S.curtidos.indexOf(id);
    if (i >= 0) S.curtidos.splice(i, 1); else S.curtidos.push(id);
    gravar('acervo.curtidos', S.curtidos);
    btn.setAttribute('aria-pressed', curtido(id) ? 'true' : 'false');
    btn.setAttribute('aria-label', curtido(id) ? 'Descurtir' : 'Curtir');
  }

  /* ---------- compartilhar ---------- */
  var ICO_COMP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16.1c-.8 0-1.5.3-2 .8l-7.1-4.2c.1-.2.1-.5.1-.7s0-.5-.1-.7L16 7.2c.5.5 1.2.8 2 .8 1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3c0 .2 0 .5.1.7L8 9.8C7.500 9.300 6.800 9 6 9c-1.700 0-3 1.300-3 3s1.300 3 3 3c.8 0 1.500-.3 2-.8l7.200 4.200c-.1.200-.1.400-.1.600 0 1.600 1.300 2.900 2.900 2.900s2.900-1.300 2.900-2.900-1.200-2.900-2.900-2.900z"/></svg>';
  var ICO_CUR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.350l-1.450-1.320C5.400 15.360 2 12.280 2 8.500 2 5.420 4.420 3 7.500 3c1.740 0 3.410.81 4.500 2.090C13.090 3.810 14.760 3 16.500 3 19.580 3 22 5.420 22 8.500c0 3.780-3.400 6.860-8.550 11.540L12 21.350z"/></svg>';
  var ICO_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  function abrirFolha(it) {
    S.itemFolha = it;
    var url = linkCompartilhar(it);
    var texto = it.t + '\nAssista: ' + url;
    document.getElementById('folha-v').textContent = it.t;
    document.getElementById('f-wpp').href = 'https://wa.me/?text=' + encodeURIComponent(texto);
    folha.hidden = false;
    document.getElementById('f-copiar').textContent = 'Copiar o link';
    document.getElementById('f-wpp').focus();
  }
  function fecharFolha() { folha.hidden = true; }
  document.getElementById('f-fechar').addEventListener('click', fecharFolha);
  folha.addEventListener('click', function (e) { if (e.target === folha) fecharFolha(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !folha.hidden) fecharFolha(); });
  document.getElementById('f-copiar').addEventListener('click', function () {
    var btn = this, url = linkCompartilhar(S.itemFolha);
    function ok() { btn.textContent = 'Link copiado'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, falha); else falha();
    function falha() {
      var t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = url; }
      document.body.removeChild(t);
    }
  });

  /* ---------- montar cartões ---------- */
  function cartao(it, i) {
    var c = el('article', 'card'); c.setAttribute('aria-label', it.t);
    var pl = el('div', 'player');
    var im = el('img', 'poster'); im.alt = ''; im.decoding = 'async'; pl.appendChild(im);
    var tq = el('button', 'toque'); tq.type = 'button'; tq.setAttribute('aria-label', 'Tocar ou pausar o vídeo: ' + it.t);
    var pb = el('span', 'play'); pb.innerHTML = ICO_PLAY; tq.appendChild(pb);
    tq.addEventListener('click', function () { if (S.cards[S.ativo] === c) alternar(); else c.scrollIntoView({ behavior: 'smooth' }); });
    pl.appendChild(tq);
    pl.appendChild(el('span', 'dur', fmt(it.s)));
    var er = el('div', 'erro'); er.appendChild(el('span', null, 'Não foi possível carregar este vídeo agora. Use o link do site oficial abaixo.')); pl.appendChild(er);
    var pg = el('div', 'prog'); pg.appendChild(el('i')); pl.appendChild(pg);
    c.appendChild(pl);

    var inf = el('div', 'info');
    inf.appendChild(el('span', 'tag', nomeTema(it)));
    inf.appendChild(el('h2', null, it.t));
    if (it.d && it.d.toLowerCase() !== it.t.toLowerCase()) inf.appendChild(el('p', 'desc', it.d));
    var lk = el('a', 'oficial', 'Ver no site oficial da Igreja'); lk.href = paginaOficial(it); lk.target = '_blank'; lk.rel = 'noopener'; inf.appendChild(lk);
    var ac = el('div', 'acoes');
    var cp = el('button', 'btn'); cp.type = 'button'; cp.innerHTML = ICO_COMP + '<span>Compartilhar</span>';
    cp.addEventListener('click', function () { abrirFolha(it); });
    var cu = el('button', 'btn curtir'); cu.type = 'button'; cu.innerHTML = ICO_CUR;
    cu.setAttribute('aria-pressed', curtido(it.id) ? 'true' : 'false'); cu.setAttribute('aria-label', curtido(it.id) ? 'Descurtir' : 'Curtir');
    cu.addEventListener('click', function () { alternarCurtir(it.id, cu); });
    ac.appendChild(cp); ac.appendChild(cu); inf.appendChild(ac);
    c.appendChild(inf);
    return c;
  }

  var obs = null;
  function observar() {
    if (obs) obs.disconnect();
    obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= 0.6) ativar(S.cards.indexOf(e.target)); });
    }, { root: feed, threshold: [0.6] });
    S.cards.forEach(function (c) { obs.observe(c); });
  }

  function dadosArea() { return S.area === 'primaria' ? D.primaria : D.geral; }
  function filtrar() {
    var base = dadosArea();
    if (S.filtro === 'todos') return S.area === 'geral' ? embaralhar(base, semente()) : base.slice();
    if (S.filtro === 'curtidos') return base.filter(function (x) { return curtido(x.id); });
    return base.filter(function (x) { return x.c === S.filtro; });
  }
  function renderChips() {
    chipsEl.textContent = '';
    var base = dadosArea(), itens = [['todos', 'Todos']];
    if (S.area === 'geral') ORDEM_TEMAS.forEach(function (k) { if (base.some(function (x) { return x.c === k; })) itens.push([k, D.temas[k]]); });
    else { var vistos = []; base.forEach(function (x) { if (vistos.indexOf(x.c) < 0) vistos.push(x.c); }); vistos.forEach(function (n) { itens.push([n, n]); }); }
    itens.push(['curtidos', 'Curtidos']);
    itens.forEach(function (p) {
      var b = el('button', 'chip', p[1]); b.type = 'button'; b.dataset.k = p[0];
      b.setAttribute('aria-pressed', S.filtro === p[0] ? 'true' : 'false');
      b.addEventListener('click', function () { S.filtro = p[0]; renderChips(); render(); });
      chipsEl.appendChild(b);
    });
  }
  function render(irPara) {
    if (S.video) { S.video.pause(); if (S.video.parentNode) S.video.parentNode.removeChild(S.video); }
    S.ativo = -1; S.atual = null;
    S.lista = filtrar(); feed.textContent = ''; S.cards = [];
    if (!S.lista.length) {
      var v = el('div', 'vazio'); var p = el('p');
      p.innerHTML = S.filtro === 'curtidos' ? '<strong>Você ainda não curtiu nenhum vídeo.</strong><br>Toque no coração em um vídeo para guardar aqui.' : 'Nenhum vídeo nesta lista.';
      v.appendChild(p); feed.appendChild(v); return;
    }
    S.lista.forEach(function (it, i) { var c = cartao(it, i); S.cards.push(c); feed.appendChild(c); });
    feed.scrollTop = 0;
    observar();
    if (irPara != null && irPara >= 0) { S.cards[irPara].scrollIntoView({ block: 'start' }); }
    else if (S.cards[0]) { ativar(0); }
  }

  /* ---------- áreas ---------- */
  function trocarArea(a, irId) {
    S.area = a; S.filtro = 'todos';
    document.body.classList.toggle('prim', a === 'primaria');
    aGeral.setAttribute('aria-pressed', a === 'geral' ? 'true' : 'false');
    aPrim.setAttribute('aria-pressed', a === 'primaria' ? 'true' : 'false');
    document.title = a === 'primaria' ? 'Primária · Acervo de Vídeos' : 'Acervo de Vídeos';
    renderChips();
    var idx = -1;
    if (irId) { S.lista = filtrar(); idx = S.lista.findIndex(function (x) { return x.id === irId; }); }
    render(idx);
  }
  aGeral.addEventListener('click', function () { if (S.area !== 'geral') trocarArea('geral'); });
  aPrim.addEventListener('click', function () { if (S.area !== 'primaria') trocarArea('primaria'); });

  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); var n = S.ativo + 1; if (S.cards[n]) S.cards[n].scrollIntoView({ behavior: 'smooth' }); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); var p = S.ativo - 1; if (S.cards[p]) S.cards[p].scrollIntoView({ behavior: 'smooth' }); }
    else if (e.key === ' ' && document.activeElement === document.body) { e.preventDefault(); alternar(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && S.video) S.video.pause(); });

  /* ---------- início ---------- */
  var q = new URLSearchParams(location.search);
  var area = q.get('a') === 'p' ? 'primaria' : 'geral';
  var vid = q.get('v');
  if (vid && !dadosAreaDe(area).some(function (x) { return x.id === vid; })) {
    var outra = area === 'geral' ? 'primaria' : 'geral';
    if (dadosAreaDe(outra).some(function (x) { return x.id === vid; })) area = outra;
  }
  function dadosAreaDe(a) { return a === 'primaria' ? D.primaria : D.geral; }
  trocarArea(area, vid);

  if (!ler('acervo.dica', false)) {
    gravar('acervo.dica', true);
    dica.hidden = false;
    setTimeout(function () { dica.hidden = true; }, 4500);
    feed.addEventListener('scroll', function () { dica.hidden = true; }, { once: true });
  }
})();
