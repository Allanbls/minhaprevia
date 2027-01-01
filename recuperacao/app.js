(() => {
const $ = s => document.querySelector(s), K = 'recuperacao-v1', v = $('#v');
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default.webp`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;
const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = { nt: {}, ac: {}, pes: null, pos: 0, vis: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
const P = PASSOS.map((p, i) => ({ n: i + 1, t: p[0], s: p[1], u: MAN + p[2] + '?lang=por', f: p[3], a: p[4], v: p[5], d: p[6], i: p[7], ac: p[8] }));
const Q = P1.refletir.flatMap((r, i) => r.q.map((q, j) => ({ r, i, j, q, k: i + '-' + j })));
const REU = 'https://addictionrecovery.churchofjesuschrist.org/?lang=por';
const fora = 'target="_blank" rel="noopener"';
const video = p => `<figure class="vd"><video controls playsinline preload="none" poster="${img(p.v, 640)}" src="${mp4(p.v)}"></video><figcaption>Vídeo oficial do ${p.n}º passo, ${p.d}</figcaption></figure>`;
const frase = f => `<blockquote class="fr"><p>“${f[0]}”</p><cite>${f[1]}. <span>${f[2]}</span></cite></blockquote>`;
const verso = x => `<blockquote class="fr"><p>“${x[0]}”</p><cite><a href="${ESC(x[2])}" ${fora}>${x[1]}</a></cite></blockquote>`;
const cab = (p, volta = '#passos') => `<div class="foto"><img src="${img(p.f, 800)}" alt="${p.a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="${volta}">‹ Os 12 passos</a><p class="rt">${p.n}º passo</p><h1>${p.t}</h1><p>${p.s}</p></div></div>`;
const MANUAL = MAN.slice(0, -1) + '?lang=por';
const aviso = (sala) => `<aside class="av${sala ? ' avs' : ''}"><h2>Comece com o seu líder</h2><p>Esta página só ajuda a entender o programa. Para iniciar os 12 passos de forma oficial, procure um líder da sua ala ou estaca e consulte sempre o manual.</p><div><a href="#lider">Falar com meu líder</a><a href="${MANUAL}" ${fora}>Abrir o manual</a></div></aside>`;
const barra = (a, b) => { const el = $('#barra'); el.hidden = !b; document.documentElement.classList.toggle('com-barra', !!b); if (b) el.firstElementChild.innerHTML = (a || '') + b; };

// ---------- entrada ----------
$('#aviso').innerHTML = aviso();
$('#lista').innerHTML = FASES.map(([a, b, t, s]) => `<section class="fase"><h3>${t}</h3><p>${s}</p><ol start="${a}">${P.slice(a - 1, b).map(p => `<li><a href="#passo-${p.n}"><img src="${img(p.f, 320)}" alt="" width="112" height="78" loading="lazy"><span><small>${p.n}º passo</small><b>${p.t}</b><em>${p.s}</em></span></a></li>`).join('')}</ol></section>`).join('');

// ---------- 1º passo ----------
const ABAS = [['assistir', 'Assistir'], ['entender', 'Entender'], ['agir', 'Agir'], ['refletir', 'Refletir']];
function passo1(aba) {
  const i = Math.max(0, ABAS.findIndex(x => x[0] === aba)), p = P[0];
  aba = ABAS[i][0];
  let c = '';
  if (aba === 'assistir') c = `<h2>Comece por aqui</h2><p class="e">Assista com calma ao vídeo oficial deste passo.</p>${video(p)}<p class="e">Neste passo você só precisa de uma coisa: ser sincero. Não precisa prometer nada nem resolver tudo hoje.</p>`;
  if (aba === 'entender') c = P1.entender.map(x => `<section class="id"><h2>${x[0]}</h2><p class="e">${x[1]}</p>${x[2] ? frase(x[2]) : ''}${x[3] ? `<p class="ref">Leia: <a href="${ESC(x[3][1])}" ${fora}>${x[3][0]}</a></p>` : ''}</section>`).join('');
  if (aba === 'agir') c = `<h2>Três atitudes</h2><p class="e">Escolha uma para hoje. As outras podem esperar.</p><ol class="ac3">${P1.agir.map((x, n) => `<li><h3>${x[0]}</h3><p class="e">${x[1]}</p><p class="hj">${x[2]}</p>${n === 1 ? `<a class="bt" href="https://wa.me/?text=${encodeURIComponent(P1.msg)}" ${fora}>Enviar mensagem pelo WhatsApp</a><p class="dica">A mensagem diz: “${P1.msg}”</p>` : ''}${n === 2 ? `<a class="bt" href="${REU}" ${fora}>Procurar uma reunião</a>` : ''}<button class="mk" data-ac="${n}" aria-pressed="${!!S.ac[n]}"><i aria-hidden="true"></i><span>${S.ac[n] ? 'Feito' : 'Marcar como feito'}</span></button></li>`).join('')}</ol>`;
  if (aba === 'refletir') return refletir(i);
  pinta1(c, i);
  barra(`<a class="bt" href="${p.u}" ${fora}>Ler no manual</a>`, `<a class="bt y" href="#passo-1/${ABAS[i + 1][0]}">${ABAS[i + 1][1]}</a>`);
}
function pinta1(c, i) { v.innerHTML = cab(P[0]) + `<nav class="abas" aria-label="Partes do 1º passo"><div class="w">${ABAS.map((x, n) => `<a href="#passo-1/${x[0]}" ${n === i ? 'aria-current="page"' : ''}>${x[1]}</a>`).join('')}</div></nav><div class="w cx" id="cx">${c}${aviso()}</div>`; }
function refletir(i) {
  const n = Math.min(S.pos || 0, Q.length), q = Q[n];
  if (!q) {
    const feitas = Q.filter(x => S.nt[x.k]);
    pinta1(`<h2>Você chegou ao fim do 1º passo</h2><p class="e">Pense se já consegue dizer: “Sozinho eu não consigo, e quero ajuda”. Se ainda não, tudo bem. Volte quantas vezes precisar.</p>${feitas.length ? `<h3 class="st">O que você escreveu</h3>${feitas.map(x => `<div class="rs"><b>${x.q}</b><p>${h(S.nt[x.k])}</p></div>`).join('')}` : ''}<button class="lk" data-volta="0">Ver as perguntas de novo</button>`, i);
    return barra(`<button class="bt" data-volta="${Q.length - 1}">Voltar</button>`, `<a class="bt y" href="#lider">Falar com meu líder</a>`);
  }
  pinta1(`<p class="pg">Pergunta ${n + 1} de ${Q.length}</p><div class="tr" aria-hidden="true">${Q.map((_, x) => `<i${x <= n ? ' class="a"' : ''}></i>`).join('')}</div><h2>${q.r.t}</h2>${q.r.f ? frase(q.r.f) : verso(q.r.v)}<label class="qt" for="tx">${q.q}</label><textarea id="tx" data-k="${q.k}" placeholder="Escreva se quiser">${h(S.nt[q.k] || '')}</textarea><p class="dica">Fica só neste aparelho. Se outra pessoa usa o seu celular, prefira um caderno.</p>`, i);
  barra(n ? `<button class="bt" data-volta="${n - 1}">Voltar</button>` : `<a class="bt" href="${P[0].u}" ${fora}>Ler no manual</a>`, `<button class="bt y" data-volta="${n + 1}">${n + 1 === Q.length ? 'Terminar' : 'Próxima'}</button>`);
}

// ---------- passos 2 a 12 ----------
function passo(n) {
  const p = P[n - 1], x = P[n];
  v.innerHTML = cab(p) + `<div class="w cx"><p class="e g">${p.i}</p>${video(p)}<h2>O que fazer neste passo</h2><ol class="fz">${p.ac.map(a => `<li>${a}</li>`).join('')}</ol><p class="e">As escrituras e as perguntas completas deste passo estão no manual.</p>${aviso()}</div>`;
  barra(`<a class="bt${x ? '' : ' y'}" href="${p.u}" ${fora}>Ler no manual</a>`, x ? `<a class="bt y" href="#passo-${n + 1}">${n + 1}º passo</a>` : `<a class="bt" href="#passos">Os 12 passos</a>`);
}

// ---------- família ----------
function familia() {
  v.innerHTML = `<div class="foto"><img src="${img(P[2].f, 800)}" alt="${P[2].a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="#inicio">‹ Início</a><h1>Para a família</h1><p>Você ama alguém que está na dependência. Este espaço é para você.</p></div></div><div class="w cx">${FAM.map(f => `<section class="id"><h2>${f[0]}</h2><p class="e">${f[1]}</p>${f[2] ? `<p class="pq"><b>Para pensar</b>${f[2]}</p>` : `<div class="tel2"><a class="bt" href="tel:190">Perigo agora: 190</a><a class="bt" href="tel:180">Violência contra a mulher: 180</a></div>`}<p class="ref"><a href="${PDFF}#page=${f[3]}" ${fora}>Ler no guia da família</a></p></section>`).join('')}<section class="id"><h2>Estudem os passos juntos</h2><p class="e">Conhecer o caminho ajuda a entender o que a pessoa está vivendo. Comecem pelo vídeo do 1º passo.</p></section>${aviso()}</div>`;
  barra(`<a class="bt" href="${REU}" ${fora}>Grupos de apoio</a>`, `<a class="bt y" href="#passo-1">1º passo</a>`);
}

// ---------- sala ----------
function sala(n) {
  const a = SALA[n];
  if (!a) {
    v.innerHTML = `<div class="foto"><img src="${img(P[1].f, 800)}" alt="${P[1].a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="#inicio">‹ Início</a><h1>Aula do 1º passo</h1><p>Uma aula pronta de 42 minutos, com letras grandes para mostrar na TV ou no projetor.</p></div></div><div class="w cx"><ol class="rot">${SALA.map((x, i) => `<li><a href="#sala-${i + 1}"><span>${x[0]}</span><em>${x[1]}</em></a></li>`).join('')}</ol><p class="e">Esta aula ajuda a classe a entender e acolher. Ela não substitui as reuniões de recuperação da Igreja, que têm facilitadores próprios.</p>${aviso()}</div>`;
    return barra(`<a class="bt" href="${P[0].u}" ${fora}>Ler no manual</a>`, `<a class="bt y" href="#sala-1">Começar a aula</a>`);
  }
  v.innerHTML = `<div class="sl"><div class="w2"><div class="slt"><a href="#sala">‹ Roteiro</a><span>${n + 1} de ${SALA.length}, ${a[1]}</span></div><p class="rt2">${a[0]}</p><h1>${a[2]}</h1>${a[3] === 'v' ? video(P[0]) : `<ul>${a[3].map(x => `<li>${x}</li>`).join('')}</ul>`}${a[4] ? `<details><summary>Dica para quem ensina</summary><p>${a[4]}</p></details>` : ''}${aviso(1)}</div></div>`;
  barra(`<a class="bt" href="#sala${n ? '-' + n : ''}">Voltar</a>`, SALA[n + 1] ? `<a class="bt y" href="#sala-${n + 2}">Próximo</a>` : `<a class="bt y" href="#inicio">Terminar</a>`);
}

// ---------- falar com o líder ----------
const MSG = 'Oi! Conheci o programa de recuperação de dependências da Igreja e gostaria de começar os 12 passos com a sua ajuda. Podemos conversar em particular?';
const MSGF = 'Oi! Alguém da minha família está passando por uma dependência e eu gostaria de conhecer o programa de recuperação da Igreja. Podemos conversar em particular?';
function lider() {
  const zap = m => `https://wa.me/?text=${encodeURIComponent(m)}`;
  v.innerHTML = `<div class="foto"><img src="${img(P[5].f, 800)}" alt="${P[5].a}" width="800" height="450"></div><div class="cab"><div class="w"><a href="#inicio">‹ Início</a><h1>Comece com o seu líder</h1><p>Esta página ajuda a entender. Quem acompanha você nos 12 passos é a Igreja, com pessoas de verdade.</p></div></div><div class="w cx"><ol class="ac3"><li><h3>Procure um líder</h3><p class="e">Na ala, fale com o bispo. No ramo, com o presidente de ramo. Se preferir, procure um líder da estaca.</p><p class="e">Não sabe qual é a sua ala?</p><a class="bt" href="https://local.churchofjesuschrist.org/pt" ${fora}>Encontrar minha ala</a></li><li><h3>Peça uma conversa em particular</h3><p class="e">Você não precisa contar tudo na mensagem. Use uma destas e escolha para quem enviar.</p><p class="pq"><b>É para mim</b>${MSG}</p><a class="bt" href="${zap(MSG)}" ${fora}>Enviar pelo WhatsApp</a><p class="pq"><b>É para alguém da família</b>${MSGF}</p><a class="bt" href="${zap(MSGF)}" ${fora}>Enviar pelo WhatsApp</a></li><li><h3>Pergunte sobre as reuniões</h3><p class="e">Peça ao líder para indicar a reunião de recuperação mais próxima ou uma on-line. Elas são gratuitas e confidenciais.</p><a class="bt" href="${REU}" ${fora}>Ver no site da Igreja</a></li><li><h3>Estude pelo manual</h3><p class="e">O manual oficial é a referência para os 12 passos. Se algo aqui parecer diferente dele, vale o que está no manual.</p><a class="bt" href="${MANUAL}" ${fora}>Abrir o manual</a></li></ol></div>`;
  barra('', '');
}

// ---------- ajuda agora ----------
function ajuda() {
  const p = S.pes;
  v.innerHTML = `<div class="cab aj"><div class="w"><a href="#inicio">‹ Início</a><h1>Você não precisa passar por isso sozinho</h1><p>Faça uma coisa de cada vez.</p></div></div><div class="w cx"><ol class="ac3"><li><h3>Mude de lugar agora</h3><p class="e">Saia de perto do que está puxando você. Vá para onde tem gente, beba água e respire devagar. Adie a decisão por alguns minutos.</p></li><li><h3>Fale com alguém</h3>${p ? `<a class="bt y" href="tel:${h(p.t)}">Ligar para ${h(p.n)}</a><button class="lk" data-tira>Trocar pessoa</button>` : `<form id="pes"><label>Nome de quem você confia<input name="n" required maxlength="40" autocomplete="off"></label><label>Telefone com DDD<input name="t" type="tel" inputmode="tel" required maxlength="20" autocomplete="off"></label><button class="bt">Deixar pronto para ligar</button><p class="dica">Fica só neste aparelho.</p></form>`}</li><li><h3>Ore do seu jeito</h3><p class="e">Pode ser uma frase só: “Pai, me ajuda agora”.</p>${verso(P1.refletir[4].v)}</li></ol><section class="id"><h2>Telefones de ajuda no Brasil</h2><div class="tels"><a href="tel:188"><b>188</b><span>CVV. Alguém para ouvir você, de graça, 24 horas. Se pensar em tirar a própria vida, ligue agora.</span></a><a href="tel:192"><b>192</b><span>SAMU. Se alguém não acorda, respira mal, tem convulsão ou está muito confuso.</span></a></div></section><section class="id"><h2>Não pare de repente sem falar com um médico</h2><p class="e">Quem usa álcool ou calmantes todos os dias pode passar mal ao parar de uma vez, e isso pode ser grave. Procure antes um posto de saúde ou um CAPS AD, que atende pelo SUS quem tem problemas com álcool e drogas. Tremor forte, confusão ou convulsão: ligue 192.</p></section><section class="id"><h2>Teve uma recaída?</h2><p class="e">Ela não apaga o que você já caminhou. Conte a alguém de confiança e continue de onde parou. Se ficou um tempo sem usar, seu corpo aguenta menos do que antes, e o risco é maior.</p></section>${aviso()}</div>`;
  barra('', '');
}

// ---------- rotas ----------
function rota(ev) {
  const r = decodeURIComponent(location.hash.slice(1)) || 'inicio', m = r.match(/^passo-(\d+)(?:\/(\w+))?$/), s = r.match(/^sala(?:-(\d+))?$/);
  const casa = !m && !s && !['familia', 'ajuda', 'lider'].includes(r);
  $('#ini').hidden = !casa; v.hidden = casa;
  document.querySelectorAll('video').forEach(x => x.pause());
  if (casa) { v.innerHTML = ''; barra('', ''); }
  else if (m) { const n = Math.min(12, Math.max(1, +m[1])); n === 1 ? passo1(m[2]) : passo(n); }
  else if (s) sala(s[1] ? +s[1] - 1 : -1);
  else ({ familia, ajuda, lider })[r]();
  $('#sos').hidden = r === 'ajuda';
  if (r === 'passos') return $('#passos').scrollIntoView();
  const ab = $('.abas'); // ao trocar de aba, não volta para a foto
  window.scrollTo(0, m && m[2] && ab ? ab.offsetTop - $('.top').offsetHeight : 0);
  if (ev && !casa) v.focus({ preventScroll: true });
}
addEventListener('hashchange', rota);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ac) { const n = b.dataset.ac; S.ac[n] = !S.ac[n]; salva(); b.setAttribute('aria-pressed', S.ac[n]); b.lastChild.textContent = S.ac[n] ? 'Feito' : 'Marcar como feito'; }
  if (b.dataset.volta) { S.pos = +b.dataset.volta; salva(); rota(1); }
  if ('tira' in b.dataset) { S.pes = null; salva(); ajuda(); }
  if (b.id === 'apaga') { if (b.dataset.ok) { try { localStorage.removeItem(K); } catch (x) {} S = { nt: {}, ac: {}, pes: null, pos: 0 }; delete b.dataset.ok; b.textContent = 'Tudo apagado'; } else { b.dataset.ok = 1; b.textContent = 'Toque de novo para apagar tudo'; } }
});
document.addEventListener('input', e => { if (e.target.dataset.k) { const t = e.target.value.trim(); if (t) S.nt[e.target.dataset.k] = e.target.value; else delete S.nt[e.target.dataset.k]; salva(); } });
document.addEventListener('submit', e => { if (e.target.id !== 'pes') return; e.preventDefault(); const d = new FormData(e.target), t = d.get('t').replace(/[^\d+]/g, ''); if (t.length < 8) return e.target.t.focus(); S.pes = { n: d.get('n').trim(), t }; salva(); ajuda(); });
rota();
})();
