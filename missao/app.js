(() => {
const $ = s => document.querySelector(s), K = 'missao-v1', IG = 'https://www.churchofjesuschrist.org';
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default.webp`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;

// ---------- o que a pessoa já fez (só neste aparelho) ----------
let S = { ok: {}, at: {}, nt: {}, rv: {}, fe: {}, eu: null, hj: null, si: {}, gr: {}, en: {}, cp: null };
try { const g = JSON.parse(localStorage.getItem(K) || '{}'); for (const k in S) if (g[k]) S[k] = g[k]; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };

const TODOS = PARTES.flatMap(p => p.u.map(u => ({ ...u, parte: p })));
// ordem do manual: as lições ficam no capítulo 3, e cada treino vem logo depois do capítulo dele
const TUDO = 'cap-1 cap-2 cap-3 licao-1 licao-2 licao-3 licao-4 convite cap-4 orar cap-5 livro cap-6 cap-7 cap-8 cap-9 conversar cap-10 escritura perguntar ouvir testemunho duvidas cap-11 convidar cap-12 cap-13'.split(' ').map(i => TODOS.find(u => u.id === i));
const hab = u => u.parte.id === 'habilidades';
// os livros da estante: cada um tem as suas partes
const MAN = IG + '/study/manual/';
const LIVROS = [
  { t: 'Pregar Meu Evangelho', s: 'O manual principal, com vídeos', c: CAPA, a: 'aulas', p: [['capitulos', 'Capítulos'], ['licoes', 'Lições'], ['habilidades', 'Habilidades']], m: MAN + 'preach-my-gospel-2023?lang=por', d: ['ad242e8196e911eebcd2eeeeac1eaee8a8e560df', '247 páginas, 12,8 MB'] },
  { t: 'Folhetos de ensino', s: 'O que você entrega a quem está ensinando', c: '27b478b1ac28562be191132122967a6117ce0010', p: [['folhetos', '']] },
  { t: 'Padrões Missionários', s: 'Para Discípulos de Jesus Cristo, edição de 2026', c: '013f81265aaf993def49d0a2f1209b84d15c74f5', p: [['padroes', '']], m: MAN + 'missionary-standards-for-disciples-of-jesus-christ-2026?lang=por', d: ['b2fggmq99lr5zy2szvrtihzbepphjoxq1zs7fvn2', '101 páginas, 1,6 MB'] }];
const livro = p => LIVROS.find(l => l.p.some(x => x[0] === p)), nova = u => livro(u.parte.id) !== LIVROS[0];
const GERAL = [...TUDO, ...TODOS.filter(nova)], doLivro = u => nova(u) ? u.parte.u : TUDO;
const ensino = u => ['licoes', 'folhetos'].includes(u.parte.id);
const FOL = { 'licao-1': ['folheto-1'], 'licao-2': ['folheto-2'], 'licao-3': ['folheto-3'], 'licao-4': ['folheto-4', 'folheto-5', 'folheto-6'] };
// folhetos oficiais em PDF: o arquivo vem do site da Igreja, por um endereço nosso, para o celular conseguir baixar
const PDFS = { 'folheto-1': ['a-restauracao', '1,9 MB', 24], 'folheto-2': ['o-plano-de-salvacao', '1,2 MB', 24], 'folheto-3': ['o-evangelho-de-jesus-cristo', '1,4 MB', 24], 'folheto-4': ['a-palavra-de-sabedoria', '2,9 MB', 16], 'folheto-5': ['dizimo-e-ofertas-de-jejum', '2,8 MB', 16], 'folheto-6': ['castidade', '2,9 MB', 16] };
const baixar = (id, t) => { const p = PDFS[id]; return `<a class="bx" href="/missao/pdf/${p[0]}.pdf" download="${p[0]}.pdf"><span><b>${t}</b><small>PDF, ${p[2]} páginas, ${p[1]}</small></span><em>Baixar</em></a>`; };
const onde = '<p class="dica">No iPhone, o PDF fica no app Arquivos. No Android, na pasta Downloads. Depois ele abre sem internet.</p>';
const rot = u => nova(u) ? (u.parte.id === 'folhetos' ? 'Folheto ' : 'Parte ') + u.n : hab(u) ? 'Habilidade' : u.parte.id === 'capitulos' ? 'Capítulo ' + u.n : u.n === '+' ? 'Convite' : 'Lição ' + u.n;
const min = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const mistura = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const le = h => { const m = h.match(/^(.+?)(?:-(t|p|g)(\d+))?$/) || ['', '']; return { u: GERAL.find(x => x.id === m[1]), t: m[2] === 't' ? m[3] - 1 : null, p: m[2] === 'p' ? m[3] - 1 : m[2] === 'g' ? 1 : null, g: m[2] === 'g' ? m[3] - 1 : null }; };

// ---------- revisão espaçada ----------
const hoje = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const INT = [1, 3, 7, 15, 30], quando = n => n === 1 ? 'amanhã' : `em ${n} dias`;
const agenda = (u, d) => { if (!hab(u)) u.p.forEach((_, k) => { const id = `${u.id}-t${k + 1}`; if (!S.rv[id]) S.rv[id] = { n: 0, d }; }); };
const venc = () => Object.keys(S.rv).filter(k => S.rv[k].d <= hoje() && le(k).u);
const proxima = () => { const l = Object.values(S.rv).map(x => x.d - hoje()).filter(x => x > 0); return l.length ? Math.min(...l) : 0; };
GERAL.filter(u => S.ok[u.id]).forEach(u => agenda(u, hoje())); // quem já tinha estudado entra na revisão

// ---------- plano: cada passo de cada página é uma tarefa ----------
GERAL.filter(u => S.ok[u.id]).forEach(u => { S.fe[u.id] = [1, 1, 1]; });
const PASSOS = ['Assista', 'Estude', 'Pratique'];
const grupos = u => hab(u) ? [] : telas(u).filter(a => a.r).map(a => a.r);
const custo = (u, k, g) => Math.max(1, Math.round(g != null ? (grupos(u)[g] || []).length * 2.4 + 1 : k === 0 ? u.v.reduce((n, v) => n + v.s, 0) / 60 : k === 1 ? (hab(u) ? 2 : u.p.length * 2.6) : hab(u) ? (u.x.tempo || 2) : u.x.attr ? 11 : 9));
const feito = id => { const { u, p, g } = le(id); return !!(S.fe[u.id] && S.fe[u.id][p]) || (g !== null && !!(S.gr[u.id] && S.gr[u.id][g])); };
const tarefas = u => ['p1', ...(hab(u) ? ['p2'] : grupos(u).map((_, k) => 'g' + (k + 1))), 'p3'].map(x => `${u.id}-${x}`);
const faltam = () => TUDO.flatMap(tarefas).filter(id => !feito(id));
const preco = id => { const { u, p, g } = le(id); return custo(u, p, g); };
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
const itens = () => { const h = dia(); return h ? [...(h.r ? [{ h: 'revisar', f: h.rf, n: `Revisar ${h.r} ${h.r === 1 ? 'tópico' : 'tópicos'}`, s: 'Revisão', m: Math.ceil(h.r / 2) }] : []), ...h.l.map(id => { const { u, p, g } = le(id), ng = g === null ? 0 : grupos(u).length; return { h: id, f: feito(id), n: u.t, s: `${hab(u) ? 'Treino' : rot(u)} · ${PASSOS[p]}${ng > 1 ? `, parte ${g + 1} de ${ng}` : ''}`, m: preco(id) }; })] : []; };
// marca o passo; devolve true quando ele fecha a tarefa do dia
function marca(k, g) {
  const antes = itens(), tinha = antes.some(i => !i.f); const fe = S.fe[U.id] ??= [0, 0, 0]; if (g == null) fe[k] = 1; else { const x = S.gr[U.id] ??= {}; x[g] = 1; if (grupos(U).every((_, i) => x[i])) fe[1] = 1; } salva();
  const d = itens(); return tinha && d.length > 0 && d.every(i => i.f);
}

// ---------- busca ----------
const lim = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/doutrina e convenios/g, 'd&c').replace(/[–—]/g, '-');
const tem = (t, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (p.length < 4 ? '(?![a-z0-9])' : '')).test(t);
const IDX = GERAL.flatMap(u => (u.p.length ? u.p : [['', '', '']]).map((t, k) => ({ u, t, k, a: lim(u.t + ' ' + t[0]), b: lim([u.t, rot(u), u.i, t[0], t[1], t[2], t[2] ? V[t[2]][0] : ''].join(' ')) })));

let parte = 'capitulos', U = null, passo = 0, T = 0, rel = null, qz = null, cs = null, R = null;
const para = () => { clearInterval(rel); rel = null; solta(); };

// ---------- início ----------
function lista() {
  const q = lim($('#busca').value.trim()), L = $('#lista');
  if (q) {
    const w = q.split(/\s+/).filter(x => x.length > 1 || /\d/.test(x)), n = (x, c) => w.every(y => tem(x[c], y));
    const st = SITS.filter(x => w.every(y => tem(lim([x.n, x.a, x.r].join(' ')), y)));
    const r = IDX.filter(x => n(x, 'b')).sort((a, b) => n(b, 'a') - n(a, 'a')).slice(0, 40);
    const nr = r.length + st.length; $('#it').textContent = nr ? nr + (nr === 1 ? ' resultado' : ' resultados') : 'Nada encontrado. Tente uma palavra só, como “fé” ou “Alma”.';
    L.className = 'lst sf';
    L.innerHTML = st.map(x => `<li><a href="#sit-${x.id}-so"><span><b>${x.a}</b><small>Conversar com ${x.n}</small></span><i aria-hidden="true">›</i></a></li>`).join('') + r.map(x => `<li><a href="#${x.u.id}-t${x.k + 1}"><span><b>${x.t[0] || x.u.t}</b><small>${[hab(x.u) ? x.u.t : rot(x.u), nova(x.u) ? livro(x.u.parte.id).t : '', x.t[2]].filter(Boolean).join(' · ')}</small></span><i aria-hidden="true">›</i></a></li>`).join('');
    return;
  }
  $('#it').textContent = ''; L.innerHTML = '';
}
const aulas = p => TODOS.filter(u => u.parte.id === p);
const linha = (u, k) => `<li><a href="#${u.id}"><img src="${img(u.img, 320)}" alt="" width="112" height="72" ${k > 4 ? 'loading="lazy"' : ''}><span>${hab(u) ? '' : `<small>${rot(u)}</small>`}<b>${u.t}</b></span>${S.ok[u.id] ? '<i class="f" aria-label="estudado">✓</i>' : '<i aria-hidden="true">›</i>'}</a></li>`;
// as entradas da seção, no mesmo formato das entradas de Vídeos
const BLO = [
  ['capitulos', 'pmg', 'Pregar Meu Evangelho', 'O manual, com vídeos', '8cf2143e5eda11edada4eeeeac1e40b49e807b68', 0], ['folhetos', 'fol', 'Folhetos de ensino', 'Com PDF para baixar', '97bde2e7612d11edb9f1eeeeac1e6a22edd8f2cf', 1],
  ['padroes', 'pad', 'Padrões Missionários', 'A vida na missão', 'ad6b5361610b11edb32ceeeeac1ec9296cc88640', 2], ['situacoes', 'pra', 'Praticar uma conversa', '', '11c51808612f11ed8234eeeeac1eb2db566fa240'], ['compartilhar', 'com', 'Minha experiência', 'Conte e convide alguém', '265d44fe612e11ed8812eeeeac1e27abe21e602a']];
const estante = () => { const h = BLO.map(b => { const l = LIVROS[b[5]], a = l ? l.p.flatMap(x => aulas(x[0])) : [], f = a.filter(u => S.ok[u.id]).length, ns = SITS.filter(x => S.si[x.id]).length;
  const s = f ? `${f} de ${a.length} aulas feitas` : b[0] === 'situacoes' ? (ns ? `${ns} de ${SITS.length} praticadas` : `${SITS.length} pessoas para conversar`) : b[3];
  return `<li><a class="${b[1]}" href="#${b[0]}"><span><b>${b[2]}</b><small>${s}</small></span><img src="${img(b[4], 500)}" alt="" width="168" height="124" loading="lazy"></a></li>`; }).join(''); if ($('#est').innerHTML !== h) $('#est').innerHTML = h; };

// ---------- a página de um livro ----------
function abreLivro(p) {
  para(); U = null; parte = p; $('#barra').hidden = true; const l = livro(p), v = $('#v'), m = $('#man'); v.dataset.s = ''; m.hidden = !l.m; if (l.m) m.href = l.m;
  v.innerHTML = `<div class="cab"><div class="w lv"><div><a href="#inicio">‹ Início</a><h1>${l.t}</h1><p>${l.s}</p></div><img src="${img(l.c, 256)}" alt="" width="84" height="108"></div></div><div class="w">` +
    (l.p.length > 1 ? `<nav class="tabs" style="--n:${l.p.length}" aria-label="Partes do livro">${l.p.map(x => `<a href="#${x[0]}" ${x[0] === p ? 'aria-current="page"' : ''}>${x[1]}</a>`).join('')}</nav>` : '') +
    `<ul class="lst">${aulas(p).map(linha).join('')}</ul>` +
    (p === 'folhetos' ? `<h2 class="gu">Guarde no celular</h2>${aulas(p).map(u => baixar(u.id, u.t)).join('')}${onde}` : l.d && p !== 'habilidades' ? `<h2 class="gu">Guarde no celular</h2><a class="bx" href="https://binary-lookup.churchofjesuschrist.org/v1/assets/${l.d[0]}/default/default" target="_blank" rel="noopener"><span><b>${l.t}</b><small>PDF, ${l.d[1]}</small></span><em>Abrir PDF</em></a>` : '') + '</div>';
}
const cartao = (ic, t, d) => `${ic}<span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">›</i>`;
const IC = d => `<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">${d.replace(/<path /, '<path fill="#FFD747" ').replace(/<path d/, '<path fill="none" stroke="#FFFBF3" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d')}</svg>`;
const ICR = IC('<path  d="M24 14A10 10 0 1 1 14 24H24Z"/><path d="M12 24A12 12 0 1 0 16 15M12 11V18H19M24 17V24L29 27"/>'), ICC = IC('<path  d="M19 15L34 24L19 33Z"/><path d="M19 15L34 24L19 33Z"/>');
function inicio() {
  const n = TUDO.filter(u => !hab(u)), f = n.filter(u => S.ok[u.id]), px = GERAL.find(u => !S.ok[u.id] && S.fe[u.id]) || TUDO.find(u => !S.ok[u.id]), dv = venc().length;
  const e = S.eu, L = itens(), ab = L.filter(i => !i.f), fd = falta(), hj = $('#hoje'), meu = $('#meu'), c = $('#cont'), rv = $('#rev'), algo = Object.keys(S.fe).length > 0;
  meu.hidden = !e; $('#montar').hidden = !!e;
  // quem já começou vê primeiro o que é dele
  const cs = $('#cartoes'), est = $('#est'); est.before(cs); cs.hidden = !!e || !algo;
  if (e) {
    const pp = ab[0] ? ab[0].h : faltam()[0], onde = [e.missao && (/^miss/i.test(e.missao) ? e.missao : 'Missão ' + e.missao), e.ctm && 'CTM ' + e.ctm].filter(Boolean).join(' · ');
    const t = fd === null ? 'Meu plano de estudo' : fd > 1 ? `Faltam ${fd} dias para o CTM` : fd === 1 ? 'O CTM começa amanhã' : fd === 0 ? 'O CTM começa hoje. Boa missão!' : 'Boa missão!';
    meu.innerHTML = `<h2>${t}</h2><p class="onde"></p><div class="andam"><div><span style="width:${f.length / n.length * 100}%"></span></div><p>${f.length} de ${n.length} capítulos e lições</p></div>${pp ? `<a class="bt y" id="cont2" href="#${pp}">${ab.length ? (ab.length === L.length ? 'Começar a tarefa de hoje' : 'Continuar a tarefa de hoje') : 'Adiantar o próximo passo'}</a>` : ''}<a class="ed" href="#plano">Editar meu plano</a>`;
    const o = meu.querySelector('.onde'); o.textContent = onde; o.hidden = !onde;
  }
  hj.hidden = !e || !L.length;
  if (!hj.hidden) hj.innerHTML = `<h2>${ab.length ? `Hoje, cerca de ${ab.reduce((n, i) => n + i.m, 0)} min` : 'Tarefa de hoje feita'}</h2><ul>${L.map(i => `<li><a href="#${i.h}" class="${i.f ? 'f' : ''}"><i aria-hidden="true">${i.f ? '✓' : ''}</i><span><small>${i.s}</small><b>${i.n}</b></span><em>${i.f ? 'Feito' : i.m + ' min'}</em></a></li>`).join('')}</ul>${ab.length ? '' : `<p>${faltam().length ? 'Amanhã tem mais. Se quiser, adiante o próximo passo.' : 'Você estudou tudo. Agora é só revisar quando os tópicos voltarem.'}</p>`}`;
  rv.hidden = !dv || !!e; rv.innerHTML = cartao(ICR, `Revisar ${Math.min(dv, 10)} ${dv === 1 ? 'tópico' : 'tópicos'}`, 'Para não esquecer');
  c.hidden = !!e || !algo || !px; if (px) { c.href = '#' + px.id; c.innerHTML = cartao(ICC, 'Continuar', (hab(px) ? '' : rot(px) + ': ') + px.t); }
  estante(); lista();
}

// ---------- meu plano ----------
const CTMS = ['Brasil (São Paulo)', 'África do Sul', 'Estados Unidos (Provo)', 'Filipinas', 'Gana', 'Inglaterra', 'México', 'Nova Zelândia', 'Peru', 'República Democrática do Congo', 'Tailândia'];
const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
let mins = 15, vai = true;
function plano() {
  para(); U = null; $('#barra').hidden = true; const e = S.eu || {}; mins = e.min || 15; vai = !e.est;
  $('#v').innerHTML = `<div class="cab"><div class="w"><a href="#inicio">‹ Início</a><h1>Meu plano de estudo</h1></div></div><form class="w cx form" id="fp">
  <div class="op q2" role="group" aria-label="Para que é o plano"><button type="button" data-vai="1">Vou para a missão</button><button type="button" data-vai="0">Quero estudar mais</button></div>
  <div id="sovai"><p class="dica">Ainda não recebeu o chamado? Deixe em branco o que não souber e complete depois.</p>
  <label for="f-dia">Quando começa o CTM?</label><input type="date" id="f-dia" min="${iso(hoje())}">
  <label for="f-ctm">Qual CTM?</label><select id="f-ctm"><option value="">Ainda não sei</option>${CTMS.map(c => `<option>${c}</option>`).join('')}</select>
  <label for="f-missao">Qual missão?</label><input id="f-missao" maxlength="80" autocomplete="off" placeholder="Como está no seu chamado"></div>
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
  $('#sovai').hidden = !vai; document.querySelectorAll('[data-vai]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.vai === '1') === vai));
  document.querySelectorAll('[data-min]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.min === mins));
  const n = dias(mins), fim = hoje() + n, d = vai ? $('#f-dia').value : '', p = $('#previa'); let x = n ? `Com ${mins} minutos por dia, você termina por volta de ${porExt(fim)}.` : 'Você já estudou tudo. Agora é só revisar.';
  if (d && n) { const r = dataN(d) - hoje(); if (r < 0) x = 'Essa data já passou. Confira o dia.';
    else if (n <= r) x += r - n > 1 ? ` Sobram ${r - n} dias para revisar antes do CTM.` : ' Bem a tempo do CTM.';
    else { const c = [10, 15, 20, 30].find(m => dias(m) <= r); x += c ? ` Para acabar antes do CTM, escolha ${c} minutos.` : ' Não dá para ver tudo antes do CTM, mas cada capítulo já ajuda. O plano segue a ordem do manual.'; } }
  p.textContent = x;
}
function salvaPlano(ev) {
  ev.preventDefault(); const v = k => $('#f-' + k).value.trim(), d = vai ? v('dia') : ''; if (d && dataN(d) < hoje()) { previa(); $('#f-dia').focus(); return; }
  const muda = !S.eu || S.eu.min !== mins; S.eu = { dia: d, ctm: vai ? v('ctm') : '', missao: vai ? v('missao') : '', est: !vai, estaca: v('estaca'), ala: v('ala'), min: mins }; dia(muda); salva(); location.hash = 'inicio';
}
function fimDoDia(seg) {
  para(); $('#barra').hidden = $('.pas').hidden = true; const fd = falta();
  $('#cx').innerHTML = `<div class="fimc"><h2>Tarefa de hoje feita</h2><p>${fd > 1 ? `Faltam ${fd} dias para o CTM. ` : ''}Volte amanhã. Um pouco por dia fixa mais do que tudo de uma vez.</p></div><div class="fimb"><a class="bt y" href="#inicio">Parar por hoje</a>${seg ? '<button class="bt" type="button" data-seguir>Continuar estudando</button>' : ''}</div>`; scrollTo(0, 0);
}

// ---------- telas de estudo ----------
const verso = r => r ? `<p class="vs">${V[r][0]}</p><div class="ac"><a href="${V[r][1]}">${r}</a><button type="button" data-dec="0">Decorar</button></div>` : '';
const ondas = (i, n) => `<div class="ond">${Array.from({ length: n }, (_, k) => `<span class="${k <= i ? 'a' : ''}"></span>`).join('')}<em>${i + 1} de ${n}</em></div>`;
// a cada 2 a 4 tópicos vem uma tela para lembrar sem olhar
function telas(u) {
  const n = u.p.length, q = Math.ceil(n / Math.max(1, Math.round(n / 3))), r = []; let g = [], k = 0;
  u.p.forEach((_, i) => { r.push({ t: i, g: k }); g.push(i); if (g.length === q || i === n - 1) { r.push({ r: g, g: k++ }); g = []; } });
  return r;
}
const prat = u => hab(u) ? ['fim'] : ['caso', 'quiz', ...(u.x.attr ? ['attr'] : []), 'ensina', 'fim'];
const nome = h => { const { u, t } = le(h); return t === null ? (hab(u) ? 'treino “' + u.t + '”' : rot(u).toLowerCase()) : `${u.p[t][0]}, ${rot(u).toLowerCase()}`; };

// ---------- estudo de um tópico: entender, provar, transmitir ----------
// os textos longos chegam depois da tela, ou na hora em que a pessoa entra no estudo
let pedido = null;
const temFundo = () => typeof FUNDO !== 'undefined';
const fundo = () => pedido ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = document.documentElement.dataset.fundo; s.onload = ok; s.onerror = () => { s.remove(); pedido = null; no(); }; document.head.append(s); });
function espera() {
  const u = U, p = passo; $('#cx').innerHTML = '<p class="dica" role="status">Abrindo o estudo…</p>'; $('#barra').hidden = true;
  const vale = () => U === u && passo === p && $('#cx');
  fundo().then(() => { if (vale()) mostra(); }, () => { if (vale()) $('#cx').innerHTML = '<h2>Sem conexão agora</h2><p class="dica">O texto desta aula não chegou. Confira a internet e tente de novo.</p><button class="bt y cheio" type="button" data-tenta>Tentar de novo</button>'; });
}
const F = k => FUNDO[`${U.id}-t${k + 1}`];
const pontos = k => `<ul class="objs">${F(k).K.map(x => `<li>${x}</li>`).join('')}</ul>`;
function estudo(k) {
  const t = U.p[k], f = F(k), lic = ensino(U);
  return `<section class="tp"><h2>${t[0]}</h2>${f.E.map(p => `<p class="e">${p}</p>`).join('')}
    <div class="chave"><strong>Para guardar</strong>${pontos(k)}</div>
    <h3>A escritura principal</h3>${verso(t[2])}
    <h3>${f.S.length > 1 ? 'Mais evidências' : 'Outra evidência'}</h3>${f.S.map(([r, q]) => `<details class="ap"><summary><span><b>${q}</b><small>${r}</small></span></summary><p class="vs">${V[r][0]}</p><a class="lig" href="${V[r][1]}">Ler no site da Igreja</a></details>`).join('')}
    <h3>${lic ? 'Como dizer a alguém' : 'Na prática'}</h3><p class="${lic ? 'diz' : 'e'}">${lic ? `“${f.D}”` : f.D}</p>
    <h3>${lic ? 'Pergunte à pessoa' : 'Para você pensar'}</h3><p class="e">${f.P}</p></section>`;
}
// ---------- ensinar: a pessoa escolhe o tópico, fala e confere ----------
let en = null;
function ensina() {
  const e = $('#ens'), fez = U.p.some((_, k) => S.en[`${U.id}-t${k + 1}`]), pb = $('#prox'); pb.textContent = fez ? 'Próximo' : 'Pular por agora'; pb.className = 'bt' + (fez && en === null ? ' y' : ''); solta(); clearInterval(rel); rel = null;
  if (en === null) {
    e.innerHTML = `<h2>Escolha o que você vai ensinar</h2><p class="dica">Toque em um tópico. Você explica em voz alta e depois confere.</p><div class="esc">${U.p.map((t, k) => `<button type="button" class="o" data-en="${k}"><span>${t[0]}</span>${S.en[`${U.id}-t${k + 1}`] ? '<i class="f" aria-label="já ensinado">✓</i>' : '<i aria-hidden="true">›</i>'}</button>`).join('')}</div>`; return;
  }
  const t = U.p[en], pode = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  e.innerHTML = `<p class="dica" style="margin-top:0">Ensine agora, sem consultar:</p><h2 class="gr" style="margin-top:4px">${t[0]}</h2>
    <ol class="ps"><li><i>1</i><div><b>Explique a ideia</b><span>Com as suas palavras, para quem nunca ouviu falar disso.</span></div></li><li><i>2</i><div><b>Mostre na escritura</b><span>${t[2]}</span></div></li><li><i>3</i><div><b>Faça uma pergunta</b><span>Termine com um convite simples.</span></div></li></ol>
    <div class="crono"><output id="tm">2:00</output><button class="bt b" id="tb" type="button">Treinar 2 minutos</button></div>
    ${pode ? '<button class="bt cheio" style="margin-top:0" type="button" data-grava>Gravar a minha explicação</button><div id="ouvir" aria-live="polite"></div>' : ''}
    <button class="bt y cheio" style="margin-top:12px" type="button" data-enc>Já ensinei, quero conferir</button><button class="volt" type="button" data-en="">Escolher outro tópico</button>`;
  crono(120);
}
function confere(b) {
  S.en[`${U.id}-t${en + 1}`] = 1; salva(); $('#prox').textContent = 'Próximo'; $('#prox').className = 'bt y'; if (G && G.r) G.r.stop(); clearInterval(rel); rel = null;
  const t = U.p[en], d = document.createElement('div'); d.className = 'conf';
  d.innerHTML = `<h2 class="sep">Você falou sobre isto?</h2><p class="dica">Marque o que disse. O que ficar sem marcar é o que vale reler.</p><div class="ck">${F(en).K.map(x => `<button type="button" data-ck aria-pressed="false"><i aria-hidden="true"></i>${x}</button>`).join('')}</div>${verso(t[2])}<div class="fimb"><a class="bt" href="#${U.id}-t${en + 1}">Reler este tópico</a><button class="bt b" type="button" data-en="">Ensinar outro tópico</button></div>`;
  b.nextElementSibling.remove(); b.replaceWith(d); d.scrollIntoView({ block: 'start' }); scrollBy(0, -130);
}

// a lição e o folheto dela, um leva ao outro
const par = () => { const f = FOL[U.id], l = Object.keys(FOL).find(k => FOL[k].includes(U.id)); return f ? `<h2 class="sep">${f.length > 1 ? 'Folhetos desta lição' : 'Folheto desta lição'}</h2>${f.map(i => `<a class="lig" href="#${i}">Estudar: ${le(i).u.t} ›</a>${baixar(i, le(i).u.t)}`).join('')}` : l ? `<h2 class="sep">Guarde no celular</h2>${baixar(U.id, 'Folheto ' + U.t)}${onde}` + `<h2 class="sep">Lição deste folheto</h2><a class="lig" href="#${l}">${rot(le(l).u)}: ${le(l).u.t} ›</a>` : ''; };
function monta() {
  $('#v').innerHTML = `<div class="cab"><div class="foto"><img src="${img(U.img, 800)}" alt="" fetchpriority="high"></div><div class="w"><a href="#${U.parte.id}">‹ ${U.parte.t}</a>${hab(U) ? '' : `<p class="rt">${rot(U)}</p>`}<h1>${U.t}</h1></div></div>
  <div class="pas"><div class="w">${[U.v.length ? 'Assista' : 'Comece', 'Estude', 'Pratique'].map((t, k) => `<button type="button" data-passo="${k}">${t}</button>`).join('')}</div></div><div class="w cx" id="cx"></div>`;
}
function mostra(sobe) {
  para();
  const x = U.x, cx = $('#cx'), pb = $('#prox'), ler = $('#ler'), man = U.l + (U.l.includes('?') ? '' : '?lang=por');
  pb.className = 'bt y'; $('.foto').hidden = passo > 0; $('#barra').hidden = ler.hidden = false;
  document.querySelectorAll('.pas button').forEach((b, k) => k === passo ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  ler.href = man; ler.textContent = hab(U) ? 'Ler no site' : nova(U) ? 'Ler o original' : 'Ler no manual';
  if (passo && !hab(U) && !temFundo()) { espera(); if (sobe) alinha(); return; }
  if (passo === 0) {
    cx.innerHTML = `<div class="obj"><strong>${U.parte.id === 'capitulos' ? 'Seu objetivo' : 'Ideia central'}</strong><p>${U.i}</p></div>` +
      (U.q ? `<div class="pense antes"><strong>${U.v.length ? 'Assista' : 'Estude'} pensando nisto</strong><p>${U.q}</p></div>` : '') +
      U.v.map(v => `<div class="vd"><video controls playsinline preload="none" data-p="${img(v.p, 640)}" src="${mp4(v.h)}"></video><b>${v.t}</b><span>${min(v.s)}</span></div>`).join('') +
      (U.v.length ? '' : `<h2>Nesta aula</h2><ul class="lst sf">${U.p.map((t, k) => `<li><a href="#${U.id}-t${k + 1}"><span><b>${t[0]}</b></span><i aria-hidden="true">›</i></a></li>`).join('')}</ul>`) + par();
    pb.textContent = 'Estudar';
  } else if (passo === 1 && hab(U)) {
    cx.innerHTML = '<h2>Como fazer</h2>' + (U.p.length
      ? `<ol class="ps">${U.p.map((t, k) => `<li><i>${k + 1}</i><div><b>${t[0]}</b><span>${t[1]}</span></div></li>`).join('')}</ol>${U.p.map(t => verso(t[2])).join('')}`
      : `<p class="dica">Pense em uma pergunta melhor antes de ver a sugestão.</p>${PERG.map(p => `<div class="pq"><p class="x">${p[0]}</p><p class="m" hidden>${p[1]}</p><button class="bt" type="button" data-perg>Ver uma pergunta melhor</button></div>`).join('')}`);
    pb.textContent = 'Praticar';
  } else if (passo === 1) {
    const L = telas(U), a = L[T];
    if (a.r) {
      cx.innerHTML = ondas(T, L.length) + `<h2>Lembre sem olhar</h2><p class="dica">Explique em voz alta, com as suas palavras. Depois confira.</p>${a.r.map(i => `<div class="lem"><b>${U.p[i][0]}</b><div hidden>${pontos(i)}<p><strong>${U.p[i][2]}</strong></p></div><button type="button" data-conf>Conferir</button></div>`).join('')}`;
      ler.hidden = true;
    } else {
      const t = U.p[a.t], lg = LIGA[`${U.id}-t${a.t + 1}`];
      cx.innerHTML = ondas(T, L.length) + estudo(a.t) + `${lg ? `<a class="lig" href="#${lg}">Este tema continua em: ${nome(lg)} ›</a>` : ''}`;
      ler.href = /^http/.test(t[3]) ? t[3] : `${man}#${t[3]}`; ler.textContent = 'Ler este tópico';
    }
    if (T) cx.insertAdjacentHTML('beforeend', '<button class="volt" type="button" data-volta>Voltar uma tela</button>');
    pb.textContent = T < L.length - 1 ? 'Próximo' : 'Praticar';
  } else {
    const L = prat(U), a = L[T], seg = hab(U) ? x.tempo || 0 : 0;
    ler.hidden = true;
    cx.innerHTML = (L.length > 1 ? ondas(T, L.length) : '') + (a === 'caso' ? '<div id="cs"></div>' : a === 'quiz' ? '<div class="qz" id="qz"></div>'
      : a === 'attr' ? '<h2>Como estou hoje?</h2><p class="dica">Marque de 1 (nunca) a 5 (sempre). Só você vê.</p><div id="at"></div>'
      : a === 'ensina' ? '<div id="ens"></div>'
      : (hab(U) ? '<h2>Agora é a sua vez</h2>' : '') +
        (seg ? `<div class="crono"><output id="tm">${seg}:00</output><button class="bt b" id="tb" type="button">${seg === 1 ? 'Treinar 1 minuto' : 'Treinar ' + seg + ' minutos'}</button></div>` : '') +
        `${(x => x ? `<a class="sitl" href="#sit-${x.id}-so"><span><b>Use isto com ${x.n}</b><small>${x.r}</small></span><i aria-hidden="true">›</i></a>` : '')(SITS.find(x => x.t[0].startsWith(U.id + '-t')) || SITS.find(x => x.t.some(t => t.startsWith(U.id + '-t'))))}<div class="faz"><strong>Leve para a vida</strong><p>${U.f}</p></div><label class="nota"><b>Minhas anotações</b><textarea id="nota" placeholder="O que você aprendeu e o que vai fazer?"></textarea></label>`);
    if (a === 'caso') { cs = { o: mistura([0, 1, 2]), v: null }; caso(); }
    if (a === 'quiz') { qz = novoQuiz(); quiz(); }
    if (a === 'attr') attr();
    if (a === 'ensina') { en = null; ensina(); }
    if (a === 'fim') { const n = $('#nota'); n.value = S.nt[U.id] || ''; n.oninput = () => { S.nt[U.id] = n.value; salva(); }; if (seg) crono(seg * 60); }
    pb.textContent = T < L.length - 1 ? 'Próximo' : 'Concluir';
  }
  if (passo === 0) capas();
  if (sobe) alinha();
}
const alinha = () => { const c = $('.cab'), y = c.offsetTop + c.offsetHeight - $('.top').offsetHeight + 1; scrollTo(0, y); };
// a capa do vídeo só é baixada quando ele está perto de aparecer
const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.poster = e.target.dataset.p; olho.unobserve(e.target); } }), { rootMargin: '300px' }) : null;
const capas = () => document.querySelectorAll('video[data-p]').forEach(v => olho ? olho.observe(v) : v.poster = v.dataset.p);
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
  const pausa = () => { clearInterval(rel); rel = null; }; let r = tot; const t = $('#tm'), c = $('#tb'), d = () => t.textContent = min(r);
  c.onclick = () => { if (rel) { pausa(); c.textContent = 'Continuar'; return; } if (r <= 0) r = tot; d(); c.textContent = 'Pausar'; const f = Date.now() + r * 1000;
    rel = setInterval(() => { r = Math.max(0, Math.round((f - Date.now()) / 1000)); d(); if (!r) { pausa(); c.textContent = 'Treinar de novo'; } }, 250); };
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
  const dl = doLivro(U), p = dl[dl.findIndex(x => x.id === U.id) + 1], lv = livro(U.parte.id);
  $('#cx').innerHTML = `<div class="fimc"><h2>${hab(U) ? 'Treino feito' : rot(U) + ((U.parte.id === 'licoes' && U.n !== '+') || (nova(U) && U.parte.id !== 'folhetos') ? ' concluída' : ' concluído')}</h2>` + (hab(U) ? '<p>Repita este treino com outra pessoa. Cada repetição fica mais natural.</p>'
    : `<p>Para você não esquecer, estes ${U.p.length} tópicos voltam aos poucos. Quando você lembra, o intervalo aumenta.</p><ul class="agenda">${INT.map((d, k) => `<li><span>${k + 1}ª revisão</span><b>${k ? `${d} dias depois` : 'amanhã'}</b></li>`).join('')}</ul>`) +
    `</div><div class="fimb">${fim ? '<a class="bt y" href="#inicio">Tarefa de hoje feita. Voltar</a>' : ''}${p ? `<a class="bt ${fim ? '' : 'y'}" href="#${p.id}">Próximo: ${p.t}</a>` : `<a class="bt" href="#${lv.p[0][0]}">Ver todas as aulas</a>`}${fim ? '' : '<a class="bt" href="#inicio">Parar por hoje</a>'}<a class="bt" href="#compartilhar-${U.id}">Compartilhar o que aprendi</a></div>`;
  scrollTo(0, 0);
}

