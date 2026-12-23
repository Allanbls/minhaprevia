// Desenha a ata como um programa impresso: arco de vitral, selo e as partes alinhadas. Só cores chapadas, sem degradê.
window.desenhaAta = function (a) {
  "use strict";
  var W = 1080, M = 44, CX = W / 2, R = W / 2 - M, T0 = M + R, BASE = T0 + 70, X = 128, L = W - 2 * X;
  var F = '"Marcellus", Georgia, serif', S = '"Alegreya Sans", "Segoe UI", sans-serif', AZ = "#0C557B", NOITE = "#083A54", OURO = "#E3B22F", CR = "#FFFBF3", TI = "#2A3A41", T2 = "#5B6F77";
  var cv = document.createElement("canvas"), g = cv.getContext("2d");
  /* quebra equilibrada: mesma quantidade de linhas, sem palavra sozinha no fim */
  function quebra(t, f, w) { var r = corta(t, f, w), n = r.length, z = w; if (n < 2) return r; while (z > w / 2) { z -= 12; var m = corta(t, f, z); if (m.length > n || m.some(function (l) { return g.measureText(l).width > z; })) break; r = m; } return r; }
  function corta(t, f, w) { g.font = f; var r = [], l = ""; String(t).split(/[ \n]+/).forEach(function (z) { var n = l ? l + " " + z : z; if (l && g.measureText(n).width > w) { r.push(l); l = z; } else l = n; }); r.push(l); return r; }
  /* título: diminui até caber em 2 linhas */
  var tam = 92, tit; do { tit = quebra(a.tema, tam + "px " + F, L + 30); tam -= 6; } while (tit.length > 2 && tam > 54); tam += 6;
  var linhas = a.partes.map(function (p) {
    g.font = "46px " + F; var lt = g.measureText(p.t).width, v = quebra(p.v || "", "700 45px " + S, L - lt - 70), x = [].concat.apply([], [].concat(p.x || []).map(function (z) { return quebra(z, "400 37px " + S, L); }));
    return { p: p, lt: lt, v: v, x: x, a: 88 + (v.length - 1) * 50 + (p.s ? 34 : 0) + (x.length ? x.length * 44 + 14 : 0) };
  });
  /* participantes: nomes inteiros, sem quebrar no meio */
  var nm = a.familia.length ? quebra(a.familia.map(function (n, i) { return n.replace(/ /g, "\u00a0") + (i < a.familia.length - 1 ? "\u00a0\u00a0·\u00a0" : ""); }).join(" "), "700 42px " + S, L) : [];
  var yT = BASE + 190, yP = yT + tit.length * (tam + 8) + 132, yL = yP + (nm.length ? 104 + nm.length * 52 + 40 : 0), alt = yL; linhas.forEach(function (l) { alt += l.a; });
  var H = Math.max(alt + 190, 1620), folga = Math.min(26, (H - alt - 190) / linhas.length); cv.width = W; cv.height = H;

  g.fillStyle = NOITE; g.fillRect(0, 0, W, H);
  function arco(d) { g.beginPath(); g.moveTo(M + d, H - M - d); g.lineTo(M + d, T0); g.arc(CX, T0, R - d, Math.PI, 0); g.lineTo(W - M - d, H - M - d); g.closePath(); }
  arco(0); g.fillStyle = CR; g.fill();

  /* vitral: raios em três anéis, morros e caminho; o chumbo é a linha escura entre os vidros */
  g.save(); arco(0); g.clip(); g.beginPath(); g.rect(0, 0, W, BASE); g.clip();
  g.fillStyle = "#8CCBE0"; g.fillRect(0, 0, W, BASE);
  var N = 15, A = Math.PI / N, C = [["#FFD747", "#FFE58A"], ["#F2A33A", "#FFD747", "#F7BE4F"], ["#0B7497", "#5DB3CF", "#0C557B", "#8CCBE0"]], RA = [215, 345, R + 40];
  for (var k = 2; k >= 0; k--) for (var i = 0; i < N; i++) { g.beginPath(); g.moveTo(CX, T0); g.arc(CX, T0, RA[k], Math.PI + i * A, Math.PI + (i + 1) * A); g.closePath(); g.fillStyle = C[k][i % C[k].length]; g.fill(); g.lineWidth = 7; g.strokeStyle = NOITE; g.stroke(); }
  function morro(c, y0, cx, cy, y1) { g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(cx, cy, W, y1); g.lineTo(W, BASE); g.lineTo(0, BASE); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); }
  morro("#5E9E4E", T0 - 50, 330, T0 - 120, T0 + 40); morro("#2F7A3E", T0 + 40, 760, T0 - 110, T0 - 36);
  g.restore();
  g.fillStyle = NOITE; g.fillRect(M, BASE - 4, W - 2 * M, 8); g.fillStyle = OURO; g.fillRect(M, BASE + 4, W - 2 * M, 8);
  arco(0); g.lineWidth = 12; g.strokeStyle = OURO; g.stroke(); arco(20); g.lineWidth = 3; g.strokeStyle = OURO; g.save(); g.beginPath(); g.rect(0, BASE + 12, W, H); g.clip(); arco(20); g.stroke(); g.restore();

  /* selo sobre a base do vitral */
  var D = 268, sy = BASE - 46; g.beginPath(); g.arc(CX, sy, D / 2 + 12, 0, 7); g.fillStyle = CR; g.fill(); g.lineWidth = 6; g.strokeStyle = OURO; g.stroke();
  if (a.logo && a.logo.naturalWidth) { g.imageSmoothingQuality = "high"; g.drawImage(a.logo, CX - D / 2, sy - D / 2, D, D); }

  g.textBaseline = "alphabetic"; g.textAlign = "center"; g.fillStyle = T2; g.font = "42px " + F; g.fillText("Noite familiar", CX, yT - 14);
  g.fillStyle = AZ; g.font = tam + "px " + F; tit.forEach(function (l, i) { g.fillText(l, CX, yT + tam + i * (tam + 8)); });
  var yd = yT + tit.length * (tam + 8) + 58; g.fillStyle = TI; g.font = "400 42px " + S; g.fillText(a.data, CX, yd);
  function enfeite(y) { g.fillStyle = OURO; g.fillRect(CX - 170, y - 1.5, 140, 3); g.fillRect(CX + 30, y - 1.5, 140, 3); g.beginPath(); g.moveTo(CX, y - 13); g.lineTo(CX + 13, y); g.lineTo(CX, y + 13); g.lineTo(CX - 13, y); g.closePath(); g.fill(); }
  enfeite(yd + 48);

  if (nm.length) { g.fillStyle = AZ; g.font = "44px " + F; g.fillText("Participantes", CX, yP + 44); g.fillStyle = TI; g.font = "700 42px " + S; nm.forEach(function (l, i) { g.fillText(l.replace(/^[\u00a0·]+|[\u00a0·]+$/g, ""), CX, yP + 104 + i * 52); }); enfeite(yL - 14); }
  var y = yL;
  linhas.forEach(function (l) {
    var b = y + folga / 2 + 60, vw; g.textAlign = "left"; g.fillStyle = AZ; g.font = "46px " + F; g.fillText(l.p.t, X, b);
    g.textAlign = "right"; g.font = "700 45px " + S; g.fillStyle = TI; l.v.forEach(function (v, i) { g.fillText(v, W - X, b + i * 50); });
    vw = l.p.v ? g.measureText(l.v[0]).width : 0; g.fillStyle = "#C9B26A"; for (var x = X + l.lt + 20; x < W - X - vw - (vw ? 18 : 0); x += 14) { g.beginPath(); g.arc(x, b - 5, 2.4, 0, 7); g.fill(); }
    var e = b + (l.v.length - 1) * 50; if (l.p.s) { g.font = "400 34px " + S; g.fillStyle = T2; e += 38; g.fillText(l.p.s, W - X, e); }
    g.textAlign = "left"; g.font = "400 37px " + S; g.fillStyle = T2; l.x.forEach(function (v, i) { g.fillText(v, X, e + 50 + i * 44); });
    y += l.a + folga;
  });
  g.textAlign = "center"; g.fillStyle = AZ; g.font = "36px " + F; g.fillText(a.link ? "Para assistir, acesse" : "Guia do Membro", CX, H - M - (a.link ? 94 : 82)); g.fillStyle = a.link ? TI : T2; g.font = a.link ? "700 29px Helvetica, Arial, sans-serif" : "400 30px " + S; g.fillText(a.link || "guia.amtecnologiabr.com.br", CX, H - M - (a.link ? 50 : 44));
  return cv;
};
