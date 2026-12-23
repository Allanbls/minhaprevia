// Ata da noite familiar em uma folha só. Nomes e atas ficam apenas no aparelho (localStorage).
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, H = window.HINOS, T = window.TEMAS, LIVRE = "Escrever o meu tema";
  var FONTE = "https://binary-lookup.churchofjesuschrist.org/v1/assets/", CAMPOS = ["dia", "ati"], QUEM = ["o1", "qp", "qa", "o2"];
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var hino = 0, livro = 0, aberta = "", tema = "", pen = null, fam = [], q = {};
  function le(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function grava(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function limpo(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function acha(n) { return H[n > 1000 ? 1 : 0].filter(function (h) { return h[0] === n; })[0]; }
  function dois(n) { return ("0" + n).slice(-2); }
  function segunda() { var d = new Date(); d.setDate(d.getDate() + (8 - d.getDay()) % 7); return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function dataTxt(v) { var m = /^(\d+)-(\d+)-(\d+)$/.exec(v || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) : ""; }

  /* som: um hino por vez, direto do servidor da Igreja (cantado quando existe; senão, piano) */
  var som = new Audio(), tocando = 0; som.preload = "none";
  function icones() {
    [].forEach.call(document.querySelectorAll(".tc"), function (b) { var on = tocando && +b.dataset.n === tocando && !som.paused; b.innerHTML = on ? PAUSA : PLAY; b.setAttribute("aria-label", (on ? "Parar " : "Tocar ") + b.dataset.t); });
  }
  ["play", "pause", "ended"].forEach(function (e) { som.addEventListener(e, icones); });
  function erro(t) { $("er").textContent = t; $("er").hidden = !t; }
  function falhou() { tocando = 0; icones(); erro(navigator.onLine === false ? "Sem internet para tocar o hino." : "Não consegui tocar agora. Tente de novo."); }
  som.addEventListener("error", function () { if (tocando) falhou(); });
  function toca(n) {
    if (tocando === n && !som.paused) { som.pause(); return; }
    var h = acha(n); erro("");
    if (tocando !== n) { tocando = n; som.src = FONTE + (h[3] || h[4] || h[5]); }
    var p = som.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError") falhou(); });
  }
  function botao(b, h) { b.dataset.n = h ? h[0] : 0; b.dataset.t = h ? h[1] : ""; b.hidden = !h || !(h[3] || h[4] || h[5]); return b; }

  function poeHino(n) {
    hino = n || 0; var h = hino && acha(hino); if (tocando && tocando !== hino) { som.pause(); tocando = 0; }
    $("ht").textContent = h ? h[1] : "Nenhum hino escolhido"; $("hn").textContent = h ? "Hino " + h[0] + (h[3] || h[4] || h[5] ? "" : " (sem áudio)") : "";
    botao($("toca"), h); $("toca").parentNode.style.gridTemplateColumns = $("toca").hidden ? "1fr" : ""; erro(""); icones();
  }
  function altura(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }
  function cresce() { [].forEach.call(document.querySelectorAll("main textarea"), altura); }
  function achaTema(n) { for (var i = 0; i < T.length; i++) for (var k = 0; k < T[i][1].length; k++) if (T[i][1][k][0] === n) return T[i][1][k]; return null; }
  function estado() { var a = { tema: tema, hino: hino, id: aberta, pen: pen, q: Object.assign({}, q) }; CAMPOS.forEach(function (c) { a[c] = $(c).value; }); return a; }
  function poe(a) { tema = a.tema || ""; pen = typeof a.pen === "string" ? a.pen : null; q = Object.assign({}, a.q); CAMPOS.forEach(function (c) { $(c).value = a[c] || ""; }); aberta = a.id || ""; poeHino(a.hino); titulo(); nomes(); }
  function rascunho() { grava("nf2-rascunho", estado()); $("st").textContent = ""; }
  function botaoT(c, x, fn) { var b = el("button", c, x); b.type = "button"; b.addEventListener("click", fn); return b; }

  /* tema */
  function titulo() { $("mot").textContent = tema || "Tocar para escolher"; }
  function escolheTema(n) { var t = achaTema(n); tema = n; pen = null; aberta = ""; $("ati").value = t ? t[4] : ""; poeHino(t ? t[1] : 0); titulo(); pensamento(); cresce(); rascunho(); $("dt").close(); }
  $("mot").addEventListener("click", function () {
    var c = $("tr"); c.textContent = "";
    T.forEach(function (g) { c.appendChild(el("h3", "", g[0])); g[1].forEach(function (t) { var b = botaoT("", t[0], function () { escolheTema(t[0]); }); if (t[0] === tema) b.setAttribute("aria-current", "true"); c.appendChild(b); }); });
    c.appendChild(botaoT("", LIVRE, function () {
      var f = el("form"), i = el("input"), s = el("button", "", "Usar este tema"); f.id = "ff"; f.style.margin = "12px 0"; i.placeholder = "Qual é o tema?"; i.maxLength = 60; i.setAttribute("aria-label", "Seu tema"); s.type = "submit";
      f.addEventListener("submit", function (e) { e.preventDefault(); var v = i.value.replace(/\s+/g, " ").trim(); if (v) escolheTema(v); }); f.appendChild(i); f.appendChild(s); this.replaceWith(f); i.focus();
    }));
    $("dt").showModal(); var at = c.querySelector("[aria-current]"); if (at) at.scrollIntoView({ block: "center" }); else c.scrollTop = 0;
  });

  /* integrantes: cada parte escolhe um nome da lista; embaralhar divide as partes */
  function nomes() {
    $("fl").textContent = ""; $("emb").hidden = !fam.length;
    fam.forEach(function (n) { var li = el("li", "", n), x = botaoT("", "×", function () { fam = fam.filter(function (z) { return z !== n; }); QUEM.forEach(function (k) { if (q[k] === n) q[k] = ""; }); grava("nf2-familia", fam); nomes(); rascunho(); }); x.setAttribute("aria-label", "Tirar " + n); li.appendChild(x); $("fl").appendChild(li); });
    QUEM.forEach(function (k) {
      var s = $(k), l = fam.slice(); if (q[k] && l.indexOf(q[k]) < 0) l.push(q[k]);
      s.textContent = ""; s.add(new Option("Quem?", "")); l.forEach(function (n) { s.add(new Option(n, n)); });
      if (!l.length) { var o = new Option("Adicione os nomes acima", ""); o.disabled = true; s.add(o); }
      s.value = q[k] || ""; s.classList.toggle("tem", !!q[k]);
    });
    pensamento(); cresce();
  }
  QUEM.forEach(function (k) { $(k).addEventListener("change", function () { q[k] = this.value; this.classList.toggle("tem", !!q[k]); if (k === "qp") { pensamento(); cresce(); } rascunho(); }); });
  $("ff").addEventListener("submit", function (e) {
    e.preventDefault(); $("novo").value.split(",").forEach(function (n) { n = n.replace(/\s+/g, " ").trim(); if (n && fam.indexOf(n) < 0 && fam.length < 20) fam.push(n); });
    $("novo").value = ""; $("novo").focus(); grava("nf2-familia", fam); nomes();
  });
  $("emb").addEventListener("click", function () {
    var l = fam.slice(), antes = JSON.stringify(q), v = 0;
    do { for (var i = l.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[k]; l[k] = t; } QUEM.forEach(function (c, i) { q[c] = l[i % l.length]; }); } while (l.length > 1 && JSON.stringify(q) === antes && ++v < 8);
    nomes(); rascunho();
  });

  /* pensamento: primeiro o nome; só depois aparecem as ideias para essa pessoa */
  function pensamento() {
    var c = $("pv"), t = achaTema(tema); c.textContent = ""; if (!q.qp) return;
    if (pen !== null) {
      var d = el("div", "ec"), a = el("textarea"); a.rows = 1; a.value = pen; a.placeholder = "Escreva o pensamento"; a.setAttribute("aria-label", "Pensamento de " + q.qp);
      a.addEventListener("input", function () { pen = a.value; altura(a); rascunho(); }); d.appendChild(a); d.appendChild(botaoT("lk", "Trocar", function () { pen = null; pensamento(); rascunho(); })); c.appendChild(d); return;
    }
    c.appendChild(el("p", "pp", "O que " + q.qp + " vai compartilhar?"));
    [t && ["Uma escritura", t[2], "Ler " + t[2] + " e contar o que aprendeu"], t && ["Uma pergunta para a família", t[3], t[3]], ["Uma experiência pessoal", "", "Contar uma experiência pessoal sobre o tema"], ["Um testemunho", "", "Prestar testemunho sobre o tema"], ["Escrever outra coisa", "", ""]].filter(Boolean).forEach(function (o) {
      var b = botaoT("op", "", function () { pen = o[2]; pensamento(); cresce(); rascunho(); var x = c.querySelector("textarea"); if (!pen) x.focus(); }); b.appendChild(el("b", "", o[0])); if (o[1]) b.appendChild(el("span", "", o[1])); c.appendChild(b);
    });
  }
  CAMPOS.forEach(function (c) { $(c).addEventListener("input", function () { cresce(); rascunho(); }); });
  $("toca").addEventListener("click", function () { toca(hino); });

  /* escolher hino */
  function lista() {
    var q = limpo($("bu").value), ul = $("lista"), f = document.createDocumentFragment(), l = q ? H[0].concat(H[1]) : H[livro];
    l.filter(function (h) { return !q || (/^\d+$/.test(q) ? String(h[0]).indexOf(q) === 0 : limpo(h[1]).indexOf(q) >= 0); }).forEach(function (h) {
      var li = el("li", h[0] === hino ? "at" : ""), b = el("button", "es"); b.type = "button"; b.appendChild(el("span", "", h[0])); b.appendChild(el("b", "", h[1]));
      b.addEventListener("click", function () { var segue = tocando === h[0]; poeHino(h[0]); if (!segue) som.pause(); rascunho(); $("dl").close(); });
      var t = botao(el("button", "tc"), h); t.type = "button"; t.addEventListener("click", function () { toca(h[0]); }); li.appendChild(b); li.appendChild(t); f.appendChild(li);
    });
    ul.textContent = ""; if (!f.childNodes.length) f.appendChild(el("li", "", "Nenhum hino com esse nome.")); ul.appendChild(f); icones(); $("rol").scrollTop = 0;
    [].forEach.call(document.querySelectorAll(".ab button"), function (b) { b.setAttribute("aria-pressed", !q && +b.dataset.l === livro); });
  }
  $("troca").addEventListener("click", function () { $("bu").value = ""; livro = hino > 1000 ? 1 : 0; $("dl").showModal(); lista(); var a = document.querySelector("#lista .at"); if (a) a.scrollIntoView({ block: "center" }); });
  [].forEach.call(document.querySelectorAll("[data-f]"), function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  $("dl").addEventListener("close", function () { if (tocando !== hino) { som.pause(); tocando = 0; icones(); } });
  $("bu").addEventListener("input", lista);
  [].forEach.call(document.querySelectorAll(".ab button"), function (b) { b.addEventListener("click", function () { livro = +b.dataset.l; $("bu").value = ""; lista(); }); });

  /* a ata em imagem, desenhada no próprio celular */
  function desenha() {
    var a = estado(), h = hino && acha(hino), W = 1080, X = 84, L = W - 2 * X, SE = 'Georgia, "Times New Roman", serif', SA = '-apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    var cv = document.createElement("canvas"), g = cv.getContext("2d");
    function quebra(t, f, w) { g.font = f; var r = []; String(t).split("\n").forEach(function (p) { var l = ""; p.split(/\s+/).forEach(function (z) { var n = l ? l + " " + z : z; if (g.measureText(n).width > w && l) { r.push(l); l = z; } else l = n; }); r.push(l); }); return r; }
    var P = [["Primeira oração", a.q.o1, ""], ["Hino", "", h ? h[1] + " (" + h[0] + ")" : ""], ["Pensamento", a.q.qp, a.q.qp ? a.pen : ""], ["Atividade", a.q.qa, a.ati], ["Última oração", a.q.o2, ""]].map(function (p) {
      var tw; g.font = "600 44px " + SE; tw = g.measureText(p[0]).width; return { t: p[0], q: p[1] ? quebra(p[1], "700 42px " + SA, L - tw - 40) : [], x: p[2] && p[2].trim() ? quebra(p[2].trim(), "40px " + SA, L) : [] };
    });
    var tit = quebra(tema || "Nossa noite familiar", "600 72px " + SE, L), topo = 300 + tit.length * 82 + 84, alt = topo + 34;
    P.forEach(function (p) { p.a = 40 + Math.max(1, p.q.length) * 54 + p.x.length * 54 + (p.x.length ? 8 : 0) + 34; alt += p.a; });
    cv.width = W; cv.height = Math.max(alt + 120, 1350); var sobra = Math.min(40, (cv.height - alt - 120) / P.length);
    g.fillStyle = "#FFFBF3"; g.fillRect(0, 0, W, cv.height); g.fillStyle = "#0C557B"; g.fillRect(0, 0, W, topo); g.fillStyle = "#FFD747"; g.fillRect(0, topo, W, 10);
    if ($("logo").naturalWidth) g.drawImage($("logo"), X, 60, 150, 150);
    g.textBaseline = "alphabetic"; g.fillStyle = "#FFFBF3"; g.font = "600 50px " + SE; g.fillText("Noite familiar", X + 180, 152);
    g.font = "600 72px " + SE; tit.forEach(function (l, i) { g.fillText(l, X, 310 + i * 82); }); g.font = "40px " + SA; g.fillText(dataTxt(a.dia), X, 310 + tit.length * 82 - 8);
    var y = topo + 34;
    P.forEach(function (p, i) {
      var b = y + sobra / 2 + 76; g.textAlign = "left"; g.fillStyle = "#0C557B"; g.font = "600 44px " + SE; g.fillText(p.t, X, b);
      g.fillStyle = "#2A3A41"; g.font = "700 42px " + SA; g.textAlign = "right"; p.q.forEach(function (l, k) { g.fillText(l, W - X, b + k * 54); }); g.textAlign = "left";
      g.font = "40px " + SA; p.x.forEach(function (l, k) { g.fillText(l, X, b + (Math.max(1, p.q.length) + k) * 54 + 8); });
      y += p.a + sobra; if (i < P.length - 1) { g.fillStyle = "#D9CDA0"; g.fillRect(X, y, L, 3); }
    });
    g.fillStyle = "#46606B"; g.font = "32px " + SA; g.textAlign = "center"; g.fillText("Guia do Membro · guia.amtecnologiabr.com.br", W / 2, cv.height - 48);
    return cv;
  }
  var arq = null, NOME = "Ata_noite_familiar.png";
  function mostra() {
    $("si").textContent = "";
    /* direto (sem toBlob, que alguns aparelhos deixam para depois): a imagem já aparece junto com a janela */
    var u = desenha().toDataURL("image/png"), t = atob(u.slice(u.indexOf(",") + 1)), n = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) n[i] = t.charCodeAt(i);
    arq = new File([n], NOME, { type: "image/png" }); $("img").src = u; $("di").showModal(); $("di").querySelector(".rol").scrollTop = 0;
  }
  function baixa() { var l = el("a"); l.href = URL.createObjectURL(arq); l.download = NOME; document.body.appendChild(l); l.click(); l.remove(); $("si").textContent = "Imagem baixada. Agora é só anexar no WhatsApp."; }
  $("env").addEventListener("click", function () {
    var d = { files: [arq] };
    if (navigator.canShare && navigator.canShare(d)) navigator.share(d).catch(function (e) { if (e.name !== "AbortError") baixa(); }); else baixa();
  });

  /* atas guardadas */
  function guardadas() {
    var l = le("nf2-atas", []); $("gu").hidden = !l.length; $("gl").textContent = "";
    l.forEach(function (a) {
      var li = el("li"), b = botaoT("", a.tema || "Noite familiar", function () { poe(a); rascunho(); window.scrollTo(0, 0); }), x = botaoT("lk", "Apagar", function () { if (x.dataset.c) { grava("nf2-atas", le("nf2-atas", []).filter(function (z) { return z.id !== a.id; })); if (aberta === a.id) aberta = ""; guardadas(); } else { x.dataset.c = 1; x.textContent = "Apagar mesmo?"; } });
      b.appendChild(el("small", "", dataTxt(a.dia))); li.appendChild(b); li.appendChild(x); $("gl").appendChild(li);
    });
  }
  $("fim").addEventListener("click", function () {
    if (!tema) { $("st").textContent = "Escolha primeiro o tema, no começo da página."; return; }
    if (!aberta) aberta = Date.now().toString(36); var a = estado();
    var ok = grava("nf2-atas", [a].concat(le("nf2-atas", []).filter(function (z) { return z.id !== a.id; }))); rascunho(); guardadas();
    $("st").textContent = ok ? "Ata guardada neste celular." : ""; som.pause(); mostra();
  });

  fam = le("nf2-familia", []); if (!Array.isArray(fam)) fam = [];
  var r = le("nf2-rascunho", null) || {}; if (!r.dia || new Date(r.dia + "T23:59") < new Date()) { r.dia = segunda(); r.id = ""; }
  poe(r); guardadas(); window.addEventListener("resize", cresce);
})();
