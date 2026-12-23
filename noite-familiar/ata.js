// Ata da noite familiar: tudo por seleção. Nomes e atas ficam apenas no aparelho (localStorage).
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, H = window.HINOS, T = window.TEMAS, BR = window.BRINCADEIRAS;
  var FONTE = "https://binary-lookup.churchofjesuschrist.org/v1/assets/";
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var MAIS = { hino: "Hino", pens: "Pensamento", aula: "Aula", brinc: "Brincadeira" };
  /* partes: k tipo, t nome fixo, q quem, h hino, x brincadeira; sem t = parte acrescentada, que pode ser tirada */
  function base() { return [{ k: "hino", t: "Primeiro hino", h: 0 }, { k: "ora", t: "Primeira oração", q: "" }, { k: "pens", t: "Pensamento", q: "" }, { k: "brinc", t: "Brincadeira", q: "", x: "" }, { k: "hino", t: "Último hino", h: 0 }, { k: "ora", t: "Última oração", q: "" }]; }
  var partes = base(), concluida = false, aberta = "", tema = "", fam = [], livro = 0, alvo = null;
  function le(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function bt(c, x, fn) { var b = el("button", c, x); b.type = "button"; b.addEventListener("click", fn); return b; }
  function cada(s, fn) { [].forEach.call(document.querySelectorAll(s), fn); }
  function limpo(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function acha(n) { return n ? H[n > 1000 ? 1 : 0].filter(function (h) { return h[0] === n; })[0] : null; }
  function achaTema(n) { for (var i = 0; i < T.length; i++) for (var k = 0; k < T[i][1].length; k++) if (T[i][1][k][0] === n) return T[i][1][k]; return null; }
  function dois(n) { return ("0" + n).slice(-2); }
  function segunda() { var d = new Date(); d.setDate(d.getDate() + (8 - d.getDay()) % 7); return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function dataTxt(v) { var m = /^(\d+)-(\d+)-(\d+)$/.exec(v || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) : ""; }
  function nomeParte(p) { return p.t || MAIS[p.k]; }

  /* som: um hino por vez, direto do servidor da Igreja (cantado quando existe; senão, piano) */
  var som = new Audio(), tocando = 0; som.preload = "none";
  function icones() { cada(".tc", function (b) { var on = tocando && +b.dataset.n === tocando && !som.paused; b.innerHTML = on ? PAUSA : PLAY; b.setAttribute("aria-label", (on ? "Parar " : "Tocar ") + b.dataset.t); }); }
  ["play", "pause", "ended"].forEach(function (e) { som.addEventListener(e, icones); });
  function erro(t) { cada(".er", function (e) { e.textContent = t; }); }
  function falhou() { tocando = 0; icones(); erro(navigator.onLine === false ? "Sem internet para tocar o hino." : "Não consegui tocar agora. Tente de novo."); }
  som.addEventListener("error", function () { if (tocando) falhou(); });
  function cala() { som.pause(); tocando = 0; icones(); }
  function toca(n) {
    if (tocando === n && !som.paused) { som.pause(); return; }
    var h = acha(n); erro(""); if (tocando !== n) { tocando = n; som.src = FONTE + (h[3] || h[4] || h[5]); }
    var p = som.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError") falhou(); });
  }
  function tocador(h) { var b = bt("tc", "", function () { toca(h[0]); }); b.dataset.n = h[0]; b.dataset.t = h[1]; b.hidden = !(h[3] || h[4] || h[5]); return b; }

  /* a folha */
  function estado() { return { tema: tema, dia: $("dia").value, id: aberta, fam: fam, partes: partes, fim: concluida }; }
  function rascunho() { concluida = false; grava("nf4-rascunho", estado()); $("st").textContent = ""; }
  /* quem faz a primeira oração fica bloqueado na última */
  function parteT(t) { return partes.filter(function (p) { return p.t === t; })[0]; }
  function fezPrimeira() { var p = parteT("Primeira oração"); return p ? p.q : ""; }
  function refazUltima() { var u = parteT("Última oração"), s; if (!u) return; if (u.q && u.q === fezPrimeira()) u.q = ""; s = $("partes").children[partes.indexOf(u)].querySelector("select"); s.parentNode.replaceChild(quem(u), s); }
  function quem(p) {
    var s = el("select", "q" + (p.q ? " tem" : "")), l = fam.slice(); if (p.q && l.indexOf(p.q) < 0) l.push(p.q);
    s.setAttribute("aria-label", nomeParte(p) + ": quem?"); s.add(new Option("Quem?", "")); l.forEach(function (n) { var o = new Option(n, n); if (p.t === "Última oração" && n === fezPrimeira()) { o.disabled = true; o.text = n + " (já faz a primeira)"; } s.add(o); });
    if (!l.length) { var o = new Option("Adicione os nomes acima", ""); o.disabled = true; s.add(o); }
    s.value = p.q || ""; s.addEventListener("change", function () { p.q = s.value; s.classList.toggle("tem", !!p.q); if (p.t === "Primeira oração") refazUltima(); rascunho(); }); return s;
  }
  function pinta() {
    var c = $("partes"); c.textContent = "";
    partes.forEach(function (p) {
      var s = el("section", "l"), t = el("div", "t"), n = el("h2", "", nomeParte(p)); t.appendChild(n); s.appendChild(t);
      if (p.k === "hino") {
        var h = acha(p.h); t.appendChild(bt("lk", h ? "Trocar hino" : "Escolher hino", function () { abreHinos(p); }));
        if (h) { var d = el("div", "h"), b = tocador(h), x = el("div"); if (b.hidden) d.style.gridTemplateColumns = "1fr"; else d.appendChild(b); x.appendChild(el("b", "", h[1])); x.appendChild(el("span", "", "Hino " + h[0] + (b.hidden ? " (sem áudio)" : ""))); d.appendChild(x); s.appendChild(d); s.appendChild(el("p", "er")); }
      } else t.appendChild(quem(p));
      if (p.k === "brinc") {
        var bd = BR[p.x], g = el("div", "br"), d1 = el("div"); d1.appendChild(el("b", "", bd ? p.x : p.x ? "" : "Quem conduz escolhe")); d1.appendChild(el("p", "", bd ? bd[0] : p.x)); g.appendChild(d1); g.appendChild(bt("lk", "Trocar", function () { abreBrinc(p); })); s.appendChild(g);
        if (bd) { var dt = el("details", "como"); dt.appendChild(el("summary", "", "Como fazer")); dt.appendChild(comoFaz(bd)); s.appendChild(dt); }
      }
      if (p.k === "pens" || p.k === "aula") {
        (p.vs || []).forEach(function (v) {
          var li = el("div", "vl1"), x = bt("vx", "×", function () { p.vs.splice(p.vs.indexOf(v), 1); pinta(); rascunho(); }); x.setAttribute("aria-label", "Tirar o vídeo " + v[1]);
          li.appendChild(cartaoV(v, function () { abreVideo(v); })); li.appendChild(x); s.appendChild(li);
        });
        var qv = (p.vs || []).length; s.appendChild(bt("lk mv", !qv ? "Escolher vídeos (até " + MAXV + ")" : qv < MAXV ? "Escolher mais vídeos (" + qv + " de " + MAXV + ")" : "Trocar vídeos", function () { escolheV(p); }));
      }
      if (!p.t) s.appendChild(bt("lk tira", "Tirar da ata", function () { partes.splice(partes.indexOf(p), 1); pinta(); rascunho(); }));
      c.appendChild(s);
    });
    icones();
  }
  function ultimo(ks) { for (var i = partes.length - 1; i >= 0; i--) if (ks.indexOf(partes[i].k) >= 0 && partes[i].t !== "Último hino") return i; return 0; }
  cada("[data-mais]", function (b) {
    b.addEventListener("click", function () {
      var k = b.dataset.mais, p = k === "hino" ? { k: k, h: 0 } : k === "brinc" ? { k: k, q: "", x: "" } : { k: k, q: "" }, i = ultimo(k === "brinc" ? ["brinc"] : k === "pens" ? ["pens"] : ["pens", "aula"]) + 1;
      while (k === "hino" && partes[i] && partes[i].k === "hino" && !partes[i].t) i++;
      partes.splice(i, 0, p); pinta(); rascunho(); var s = $("partes").children[i]; s.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      if (k === "hino") abreHinos(p); else s.querySelector("select").focus({ preventScroll: true });
    });
  });

  /* vídeo do pensamento ou da aula: sugestões do tema e busca em todo o acervo do Guia */
  function tempo(s) { return Math.floor(s / 60) + ":" + dois(s % 60); }
  function cartaoV(v, fn) {
    var b = bt("vi", "", fn), c = el("span", "cp"), i = el("img"), x = el("span"); i.alt = ""; i.loading = "lazy"; i.src = "https://www.churchofjesuschrist.org/imgs/" + v[3] + "/full/!320,320/0/default"; i.addEventListener("error", function () { i.remove(); });
    c.innerHTML = PLAY; c.insertBefore(i, c.firstChild); x.appendChild(el("b", "", v[1])); x.appendChild(el("small", "", tempo(v[2]))); b.appendChild(c); b.appendChild(x); return b;
  }
  var alvoV = null, pedindo = null, MAXV = 4;
  function todosV() { if (window.VIDEOS) return Promise.resolve(); return pedindo || (pedindo = new Promise(function (ok, nao) { var s = el("script"); s.src = "videos-todos.js?v=12"; s.onload = ok; s.onerror = function () { pedindo = null; nao(); }; document.head.appendChild(s); })); }
  /* toca para marcar, toca de novo para tirar; a janela só fecha em "Pronto" */
  function posV(v) { var l = alvoV.vs || []; for (var i = 0; i < l.length; i++) if (l[i][3] === v[3]) return i; return -1; }
  function marcaV() { var n = (alvoV.vs || []).length; cada("#vl .vi", function (b) { var i = posV(b.v); b.setAttribute("aria-pressed", i >= 0); }); $("vok").textContent = n ? "Pronto: " + n + (n > 1 ? " vídeos" : " vídeo") : "Voltar sem vídeo"; $("vst").textContent = n + " de " + MAXV + " escolhidos"; }
  function opcaoV(v) {
    var b = cartaoV(v, function () { var i = posV(v); if (i >= 0) alvoV.vs.splice(i, 1); else if ((alvoV.vs || []).length >= MAXV) { $("vst").textContent = "Já são " + MAXV + ". Toque em um dos marcados para tirar."; return; } else (alvoV.vs = alvoV.vs || []).push(v.slice(0, 4)); marcaV(); }); b.v = v; return b;
  }
  /* busca que não exige o nome: olha título e descrição, aceita palavra parecida, erro de digitação e sinônimo */
  var VAZIAS = " esta estao ta ser foi era e eh meu minha meus minhas seu sua seus suas nosso nossa pessoa pessoas alguem outro outros outra outras muito mais como quando quem eu ele ela porque sem quer nao o a os as um uma de do da dos das e em no na nos nas para por com que se ao sobre video videos algum alguma quero queria falando fala tem mostrar mostra ".split(" ");
  var SIN = { dinheiro: "dizimo oferta", oferta: "dizimo", rezar: "orar oracao", reza: "oracao", oracao: "orar ora", orar: "oracao", ajudar: "servico servir", ajuda: "servico servir", servir: "servico", servico: "servir", morte: "ressurreicao luto", luto: "esperanca consolo", triste: "esperanca consolo paz conforto", tristeza: "esperanca consolo paz conforto", ansiedade: "paz emocional medo", depressao: "emocional esperanca", medo: "coragem fe", coragem: "medo davi", casamento: "familia casal marido", casal: "marido casamento", mae: "mulher filhos", pai: "filhos pais", filho: "filhos familia", crianca: "filhos primaria", criancas: "filhos primaria", biblia: "escrituras testamento", escritura: "escrituras", perdoar: "perdao", perdao: "perdoar", briga: "paz perdoar ofendido", raiva: "paz perdoar ofendido", missao: "missionario missionarios", amor: "amar caridade", caridade: "amor", bondade: "amor servico samaritano", mentira: "honestidade verdade honesto", mentir: "honestidade verdade honesto", agradecer: "grato gratidao gracas", gratidao: "grato gracas", vicio: "sabedoria tentacao", drogas: "sabedoria", bebida: "sabedoria", saude: "sabedoria corpo", templo: "ordenancas antepassados", antepassados: "historia familia", pascoa: "ressurreicao aleluia", nascimento: "natal nasceu", natal: "nasceu salvador", jovem: "jovens", igreja: "convidar", amigo: "amigos convide", jesus: "cristo salvador", cristo: "jesus salvador", deus: "pai celestial", espirito: "santo revelacao", batismo: "batizado batizar", sacramento: "ceia" };
  var ASSUNTOS = [["Jesus Cristo", "jesus"], ["Família", "familia lar eternas"], ["Fé", "fe"], ["Oração", "oracao"], ["Perdão", "perdao arrependimento"], ["Amor e serviço", "servico amor"], ["Paz e consolo", "paz esperanca"], ["Coragem", "coragem"], ["Gratidão", "gratidao"], ["Escrituras", "escrituras"], ["Profetas", "profeta"], ["Missionários", "missionario"], ["Templo e antepassados", "templo"], ["Natal", "natal"], ["Para crianças", "", "prim"], ["Para jovens", "", "jov"], ["Histórias e filmes", "", "filmes"], ["Conferência Geral", "", "conf"]];
  function raiz(w) { return w.length > 7 ? w.slice(0, -3) : w.length > 5 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w; }
  var SR = {}; Object.keys(SIN).forEach(function (k) { SR[raiz(k)] = SR[raiz(k)] || SIN[k]; });
  function perto(a, b) { /* distância de edição pequena */
    var m = a.length > 7 ? 2 : 1; if (Math.abs(a.length - b.length) > m) return false; var ant = [], i, j; for (j = 0; j <= b.length; j++) ant[j] = j;
    for (i = 1; i <= a.length; i++) { var at = [i], mi = i; for (j = 1; j <= b.length; j++) { at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); mi = Math.min(mi, at[j]); } if (mi > m) return false; ant = at; } return ant[b.length] <= m;
  }
  function bate(ws, r, w) { for (var i = 0; i < ws.length; i++) if (w.length < 4 ? ws[i] === w : ws[i].indexOf(r) === 0) return true; return false; }
  function achaV(q) {
    var ps = limpo(q).split(" ").filter(function (w) { return w && VAZIAS.indexOf(w) < 0; }); if (!ps.length) return [];
    var L = window.VIDEOS, parecida = {}; L.forEach(function (v) { if (!v.z) { v.z = limpo(v[1]).replace(/familysearch/g, "pesquisa").split(" "); v.y = (v[5] || "").replace(/familysearch/g, "pesquisa").split(" "); } });
    ps.forEach(function (w) { var r = raiz(w); parecida[w] = w.length > 4 && !L.some(function (v) { return bate(v.z, r, w) || bate(v.y, r, w); }); });
    return L.map(function (v) {
      var n = 0, tot = 0; ps.forEach(function (w) {
        var r = raiz(w), p = bate(v.z, r, w) ? 8 : bate(v.y, r, w) ? 4 : 0;
        if (!p && parecida[w]) p = v.z.some(function (x) { return x.length > 3 && perto(w, x); }) ? 6 : v.y.some(function (x) { return x.length > 3 && perto(w, x); }) ? 3 : 0;
        if (!p) (SIN[w] || SR[raiz(w)] || "").split(" ").forEach(function (s) { if (s && !p) p = bate(v.z, raiz(s), s) ? 3 : bate(v.y, raiz(s), s) ? 1 : 0; });
        if (p) { n++; tot += p; }
      }); return { v: v, p: n ? n * 20 + tot - (v[2] > 480 ? 3 : 0) : 0 };
    }).filter(function (x) { return x.p; }).sort(function (a, b) { return b.p - a.p; }).map(function (x) { return x.v; });
  }
  function assuntos(c, tit) {
    c.appendChild(el("h3", "", tit)); var g = el("div", "as"); ASSUNTOS.forEach(function (a) { g.appendChild(bt("", a[0], function () { todosV().then(function () { mostraV(a[0], a[2] ? window.VIDEOS.filter(function (v) { return v[4] === a[2]; }) : achaV(a[1]), true); }, semRede); })); }); c.appendChild(g);
  }
  function semRede() { var c = $("vl"); c.textContent = ""; c.appendChild(el("p", "", "Não consegui buscar agora. Confira a internet.")); }
  function mostraV(tit, l, volta) {
    var c = $("vl"), n = 20; c.textContent = ""; c.scrollTop = 0; if (volta) c.appendChild(bt("lk mv", "‹ Voltar", function () { $("vb").value = ""; listaV(); }));
    if (!l.length) { c.appendChild(el("p", "", "Não achei com essas palavras. Tente uma palavra só, como “fé” ou “família”, ou escolha um assunto.")); assuntos(c, "Procurar por assunto"); return; }
    c.appendChild(el("h3", "", tit)); var cx = el("div"), m = bt("bt b2", "Mostrar mais vídeos", function () { n += 20; mais(); }); c.appendChild(cx); c.appendChild(m);
    function mais() { l.slice(cx.childNodes.length, n).forEach(function (v) { cx.appendChild(opcaoV(v)); }); m.hidden = n >= l.length; marcaV(); } mais();
  }
  var esperaV;
  function listaV() {
    var c = $("vl"), q = $("vb").value, sug = window.VIDEOS_TEMA[tema] || [];
    if (limpo(q).length < 2) { c.textContent = ""; c.scrollTop = 0; if (sug.length) { c.appendChild(el("h3", "", "Sobre " + tema)); sug.forEach(function (v) { c.appendChild(opcaoV(v)); }); } assuntos(c, sug.length ? "Não achou? Procure por assunto" : "Procurar por assunto"); marcaV(); return; }
    todosV().then(function () { if ($("vb").value === q) mostraV("Vídeos encontrados", achaV(q)); }, semRede);
  }
  function escolheV(p) { alvoV = p; $("vb").value = ""; janela("dv"); listaV(); marcaV(); }
  $("vok").addEventListener("click", function () { $("dv").close(); });
  $("dv").addEventListener("close", function () { pinta(); rascunho(); });
  $("vb").addEventListener("input", function () { clearTimeout(esperaV); esperaV = setTimeout(listaV, 180); });
  $("vb").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); this.blur(); } });

  /* assistir na hora de ensinar: tela cheia ou TV (AirPlay no iPhone, Chromecast no Android) */
  var vd = $("vd"), vAtual = null, tentou = false;
  function fonteV(h) { return FONTE + h + "/360/default.mp4"; }
  function abreVideo(v) {
    cala(); vAtual = v; tentou = false; $("dpt").textContent = v[1]; $("dps").textContent = ""; vd.poster = "https://www.churchofjesuschrist.org/imgs/" + v[3] + "/full/!640,640/0/default"; vd.src = fonteV(v[3]); janela("dp");
    var p = vd.play(); if (p) p.catch(function () {});
  }
  $("dp").addEventListener("close", function () { vAtual = null; vd.pause(); vd.removeAttribute("src"); vd.load(); });
  /* o endereço que a Igreja devolve vence em minutos: pede outro uma vez e continua do mesmo ponto */
  vd.addEventListener("error", function () {
    if (!vAtual) return; if (tentou) { $("dps").textContent = navigator.onLine === false ? "Sem internet para abrir o vídeo." : "Este vídeo não abriu agora. Tente de novo ou escolha outro."; return; }
    tentou = true; var t = vd.currentTime; vd.src = fonteV(vAtual[3]); if (t > 1) vd.addEventListener("loadedmetadata", function () { vd.currentTime = t; }, { once: true }); var p = vd.play(); if (p) p.catch(function () {});
  });
  vd.addEventListener("timeupdate", function () { if (vd.currentTime > 1) tentou = false; });
  $("tc").addEventListener("click", function () { var f = vd.requestFullscreen || vd.webkitRequestFullscreen; try { if (f) { var p = f.call(vd); if (p && p.catch) p.catch(function () {}); } else if (vd.webkitEnterFullscreen) vd.webkitEnterFullscreen(); } catch (e) {} });
  var AIR = typeof vd.webkitShowPlaybackTargetPicker === "function", REM = vd.remote && vd.remote.prompt;
  $("tv").hidden = !AIR && !REM;
  $("tv").addEventListener("click", function () {
    if (AIR) { vd.webkitShowPlaybackTargetPicker(); return; }
    vd.remote.prompt().catch(function (e) { if (e.name !== "NotAllowedError" && e.name !== "AbortError") $("dps").textContent = "Não achei uma TV nesta rede. Ligue a TV no mesmo Wi-Fi ou espelhe a tela do celular."; });
  });

  /* tema: sem ele, a ata fica fechada */
  function titulo() { $("mot").textContent = tema || "Tocar para escolher"; $("corpo").inert = !tema; $("corpo").classList.toggle("trava", !tema); $("aviso").hidden = !!tema; if (tema) $("cont").hidden = true; }
  function escolheTema(n) {
    var t = achaTema(n);
    if (!tema) { fam = []; partes = base(); familia(); } /* ata nova: sempre em branco, sem nomes da anterior */
    tema = n; aberta = ""; cala(); partes.forEach(function (p) { if (p.t === "Brincadeira") p.x = t ? t[4] : ""; delete p.vs; });
    titulo(); pinta(); rascunho(); $("dt").close();
  }
  /* escolher ou digitar o tema: filtra a lista; se não houver igual, vale o que a pessoa digitou */
  function listaT() {
    var c = $("tr"), v = $("tb").value.replace(/\s+/g, " ").trim(), q = limpo(v), igual = false, achou = 0; c.textContent = ""; c.scrollTop = 0;
    var topo = el("div"); c.appendChild(topo);
    T.forEach(function (g) {
      var l = g[1].filter(function (t) { if (limpo(t[0]) === q) igual = true; return !q || limpo(t[0]).indexOf(q) >= 0; }); if (!l.length) return; achou += l.length; c.appendChild(el("h3", "", g[0]));
      l.forEach(function (t) { var b = bt("", t[0], function () { escolheTema(t[0]); }); if (t[0] === tema) b.setAttribute("aria-current", "true"); c.appendChild(b); });
    });
    if (v && !igual) { topo.appendChild(bt("bt", "Usar o tema “" + v + "”", function () { escolheTema(v); })); if (!achou) topo.appendChild(el("p", "", "Este tema não está na lista, mas você pode usar assim mesmo.")); }
  }
  $("tb").addEventListener("input", listaT);
  $("tf").addEventListener("submit", function (e) { e.preventDefault(); var v = $("tb").value.replace(/\s+/g, " ").trim(), t = null; if (!v) return; T.forEach(function (g) { g[1].forEach(function (x) { if (limpo(x[0]) === limpo(v)) t = x[0]; }); }); escolheTema(t || v); });
  $("mot").addEventListener("click", function () { $("tb").value = ""; janela("dt"); listaT(); var at = $("tr").querySelector("[aria-current]"); if (at) at.scrollIntoView({ block: "center" }); });

  /* brincadeira: nome, resumo e o passo a passo em "Como fazer" */
  function comoFaz(b) { var d = el("div"), o = el("ol"); d.appendChild(el("p", "pre", "Precisa de: " + b[1].charAt(0).toLowerCase() + b[1].slice(1) + ".")); b[2].forEach(function (x) { o.appendChild(el("li", "", x)); }); d.appendChild(o); return d; }
  function abreBrinc(p) {
    var c = $("br"); c.textContent = ""; function usa(x) { return function () { p.x = x; $("db").close(); pinta(); rascunho(); }; }
    var tt = achaTema(tema), sug = tt && tt[4]; c.appendChild(bt("bt b2", "Quem conduz escolhe na hora", usa("")));
    function item(n) {
      var d = el("details", "jogo" + (n === p.x ? " at" : "")), h = el("summary"); h.appendChild(el("b", "", n)); h.appendChild(el("span", "", BR[n][0])); d.appendChild(h); d.appendChild(comoFaz(BR[n])); d.appendChild(bt("bt", "Escolher esta", usa(n)));
      d.addEventListener("toggle", function () { if (d.open) [].forEach.call(c.querySelectorAll("details[open]"), function (o) { if (o !== d) o.open = false; }); }); c.appendChild(d);
    }
    if (sug) { c.appendChild(el("h3", "", "Combina com o tema")); item(sug); }
    c.appendChild(el("h3", "", "Todas as brincadeiras")); Object.keys(BR).filter(function (n) { return n !== sug; }).sort(function (a, b) { return a.localeCompare(b, "pt"); }).forEach(item);
    janela("db"); c.scrollTop = 0;
  }
  /* o foco vai para o título da janela, não para o "Fechar" */
  function janela(id) { $(id).showModal(); var h = $(id).querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); }

  /* integrantes; embaralhar divide as partes por igual, sem repetir em seguida quando dá */
  function familia() {
    $("fl").textContent = ""; $("emb").hidden = !fam.length; var ult = le("nf3-familia", []); $("ult").hidden = !!fam.length || !Array.isArray(ult) || !ult.length;
    fam.forEach(function (n) { var li = el("li", "", n), x = bt("", "×", function () { fam = fam.filter(function (z) { return z !== n; }); partes.forEach(function (p) { if (p.q === n) p.q = ""; }); if (fam.length) grava("nf3-familia", fam); familia(); pinta(); rascunho(); }); x.setAttribute("aria-label", "Tirar " + n); li.appendChild(x); $("fl").appendChild(li); });
  }
  $("ff").addEventListener("submit", function (e) {
    e.preventDefault(); $("novo").value.split(",").forEach(function (n) { n = n.replace(/\s+/g, " ").trim().slice(0, 30).trim(); if (n && fam.indexOf(n) < 0 && fam.length < 20) fam.push(n); });
    $("novo").value = ""; $("novo").focus(); if (fam.length) grava("nf3-familia", fam); familia(); pinta(); rascunho();
  });
  $("ult").addEventListener("click", function () { fam = le("nf3-familia", []).slice(0, 20); familia(); pinta(); rascunho(); });
  function mistura(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[k]; l[k] = t; } return l; }
  $("emb").addEventListener("click", function () {
    var ps = partes.filter(function (p) { return p.k !== "hino"; }), antes = ps.map(function (p) { return p.q; }).join("|"), v = 0, r, pri = ps.indexOf(parteT("Primeira oração")), ult = ps.indexOf(parteT("Última oração"));
    do { r = []; while (r.length < ps.length) { var m = mistura(fam); if (r.length && m.length > 1 && m[0] === r[r.length - 1]) m.push(m.shift()); r = r.concat(m); } r = r.slice(0, ps.length); } while (fam.length > 1 && (r.join("|") === antes || r[pri] === r[ult]) && ++v < 40);
    if (r[pri] === r[ult]) r[ult] = mistura(fam).filter(function (n) { return n !== r[pri]; })[0] || "";
    ps.forEach(function (p, i) { p.q = r[i]; }); pinta(); rascunho();
  });

  /* escolher hino */
  function lista() {
    var q = limpo($("bu").value), f = document.createDocumentFragment(), l = q ? H[0].concat(H[1]) : H[livro];
    l.filter(function (h) { return !q || (/^\d+$/.test(q) ? String(h[0]).indexOf(q) === 0 : limpo(h[1]).indexOf(q) >= 0); }).forEach(function (h) {
      var li = el("li", h[0] === alvo.h ? "at" : ""), b = bt("es", "", function () { alvo.h = h[0]; if (tocando !== h[0]) cala(); $("dl").close(); pinta(); rascunho(); });
      b.appendChild(el("span", "", h[0])); b.appendChild(el("b", "", h[1])); li.appendChild(b); li.appendChild(tocador(h)); f.appendChild(li);
    });
    $("lista").textContent = ""; if (!f.childNodes.length) f.appendChild(el("li", "", "Nenhum hino com esse nome.")); $("lista").appendChild(f); icones(); $("rol").scrollTop = 0;
    cada(".ab button", function (b) { b.setAttribute("aria-pressed", !q && +b.dataset.l === livro); });
  }
  function abreHinos(p) { alvo = p; $("bu").value = ""; livro = p.h > 1000 ? 1 : 0; janela("dl"); lista(); var a = document.querySelector("#lista .at"); if (a) a.scrollIntoView({ block: "center" }); }
  $("dl").addEventListener("close", function () { if (tocando && !partes.some(function (p) { return p.h === tocando; })) cala(); });
  $("bu").addEventListener("input", lista);
  cada(".ab button", function (b) { b.addEventListener("click", function () { livro = +b.dataset.l; $("bu").value = ""; lista(); }); });
  cada("[data-f]", function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });

  /* a ata em imagem */
  var arq = null, NOME = "Ata_noite_familiar.png";
  function mostra() {
    var u = window.desenhaAta({ tema: tema || "Nossa família", data: dataTxt($("dia").value), logo: $("logo"), partes: partes.map(function (p) { var h = acha(p.h); return { t: nomeParte(p), v: p.k === "hino" ? (h ? h[1] : "") : p.q, s: h ? "Hino " + h[0] : "", x: p.k === "brinc" ? (BR[p.x] ? p.x + (/[?!.]$/.test(p.x) ? " " : ". ") + BR[p.x][0] : p.x) : (p.vs || []).map(function (v, i, l) { return "Vídeo" + (l.length > 1 ? " " + (i + 1) : "") + ": " + v[1]; }) }; }), link: temV() ? linkAta().replace(/^https?:\/\//, "") : "", familia: fam }).toDataURL("image/png");
    var t = atob(u.slice(u.indexOf(",") + 1)), n = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
    arq = new File([n], NOME, { type: "image/png" }); $("img").src = u; $("si").textContent = "";
    $("iv").textContent = ""; partes.forEach(function (p) { (p.vs || []).forEach(function (v) { $("iv").appendChild(cartaoV(v, function () { abreVideo(v); })); }); });
    janela("di"); $("di").querySelector(".rol").scrollTop = 0;
  }
  function baixa() { var l = el("a"); l.href = URL.createObjectURL(arq); l.download = NOME; document.body.appendChild(l); l.click(); l.remove(); $("si").textContent = "Imagem baixada. Agora é só anexar no WhatsApp."; }
  function temV() { return partes.some(function (p) { return p.vs && p.vs.length; }); }
  function convite() {
    var v = partes.reduce(function (n, p) { return n + (p.vs || []).length; }, 0), h = partes.some(function (p) { return p.h; });
    return "*Venha participar da nossa noite familiar!*\n\nTema: *" + tema + "*\n" + dataTxt($("dia").value) + "\n\n" + (v ? (v > 1 ? "Assista aos vídeos" : "Assista ao vídeo") + (h ? ", ouça os hinos" : "") + " e confira mais informações aqui:" : h ? "Ouça os hinos e confira mais informações aqui:" : "Confira mais informações aqui:") + "\n" + linkAta();
  }
  /* alguns celulares mandam só a imagem: o convite fica copiado, pronto para colar */
  function copiaT(t) { try { return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); } }
  $("env").addEventListener("click", function () {
    var t = convite(), d = { files: [arq], text: t }, c = copiaT(t);
    function aviso(x) { c.then(function (ok) { $("si").textContent = x + (ok ? "O convite foi copiado: se ele não foi junto, é só colar na conversa." : ""); }); }
    function sem() { baixa(); aviso("Imagem baixada. Anexe no WhatsApp. "); }
    if (navigator.canShare && navigator.canShare(d)) navigator.share(d).then(function () { aviso(""); }, function (e) { if (e.name !== "AbortError") sem(); }); else sem();
  });

  /* link curto (/n/código): tema, dia, hinos, brincadeira e vídeos. Sem nomes: quem faz cada parte vai só na imagem.
     Tema e brincadeira vão pela posição na lista: itens novos entram sempre no fim. */
  var TIPOS = ["hino", "ora", "pens", "brinc", "aula"], FIXOS = ["", "Primeiro hino", "Primeira oração", "Pensamento", "Brincadeira", "Último hino", "Última oração"];
  var B = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", SAL = 106, DIA0 = Date.UTC(2026, 0, 1), TEMAS1 = [].concat.apply([], T.map(function (g) { return g[1].map(function (t) { return t[0]; }); })), BR1 = Object.keys(BR);
  function b62(n, c) { var r = ""; while (c--) { r = B[n % 62] + r; n = Math.floor(n / 62); } return r; }
  function n62(t) { return t.split("").reduce(function (a, c) { return a * 62 + B.indexOf(c); }, 0); }
  function codV(h) { var x = (2166136261 ^ SAL) >>> 0; for (var i = 0; i < h.length; i++) x = Math.imul(x ^ h.charCodeAt(i), 16777619) >>> 0; x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0; x = (x ^ (x >>> 13)) >>> 0; return b62(x % 238328, 3); }
  function linkAta() {
    var m = /^(\d+)-(\d+)-(\d+)$/.exec($("dia").value), d = m ? (Date.UTC(+m[1], m[2] - 1, +m[3]) - DIA0) / 864e5 + 1 : 0, br = partes.filter(function (p) { return p.k === "brinc" && BR[p.x]; })[0];
    function vs(k) { return partes.filter(function (p) { return p.k === k; }).map(function (p) { return (p.vs || []).map(function (v) { return codV(v[3]); }).join(""); }).join(""); }
    var h1 = parteT("Primeiro hino"), h2 = parteT("Último hino"), au = vs("aula"), hs = partes.filter(function (p) { return p.k === "hino" && !p.t && p.h; }).map(function (p) { return b62(p.h, 2); }).join("");
    return location.origin + "/n/" + b62(TEMAS1.indexOf(tema) + 1, 1) + b62(d > 0 && d < 3844 ? d : 0, 2) + b62(br ? BR1.indexOf(br.x) + 1 : 0, 1) + b62(h1 ? h1.h || 0 : 0, 2) + b62(h2 ? h2.h || 0 : 0, 2) + vs("pens") + (au || hs ? "-" + au : "") + (hs ? "-" + hs : "");
  }
  function leCurto(t) {
    var m = /^(\w)(\w\w)(\w)(\w\w)(\w\w)((?:\w{3})*)(?:-((?:\w{3})*))?(?:-((?:\w\w)*))?$/.exec(t); if (!m || /_/.test(t)) throw 0;
    var d = n62(m[2]), l = [], pv = m[6].match(/.{3}/g), av = (m[7] || "").match(/.{3}/g), bx = BR1[n62(m[3]) - 1];
    if (n62(m[4])) l.push({ k: "hino", t: "Primeiro hino", h: n62(m[4]) });
    if (pv) l.push({ k: "pens", t: "Pensamento", c: pv }); if (av) l.push({ k: "aula", c: av });
    ((m[8] || "").match(/../g) || []).forEach(function (h) { l.push({ k: "hino", h: n62(h) }); });
    if (bx) l.push({ k: "brinc", t: "Brincadeira", x: bx }); if (n62(m[5])) l.push({ k: "hino", t: "Último hino", h: n62(m[5]) });
    return { tema: TEMAS1[n62(m[1]) - 1] || "Nossa noite familiar", dia: d ? new Date(DIA0 + (d - 1) * 864e5).toISOString().slice(0, 10) : "", fam: [], partes: l };
  }
  /* links do primeiro formato (#a=), já enviados, continuam abrindo */
  function leLink(t) {
    var d = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/"))))), f = d[3].map(String);
    return { tema: String(d[1]), dia: String(d[2]), fam: f, partes: d[4].map(function (p) { var k = TIPOS[p[0]], o = { k: k, t: FIXOS[p[1]] || "" }; if (!k) throw 0; if (k === "hino") o.h = +p[2] || 0; else o.q = typeof p[2] === "number" ? f[p[2]] || "" : p[2] ? String(p[2]) : ""; if (k === "brinc") o.x = p[3] ? String(p[3]) : ""; else if (p[3]) o.c = [String(p[3])]; return o; }) };
  }
  function mostraLink(a) {
    var c = $("ver"); c.textContent = ""; c.appendChild(el("h2", "vt", a.tema)); c.appendChild(el("p", "vdia", dataTxt(a.dia))); if (a.fam.length) c.appendChild(el("p", "vfam", a.fam.join(", ")));
    a.partes.forEach(function (p) {
      var s = el("section", "l"), t = el("div", "t"), h = acha(p.h), bd = BR[p.x]; t.appendChild(el("h2", "", nomeParte(p))); if (p.q) t.appendChild(el("b", "vq", p.q)); s.appendChild(t);
      if (h) { var d = el("div", "h"), b = tocador(h), x = el("div"); if (b.hidden) d.style.gridTemplateColumns = "1fr"; else d.appendChild(b); x.appendChild(el("b", "", h[1])); x.appendChild(el("span", "", "Hino " + h[0])); d.appendChild(x); s.appendChild(d); s.appendChild(el("p", "er")); }
      if (p.k === "brinc" && p.x) { s.appendChild(el("b", "", bd ? p.x : "")); s.appendChild(el("p", "vr", bd ? bd[0] : p.x)); if (bd) { var dt = el("details", "como"); dt.appendChild(el("summary", "", "Como fazer")); dt.appendChild(comoFaz(bd)); s.appendChild(dt); } }
      if (p.c) { var q = el("div", "vg"); s.appendChild(q); carregaV(q, p.c); }
      c.appendChild(s);
    });
    c.appendChild(bt("bt b2", "Fazer a minha ata", function () { location.href = "/noite-familiar/"; })); icones();
  }
  function carregaV(q, cods) {
    q.textContent = "Abrindo os vídeos…";
    todosV().then(function () {
      q.textContent = ""; cods.forEach(function (cod) {
        var v = window.VIDEOS.filter(function (z) { return cod.length > 3 ? z[3].indexOf(cod) === 0 : codV(z[3]) === cod; })[0];
        if (!v) { q.appendChild(el("p", "", "Este vídeo não está mais no acervo.")); return; }
        q.appendChild(cartaoV(v, function () { abreVideo(v); })); if (cods.length === 1) q.appendChild(bt("bt", "Assistir ao vídeo", function () { abreVideo(v); }));
      });
    }, function () { q.textContent = "Sem internet para abrir os vídeos. "; q.appendChild(bt("lk", "Tentar de novo", function () { carregaV(q, cods); })); });
  }
  $("lin").addEventListener("click", function () {
    var t = convite(); function zap() { location.href = "https://wa.me/?text=" + encodeURIComponent(t); }
    if (navigator.share) navigator.share({ text: t }).catch(function (e) { if (e.name !== "AbortError") zap(); }); else zap();
  });

  /* atas guardadas */
  function copia(a) { return JSON.parse(JSON.stringify(a)); }
  function guardadas() {
    var l = le("nf3-atas", []); $("gu").hidden = !l.length; $("gl").textContent = "";
    l.forEach(function (a) {
      var li = el("li"), b = bt("", a.tema || "Noite familiar", function () { poe(copia(a)); rascunho(); window.scrollTo(0, 0); }), x = bt("lk", "Apagar", function () { if (x.dataset.c) { grava("nf3-atas", le("nf3-atas", []).filter(function (z) { return z.id !== a.id; })); if (aberta === a.id) aberta = ""; guardadas(); } else { x.dataset.c = 1; x.textContent = "Apagar mesmo?"; } });
      b.appendChild(el("small", "", dataTxt(a.dia))); li.appendChild(b); li.appendChild(x); $("gl").appendChild(li);
    });
  }
  /* reiniciar: limpa nomes e escolhas e volta ao que o tema sugere */
  var rz; function voltaR() { clearTimeout(rz); delete $("rein").dataset.c; $("rein").textContent = "Reiniciar esta ata"; }
  $("rein").addEventListener("click", function () {
    if (!this.dataset.c) { this.dataset.c = 1; this.textContent = "Toque de novo para apagar tudo"; rz = setTimeout(voltaR, 5000); return; }
    voltaR(); var n = tema; tema = ""; $("dia").value = segunda(); escolheTema(n); window.scrollTo(0, 0);
  });
  $("outra").addEventListener("click", function () { cala(); poe({ dia: segunda() }); rascunho(); window.scrollTo(0, 0); $("mot").focus(); });
  $("fim").addEventListener("click", function () {
    if (!tema) { $("st").textContent = "Escolha primeiro o tema, no começo da página."; return; }
    if (!aberta) aberta = Date.now().toString(36); var a = copia(estado()), f = document.fonts;
    grava("nf3-atas", [a].concat(le("nf3-atas", []).filter(function (z) { return z.id !== a.id; }))); rascunho(); concluida = true; grava("nf4-rascunho", estado()); guardadas(); som.pause();
    var pr = f && f.load ? Promise.all([f.load('48px "Marcellus"'), f.load('400 40px "Alegreya Sans"'), f.load('700 40px "Alegreya Sans"')]) : Promise.resolve(); pr.then(mostra, mostra);
  });
  $("dia").addEventListener("input", rascunho);
  function poe(a) { (a.partes || []).forEach(function (p) { if (p.v) { p.vs = [p.v]; delete p.v; } }); tema = a.tema || ""; aberta = a.id || ""; partes = Array.isArray(a.partes) && a.partes.length ? a.partes : base(); $("dia").value = a.dia; fam = Array.isArray(a.fam) ? a.fam.slice() : a.partes ? a.partes.map(function (p) { return p.q; }).filter(function (n, i, l) { return n && l.indexOf(n) === i; }) : []; familia(); titulo(); pinta(); }

  /* veio pelo link de alguém: só mostra a ata recebida, sem mexer na que está neste aparelho */
  window.addEventListener("hashchange", function () { if (location.hash.indexOf("#a=") === 0) location.reload(); });
  var curto = /^\/n\/([^\/]+)\/?$/.exec(location.pathname);
  if (curto || location.hash.indexOf("#a=") === 0) {
    ["temaw", "aviso", "corpo", "cont", "guw"].forEach(function (i) { $(i).hidden = true; }); $("ver").hidden = false;
    try { mostraLink(curto ? leCurto(curto[1]) : leLink(location.hash.slice(3))); } catch (e) { $("ver").textContent = ""; $("ver").appendChild(el("p", "vfam", "Este link chegou incompleto. Peça para enviarem de novo.")); $("ver").appendChild(bt("bt b2", "Fazer a minha ata", function () { location.href = "/noite-familiar/"; })); }
    return;
  }

  /* abre sempre fechada, pedindo o tema; a ata que ficou pela metade só volta se a pessoa tocar em "Continuar" */
  try { localStorage.removeItem("nf3-rascunho"); } catch (e) {}
  var meio = le("nf4-rascunho", null);
  if (meio && meio.tema && !meio.fim) {
    if (!meio.dia || new Date(meio.dia + "T23:59") < new Date()) meio.dia = segunda();
    $("cont").textContent = "Continuar a ata: " + meio.tema; $("cont").hidden = false; $("cont").addEventListener("click", function () { poe(meio); });
  }
  poe({ dia: segunda() }); guardadas();
})();
