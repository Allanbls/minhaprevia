(() => {
const $ = s => document.querySelector(s), K = 'missao-v1', IG = 'https://www.churchofjesuschrist.org';
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;

// ---------- o que a pessoa já fez (só neste aparelho) ----------
let S = { ok: {}, at: {}, nt: {}, rv: {} };
try { const g = JSON.parse(localStorage.getItem(K) || '{}'); for (const k in S) if (g[k]) S[k] = g[k]; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };

const TUDO = PARTES.flatMap(p => p.u.map(u => ({ ...u, parte: p })));
const hab = u => u.parte.id === 'habilidades';
const rot = u => hab(u) ? 'Habilidade' : u.parte.id === 'capitulos' ? 'Capítulo ' + u.n : u.n === '+' ? 'Convite' : 'Lição ' + u.n;
const min = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const mistura = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const le = h => { const m = h.match(/^(.+?)(?:-t(\d+))?$/) || ['', '']; return { u: TUDO.find(x => x.id === m[1]), t: m[2] ? m[2] - 1 : null }; };

// ---------- revisão espaçada ----------
const hoje = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const INT = [1, 3, 7, 15, 30], quando = n => n === 1 ? 'amanhã' : `em ${n} dias`;
const agenda = (u, d) => { if (!hab(u)) u.p.forEach((_, k) => { const id = `${u.id}-t${k + 1}`; if (!S.rv[id]) S.rv[id] = { n: 0, d }; }); };
const venc = () => Object.keys(S.rv).filter(k => S.rv[k].d <= hoje() && le(k).u);
const proxima = () => { const l = Object.values(S.rv).map(x => x.d - hoje()).filter(x => x > 0); return l.length ? Math.min(...l) : 0; };
TUDO.filter(u => S.ok[u.id]).forEach(u => agenda(u, hoje())); // quem já tinha estudado entra na revisão

// ---------- busca ----------
const lim = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/doutrina e convenios/g, 'd&c').replace(/[–—]/g, '-');
const tem = (t, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (p.length < 4 ? '(?![a-z0-9])' : '')).test(t);
const IDX = TUDO.flatMap(u => (u.p.length ? u.p : [['', '', '']]).map((t, k) => ({ u, t, k, a: lim(u.t + ' ' + t[0]), b: lim([u.t, rot(u), u.i, t[0], t[1], t[2], t[2] ? V[t[2]][0] : ''].join(' ')) })));

let parte = 'capitulos', U = null, passo = 0, T = 0, rel = null, qz = null, cs = null, R = null;
const para = () => { clearInterval(rel); rel = null; };
$('#capa').src = img(CAPA, 320);

// ---------- início ----------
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
  L.innerHTML = TUDO.filter(u => u.parte.id === parte).map((u, k) => `<li><a href="#${u.id}"><img src="${img(u.img, 320)}" alt="" width="112" height="72" ${k > 4 ? 'loading="lazy"' : ''}><span>${hab(u) ? '' : `<small>${rot(u)}</small>`}<b>${u.t}</b></span>${S.ok[u.id] ? '<i class="f" aria-label="estudado">✓</i>' : '<i aria-hidden="true">›</i>'}</a></li>`).join('');
}
function inicio() {
  const n = TUDO.filter(u => !hab(u)), f = n.filter(u => S.ok[u.id]), px = TUDO.find(u => !S.ok[u.id]) || TUDO[0], c = $('#cont'), dv = venc().length, pr = proxima();
  $('#andam').hidden = !f.length; $('#barrinha').style.width = f.length / n.length * 100 + '%';
  $('#quanto').textContent = `${f.length} de ${n.length} estudados` + (!dv && pr ? `. Próxima revisão: ${quando(pr)}.` : '');
  $('#rev').hidden = !dv; $('#rev').textContent = `Revisar ${Math.min(dv, 10)} ${dv === 1 ? 'tópico' : 'tópicos'} de hoje`;
  c.href = '#' + px.id; c.className = 'bt ' + (dv ? 'cl' : 'y'); c.textContent = f.length ? 'Continuar: ' + (hab(px) ? px.t : rot(px).toLowerCase()) : 'Começar pelo capítulo 1';
  lista();
}

