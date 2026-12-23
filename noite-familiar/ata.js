// Ata da noite familiar em uma folha só. Nomes e atas ficam apenas no aparelho (localStorage).
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, H = window.HINOS, M = window.MOTIVOS.concat([["Outro motivo", 0, "", ""]]);
  var FONTE = "https://binary-lookup.churchofjesuschrist.org/v1/assets/", CAMPOS = ["dia", "o1", "qp", "pen", "qa", "ati", "o2"];
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  var hino = 0, livro = 0, aberta = "";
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
  function cresce() { ["pen", "ati"].forEach(function (i) { var t = $(i); t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }); }
  function estado() { var a = { mot: M[$("mot").value][0], hino: hino, id: aberta }; CAMPOS.forEach(function (c) { a[c] = $(c).value; }); return a; }
  function poe(a) { var i = M.map(function (m) { return m[0]; }).indexOf(a.mot); $("mot").value = i < 0 ? M.length - 1 : i; CAMPOS.forEach(function (c) { $(c).value = a[c] || ""; }); aberta = a.id || ""; poeHino(a.hino); cresce(); }
  function rascunho() { grava("nf-rascunho", estado()); $("st").textContent = ""; }

  M.forEach(function (m, i) { $("mot").add(new Option(m[0], i)); });
  $("mot").addEventListener("change", function () { var m = M[this.value]; $("pen").value = m[2]; $("ati").value = m[3]; aberta = ""; poeHino(m[1]); cresce(); rascunho(); });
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
  $("fe").addEventListener("click", function () { $("dl").close(); });
  $("dl").addEventListener("close", function () { if (tocando !== hino) { som.pause(); tocando = 0; icones(); } });
  $("bu").addEventListener("input", lista);
  [].forEach.call(document.querySelectorAll(".ab button"), function (b) { b.addEventListener("click", function () { livro = +b.dataset.l; $("bu").value = ""; lista(); }); });

  /* enviar */
  function texto() {
    var a = estado(), h = hino && acha(hino);
    function p(t, q, x) { return "*" + t + ":*" + (q.trim() ? " " + q.trim() : x ? "" : " a combinar") + (x && x.trim() ? "\n" + x.trim() : ""); }
    return "*Noite familiar*\n" + [a.mot === "Outro motivo" ? "" : a.mot, dataTxt(a.dia)].filter(Boolean).join("\n") + "\n\n" + [p("Primeira oração", a.o1), "*Hino:* " + (h ? h[1] + " (" + h[0] + ")" : "a combinar"), p("Pensamento", a.qp, a.pen), p("Atividade", a.qa, a.ati), p("Última oração", a.o2)].join("\n\n");
  }
  $("env").addEventListener("click", function () { this.href = "https://wa.me/?text=" + encodeURIComponent(texto()); });

  /* atas guardadas */
  function guardadas() {
    var l = le("nf-atas", []); $("gu").hidden = !l.length; $("gl").textContent = "";
    l.forEach(function (a) {
      var li = el("li"), b = el("button", "", a.mot), x = el("button", "lk", "Apagar"); b.type = x.type = "button"; b.appendChild(el("small", "", dataTxt(a.dia)));
      b.addEventListener("click", function () { poe(a); rascunho(); window.scrollTo(0, 0); });
      x.setAttribute("aria-label", "Apagar a ata " + a.mot); x.addEventListener("click", function () { if (x.dataset.c) { grava("nf-atas", le("nf-atas", []).filter(function (z) { return z.id !== a.id; })); if (aberta === a.id) aberta = ""; guardadas(); } else { x.dataset.c = 1; x.textContent = "Apagar mesmo?"; } });
      li.appendChild(b); li.appendChild(x); $("gl").appendChild(li);
    });
  }
  $("guarda").addEventListener("click", function () {
    if (!aberta) aberta = Date.now().toString(36); var a = estado();
    var ok = grava("nf-atas", [a].concat(le("nf-atas", []).filter(function (z) { return z.id !== a.id; }))); rascunho(); guardadas();
    $("st").textContent = ok ? "Ata guardada neste celular." : "Não consegui guardar neste celular.";
  });

  var r = le("nf-rascunho", null); if (r && r.mot) { if (r.dia && r.dia < segunda().slice(0, 10) && new Date(r.dia + "T23:59") < new Date()) r.dia = segunda(); poe(r); }
  else { poe({ mot: "Gratidão", hino: 57, dia: segunda(), pen: M.filter(function (m) { return m[0] === "Gratidão"; })[0][2], ati: M.filter(function (m) { return m[0] === "Gratidão"; })[0][3] }); }
  guardadas(); window.addEventListener("resize", cresce);
})();