// ---------- revisão do dia, com capítulos misturados ----------
function revisar() {
  para(); U = null; R = { l: mistura(venc()).slice(0, 10), k: 0, ab: false, ok: 0 }; $('#barra').hidden = true;
  $('#v').innerHTML = '<div class="cab"><div class="w"><a href="#inicio">‹ Início</a><h1>Revisão de hoje</h1></div></div><div class="w cx" id="cx"></div>'; carta(); scrollTo(0, 0);
}
function carta() {
  const c = $('#cx');
  if (R.k >= R.l.length) {
    const rest = venc().length, m = proxima(); if (R.l.length && S.hj && S.hj.d === hoje()) { S.hj.rf = true; salva(); }
    c.innerHTML = `<div class="fimc"><h2>${R.l.length ? `Você lembrou de ${R.ok} de ${R.l.length}` : 'Nada para revisar hoje'}</h2><p>${rest ? `Ainda ${rest === 1 ? 'há 1 tópico' : `há ${rest} tópicos`} para hoje. Continue agora ou volte mais tarde.` : m ? `A próxima revisão é ${quando(m)}.` : 'Conclua um capítulo, e os tópicos dele aparecem aqui no dia seguinte.'}</p></div><div class="fimb">${rest ? '<button class="bt y" type="button" data-mais>Continuar revisando</button>' : ''}<a class="bt" href="#inicio">Voltar ao início</a></div>`;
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

// ---------- situações: a dupla pratica por ligação, cada um com o seu papel ----------
const mi = x => x.p || 'missionário';
let G = null, sq = 'm';
function solta() { if (typeof CV !== 'undefined') { calaCV(); fimCV(); } $('#v').classList.remove('emcv'); if (!G) return; const g = G; G = null; g.fim = null; try { if (g.r && g.r.state !== 'inactive') g.r.stop(); } catch (e) {} if (g.s) g.s.getTracks().forEach(t => t.stop()); if (g.u) URL.revokeObjectURL(g.u); }
const topo = (v, h, t, s) => `<div class="cab"><div class="w"><a href="#${v}">‹ ${h}</a><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div></div>`;
const apoio = x => `<h2 class="sep">Para usar na conversa</h2>${x.t.map(i => { const { u, t: k } = le(i), t = u.p[k]; return `<details class="ap"><summary><span><b>${t[0]}</b><small>${t[2] || (hab(u) ? 'Treino: ' + u.t : rot(u))}</small></span></summary><p>${t[1]}</p>${t[2] ? `<p class="vs">${V[t[2]][0]}</p>` : ''}</details>`; }).join('')}`;
function situacao(id, papel) {
  para(); U = null; $('#barra').hidden = true; const v = $('#v'), x = SITS.find(s => s.id === id);
  if (!x) {
    const px = SITS.find(s => !S.si[s.id]) || SITS[0];
    v.innerHTML = topo('inicio', 'Início', 'Praticar uma conversa', 'A pessoa fala, e você responde em voz alta.') +
      `<div class="w cx"><a class="bt y" href="#sit-${px.id}-so">Conversar com ${px.n}</a><h2 class="sep">Ou escolha outra pessoa</h2><ul class="lst sf pess">${SITS.map(s => `<li><a href="#sit-${s.id}-so"><span><b>${s.n}</b><small>${s.a}</small></span>${S.si[s.id] ? '<i class="f" aria-label="já praticada">✓</i>' : '<i aria-hidden="true">›</i>'}</a></li>`).join('')}</ul><p class="pe">As pessoas são inventadas para o treino.</p></div>`;
  } else if (!papel) {
    sq = 'm';
    v.innerHTML = topo('situacoes', 'Situações', x.a, `${x.n}, ${x.i} anos`) + `<div class="w cx"><p class="caso">${x.r}</p>
      <h2 class="sep">Praticar com alguém</h2><p class="dica" id="rq">Quem você vai ser?</p><div class="op q2" role="group" aria-labelledby="rq"><button type="button" data-sq="m">O ${mi(x)}</button><button type="button" data-sq="p">${x.n}</button></div>
      <ol class="ps"><li><i>1</i><div><b>Mande o convite</b><span id="conv"></span></div></li><li><i>2</i><div><b>Liguem um para o outro</b><span>Pode ser voz ou vídeo no WhatsApp. Pessoalmente também vale.</span></div></li><li><i>3</i><div><b>Abram os papéis e comecem</b><span>Durante a ligação, volte para esta tela.</span></div></li></ol>
      <div class="fimb"><a class="bt y" id="wa" target="_blank" rel="noopener">Convidar pelo WhatsApp</a><button class="bt" type="button" data-copia>Copiar o link do convite</button><a class="bt b" id="meup"></a></div>
      <h2 class="sep">Praticar sozinho</h2><p class="dica">${x.n} fala, e você responde em voz alta. Dá para gravar e se ouvir.</p><a class="bt cheio" href="#sit-${x.id}-so" style="margin-top:12px">Começar sozinho</a></div>`; convite(x);
  } else if (papel === 'm') {
    v.innerHTML = topo('sit-' + x.id, x.a, 'Você é o ' + mi(x), `Do outro lado está ${x.n}, ${x.i} anos.`) + `<div class="w cx"><p class="caso">${x.c}</p><div class="crono"><output id="tm">5:00</output><button class="bt b" id="tb" type="button">Começar 5 minutos</button></div>
      <h2 class="sep">Seu objetivo</h2><ul class="objs">${x.o.map(o => `<li>${o}</li>`).join('')}</ul>${apoio(x)}<button class="bt y cheio" type="button" data-fims="m">Terminamos a conversa</button></div>`; crono(300);
  } else if (papel === 'p') {
    v.innerHTML = topo('sit-' + x.id, x.a, `Você é ${x.n}`, `Não conte para o ${mi(x)} o que está escrito aqui.`) + `<div class="w cx"><p class="caso">${x.s}</p>
      <h2 class="sep">Diga, uma de cada vez</h2><ol class="ps">${x.f.map((f, k) => `<li><i>${k + 1}</i><div><b>“${f}”</b></div></li>`).join('')}</ol><p class="dica">Pode mudar as palavras e a ordem. Deixe o ${mi(x)} responder antes de seguir.</p>
      <div class="pense antes" style="margin-top:20px"><strong>Só conte se ele perguntar</strong><p>${x.q}</p></div><h2 class="sep">Como reagir</h2><p>${x.z}</p><button class="bt y cheio" type="button" data-fims="p">Terminamos a conversa</button></div>`;
  } else conversa(x);
  v.dataset.s = id || ''; scrollTo(0, 0);
}
function convite(x) {
  const o = sq === 'm' ? 'p' : 'm', ln = `${location.href.split('#')[0]}#sit-${x.id}-${o}`, eu = sq === 'm' ? 'o ' + mi(x) : x.n, tu = o === 'm' ? 'o ' + mi(x) : x.n;
  document.querySelectorAll('[data-sq]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sq === sq));
  $('#conv').textContent = `O link já abre no papel da outra pessoa: ${tu}.`;
  $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(`Oi! Vamos praticar uma conversa missionária? Eu vou ser ${eu}, e você vai ser ${tu}. Leia o seu papel neste link e me ligue por aqui quando estiver pronto:\n${ln}`);
  $('#meup').href = `#sit-${x.id}-${sq}`; $('#meup').textContent = sq === 'm' ? 'Abrir o meu papel: ' + mi(x) : `Abrir o meu papel: ${x.n}`; $('[data-copia]').dataset.copia = ln;
}
// ---------- conversar sozinho: a pessoa fala, você responde, e ela continua ----------
let CV = null;
const ela = x => /a$/.test(x.n);
function fimCV() { if (!CV) return; const c = CV; CV = null; clearTimeout(c.tm); clearInterval(c.rg); c.v.forEach(u => u && URL.revokeObjectURL(u)); try { if (c.r && c.r.state !== 'inactive') { c.r.onstop = null; c.r.stop(); } } catch (e) {} if (c.s) c.s.getTracks().forEach(t => t.stop()); }
function conversa(x) {
  fimCV(); CV = { x, k: 0, v: [], d: [], s: null, r: null, mic: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) };
  $('#v').innerHTML = `<div class="cab"><div class="w"><a href="#situacoes">‹ Pessoas</a><h1>${x.n}</h1><p>${x.r}</p></div></div><div class="w cv" id="fio" aria-live="polite"></div><div class="pebar" id="cvb"><div class="w"></div></div>`; $('#v').classList.add('emcv'); diz();
}
const desce = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
const barraCV = h => { $('#cvb .w').innerHTML = h; };
function diz() {
  const c = CV, f = $('#fio'); barraCV(`<p class="esp2">${c.x.n} está falando…</p>`);
  f.insertAdjacentHTML('beforeend', '<div class="fl dig" aria-hidden="true"><i></i><i></i><i></i></div>'); if (c.k) desce();
  c.tm = setTimeout(() => { if (CV !== c) return; f.lastElementChild.remove(); f.insertAdjacentHTML('beforeend', `<p class="fl"><span class="so">${c.x.n} diz: </span>${c.x.f[c.k]}</p>`); vez(); if (c.k) desce(); }, c.k ? 1300 : 700);
}
function vez() {
  const c = CV; barraCV(`<button class="bt" type="button" data-cv="ideia">Me ajude</button><button class="bt y" type="button" data-cv="${c.mic ? 'fala' : 'pronto'}">${c.mic ? '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Responder' : 'Já respondi'}</button>`);
}
function respondeu(u, s) {
  const c = CV; c.v[c.k] = u; c.d[c.k] = s; const id = $('#fio .ideia'); if (id) id.remove();
  $('#fio').insertAdjacentHTML('beforeend', u ? `<button class="fl eu" type="button" data-ouve="${c.k}"><i aria-hidden="true">▶</i>Você respondeu <span>${min(s)}</span></button>` : '<p class="fl eu">Você respondeu</p>');
  if (++c.k < c.x.f.length) diz(); else { barraCV('<p class="esp2">Fim da conversa</p>'); desce(); c.tm = setTimeout(() => CV === c && fimCo(), 900); }
}
async function falaCV() {
  const c = CV; let m = '';
  if (!c.s) { barraCV('<p class="esp2">Libere o microfone para falar</p>'); try { c.s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { c.mic = false; m = 'Sem microfone, tudo bem: responda em voz alta e toque em “Já respondi”.'; } }
  if (CV !== c) { if (c.s) c.s.getTracks().forEach(t => t.stop()); return; }
  if (!c.mic) { vez(); $('#fio').insertAdjacentHTML('beforeend', `<p class="dica avm">${m}</p>`); desce(); return; }
  calaCV(); const p = [], t0 = Date.now(), r = c.r = new MediaRecorder(c.s);
  r.ondataavailable = e => p.push(e.data);
  r.onstop = () => { clearInterval(c.rg); if (CV !== c) return; c.r = null; respondeu(URL.createObjectURL(new Blob(p, { type: r.mimeType })), Math.max(1, Math.round((Date.now() - t0) / 1000))); };
  r.start(); barraCV('<button class="bt gr1 cv1" type="button" data-cv="para"><i aria-hidden="true"></i>Terminei de falar <output>0:00</output></button>');
  c.rg = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000), o = $('#cvb output'); if (o) o.textContent = min(s); if (s >= 180 && c.r) c.r.stop(); }, 500);
}
let som = null;
const calaCV = () => { if (som) { som.pause(); som = null; } document.querySelectorAll('[data-ouve] i').forEach(i => i.textContent = '▶'); };
function ouveCV(b) { const i = b.querySelector('i'), toca = i.textContent === '▶'; calaCV(); if (!toca) return; som = new Audio(CV.v[b.dataset.ouve]); i.textContent = '❚❚'; som.onended = calaCV; som.play().catch(calaCV); }
function toqueCV(a) {
  const c = CV;
  if (a === 'fala') falaCV(); else if (a === 'para') { if (c.r) c.r.stop(); } else if (a === 'pronto') { document.querySelectorAll('.avm').forEach(e => e.remove()); respondeu('', 0); }
  else if (a === 'ideia' && !$('#fio .ideia')) { $('#fio').insertAdjacentHTML('beforeend', `<div class="ideia"><strong>Você pode dizer</strong><p>${IDEIAS[c.x.id][c.k]}</p></div>`); desce(); }
}
function fimCo() {
  const c = CV, x = c.x; calaCV(); if (c.s) { c.s.getTracks().forEach(t => t.stop()); c.s = null; } S.si[x.id] = 1; salva();
  const px = SITS.find(s => !S.si[s.id]) || SITS[(SITS.indexOf(x) + 1) % SITS.length];
  $('#v').classList.remove('emcv');
  $('#v').innerHTML = topo('situacoes', 'Pessoas', `Você conversou com ${x.n}`) + `<div class="w cx"><div class="chave" style="margin-top:0"><strong>O que ${ela(x) ? 'ela' : 'ele'} tinha no coração</strong><p>${SEGREDO[x.id]}</p></div>
    <h2 class="sep">Compare as respostas</h2>${x.f.map((f, k) => `<div class="cmp"><b>“${f}”</b>${c.v[k] ? `<button class="fl eu" type="button" data-ouve="${k}"><i aria-hidden="true">▶</i>Ouvir a sua resposta <span>${min(c.d[k])}</span></button>` : ''}<small>Um jeito de responder</small><p>${IDEIAS[x.id][k]}</p></div>`).join('')}
    <div class="fimb"><a class="bt y" href="#sit-${px.id}-so">Conversar com ${px.n}</a><button class="bt" type="button" data-cv2>Repetir com ${x.n}</button><a class="bt" href="#sit-${x.id}">Praticar com um amigo</a></div><p class="dica">As gravações somem quando você sai desta tela.</p></div>`; scrollTo(0, 0);
}
async function grava(b) {
  if (G && G.r) { G.r.stop(); return; }
  if (G) solta(); const g = G = {}, o = $('#ouvir'); o.innerHTML = '';
  try { g.s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { if (G === g) G = null; if (o.isConnected) o.innerHTML = '<p class="dica">O microfone não foi liberado. Você pode treinar sem gravar.</p>'; return; }
  if (G !== g) { g.s.getTracks().forEach(t => t.stop()); return; }
  const p = []; g.r = new MediaRecorder(g.s); g.r.ondataavailable = e => p.push(e.data);
  g.fim = () => { g.s.getTracks().forEach(t => t.stop()); const tipo = g.r.mimeType; g.r = null; g.u = URL.createObjectURL(new Blob(p, { type: tipo })); b.textContent = 'Gravar de novo'; b.classList.remove('gr1');
    o.innerHTML = `<audio controls src="${g.u}"></audio><p class="dica">${U ? 'Ouça e pense: ficou claro para quem nunca ouviu falar disso?' : 'Ouça e pense: você respondeu ao que a pessoa sente?'} A gravação some quando você sai desta tela.</p>`; };
  g.r.onstop = () => g.fim && g.fim(); g.r.start(); b.textContent = 'Parar a gravação'; b.classList.add('gr1');
}
const CHECA = ['Ouvi antes de ensinar', 'Fiz perguntas sobre o que a pessoa sente', 'Usei uma escritura', 'Prestei testemunho com palavras simples', 'Fiz um convite claro'];
const DEVO = ['Em que momento você se sentiu ouvido?', 'O que ajudou você a se abrir?', 'O que ficou confuso ou pareceu pressa?', 'Você aceitaria outra visita? Por quê?'];
function fimSit(x, k) {
  para(); S.si[x.id] = 1; salva(); const px = SITS[(SITS.indexOf(x) + 1) % SITS.length], ot = k === 'm' ? 'p' : 'm';
  $('#v').innerHTML = topo('situacoes', 'Situações', k === 'p' ? 'Agora ajude o ' + mi(x) : 'Como foi?', x.a) + `<div class="w cx">` +
    (k === 'p' ? `<p class="dica" style="margin-top:0">Ainda na ligação, responda em voz alta. Comece pelo que foi bom.</p><ol class="ps">${DEVO.map((d, i) => `<li><i>${i + 1}</i><div><b>${d}</b></div></li>`).join('')}</ol>`
      : `<p class="dica" style="margin-top:0">${k === 'm' ? 'Ouça primeiro o que a outra pessoa sentiu. Depois marque' : 'Marque'} o que você fez.</p><div class="ck">${CHECA.map(c => `<button type="button" data-ck aria-pressed="false"><i aria-hidden="true"></i>${c}</button>`).join('')}</div>`) +
    `<h2 class="sep">Um bom caminho</h2><p class="cam">${x.w}</p><p class="dica">Não existe resposta única. O Espírito guia cada conversa.</p>
    <div class="fimb">${k === 'so' ? `<a class="bt y" href="#sit-${x.id}">Agora com outra pessoa</a>` : `<a class="bt y" href="#sit-${x.id}-${ot}">Trocar os papéis</a>`}<a class="bt" href="#sit-${px.id}">Próxima situação: ${px.n}</a><a class="bt" href="#compartilhar-experiencia">Compartilhar a minha experiência</a></div></div>`; scrollTo(0, 0);
}
function toqueSit(b, d) {
  const x = SITS.find(s => s.id === $('#v').dataset.s); if (!x) return false;
  if ('sq' in d) { sq = d.sq; convite(x); }
  else if ('copia' in d) { const ok = () => b.textContent = 'Link copiado', nao = () => prompt('Copie o link:', d.copia); navigator.clipboard ? navigator.clipboard.writeText(d.copia).then(ok, nao) : nao(); }
  else if ('cv' in d) toqueCV(d.cv);
  else if ('ouve' in d) ouveCV(b);
  else if ('cv2' in d) { conversa(x); scrollTo(0, 0); }
  else if ('fims' in d) fimSit(x, d.fims);
  else return false;
  return true;
}

// ---------- compartilhar: vira um cartão para o status e o Instagram ----------
const CPT = { ap: 'O que eu aprendi', pr: 'Meu progresso', ex: 'Minha experiência' };
const CPI = { ap: ['Eu não sabia que ', 'Agora consigo explicar ', 'Este versículo me ensinou que '], pr: ['Estou me preparando porque ', 'O que mais mudou em mim foi '], ex: ['Senti o Espírito quando ', 'Pratiquei com um amigo e ', 'Tive coragem de '] };
let C = null, cpb = null, cpt = 0;
const nums = () => [[GERAL.filter(u => !hab(u) && S.ok[u.id]).length, 'aula estudada', 'aulas estudadas'], [Object.keys(S.en).length, 'tópico que já ensinei', 'tópicos que já ensinei'], [Object.keys(S.si).length, 'conversa praticada', 'conversas praticadas']].filter(x => x[0]);
const quem = () => { const n = C.n.trim(); return C.q === 'm' ? (n ? n + ', membro' : 'Membro da Igreja') : (C.q === 'e' ? 'Élder' : 'Síster') + (n ? ' ' + n : ' em preparação'); };
const aqui = () => location.href.split('#')[0].split('?')[0];
function compartilhar(x) {
  para(); U = null; $('#barra').hidden = true; $('#v').dataset.s = '';
  C = Object.assign({ q: 'e', n: '', t: 'ap', k: '', f: 's', tx: {} }, S.cp || {}); C.tx = { ap: '', pr: '', ex: '', ...C.tx };
  if (x === 'experiencia') C.t = 'ex';
  else if (x) { const { u, t } = le(x); if (u && !hab(u)) { C.t = 'ap'; C.k = `${u.id}-t${(t || 0) + 1}`; } else if (u) C.t = 'ex'; }
  $('#v').innerHTML = topo('inicio', 'Início', 'Compartilhe a sua experiência', 'O que você viveu pode ser o motivo de outra pessoa começar.') + `<div class="w cx form">
    <p class="rot" id="c1" style="margin-top:0">Quem é você?</p><div class="op q3" role="group" aria-labelledby="c1"><button type="button" data-cq="e">Élder</button><button type="button" data-cq="s">Síster</button><button type="button" data-cq="m">Membro</button></div>
    <label for="cn">Seu primeiro nome, se quiser</label><input id="cn" maxlength="24" autocomplete="given-name">
    <p class="rot" id="c2">O que você quer mostrar?</p><div class="cpo" role="group" aria-labelledby="c2">${[['ap', 'O que eu aprendi', 'Uma verdade que marcou você'], ['pr', 'Meu progresso', 'O quanto você já caminhou'], ['ex', 'Minha experiência', 'Algo que aconteceu enquanto estudava ou praticava']].map(o => `<button type="button" class="o" data-ct="${o[0]}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</div>
    <div id="cpc"></div>
    <h2 class="sep">Seu cartão</h2><div class="op q2" role="group" aria-label="Formato"><button type="button" data-cf="s">Status e Stories</button><button type="button" data-cf="f">Feed</button></div>
    <canvas id="cv" role="img"></canvas>
    <div class="fimb"><button class="bt y" type="button" data-cs2>Compartilhar</button><button class="bt" type="button" data-cb>Salvar a imagem</button><a class="bt" id="cw" target="_blank" rel="noopener">Mandar só o texto no WhatsApp</a></div>
    <p class="dica" id="cmsg" aria-live="polite">Nada é publicado sozinho. Você escolhe para quem mandar. Não coloque o nome nem a história de outra pessoa sem pedir a ela.</p></div>`;
  $('#cn').value = C.n; $('#cn').oninput = e => { C.n = e.target.value; pinta(); };
  campos(); scrollTo(0, 0);
}
function campos() {
  document.querySelectorAll('[data-cq]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cq === C.q));
  document.querySelectorAll('[data-ct]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ct === C.t));
  document.querySelectorAll('[data-cf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cf === C.f));
  const N = nums(), T = GERAL.filter(u => !hab(u));
  $('#cpc').innerHTML = (C.t === 'ap' ? `<label for="ck">Sobre qual tópico?</label><select id="ck"><option value="">Escolher um tópico</option>${T.map(u => `<optgroup label="${nova(u) ? livro(u.parte.id).t + ', ' + rot(u).toLowerCase() : rot(u)}: ${u.t}">${u.p.map((t, k) => `<option value="${u.id}-t${k + 1}">${t[0]}</option>`).join('')}</optgroup>`).join('')}</select>` : '') +
    (C.t === 'pr' ? `<p class="previa">${N.length ? 'O cartão já leva: ' + N.map(x => `${x[0]} ${x[0] === 1 ? x[1] : x[2]}`).join(', ') + '.' : 'Você ainda não concluiu nenhuma aula. O cartão vai dizer que você começou agora.'}</p>` : '') +
    `<label for="cx2">${{ ap: 'O que você aprendeu?', pr: 'Quer dizer algo mais?', ex: 'O que aconteceu?' }[C.t]}</label><textarea id="cx2" maxlength="260" rows="4"></textarea><p class="dica" id="cnt"></p>
    <p class="dica">Não sabe como começar? Toque em uma frase:</p><div class="ini">${CPI[C.t].map(i => `<button type="button" data-ci="${i}">${i.trim()}…</button>`).join('')}</div>`;
  if ($('#ck')) { $('#ck').value = C.k; $('#ck').onchange = e => { C.k = e.target.value; pinta(); }; }
  const x = $('#cx2'); x.value = C.tx[C.t]; x.oninput = () => { C.tx[C.t] = x.value; pinta(); }; pinta();
}
const cptop = () => { const { u, t } = le(C.k || ''); return C.t === 'ap' && u && t !== null && u.p[t] ? u.p[t] : null; };
function cpTexto() {
  const t = cptop(), N = nums(), tx = C.tx[C.t].trim();
  return [`${CPT[C.t]}${t ? ': ' + t[0] : ''}`, C.t === 'pr' && N.length ? N.map(x => `${x[0]} ${x[0] === 1 ? x[1] : x[2]}`).join(', ') + '.' : '', tx, t ? t[2] : '', `${quem()}\nEstou estudando aqui o Pregar Meu Evangelho e outros materiais da missão, com vídeos e prática. Comece também:\n${aqui()}`].filter(Boolean).join('\n\n');
}
function pinta() {
  $('#cnt').textContent = `${C.tx[C.t].length} de 260`; $('#cw').href = 'https://wa.me/?text=' + encodeURIComponent(cpTexto()); S.cp = C; salva();
  clearTimeout(cpt); cpb = null; cpt = setTimeout(desenha, 120);
}
const logo = new Image();
async function desenha() {
  const cv = $('#cv'); if (!cv) return;
  if (!logo.src) logo.src = '/missao/logo.webp';
  try { await Promise.all([document.fonts.load('600 60px Spectral'), document.fonts.load('700 30px Inter'), document.fonts.load('400 30px Inter'), logo.decode()]); } catch (e) {}
  if (!cv.isConnected) return;
  const W = 1080, H = C.f === 's' ? 1920 : 1350, M = 96, g = cv.getContext('2d'), st = C.f === 's', t = cptop(), N = C.t === 'pr' ? nums() : [], tx = C.tx[C.t].trim();
  cv.width = W; cv.height = H; cv.setAttribute('aria-label', 'Cartão: ' + cpTexto());
  const se = (p, z) => g.font = `${p} ${z}px Spectral, Georgia, serif`, sa = (p, z) => g.font = `${p} ${z}px Inter, Arial, sans-serif`;
  const quebra = (s, w) => { const L = []; for (const par of s.split('\n')) { let l = ''; for (let p of par.split(/\s+/)) { while (g.measureText(p).width > w) { let c = p.length - 1; while (g.measureText(p.slice(0, c)).width > w) c--; if (l) L.push(l); l = ''; L.push(p.slice(0, c)); p = p.slice(c); } const n = l ? l + ' ' + p : p; if (g.measureText(n).width > w) { L.push(l); l = p; } else l = n; } L.push(l); } return L; };
  const bloco = (L, y, a) => { for (const l of L) { g.fillText(l, M, y); y += a; } return y; };
  g.textBaseline = 'top'; g.fillStyle = '#0C557B'; g.fillRect(0, 0, W, H);
  // rodapé creme com a marca e o endereço
  const rb = st ? 330 : 236, ry = H - rb; g.fillStyle = '#FFFBF3'; g.fillRect(0, ry, W, rb);
  const lg = st ? 132 : 116, ly = ry + 52; if (logo.complete && logo.naturalWidth) g.drawImage(logo, M, ly, lg, lg);
  g.fillStyle = '#2A3A41'; se(600, 46); g.fillText('Estude você também', M + lg + 32, ly + 8); g.fillStyle = '#0C557B'; let e = aqui().replace(/^https?:\/\/(www\.)?/, '').replace(/\/(index\.html)?$/, ''), z = 32; do sa(700, z--); while (g.measureText(e).width > W - M * 2 - lg - 32); g.fillText(e, M + lg + 32, ly + 72);
  // conteúdo
  let y = st ? 250 : 92; g.fillStyle = '#FFD747'; sa(700, 38); g.fillText(CPT[C.t], M, y); y += 74;
  const fim = ry - 170;
  if (t) { g.fillStyle = '#fff'; se(600, st ? 60 : 52); y = bloco(quebra(t[0], W - M * 2), y, st ? 70 : 62) + 34; }
  if (C.t === 'pr') {
    const a = st ? 172 : 128; if (N.length) for (const n of N) { g.fillStyle = '#fff'; se(600, st ? 150 : 112); g.fillText(n[0], M, y); const w = g.measureText(n[0]).width; sa(400, 38); const L = quebra(n[0] === 1 ? n[1] : n[2], W - M * 2 - w - 34); L.forEach((l, i) => g.fillText(l, M + w + 34, y + (st ? 88 : 66) - L.length * 23 + i * 46)); y += a; }
    else { g.fillStyle = '#fff'; se(600, 92); y = bloco(quebra('Comecei a estudar o Pregar Meu Evangelho', W - M * 2), y, 104); } y += 36;
  }
  const corpo = tx || (C.t === 'pr' ? '' : C.t === 'ap' ? 'Escreva o que você aprendeu, e o texto aparece aqui.' : 'Conte o que aconteceu, e o texto aparece aqui.');
  if (corpo) { const h = fim - y - (t ? 70 : 0); let q = t || C.t === 'pr' ? 64 : 80, L; do { se(400, q); L = quebra(tx ? `“${corpo}”` : corpo, W - M * 2); } while (L.length * q * 1.3 > h && (q -= 2) > 28); g.fillStyle = tx ? '#fff' : '#C9DDE6'; y = bloco(L, y, q * 1.3) + 26; if (t) { g.fillStyle = '#FFD747'; sa(700, 36); g.fillText(t[2], M, y); } }
  g.fillStyle = '#fff'; sa(700, 40); g.fillText(quem(), M, ry - 104);
  const m = C.f; cv.toBlob(b => { if (b && m === C.f) cpb = new File([b], 'minha-experiencia.png', { type: 'image/png' }); }, 'image/png');
}
function toqueCp(b, d) {
  if ('cq' in d) { C.q = d.cq; campos(); }
  else if ('ct' in d) { C.t = d.ct; campos(); }
  else if ('cf' in d) { C.f = d.cf; campos(); }
  else if ('ci' in d) { const x = $('#cx2'); x.value = C.tx[C.t] = d.ci; pinta(); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }
  else if ('cs2' in d || 'cb' in d) {
    const m = x => $('#cmsg').textContent = x;
    if (C.t !== 'pr' && !C.tx[C.t].trim()) { m('Escreva algumas palavras antes de compartilhar.'); $('#cx2').focus(); return true; }
    if (!cpb) { m('Preparando a imagem. Toque outra vez.'); return true; }
    const baixa = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(cpb); a.download = cpb.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); m('Imagem salva. Agora é só postar no status ou no Instagram.'); };
    if ('cs2' in d && navigator.canShare && navigator.canShare({ files: [cpb] })) navigator.share({ files: [cpb], text: cpTexto() }).then(() => m('Compartilhado. Obrigado por ajudar outra pessoa a começar.'), e => { if (e.name !== 'AbortError') baixa(); });
    else baixa();
  } else return false;
  return true;
}

// ---------- toques ----------
$('#v').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (toqueCp(b, d)) return;
  if ('en' in d) { en = d.en === '' ? null : +d.en; ensina(); const c = $('.cab'), y = c.offsetTop + c.offsetHeight - $('.top').offsetHeight + 1; if (scrollY > y) scrollTo(0, y); return; }
  if ('tenta' in d) return mostra();
  if ('enc' in d) return confere(b);
  if ('ck' in d) return b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  if ('grava' in d) return void grava(b);
  if ('vai' in d) { vai = d.vai === '1'; previa(); }
  else if (toqueSit(b, d)) return;
  else if ('min' in d) { mins = +d.min; previa(); }
  else if ('apaga' in d) { if (b.textContent !== 'Toque outra vez para apagar') b.textContent = 'Toque outra vez para apagar'; else { S.eu = S.hj = S.cp = null; salva(); location.hash = 'inicio'; } }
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
  if (passo === 1 && !hab(U) && telas(U)[T].r) { const f = marca(1, telas(U)[T].g); if (T < n - 1) T++; else { passo = 2; T = 0; } f ? fimDoDia(1) : mostra(1); }
  else if (T < n - 1) { T++; mostra(1); }
  else if (passo < 2) { const f = marca(passo); passo++; T = 0; f ? fimDoDia(1) : mostra(1); }
  else { marca(2); S.ok[U.id] = 1; agenda(U, hoje() + 1); salva(); concluido(); }
});
$('#busca').addEventListener('input', lista);

function rota() {
  const h = decodeURIComponent(location.hash.slice(1)), { u, t, p, g } = le(h), sm = h.match(/^(?:situacoes|sit-([a-z]+)(?:-(m|p|so))?)$/), cm = h.match(/^compartilhar(?:-(.+))?$/), lv = livro(h), rv = h === 'revisar' || h === 'plano' || !!sm || !!cm || !!lv, fora = $('#ini').hidden;
  $('#ini').hidden = !!u || rv; $('#v').hidden = !u && !rv; $('#barra').hidden = !u; $('#man').hidden = true;
  const casa = !u && !rv, lx = u ? livro(u.parte.id) : lv, H = document.documentElement; H.classList.toggle('em-casa', casa); H.classList.toggle('menu-on', casa || !!lv);
  H.dataset.c = lx ? ['pmg', 'fol', 'pad'][LIVROS.indexOf(lx)] : '';
  if (lv) { const troca = parte !== h && livro(parte) === lv && $('.lv') && !$('#v').hidden, y = scrollY; abreLivro(h); return scrollTo(0, troca ? y : 0); }
  if (cm) return compartilhar(cm[1]);
  if (sm) return situacao(sm[1], sm[2]);
  if (rv) return h === 'plano' ? plano() : revisar();
  if (!u) { para(); U = null; $('#v').innerHTML = ''; inicio(); if (fora) scrollTo(0, 0); return; }
  parte = u.parte.id; U = u; passo = p !== null ? Math.min(2, Math.max(0, p)) : t === null ? 0 : 1; T = hab(u) || (t === null && g === null) ? 0 : Math.max(0, telas(u).findIndex(a => t !== null ? a.t === t : a.g === g));
  monta(); mostra(); scrollTo(0, 0);
}
document.documentElement.classList.remove('esp'); addEventListener('hashchange', rota); rota();
const depois = () => (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => fundo().catch(() => {}));
if (document.readyState === 'complete') depois(); else addEventListener('load', depois);
})();
