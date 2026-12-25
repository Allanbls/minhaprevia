/* idioma da área de Vídeos: o do link (&l=es ou &l=pt); sem ele, o escolhido no Guia neste aparelho */
(function () {
  var l = (location.search.match(/[?&]l=(es|pt)(&|$)/) || [])[1];
  if (!l) { try { l = localStorage.getItem("idioma"); } catch (e) {} }
  window.VLANG = l === "es" ? "es" : "pt";
  window.VT = function (s) { var d = window.VES; return d && d[s] ? d[s] : s; };
  if (l === "es") { document.documentElement.lang = "es"; document.documentElement.classList.add("trad"); setTimeout(function () { document.documentElement.classList.remove("trad"); }, 4000); document.write('<script src="/livro-de-mormon/es.js"><\/script>'); }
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
  var rede = window.fetch.bind(window), dados = rede("/livro-de-mormon/dados/" + window.VLANG + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); });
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
