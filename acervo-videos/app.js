(function () {
  'use strict';
  var D = window.ACERVO;
  var $ = function (id) { return document.getElementById(id); };
  var feed = $('feed'), tela = $('tela'), catEl = $('catalogo');
  var somBtn = null, somBtn2 = $('t-som'), aGeral = $('a-geral'), aPrim = $('a-prim'), mCat = $('m-cat'), mDes = $('m-des');
  var dica = $('dica'), folha = $('folha'), det = $('detalhe');

  var OFICIAL = 'https://www.churchofjesuschrist.org';
  var ORDEM_TEMAS = ['conferencia', 'filmes', 'vemsegue', 'mensagens', 'ordenancas', 'ministracao', 'jesus', 'escrituras', 'restauracao', 'familia', 'jovens', 'missionaria', 'fe', 'natal'];
  var LIMITE = 300;
  function curto(it) { return it.s <= LIMITE; }

  var S = {
    area: 'geral', cat: 'curtos', feedAberto: false, preencher: false,
    lista: [], cards: [], ativo: -1, atual: null,
    som: false, somManual: false,
    curtidos: [], prog: {},
    video: null, item: null, barra: null, ultimoSalvo: 0,
    detAberto: false, detItem: null, detFila: [], itemFolha: null, semCapa: []
  };

  /* ---------- armazenamento (pode falhar, nunca quebra) ---------- */
  function ler(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  S.curtidos = ler('acervo.curtidos', []);
  S.prog = ler('acervo.prog', {});

  /* ---------- utilidades ---------- */
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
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
    var bom = !c.saveData && (c.type === 'wifi' || (c.effectiveType === '4g' && c.downlink >= 12) || (!c.effectiveType && !/Mobi|Android|iPhone/i.test(navigator.userAgent)));
    return 'https://binary-lookup.churchofjesuschrist.org/v1/assets/' + h + '/' + (bom ? '720' : '360') + '/default.mp4';
  }
  function poster(h, w) { return OFICIAL + '/imgs/' + h + '/full/' + (w || 640) + ',/0/default'; }
  function paginaOficial(it) { return OFICIAL + '/media/video/' + it.id + '?lang=por'; }
  function linkCompartilhar(it) {
    var base = location.href.split('#')[0].split('?')[0];
    return base + '?a=' + (S.area === 'primaria' ? 'p' : 'g') + '&v=' + encodeURIComponent(it.id);
  }
  function dadosArea() { return S.area === 'primaria' ? D.primaria : D.geral; }
  function dadosDe(a) { return a === 'primaria' ? D.primaria : D.geral; }
  function nomeTema(it) { return S.area === 'primaria' ? it.c : (D.temas[it.c] || ''); }
  function achar(id) { return dadosArea().find(function (x) { return x.id === id; }); }

  /* ---------- player único: mantém a permissão de som ao trocar de vídeo ---------- */
  function criarVideo() {
    var v = document.createElement('video');
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'auto'; v.muted = !S.som;
    v.addEventListener('timeupdate', function () {
      if (v !== S.video || !v.duration) return;
      if (S.barra) S.barra.style.width = (v.currentTime / v.duration * 100) + '%';
      var agora = Date.now();
      if (S.item && agora - S.ultimoSalvo > 3000) { S.ultimoSalvo = agora; salvarProg(S.item, v.currentTime, v.duration); }
    });
    v.addEventListener('ended', function () { if (v !== S.video) return; if (S.item) { delete S.prog[S.item.id]; gravar('acervo.prog', S.prog); } fim(); });
    v.addEventListener('error', function () { if (v === S.video && v.getAttribute('src')) marcarFalha(true); });
    v.addEventListener('waiting', function () { if (v === S.video && S.atual) S.atual.classList.add('carregando'); });
    v.addEventListener('canplay', function () { if (v === S.video && S.atual) S.atual.classList.remove('carregando'); });
    v.addEventListener('playing', function () { if (v !== S.video) return; if (S.atual) S.atual.classList.remove('carregando'); marcarFalha(false); if (S.atual) S.atual.classList.remove('pausado'); });
    return v;
  }
  function marcarFalha(on) {
    var alvo = S.feedAberto ? S.atual : (S.detAberto ? $('d-player') : null);
    if (alvo) alvo.classList.toggle('falhou', on);
  }
  function salvarProg(it, t, d) {
    if (curto(it)) return;
    if (t < 5 || t > d - 10) { delete S.prog[it.id]; } else { S.prog[it.id] = { t: Math.floor(t), d: Math.floor(d), u: Date.now(), a: S.area }; }
    gravar('acervo.prog', S.prog);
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
  function parar() {
    if (S.pre) { try { S.pre.pause(); } catch (e) {} }
    if (S.video) { S.video.pause(); if (S.item && S.video.duration) salvarProg(S.item, S.video.currentTime, S.video.duration); }
  }
  function montar(container, it, comControles, retomar) {
    if (!S.video) S.video = criarVideo();
    var v = S.video;
    v.pause();
    v.controls = !!comControles;
    container.insertBefore(v, container.firstChild);
    S.item = it;
    v.src = urlVideo(it.h);
    var ponto = retomar && S.prog[it.id] ? S.prog[it.id].t : 0;
    if (ponto > 0) { v.addEventListener('loadedmetadata', function f() { v.removeEventListener('loadedmetadata', f); try { v.currentTime = ponto; } catch (e) {} }); }
    else { try { v.currentTime = 0; } catch (e) {} }
    tocar();
  }
  function fim() {
    if (S.feedAberto) { proximo(); return; }
    if (S.detAberto && S.detFila.length) {
      var i = S.detFila.findIndex(function (x) { return x.id === S.detItem.id; });
      var n = S.detFila[i + 1];
      if (n) abrirDetalhe(n, S.detFila, true);
    }
  }

  /* ---------- som ---------- */
  function setSom(on, silencioso) {
    S.som = on;
    [somBtn, somBtn2].forEach(function (b) { if (!b) return; b.textContent = on ? 'Som ligado' : 'Som desligado'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (S.video && !silencioso) S.video.muted = !on;
  }
  [somBtn, somBtn2].forEach(function (b) { if (!b) return; b.addEventListener('click', function () { S.somManual = true; setSom(!S.som); }); });
  window.addEventListener('pointerdown', function () { if (!S.somManual) { S.somManual = true; setSom(true); } }, { once: true, capture: true });

  /* ---------- curtir ---------- */
  function curtido(id) { return S.curtidos.indexOf(id) >= 0; }
  function alternarCurtir(id, btn) {
    var i = S.curtidos.indexOf(id);
    if (i >= 0) S.curtidos.splice(i, 1); else S.curtidos.push(id);
    gravar('acervo.curtidos', S.curtidos);
    pintarCurtir(btn, id);
  }
  function pintarCurtir(btn, id) {
    btn.setAttribute('aria-pressed', curtido(id) ? 'true' : 'false');
    btn.setAttribute('aria-label', curtido(id) ? 'Descurtir' : 'Curtir');
  }

  /* ---------- compartilhar ---------- */
  var ICO_COMP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>';
  var ICO_CUR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  var ICO_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  function compartilhar(it) {
    var url = linkCompartilhar(it);
    if (navigator.share) {
      navigator.share({ title: it.t, text: it.t + ' — Vídeos do Membro', url: url }).catch(function (e) { if (e && e.name !== 'AbortError') abrirFolha(it); });
    } else abrirFolha(it);
  }
  function abrirFolha(it) {
    S.itemFolha = it;
    var url = linkCompartilhar(it);
    $('folha-v').textContent = it.t;
    $('f-wpp').href = 'https://wa.me/?text=' + encodeURIComponent(it.t + '\nAssista: ' + url);
    $('f-copiar').textContent = 'Copiar o link';
    $('f-oficial').href = paginaOficial(it);
    folha.hidden = false;
    $('f-wpp').focus();
  }
  function fecharFolha() { folha.hidden = true; }
  $('f-fechar').addEventListener('click', fecharFolha);
  folha.addEventListener('click', function (e) { if (e.target === folha) fecharFolha(); });
  $('f-copiar').addEventListener('click', function () {
    var btn = this, url = linkCompartilhar(S.itemFolha);
    function ok() { btn.textContent = 'Link copiado'; }
    function falha() {
      var t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = url; }
      document.body.removeChild(t);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, falha); else falha();
  });

  /* =====================================================
     CATÁLOGO (estilo Netflix)
     ===================================================== */
  function mini(it, lista, opcoes) {
    var b = el('button', 'mini'); b.type = 'button';
    b.setAttribute('aria-label', it.t + ', ' + fmt(it.s));
    var capa = el('span', 'capa');
    var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = poster(it.h, 480);
    im.addEventListener('error', function () { im.style.display = 'none'; });
    capa.appendChild(im);
    capa.appendChild(el('span', 'd', fmt(it.s)));
    var pr = S.prog[it.id];
    if (opcoes && opcoes.progresso && pr) { var pb = el('span', 'pb'); var i = el('i'); i.style.width = Math.min(100, pr.t / pr.d * 100) + '%'; pb.appendChild(i); capa.appendChild(pb); }
    b.appendChild(capa);
    b.appendChild(el('span', 'nome', it.t));
    b.addEventListener('click', function () { abrirItem(it, lista); });
    return b;
  }
  function bloco(titulo, itens, opcoes) {
    var s = el('section', 'bloco');
    var h = el('h2'); var b = el('b', null, titulo); h.appendChild(b); h.appendChild(el('span', null, itens.length + (itens.length === 1 ? ' vídeo' : ' vídeos'))); s.appendChild(h);
    var f = el('div', 'fila');
    itens.forEach(function (it) { f.appendChild(mini(it, itens, opcoes)); });
    s.appendChild(f);
    return s;
  }
  function renderCatalogo() {
    catEl.textContent = '';
    var base = dadosArea().filter(function (x) { return S.cat === 'curtos' ? curto(x) : !curto(x); });
    var cont = Object.keys(S.prog).map(function (id) { return { id: id, p: S.prog[id] }; })
      .filter(function (x) { return x.p.a === S.area; }).sort(function (a, b) { return b.p.u - a.p.u; })
      .map(function (x) { return achar(x.id); }).filter(function (x) { return x && !curto(x); });
    if (S.cat === 'longos' && cont.length) catEl.appendChild(bloco('Continuar assistindo', cont, { progresso: true }));
    var cur = base.filter(function (x) { return curtido(x.id); });
    if (cur.length) catEl.appendChild(bloco('Curtidos por você', cur));
    if (S.area === 'geral') {
      ORDEM_TEMAS.forEach(function (k) {
        var itens = base.filter(function (x) { return x.c === k; });
        if (itens.length) catEl.appendChild(bloco(D.temas[k], itens));
      });
    } else {
      var vistos = []; base.forEach(function (x) { if (vistos.indexOf(x.c) < 0) vistos.push(x.c); });
      vistos.forEach(function (n) { catEl.appendChild(bloco(n, base.filter(function (x) { return x.c === n; }))); });
    }
    if (!catEl.firstChild) { var v = el('p', 'vazio-cat', 'Nenhum vídeo nesta lista.'); catEl.appendChild(v); }
    catEl.scrollTop = 0;
  }
  function abrirItem(it, lista) {
    S.opener = document.activeElement;
    if (curto(it)) abrirFeed(it, (lista || []).filter(curto));
    else abrirDetalhe(it, (lista || []).filter(function (x) { return !curto(x); }));
  }

  /* =====================================================
     TELA DE VÍDEO (detalhe)
     ===================================================== */
  var dPlayer = $('d-player');
  function abrirDetalhe(it, lista, trocando) {
    var jaAberto = S.detAberto;
    S.detAberto = true; S.detItem = it;
    S.detFila = (lista && lista.length ? lista : dadosArea().filter(function (x) { return x.c === it.c && !curto(x); }));
    if (S.detFila.length > 40) { var i0 = S.detFila.findIndex(function (x) { return x.id === it.id; }); S.detFila = S.detFila.slice(Math.max(0, i0 - 3), Math.max(0, i0 - 3) + 40); }
    det.hidden = false;
    document.body.style.overflow = 'hidden';
    $('d-tag').textContent = nomeTema(it);
    $('d-titulo').textContent = it.t;
    var dd = $('d-desc'); dd.textContent = (it.d && it.d.toLowerCase() !== it.t.toLowerCase()) ? it.d : ''; dd.hidden = !dd.textContent;
    var of = $('d-oficial'); of.href = paginaOficial(it);
    $('d-comp').innerHTML = ICO_COMP + '<span>Compartilhar</span>';
    $('d-cur').innerHTML = ICO_CUR; pintarCurtir($('d-cur'), it.id);
    // fila "mais"
    $('d-mais-t').textContent = 'Mais em ' + nomeTema(it);
    var mf = $('d-mais'); mf.textContent = '';
    S.detFila.forEach(function (x) {
      var m = mini(x, S.detFila); if (x.id === it.id) m.setAttribute('aria-current', 'true');
      mf.appendChild(m);
    });
    var cur = mf.querySelector('[aria-current]'); if (cur && cur.scrollIntoView) { try { mf.scrollLeft = cur.offsetLeft - 16; } catch (e) {} }
    dPlayer.classList.remove('falhou');
    if (!dPlayer.querySelector('.erro')) { var er = el('div', 'erro'); er.appendChild(el('span', null, 'Não foi possível carregar este vídeo agora. Use o link do site oficial abaixo.')); dPlayer.appendChild(er); }
    $('d-corpo').scrollTop = 0;
    montar(dPlayer, it, true, true);
    if (!jaAberto) { try { history.pushState({ det: 1 }, ''); S.histDet = true; } catch (e) {} }
    $('d-voltar').focus({ preventScroll: true });
  }
  function fecharDetalhe(doPop) {
    if (!S.detAberto) return;
    parar();
    S.detAberto = false; det.hidden = true; document.body.style.overflow = '';
    if (S.video && S.video.parentNode) S.video.parentNode.removeChild(S.video);
    if (S.histDet && !doPop) { S.histDet = false; try { history.back(); } catch (e) {} }
    S.histDet = false;
    renderCatalogoMantendoRolagem();
  }
  function renderCatalogoMantendoRolagem() { var y = catEl.scrollTop; renderCatalogo(); catEl.scrollTop = y; }
  $('d-voltar').addEventListener('click', function () { fecharDetalhe(false); });
  window.addEventListener('popstate', function () {
    if (S.feedAberto) { S.histFeed = false; fecharFeed(true); }
    else if (S.detAberto) { S.histDet = false; fecharDetalhe(true); }
  });
  $('d-comp').addEventListener('click', function () { compartilhar(S.detItem); });
  $('d-cur').addEventListener('click', function () { alternarCurtir(S.detItem.id, this); });

  /* =====================================================
     DESLIZAR (estilo TikTok)
     ===================================================== */
  function cartao(it) {
    var c = el('article', 'card'); c.setAttribute('aria-label', it.t);
    var pl = el('div', 'player');
    var im = el('img', 'poster'); im.alt = ''; im.decoding = 'async'; pl.appendChild(im);
    var tq = el('button', 'toque'); tq.type = 'button'; tq.setAttribute('aria-label', 'Tocar ou pausar o vídeo: ' + it.t);
    var pb = el('span', 'play'); pb.innerHTML = ICO_PLAY; tq.appendChild(pb);
    var ultimo = 0, espera = null;
    tq.addEventListener('click', function (ev) {
      var agora = Date.now();
      if (agora - ultimo < 320) {
        clearTimeout(espera); ultimo = 0;
        if (!curtido(it.id)) alternarCurtir(it.id, c.querySelector('.lbt'));
        var co = el('span', 'coracao'); co.innerHTML = ICO_CUR; var r = pl.getBoundingClientRect();
        co.style.left = (ev.clientX - r.left) + 'px'; co.style.top = (ev.clientY - r.top) + 'px'; pl.appendChild(co);
        setTimeout(function () { if (co.parentNode) co.parentNode.removeChild(co); }, 800);
        return;
      }
      ultimo = agora;
      espera = setTimeout(function () { if (S.cards[S.ativo] === c) alternar(); else c.scrollIntoView({ behavior: 'smooth' }); }, 230);
    });
    pl.appendChild(tq);
    var er = el('div', 'erro'); er.appendChild(el('span', null, 'Não foi possível carregar este vídeo agora.'));
    var rt = el('button', 'btn btn-claro', 'Tentar de novo'); rt.type = 'button';
    rt.addEventListener('click', function () { c.classList.remove('falhou'); if (S.video && S.atual === c) { var u = S.video.src; S.video.removeAttribute('src'); S.video.src = u; tocar(); } });
    er.appendChild(rt); er.appendChild(el('span', 'dica-erro', 'Ou deslize para o próximo.')); pl.appendChild(er);
    c.appendChild(pl);
    var lg = el('div', 'legenda');
    lg.appendChild(el('span', 'tag', nomeTema(it)));
    lg.appendChild(el('h2', null, it.t));
    c.appendChild(lg);
    var la = el('div', 'lateral');
    var cu = el('button', 'lbt'); cu.type = 'button'; cu.innerHTML = ICO_CUR; pintarCurtir(cu, it.id);
    cu.addEventListener('click', function () { alternarCurtir(it.id, cu); });
    var cp = el('button', 'lbt'); cp.type = 'button'; cp.setAttribute('aria-label', 'Compartilhar'); cp.innerHTML = ICO_COMP;
    cp.addEventListener('click', function () { compartilhar(it); });
    la.appendChild(cu); la.appendChild(cp); c.appendChild(la);
    var pg = el('div', 'prog'); pg.appendChild(el('i')); c.appendChild(pg);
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
  function preparar(v, it) {
    v.pause(); v.muted = true; v.preload = 'auto'; v.controls = false;
    v.src = urlVideo(it.h); S.preId = it.id;
    try { v.load(); } catch (e) {}
  }
  function ativar(i) {
    if (i === S.ativo || !S.cards[i] || !S.feedAberto) return;
    if (S.video) S.video.pause();
    if (S.atual) { S.atual.classList.remove('pausado', 'falhou', 'carregando'); var pr = S.atual.querySelector('.prog i'); if (pr) pr.style.width = '0'; }
    S.ativo = i;
    var card = S.cards[i]; S.atual = card;
    [i - 1, i, i + 1, i + 2].forEach(function (k) { var c = S.cards[k]; if (c) { var im = c.querySelector('img.poster'); if (im && !im.src) im.src = poster(S.lista[k].h, 480); } });
    S.barra = card.querySelector('.prog i');
    var it = S.lista[i], pl = card.querySelector('.player');
    // usa o vídeo que já estava carregando em segundo plano, se for este
    if (S.pre && S.preId === it.id && S.pre !== S.video) { var t = S.video; S.video = S.pre; S.pre = t; }
    else { if (!S.video) S.video = criarVideo(); S.pre = S.pre || criarVideo(); preparar(S.video, it); }
    var v = S.video;
    v.controls = false; v.muted = !S.som;
    pl.insertBefore(v, pl.querySelector('.toque'));
    S.item = it;
    try { if (v.currentTime > 0.5) v.currentTime = 0; } catch (e) {}
    if (v.readyState < 3) card.classList.add('carregando');
    tocar();
    // começa a baixar o próximo enquanto este toca
    var prox = S.lista[i + 1] || S.lista[0];
    if (prox && prox.id !== it.id) { if (!S.pre) S.pre = criarVideo(); if (S.pre.parentNode) S.pre.parentNode.removeChild(S.pre); preparar(S.pre, prox); }
  }
  function proximo() {
    var n = S.ativo + 1; if (n >= S.cards.length) n = 0;
    if (S.cards[n]) S.cards[n].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function alternar() {
    var v = S.video; if (!v || !S.atual) return;
    if (v.paused) { tocar(); S.atual.classList.remove('pausado'); } else { v.pause(); S.atual.classList.add('pausado'); }
  }
  function renderFeed(irPara) {
    if (S.video) { S.video.pause(); if (S.video.parentNode) S.video.parentNode.removeChild(S.video); }
    S.ativo = -1; S.atual = null; S.barra = null; S.preId = null;
    feed.textContent = ''; S.cards = [];
    if (!S.lista.length) {
      var v = el('div', 'vazio'); var p = el('p');
      p.textContent = 'Nenhum vídeo nesta lista.';
      v.appendChild(p); feed.appendChild(v); return;
    }
    S.lista.forEach(function (it) { var c = cartao(it); S.cards.push(c); feed.appendChild(c); });
    feed.scrollTop = 0;
    observar();
    if (irPara != null && irPara >= 0 && S.cards[irPara]) { S.cards[irPara].scrollIntoView({ block: 'start' }); if (irPara === 0) ativar(0); }
    else if (S.cards[0]) ativar(0);
  }
  function abrirFeed(it, lista) {
    if (!lista.length) lista = [it];
    S.lista = lista;
    var jaAberto = S.feedAberto;
    S.feedAberto = true; tela.hidden = false; document.body.style.overflow = 'hidden';
    var idx = S.lista.findIndex(function (x) { return x.id === it.id; });
    renderFeed(idx < 0 ? 0 : idx);
    if (!jaAberto) { try { history.pushState({ feed: 1 }, ''); S.histFeed = true; } catch (e) {} }
    if (!ler('acervo.dica', false)) { gravar('acervo.dica', true); dica.hidden = false; setTimeout(function () { dica.hidden = true; }, 4500); feed.addEventListener('scroll', function () { dica.hidden = true; }, { once: true }); }
  }
  function fecharFeed(doPop) {
    if (!S.feedAberto) return;
    parar();
    if (S.video && S.video.parentNode) S.video.parentNode.removeChild(S.video);
    S.feedAberto = false; tela.hidden = true; document.body.style.overflow = ''; dica.hidden = true;
    S.ativo = -1; S.atual = null; feed.textContent = ''; S.cards = [];
    if (S.pre) { try { S.pre.removeAttribute('src'); S.pre.load(); } catch (e) {} S.preId = null; }
    if (S.histFeed && !doPop) { S.histFeed = false; try { history.back(); } catch (e) {} }
    S.histFeed = false;
    renderCatalogoMantendoRolagem();
    var f = $('t-voltar'); if (S.opener && S.opener.isConnected) { try { S.opener.focus({ preventScroll: true }); } catch (e) {} }
  }
  $('t-voltar').addEventListener('click', function () { fecharFeed(false); });
  $('t-fill').addEventListener('click', function () { S.preencher = !S.preencher; tela.classList.toggle('preencher', S.preencher); this.setAttribute('aria-pressed', S.preencher ? 'true' : 'false'); this.textContent = S.preencher ? 'Ver inteiro' : 'Preencher tela'; });

  /* =====================================================
     ÁREAS E ABAS (curtos / longos)
     ===================================================== */
  function setCat(c) {
    S.cat = c;
    mCat.setAttribute('aria-pressed', c === 'curtos' ? 'true' : 'false');
    mDes.setAttribute('aria-pressed', c === 'longos' ? 'true' : 'false');
    renderCatalogo();
  }
  function trocarArea(a) {
    S.area = a;
    document.body.classList.toggle('prim', a === 'primaria');
    aGeral.setAttribute('aria-pressed', a === 'geral' ? 'true' : 'false');
    aPrim.setAttribute('aria-pressed', a === 'primaria' ? 'true' : 'false');
    document.title = a === 'primaria' ? 'Primária · Vídeos do Membro' : 'Vídeos do Membro';
    setCat(S.cat);
  }
  aGeral.addEventListener('click', function () { if (S.area !== 'geral') trocarArea('geral'); });
  aPrim.addEventListener('click', function () { if (S.area !== 'primaria') trocarArea('primaria'); });
  mCat.addEventListener('click', function () { if (S.cat !== 'curtos') setCat('curtos'); });
  mDes.addEventListener('click', function () { if (S.cat !== 'longos') setCat('longos'); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!folha.hidden) fecharFolha(); else if (S.feedAberto) fecharFeed(false); else if (S.detAberto) fecharDetalhe(false); return; }
    if (!S.feedAberto) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); var n = S.cards[S.ativo + 1]; if (n) n.scrollIntoView({ behavior: 'smooth' }); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); var p = S.cards[S.ativo - 1]; if (p) p.scrollIntoView({ behavior: 'smooth' }); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) parar(); });

  /* ---------- início ---------- */
  var q = new URLSearchParams(location.search);
  var area = q.get('a') === 'p' ? 'primaria' : 'geral';
  var vid = q.get('v');
  if (vid && !dadosDe(area).some(function (x) { return x.id === vid; })) {
    var outra = area === 'geral' ? 'primaria' : 'geral';
    if (dadosDe(outra).some(function (x) { return x.id === vid; })) area = outra;
  }
  var it0 = vid ? dadosDe(area).find(function (x) { return x.id === vid; }) : null;
  S.area = area;
  if (it0) S.cat = curto(it0) ? 'curtos' : 'longos';
  trocarArea(area);
  if (it0) abrirItem(it0, dadosDe(area).filter(function (x) { return x.c === it0.c; }));
})();