// ---------- telas de estudo ----------
const verso = r => r ? `<p class="vs">${V[r][0]}</p><div class="ac"><a href="${V[r][1]}">${r}</a><button type="button" data-dec="0">Decorar</button></div>` : '';
const ondas = (i, n) => `<div class="ond">${Array.from({ length: n }, (_, k) => `<span class="${k <= i ? 'a' : ''}"></span>`).join('')}<em>${i + 1} de ${n}</em></div>`;
// a cada 2 a 4 tópicos vem uma tela para lembrar sem olhar
function telas(u) {
  const n = u.p.length, q = Math.ceil(n / Math.max(1, Math.round(n / 3))), r = []; let g = [];
  u.p.forEach((_, i) => { r.push({ t: i }); g.push(i); if (g.length === q || i === n - 1) { r.push({ r: g }); g = []; } });
  return r;
}
const prat = u => hab(u) ? ['fim'] : ['caso', 'quiz', ...(u.x.attr ? ['attr'] : []), 'fim'];
const nome = h => { const { u, t } = le(h); return t === null ? (hab(u) ? 'treino “' + u.t + '”' : rot(u).toLowerCase()) : `${u.p[t][0]}, ${rot(u).toLowerCase()}`; };

function monta() {
  $('#v').innerHTML = `<div class="cab"><div class="foto"><img src="${img(U.img, 800)}" alt=""></div><div class="w"><a href="#${U.parte.id}">‹ ${U.parte.t}</a>${hab(U) ? '' : `<p class="rt">${rot(U)}</p>`}<h1>${U.t}</h1></div></div>
  <div class="pas"><div class="w">${['Assista', 'Estude', 'Pratique'].map((t, k) => `<button type="button" data-passo="${k}">${t}</button>`).join('')}</div></div><div class="w cx" id="cx"></div>`;
}
function mostra(sobe) {
  para();
  const x = U.x, cx = $('#cx'), pb = $('#prox'), ler = $('#ler'), man = U.l + '?lang=por';
  $('.foto').hidden = passo > 0; $('#barra').hidden = ler.hidden = false;
  document.querySelectorAll('.pas button').forEach((b, k) => k === passo ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  ler.href = man; ler.textContent = hab(U) ? 'Ler no site' : 'Ler no manual';
  if (passo === 0) {
    cx.innerHTML = `<div class="obj"><strong>${U.parte.id === 'capitulos' ? 'Seu objetivo' : 'Ideia central'}</strong><p>${U.i}</p></div>` +
      (U.q ? `<div class="pense antes"><strong>Assista pensando nisto</strong><p>${U.q}</p></div>` : '') +
      U.v.map(v => `<div class="vd"><video controls playsinline preload="none" poster="${img(v.p, 640)}" src="${mp4(v.h)}"></video><b>${v.t}</b><span>${min(v.s)}</span></div>`).join('');
    pb.textContent = 'Estudar';
  } else if (passo === 1 && hab(U)) {
    cx.innerHTML = '<h2>Como fazer</h2>' + (U.p.length
      ? `<ol class="ps">${U.p.map((t, k) => `<li><i>${k + 1}</i><div><b>${t[0]}</b><span>${t[1]}</span></div></li>`).join('')}</ol>${U.p.map(t => verso(t[2])).join('')}`
      : `<p class="dica">Pense em uma pergunta melhor antes de ver a sugestão.</p>${PERG.map(p => `<div class="pq"><p class="x">${p[0]}</p><p class="m" hidden>${p[1]}</p><button class="bt" type="button" data-perg>Ver uma pergunta melhor</button></div>`).join('')}`);
    pb.textContent = 'Praticar';
  } else if (passo === 1) {
    const L = telas(U), a = L[T];
    if (a.r) {
      cx.innerHTML = ondas(T, L.length) + `<h2>Lembre sem olhar</h2><p class="dica">Explique em voz alta, com as suas palavras. Depois confira.</p>${a.r.map(i => `<div class="lem"><b>${U.p[i][0]}</b><p hidden>${U.p[i][1]} <strong>${U.p[i][2]}</strong></p><button type="button" data-conf>Conferir</button></div>`).join('')}`;
      ler.hidden = true;
    } else {
      const t = U.p[a.t], lg = LIGA[`${U.id}-t${a.t + 1}`];
      cx.innerHTML = ondas(T, L.length) + `<section class="tp"><h2>${t[0]}</h2><p class="e">${t[1]}</p>${verso(t[2])}</section>${lg ? `<a class="lig" href="#${lg}">Este tema continua em: ${nome(lg)} ›</a>` : ''}`;
      ler.href = `${man}#${t[3]}`; ler.textContent = 'Ler este tópico';
    }
    if (T) cx.insertAdjacentHTML('beforeend', '<button class="volt" type="button" data-volta>Voltar uma tela</button>');
    pb.textContent = T < L.length - 1 ? 'Próximo' : 'Praticar';
  } else {
    const L = prat(U), a = L[T], seg = hab(U) ? x.tempo || 0 : 2;
    ler.hidden = true;
    cx.innerHTML = (L.length > 1 ? ondas(T, L.length) : '') + (a === 'caso' ? '<div id="cs"></div>' : a === 'quiz' ? '<div class="qz" id="qz"></div>'
      : a === 'attr' ? '<h2>Como estou hoje?</h2><p class="dica">Marque de 1 (nunca) a 5 (sempre). Só você vê.</p><div id="at"></div>'
      : (hab(U) ? '<h2>Agora é a sua vez</h2>' : '<h2>Ensine o que aprendeu</h2><p class="dica">Escolha um tópico e explique para alguém, ou para o espelho, sem consultar. Onde você travar é o que precisa rever.</p>') +
        (seg ? `<div class="crono"><output id="tm">${seg}:00</output><button class="bt b" id="tb" type="button">${seg === 1 ? 'Treinar 1 minuto' : 'Treinar ' + seg + ' minutos'}</button></div>` : '') +
        `<div class="faz"><strong>Leve para a vida</strong><p>${U.f}</p></div><label class="nota"><b>Minhas anotações</b><textarea id="nota" placeholder="O que você aprendeu e o que vai fazer?"></textarea></label>`);
    if (a === 'caso') { cs = { o: mistura([0, 1, 2]), v: null }; caso(); }
    if (a === 'quiz') { qz = novoQuiz(); quiz(); }
    if (a === 'attr') attr();
    if (a === 'fim') { const n = $('#nota'); n.value = S.nt[U.id] || ''; n.oninput = () => { S.nt[U.id] = n.value; salva(); }; if (seg) crono(seg * 60); }
    pb.textContent = T < L.length - 1 ? 'Próximo' : 'Concluir';
  }
  if (sobe) { const c = $('.cab'), y = c.offsetTop + c.offsetHeight - $('.top').offsetHeight; if (scrollY > y) scrollTo(0, y); }
}
function caso() {
  const [s, o] = U.c, v = cs.v;
  $('#cs').innerHTML = `<h2>O que você faria?</h2><p class="caso">${s}</p>${cs.o.map(i => `<button type="button" class="o ${v === null ? '' : o[i][2] ? 'c' : i === v ? 'n' : ''}" data-cs="${i}" ${v === null ? '' : 'disabled'}>${o[i][0]}</button>`).join('')}` +
    (v === null ? '' : `<p class="ret" role="status">${o[v][1]}</p>${o[v][2] ? '' : `<p class="ret"><strong>O melhor caminho:</strong> ${o.find(x => x[2])[1].replace(/^(Isso mesmo|Isso|Certo|Ótimo|Boa escolha|Boa)\. /, '')}</p>`}`);
}
const novoQuiz = () => ({ k: 0, c: 0, v: null, l: mistura(U.p.map((_, i) => i)).slice(0, 3).map(i => ({ i, o: mistura([i, ...mistura(U.p.map((_, j) => j).filter(j => j !== i)).slice(0, 2)]) })) });
function quiz() {
  const e = $('#qz');
  if (qz.k >= qz.l.length) { e.innerHTML = `<h2>${qz.c} de ${qz.l.length} certas</h2><p class="dica">${qz.c === qz.l.length ? 'Muito bem. Falta só ensinar o que aprendeu.' : 'Errar agora ajuda a lembrar depois. Tente outra vez.'}</p><button class="bt" type="button" data-denovo style="margin-top:14px;width:100%">Fazer de novo</button>`; return; }
  const q = qz.l[qz.k], t = U.p[q.i];
  e.innerHTML = `<h2>De qual tópico é este versículo?</h2><p class="dica">Pergunta ${qz.k + 1} de ${qz.l.length}</p><p class="vs">${V[t[2]][0]}</p>${q.o.map(o => `<button type="button" class="o ${qz.v === null ? '' : o === q.i ? 'c' : o === qz.v ? 'n' : ''}" data-o="${o}" ${qz.v === null ? '' : 'disabled'}>${U.p[o][0]}</button>`).join('')}` +
    (qz.v === null ? '' : `<p class="ret" role="status"><strong>${qz.v === q.i ? 'Isso mesmo.' : 'Ainda não.'}</strong> ${t[2]}: ${t[1]}</p><button class="bt b" type="button" data-seg style="margin-top:12px;width:100%">${qz.k < qz.l.length - 1 ? 'Próxima pergunta' : 'Ver resultado'}</button>`);
}
function crono(tot) {
  let r = tot; const t = $('#tm'), c = $('#tb'), d = () => t.textContent = min(r);
  c.onclick = () => { if (rel) { para(); c.textContent = 'Continuar'; return; } if (r <= 0) r = tot; d(); c.textContent = 'Pausar'; const f = Date.now() + r * 1000;
    rel = setInterval(() => { r = Math.max(0, Math.round((f - Date.now()) / 1000)); d(); if (!r) { para(); c.textContent = 'Treinar de novo'; } }, 250); };
}
function attr() {
  const r = ATTR.map((_, i) => [i, S.at[i]]).filter(a => a[1]);
  $('#at').innerHTML = ATTR.map((a, i) => `<div class="at"><b>${U.p[i][0]}</b><p>${a}</p><div class="op" role="group" aria-label="${U.p[i][0]}">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-x="${i}" data-v="${v}" aria-pressed="${S.at[i] === v}">${v}</button>`).join('')}</div></div>`).join('');
  if (r.length < 10) { $('#at').insertAdjacentHTML('beforeend', `<p class="dica">${r.length} de 10 respondidas</p>`); return; }
  const m = r.sort((a, b) => a[1] - b[1])[0][0];
  $('#at').insertAdjacentHTML('beforeend', `<p class="dica">Comece por <a href="#${U.id}-t${m + 1}"><b>${U.p[m][0]}</b></a>, sua nota mais baixa.</p>`);
}
function concluido() {
  para(); $('#barra').hidden = $('.pas').hidden = true;
  const p = TUDO[TUDO.findIndex(x => x.id === U.id) + 1];
  $('#cx').innerHTML = `<div class="fimc"><h2>${hab(U) ? 'Treino feito' : rot(U) + (U.parte.id === 'licoes' && U.n !== '+' ? ' concluída' : ' concluído')}</h2>` + (hab(U) ? '<p>Repita este treino com outra pessoa. Cada repetição fica mais natural.</p>'
    : `<p>Para você não esquecer, estes ${U.p.length} tópicos voltam aos poucos. Quando você lembra, o intervalo aumenta.</p><ul class="agenda">${INT.map((d, k) => `<li><span>${k + 1}ª revisão</span><b>${k ? `${d} dias depois` : 'amanhã'}</b></li>`).join('')}</ul>`) +
    `</div><div class="fimb">${p ? `<a class="bt y" href="#${p.id}">Próximo: ${p.t}</a>` : ''}<a class="bt" href="#${U.parte.id}">Parar por hoje</a></div>`;
  scrollTo(0, 0);
}

// ---------- revisão do dia, com capítulos misturados ----------
function revisar() {
  para(); U = null; R = { l: mistura(venc()).slice(0, 10), k: 0, ab: false, ok: 0 }; $('#barra').hidden = true;
  $('#v').innerHTML = '<div class="cab"><div class="w"><a href="#capitulos">‹ Capítulos</a><h1>Revisão de hoje</h1></div></div><div class="w cx" id="cx"></div>'; carta(); scrollTo(0, 0);
}
function carta() {
  const c = $('#cx');
  if (R.k >= R.l.length) {
    const rest = venc().length, m = proxima();
    c.innerHTML = `<div class="fimc"><h2>${R.l.length ? `Você lembrou de ${R.ok} de ${R.l.length}` : 'Nada para revisar hoje'}</h2><p>${rest ? `Ainda ${rest === 1 ? 'há 1 tópico' : `há ${rest} tópicos`} para hoje. Continue agora ou volte mais tarde.` : m ? `A próxima revisão é ${quando(m)}.` : 'Conclua um capítulo, e os tópicos dele aparecem aqui no dia seguinte.'}</p></div><div class="fimb">${rest ? '<button class="bt y" type="button" data-mais>Continuar revisando</button>' : ''}<a class="bt" href="#capitulos">Voltar aos capítulos</a></div>`;
    return;
  }
  const id = R.l[R.k], { u, t: k } = le(id), t = u.p[k], inv = S.rv[id].n % 2; // alterna: título na frente ou versículo na frente
  c.innerHTML = ondas(R.k, R.l.length) + (inv ? `<p class="dica">De qual tópico é este versículo? O que ele ensina?</p><p class="vs">${V[t[2]][0]}</p>` : `<p class="dica">O que o manual ensina sobre isto? Qual escritura combina?</p><h2 class="gr">${t[0]}</h2>`) +
    (R.ab ? `<div class="resp">${inv ? `<h2>${t[0]}</h2>` : ''}<p>${t[1]}</p>${inv ? '' : `<p class="vs">${V[t[2]][0]}</p>`}<div class="ac"><a href="${V[t[2]][1]}">${t[2]}</a><a href="#${id}">Rever ${rot(u).toLowerCase()}</a></div></div><div class="notas3"><button class="bt" type="button" data-n="0">Não lembrei</button><button class="bt" type="button" data-n="1">Quase</button><button class="bt b" type="button" data-n="2">Lembrei</button></div>`
      : '<button class="bt y cheio" type="button" data-abre>Já pensei, mostrar resposta</button>');
}
function nota(n) {
  const x = S.rv[R.l[R.k]];
  if (n === 2) { R.ok++; x.n = Math.min(x.n + 1, INT.length - 1); } else if (!n) x.n = 0;
  x.d = hoje() + (n === 2 ? INT[x.n] : 1); salva(); R.k++; R.ab = false; carta(); scrollTo(0, 0);
}

// ---------- toques ----------
$('#v').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('passo' in d) { passo = +d.passo; T = 0; mostra(1); }
  else if ('volta' in d) { T--; mostra(1); }
  else if ('conf' in d || 'perg' in d) { b.previousElementSibling.hidden = false; b.hidden = true; }
  else if ('cs' in d) { cs.v = +d.cs; caso(); }
  else if ('o' in d) { qz.v = +d.o; if (qz.v === qz.l[qz.k].i) qz.c++; quiz(); }
  else if ('seg' in d) { qz.k++; qz.v = null; quiz(); }
  else if ('denovo' in d) { qz = novoQuiz(); quiz(); }
  else if ('abre' in d) { R.ab = true; carta(); }
  else if ('mais' in d) revisar();
  else if ('n' in d) nota(+d.n);
  else if ('x' in d) { S.at[d.x] = +d.v; salva(); attr(); $(`[data-x="${d.x}"][data-v="${d.v}"]`).focus({ preventScroll: true }); }
  else if ('dec' in d) { const p = b.parentElement.previousElementSibling; p.dataset.t ??= p.textContent; const n = (+d.dec + 1) % 5; d.dec = n;
    p.innerHTML = p.dataset.t.split(' ').map((w, i) => n && (n === 4 || (i * 7) % 4 < n) ? `<span class="h">${w}</span>` : w).join(' ');
    b.textContent = ['Decorar', 'Esconder mais', 'Esconder mais', 'Esconder tudo', 'Mostrar'][n]; }
});
// um vídeo de cada vez
$('#v').addEventListener('play', e => document.querySelectorAll('video').forEach(v => v !== e.target && v.pause()), true);
$('#prox').addEventListener('click', () => {
  const n = passo === 1 && !hab(U) ? telas(U).length : passo === 2 ? prat(U).length : 1;
  if (T < n - 1) { T++; mostra(1); }
  else if (passo < 2) { passo++; T = 0; mostra(1); }
  else { S.ok[U.id] = 1; agenda(U, hoje() + 1); salva(); concluido(); }
});
$('#busca').addEventListener('input', lista);

function rota() {
  const h = decodeURIComponent(location.hash.slice(1)), { u, t } = le(h), rv = h === 'revisar', fora = $('#ini').hidden;
  $('#ini').hidden = !!u || rv; $('#v').hidden = !u && !rv; $('#barra').hidden = !u; $('#man').hidden = !!u || rv;
  if (rv) return revisar();
  if (!u) { para(); U = null; $('#v').innerHTML = ''; if (PARTES.some(p => p.id === h)) { if (parte !== h) $('#busca').value = ''; parte = h; } inicio(); if (fora) scrollTo(0, 0); return; }
  parte = u.parte.id; U = u; passo = t === null ? 0 : 1; T = t === null || hab(u) ? 0 : Math.max(0, telas(u).findIndex(a => a.t === t));
  monta(); mostra(); scrollTo(0, 0);
}
addEventListener('hashchange', rota); rota();
})();
