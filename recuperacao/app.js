(() => {
const $ = s => document.querySelector(s), K = 'recuperacao-v2', v = $('#v'), IG = 'https://www.churchofjesuschrist.org';
const MAN = IG + '/study/manual/addiction-recovery-program-2023', REU = 'https://addictionrecovery.churchofjesuschrist.org/?lang=por';
const PDFF = IG + '/bc/content/shared/english/recovery/arp-support/Support_Guide_Help_Spouses_Family_Those_In_Recovery_por.pdf';
const img = (h, w) => `${IG}/imgs/${h}/full/!${w}%2C/0/default.webp`, mp4 = h => `https://binary-lookup.churchofjesuschrist.org/v1/assets/${h}/360/default.mp4`;
const fora = 'target="_blank" rel="noopener"', P = PASSOS, man = p => `${MAN}/${p.p}?lang=por`;
let S = { u: 0, f: {} };
try { S = { ...S, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
const grade = raiz => P.map(p => `<li><a href="#${raiz}-${p.n}"><img src="${img(p.f, 400)}" alt="" width="400" height="300" loading="lazy"><span>${S.f[p.n] ? '✓' : p.n}</span><b>${p.t}</b></a></li>`).join('');

function casa() {
  const u = S.u ? P[S.u - 1] : null;
  $('#ir').href = '#passo-' + (u ? u.n : 1); $('#ir').textContent = u ? `Continuar no ${u.n}º passo` : 'Começar pelo 1º passo';
  $('#grade').innerHTML = grade('passo');
}

// ---------- uma ideia por tela ----------
const foto = (h, a, cls = '') => `<div class="ft ${cls}"><img src="${img(h, 1000)}" alt="${a}"></div>`;
function telas(p, sala) {
  const cap = p.cap || p.v, corte = p.cap ? '' : 'corte';
  return [
    `${foto(p.f, p.a)}<div class="tx"><small>${p.n}º passo</small><h1>${p.t}</h1><p>${p.i}</p></div>`,
    `<div class="vi"><video controls playsinline preload="none" poster="${img(cap, 1000)}" src="${mp4(p.v)}"></video></div><div class="tx"><small>Vídeo oficial, ${p.d}</small><p>Assista com calma.</p></div>`,
    `${foto(cap, '', corte)}<div class="tx"><p class="vs">“${p.e[0]}”</p><a class="lk" href="${IG}/study/scriptures/${p.e[2]}" ${fora}>${p.e[1]}</a></div>`,
    `<div class="tx so"><small>${sala ? 'Para conversar' : 'Para pensar'}</small><p class="gd">${sala ? p.g : p.q}</p>${sala ? '' : '<p class="lv">Não precisa escrever. Só pense com carinho.</p>'}</div>`,
    `${foto(p.f, p.a)}<div class="tx"><small>Um passo para hoje</small><p>${p.h}</p><a class="lk" href="${man(p)}" ${fora}>Ler este passo no manual</a></div>`
  ];
}
function familia() { return FAM.map((f, i) => `${foto(P[f[1] - 1].f, P[f[1] - 1].a)}<div class="tx">${i ? '' : '<small>Para a família</small>'}<p>${f[0]}</p>${i === FAM.length - 1 ? `<a class="lk" href="#apoio">Onde encontrar apoio</a> <a class="lk" href="${PDFF}" ${fora}>Guia oficial da família</a>` : ''}</div>`); }

let L = [], at = 0, fim = {};
function mostra(i, foco) {
  at = i;
  v.innerHTML = `<div class="tela"><div class="pt" role="img" aria-label="Tela ${i + 1} de ${L.length}">${L.map((_, n) => `<i${n === i ? ' class="a"' : ''}></i>`).join('')}</div><div class="ca">${L[i]}</div><div class="bo">${i ? '<button class="bt s" data-v="-1">Voltar</button>' : `<a class="bt s" href="${fim.v}">Sair</a>`}${i < L.length - 1 ? '<button class="bt" data-v="1">Continuar</button>' : `<a class="bt" href="${fim.h}">${fim.t}</a>`}</div><p class="ln">Caminhe com o <a href="#lider">seu líder</a> e com o <a href="${fim.m}" ${fora}>manual</a>.</p></div>`;
  if (i === L.length - 1 && fim.n) { S.f[fim.n] = 1; S.u = Math.min(12, fim.n + 1); salva(); }
  scrollTo(0, 0); if (foco) v.focus({ preventScroll: true });
}

// ---------- páginas curtas ----------
const pag = (f, t, s, c) => `${foto(P[f].f, P[f].a)}<div class="w pg"><h1>${t}</h1><p class="e">${s}</p>${c}<p class="ln"><a href="#inicio">Voltar ao início</a></p></div>`;
const MSG = ['Oi! Conheci o programa de recuperação de dependências da Igreja e gostaria de começar com a sua ajuda. Podemos conversar em particular?', 'Oi! Gostaria de conhecer o programa de recuperação da Igreja para ajudar alguém da minha família. Podemos conversar em particular?'];
const zap = i => `https://wa.me/?text=${encodeURIComponent(MSG[i])}`;
const PAG = {
  lider: () => pag(4, 'Caminhe com o seu líder', 'Este lugar ajuda a entender o manual. Para iniciar os 12 passos, converse com um líder da sua ala ou estaca.', `<p class="ms">“${MSG[0]}”</p><a class="bt" href="${zap(0)}" ${fora}>Enviar esta mensagem</a><a class="bt s" href="${zap(1)}" ${fora}>É para alguém da família</a><a class="bt s" href="https://local.churchofjesuschrist.org/pt" ${fora}>Encontrar minha ala</a>`),
  apoio: () => pag(2, 'Você tem com quem contar', 'Escolha com quem quer falar.', `<ul class="li"><li><a href="#lider"><b>Seu líder</b><span>Na ala ou na estaca</span></a></li><li><a href="${REU}" ${fora}><b>Reuniões de recuperação</b><span>Gratuitas e confidenciais</span></a></li><li><a href="tel:188"><b>CVV, 188</b><span>Alguém para ouvir você, a qualquer hora, de graça</span></a></li><li><a href="tel:192"><b>SAMU, 192</b><span>Para uma emergência de saúde</span></a></li><li><a href="tel:190"><b>Polícia, 190</b><span>Se alguém estiver em perigo</span></a></li></ul><details><summary>Cuidando da saúde</summary><p>Quem usa álcool ou calmantes todos os dias deve falar com um médico antes de parar, porque parar de uma vez pode fazer mal. O posto de saúde e o CAPS AD atendem de graça.</p><p>Depois de um tempo sem usar, o corpo aguenta menos do que antes. Se houver uma recaída, conte a alguém e procure atendimento se passar mal.</p></details>`),
  sala: () => pag(1, 'Para a sala', 'Escolham um passo. As telas têm letras grandes para a TV e uma pergunta para a turma.', `<p class="cb">Aqui a gente ouve com respeito, e ninguém é obrigado a falar. O que é dito aqui fica aqui.</p><ul class="gr">${grade('sala')}</ul>`)
};

function rota(ev) {
  const r = decodeURIComponent(location.hash.slice(1)) || 'inicio', m = r.match(/^(passo|sala)-(\d+)/);
  document.querySelectorAll('video').forEach(x => x.pause());
  const n = m && Math.min(12, Math.max(1, +m[2])), ok = m || PAG[r] || r === 'familia';
  $('#ini').hidden = ok; v.hidden = !ok; L = [];
  document.documentElement.classList.toggle('sala', !!m && m[1] === 'sala');
  if (m) {
    const p = P[n - 1], sala = m[1] === 'sala';
    L = telas(p, sala); fim = { v: sala ? '#sala' : '#inicio', h: sala ? '#sala' : n < 12 ? '#passo-' + (n + 1) : '#lider', t: sala ? 'Terminar' : n < 12 ? `Ir para o ${n + 1}º passo` : 'Falar com meu líder', m: man(p), n: sala ? 0 : n };
    if (!sala) { S.u = n; salva(); }
    return mostra(0, ev);
  }
  if (r === 'familia') { L = familia(); fim = { v: '#inicio', h: '#lider', t: 'Falar com meu líder', m: MAN + '?lang=por' }; return mostra(0, ev); }
  if (PAG[r]) v.innerHTML = PAG[r](); else { v.innerHTML = ''; casa(); }
  if (r === 'passos') return $('#passos').scrollIntoView();
  scrollTo(0, 0); if (ev && ok) v.focus({ preventScroll: true });
}
const anda = d => { if (L.length && at + d >= 0 && at + d < L.length) mostra(at + d, 1); };
addEventListener('hashchange', rota);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v) anda(+b.dataset.v);
  if (b.id === 'apaga') { try { localStorage.removeItem(K); localStorage.removeItem('recuperacao-v1'); } catch (x) {} S = { u: 0, f: {} }; casa(); b.textContent = 'Pronto, apagado'; }
});
addEventListener('keydown', e => { if (e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1); });
let tx0 = null, ty0 = 0; // passar com o dedo
v.addEventListener('touchstart', e => { tx0 = e.target.closest('video') || e.touches.length > 1 ? null : e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
v.addEventListener('touchend', e => { if (tx0 === null) return; const x = e.changedTouches[0].clientX - tx0, y = e.changedTouches[0].clientY - ty0; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) anda(x < 0 ? 1 : -1); tx0 = null; }, { passive: true });
rota();
})();
