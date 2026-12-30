(() => {
const $ = s => document.querySelector(s), K = 'missao-v1', IG = 'https://www.churchofjesuschrist.org';
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;

// ---------- o que a pessoa já fez (só neste aparelho) ----------
let S = { ok: {}, at: {}, nt: {}, rv: {}, fe: {}, eu: null, hj: null };
try { const g = JSON.parse(localStorage.getItem(K) || '{}'); for (const k in S) if (g[k]) S[k] = g[k]; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };

const TODOS = PARTES.flatMap(p => p.u.map(u => ({ ...u, parte: p })));
// ordem do manual: as lições ficam no capítulo 3, e cada treino vem logo depois do capítulo dele
const TUDO = 'cap-1 cap-2 cap-3 licao-1 licao-2 licao-3 licao-4 convite cap-4 orar cap-5 livro cap-6 cap-7 cap-8 cap-9 conversar cap-10 escritura perguntar ouvir testemunho duvidas cap-11 convidar cap-12 cap-13'.split(' ').map(i => TODOS.find(u => u.id === i));
const hab = u => u.parte.id === 'habilidades';
const rot = u => hab(u) ? 'Habilidade' : u.parte.id === 'capitulos' ? 'Capítulo ' + u.n : u.n === '+' ? 'Convite' : 'Lição ' + u.n;
const min = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const mistura = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const le = h => { const m = h.match(/^(.+?)(?:-(t|p)(\d+))?$/) || ['', '']; return { u: TUDO.find(x => x.id === m[1]), t: m[2] === 't' ? m[3] - 1 : null, p: m[2] === 'p' ? m[3] - 1 : null }; };

// ---------- revisão espaçada ----------
const hoje = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const INT = [1, 3, 7, 15, 30], quando = n => n === 1 ? 'amanhã' : `em ${n} dias`;
const agenda = (u, d) => { if (!hab(u)) u.p.forEach((_, k) => { const id = `${u.id}-t${k + 1}`; if (!S.rv[id]) S.rv[id] = { n: 0, d }; }); };
const venc = () => Object.keys(S.rv).filter(k => S.rv[k].d <= hoje() && le(k).u);
const proxima = () => { const l = Object.values(S.rv).map(x => x.d - hoje()).filter(x => x > 0); return l.length ? Math.min(...l) : 0; };
TUDO.filter(u => S.ok[u.id]).forEach(u => agenda(u, hoje())); // quem já tinha estudado entra na revisão

// ---------- plano: cada passo de cada página é uma tarefa ----------
TUDO.filter(u => S.ok[u.id]).forEach(u => { S.fe[u.id] = [1, 1, 1]; });
const PASSOS = ['Assista', 'Estude', 'Pratique'];
const custo = (u, k) => Math.max(1, Math.round(k === 0 ? u.v.reduce((n, v) => n + v.s, 0) / 60 : k === 1 ? (hab(u) ? 2 : u.p.length * 1.1) : hab(u) ? (u.x.tempo || 2) : u.x.attr ? 8 : 6));
const feito = id => { const { u, p } = le(id); return !!(S.fe[u.id] && S.fe[u.id][p]); };
const faltam = () => TUDO.flatMap(u => [0, 1, 2].map(k => `${u.id}-p${k + 1}`)).filter(id => !feito(id));
const preco = id => { const { u, p } = le(id); return custo(u, p); };
const total = () => faltam().reduce((n, id) => n + preco(id), 0);
const dataN = s => { const [a, m, d] = s.split('-').map(Number); return Math.floor(Date.UTC(a, m - 1, d) / 864e5); };
const falta = () => S.eu && S.eu.dia ? dataN(S.eu.dia) - hoje() : null;
const porExt = n => new Date(n * 864e5).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: new Date(n * 864e5).getUTCFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
// parte do tempo do dia fica para as revisões
const dias = m => Math.ceil(total() / (m * .63));
function dia(novo) {
  if (!S.eu) return null;
  if (S.hj && S.hj.d === hoje() && !novo) return S.hj;
  const r = Math.min(10, venc().length), l = []; let m = S.eu.min - Math.ceil(r / 2);
  for (const id of faltam()) { if (l.length && preco(id) > m) break; if (!l.length && r && m < 3) break; l.push(id); m -= preco(id); }
  S.hj = { d: hoje(), r, rf: false, l }; salva(); return S.hj;
}
const itens = () => { const h = dia(); return h ? [...(h.r ? [{ h: 'revisar', f: h.rf, n: `Revisar ${h.r} ${h.r === 1 ? 'tópico' : 'tópicos'}`, s: 'Revisão', m: Math.ceil(h.r / 2) }] : []), ...h.l.map(id => { const { u, p } = le(id); return { h: id, f: feito(id), n: u.t, s: `${hab(u) ? 'Treino' : rot(u)} · ${PASSOS[p]}`, m: preco(id) }; })] : []; };
// marca o passo; devolve true quando ele fecha a tarefa do dia
function marca(k) {
  const antes = itens(), tinha = antes.some(i => !i.f); (S.fe[U.id] ??= [0, 0, 0])[k] = 1; salva();
  const d = itens(); return tinha && d.length > 0 && d.every(i => i.f);
}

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
  L.innerHTML = TODOS.filter(u => u.parte.id === parte).map((u, k) => `<li><a href="#${u.id}"><img src="${img(u.img, 320)}" alt="" width="112" height="72" ${k > 4 ? 'loading="lazy"' : ''}><span>${hab(u) ? '' : `<small>${rot(u)}</small>`}<b>${u.t}</b></span>${S.ok[u.id] ? '<i class="f" aria-label="estudado">✓</i>' : '<i aria-hidden="true">›</i>'}</a></li>`).join('');
}
function inicio() {
  const n = TUDO.filter(u => !hab(u)), f = n.filter(u => S.ok[u.id]), px = TUDO.find(u => !S.ok[u.id]) || TUDO[0], c = $('#cont'), dv = venc().length, pr = proxima();
  const e = S.eu, L = itens(), ab = L.filter(i => !i.f), fd = falta(), hj = $('#hoje');
  $('#andam').hidden = !f.length; $('#barrinha').style.width = f.length / n.length * 100 + '%';
  $('#quanto').textContent = `${f.length} de ${n.length} estudados` + (!dv && pr ? `. Próxima revisão: ${quando(pr)}.` : '');
  $('#rev').hidden = !dv || !!e; $('#rev').textContent = `Revisar ${Math.min(dv, 10)} ${dv === 1 ? 'tópico' : 'tópicos'} de hoje`;
  const meu = $('#meu'); meu.hidden = !e; $('#frase').hidden = !!e; $('#montar').hidden = !!e;
  if (e) {
    meu.textContent = ''; const li = (c, x) => { if (x) { const p = document.createElement('p'); p.className = c; p.textContent = x; meu.append(p); } };
    li('conta', fd === null ? '' : fd > 1 ? `Faltam ${fd} dias para o CTM` : fd === 1 ? 'O CTM começa amanhã' : fd === 0 ? 'O CTM começa hoje. Boa missão!' : 'Boa missão!');
    li('', e.missao && (/^miss/i.test(e.missao) ? e.missao : 'Missão ' + e.missao)); li('', e.ctm && 'CTM ' + e.ctm); li('', [e.ala && (/^(ala|ramo)\b/i.test(e.ala) ? e.ala : 'Ala ' + e.ala), e.estaca && (/^(estaca|distrito)\b/i.test(e.estaca) ? e.estaca : 'Estaca ' + e.estaca)].filter(Boolean).join(', '));
    meu.insertAdjacentHTML('beforeend', '<a href="#plano">Editar meu plano</a>');
  }
  hj.hidden = !e || !L.length;
  if (!hj.hidden) hj.innerHTML = `<h2>${ab.length ? `Hoje, cerca de ${ab.reduce((n, i) => n + i.m, 0)} min` : 'Tarefa de hoje feita'}</h2><ul>${L.map(i => `<li><a href="#${i.h}" class="${i.f ? 'f' : ''}"><i aria-hidden="true">${i.f ? '✓' : ''}</i><span><small>${i.s}</small><b>${i.n}</b></span><em>${i.f ? 'Feito' : i.m + ' min'}</em></a></li>`).join('')}</ul>${ab.length ? '' : `<p>${faltam().length ? 'Amanhã tem mais. Se quiser, adiante o próximo passo.' : 'Você estudou tudo. Agora é só revisar quando os tópicos voltarem.'}</p>`}`;
  c.href = '#' + px.id; c.className = 'bt ' + (e ? 'y' : 'cl'); c.textContent = f.length ? 'Continuar: ' + (hab(px) ? px.t : rot(px).toLowerCase()) : 'Começar pelo capítulo 1';
  if (e) { const pp = ab[0] ? ab[0].h : faltam()[0]; c.hidden = !pp; if (pp) { c.href = '#' + pp; c.textContent = ab.length ? (ab.length === L.length ? 'Começar a tarefa de hoje' : 'Continuar a tarefa de hoje') : 'Adiantar o próximo passo'; c.className = 'bt ' + (ab.length ? 'y' : 'cl'); } } else c.hidden = false;
  lista();
}

// ---------- meu plano ----------
const CTMS = ['Brasil (São Paulo)', 'África do Sul', 'Estados Unidos (Provo)', 'Filipinas', 'Gana', 'Inglaterra', 'México', 'Nova Zelândia', 'Peru', 'República Democrática do Congo', 'Tailândia'];
const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
let mins = 15;
function plano() {
  para(); U = null; $('#barra').hidden = true; const e = S.eu || {}; mins = e.min || 15;
  $('#v').innerHTML = `<div class="cab"><div class="w"><a href="#capitulos">‹ Capítulos</a><h1>Meu plano de estudo</h1></div></div><form class="w cx form" id="fp">
  <p class="dica">Ainda não recebeu o chamado? Deixe em branco o que não souber e complete depois.</p>
  <label for="f-dia">Quando começa o CTM?</label><input type="date" id="f-dia" min="${iso(hoje())}">
  <label for="f-ctm">Qual CTM?</label><select id="f-ctm"><option value="">Ainda não sei</option>${CTMS.map(c => `<option>${c}</option>`).join('')}</select>
  <label for="f-missao">Qual missão?</label><input id="f-missao" maxlength="80" autocomplete="off" placeholder="Como está no seu chamado">
  <label for="f-estaca">Sua estaca</label><input id="f-estaca" maxlength="60" autocomplete="off">
  <label for="f-ala">Sua ala</label><input id="f-ala" maxlength="60" autocomplete="off">
  <p class="rot" id="rm">Quanto tempo por dia?</p><div class="op q4" role="group" aria-labelledby="rm">${[10, 15, 20, 30].map(m => `<button type="button" data-min="${m}">${m} min</button>`).join('')}</div>
  <p class="previa" id="previa" aria-live="polite"></p>
  <button class="bt y cheio" type="submit">${S.eu ? 'Salvar' : 'Criar meu plano'}</button>
  <p class="dica">Estes dados ficam só neste aparelho. Ninguém mais vê.</p>${S.eu ? '<button class="volt" type="button" data-apaga>Apagar meus dados</button>' : ''}</form>`;
  for (const k of ['dia', 'ctm', 'missao', 'estaca', 'ala']) $('#f-' + k).value = e[k] || '';
  $('#f-dia').oninput = previa; $('#fp').onsubmit = salvaPlano; previa(); scrollTo(0, 0);
}
function previa() {
  document.querySelectorAll('[data-min]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.min === mins));
  const n = dias(mins), fim = hoje() + n, d = $('#f-dia').value, p = $('#previa'); let x = n ? `Com ${mins} minutos por dia, você termina por volta de ${porExt(fim)}.` : 'Você já estudou tudo. Agora é só revisar.';
  if (d && n) { const r = dataN(d) - hoje(); if (r < 0) x = 'Essa data já passou. Confira o dia.';
    else if (n <= r) x += r - n > 1 ? ` Sobram ${r - n} dias para revisar antes do CTM.` : ' Bem a tempo do CTM.';
    else { const c = [10, 15, 20, 30].find(m => dias(m) <= r); x += c ? ` Para acabar antes do CTM, escolha ${c} minutos.` : ' Não dá para ver tudo antes do CTM, mas cada capítulo já ajuda. O plano segue a ordem do manual.'; } }
  p.textContent = x;
}
function salvaPlano(ev) {
  ev.preventDefault(); const v = k => $('#f-' + k).value.trim(), d = v('dia'); if (d && dataN(d) < hoje()) { previa(); $('#f-dia').focus(); return; }
  const muda = !S.eu || S.eu.min !== mins; S.eu = { dia: d, ctm: v('ctm'), missao: v('missao'), estaca: v('estaca'), ala: v('ala'), min: mins }; dia(muda); salva(); location.hash = 'capitulos';
}
function fimDoDia(seg) {
  para(); $('#barra').hidden = $('.pas').hidden = true; const fd = falta();
  $('#cx').innerHTML = `<div class="fimc"><h2>Tarefa de hoje feita</h2><p>${fd > 1 ? `Faltam ${fd} dias para o CTM. ` : ''}Volte amanhã. Um pouco por dia fixa mais do que tudo de uma vez.</p></div><div class="fimb"><a class="bt y" href="#capitulos">Parar por hoje</a>${seg ? '<button class="bt" type="button" data-seguir>Continuar estudando</button>' : ''}</div>`; scrollTo(0, 0);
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
  const fim = S.eu && itens().length && itens().every(i => i.f);
  const p = TUDO[TUDO.findIndex(x => x.id === U.id) + 1];
  $('#cx').innerHTML = `<div class="fimc"><h2>${hab(U) ? 'Treino feito' : rot(U) + (U.parte.id === 'licoes' && U.n !== '+' ? ' concluída' : ' concluído')}</h2>` + (hab(U) ? '<p>Repita este treino com outra pessoa. Cada repetição fica mais natural.</p>'
    : `<p>Para você não esquecer, estes ${U.p.length} tópicos voltam aos poucos. Quando você lembra, o intervalo aumenta.</p><ul class="agenda">${INT.map((d, k) => `<li><span>${k + 1}ª revisão</span><b>${k ? `${d} dias depois` : 'amanhã'}</b></li>`).join('')}</ul>`) +
    `</div><div class="fimb">${fim ? '<a class="bt y" href="#capitulos">Tarefa de hoje feita. Voltar</a>' : ''}${p ? `<a class="bt ${fim ? '' : 'y'}" href="#${p.id}">Próximo: ${p.t}</a>` : ''}${fim ? '' : '<a class="bt" href="#capitulos">Parar por hoje</a>'}</div>`;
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
    const rest = venc().length, m = proxima(); if (R.l.length && S.hj && S.hj.d === hoje()) { S.hj.rf = true; salva(); }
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
  if ('min' in d) { mins = +d.min; previa(); }
  else if ('apaga' in d) { if (b.textContent !== 'Toque outra vez para apagar') b.textContent = 'Toque outra vez para apagar'; else { S.eu = S.hj = null; salva(); location.hash = 'capitulos'; } }
  else if ('seguir' in d) { $('.pas').hidden = false; mostra(1); }
  else if ('passo' in d) { passo = +d.passo; T = 0; mostra(1); }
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
  else if (passo < 2) { const f = marca(passo); passo++; T = 0; f ? fimDoDia(1) : mostra(1); }
  else { marca(2); S.ok[U.id] = 1; agenda(U, hoje() + 1); salva(); concluido(); }
});
$('#busca').addEventListener('input', lista);

function rota() {
  const h = decodeURIComponent(location.hash.slice(1)), { u, t, p } = le(h), rv = h === 'revisar' || h === 'plano', fora = $('#ini').hidden;
  $('#ini').hidden = !!u || rv; $('#v').hidden = !u && !rv; $('#barra').hidden = !u; $('#man').hidden = !!u || rv;
  if (rv) return h === 'plano' ? plano() : revisar();
  if (!u) { para(); U = null; $('#v').innerHTML = ''; if (PARTES.some(p => p.id === h)) { if (parte !== h) $('#busca').value = ''; parte = h; } inicio(); if (fora) scrollTo(0, 0); return; }
  parte = u.parte.id; U = u; passo = p !== null ? Math.min(2, Math.max(0, p)) : t === null ? 0 : 1; T = t === null || hab(u) ? 0 : Math.max(0, telas(u).findIndex(a => a.t === t));
  monta(); mostra(); scrollTo(0, 0);
}
addEventListener('hashchange', rota); rota();
})();
