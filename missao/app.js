(() => {
const $ = s => document.querySelector(s), K = 'missao-v1', IG = 'https://www.churchofjesuschrist.org';
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;
let S = { ok: {}, at: {}, nt: {} };
try { const g = JSON.parse(localStorage.getItem(K) || '{}'); S = { ...S, ...g, nt: g.nt || {}, at: g.at || {}, ok: g.ok || {} }; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
const TUDO = PARTES.flatMap(p => p.u.map(u => ({ ...u, parte: p })));
const rot = u => u.parte.id === 'capitulos' ? 'Capítulo ' + u.n : u.parte.id === 'licoes' && u.n !== '+' ? 'Lição ' + u.n : u.parte.id === 'licoes' ? 'Convite' : 'Habilidade';
const min = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const lim = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/doutrina e convenios/g, 'd&c').replace(/[–—]/g, '-');
const tem = (t, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (p.length < 4 ? '(?![a-z0-9])' : '')).test(t);
const IDX = TUDO.flatMap(u => (u.p.length ? u.p : [['', '', '']]).map((t, k) => ({ u, t, k, a: lim(u.t + ' ' + t[0]), b: lim([u.t, rot(u), u.i, t[0], t[1], t[2], t[2] ? V[t[2]][0] : ''].join(' ')) })));
const hab = u => u.parte.id === 'habilidades';
let parte = 'capitulos', U = null, passo = 0, T = 0, rel = null, qz = null;
const para = () => { clearInterval(rel); rel = null; };
$('#capa').src = img(CAPA, 320);

function lista() {
  const q = lim($('#busca').value.trim()), L = $('#lista');
  document.querySelectorAll('#tabs a').forEach(a => a.hash === '#' + parte ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (q) {
    const w = q.split(/\s+/).filter(x => x.length > 1 || /\d/.test(x)), n = (x, c) => w.every(y => tem(x[c], y));
    const r = IDX.filter(x => n(x, 'b')).sort((a, b) => n(b, 'a') - n(a, 'a')).slice(0, 40);
    $('#it').textContent = r.length ? r.length + (r.length === 1 ? ' tópico encontrado' : ' tópicos encontrados') : 'Nada encontrado. Tente uma palavra só, como “fé” ou “Alma”.';
    L.className = 'lst sf';
    L.innerHTML = r.map(x => `<li><a href="#${x.u.id}-t${x.k + 1}"><span><b>${x.t[0] || x.u.t}</b><small>${[hab(x.u) ? x.u.t : rot(x.u), x.t[2]].filter(Boolean).join(' · ')}</small></span><i aria-hidden="true">›</i></a></li>`).join('');
    return;
  }
  $('#it').textContent = ''; L.className = 'lst';
  L.innerHTML = PARTES.find(p => p.id === parte).u.map((u, k) => { const x = TUDO.find(y => y.id === u.id);
    return `<li><a href="#${u.id}"><img src="${img(u.img, 320)}" alt="" width="112" height="72" ${k > 4 ? 'loading="lazy"' : ''}><span>${hab(x) ? '' : `<small>${rot(x)}</small>`}<b>${u.t}</b></span>${S.ok[u.id] ? '<i class="f" aria-label="estudado">✓</i>' : '<i aria-hidden="true">›</i>'}</a></li>`; }).join('');
}
function inicio() {
  const px = TUDO.find(u => !S.ok[u.id]) || TUDO[0], c = $('#cont'), ja = TUDO.some(u => S.ok[u.id]);
  c.href = '#' + px.id; c.textContent = ja ? 'Continuar: ' + (hab(px) ? px.t : rot(px).toLowerCase()) : 'Começar pelo capítulo 1';
  lista();
}
const verso = r => r ? `<p class="vs">${V[r][0]}</p><div class="ac"><a href="${V[r][1]}">${r}</a><button type="button" data-dec="0">Decorar</button></div>` : '';

function monta() {
  $('#v').innerHTML = `<div class="cab"><div class="foto"><img src="${img(U.img, 800)}" alt=""></div><div class="w"><a href="#${U.parte.id}">‹ ${U.parte.t}</a>${hab(U)?"":`<p class="rt">${rot(U)}</p>`}<h1>${U.t}</h1></div></div>
  <div class="pas"><div class="w">${['Assista', 'Estude', 'Pratique'].map((t, k) => `<button type="button" data-passo="${k}">${t}</button>`).join('')}</div></div><div class="w cx" id="cx"></div>`;
}
function mostra(sobe) {
  para(); $('.foto').hidden = passo > 0; const x = U.x, cx = $('#cx'), pb = $('#prox'), ler = $('#ler'), man = U.l + '?lang=por';
  document.querySelectorAll('.pas button').forEach((b, k) => k === passo ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  ler.href = man; ler.textContent = hab(U) ? 'Ler no site' : 'Ler no manual'; pb.className = 'bt y';
  if (passo === 0) {
    cx.innerHTML = U.v.map(v => `<div class="vd"><video controls playsinline preload="none" poster="${img(v.p, 640)}" src="${mp4(v.h)}"></video><b>${v.t}</b><span>${min(v.s)}</span></div>`).join('') + `<div class="pense"><strong>Pense nisto</strong><p>${U.q || U.i}</p></div>`;
    pb.textContent = 'Estudar';
  } else if (passo === 1) {
    if (hab(U)) {
      cx.innerHTML = `<h2>Como fazer</h2><p class="dica">${U.i}</p>` + (U.p.length ? '<ol class="ps">' + U.p.map((t, k) => `<li><i>${k + 1}</i><div><b>${t[0]}</b><span>${t[1]}</span></div></li>`).join('') + '</ol>' + U.p.map(t => verso(t[2])).join('') : PERG.map(p => `<div class="pq"><p class="x">${p[0]}</p><p class="m" hidden>${p[1]}</p><button class="bt" type="button" data-perg>Ver uma pergunta melhor</button></div>`).join(''));
      pb.textContent = 'Praticar';
    } else {
      const t = U.p[T], n = U.p.length;
      cx.innerHTML = `<div class="ond">${U.p.map((_, k) => `<span class="${k <= T ? 'a' : ''}"></span>`).join('')}<em>${T + 1} de ${n}</em></div><section class="tp"><h2>${t[0]}</h2><p class="e">${t[1]}</p>${verso(t[2])}</section>${T ? '<button class="volt" type="button" data-volta>Voltar ao tópico anterior</button>' : ''}`;
      ler.href = `${man}#${t[3]}`; ler.textContent = 'Ler este tópico'; pb.textContent = T < n - 1 ? 'Próximo tópico' : 'Praticar';
    }
  } else {
    let h = '';
    if (!hab(U)) h += '<div class="qz" id="qz"></div>';
    if (x.attr) h += '<h2>Como estou hoje?</h2><p class="dica">Marque de 1 (nunca) a 5 (sempre). Só você vê.</p><div id="at"></div>';
    if (x.tempo) h += `<div class="crono"><output id="tm">${x.tempo}:00</output><button class="bt b" id="tb" type="button">${x.tempo === 1 ? 'Treinar 1 minuto' : 'Treinar ' + x.tempo + ' minutos'}</button></div>`;
    h += `<div class="faz"><strong>Faça hoje</strong><p>${U.f}</p>${x.ir ? `<a href="#${x.ir[0]}">${x.ir[1]} ›</a>` : ''}</div><label class="nota"><b>Minhas anotações</b><textarea id="nota" placeholder="O que você aprendeu?"></textarea></label>`;
    cx.innerHTML = h;
    const n = $('#nota'); n.value = S.nt[U.id] || ''; n.oninput = () => { S.nt[U.id] = n.value; salva(); };
    if ($('#qz')) { qz = novoQuiz(); quiz(); }
    if (x.attr) attr();
    if (x.tempo) crono(x.tempo * 60);
    pb.textContent = S.ok[U.id] ? '✓ Estudado' : 'Concluir'; pb.className = 'bt ' + (S.ok[U.id] ? 'ok' : 'y');
  }
  if (sobe) { const p = $('.pas'), y = p.previousElementSibling.offsetTop + p.previousElementSibling.offsetHeight - $('.top').offsetHeight; if (scrollY > y) scrollTo(0, y); }
}
const mistura = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function novoQuiz() {
  return { k: 0, c: 0, v: null, l: mistura(U.p.map((_, i) => i)).slice(0, 3).map(i => ({ i, o: mistura([i, ...mistura(U.p.map((_, j) => j).filter(j => j !== i)).slice(0, 2)]) })) };
}
function quiz() {
  const e = $('#qz');
  if (qz.k >= qz.l.length) { e.innerHTML = `<h2>${qz.c} de ${qz.l.length} certas</h2><p class="dica">${qz.c === qz.l.length ? 'Muito bem. Agora coloque em prática.' : 'Reveja os tópicos e tente outra vez.'}</p><button class="bt" type="button" data-denovo style="margin-top:12px;width:100%">Fazer de novo</button>`; return; }
  const q = qz.l[qz.k], t = U.p[q.i];
  e.innerHTML = `<h2>De qual tópico é este versículo?</h2><p class="dica">Pergunta ${qz.k + 1} de ${qz.l.length}</p><p class="vs">${V[t[2]][0]}</p>${q.o.map(o => `<button type="button" class="o ${qz.v === null ? '' : o === q.i ? 'c' : o === qz.v ? 'n' : ''}" data-o="${o}" ${qz.v === null ? '' : 'disabled'}>${U.p[o][0]}</button>`).join('')}${qz.v === null ? '' : `<p class="r" role="status">${qz.v === q.i ? 'Isso mesmo.' : 'A resposta certa está em verde.'} ${t[2]}</p><button class="bt b" type="button" data-seg style="margin-top:10px;width:100%">${qz.k < qz.l.length - 1 ? 'Próxima pergunta' : 'Ver resultado'}</button>`}`;
}
function crono(tot) {
  let r = tot; const t = $('#tm'), c = $('#tb'), d = () => t.textContent = min(r);
  c.onclick = () => { if (rel) { para(); c.textContent = 'Continuar'; return; } if (r <= 0) r = tot; d(); c.textContent = 'Pausar'; const f = Date.now() + r * 1000;
    rel = setInterval(() => { r = Math.max(0, Math.round((f - Date.now()) / 1000)); d(); if (!r) { para(); c.textContent = 'Treinar de novo'; } }, 250); };
}
function attr() {
  const r = ATTR.map((_, i) => [i, S.at[i]]).filter(a => a[1]);
  $('#at').innerHTML = ATTR.map((a, i) => `<div class="at"><b>${U.p[i][0]}</b><p>${a}</p><div class="op" role="group" aria-label="${U.p[i][0]}">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-x="${i}" data-v="${v}" aria-pressed="${S.at[i] === v}">${v}</button>`).join('')}</div></div>`).join('') +
    (r.length === 10 ? (() => { const m = r.sort((a, b) => a[1] - b[1])[0][0]; return `<p class="dica">Comece por <a href="#${U.id}-t${m + 1}"><b>${U.p[m][0].toLowerCase().replace('jesus cristo', 'Jesus Cristo')}</b></a>, sua nota mais baixa.</p>`; })() : `<p class="dica">${r.length} de 10 respondidas</p>`);
}
$('#v').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('passo' in d) { passo = +d.passo; if (passo === 1) T = 0; mostra(1); }
  else if ('volta' in d) { T--; mostra(1); }
  else if ('perg' in d) { b.previousElementSibling.hidden = false; b.hidden = true; }
  else if ('o' in d) { qz.v = +d.o; if (qz.v === qz.l[qz.k].i) qz.c++; quiz(); }
  else if ('seg' in d) { qz.k++; qz.v = null; quiz(); }
  else if ('denovo' in d) { qz = novoQuiz(); quiz(); }
  else if ('x' in d) { S.at[d.x] = +d.v; salva(); attr(); $(`[data-x="${d.x}"][data-v="${d.v}"]`).focus({ preventScroll: true }); }
  else if ('dec' in d) { const p = b.parentElement.previousElementSibling; p.dataset.t ??= p.textContent; const n = (+d.dec + 1) % 5; d.dec = n;
    p.innerHTML = p.dataset.t.split(' ').map((w, i) => n && (n === 4 || (i * 7) % 4 < n) ? `<span class="h">${w}</span>` : w).join(' ');
    b.textContent = ['Decorar', 'Esconder mais', 'Esconder mais', 'Esconder tudo', 'Mostrar'][n]; }
});
// um vídeo de cada vez
$('#v').addEventListener('play', e => document.querySelectorAll('video').forEach(v => v !== e.target && v.pause()), true);
$('#prox').addEventListener('click', () => {
  if (passo === 1 && !hab(U) && T < U.p.length - 1) { T++; mostra(1); return; }
  if (passo < 2) { passo++; T = 0; mostra(1); return; }
  if (!S.ok[U.id]) { S.ok[U.id] = 1; salva(); }
  const i = TUDO.findIndex(x => x.id === U.id), p = TUDO[i + 1]; location.hash = p ? p.id : 'capitulos';
});
$('#busca').addEventListener('input', lista);
function rota() {
  const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^(.+?)(?:-t(\d+))?$/) || ['', ''], u = TUDO.find(x => x.id === m[1]);
  $('#ini').hidden = !!u; $('#v').hidden = $('#barra').hidden = !u;
  $('#man').href = u ? u.l + '?lang=por' : IG + '/study/manual/preach-my-gospel-2023?lang=por';
  if (!u) { para(); U = null; $('#v').innerHTML = ''; if (PARTES.some(p => p.id === h)) { if (parte !== h) $('#busca').value = ''; parte = h; } inicio(); return; }
  parte = u.parte.id; U = u; passo = m[2] ? 1 : 0; T = m[2] ? Math.min(+m[2], Math.max(1, u.p.length)) - 1 : 0; monta(); mostra(); scrollTo(0, 0);
}
addEventListener('hashchange', () => { const t = $('#ini').hidden; rota(); if (t && !U) scrollTo(0, 0); });
rota();
})();
