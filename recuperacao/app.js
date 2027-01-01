(() => {
const $ = s => document.querySelector(s), K = 'recuperacao-v3', v = $('#v');
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default.webp`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;
const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let atual = 1, antes = '#inicio', aqui = '#inicio', S = { nt: {}, ac: {}, pos: {}, ent: {}, ok: {}, u: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
const P = PASSOS.map((p, i) => ({ n: i + 1, t: p[0], s: p[1], u: MAN + p[2] + '?lang=por', f: p[3], a: p[4], v: p[5], d: p[6] }));
const C = n => n === 1 ? P1 : MAIS[n];
const perg = n => C(n).refletir.flatMap((r, i) => r.q.map((q, j) => ({ r, q, k: (n === 1 ? '1b' : n) + '-' + i + '-' + j })));
const REU = 'https://addictionrecovery.churchofjesuschrist.org/?lang=por';
const SETA = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>', VISTO = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.8 3.8 7.2-8"/></svg>';
const fora = 'target="_blank" rel="noopener"';
const video = p => `<figure class="vd"><video controls playsinline preload="none" poster="${img(p.n === 7 ? p.f : p.v, 640)}" src="${mp4(p.v)}"></video><figcaption>Vídeo oficial, ${p.d}</figcaption></figure>`;
const frase = f => `<blockquote class="fr"><p>“${/^[a-zà-ú]/.test(f[0]) ? "(…) " : ""}${f[0]}”</p><cite>${f[1]}. <span>${f[2]}</span></cite></blockquote>`;
const verso = x => `<blockquote class="fr"><p>“${x[0]}”</p><cite><a href="${ESC(x[2])}" ${fora}>${x[1]}</a></cite></blockquote>`;
const cab = (p, volta = '#passos') => `<div class="foto"><img src="${img(p.f, 800)}" alt="${p.a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="${volta}">${SETA}Os 12 passos</a><h1>${p.t}</h1><p>${p.n}º passo: ${p.s[0].toLowerCase() + p.s.slice(1)}</p></div></div>`;
const MANUAL = MAN.slice(0, -1) + '?lang=por';
const resumo = x => `<section class="res"><h2>Em resumo</h2>${Array.isArray(x) ? `<ul>${x.map(y => `<li>${y}</li>`).join('')}</ul>` : `<p>${x}</p>`}</section>`;
// convite para falar com o líder: aparece na entrada, em todas as partes dos passos, na família e na sala
const comLider = (t, x, b = 'Falar com um líder') => `<section class="ld"><h2>${t}</h2><p class="e">${x}</p><a class="bt" href="#lider">${b}</a></section>`;
const barra = (a, b) => { const el = $('#barra'); el.hidden = !b; document.documentElement.classList.toggle('com-barra', !!b); if (b) el.firstElementChild.innerHTML = (a || '') + b; };

// ---------- progresso (só neste aparelho) ----------
const ABAS = [['assistir', 'Assistir'], ['entender', 'Entender'], ['agir', 'Agir'], ['refletir', 'Refletir']];
const feitas = n => ABAS.filter(x => S.ok[n + x[0]]).length;
const partes = n => { const f = feitas(n); return !f ? '' : f === 4 ? '<strong class="pt">'+VISTO+'Concluído</strong>' : `<strong class="pt">${f} de 4 partes</strong>`; };
const marca = k => { if (!S.ok[k]) { S.ok[k] = 1; salva(); } };
function casa() {
  // próxima parte a estudar: a última aberta ou, se ela já foi feita, a seguinte que falta
  let [n, t] = S.u || [0, 0], c = '';
  if (n) {
    const ordem = P.flatMap(p => ABAS.map((x, i) => [p.n, i])), ini = ordem.findIndex(x => x[0] === n && x[1] === t);
    const falta = [...ordem.slice(ini), ...ordem.slice(0, ini)].find(x => !S.ok[x[0] + ABAS[x[1]][0]]), total = P.filter(p => feitas(p.n) === 4).length;
    c = falta ? `<div class="seg"><img src="${img(P[falta[0] - 1].f, 320)}" alt="" width="112" height="84"><span><b>${falta[0]}. ${P[falta[0] - 1].t}</b><em>Você parou em ${ABAS[falta[1]][1]}</em></span></div><a class="bt y lg" href="#passo-${falta[0]}/${ABAS[falta[1]][0]}">Continuar</a>` : '<p class="e">Você passou pelos 12 passos. Volte a qualquer um quando quiser.</p>';
    if (total && falta) c += `<p class="tot">${total === 1 ? '1 passo concluído' : total + ' passos concluídos'} de 12</p>`;
  } else c = '<a class="bt y lg" href="#passo-1">Começar pelo 1º passo</a>';
  $('#seguir').innerHTML = c;
  $('#lista').innerHTML = FASES.map(([a, b, t, s]) => `<section class="fase"><h3>${t}</h3><p>${s}</p><ol class="ls" start="${a}">${P.slice(a - 1, b).map(p => `<li><a href="#passo-${p.n}"><img src="${img(p.f, 320)}" alt="" width="112" height="78" loading="lazy"><span><b>${p.n}. ${p.t}</b><em>${p.s}</em>${partes(p.n)}</span></a></li>`).join('')}</ol></section>`).join('');
}

const cita = x => !x ? '' : x.l ? frase(x.l) : verso(x.e);
// ---------- ouvir: voz do próprio aparelho, em português ----------
const fala = window.speechSynthesis;
let lendo = 0;
const vozes = () => fala ? fala.getVoices().filter(x => /^pt/i.test(x.lang)) : [];
const voz = () => { const l = vozes(); return l.find(x => /^pt.BR/i.test(x.lang) && /natural|neural|enhanced|premium|google/i.test(x.name)) || l.find(x => /^pt.BR/i.test(x.lang)) || l[0]; };
const SOM = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 8v4h3L10.5 15.5v-11L6.5 8zM13.5 7.5a3.5 3.5 0 0 1 0 5M15.8 5a7 7 0 0 1 0 10"/></svg>', PARA = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5h9v9h-9z"/></svg>';
const ouvir = () => `<button class="ov" data-ouvir${vozes().length ? '' : ' hidden'}>${SOM}<span>Ouvir</span></button>`;
const botaoOuvir = () => { const b = $('.ov'); if (b) { b.hidden = !vozes().length; b.innerHTML = lendo ? PARA + '<span>Parar</span>' : SOM + '<span>Ouvir</span>'; } };
function calar() { lendo = 0; if (fala) fala.cancel(); botaoOuvir(); }
function ler() {
  calar();
  const vez = lendo = Date.now(), frases = [...document.querySelectorAll('#ler h2, #ler p, #ler li, #ler cite a')].flatMap(x => x.textContent.replace('(…)', '').replace(/(\d+):(\d+)/, '$1, versículo $2').match(/[^.!?]+[.!?”]*/g) || []).map(x => x.trim()).filter(x => /[a-zà-ú0-9]/i.test(x));
  botaoOuvir();
  // uma frase por vez: alguns celulares param no meio de textos longos
  const proxima = () => { if (lendo !== vez) return; const t = frases.shift(); if (!t) return calar(); const f = new SpeechSynthesisUtterance(t), x = voz(); f.lang = 'pt-BR'; if (x) f.voice = x; f.rate = .95; f.onend = proxima; f.onerror = () => { if (lendo === vez) calar(); }; ler.f = f; fala.speak(f); };
  proxima();
}
if (fala && fala.addEventListener) fala.addEventListener('voiceschanged', botaoOuvir);
addEventListener('pagehide', calar);
document.addEventListener('visibilitychange', () => { if (document.hidden && lendo) calar(); });

// ---------- os passos ----------
function passo(num, aba) {
  const i = Math.max(0, ABAS.findIndex(x => x[0] === aba)), p = P[num - 1], c1 = C(num), prox = `#passo-${num}/`;
  aba = ABAS[i][0];
  if (aba === 'refletir') return refletir(num, i);
  let c = '';
  if (aba === 'assistir') c = `<h2>${TURMA[num - 1][3]}</h2>${video(p)}${verso(TURMA[num - 1][1])}${resumo(RES[num].a)}${comLider('Estude aqui, caminhe com o seu líder', 'Aqui você estuda no seu ritmo. Para fazer os passos, conte com o seu líder e com as aulas do seu consultor.')}`;
  if (aba === 'entender') return entender(num, i);
  if (aba === 'agir') c = `<h2>${c1.agir.length > 1 ? 'Escolha um para hoje' : 'Para começar hoje'}</h2><ol class="ac3">${c1.agir.map((x, n) => { const k = num + '-' + n; return `<li><h3>${x[0]}</h3><p class="e">${x[1]}</p><p class="hj">${x[2]}</p>${num === 1 && n === 2 ? `<a class="bt" href="${REU}" ${fora}>Procurar uma reunião</a>` : ''}<button class="mk" data-ac="${k}" aria-pressed="${!!S.ac[k]}"><i aria-hidden="true">${VISTO}</i><span>${S.ac[k] ? 'Feito' : 'Marcar como feito'}</span></button></li>`; }).join('')}</ol>${resumo(RES[num].g)}${comLider('Converse com o seu líder', LID[num])}`;
  pinta(num, c, i);
  barra(i ? `<a class="bt" href="${prox}${ABAS[i - 1][0]}">Voltar</a>` : '', `<a class="bt y" data-ok="${num}${aba}" href="${prox}${ABAS[i + 1][0]}">${ABAS[i + 1][1]}</a>`);
}
function pinta(num, c, i) { v.innerHTML = cab(P[num - 1]) + `<nav class="abas" aria-label="Partes do ${num}º passo"><div class="w">${ABAS.map((x, n) => `<a href="#passo-${num}/${x[0]}" ${n === i ? 'aria-current="page"' : ''}>${x[1]}${S.ok[num + x[0]] ? '<i role="img" aria-label="feito">'+VISTO+'</i>' : ''}</a>`).join('')}</div></nav><div class="w cx" id="cx">${c}</div>`; }
function passadas(nome, n, t) { return `<p class="pg">${nome} ${n + 1} de ${t}</p><div class="tr" aria-hidden="true">${Array.from({ length: t }, (_, x) => `<i${x <= n ? ' class="a"' : ''}></i>`).join('')}</div>`; }
function entender(num, i) {
  const E = C(num).entender, t = E.length + 1, n = Math.min(S.ent[num] || 0, t - 1), x = E[n];
  const corpo = x ? `<h2>${x[0]}</h2>${ouvir()}<p class="e">${x[1]}</p>${x[2] ? frase(x[2]) : ''}${cita(CITA[num][n])}` : `<h2>Em resumo</h2>${ouvir()}<ul class="rsm">${RES[num].e.map(y => `<li>${y}</li>`).join('')}</ul>`;
  pinta(num, (n ? '' : '<p class="le">Você leu sobre este passo no manual. Aqui está a explicação, parte por parte.</p>') + passadas('Parte', n, t) + `<div id="ler">${corpo}</div>${x ? '' : comLider('Ficou alguma dúvida?', 'Anote e leve para a aula com o seu consultor ou para uma conversa com o seu líder.')}`, i);
  barra(n ? `<button class="bt" data-parte="${n - 1}">Voltar</button>` : `<a class="bt" href="#passo-${num}/assistir">Voltar</a>`, x ? `<button class="bt y" data-parte="${n + 1}">Próxima</button>` : `<a class="bt y" data-ok="${num}entender" href="#passo-${num}/agir">Agir</a>`);
}
function refletir(num, i) {
  const Q = perg(num), n = Math.min(S.pos[num] || 0, Q.length), q = Q[n], p = P[num - 1];
  if (!q) {
    marca(num + 'refletir');
    const feitas = Q.filter(x => S.nt[x.k]);
    pinta(num, `<h2>Você concluiu o estudo do ${num}º passo</h2><p class="e">Volte quantas vezes quiser. Cada pessoa tem o seu tempo.</p>${resumo(RES[num].e)}${feitas.length ? `<h3 class="st">O que você escreveu</h3>${feitas.map(x => `<div class="rs"><b>${x.q}</b><p>${h(S.nt[x.k])}</p></div>`).join('')}` : ''}<button class="lk" data-volta="0">Ver as perguntas de novo</button>${comLider('Conte ao seu líder', LID[num])}`, i);
    return barra(`<button class="bt" data-volta="${Q.length - 1}">Voltar</button>`, num < 12 ? `<a class="bt y" href="#passo-${num + 1}">${num + 1}º passo</a>` : `<a class="bt y" href="#lider">Falar com meu líder</a>`);
  }
  pinta(num, `${passadas('Pergunta', n, Q.length)}<h2>${q.r.t}</h2>${q.r.f ? frase(q.r.f) : verso(q.r.v)}<label class="qt" for="tx">${q.q}</label><textarea id="tx" data-k="${q.k}" placeholder="Escreva se quiser">${h(S.nt[q.k] || '')}</textarea>${n ? '' : '<p class="dica">Suas respostas ficam só neste aparelho.</p>'}`, i);
  barra(n ? `<button class="bt" data-volta="${n - 1}">Voltar</button>` : `<a class="bt" href="#passo-${num}/agir">Voltar</a>`, `<button class="bt y" data-volta="${n + 1}">${n + 1 === Q.length ? 'Concluir' : 'Próxima'}</button>`);
}

// ---------- família ----------
function familia() {
  v.innerHTML = `<div class="foto"><img src="${img(P[2].f, 800)}" alt="${P[2].a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="#inicio">${SETA}Início</a><h1>Para a família</h1><p>Você ama alguém que está na dependência. Este espaço é para você.</p></div></div><div class="w cx">${FAM.map((f, k) => `<section class="id"><h2>${f[0]}</h2><p class="e">${f[1]}</p>${cita(CITA.f[k])}${f[2] ? `<p class="pq"><b>Para pensar</b>${f[2]}</p>` : `<p class="ref"><a href="#ajuda">Ver com quem contar</a></p>`}</section>`).join('')}<section class="id"><h2>Estudem os passos juntos</h2><p class="e">Conhecer o caminho ajuda a entender o que a pessoa está vivendo. Comecem pelo vídeo do 1º passo.</p></section>${resumo(RES.f)}${comLider('O líder também é para você', 'A família também pode procurar o bispo ou o presidente de ramo e pedir apoio, mesmo que a outra pessoa ainda não queira ajuda.')}</div>`;
  barra(`<a class="bt" href="${REU}" ${fora}>Grupos de apoio</a>`, `<a class="bt y" href="#passo-1">1º passo</a>`);
}

// ---------- sala ----------
function roteiro(n) {
  const fim = ['Em resumo', '2 min', `${n}º passo: ${P[n - 1].t}`, RES[n].e];
  if (n === 1) return [...SALA.slice(0, -2), fim, ...SALA.slice(-2)];
  const T = TURMA[n - 1], p = P[n - 1];
  return [SALA[0], ['Vídeo', Math.ceil(+p.d.split(':')[0] + 1) + ' min', `Assistam ao vídeo do ${n}º passo`, 'v'],
    ['Conversa', '7 min', T[0], ['O que vocês já viram ou viveram sobre isso?'], 'Dê alguns segundos de silêncio. Se ninguém falar, comece você com um exemplo simples.'],
    ['Ideia central', '8 min', T[3], C(n).entender.map(x => x[0]), 'Peça que a turma explique cada ponto com as próprias palavras. Os textos estão na aba Entender.'],
    ['Escritura', '8 min', `“${T[1][0]}”`, [T[1][1] + '. Leiam o versículo inteiro.', 'O que ele ensina sobre este passo?']],
    fim, ['Convite', '3 min', 'Nesta semana', [T[2]]], ['Para encerrar', '2 min', 'Ninguém caminha sozinho', ['O bispo e os líderes da ala e da estaca podem ajudar a começar os 12 passos.', 'As reuniões de recuperação da Igreja são gratuitas e confidenciais.'], 'Terminem com uma oração e fique mais alguns minutos na sala, para quem quiser conversar.']];
}
function sala(n, t) {
  const topo = (f, a, volta, h1, s) => `<div class="foto"><img src="${img(f, 800)}" alt="${a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="${volta}</div></div>`.replace('</div></div>', `">${SETA}Voltar</a><h1>${h1}</h1><p>${s}</p></div></div>`);
  if (!n) {
    v.innerHTML = topo(P[1].f, P[1].a, '#inicio', 'Para a sala', 'Escolha o passo da aula. As telas têm letras grandes para a TV ou o projetor.') + `<div class="w cx"><ol class="rot num">${P.map(p => `<li><a href="#sala-${p.n}"><em>${p.n}</em><span>${p.t}</span></a></li>`).join('')}</ol><p class="e">As aulas ajudam a classe a entender e acolher. Elas não substituem as reuniões de recuperação da Igreja.</p>${comLider('Alguém da turma pediu ajuda?', 'Ouça, guarde segredo e ajude a pessoa a chegar ao líder da ala ou da estaca.', 'Ver com quem falar')}</div>`;
    return barra('', '');
  }
  const R = roteiro(n), p = P[n - 1], a = R[t - 1], min = R.reduce((s, x) => s + parseInt(x[1]), 0), b = '#sala-' + n;
  if (!a) {
    v.innerHTML = topo(p.f, p.a, '#sala', `Aula do ${n}º passo`, `${p.t}, cerca de ${min} minutos`) + `<div class="w cx"><ol class="rot">${R.map((x, i) => `<li><a href="${b}-${i + 1}"><span>${x[0]}</span><em>${x[1]}</em></a></li>`).join('')}</ol></div>`;
    return barra(`<a class="bt" href="#sala">Voltar</a>`, `<a class="bt y" href="${b}-1">Começar a aula</a>`);
  }
  v.innerHTML = `<div class="sl"><div class="w2"><div class="slt"><a href="${b}">${SETA}Roteiro</a><span>${a[0]}, ${a[1]} (${t} de ${R.length})</span></div><h1>${a[2]}</h1>${a[3] === 'v' ? video(p) : `<ul>${a[3].map(x => `<li>${x}</li>`).join('')}</ul>`}${a[4] ? `<details><summary>Dica para quem ensina</summary><p>${a[4]}</p></details>` : ''}</div></div>`;
  barra(`<a class="bt" href="${b}${t > 1 ? '-' + (t - 1) : ''}">Voltar</a>`, R[t] ? `<a class="bt y" href="${b}-${t + 1}">Próximo</a>` : `<a class="bt y" href="#sala">Terminar</a>`);
}

// ---------- falar com o líder ----------
function lider() {
  v.innerHTML = `<div class="foto"><img src="${img(P[4].f, 800)}" alt="${P[4].a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="${antes}">${SETA}${antes === '#inicio' ? 'Início' : 'Voltar'}</a><h1>Fale com um líder</h1><p>Aqui você estuda por conta própria. Para fazer os 12 passos, converse com um líder da sua ala ou estaca.</p></div></div><div class="w cx"><h2>Encontre a sua ala</h2><p class="e">Veja no site da Igreja qual é a capela mais perto de você e os horários das reuniões.</p><a class="bt y lg" href="https://local.churchofjesuschrist.org/pt" ${fora}>Buscar minha ala</a><section class="id"><h2>Com quem falar</h2><p class="e">Na ala, procure o bispo. No ramo, o presidente de ramo. Você também pode procurar um líder da estaca. Peça uma conversa em particular.</p></section><section class="id"><h2>Como começar a conversa</h2><p class="e">Não precisa contar tudo de uma vez. Escolha uma frase e diga do seu jeito.</p><ul class="fz"><li>“Podemos conversar em particular?”</li><li>“Estou estudando os 12 passos e quero começar.”</li><li>“Alguém da minha família precisa de ajuda.”</li></ul></section><section class="id"><h2>Mais caminhos</h2><div class="lks"><a href="${REU}" ${fora}><span><strong>Reuniões de recuperação</strong>Gratuitas e confidenciais</span></a><a href="${MANUAL}" ${fora}><span><strong>Manual oficial</strong>A referência para os 12 passos</span></a></div></section></div>`;
  barra('', '');
}

// ---------- apoio ----------
function ajuda() {
  const L = [['#lider', 'Seu líder', 'Na ala ou na estaca'], [REU, 'Reuniões de recuperação', 'Gratuitas e confidenciais'], ['tel:188', 'CVV, 188', 'Alguém para ouvir você, a qualquer hora, de graça'], ['tel:192', 'SAMU, 192', 'Para uma emergência de saúde'], ['tel:190', 'Polícia, 190', 'Se alguém estiver em perigo']];
  v.innerHTML = `<div class="foto"><img src="${img(P[2].f, 800)}" alt="${P[2].a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="#inicio">${SETA}Início</a><h1>Você tem com quem contar</h1><p>Escolha com quem quer falar.</p></div></div><div class="w cx"><div class="lks">${L.map(x => `<a href="${x[0]}" ${x[0].startsWith('http') ? fora : ''}><span><strong>${x[1]}</strong>${x[2]}</span></a>`).join('')}</div><section class="id"><h2>Cuidando da saúde</h2><p class="e">Quem usa álcool ou calmantes todos os dias deve falar com um médico antes de parar, porque parar de uma vez pode fazer mal. O posto de saúde e o CAPS AD atendem de graça.</p><p class="e">Depois de um tempo sem usar, o corpo aguenta menos do que antes. Se houver uma recaída, conte a alguém e procure atendimento se passar mal.</p></section></div>`;
  barra('', '');
}

// ---------- rotas ----------
function rota(ev) {
  const r = decodeURIComponent(location.hash.slice(1)) || 'inicio', m = r.match(/^passo-(\d+)(?:\/(\w+))?$/), s = r.match(/^sala(?:-(\d+))?(?:-(\d+))?$/);
  if (lendo) calar();
  const h0 = '#' + r; if (h0 !== aqui) { if (r === 'lider') antes = aqui; aqui = h0; }
  const emCasa = !m && !s && !['familia', 'ajuda', 'lider'].includes(r);
  $('#ini').hidden = !emCasa; v.hidden = emCasa;
  document.querySelectorAll('video').forEach(x => x.pause());
  if (emCasa) { casa(); v.innerHTML = ''; barra('', ''); }
  else if (m) { const n = Math.min(12, Math.max(1, +m[1])); atual = n; S.u = [n, Math.max(0, ABAS.findIndex(x => x[0] === m[2]))]; salva(); passo(n, m[2]); }
  else if (s) sala(Math.min(12, +s[1] || 0), +s[2] || 0);
  else ({ familia, ajuda, lider })[r]();
  $('#sos').hidden = r === 'ajuda';
  if (r === 'passos') return $('#passos').scrollIntoView();
  // ao trocar de aba ou de pergunta, sobe para o início da parte
  const topo = m && m[2] ? v.querySelector('.cab') : null;
  window.scrollTo(0, topo ? topo.offsetTop + topo.offsetHeight - $('.top').offsetHeight : 0);
  if (ev && !emCasa) v.focus({ preventScroll: true });
}
addEventListener('hashchange', rota);
document.addEventListener('click', e => {
  const k = e.target.closest('[data-ok]'); if (k && k.tagName === 'A') { marca(k.dataset.ok); if (k.dataset.ok === atual + 'entender') { S.ent[atual] = 0; salva(); } }
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ac) { const n = b.dataset.ac; S.ac[n] = !S.ac[n]; salva(); b.setAttribute('aria-pressed', S.ac[n]); b.classList.toggle('agora', S.ac[n]); b.lastChild.textContent = S.ac[n] ? 'Feito' : 'Marcar como feito'; }
  if (b.dataset.parte) { S.ent[atual] = +b.dataset.parte; salva(); rota(1); }
  if ('ouvir' in b.dataset) return lendo ? calar() : ler();
  if (b.dataset.volta) { S.pos[atual] = +b.dataset.volta; salva(); rota(1); }
  if (b.id === 'apaga') { if (b.dataset.ok) { try { localStorage.removeItem(K); ['recuperacao-v1', 'recuperacao-v2'].forEach(x => localStorage.removeItem(x)); } catch (x) {} S = { nt: {}, ac: {}, pos: {}, ent: {}, ok: {}, u: null }; delete b.dataset.ok; b.textContent = 'Tudo apagado'; casa(); } else { b.dataset.ok = 1; b.textContent = 'Toque de novo para apagar tudo'; } }
});
document.addEventListener('input', e => { if (e.target.dataset.k) { const t = e.target.value.trim(); if (t) S.nt[e.target.dataset.k] = e.target.value; else delete S.nt[e.target.dataset.k]; salva(); } });
// vídeo esperando a internet: avisa embaixo dele
const leg = (e, t) => { const c = e.target.tagName === 'VIDEO' && e.target.parentNode.querySelector('figcaption'); if (!c) return; c.dataset.t = c.dataset.t || c.textContent; c.textContent = t || c.dataset.t; };
['play', 'waiting'].forEach(x => document.addEventListener(x, e => { if (e.target.readyState < 3) leg(e, 'Carregando o vídeo…'); }, true));
['playing', 'pause'].forEach(x => document.addEventListener(x, e => leg(e), true));
document.addEventListener('error', e => { if (e.target.tagName === 'VIDEO') leg(e, navigator.onLine ? 'O vídeo não abriu. Toque de novo.' : 'O vídeo precisa de internet. Os textos continuam funcionando.'); }, true);
rota();
// sem internet: guarda o site e as 12 fotos pequenas depois que a página abriu
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/recuperacao/sw.js', { scope: '/recuperacao' }).then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage([...new Set(P.map(p => img(p.f, 320)))])).catch(() => {}));
// aparece toda vez que o site é aberto
const bv = $('#bv'); if (bv.showModal) { bv.showModal(); $('#bvt').focus(); } else bv.setAttribute('open', '');
})();
