/* idioma da área de Vídeos: o do link (&l=es ou &l=pt); sem ele, o escolhido no Guia neste aparelho */
(function () {
  var l = (location.search.match(/[?&]l=(es|pt)(&|$)/) || [])[1];
  if (!l) { try { l = localStorage.getItem("idioma"); } catch (e) {} }
  window.VLANG = l === "es" ? "es" : "pt";
  window.VT = function (s) { var d = window.VES; return d && d[s] ? d[s] : s; };
  if (l === "es") { document.documentElement.lang = "es"; document.documentElement.classList.add("trad"); setTimeout(function () { document.documentElement.classList.remove("trad"); }, 4000); document.write('<script src="es.js"><\/script>'); }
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
/* PRÉVIA: nada daqui conversa com o Guia; as listas vêm dos arquivos de dados/ */
(function () {
  var rede = window.fetch.bind(window), P = {};
  function resp(o) { return new Response(JSON.stringify(o), { status: 200, headers: { "Content-Type": "application/json" } }); }
  window.fetch = function (u, o) {
    var s = String(u); if (s.indexOf("/api/") !== 0) return rede(u, o); var m = /[?&]a=(geral|jovens|primaria|conferencia|mormon)/.exec(s); if (!m) return Promise.resolve(new Response("", { status: 404 }));
    var k = "dados/" + m[1] + "-" + window.VLANG + ".json"; P[k] = P[k] || rede(k).then(function (r) { if (!r.ok) throw 0; return r.json(); });
    return P[k].then(function (d) { return /[?&]d=1/.test(s) ? resp(d.itens.reduce(function (t, v) { if (v.d) t[v.id] = v.d; return t; }, {})) : resp(d); });
  };
})();
