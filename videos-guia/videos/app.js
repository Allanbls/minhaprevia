(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ES = window.VLANG === 'es', T = window.VT, LG = ES ? '&l=es' : '';
  var EMB = /[?&]guia=1/.test(location.search);
  if (EMB) document.documentElement.classList.add('emb');

  var OFICIAL = 'https://www.churchofjesuschrist.org';
  var ORDEM_TEMAS = ['conferencia', 'filmes', 'vemsegue', 'mensagens', 'ordenancas', 'ministracao', 'jesus', 'escrituras', 'restauracao', 'familia', 'jovens', 'missionaria', 'fe', 'natal'];
  var AVISOS = false;                                  /* botão de avisar problema e contagem de compartilhamentos */
  var LIMITE = 300;                                   /* curto: até 5 minutos */
  var HOJE = Math.floor((Date.now() - Date.UTC(2010, 0, 1)) / 864e5), NOVO = 60;   /* selo "Novo": 60 dias */
  var POUCO = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  /* computador: tela larga e mouse. Tudo o que depende de PC.matches não muda nada no celular */
  var PC = window.matchMedia ? matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)') : { matches: false };
  function rolagem() { return POUCO && POUCO.matches ? 'auto' : 'smooth'; }
  function curto(it) { return it.s <= LIMITE; }

  var catEl = $('catalogo'), fixos = null, resEl = $('resultado'), feed = $('feed'), tela = $('tela'), det = $('detalhe'), dPlayer = $('d-player');
  var S = { area: 'inicio', cat: T('curtos'), dados: {}, desc: {}, temas: {}, lista: [], cards: [], ativo: -1, atual: null, vs: [], video: null, item: null, som: false, legenda: true, feedAberto: false, detAberto: false, detItem: null, detFila: [], prog: {}, capas: {}, dir: {}, lista_minha: [], lento: false, vel: 1, ultimo: 0 };

  /* ---------- guardado só no aparelho (pode falhar, nunca quebra) ---------- */
  function ler(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function visita(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  S.lista_minha = ler('acervo.curtidos', []); S.prog = ler('acervo.prog', {}); S.vistos = ler('acervo.vistos', {}) || {}; S.seq = ler('acervo.seq', false) === true; S.seqMor = ler('acervo.seq-mor', true) !== false; S.legenda = ler('acervo.legenda', true) !== false; /* vem ligada; só fica desligada se a pessoa desligar */
  S.som = visita('acervo.som') !== '0';               /* curtos começam com som; se a pessoa desligar, vale durante a visita */

  /* ---------- utilidades ---------- */
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function bot(cls, txt, fn) { var b = el('button', cls, txt); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); var m = Math.floor(t / 60), x = t % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function poster(h, w) { return OFICIAL + '/imgs/' + h + '/full/!' + w + ',' + w + '/0/default'; }
  /* a capa que já apareceu no catálogo está no aparelho: mostra ela na hora, sem baixar outra maior */
  function capaPronta(h, w) { return !PC.matches && S.capas[h] || poster(h, w); }
  function paginaOficial(it) { if (it.u && S.area === 'mormon') return OFICIAL + '/study/video/' + it.u + '?lang=' + (ES ? 'spa' : 'por'); if (it.u && S.area === 'conferencia') return OFICIAL + '/study/general-conference/' + it.u + '?lang=' + (ES ? 'spa' : 'por'); return OFICIAL + '/media/video/' + it.id + '?lang=' + (ES ? 'spa' : 'por'); }
  function rede() { return navigator.connection || {}; }
  function economiza() { var c = rede(); return S.lento || !!c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '') || (c.downlink > 0 && c.downlink < 1.5); }
  function urlVideo(h, longo) {
    var c = rede(), bom = longo && !economiza() && (c.type === 'wifi' || (c.effectiveType === '4g' && c.downlink >= 8) || (!c.effectiveType && !/Mobi|Android|iPhone/i.test(navigator.userAgent)));
    return 'https://binary-lookup.churchofjesuschrist.org/v1/assets/' + h + '/' + (bom ? '720' : '360') + '/default.mp4';
  }
  /* 720p que não existe ou não acompanha a internet: volta para 360p no mesmo ponto */
  function baixaQualidade(v) {
    var u = v._of || ''; if (u.indexOf('/720/') < 0) return false;
    var t = v.currentTime || 0, vel = v.playbackRate; clearTimeout(S.trava);
    v._t = Date.now(); v.src = v._of = u.replace('/720/', '/360/');
    if (t > 1) v.addEventListener('loadedmetadata', function () { try { v.currentTime = t; } catch (e) {} }, { once: true });
    v.defaultPlaybackRate = v.playbackRate = vel;
    if (v === S.video) { vigia(); tocar(); }
    return true;
  }
  /* o endereço que a Igreja devolve vale só 5 minutos: se venceu no meio, pede outro e continua do mesmo ponto */
  var VALE = 24e4;
  function renova(v) {
    if (!v._t || (Date.now() - v._t < VALE && v.getAttribute('src') === v._of)) return false;
    var t = v._ct || 0, vel = v.playbackRate; v._t = Date.now(); v.src = v._of;
    if (t > 1) v.addEventListener('loadedmetadata', function () { try { v.currentTime = t; } catch (e) {} }, { once: true });
    v.defaultPlaybackRate = v.playbackRate = vel; vigia(); tocar(); return true;
  }
  /* endereço direto, quando já foi buscado e ainda vale; senão, o de sempre */
  function fonte(v, h, longo) {
    var u = v._of = urlVideo(h, longo), d = S.dir[h];
    if (d && u.indexOf('/360/') > 0 && Date.now() - d.t < 18e4) { v._t = d.t; v.src = d.u; } else { v._t = Date.now(); v.src = u; }
  }
  /* ---------- adianta os vídeos que estão na tela ----------
     Parado no catálogo, busca o endereço direto das capas visíveis e o começo das primeiras, um vídeo de cada vez.
     Com economia de dados ou 2g não adianta nada. */
  var mornos = [], tEsp = 0, tMorno = 0;
  function noCartao(it) { return S.area === 'conferencia' || !curto(it); }
  function poupa() { var c = rede(); return !!c.saveData || /2g$/.test(c.effectiveType || ''); }
  function morno(it) {
    if (S.feedAberto || S.detAberto || poupa()) return null;
    for (var i = 0; i < mornos.length; i++) if (mornos[i]._id === it.id) return mornos[i];
    var v = criaVideo(); v._id = it.id; v._quente = true; v.preload = 'metadata'; fonte(v, it.h, noCartao(it) || (PC.matches && !it.p));
    mornos.push(v); while (mornos.length > 4) solta(mornos.shift()); return v;
  }
  function pegaMorno(it) {
    var r = null; clearTimeout(tEsp); clearTimeout(tMorno);
    mornos.forEach(function (v) { if (!r && v._id === it.id && !v.error && Date.now() - v._t < VALE) r = v; else solta(v); });
    mornos = []; return r;
  }
  function visiveis() {
    var cx = catEl.hidden ? resEl : catEl, t = cx.getBoundingClientRect(), r = [];
    Array.prototype.forEach.call(cx.querySelectorAll('.mini'), function (b) {
      if (!b._it || r.length >= 12) return; var q = b.getBoundingClientRect(), h = q.width * .5625;
      if (q.top + h * .6 > t.top && q.top + h * .6 < Math.min(t.bottom, innerHeight) && q.left > -q.width * .4 && q.left < innerWidth - q.width * .5) r.push(b._it);
    });
    return r;
  }
  function espreita() { clearTimeout(tEsp); clearTimeout(tMorno); tEsp = setTimeout(adianta, 500); }
  function adianta() {
    if (S.feedAberto || S.detAberto || document.hidden || poupa()) return;
    var l = visiveis(), falta = l.filter(function (it) { var d = S.dir[it.h]; return !d || Date.now() - d.t > 15e4; }), foi = false;
    function segue() { if (!foi) { foi = true; aos(l.slice(0, l.length && noCartao(l[0]) && economiza() ? 2 : 4)); } }
    if (!falta.length) { segue(); return; }
    fetch('/api/acervo?u=' + falta.map(function (x) { return x.h; }).filter(function (h, i, a) { return a.indexOf(h) === i; }).join(',')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { var t = Date.now(); Object.keys(d).forEach(function (h) { S.dir[h] = { u: d[h], t: t }; }); segue(); }).catch(segue);
  }
  function aos(l) {
    clearTimeout(tMorno); if (!l.length || S.feedAberto || S.detAberto) return;
    var v = morno(l[0]), foi = false; if (!v) return;
    function prox() { if (foi) return; foi = true; clearTimeout(tMorno); aos(l.slice(1)); }
    if (v.readyState >= 1 || v.error) { prox(); return; }
    v.addEventListener('loadeddata', prox, { once: true }); v.addEventListener('error', prox, { once: true }); tMorno = setTimeout(prox, 4000);
  }
  document.addEventListener('scroll', function (e) { if (e.target !== feed) espreita(); }, { passive: true, capture: true });
  function linkCompartilhar(it) { return location.origin + location.pathname + '?v=' + encodeURIComponent(it.id) + '&a=' + (S.area === 'primaria' ? 'p' : S.area === 'jovens' ? 'j' : S.area === 'conferencia' ? 'c' : S.area === 'mormon' ? 'm' : 'g') + LG; }
  function dadosArea() { return S.dados[S.area] || []; }
  function nomeTema(it) { return S.area === 'mormon' && it.r ? it.r : nomeC(it.c); }
  function livroDe(k) { return (S.livros || []).filter(function (l) { return l.k === k; })[0]; }
  /* áreas para ver em ordem: marcam o que já foi assistido e podem tocar em sequência */
  function emSeq() { return S.area === 'mormon' ? S.seqMor : S.seq; }
  function emOrdem() { return S.area === 'conferencia' || S.area === 'mormon'; }
  function nomeC(k) { return S.area === 'mormon' ? (livroDe(k) || { n: '' }).n : S.area === 'geral' ? (S.temas[k] || '') : S.area === 'conferencia' ? (/04$/.test(k) ? 'Abril' : T('Outubro')) + ' de ' + k.slice(0, 4) : k; }
  /* sessões da conferência, na ordem em que acontecem */
  var SESSOES = [['sm', T('Sábado de manhã')], ['st', T('Sábado à tarde')], ['sn', T('Sábado à noite')], ['sp', T('Sábado à noite'), T('Sessão geral do sacerdócio')], ['sw', T('Sábado à noite'), T('Sessão geral das mulheres')], ['dm', T('Domingo de manhã')], ['dt', T('Domingo à tarde')]];
  function nomeSessao(e) { var r = SESSOES.filter(function (x) { return x[0] === e; })[0]; return r ? r[1] : ''; }
  function novo(it) { return it.n && HOJE - it.n <= NOVO; }
  function envia(corpo) { try { return fetch('/api/videos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), keepalive: true }); } catch (e) { return Promise.reject(e); } }
  var ultEv = { id: '', t: 0 };
  function evento(nome, it) {
    /* na área da Primária nada é medido: ali quem assiste são crianças */
    if (S.area === 'primaria') return;
    try {
      var agora = Date.now();
      if (nome === 'ver_video') { if (ultEv.id === it.id && agora - ultEv.t < 4000) return; ultEv.id = it.id; ultEv.t = agora; }
      var f = (window.ppEvento || (window.parent !== window && window.parent.ppEvento));
      if (f) f(nome, { video: it.id, titulo: String(it.t).slice(0, 90), area: S.area });
    } catch (e) {}
  }

  /* ---------- camadas: o "voltar" do celular fecha só a última que abriu ---------- */
  var pilha = [], proxAcao = null;
  function abreCamada(no, aoFechar) {
    var antes = document.activeElement; if (emCheia()) saiCheia(); no.hidden = false;
    var c = { no: no, fecha: function () { no.hidden = true; if (aoFechar) aoFechar(); if (antes && antes.isConnected) { try { antes.focus({ preventScroll: true }); } catch (e) {} } } };
    try { history.pushState({ camada: pilha.length + 1 }, ''); c.hist = true; } catch (e) {}
    pilha.push(c);
  }
  function fechaCamada() { var c = pilha[pilha.length - 1]; if (!c) return; if (c.hist) { try { history.back(); return; } catch (e) {} } pilha.pop(); c.fecha(); var f = proxAcao; proxAcao = null; if (f) f(); }
  window.addEventListener('popstate', function () { var c = pilha.pop(); if (c) c.fecha(); var f = proxAcao; proxAcao = null; if (f) f(); });
  function foco(no) { try { no.focus({ preventScroll: true }); } catch (e) {} }
  /* Tab não sai da janela aberta */
  document.addEventListener('keydown', function (e) {
    var c = pilha[pilha.length - 1];
    if (e.key === 'Escape' && c) { if (emCheia()) return; e.preventDefault(); fechaCamada(); return; }
    if (e.key === 'Tab' && c) {
      var f = Array.prototype.filter.call(c.no.querySelectorAll('button, a[href], input, textarea, select, video[controls], [tabindex="0"]'), function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (f.indexOf(document.activeElement) < 0) { e.preventDefault(); foco(e.shiftKey ? z : a); return; }
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); foco(z); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); foco(a); }
      return;
    }
    if (!c || (c.no !== tela && c.no !== det) || e.ctrlKey || e.metaKey || e.altKey) return;
    var al = e.target, tecla = e.key.toLowerCase();
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(al.tagName)) return;
    if (tecla === ' ' || tecla === 'k') {
      /* quem navega por Tab continua acionando o botão em foco com o espaço */
      if (tecla === ' ' && porTab(al)) return;
      e.preventDefault(); if (!e.repeat) { S.espaco = tecla === ' '; alternar(); } return;
    }
    if (tecla === 'f') { e.preventDefault(); if (!e.repeat) telaCheia(); return; }
    if (c.no === det) {
      if (tecla === 'm' && S.video) S.video.muted = !S.video.muted;
      else if (tecla === 'arrowright' || tecla === 'arrowleft') { e.preventDefault(); pular(tecla === 'arrowright' ? 5 : -5); }
      return;
    }
    if (!S.feedAberto) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); vai(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); vai(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pular(e.key === 'ArrowRight' ? 5 : -5); }
    else if (e.key === 'm' || e.key === 'M') setSom(S.barrado || !S.som);
  });
  document.addEventListener('keyup', function (e) { if (e.key === ' ' && S.espaco) { S.espaco = false; e.preventDefault(); } });
  function porTab(no) { if (!no.closest || !no.closest('button, a[href]') || no.classList.contains('toque')) return false; try { return no.matches(':focus-visible'); } catch (x) { return false; } }

  /* =====================================================
     PLAYER: no máximo 5 (anterior, atual e os 3 próximos), criados só no toque
     ===================================================== */
  function criaVideo() {
    var v = document.createElement('video');
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'none'; v.muted = true; v._id = '';
    v.addEventListener('timeupdate', function () {
      if (v !== S.video || !v.duration) return; v._ct = v.currentTime;
      if ((S.detAberto || S.area === 'mormon') && v.currentTime / v.duration >= 0.9) marcaVisto(S.item, true);
      if (S.feedAberto && !S.arrastando) pintaProg(v.currentTime / v.duration);
      var agora = Date.now(); if (S.item && agora - S.ultimo > 3000) { S.ultimo = agora; salvaProg(S.item, v.currentTime, v.duration); }
    });
    v.addEventListener('seeking', function () { if (v === S.video) v._ct = v.currentTime; });
    v.addEventListener('ended', function () { if (v === S.video) fim(); });
    v.addEventListener('error', function () { if (!v.getAttribute('src')) return;
      if (S.feedAberto && v !== S.video) { if (Date.now() - v._t < VALE) S.ruins[v._id] = 1; solta(v); return; }   /* da fila: solta; se a pessoa chegar nele, tenta de novo */
      if (v === S.video && renova(v)) return; if (baixaQualidade(v)) return; if (v === S.video) falhou(true); });
    v.addEventListener('waiting', function () {
      if (v !== S.video) return; if (S.atual) S.atual.classList.add('carregando');
      if (PC.matches) { clearTimeout(S.trava); S.trava = setTimeout(function () { if (v === S.video && !v.paused && v.readyState < 3 && baixaQualidade(v)) S.lento = true; }, 5000); }
    });
    ['canplay', 'playing', 'loadeddata'].forEach(function (n) { v.addEventListener(n, function () { if (v !== S.video) return; clearTimeout(S.relogio); clearTimeout(S.trava); if (S.atual) S.atual.classList.remove('carregando'); falhou(false); }); });
    v.addEventListener('playing', function () {
      if (v !== S.video) return;
      if (S.atual) S.atual.classList.remove('pausado');
      if (S.inicio) { if (Date.now() - S.inicio > 3500) S.lento = true; S.inicio = 0; }
      if (S.feedAberto) fila();
    });
    return v;
  }
  function solta(v) { v._aq = 0; v._quente = false; v._t = 0; v._ct = 0; try { v.pause(); } catch (e) {} v.muted = true; Array.prototype.forEach.call(v.querySelectorAll('track'), function (t) { t.remove(); }); if (v.parentNode) v.parentNode.removeChild(v); v.controls = false; v.preload = 'none'; if (v.getAttribute('src')) { v.removeAttribute('src'); try { v.load(); } catch (e) {} } v._id = ''; }
  function legendaEm(v, it, nativa) {
    if (!it.l || v.querySelector('track')) return;
    var t = document.createElement('track'); t.kind = 'subtitles'; t.srclang = ES ? 'es' : 'pt-BR'; t.label = T('Português'); t.src = '/api/legenda?v=' + encodeURIComponent(it.id) + LG;
    v.appendChild(t); t.track.mode = nativa ? 'showing' : 'hidden';
    if (!nativa) t.track.addEventListener('cuechange', function () { if (v === S.video && S.atual) mostraFala(t.track); });
  }
  function mostraFala(tr) { var c = S.atual && S.atual.querySelector('.fala'); if (!c) return; var a = tr && tr.activeCues, x = ''; if (S.legenda && a) for (var i = 0; i < a.length; i++) x += (x ? '\n' : '') + String(a[i].text).replace(/<[^>]+>/g, ''); c.textContent = x; c.hidden = !x; }
  function vigia() {
    clearTimeout(S.relogio); var v = S.video, hd = PC.matches && (v.getAttribute('src') || '').indexOf('/720/') > 0;
    S.relogio = setTimeout(function () { if (v !== S.video || v.paused || v.readyState >= 2 || document.hidden) return; if (hd && baixaQualidade(v)) S.lento = true; else falhou(true); }, hd ? 7000 : 15000);
  }
  function falhou(on) { var a = S.feedAberto ? S.atual : S.detAberto ? dPlayer : null; if (a) { a.classList.toggle('falhou', on); if (on) a.classList.remove('carregando'); } }
  function tocar() {
    var v = S.video; if (!v) return;
    var p = v.play();
    if (p && p.catch) p.catch(function (e) {
      if (v !== S.video || (e && e.name === 'AbortError')) return;
      if (S.detAberto) return;                       /* sem toque da pessoa: espera ela apertar o play do player */
      if (!v.muted) { v.muted = true; S.barrado = true; pintaSom(false);   /* link aberto direto: o navegador só libera o som depois de um toque */
        var q = v.play(); if (q && q.catch) q.catch(function () { if (S.atual) S.atual.classList.add('pausado'); }); }
      else if (S.atual) S.atual.classList.add('pausado');
    });
  }
  function pausaTudo() {
    S.vs.forEach(function (v) { try { v.pause(); } catch (e) {} });
    if (S.video && S.item && S.video.duration) salvaProg(S.item, S.video.currentTime, S.video.duration);
    if (S.feedAberto && S.atual) S.atual.classList.add('pausado');
  }
  function salvaProg(it, t, d) {
    if (curto(it)) return;
    if (t < 5 || t > d - 10) delete S.prog[it.id]; else S.prog[it.id] = { t: Math.floor(t), d: Math.floor(d), u: Date.now(), a: S.area };
    gravar('acervo.prog', S.prog);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) pausaTudo(); });
  window.addEventListener('pagehide', pausaTudo);

  /* ---------- som e legenda ---------- */
  function pintaSom(on) { Array.prototype.forEach.call(document.querySelectorAll('.b-som'), function (b) { b.innerHTML = on ? ICO.som : ICO.mudo; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? T('Som ligado. Desligar') : T('Som desligado. Ligar')); }); }
  function setSom(on) { S.barrado = false; S.som = on; visita('acervo.som', on ? '1' : '0'); pintaSom(on); if (S.video && S.feedAberto) { S.video.muted = !on; if (on && S.video.paused) tocar(); } }
  function pintaLegenda(on) { $('d-leg').textContent = on ? T('Legenda ligada') : T('Legenda desligada'); $('d-leg').setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function setLegenda(on) {
    S.legenda = on; gravar('acervo.legenda', on);
    Array.prototype.forEach.call(document.querySelectorAll('.b-leg'), function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    pintaLegenda(on);
    var v = S.video, it = S.item; if (!v || !it) return;
    if (on) legendaEm(v, it, S.detAberto);
    var t = v.textTracks && v.textTracks[0]; if (t && S.detAberto) t.mode = on ? 'showing' : 'disabled'; if (S.feedAberto) mostraFala(t);
  }

  /* ---------- assistidos (Conferência): guardado só no aparelho ---------- */
  function visto(it) { return emOrdem() && !!S.vistos[it.id]; }
  function marcaVisto(it, on) {
    if (!it || !emOrdem() || !!S.vistos[it.id] === on) return;
    if (on) S.vistos[it.id] = 1; else delete S.vistos[it.id];
    gravar('acervo.vistos', S.vistos); if (S.detItem === it) pintaVisto(); pintaCapas();
  }
  function pintaVisto() { var b = $('d-visto'), on = S.detItem && visto(S.detItem); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? T('✓ Assistido') : T('Marcar como assistido'); }
  function seloVisto(b, it) { var c = b.querySelector('.capa'), s = c.querySelector('.visto'), on = visto(it); if (on && !s) c.appendChild(el('span', 'visto', T('✓ Assistido'))); else if (!on && s) s.remove(); rotulo(b, it); }
  function pintaCapas() { Array.prototype.forEach.call(document.querySelectorAll('.mini'), function (b) { if (b._it) seloVisto(b, b._it); }); Array.prototype.forEach.call(document.querySelectorAll('.bloco h2 span'), function (s) { if (s._conta) s.textContent = s._conta(); }); }

  /* ---------- Minha lista ---------- */
  function naLista(id) { return S.lista_minha.indexOf(id) >= 0; }
  function pintaLista(b, id) { var on = naLista(id); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? T('Tirar da Minha lista') : T('Pôr na Minha lista')); var s = b.querySelector('span'); if (s) s.textContent = on ? T('Na minha lista') : T('Minha lista'); }
  function alternaLista(id, b) { var i = S.lista_minha.indexOf(id); if (i >= 0) S.lista_minha.splice(i, 1); else S.lista_minha.unshift(id); gravar('acervo.curtidos', S.lista_minha); S.mudou = true; pintaLista(b, id); }

  function ic(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var ICO = {
    comp: ic('<path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>'),
    cur: ic('<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>'),
    play: ic('<path d="M8 5v14l11-7z"/>'),
    som: ic('<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.500 0 0 0 14 7.970v8.050A4.500 4.500 0 0 0 16.500 12zM14 3.230v2.060a7 7 0 0 1 0 13.420v2.060a9 9 0 0 0 0-17.540z"/>'),
    mudo: ic('<path d="M3 9v6h4l5 5V4L7 9H3zm18.300 0l-1.400-1.400-2.900 2.900-2.900-2.900L12.700 9l2.900 3-2.900 3 1.400 1.400 2.900-2.900 2.900 2.900 1.400-1.400-2.900-3z" transform="translate(1.500 0)"/>'),
    leg: ic('<path fill-rule="evenodd" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm1 7v2h3v-2H5zm5 0v2h9v-2h-9zm-5 4v2h9v-2H5zm11 0v2h3v-2h-3z"/>'),
    mais: ic('<circle cx="5" cy="12" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="19" cy="12" r="2.200"/>'),
    sobe: ic('<path d="M12 7l-7 7 1.700 1.700L12 10.400l5.300 5.300L19 14z"/>'),
    ante: ic('<path d="M15.400 5.400L14 4l-8 8 8 8 1.400-1.400L8.800 12z"/>'),
    prox: ic('<path d="M8.600 18.600L10 20l8-8-8-8-1.400 1.400L15.200 12z"/>'),
    cheia: ic('<path d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4z"/>'),
    lupa: ic('<path d="M10 3a7 7 0 1 0 4.400 12.400l5.100 5.100 1.500-1.500-5.100-5.100A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>'),
    fecha: ic('<path d="M6.400 5L5 6.400 10.600 12 5 17.600 6.400 19 12 13.400 17.600 19 19 17.600 13.400 12 19 6.400 17.600 5 12 10.600z"/>'),
    livros: ic('<path d="M3 5h18v2H3zm0 6h18v2H3zm0 6h18v2H3z"/>'),
    desce: ic('<path d="M12 17l7-7-1.700-1.700L12 13.600 6.700 8.300 5 10z"/>')
  };

  /* =====================================================
     CATÁLOGO: fileiras montadas conforme aparecem na tela
     ===================================================== */
  var olho = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.target._monta) { olho.unobserve(e.target); e.target._monta(); } }); }, { root: catEl, rootMargin: '600px 0px' }) : null;
  function quando(no, fn) { no._monta = function () { no._monta = null; fn(); }; if (olho) olho.observe(no); else no._monta(); }
  var urgentes = 0;
  function rotulo(b, it) { var pr = S.prog[it.id]; b.setAttribute('aria-label', it.t + (it.o ? ', ' + it.o : '') + ', ' + fmt(it.s) + (novo(it) ? T(', novo') : '') + (visto(it) ? T(', já assistido') : pr ? T(', assistido ') + Math.round(pr.t / pr.d * 100) + '%' : '')); }
  function mini(it, lista) {
    var b = bot('mini', null, function () { abrirItem(it, lista); }), pr = S.prog[it.id], n = novo(it);
    b._it = it; b.addEventListener('pointerdown', function () { morno(it); }, { passive: true });
    var capa = el('span', 'capa'), im = el('img'); im.alt = ''; im.decoding = 'async'; im.width = 320; im.height = 180;
    if (urgentes > 0) { urgentes--; im.setAttribute('fetchpriority', 'high'); } else im.loading = 'lazy';
    im.sizes = PC.matches ? '(min-width: 1200px) 264px, 230px' : '172px'; im.srcset = poster(it.h, 240) + ' 240w, ' + poster(it.h, 320) + ' 320w' + (PC.matches ? ', ' + poster(it.h, 640) + ' 640w' : ''); im.src = poster(it.h, 320);
    im.addEventListener('load', function () { S.capas[it.h] = im.currentSrc || im.src; });
    im.addEventListener('error', function () { im.style.visibility = 'hidden'; });
    capa.setAttribute('aria-hidden', 'true'); capa.appendChild(im); capa.appendChild(el('span', 'd', fmt(it.s))); if (n) capa.appendChild(el('span', 'novo', T('Novo')));
    if (pr) { var pb = el('span', 'pb'), i = el('i'); i.style.width = Math.min(100, pr.t / pr.d * 100) + '%'; pb.appendChild(i); capa.appendChild(pb); }
    b.appendChild(capa); b.appendChild(el('span', 'nome', it.t)); if (it.o) b.appendChild(el('span', 'orador', F.ora ? nomeC(it.c) : it.o + (F.q || F.tema || F.dur ? ' · ' + (/04$/.test(it.c) ? 'abr. ' : T('out. ')) + it.c.slice(0, 4) : ''))); if (PC.matches) b.title = it.t; seloVisto(b, it); return b;
  }
  /* setas das fileiras: só aparecem no computador (o estilo esconde no celular) */
  function setas(f) {
    var t = el('div', 'trilho-f'), a = bot('seta seta-a', null, function () { anda(-1); }), p = bot('seta seta-p', null, function () { anda(1); });
    a.innerHTML = ICO.ante; p.innerHTML = ICO.prox; a.setAttribute('aria-label', T('Vídeos anteriores')); p.setAttribute('aria-label', T('Mais vídeos')); a.tabIndex = p.tabIndex = -1; a.hidden = p.hidden = true;
    if (f.parentNode) f.parentNode.insertBefore(t, f); t.appendChild(f); t.appendChild(a); t.appendChild(p);
    function anda(d) { var m = f.querySelector('.mini'); if (!m) return; var passo = m.offsetWidth + (parseFloat(getComputedStyle(f).columnGap) || 0); f.scrollBy({ left: d * Math.max(1, Math.floor((f.clientWidth - 32) / passo)) * passo, behavior: rolagem() }); }
    function ver() { a.hidden = f.scrollLeft < 8; p.hidden = f.scrollLeft + f.clientWidth > f.scrollWidth - 24; }
    f.addEventListener('scroll', ver, { passive: true }); f._setas = ver; return t;
  }
  window.addEventListener('resize', function () { Array.prototype.forEach.call(document.querySelectorAll('.fila'), function (f) { if (f._setas) f._setas(); }); });
  function fileira(titulo, itens, ja, sub) {
    var s = el('section', 'bloco'), h = el('h2'); h.appendChild(el('b', null, titulo)); h.appendChild(el('span', null, sub || itens.length + (itens.length === 1 ? T(' vídeo') : T(' vídeos')))); s.appendChild(h);
    var f = el('div', 'fila'), n = 0; s.appendChild(setas(f));
    function mais(q) { var fr = document.createDocumentFragment(), fimq = Math.min(itens.length, n + q); for (; n < fimq; n++) fr.appendChild(mini(itens[n], itens)); f.appendChild(fr); requestAnimationFrame(f._setas); }
    function monta() { mais(PC.matches ? 11 : 5); f.addEventListener('scroll', function () { if (n < itens.length && f.scrollLeft + f.clientWidth * 2.5 > f.scrollWidth) mais(8); }, { passive: true }); }
    f.addEventListener('focusin', function () { if (n < itens.length && f.lastChild === document.activeElement) mais(8); });
    if (ja) monta(); else quando(s, monta); return s;
  }
  function AULA() { return ES ? window.AULA_ES : window.AULA; }
  function achar(id) { return dadosArea().find(function (x) { return x.id === id; }); }
  function daAula(base) {
    var A = AULA(); if (!A || S.area !== 'geral') return [];
    var nomes = (A.videos || []).map(function (v) { return norm(v[0]); }), r = [];
    base.forEach(function (x) { if ((A.acervo || []).indexOf(x.id) >= 0 || nomes.indexOf(norm(x.t)) >= 0) r.push(x); });
    if (A.acervoTema) base.forEach(function (x) { if (x.c === A.acervoTema && r.indexOf(x) < 0 && r.length < 12) r.push(x); });
    return r;
  }
  /* fileiras que mudam com o uso; ao fechar um vídeo só elas são refeitas, e o catálogo fica no mesmo ponto */
  function daAba(x) { return !!x && curto(x) === (S.cat === T('curtos')); }   /* em “curtos” só entra vídeo de até 5 minutos */
  function montaFixos() {
    if (S.area === 'mormon') { pintaMor(); S.mudou = false; return; }
    var antes = fixos.offsetHeight, ponto = catEl.scrollTop; fixos.textContent = '';
    if (S.area === 'conferencia') {
      var pc = Object.keys(S.prog).filter(function (id) { return S.prog[id].a === S.area; }).sort(function (a, b) { return S.prog[b].u - S.prog[a].u; }).map(achar).filter(Boolean); if (pc.length) fixos.appendChild(fileira(T('Continuar assistindo'), pc, true));
      var mc = S.lista_minha.map(achar).filter(Boolean); if (mc.length) fixos.appendChild(fileira(T('Minha lista'), mc, true));
      S.mudou = false; return;
    }
    var todos = dadosArea(), base = todos.filter(function (x) { return S.cat === T('curtos') ? curto(x) : !curto(x); });
    var cont = Object.keys(S.prog).filter(function (id) { return S.prog[id].a === S.area; }).sort(function (a, b) { return S.prog[b].u - S.prog[a].u; }).map(achar).filter(daAba);
    if (cont.length) fixos.appendChild(fileira(T('Continuar assistindo'), cont, true));
    var aula = daAula(base); if (aula.length) fixos.appendChild(fileira(T('Para a aula da semana'), aula, true, AULA().titulo));
    var minha = S.lista_minha.map(achar).filter(daAba); if (minha.length) fixos.appendChild(fileira(T('Minha lista'), minha, true));
    var rec = base.filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 15); if (rec.length) fixos.appendChild(fileira(T('Adicionados recentemente'), rec, true, T('os últimos publicados pela Igreja')));
    if (antes) catEl.scrollTop = ponto > antes ? ponto + fixos.offsetHeight - antes : ponto;
    S.mudou = false;
  }
  /* ---------- Conferência: escolher pelo orador ---------- */
  var oras = null;
  function oradores() { if (oras) return oras; var c = {}; (S.dados.conferencia || []).forEach(function (x) { if (x.o) c[x.o] = (c[x.o] || 0) + 1; }); oras = Object.keys(c).map(function (n) { return { n: n, q: c[n] }; }); return oras; }
  function verOrador(n) { F.q = ''; F.ora = n; $('b-q').value = ''; mostraBusca(); var p = resEl.querySelector('.mini'); if (p && PC.matches) foco(p); }
  function linhaOradores() {
    var l = el('div', 'oras'); l.setAttribute('role', 'group'); l.setAttribute('aria-label', 'Discursos por orador');
    l.appendChild(bot('ora ora-todos', T('Todos os oradores'), abrirOradores));
    /* os que mais discursaram no período; empate em ordem alfabética */
    oradores().slice().sort(function (a, b) { return b.q - a.q || a.n.localeCompare(b.n, ES ? 'es' : 'pt'); }).slice(0, 15).forEach(function (o) { var b = bot('ora', o.n, function () { verOrador(o.n); }); b.setAttribute('aria-label', o.n + ', ' + o.q + ' discursos'); l.appendChild(b); });
    return l;
  }
  function listaOradores() {
    var ul = $('or-lista'), p = norm($('or-q').value).split(/[^a-z0-9]+/).filter(Boolean); ul.textContent = ''; ul.scrollTop = 0;
    var r = oradores().filter(function (o) { var t = ' ' + norm(o.n).replace(/[^a-z0-9]+/g, ' '); return p.every(function (w) { return t.indexOf(' ' + w) >= 0; }); }).sort(function (a, b) { return a.n.localeCompare(b.n, ES ? 'es' : 'pt'); });
    r.forEach(function (o) { var li = el('li'), b = bot('or-i', null, function () { depois(function () { verOrador(o.n); }); }); b.appendChild(el('span', null, o.n)); b.appendChild(el('small', null, o.q + (o.q === 1 ? ' discurso' : ' discursos'))); li.appendChild(b); ul.appendChild(li); });
    $('or-n').textContent = r.length ? (p.length ? r.length + (r.length === 1 ? ' orador encontrado' : ' oradores encontrados') : '') : T('Nenhum orador com esse nome.');
  }
  function abrirOradores() { $('or-q').value = ''; listaOradores(); abreCamada($('oradores')); $('or-lista').scrollTop = 0; if (PC.matches) foco($('or-q')); else foco($('or-t')); }
  $('or-q').addEventListener('input', listaOradores);
  /* ---------- Conferência: ano, mês e uma fileira por sessão ---------- */
  function renderConf() {
    var todos = dadosArea(), cfs = []; catEl.textContent = ''; catEl.scrollTop = 0; urgentes = PC.matches ? 10 : 4; fixos = null;
    todos.forEach(function (x) { if (cfs.indexOf(x.c) < 0) cfs.push(x.c); });
    if (cfs.indexOf(S.conf) < 0) S.conf = cfs[0];
    var ano = S.conf.slice(0, 4), topo = el('div', 'conf-topo'), an = el('div', 'anos'), me = el('div', 'meses');
    an.setAttribute('role', 'group'); an.setAttribute('aria-label', T('Ano da conferência')); me.setAttribute('role', 'group'); me.setAttribute('aria-label', T('Mês da conferência'));
    function troca(k, sel) { S.conf = k; renderConf(); var n = catEl.querySelector(sel + ' [aria-pressed="true"]'); if (n) foco(n); }
    cfs.map(function (k) { return k.slice(0, 4); }).filter(function (a, i, l) { return l.indexOf(a) === i; }).forEach(function (a) {
      var b = bot('ano', a, function () { var m = a + S.conf.slice(4); troca(cfs.indexOf(m) >= 0 ? m : cfs.filter(function (k) { return k.slice(0, 4) === a; })[0], '.anos'); }); b.setAttribute('aria-pressed', a === ano ? 'true' : 'false'); an.appendChild(b); });
    [['-04', 'Abril'], ['-10', T('Outubro')]].forEach(function (m) { if (cfs.indexOf(ano + m[0]) < 0) return; var b = bot('mes', m[1], function () { troca(ano + m[0], '.meses'); }); b.setAttribute('aria-pressed', S.conf === ano + m[0] ? 'true' : 'false'); me.appendChild(b); });
    topo.appendChild(an); topo.appendChild(me); catEl.appendChild(topo); catEl.appendChild(linhaOradores());
    var on = an.querySelector('[aria-pressed="true"]'); if (on) an.scrollLeft = on.offsetLeft - an.clientWidth / 2 + on.offsetWidth / 2;
    var desta = todos.filter(function (x) { return x.c === S.conf; });
    SESSOES.forEach(function (s, i) {
      var l = desta.filter(function (x) { return x.e === s[0]; }); if (!l.length) return;
      var sub = (s[2] ? s[2] + (s[0] === 'sw' && ano === '2017' ? T(', no sábado anterior') : '') + ' · ' : '') + l.length + (l.length === 1 ? T(' vídeo') : T(' vídeos'));
      var conta = function () { var v = l.filter(visto).length; return sub + (v ? ' · ' + (v === l.length ? 'todos assistidos' : v + (v === 1 ? ' assistido' : ' assistidos')) : ''); };
      var fl = fileira(s[1], l, i < 2, conta()); fl.querySelector('h2 span')._conta = conta; catEl.appendChild(fl);
    });
    /* o que é da pessoa fica no fim: aqui o principal são as sessões */
    fixos = el('div'); catEl.appendChild(fixos); montaFixos();
  }
  function renderCatalogo() {
    if (S.area === 'inicio') { renderInicio(); return; }
    if (antiga(S.area)) { catEl.textContent = ''; fixos = null; return; }
    if (S.area === 'conferencia') { renderConf(); return; }
    if (S.area === 'mormon') { renderMor(); return; }
    catEl.textContent = ''; catEl.scrollTop = 0; urgentes = PC.matches ? 10 : 4;
    if (S.area === 'primaria') {
      var dec = el('div', 'prim-deco'); dec.setAttribute('aria-hidden', 'true');
      dec.innerHTML = '<svg viewBox="0 0 390 112" preserveAspectRatio="xMidYMid meet" focusable="false"><defs><path id="arco" d="M 30 70 Q 195 -22 360 70"/></defs><text><textPath href="#arco" startOffset="50%" text-anchor="middle">' + (ES ? 'PRIMARIA' : 'PRIMÁRIA') + '</textPath></text><rect x="16" y="78" width="358" height="9" rx="4.5" fill="#C8372D"/><rect x="16" y="91" width="358" height="9" rx="4.5" fill="#FFD747"/><rect x="16" y="104" width="358" height="8" rx="4" fill="#1F5FA8"/></svg>';
      catEl.appendChild(dec);
    }
    fixos = el('div'); catEl.appendChild(fixos); montaFixos();
    var base = dadosArea().filter(function (x) { return S.cat === T('curtos') ? curto(x) : !curto(x); }), grupos = {}, ordem = [];
    base.forEach(function (x) { if (!grupos[x.c]) { grupos[x.c] = []; ordem.push(x.c); } grupos[x.c].push(x); });
    if (S.area === 'geral') ordem = ORDEM_TEMAS.filter(function (k) { return grupos[k]; });
    ordem.forEach(function (k) { catEl.appendChild(fileira(S.area === 'geral' ? S.temas[k] : k, grupos[k])); });
    if (!base.length) catEl.appendChild(el('p', 'vazio-cat', T('Nenhum vídeo nesta lista.')));
  }

  /* =====================================================
     O LIVRO DE MÓRMON: uma área própria, na ordem do livro.
     Abertura (o livro abre), capa, índice dos livros e, em cada livro, o episódio completo com as suas cenas.
     ===================================================== */
  var mor = { k: '', tabs: {} };
  function img(h, larg, sizes) {
    var im = el('img'); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.width = 640; im.height = 360;
    im.srcset = larg.map(function (w) { return poster(h, w) + ' ' + w + 'w'; }).join(', '); im.sizes = sizes; im.src = poster(h, larg[0]);
    im.addEventListener('error', function () { im.style.visibility = 'hidden'; }); return im;
  }
  function tempoTxt(s) { var h = Math.floor(s / 3600), m = Math.round((s - h * 3600) / 60); return h ? h + '\u00a0h' + (m ? '\u00a0' + m + '\u00a0min' : '') : Math.max(1, m) + '\u00a0min'; }
  /* convite no alto de Geral e de Jovens */
  var CAPA_MOR = '7fe4709e391411ed86f1eeeeac1e350bff6f9ffd';
  /* a área entra na pilha: o "voltar" do celular sai do livro e devolve para onde a pessoa estava */
  function entraMor() {
    if (mor.dentro) return; mor.dentro = true;
    mor.antes = S.area === 'mormon' ? 'inicio' : S.area;
    abreCamada($('mor-camada'), function () { mor.dentro = false; mor.k = ''; document.body.classList.remove('m-rolou', 'm-lupa'); $('mor-teclas').hidden = true; fechaLivro(); var a = mor.antes; trocarArea(a); });
    if (!S.semAbertura && !visita('acervo.livro')) abreLivro(); S.semAbertura = false; visita('acervo.livro', '1');
  }
  $('mor-volta').addEventListener('click', fechaCamada);
  function fechaLivro() { clearTimeout(mor.tl); if (mor.livro) { mor.livro.remove(); mor.livro = null; } }
  function abreLivro() {
    if (POUCO && POUCO.matches) return;
    var d = mor.livro = el('div', 'm-livro'), c = el('div', 'm-l-capa'), f = el('div', 'm-l-folha'), q = el('div', 'm-l-q'); d.setAttribute('aria-hidden', 'true');
    q.appendChild(el('span', 'm-l-t', T('O Livro de Mórmon'))); q.appendChild(el('span', 'm-l-s', T('Outro Testamento de Jesus Cristo'))); c.appendChild(q); d.appendChild(f); d.appendChild(c); document.body.appendChild(d);
    var abre = function () { if (!d.classList.contains('abre')) { clearTimeout(mor.tl); d.classList.add('abre'); mor.tl = setTimeout(fechaLivro, 950); } };
    d.addEventListener('click', abre); mor.tl = setTimeout(abre, 550);
  }
  function proximoMor() {
    var l = dadosArea(), ep = l.filter(function (x) { return x.i === 1; });
    var meio = Object.keys(S.prog).filter(function (id) { return S.prog[id].a === 'mormon'; }).sort(function (a, b) { return S.prog[b].u - S.prog[a].u; }).map(achar).filter(Boolean)[0];
    if (meio) return { it: meio, meio: true };
    /* sem nada pela metade: o primeiro episódio ainda não visto depois do último visto */
    var u = -1; ep.forEach(function (x, i) { if (S.vistos[x.id]) u = i; });
    var n = ep.slice(u + 1).filter(function (x) { return !S.vistos[x.id]; })[0] || ep.filter(function (x) { return !S.vistos[x.id]; })[0];
    return { it: n || ep[0], inicio: u < 0 };
  }
  /* ---------- a página: capa, abas dos livros e um livro por vez. Cada livro termina nele mesmo e oferece o próximo ---------- */
  function eps() { return dadosArea().filter(function (x) { return x.i === 1; }); }
  function livrosMor() { return (S.livros || []).filter(function (l) { return dadosArea().some(function (x) { return x.c === l.k; }); }); }
  /* dentro de 1 Néfi não é preciso repetir "1 Néfi": basta o capítulo */
  function refCurta(it) {
    var l = livroDe(it.c), r = it.r || ''; if (!l || r.indexOf(l.n + ' ') !== 0 || r.indexOf(';') > 0) return r;
    r = r.slice(l.n.length + 1); return (/[–,]/.test(r) ? T('Capítulos ') : T('Capítulo ')) + r;
  }
  function pintaMor() {
    if (!fixos) return;
    Array.prototype.forEach.call(document.querySelectorAll('.m-lin'), function (b) { if (b._meta) b._meta(); }); fixos.textContent = '';
    var p = proximoMor(), b = bot('btn m-cont', null, function () { if (p.inicio && !p.meio) { verLivro(p.it.c); return; } abrirItem(p.it, dadosArea().filter(function (x) { return x.g === p.it.g; })); });
    b.appendChild(el('span', 'm-cont-a', p.meio ? T('Continuar') : p.inicio ? T('Começar por 1 Néfi') : T('Próximo episódio'))); if (!p.inicio || p.meio) b.appendChild(el('span', 'm-cont-t', p.it.t)); fixos.appendChild(b);
    var minha = S.lista_minha.map(achar).filter(Boolean); if (minha.length) fixos.appendChild(grupoMor(T('Minha lista'), minha));
    Object.keys(mor.tabs).forEach(function (k) { var e = eps().filter(function (x) { return x.c === k; }), nv = e.filter(visto).length, ok = e.length && nv === e.length, q = mor.tabs[k].querySelector('.m-aba-q'); mor.tabs[k].classList.toggle('lido', !!ok); /* só aparece para quem já começou o livro */
      q.textContent = nv && !ok ? nv + T(' de ') + e.length : ''; mor.tabs[k].setAttribute('aria-label', (livroDe(k) || {}).n + (ok ? T(', já assistido') : nv ? ', ' + nv + T(' de ') + e.length + T(' episódios assistidos') : '')); });
  }
  function linhaMor(it, lista, nome) {
    var b = bot('m-lin', null, function () { abrirItem(it, lista); }), f = el('span', 'm-foto'), im = img(it.h, it.g === 'hist' ? [480, 640, 800] : [320, 480], it.g === 'hist' ? '(min-width: 1000px) 640px, 100vw' : '(min-width: 1000px) 300px, 46vw'), t = el('span', 'm-lin-t'), m = el('span', 'm-meta');
    b.addEventListener('pointerdown', function () { morno(it); }, { passive: true }); im.addEventListener('load', function () { S.capas[it.h] = im.currentSrc || im.src; }); f.appendChild(im);
    var pb = el('span', 'pb'), i = el('i'); pb.appendChild(i); f.appendChild(pb); t.appendChild(el('span', 'm-tit', nome || it.t)); t.appendChild(m); b.appendChild(f); b.appendChild(t);
    b._meta = function () { var pr = S.prog[it.id], rf = nome ? '' : filtrando() ? it.r : refCurta(it); pb.hidden = !pr; if (pr) i.style.width = Math.min(100, pr.t / pr.d * 100) + '%'; m.textContent = (rf ? rf.replace(/ (?=[\d–])/g, '\u00a0') + ' · ' : '') + tempoTxt(it.s) + (visto(it) ? ' · ' + T('✓ Assistido') : ''); };
    b._meta(); return b;
  }
  function filaMor(itens, lista) {
    var f = el('div', 'fila m-cenas'), t = el('div'), st; t.appendChild(f); st = setas(f); t.appendChild(st);
    quando(t, function () { itens.forEach(function (x) { f.appendChild(mini(x, lista || itens)); }); requestAnimationFrame(f._setas); }); return t;
  }
  /* o que é complemento fica recolhido numa linha */
  function grupoMor(rotulo, itens) {
    var g = el('div', 'm-grupo'), cx = el('div'), b = bot('m-abrir', null, function () { var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on && !cx.firstChild) cx.appendChild(filaMor(itens)); cx.hidden = !on; });
    b.appendChild(el('span', null, rotulo)); b.insertAdjacentHTML('beforeend', ICO.desce); b.setAttribute('aria-expanded', 'false'); cx.hidden = true; g.appendChild(b); g.appendChild(cx); return g;
  }
  /* no quadrado pequeno, estes dois livros pedem uma cena mais clara */
  var QUADRO = { ete: 'd4646cec90bb11efa8c902d0ea859845cac50a66', ori: '4d85e682cbb611eca46deeeeac1e1e13df4a35ac' };
  function renderMor() {
    catEl.textContent = ''; catEl.scrollTop = 0; urgentes = 0; fixos = null; mor.tabs = {};
    var c = mor.capa = el('header', 'm-capa'), foto = el('div', 'm-foto'), im = img(CAPA_MOR, [640, 800, 1200], '(min-width: 1000px) 60vw, 100vw'); im.loading = 'eager'; im.setAttribute('fetchpriority', 'high'); foto.appendChild(im); c.appendChild(foto);
    var tx = el('div', 'm-capa-t'); tx.appendChild(el('h2', null, T('O Livro de Mórmon').replace(/de (?=M)/, 'de\u00a0'))); tx.appendChild(el('p', 'm-outro', T('Outro Testamento de Jesus Cristo')));
    fixos = el('div', 'm-fixos'); tx.appendChild(fixos); c.appendChild(tx); catEl.appendChild(c);
    var nav = el('nav', 'm-indice'), tr = el('div', 'm-indice-in'); nav.setAttribute('aria-label', T('Livros')); nav.appendChild(tr); catEl.appendChild(nav); mor.trilho = tr;
    livrosMor().forEach(function (l) { var b = bot('m-aba', l.n, function () { verLivro(l.k); }); mor.tabs[l.k] = b;
      /* na capa cada livro é um quadrado com a imagem dele; dentro dos livros volta a ser só a aba */
      var fq = img(QUADRO[l.k] || l.h, [480, 640], '(min-width: 1000px) 190px, 32vw'); fq.className = 'm-aba-f m-f-' + l.k; b.textContent = ''; b.appendChild(fq); var nm = el('span', 'm-aba-n', l.n); nm.appendChild(el('span', 'm-aba-q')); b.appendChild(nm); tr.appendChild(b); });
    mor.corpo = el('div', 'm-corpo'); catEl.appendChild(mor.corpo); montaFixos(); mostraMor(mor.k || '');
  }
  function verLivro(k) {
    if (!livroDe(k)) return;
    if (!mor.k) abreCamada($('mor-camada-2'), function () { if (S.area === 'mormon') mostraMor(''); });
    mostraMor(k); foco(mor.corpo.querySelector('h2'));
  }
  /* k vazio = capa */
  function mostraMor(k) {
    mor.k = k; mor.capa.hidden = !!k; mor.corpo.textContent = ''; document.body.classList.toggle('m-rolou', !!k);
    if (k) montaLivro(livroDe(k)); catEl.scrollTop = 0; yMor = 0; barra(true);
    Object.keys(mor.tabs).forEach(function (x) { if (x === k) mor.tabs[x].setAttribute('aria-current', 'true'); else mor.tabs[x].removeAttribute('aria-current'); });
    var b = mor.tabs[k], t = mor.trilho; t.scrollLeft = b ? b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2 : 0;
    var ls = livrosMor(), i = ls.indexOf(livroDe(k)); $('mor-teclas').hidden = !k; if (k) { tecla($('mt-ante'), ls[i - 1], T('Livro anterior: ')); tecla($('mt-prox'), ls[i + 1], T('Próximo livro: ')); }
  }
  /* no celular a barra de baixo sai ao descer e volta ao subir (ou no fim do livro) */
  var yMor = 0;
  function barra(on) { $('mor-teclas').classList.toggle('foge', !on); }
  catEl.addEventListener('scroll', function () {
    if (S.area !== 'mormon' || !mor.k) return; var y = catEl.scrollTop, fimP = y + catEl.clientHeight > catEl.scrollHeight - 90;
    if (y < 80 || fimP) barra(true); else if (Math.abs(y - yMor) < 10) return; else barra(y < yMor); yMor = y;
  }, { passive: true });
  function montaLivro(l) {
    var its = dadosArea().filter(function (x) { return x.c === l.k; }), todosEp = eps(), s = el('section', 'm-liv'), ab = el('header', 'm-abre'), f = el('div', 'm-foto'), t = el('div', 'm-abre-t'), h = el('h2', null, l.n), im = img(l.h, [640, 800, 1200], '(min-width: 1000px) 50vw, 100vw');
    im.loading = 'eager'; f.appendChild(im); ab.appendChild(f); h.tabIndex = -1; t.appendChild(h);
    if (l.k !== 'ori') t.appendChild(el('p', 'm-data', l.q));
    if (l.v) { var q = el('blockquote', 'm-verso'); q.appendChild(el('p', null, '“' + l.v + '”')); q.appendChild(el('cite', null, l.r)); t.appendChild(q); }
    ab.appendChild(t); s.appendChild(ab);
    var corpo = el('div', 'm-eps'), gs = [], por = {};
    its.forEach(function (x) { if (x.i === 2) return; if (!por[x.g]) { por[x.g] = []; gs.push(x.g); } por[x.g].push(x); });
    gs.forEach(function (g) {
      var v = por[g], e = el('section', 'm-ep');
      if (v[0].i === 1) { e.appendChild(linhaMor(v[0], todosEp)); if (v.length > 1) e.appendChild(filaMor(v.slice(1))); }
      else if (g === 'hist') { e.className = 'm-ep m-destaque'; e.appendChild(linhaMor(v[0], v)); if (v.length > 1) e.appendChild(filaMor(v.slice(1), v)); }
      else { e.className = 'm-ep m-solto'; e.appendChild(el('h3', 'm-solto-h', g === 'prof' ? T('Mensagens') : g === 'vida' ? T('O livro na vida das pessoas') : T('Trailers e bastidores'))); e.appendChild(filaMor(v)); }
      corpo.appendChild(e);
    });
    var longa = its.filter(function (x) { return x.i === 2; })[0]; if (longa) { var sl = el('section', 'm-ep'); sl.appendChild(linhaMor(longa, [longa], T('Filme completo'))); corpo.insertBefore(sl, corpo.firstChild); }
    s.appendChild(corpo);
    /* fim do livro: aqui a página acaba; seguir é uma escolha */
    var ls = livrosMor(), p = ls[ls.indexOf(l) + 1], fim = bot(p ? 'm-fim' : 'm-fim m-fim-u', null, function () { if (p) verLivro(p.k); else fechaCamada(); });
    fim.appendChild(el('span', 'm-fim-a', p ? T('Próximo livro') : T('Fim'))); fim.appendChild(el('span', 'm-fim-n', p ? p.n : T('Voltar à capa'))); fim.insertAdjacentHTML('beforeend', p ? ICO.prox : ICO.sobe); s.appendChild(fim);
    mor.corpo.appendChild(s);
    /* com o botão grande na tela, a barra não repete o mesmo destino */
    if (mor.olho) mor.olho.disconnect();
    if ('IntersectionObserver' in window) { mor.olho = new IntersectionObserver(function (es) { var on = es[es.length - 1].isIntersecting; $('mor-teclas').classList.toggle('sem-prox', on && !!p); $('mor-teclas').classList.toggle('vazia', on && !ls[ls.indexOf(l) - 1]); }, { root: catEl, threshold: .35 }); mor.olho.observe(fim); }
    $('mor-teclas').classList.remove('sem-prox', 'vazia');
  }
  function tecla(b, l, rot) { b.style.visibility = l ? '' : 'hidden'; b._k = l ? l.k : ''; if (l) { b.querySelector('span').textContent = l.n; b.setAttribute('aria-label', rot + l.n); } }
  $('mt-ante').addEventListener('click', function () { verLivro(this._k); }); $('mt-prox').addEventListener('click', function () { verLivro(this._k); }); $('mt-topo').addEventListener('click', fechaCamada);
  /* no computador, as setas do teclado também trocam de livro */
  document.addEventListener('keydown', function (e) {
    if (S.area !== 'mormon' || !mor.k || S.feedAberto || S.detAberto || filtrando() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    var k = e.key === 'ArrowRight' ? $('mt-prox')._k : e.key === 'ArrowLeft' ? $('mt-ante')._k : ''; if (k) { e.preventDefault(); verLivro(k); }
  });
  /* a busca fica guardada na lupa */
  function lupa(on) { document.body.classList.toggle('m-lupa', on); $('mor-lupa').setAttribute('aria-expanded', on ? 'true' : 'false'); $('mor-lupa').innerHTML = on ? ICO.fecha : ICO.lupa; $('mor-lupa').setAttribute('aria-label', on ? T('Fechar a busca') : T('Buscar')); if (!on && filtrando()) $('b-limpa').click(); }
  $('mor-lupa').addEventListener('click', function () { var on = !document.body.classList.contains('m-lupa'); lupa(on); foco(on ? $('b-q') : this); });
  /* leitura: abre o texto oficial no capítulo (e no versículo) do vídeo */
  var LIVRO_ESC = { '1 nefi': '1-ne', '2 nefi': '2-ne', '3 nefi': '3-ne', '4 nefi': '4-ne', jaco: 'jacob', jacob: 'jacob', enos: 'enos', mosias: 'mosiah', mosiah: 'mosiah', alma: 'alma', helama: 'hel', helaman: 'hel', mormon: 'morm', eter: 'ether', moroni: 'moro' };
  var LIVRO_C = { '1ne': '1-ne', '2ne': '2-ne', '3ne': '3-ne', jac: 'jacob', eno: 'enos', mos: 'mosiah', alm: 'alma', hel: 'hel', mor: 'morm', ete: 'ether', mni: 'moro' };
  function leitura(it) {
    var r = (it.r || '').replace(/\u00a0/g, ' ').trim(); if (!r) return null;
    var m = /^((?:\d )?[^\d:;]+?)(?: (\d.*))?$/.exec(r), nome = m && LIVRO_ESC[m[1].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()], resto = nome ? m[2] || '' : r, b = nome || LIVRO_C[it.c]; if (!b) return null;
    var c = /^(\d+)(?::(\d+)(?:[–-](\d+)(?!\d*:))?)?/.exec(resto), url = OFICIAL + '/study/scriptures/bofm/' + b + (c ? '/' + c[1] : '') + '?lang=' + (ES ? 'spa' : 'por');
    if (c && c[2]) url += '&id=p' + c[2] + (c[3] ? '-p' + c[3] : '') + '#p' + c[2];
    var varios = /;| e |,/.test(resto) || /^\d+[–-]/.test(resto) || (resto.match(/:/g) || []).length > 1;
    return { url: url, rot: !c ? T('Ler o livro') : varios ? T('Ler os capítulos') : T('Ler o capítulo') };
  }
  $('d-ler').addEventListener('click', function () { paraConta(); try { S.video.pause(); } catch (e) {} });
  /* tela do vídeo: anterior e próximo logo abaixo; o resto em "Mais opções" */
  function pintaPassos(it) {
    var on = S.area === 'mormon', i = S.detFila.indexOf(it), a = S.detFila[i - 1], p = S.detFila[i + 1]; $('d-passos').hidden = !on || (!a && !p); $('d-op').hidden = !on; var le = on && leitura(it); $('d-ler').hidden = !le; if (le) { $('d-ler').href = le.url; $('d-ler-t').textContent = le.rot; } if (!on) return;
    $('d-ante').disabled = !a; $('d-segue').disabled = !p; $('d-segue-t').textContent = p ? p.t : ''; opcoes(false);
  }
  function opcoes(on) { det.classList.toggle('op', on); $('d-op').setAttribute('aria-expanded', on ? 'true' : 'false'); $('d-op').textContent = on ? T('Menos opções') : T('Mais opções'); }
  $('d-op').addEventListener('click', function () { opcoes(!det.classList.contains('op')); });
  $('d-ante').addEventListener('click', function () { var a = S.detFila[S.detFila.indexOf(S.detItem) - 1]; if (a) abrirDetalhe(a, S.detFila); });
  $('d-segue').addEventListener('click', function () { var n = proximoLongo(); if (n) abrirDetalhe(n, S.detFila); });

  /* ---------- busca e filtros: cada área procura só no próprio acervo ---------- */
  var F = { q: '', dur: '', tema: '', novos: false, leg: false, ora: '' };
  var DUR = { '': [0, 1e9], 'a': [0, 120], 'b': [120, 300], 'c': [300, 900], 'd': [900, 1e9] };
  function filtrando() { return !!(F.q || F.dur || F.tema || F.novos || F.leg || F.ora); }
  /* Livro de Mórmon: "Alma 32" acha também o episódio de Alma 31–34 */
  function noCapitulo(it, livro, cap) {
    var nome = '';
    return String(it.r || '').split(/;/).some(function (parte) {
      var m = norm(parte).trim().match(/^((?:[1-4] )?[a-z]+)?\s*(.*)$/); if (m[1]) nome = m[1]; if (nome !== livro) return false;
      if (!m[2]) return it.i === 2;
      return m[2].split(/,| e | y /).some(function (t) {
        var x = t.trim().match(/^(\d+)(:\d+)?(?:–(\d+)(:\d+)?)?/); if (!x) return false;
        var a = +x[1], z = x[3] && (!x[2] || x[4]) ? +x[3] : a; return cap >= a && cap <= z;
      });
    });
  }
  function buscaTudo() {
    var p = norm(F.q).split(/[^a-z0-9]+/).filter(Boolean), d = DUR[F.dur];
    var r = dadosArea().filter(function (x) {
      if (!(x.s > d[0] && x.s <= d[1]) || (F.tema && x.c !== F.tema) || (F.novos && !novo(x)) || (F.leg && !x.l) || (F.ora && x.o !== F.ora)) return false;
      if (!p.length) return true;
      return true;
    });
    F.doTema = '';
    var ref = S.area === 'mormon' && norm(F.q).trim().match(/^((?:[1-4] )?[a-z]+) (\d+)(?:[:.]\d*)?$/), porCap = ref ? r.filter(function (x) { return noCapitulo(x, ref[1], +ref[2]); }) : [];
    if (porCap.length) return porCap;
    if (p.length) {
      var txt = function (t) { return ' ' + norm(t).replace(/[^a-z0-9]+/g, ' ') + ' '; };
      /* palavra de até 2 letras precisa ser inteira: “fé” não traz “feliz” */
      var bate = function (b) { return p.every(function (w) { return b.indexOf(' ' + w + (w.length < 3 ? ' ' : '')) >= 0; }); };
      var titulo = r.filter(function (x) { return bate(x._b || (x._b = txt(x.t + (S.area === 'mormon' ? ' ' + (x.r || '') + ' ' + nomeC(x.c) : '') + (x.o ? ' ' + x.o + ' ' + nomeC(x.c) + ' ' + nomeSessao(x.e) : '')))); }), tema = r.filter(function (x) { return bate(txt(nomeTema(x) + (x.e ? ' ' + nomeSessao(x.e) : ''))); });
      if (titulo.length && tema.length && !F.tema && !emOrdem()) F.doTema = tema[0].c;
      r = titulo.length ? titulo : tema;
    }
    if (p.length) { var q = norm(F.q).trim(); r.sort(function (a, b) { return (norm(b.t).indexOf(q) >= 0) - (norm(a.t).indexOf(q) >= 0); }); } else if (F.novos) r.sort(function (a, b) { return b.n - a.n; });
    return r;
  }
  function mostraBusca() {
    var on = filtrando(), qtd = (F.dur ? 1 : 0) + (F.tema ? 1 : 0) + (F.novos ? 1 : 0) + (F.leg ? 1 : 0);
    $('b-filtro').textContent = qtd ? 'Filtros (' + qtd + ')' : 'Filtros'; $('b-filtro').setAttribute('aria-pressed', qtd ? 'true' : 'false');
    $('b-limpa').hidden = !on; document.body.classList.toggle('buscando', on); resEl.hidden = !on; catEl.hidden = on; if (!on) { $('b-conta').textContent = ''; return; }
    var r = buscaTudo(), n = 0, g = el('div', S.area === 'mormon' ? 'm-eps m-achados' : 'grade'); resEl.textContent = ''; resEl.scrollTop = 0;
    if (F.ora) { $('b-conta').textContent = r.length ? F.ora + ': ' + r.length + (r.length === 1 ? ' discurso' : ' discursos') : ''; }
    else $('b-conta').textContent = r.length ? r.length + (r.length === 1 ? T(' vídeo encontrado') : T(' vídeos encontrados')) + (S.area === 'geral' ? '' : S.area === 'jovens' ? T(' em Jovens') : S.area === 'mormon' ? T(' no Livro de Mórmon') : S.area === 'conferencia' ? T(' nas conferências') : T(' na Primária')) : '';
    if (!r.length) { resEl.appendChild(el('p', 'vazio-cat', T('Nada encontrado') + (F.q ? ' para “' + F.q + '”' : '') + T('. Tente outra palavra ou limpe os filtros.'))); var vm = vaiMor(); if (vm) resEl.appendChild(vm); if (vaiConf()) resEl.appendChild(vaiConf()); return; }
    /* a palavra também é nome de tema: os vídeos do tema ficam a um toque, sem misturar */
    if (F.doTema) { var dt = F.doTema, bt = bot('btn btn-borda ver-tema', T('Ver todo o tema: ') + nomeC(dt), function () { F.tema = dt; F.q = ''; $('b-q').value = ''; mostraBusca(); }); resEl.appendChild(bt); }
    var vm2 = vaiMor(); if (vm2) resEl.appendChild(vm2); var vc = vaiConf(); if (vc) resEl.appendChild(vc);
    resEl.appendChild(g); function mais() { var fr = document.createDocumentFragment(); for (var f = Math.min(r.length, n + (PC.matches ? 24 : 12)); n < f; n++) fr.appendChild(S.area === 'mormon' ? linhaMor(r[n], r) : mini(r[n], r)); g.appendChild(fr); } mais();
    resEl.onscroll = function () { if (n < r.length && resEl.scrollTop + resEl.clientHeight * 2 > resEl.scrollHeight) mais(); };
    if (n < r.length && resEl.scrollHeight <= resEl.clientHeight * 1.5) mais();
    espreita();
  }
  /* na área Geral, a mesma busca pode continuar nas conferências (lá também acha pelo orador) */
  function vaiConf() { if (S.area !== 'geral' || !F.q) return null; return bot('btn btn-borda ver-tema', 'Buscar “' + F.q + T('” nas conferências'), function () { var q = F.q; trocarArea('conferencia').then(function () { if (S.area !== 'conferencia') return; F.q = q; $('b-q').value = q; mostraBusca(); }); }); }
  function vaiMor() { if (S.area !== 'geral' || !F.q) return null; return bot('btn btn-borda ver-tema', 'Buscar “' + F.q + T('” no Livro de Mórmon'), function () { var q = F.q; trocarArea('mormon').then(function () { if (S.area !== 'mormon') return; F.q = q; $('b-q').value = q; lupa(true); mostraBusca(); }); }); }
  var tBusca; $('b-q').addEventListener('input', function () { var v = this.value; clearTimeout(tBusca); tBusca = setTimeout(function () { F.q = v.trim().slice(0, 60); mostraBusca(); }, 180); });
  $('b-form').addEventListener('submit', function (e) { e.preventDefault(); $('b-q').blur(); });
  $('b-limpa').addEventListener('click', function () { F = { q: '', dur: '', tema: '', novos: false, leg: false, ora: '' }; $('b-q').value = ''; mostraBusca(); foco($('b-q')); });
  $('b-filtro').addEventListener('click', function () {
    var sel = $('f-tema'), tem = {}; sel.textContent = ''; var o0 = el('option', null, T('Todos os temas')); o0.value = ''; sel.appendChild(o0);
    dadosArea().forEach(function (x) { tem[x.c] = 1; }); (S.area === 'geral' ? ORDEM_TEMAS : S.area === 'conferencia' ? Object.keys(tem).sort().reverse() : Object.keys(tem)).forEach(function (k) { if (tem[k]) { var o = el('option', null, nomeC(k)); o.value = k; sel.appendChild(o); } });
    $('f-tema-l').textContent = S.area === 'conferencia' ? T('Conferência') : T('Tema'); o0.textContent = S.area === 'conferencia' ? T('Todas as conferências') : T('Todos os temas'); $('f-novos').parentNode.hidden = S.area === 'conferencia'; sel.value = F.tema; $('f-novos').checked = F.novos; $('f-leg').checked = F.leg; Array.prototype.forEach.call(document.querySelectorAll('#f-dur button'), function (b) { b.setAttribute('aria-pressed', b.value === F.dur ? 'true' : 'false'); });
    abreCamada($('filtros')); foco($('f-ver'));
  });
  $('f-dur').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
  $('f-ver').addEventListener('click', function () { var b = document.querySelector('#f-dur [aria-pressed="true"]'); F.dur = b ? b.value : ''; F.tema = $('f-tema').value; F.novos = $('f-novos').checked; F.leg = $('f-leg').checked; if (F.leg && !S.legenda) setLegenda(true); mostraBusca(); fechaCamada(); });

  function abrirItem(it, lista) { if (S.area === 'conferencia') { abrirDetalhe(it, lista && lista.length > 1 ? lista : dadosArea().filter(function (x) { return x.c === it.c && x.e === it.e; })); return; }
    /* Livro de Mórmon: episódio completo abre na tela de assistir e segue para o próximo episódio; cena curta abre deslizando */
    if (S.area === 'mormon' && it.i) { abrirDetalhe(it, it.i === 2 ? [it] : dadosArea().filter(function (x) { return x.i === 1; })); return; }
    if (S.area === 'mormon') lista = (lista || []).filter(function (x) { return !x.i; });
    if (curto(it)) abrirFeed(it, (lista || []).filter(curto)); else abrirDetalhe(it, (lista || []).filter(function (x) { return !curto(x); })); }
  function aoFecharVideo() { S.vs.forEach(solta); S.vs = []; S.video = null; S.item = null; S.inicio = 0; clearTimeout(S.relogio); clearTimeout(S.trava); document.body.style.overflow = ''; if (antiga(S.area)) { trocarArea('inicio'); return; } if (!catEl.hidden && fixos) montaFixos(); espreita(); }

  /* =====================================================
     VÍDEOS LONGOS: assistir com calma, sem emendar no próximo
     ===================================================== */
  function abrirDetalhe(it, lista) {
    if (!S.detAberto) { S.detAberto = true; document.body.style.overflow = 'hidden'; S.vs = [pegaMorno(it) || criaVideo()]; abreCamada(det, function () { paraConta(); pausaTudo(); S.detAberto = false; aoFecharVideo(); }); }
    else pausaTudo();
    S.detItem = it; S.item = it; S.detFila = lista && lista.length ? lista : [it];
    $('d-tag').textContent = nomeTema(it) + (it.e ? ' · ' + nomeSessao(it.e) : ''); $('d-orador').textContent = it.o || ''; $('d-orador').hidden = !it.o; $('d-ora').hidden = !(it.o && S.area === 'conferencia' && F.ora !== it.o); $('d-ora').textContent = T('Ver todos os discursos de ') + it.o; $('d-titulo').textContent = it.t; $('d-fim').hidden = true;
    var dd = $('d-desc'); dd.hidden = true; descricao(it, function (t) { if (S.detItem !== it) return; dd.textContent = t; dd.hidden = !t || norm(t) === norm(it.t); });
    var of = $('d-oficial'); of.href = paginaOficial(it); of.hidden = S.area === 'primaria';
    pintaLista($('d-cur'), it.id); $('d-leg').hidden = !it.l; pintaLegenda(S.legenda); $('d-vel').value = String(S.vel);
    var i = S.detFila.indexOf(it), perto = S.detFila.length > 24 ? S.detFila.slice(Math.max(0, i - 2), Math.max(0, i - 2) + 24) : S.detFila;
    $('d-mais-t').textContent = it.e && S.area === 'conferencia' ? (S.detFila.every(function (x) { return x.c === it.c && x.e === it.e; }) ? T('Mais desta sessão') : T('Mais discursos')) : S.area === 'mormon' ? (it.i ? T('Todos os episódios, na ordem do livro') : T('Mais em ') + nomeC(it.c)) : T('Mais em ') + nomeTema(it); var mf = $('d-mais'); mf.textContent = ''; mf.closest('.det-mais').hidden = perto.length < 2;
    setTimeout(function () { if (S.detItem === it) perto.forEach(function (x) { if (x !== it) mf.appendChild(mini(x, S.detFila)); }); if (mf._setas) mf._setas(); }, 300); $('d-corpo').scrollTop = 0;
    var v = S.video = S.vs[0], pronto = v._quente && v._id === it.id; v._quente = false; dPlayer.classList.remove('falhou'); paraConta(); $('d-visto').hidden = $('d-seq-l').hidden = !emOrdem(); $('d-seq').checked = emSeq(); pintaVisto(); pintaPassos(it);
    /* já em tela cheia: troca o vídeo sem tirar o player do lugar, para não sair dela */
    if (v.parentNode === dPlayer && v === emCheia()) { try { v.pause(); } catch (e) {} Array.prototype.forEach.call(v.querySelectorAll('track'), function (t) { t.remove(); }); } else if (!pronto) solta(v);
    v._id = it.id; v.controls = true; v.muted = false; v.preload = 'auto'; v.poster = capaPronta(it.h, 640);
    if (v.parentNode !== dPlayer) dPlayer.insertBefore(v, dPlayer.firstChild); v.setAttribute('aria-label', it.t); v._ct = 0; if (!pronto) fonte(v, it.h, true); v.defaultPlaybackRate = v.playbackRate = S.vel;
    if (S.legenda) legendaEm(v, it, true);
    var ponto = S.prog[it.id] ? S.prog[it.id].t : 0; function noPonto() { try { v.currentTime = ponto; } catch (e) {} } if (ponto) { if (v.readyState >= 1) noPonto(); else v.addEventListener('loadedmetadata', noPonto, { once: true }); }
    evento('ver_video', it); S.inicio = 0; vigia(); tocar(); if (!emCheia()) foco(PC.matches ? dPlayer : $('d-voltar'));
  }
  /* em sequência: cinco segundos de aviso, com botão para parar; em tela cheia segue direto */
  function paraConta() { clearInterval(S.tConta); S.tConta = 0; $('d-conta').hidden = true; }
  function contaProximo(n) {
    paraConta(); if (emCheia()) { abrirDetalhe(n, S.detFila); return; }
    var f = 5, t = $('d-conta-t'); $('d-conta').hidden = false; t.textContent = T('O próximo começa em ') + f + ' segundos.';
    S.tConta = setInterval(function () { f--; if (f > 0) { t.textContent = T('O próximo começa em ') + f + (f === 1 ? ' segundo.' : ' segundos.'); return; } paraConta(); if (S.detAberto) abrirDetalhe(n, S.detFila); }, 1000);
    try { $('d-fim').scrollIntoView({ block: 'nearest', behavior: rolagem() }); } catch (e) {}
  }
  $('d-conta-p').addEventListener('click', function () { paraConta(); foco($(S.area === 'mormon' ? 'd-dnovo' : 'd-prox')); });
  $('d-seq').addEventListener('change', function () { if (S.area === 'mormon') { S.seqMor = this.checked; gravar('acervo.seq-mor', S.seqMor); } else { S.seq = this.checked; gravar('acervo.seq', S.seq); } if (!this.checked) paraConta(); });
  $('d-visto').addEventListener('click', function () { marcaVisto(S.detItem, !visto(S.detItem)); });
  function proximoLongo() { var i = S.detFila.indexOf(S.detItem); return S.detFila[i + 1] || null; }
  function descricao(it, fn) {
    var a = S.area; if (S.desc[a]) { fn(S.desc[a][it.id] || ''); return; }
    fetch('/api/acervo?a=' + a + '&d=1' + LG).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { S.desc[a] = d; fn(d[it.id] || ''); }).catch(function () { fn(''); });
  }
  function fim() {
    if (S.item) { delete S.prog[S.item.id]; gravar('acervo.prog', S.prog); }
    if (S.feedAberto) { if (S.ativo + 1 < S.cards.length) vai(1); else S.atual.classList.add('pausado'); return; }
    if (S.detAberto) { var n = proximoLongo(), b = $('d-prox'); b.hidden = !n; if (n) { b.textContent = T('Ver o próximo: ') + n.t; } $('d-fim').hidden = false; marcaVisto(S.detItem, true); if (n && emSeq() && emOrdem()) contaProximo(n); }
  }
  $('d-voltar').addEventListener('click', fechaCamada);
  $('d-ora').addEventListener('click', function () { var n = S.detItem.o; depois(function () { verOrador(n); }); });
  $('d-comp').addEventListener('click', function () { compartilhar(S.detItem); });
  $('d-cur').addEventListener('click', function () { alternaLista(S.detItem.id, this); });
  $('d-tv').addEventListener('click', function () { modoTV(S.video); });
  $('d-leg').addEventListener('click', function () { setLegenda(!S.legenda); });
  $('d-prob').addEventListener('click', function () { avisar(S.detItem); });
  $('d-vel').addEventListener('change', function () { S.vel = Number(this.value) || 1; if (S.video) S.video.defaultPlaybackRate = S.video.playbackRate = S.vel; });
  $('d-dnovo').addEventListener('click', function () { paraConta(); $('d-fim').hidden = true; S.video.currentTime = 0; tocar(); });
  $('d-prox').addEventListener('click', function () { var n = proximoLongo(); if (n) abrirDetalhe(n, S.detFila); });
  $('d-tenta').addEventListener('click', function () { abrirDetalhe(S.detItem, S.detFila); });
  $('d-outro').addEventListener('click', function () { var n = proximoLongo() || S.detFila[0]; if (n && n !== S.detItem) abrirDetalhe(n, S.detFila); else fechaCamada(); });
  $('d-prob2').addEventListener('click', function () { avisar(S.detItem); });

  /* =====================================================
     VÍDEOS CURTOS: tela cheia, um por vez, deslizando
     ===================================================== */
  function preenche(i) {
    var c = S.cards[i]; if (!c || c._ok) return; c._ok = true; var it = S.lista[i];
    var pl = el('div', 'player'), im = el('img', 'poster'); im.alt = ''; im.decoding = 'async'; im.src = capaPronta(it.h, 480); pl.appendChild(im);
    var tq = bot('toque'); tq.setAttribute('aria-label', T('Tocar ou pausar: ') + it.t); var pb = el('span', 'play'); pb.innerHTML = ICO.play; tq.appendChild(pb);
    var ult = 0, esp = null;
    tq.addEventListener('click', function (ev) {
      var agora = Date.now();
      if (agora - ult < 320 && ev.detail) {
        clearTimeout(esp); ult = 0; if (PC.matches) { telaCheia(); return; } if (!naLista(it.id)) alternaLista(it.id, c.querySelector('.b-lista'));
        var co = el('span', 'coracao'), r = pl.getBoundingClientRect(); co.innerHTML = ICO.cur; co.style.left = (ev.clientX - r.left) + 'px'; co.style.top = (ev.clientY - r.top) + 'px'; pl.appendChild(co); setTimeout(function () { co.remove(); }, 800); return;
      }
      ult = agora; esp = setTimeout(function () { if (S.cards[S.ativo] === c) alternar(); }, ev.detail ? 230 : 0);
    });
    pl.appendChild(tq);
    var er = el('div', 'erro'); er.appendChild(el('strong', null, T('Este vídeo não abriu.'))); er.appendChild(el('span', null, T('Ele pode estar fora do ar ou a internet falhou.')));
    if (i + 1 < S.lista.length) er.appendChild(bot('btn btn-claro', T('Ver o próximo'), function () { vai(1); }));
    er.appendChild(bot('btn btn-borda', T('Tentar de novo'), function () { c.classList.remove('falhou'); var k = S.ativo; S.vs.forEach(function (v) { if (v._id === it.id) solta(v); }); S.ativo = -1; ativar(k); }));
    if (AVISOS) er.appendChild(bot('btn btn-borda', T('Avisar problema'), function () { avisar(it); })); pl.appendChild(er); c.appendChild(pl);
    var fala = el('p', 'fala'); fala.hidden = true; c.appendChild(fala); var baixo = el('div', 'baixo');
    var lg = el('div', 'legenda'); lg.appendChild(el('span', 'tag', nomeTema(it))); lg.appendChild(el('h2', null, it.t)); baixo.appendChild(lg);
    var ba = el('div', 'acao-l'), bs = bot('lbt b-som', null, function () { setSom(S.barrado || !S.som); }); ba.appendChild(bs);
    if (it.l) { var bl = bot('lbt b-leg', null, function () { setLegenda(!S.legenda); }); bl.innerHTML = ICO.leg; bl.setAttribute('aria-label', T('Legenda em português')); bl.setAttribute('aria-pressed', S.legenda ? 'true' : 'false'); ba.appendChild(bl); }
    var cu = bot('lbt b-lista', null, function () { alternaLista(it.id, cu); }); cu.innerHTML = ICO.cur; pintaLista(cu, it.id); ba.appendChild(cu);
    var cp = bot('lbt', null, function () { compartilhar(it); }); cp.innerHTML = ICO.comp; cp.setAttribute('aria-label', T('Compartilhar')); ba.appendChild(cp);
    var mb = bot('lbt', null, function () { abrirMais(it); }); mb.innerHTML = ICO.mais; mb.setAttribute('aria-label', T('Mais opções')); ba.appendChild(mb);
    var ch = bot('lbt b-cheia', null, telaCheia); ch.innerHTML = ICO.cheia; ch.setAttribute('aria-label', T('Tela cheia')); ba.appendChild(ch);
    if (PC.matches) Array.prototype.forEach.call(ba.querySelectorAll('.lbt'), function (b) { b.title = b === bs ? T('Som (M)') : b === ch ? T('Tela cheia (F)') : b === cu ? T('Minha lista') : b === mb ? T('Mais opções') : b === cp ? T('Compartilhar') : T('Legenda'); });
    var vz = el('span', 'vz'), a1 = bot('lbt', null, function () { vai(-1); }), a2 = bot('lbt', null, function () { vai(1); }); a1.innerHTML = ICO.sobe; a1.setAttribute('aria-label', T('Vídeo anterior')); a1.disabled = i === 0; a2.innerHTML = ICO.desce; a2.setAttribute('aria-label', T('Próximo vídeo')); a2.disabled = i === S.lista.length - 1; vz.appendChild(a1); vz.appendChild(a2); ba.appendChild(vz);
    baixo.appendChild(ba); c.appendChild(baixo);
    var pg = el('div', 'prog'); pg.tabIndex = 0; pg.setAttribute('role', 'slider'); pg.setAttribute('aria-label', T('Posição no vídeo')); pg.setAttribute('aria-valuemin', '0'); pg.setAttribute('aria-valuemax', String(it.s)); pg.setAttribute('aria-valuenow', '0'); pg.setAttribute('aria-valuetext', '0:00 de ' + fmt(it.s));
    var tr = el('span', 'trilho'); tr.appendChild(el('i')); tr.appendChild(el('b', 'bola')); pg.appendChild(tr); c.appendChild(pg); c.appendChild(el('span', 'tempo')); ligaProg(c, pg);
    if (bs) { bs.innerHTML = S.som ? ICO.som : ICO.mudo; bs.setAttribute('aria-pressed', S.som ? 'true' : 'false'); bs.setAttribute('aria-label', S.som ? T('Som ligado. Desligar') : T('Som desligado. Ligar')); }
  }
  function vaga(quer) { for (var i = 0; i < S.vs.length; i++) if (quer.indexOf(S.vs[i]._id) < 0) return S.vs[i]; return null; }
  function doId(id) { for (var i = 0; i < S.vs.length; i++) if (S.vs[i]._id === id) return S.vs[i]; return null; }
  function poe(v, i) { var pl = S.cards[i].querySelector('.player'); if (v.parentNode !== pl) pl.insertBefore(v, pl.querySelector('.toque')); }
  function ativar(i) {
    if (i === S.ativo || !S.cards[i] || !S.feedAberto) return;
    S.vs.forEach(function (v) { v.pause(); v.muted = true; });      /* nunca dois sons juntos */
    if (S.atual) S.atual.classList.remove('pausado', 'falhou', 'carregando');
    S.ativo = i; preenche(i); setTimeout(function () { if (S.ativo === i) { preenche(i + 1); preenche(i - 1); } }, 120); var c = S.atual = S.cards[i], it = S.item = S.lista[i]; pintaProg(0);
    S.desde = Date.now(); clearTimeout(S.tFila); var perto = vizinhos(i), v = doId(it.id);
    if (!v) { v = vaga(perto) || S.vs[0]; solta(v); v._id = it.id; v.preload = 'auto'; fonte(v, it.h, PC.matches && !it.p); }
    else if (v._quente) { v._quente = false; v.preload = 'auto'; }
    v._aq = 0; v._ct = 0;
    S.vs.forEach(function (x) { if (x !== v && x._id && perto.indexOf(x._id) < 0) solta(x); });
    S.barrado = false; pintaSom(S.som); S.video = v; poe(v, i); v.muted = !S.som; try { if (v.currentTime > 0.5) v.currentTime = 0; } catch (e) {}
    if (S.legenda) legendaEm(v, it, false);
    if (v.readyState < 3) { S.inicio = Date.now(); setTimeout(function () { if (S.video === v && S.atual === c && v.readyState < 3 && !c.classList.contains('falhou')) c.classList.add('carregando'); }, 350); } else S.inicio = 0;
    evento('ver_video', it); vigia(); tocar(); S.tFila = setTimeout(fila, 250);
  }
  /* FILA: com o atual tocando e com folga, os próximos ficam prontos, um de cada vez, para não disputar a internet com ele.
     Internet lenta: menos vídeos. Economia de dados ou 2g: nenhum. */
  function quantos() { var c = rede(), t = c.effectiveType || ''; if (c.saveData || /2g$/.test(t)) return 0; return Math.min(S.vs.length - 2, t === '3g' || (c.downlink > 0 && c.downlink < 1.5) ? 2 : 3); }
  function ate(v) { var b = v.buffered, t = v.currentTime; for (var i = 0; i < b.length; i++) if (b.start(i) <= t + 0.3 && b.end(i) > t) return b.end(i); return t; }
  function folga(v) { return v.readyState >= 3 && (ate(v) - v.currentTime >= 6 || ate(v) >= v.duration - 0.5); }
  function fila() {
    clearTimeout(S.tFila); var a = S.video; if (!S.feedAberto || !a) return;
    var n = quantos(), alvo = -1, espera = false;
    for (var k = 1; k <= n && alvo < 0 && !espera; k++) {
      var it = S.lista[S.ativo + k]; if (!it) break; if (it.p || S.ruins[it.id]) continue;
      var x = doId(it.id);
      if (!x) alvo = S.ativo + k; else if (x._aq) espera = true;
      else if (k === 1 && !a.paused && Date.now() - x._t > VALE && ate(x) < x.duration - 0.5) { solta(x); alvo = S.ativo + k; }
    }
    if (alvo >= 0 && (folga(a) || (a.readyState >= 3 && Date.now() - S.desde > 5000))) aquece(alvo);
    S.tFila = setTimeout(fila, alvo >= 0 || espera ? 250 : 15000);
  }
  /* aquece: toca mudo por um instante e pausa; assim a troca fica imediata também no iPhone */
  function aquece(i) {
    var it = S.lista[i], perto = vizinhos(S.ativo), v = vaga(perto); if (!v || v === S.video) return;
    solta(v); var eu = v._aq = ++S.nAq; v._id = it.id; v.muted = true; v.preload = 'auto'; fonte(v, it.h, PC.matches); preenche(i); poe(v, i);
    function para() { v.removeEventListener('playing', para); if (v._aq !== eu) return; v._aq = 0; if (v !== S.video) { try { v.pause(); } catch (e) {} } fila(); }
    v.addEventListener('playing', para); setTimeout(para, 12000);
    try { var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') para(); }); } catch (e) {}
  }
  function vizinhos(i) { var r = []; for (var k = i - 1; k <= i + S.vs.length - 2; k++) if (S.lista[k]) r.push(S.lista[k].id); return r; }
  function vai(d) { var c = S.cards[S.ativo + d]; if (c) c.scrollIntoView({ behavior: rolagem(), block: 'start' }); }
  function alternar() { var v = S.video; if (v && S.detAberto) { if (v.paused) tocar(); else v.pause(); return; } if (!v || !S.atual) return; if (S.barrado) { setSom(true); return; } if (v.paused) { S.atual.classList.remove('pausado'); tocar(); } else { v.pause(); S.atual.classList.add('pausado'); } }
  var olhoF = null;
  function abrirFeed(it, lista) {
    /* os poucos arquivos gigantes (100 MB ou mais) vão para o fim da fila, para não travar quem está deslizando */
    S.lista = lista.length ? lista.filter(function (x) { return !x.p || x === it; }).concat(lista.filter(function (x) { return x.p && x !== it; })) : [it]; S.ruins = {}; S.nAq = S.nAq || 0; S.feedAberto = true; document.body.style.overflow = 'hidden'; S.ativo = -1; S.atual = null; feed.textContent = '';
    /* criados dentro do toque: assim o celular libera todos para tocar */
    var pronto = pegaMorno(it); S.vs = [1, 2, 3, 4, 5].map(function (n) { if (n === 1 && pronto) return pronto; var v = criaVideo(); try { v.load(); } catch (e) {} return v; });
    abreCamada(tela, function () { pausaTudo(); if (emCheia()) saiCheia(); if (olhoF) olhoF.disconnect(); S.feedAberto = false; S.ativo = -1; S.atual = null; feed.textContent = ''; S.cards = []; $('dica').hidden = true; aoFecharVideo(); });
    var fr = document.createDocumentFragment(); S.cards = S.lista.map(function (x, k) { var c = el('article', 'card'); c.setAttribute('aria-label', x.t + T(', vídeo ') + (k + 1) + ' de ' + S.lista.length); fr.appendChild(c); return c; }); feed.appendChild(fr);
    var idx = Math.max(0, S.lista.indexOf(it)); feed.scrollTop = S.cards[idx].offsetTop; ativar(idx);
    olhoF = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= 0.6) ativar(S.cards.indexOf(e.target)); }); }, { root: feed, threshold: [0.6] }); S.cards.forEach(function (c) { olhoF.observe(c); });
    foco(PC.matches ? feed : $('t-voltar'));
    var kd = PC.matches ? 'acervo.dica.pc' : 'acervo.dica';
    if (!ler(kd, false) && S.lista.length > 1) { gravar(kd, true); $('dica').textContent = PC.matches ? T('Espaço pausa, F abre a tela cheia, setas ↑ ↓ trocam de vídeo') : T('Deslize para cima para ver o próximo'); $('dica').hidden = false; setTimeout(function () { $('dica').hidden = true; }, PC.matches ? 7000 : 4500); feed.addEventListener('scroll', function () { $('dica').hidden = true; }, { once: true }); }
  }
  $('t-voltar').addEventListener('click', fechaCamada);
  /* roda do mouse: um giro, um vídeo (o embalo do touchpad não pula vários) */
  var roda = { ult: 0, troca: 0 };
  feed.addEventListener('wheel', function (e) {
    if (!PC.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; e.preventDefault();
    var agora = Date.now(), embalo = agora - roda.ult < 90 && agora - roda.troca < 1500; roda.ult = agora;
    if (embalo || agora - roda.troca < 600 || Math.abs(e.deltaY) < 4) return; roda.troca = agora; vai(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  /* ---------- barra para adiantar e voltar ---------- */
  function pintaProg(r) {
    var c = S.atual, p = c && c.querySelector('.prog'); if (!p) return; r = Math.max(0, Math.min(1, r || 0));
    p.querySelector('i').style.width = (r * 100) + '%'; p.querySelector('.bola').style.left = (r * 100) + '%';
    var s = Math.round(r * S.item.s); if (p._s !== s) { p._s = s; p.setAttribute('aria-valuenow', String(s)); p.setAttribute('aria-valuetext', fmt(s) + ' de ' + fmt(S.item.s)); }
  }
  function mostraTempo() { var v = S.video, t = S.atual && S.atual.querySelector('.tempo'); if (!t || !v || !v.duration) return; t.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration); t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { if (!S.arrastando) t.classList.remove('on'); }, 1600); }
  function pular(seg) { var v = S.video; if (!v || !v.duration) return; v.currentTime = Math.max(0, Math.min(v.duration - 0.1, v.currentTime + seg)); pintaProg(v.currentTime / v.duration); mostraTempo(); }
  function ligaProg(c, pg) {
    function ir(ev) { var v = S.video; if (!v || S.atual !== c || !v.duration) return; var r = pg.querySelector('.trilho').getBoundingClientRect(), x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); try { v.currentTime = x * v.duration; } catch (e) {} pintaProg(x); mostraTempo(); }
    pg.addEventListener('pointerdown', function (ev) { if (S.atual !== c) return; S.arrastando = true; pg.classList.add('arrasta'); try { pg.setPointerCapture(ev.pointerId); } catch (e) {} ir(ev); ev.preventDefault(); });
    pg.addEventListener('pointermove', function (ev) { if (S.arrastando && S.atual === c) ir(ev); });
    function solto() { if (!S.arrastando) return; S.arrastando = false; pg.classList.remove('arrasta'); mostraTempo(); if (S.video && S.video.paused && !c.classList.contains('pausado')) tocar(); }
    pg.addEventListener('pointerup', solto); pg.addEventListener('pointercancel', solto);
  }

  /* ---------- modo televisão: tela cheia na horizontal ---------- */
  function destravaGiro() { try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {} }
  function aoSairTela() { acorda(); if (document.fullscreenElement || document.webkitFullscreenElement) return; destravaGiro(); if (S.video) S.video.controls = S.detAberto; }
  document.addEventListener('fullscreenchange', aoSairTela); document.addEventListener('webkitfullscreenchange', aoSairTela);
  /* computador: nos curtos a tela cheia leva os controles, a legenda e a troca de vídeo junto */
  function emCheia() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function saiCheia() { try { var p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function telaCheia() {
    if (emCheia()) { saiCheia(); return; }
    if (!S.feedAberto || !PC.matches) { modoTV(S.video); return; }
    var p = (tela.requestFullscreen || tela.webkitRequestFullscreen || function () {}).call(tela); if (p && p.catch) p.catch(function () {}); foco(feed); acorda();
  }
  var tOcio; function acorda() { tela.classList.remove('ocioso'); clearTimeout(tOcio); if (emCheia() === tela) tOcio = setTimeout(function () { if (S.video && !S.video.paused && !S.arrastando) tela.classList.add('ocioso'); }, 2800); }
  ['mousemove', 'mousedown', 'keydown'].forEach(function (n) { tela.addEventListener(n, acorda); });
  function modoTV(v) {
    if (!v) return; v.controls = true;
    if (v.requestFullscreen || v.webkitRequestFullscreen) {
      var p = (v.requestFullscreen || v.webkitRequestFullscreen).call(v), gira = function () { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} };
      if (p && p.then) p.then(gira).catch(function () { if (v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); } catch (e) {} } }); else gira();
    } else if (v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); } catch (e) {} v.addEventListener('webkitendfullscreen', function () { v.controls = S.detAberto; }, { once: true }); }
    if (v.paused) tocar();
  }

  /* ---------- mais opções ---------- */
  function abrirMais(it) {
    $('m-t').textContent = it.t; $('m-of').hidden = S.area === 'primaria'; $('m-of').href = paginaOficial(it); S.itemMais = it;
    abreCamada($('mais')); foco($('m-tv').hidden ? $('m-prob') : $('m-tv'));
  }
  /* fecha a janela e só então faz a ação, para o "voltar" continuar certo */
  function depois(fn) { proxAcao = fn; fechaCamada(); }
  $('m-tv').addEventListener('click', function () { if (PC.matches) { depois(telaCheia); return; } var v = S.video; modoTV(v); });
  if (PC.matches) { $('m-tv').hidden = true; $('d-tv').textContent = T('Tela cheia'); dPlayer.tabIndex = -1; setas($('d-mais')); }
  $('m-prob').addEventListener('click', function () { depois(function () { avisar(S.itemMais); }); });

  /* ---------- compartilhar ---------- */
  /* nome de quem compartilha: opcional, perguntado uma vez por aparelho. Nunca na Primária nem em Jovens, para não identificar menores */
  function pedeNome() { return AVISOS && (S.area === 'geral' || S.area === 'mormon' || S.area === 'conferencia'); }
  function conta(it) {
    if (!AVISOS || S.area === 'primaria') return;
    var c = { acao: 'compartilhou', v: it.id }, q = pedeNome() ? ler('comp-quem', null) : null;
    if (q && q.n && q.c) { c.nome = q.n; c.codigo = q.c; }
    envia(c).catch(function () {});
  }
  function compartilhar(it) {
    if (pedeNome() && !ler('comp-quem', null)) { S.itemQuem = it; $('q-nome').value = ''; abreCamada($('quem')); foco($('q-t')); return; }
    manda(it);
  }
  /* pronto: chamado quando a janela do nome já pode fechar */
  function manda(it, pronto) {
    evento('compartilhar_video', it); var url = linkCompartilhar(it);
    function folha() { if (pronto) depois(function () { abrirFolha(it); }); else abrirFolha(it); }
    if (navigator.share) navigator.share({ title: it.t, text: it.t, url: url }).then(function () { conta(it); if (pronto) pronto(); }).catch(function (e) { if (e && e.name !== 'AbortError') folha(); else if (pronto) pronto(); });
    else folha();
  }
  function codigo() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  /* o compartilhamento é aberto no próprio toque: o iPhone recusa se houver espera antes */
  function respondeQuem(nome) {
    var it = S.itemQuem; if (!it) return; S.itemQuem = null;
    nome = String(nome || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    gravar('comp-quem', nome ? { n: nome, c: codigo() } : { n: '' });
    manda(it, function () { if (!$('quem').hidden) fechaCamada(); });
  }
  $('q-form').addEventListener('submit', function (e) { e.preventDefault(); respondeQuem($('q-nome').value); });
  $('q-pula').addEventListener('click', function () { respondeQuem(''); });
  function abrirFolha(it) { S.itemFolha = it; $('folha-v').textContent = it.t; $('f-wpp').href = 'https://wa.me/?text=' + encodeURIComponent(it.t + '\n' + linkCompartilhar(it)); $('f-copiar').textContent = T('Copiar o link'); $('f-oficial').href = paginaOficial(it); $('f-oficial').hidden = S.area === 'primaria'; abreCamada($('folha')); foco($('f-wpp')); }
  $('f-wpp').addEventListener('click', function () { conta(S.itemFolha); });
  $('f-copiar').addEventListener('click', function () {
    var btn = this, url = linkCompartilhar(S.itemFolha); function ok() { btn.textContent = T('Link copiado'); conta(S.itemFolha); }
    function falha() { var t = el('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = url; } t.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, falha); else falha();
  });

  /* ---------- avisar problema ---------- */
  function avisar(it) { S.itemProb = it; $('p-v').textContent = it.t; $('p-ops').hidden = false; $('p-ok').hidden = true; $('p-erro').textContent = ''; abreCamada($('problema')); foco($('p-ops').querySelector('button')); }
  $('p-ops').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; $('p-erro').textContent = 'Enviando…';
    envia({ acao: 'avisar', v: S.itemProb.id, motivo: b.value }).then(function (r) { if (!r.ok) throw 0; $('p-erro').textContent = ''; $('p-ops').hidden = true; $('p-ok').hidden = false; foco($('p-fecha')); }).catch(function () { $('p-erro').textContent = T('Não consegui enviar. Confira a internet e tente de novo.'); });
  });
  ['d-prob', 'd-prob2', 'm-prob'].forEach(function (id) { $(id).hidden = !AVISOS; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-fecha]'), function (b) { b.addEventListener('click', fechaCamada); });
  ['folha', 'quem', 'mais', 'problema', 'filtros', 'oradores'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === this) fechaCamada(); }); });

  /* =====================================================
     ÁREAS E ABAS
     ===================================================== */
  function setCat(c) { var cf = S.area === 'conferencia'; S.cat = c; $('m-cat').setAttribute('aria-pressed', !cf && c === T('curtos') ? 'true' : 'false'); $('m-des').setAttribute('aria-pressed', !cf && c === T('longos') ? 'true' : 'false'); if (S.dados[S.area]) { renderCatalogo(); espreita(); } }
  function carregaArea(a) {
    if (S.dados[a]) return Promise.resolve();
    var cedo = window.ACERVO_CEDO && window.ACERVO_CEDO.a === a ? window.ACERVO_CEDO.p : null; window.ACERVO_CEDO = null;
    return (cedo || fetch('/api/acervo?a=' + a + LG)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { S.dados[a] = d.itens; S.temas = d.temas; if (d.livros) S.livros = d.livros; });
  }
  /* a lista guardada no aparelho pode ser mais velha que o link recebido: antes de dizer que o vídeo não existe, confere na internet */
  function relista(a) { return fetch('/api/acervo?a=' + a + LG, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { S.dados[a] = d.itens; S.temas = d.temas; if (d.livros) S.livros = d.livros; if (S.area === a) setCat(S.cat); }).catch(function () {}); }
  function esqueleto() { catEl.textContent = ''; for (var i = 0; i < 3; i++) { var s = el('div', 'esq'); s.appendChild(el('i')); s.appendChild(el('span')); catEl.appendChild(s); } }
  /* gerais e Jovens saíram da tela; as listas continuam só para abrir os links que já foram compartilhados */
  function antiga(a) { return a === 'geral' || a === 'jovens'; }
  /* ---------- começo: três entradas ---------- */
  function entrada(cls, a, nome, frase, h) {
    var b = bot('porta ' + cls, null, function () { abreArea(a); }), t = el('span', 'porta-t'), im = img(h, [480, 640, 800], '(min-width: 1000px) 33vw, 50vw'); im.loading = 'eager';
    t.appendChild(el('span', 'porta-n', nome)); t.appendChild(el('span', 'porta-d', frase)); b.appendChild(t); b.appendChild(im); return b;
  }
  function renderInicio() {
    fixos = null; catEl.textContent = ''; catEl.scrollTop = 0; var d = el('div', 'portas');
    d.appendChild(entrada('porta-mor', 'mormon', T('O Livro de Mórmon').replace(/de (?=M)/, 'de\u00a0'), T('De 1 Néfi a Morôni'), CAPA_MOR));
    d.appendChild(entrada('porta-prim', 'primaria', T('Primária'), T('Vídeos para as crianças'), 'qth9zadf7kv85c3ocvuc3g8iz81r1lg80i7j2qey'));
    d.appendChild(entrada('porta-conf', 'conferencia', T('Conferência Geral'), T('Discursos por sessão e orador'), 'icggbybm8krp2swxwdkthfwzd607eldnu9txzb0d'));
    catEl.appendChild(d);
  }
  /* saindo do começo, o "voltar" do celular traz de volta para ele */
  function abreArea(a) {
    if (a === S.area) return; if (a !== 'mormon' && S.area === 'inicio') abreCamada($('area-camada'), function () { trocarArea('inicio'); });
    trocarArea(a);
  }
  function trocarArea(a) {
    if (a === 'mormon') entraMor(); S.area = a; document.body.classList.toggle('ini', a === 'inicio' || antiga(a)); document.body.classList.toggle('mor', a === 'mormon'); document.body.classList.toggle('conf', a === 'conferencia'); document.body.classList.toggle('prim', a === 'primaria'); document.body.classList.toggle('jov', a === 'jovens');
    [['a-mor', 'mormon'], ['a-prim', 'primaria'], ['a-conf', 'conferencia']].forEach(function (x) { $(x[0]).setAttribute('aria-pressed', a === x[1] ? 'true' : 'false'); });
    document.title = a === 'mormon' ? T('O Livro de Mórmon · Vídeos do Membro') : a === 'conferencia' ? T('Conferência Geral · Vídeos do Membro') : a === 'primaria' ? T('Primária · Vídeos do Membro') : a === 'jovens' ? T('Jovens · Vídeos do Membro') : T('Vídeos do Membro'); avisaCor();
    F = { q: '', dur: '', tema: '', novos: false, leg: false, ora: '' }; $('b-q').value = ''; $('b-q').placeholder = a === 'mormon' ? T('Néfi, Liahona, Alma 32…') : a === 'primaria' ? T('Buscar na Primária') : a === 'jovens' ? T('Buscar em Jovens') : a === 'conferencia' ? T('Título ou orador') : T('Buscar vídeos'); mostraBusca();
    if (a === 'inicio') { renderInicio(); return Promise.resolve(); }
    if (!S.dados[a] && !antiga(a)) esqueleto();
    return carregaArea(a).then(function () { if (S.area === a) setCat(S.cat); }).catch(function () {
      if (S.area !== a) return; catEl.textContent = ''; var p = el('div', 'vazio-cat'); p.appendChild(el('p', null, T('Não consegui carregar os vídeos. Confira a internet.'))); p.appendChild(bot('btn btn-claro', T('Tentar de novo'), function () { trocarArea(a); })); catEl.appendChild(p);
    });
  }
  /* o Guia pinta a faixa da barra de status com a cor do menu da área */
  function avisaCor() { if (!EMB) return; try { parent.postMessage({ acervoCor: S.area === 'mormon' ? '#1B2962' : S.area === 'primaria' ? '#FFD747' : S.area === 'jovens' ? '#0E4F73' : '#0C557B' }, location.origin); } catch (e) {} }
  $('a-mor').addEventListener('click', function () { abreArea('mormon'); }); $('a-prim').addEventListener('click', function () { abreArea('primaria'); }); $('a-conf').addEventListener('click', function () { abreArea('conferencia'); });
  function aba(c) { if (S.cat !== c) setCat(c); }
  $('m-cat').addEventListener('click', function () { aba(T('curtos')); }); $('m-des').addEventListener('click', function () { aba(T('longos')); });
  if (EMB) {
    /* o Guia mede as áreas seguras do aparelho e manda para cá (igual no Android e no iOS) */
    window.addEventListener('message', function (ev) { if (ev.source !== parent || ev.origin !== location.origin || !ev.data || ev.data.acervoSeguro !== true) return; var r = document.documentElement.style; if (typeof ev.data.st === 'number') r.setProperty('--st', ev.data.st + 'px'); if (typeof ev.data.sb === 'number') r.setProperty('--sb', ev.data.sb + 'px'); });
    try { parent.postMessage({ acervoPronto: true }, location.origin); } catch (e) {}
    $('sair').addEventListener('click', function () { pausaTudo(); try { parent.postMessage({ acervoSair: true }, location.origin); } catch (e) {} });
  }

  /* ---------- início: o link só abre vídeo que está cadastrado ---------- */
  destravaGiro();
  var q = new URLSearchParams(location.search), a0 = { p: 'primaria', j: 'jovens', c: 'conferencia', m: 'mormon' }[q.get('a')] || 'geral', vid = q.get('v') || '';
  if (!/^[A-Za-z0-9._-]{1,160}$/.test(vid)) vid = '';
  if (vid) S.semAbertura = true; else if (antiga(a0)) a0 = 'inicio';
  trocarArea(a0).then(function () {
    if (!vid) return;
    if (S.dados[a0] && !achar(vid)) return relista(a0).then(abreLink);
    abreLink();
  });
  function abreLink() {
    if (S.area !== a0 || S.feedAberto || S.detAberto) return;
    var it = achar(vid); if (it && S.area === 'mormon') verLivro(it.c);
    /* link de um vídeo que a Igreja só tem em português: abre em português mesmo */
    if (!it && ES && !/[?&]l=/.test(location.search)) { location.replace(location.pathname + location.search + '&l=pt'); return; }
    if (!it && antiga(a0)) trocarArea('inicio');
    if (!it) { $('b-conta').textContent = T('O vídeo deste link não está mais no acervo. Veja outros abaixo.'); return; }
    if (S.area === 'conferencia') { S.conf = it.c; renderConf(); } else if (!curto(it) && S.area !== 'mormon') setCat(T('longos'));
    if (antiga(S.area)) { abrirItem(it, [it]); return; }
    abrirItem(it, dadosArea().filter(function (x) { return S.area === 'mormon' ? x.g === it.g : x.c === it.c && x.e === it.e; }));
  }
})();
