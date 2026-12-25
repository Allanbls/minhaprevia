/* idioma da área de Vídeos: o do link (&l=es ou &l=pt); sem ele, o escolhido no Guia neste aparelho */
(function () {
  var l = (location.search.match(/[?&]l=(es|pt)(&|$)/) || [])[1];
  if (!l) { try { l = localStorage.getItem("idioma"); } catch (e) {} }
  window.VLANG = l === "es" ? "es" : "pt";
  window.VT = function (s) { var d = window.VES; return d && d[s] ? d[s] : s; };
  if (l === "es") { document.documentElement.lang = "es"; document.documentElement.classList.add("trad"); setTimeout(function () { document.documentElement.classList.remove("trad"); }, 4000); document.write('<script src="/livro-de-mormon/es.js?n=10"><\/script>'); }
})();
/* tamanho do texto escolhido em Ajustes (A− / A+) no Guia: vale também aqui, já no primeiro desenho da tela */
(function () {
  var r = document.documentElement;
  function letra() {
    var t = 18; try { t = parseInt(localStorage.getItem("tam") || "18", 10); } catch (e) {}
    if (!(t >= 14 && t <= 26)) t = 18;
    r.style.fontSize = (t / 18 * 100) + "%"; r.style.setProperty("--base", t + "px"); r.style.setProperty("--esc", String(t / 18));
    r.classList.toggle("letra-g", t > 20); r.classList.toggle("letra-gg", t > 22);
  }
  letra(); window.addEventListener("storage", function (e) { if (e.key === "tam") letra(); });
})();
/* PRÉVIA: nada daqui conversa com o Guia. As chamadas que lá vão ao servidor são respondidas pelos arquivos de dados/ */
window.SO_LIVRO = true;
(function () {
  var rede = window.fetch.bind(window), dados = rede("/livro-de-mormon/dados/" + window.VLANG + ".json?n=10").then(function (r) { if (!r.ok) throw 0; return r.json(); });
  dados.catch(function () {});
  function resposta(o) { return new Response(JSON.stringify(o), { status: 200, headers: { "Content-Type": "application/json" } }); }
  window.fetch = function (u, o) {
    var s = String(u);
    if (s.indexOf("/api/") !== 0) return rede(u, o);
    if (/[?&]a=mormon/.test(s)) return dados.then(function (d) {
      if (/[?&]d=1/.test(s)) return resposta(d.itens.reduce(function (m, v) { if (v.d) m[v.id] = v.d; return m; }, {}));
      return resposta({ temas: {}, livros: d.livros, itens: d.itens });
    });
    return Promise.resolve(new Response("", { status: 404 }));
  };
})();
/* saiu versão nova da prévia: a página se atualiza sozinha ao abrir ou ao voltar para ela (nunca com vídeo aberto).
   A cada ajuste, trocar o número em versao.txt, aqui e nos ?n= */
(function () {
  var N = "10";
  function confere() {
    if (document.visibilityState !== "visible") return;
    fetch("/livro-de-mormon/versao.txt?" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : N; }).then(function (t) {
      t = t.trim(); if (!/^\d+$/.test(t) || t === N) return;
      var a = document.getElementById("tela"), b = document.getElementById("detalhe"); if ((a && !a.hidden) || (b && !b.hidden)) return;
      try { if (sessionStorage.getItem("previa-n") === t) return; sessionStorage.setItem("previa-n", t); } catch (e) { return; }
      var u = new URL(location.href); u.searchParams.set("n", t); location.replace(u.href);
    }).catch(function () {});
  }
  document.addEventListener("visibilitychange", confere); window.addEventListener("pageshow", confere); setInterval(confere, 30000);
})();
