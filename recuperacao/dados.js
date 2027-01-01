/* Resumos próprios a partir do manual "Cura por meio do Salvador" (2023) e do Guia de Apoio à família (2018).
   Fotos, vídeos, versículos e frases curtas: site da Igreja, sempre com link para o original. */
const IG = 'https://www.churchofjesuschrist.org', MAN = IG + '/study/manual/addiction-recovery-program-2023/';
const ESC = p => IG + '/study/scriptures/' + p;
const FASES = [[1, 3, 'Ter fé', 'Reconhecer, acreditar e confiar'], [4, 9, 'Arrepender-se', 'Olhar para dentro e reparar'], [10, 12, 'Seguir firme', 'Cuidar de cada dia e servir']];
// nome (princípio do manual), em uma frase, página, foto, alt, vídeo, tempo, ideia, ações
const PASSOS = [
 ['Honestidade','Admitir que sozinho não consigo','03-step-1','faf9790e057511ee9d77eeeeac1e912d0119a3f7','Pessoas reunidas','8aa0ab81e939057c9847b05baf5e02d3594f8eef','5:33'],
 ['Esperança','Crer que Deus pode me curar','04-step-2','fba3c2cf057511ee9d77eeeeac1e912d4e98c669','Homem fala com pessoas sentadas em círculo','7810e47a776d2c2bdaf4d48f05ea977573fa6773','3:44'],
 ['Confiança em Deus','Entregar minha vida ao Pai e a Jesus Cristo','05-step-3','fa87cb84057511eebe09eeeeac1eab5ab5389bb6','Duas mulheres se consolando','71bd3e662e8f2381fa331c583d75fbcee6549461','5:33'],
 ['Verdade','Escrever um inventário da minha vida','06-step-4','f8550cff057511eeac66eeeeac1ee016b3307109','Mulher fala com o grupo','3f0994462504e86c9eddb854b93bf118defe353b','4:33'],
 ['Confissão','Contar a verdade a Deus e a quem pode ajudar','07-step-5','f7be9968057511ee8729eeeeac1ec0fdf6fcd21a','Homem fala com pessoas sentadas em círculo','79f2ea97e0789f67416daec5e5ecd9ce3f4f24ba','7:37'],
 ['Mudança de coração','Ficar pronto para deixar Deus me mudar','08-step-6','f715d63d057511ee9691eeeeac1e16eaf00a06da','Homem sorri em um grupo','39e49e6fd68594fb807b18aa4406d5a9fe6cfb25','4:06'],
 ['Humildade','Pedir a Deus que remova minhas imperfeições','09-step-7','fa11ff40057511eeac66eeeeac1ee0163a247f17','Mãos entrelaçadas','b25e2483194a43ab444e8b0c4851dc2e31b4afcf','4:22'],
 ['Preparar a reconciliação','Listar quem prejudiquei e querer reparar','10-step-8','f89a0549057511eea0a0eeeeac1e84c2348bbe37','Mulher fala com o grupo','539d672be914e75b54a27c36a313f736501856a0','5:15'],
 ['Reconciliação','Reparar o mal, quando for possível','11-step-9','f921369e057511ee83e8eeeeac1effa147486572','Homem fala com pessoas sentadas em círculo','8d6eda8da666a81543f968ad6afbc6cc96c8b008','6:03'],
 ['Responsabilidade diária','Rever meu dia e corrigir logo','12-step-10','fb5ad2f9057511ee8729eeeeac1ec0fdc53b0600','Mulher fala com o grupo','4699f30f8ac3514956b219576a0a271e1e96319b','4:47'],
 ['Revelação pessoal','Buscar a vontade do Senhor','13-step-11','fc555f95057511eea8d6eeeeac1ed9b358a5138f','Pessoas orando','bdda25bb53aef91ca2f22bd458a5217d3adb0b99','5:15'],
 ['Serviço','Ajudar quem está começando','14-step-12','f758367b057511eebf83eeeeac1e94cb0eda0f8b','Missionários encontram uma mulher','0fe22c245c1ce78b242877b67d99b29b326c73ce','3:37']
];
const P1 = {
 entender: [
  ['Como começa', 'Cada um chega por um caminho: curiosidade, um remédio receitado, rebeldia ou vontade de fugir da dor. Muitos começam ainda muito novos. No início parece alívio, porque o medo, a solidão e o estresse somem por um tempo.', ['profundas necessidades insatisfeitas', 'Spencer W. Kimball, sobre o que Jesus via por trás do erro', 'A Liahona, agosto de 1983']],
  ['Como prende', 'O alívio passa e a pessoa volta cada vez mais. Até que aquilo vira o jeito principal de lidar com a vida. Ela quer parar e não consegue. Por isso não é só um mau hábito nem falta de força de vontade.', ['O vício faz renunciar à liberdade de escolha.', 'Russell M. Nelson', 'A Liahona, janeiro de 1989']],
  ['O que a mentira faz', 'Esconder, diminuir o problema e culpar os outros parece proteger. Na verdade isola a pessoa da família, dos amigos e de Deus. Cada mentira é um fio, e muitos fios viram uma corrente.', null, ['2 Néfi 26:22', 'bofm/2-ne/26?lang=por&id=p22#p22']],
  ['O que a honestidade abre', 'Chega a hora em que a pessoa diz a verdade: “Perdi o controle e preciso de ajuda”. Parece derrota, mas é ali que a recuperação começa. A honestidade sustenta todos os outros passos, e a esperança entra por essa porta.', null, ['Éter 12:27', 'bofm/ether/12?lang=por&id=p27#p27']]
 ],
 agir: [
  ['Deixar o orgulho de lado', 'O orgulho diz “eu paro quando quiser”. A humildade diz “preciso de ajuda”. Não é fácil, mas o preço de continuar na dependência é maior que o preço de se recuperar.', 'Hoje: diga em voz alta, em oração, uma verdade que você vem evitando.'],
  ['Conversar com alguém', 'A primeira conversa é com o Pai Celestial. Depois, escolha uma pessoa em quem você confia: cônjuge, pais, um amigo, o bispo, um terapeuta ou alguém que já se recuperou.', 'Hoje: escolha essa pessoa e combine uma conversa.'],
  ['Participar de uma reunião', 'As reuniões de recuperação da Igreja são gratuitas e confidenciais, presenciais ou on-line. Lá você encontra quem está no mesmo caminho e quem já passou por ele.', 'Hoje: procure a reunião mais perto de você, ou uma on-line.']
 ],
 refletir: [
  { t: 'Perdi o controle?', f: ['Pode roubar-nos a capacidade de decidir', 'Boyd K. Packer, sobre a dependência', 'A Liahona, novembro de 1989'], q: ['O que a dependência está fazendo com a minha vida?'] },
  { t: 'Fome e sede', v: ['Bem-aventurados os que têm fome e sede de justiça, porque eles serão fartos.', 'Mateus 5:6', 'nt/matt/5?lang=por&id=p6#p6'], q: ['Já senti um vazio que não era fome de comida? De onde ele vem?'] },
  { t: 'Honestidade', f: ['a própria essência do evangelho', 'Gordon B. Hinckley, sobre a honestidade', 'Ensign, outubro de 1990'], q: ['Como menti para esconder a dependência, dos outros e de mim? O que isso causou?'] },
  { t: 'Humildade', v: ['E quem encontrar misericórdia e perseverar até o fim, será salvo.', 'Alma 32:13', 'bofm/alma/32?lang=por&id=p13#p13'], q: ['O que aconteceu na minha vida que me fez querer mudar?'] },
  { t: 'Cercado por tentações', v: ['Sei em quem confiei. Meu Deus tem sido meu apoio.', '2 Néfi 4:19–20', 'bofm/2-ne/4?lang=por&id=p19-p20#p19'], q: ['O que posso fazer para confiar mais no Senhor?'] },
  { t: 'Meu valor', v: ['Por esta razão sei que o homem nada é, coisa que nunca havia imaginado.', 'Moisés 1:10', 'pgp/moses/1?lang=por&id=p10#p10'], q: ['De que maneiras eu tenho valor infinito?'] }
 ]
};
const FAM = [
 ['A escolha não foi sua', 'É comum pensar “onde foi que eu errei?”. Mas cada pessoa responde pelas próprias escolhas. Você responde só pela sua reação a elas.', 'Que culpa eu carrego que não é minha?', 5],
 ['Você também precisa de cura', 'Medo, cansaço, raiva, vergonha e solidão são normais em quem ama alguém na dependência. Busque primeiro a paz do Salvador para você. Assim você apoia melhor, seja qual for a decisão da outra pessoa.', 'Qual desses sentimentos está mais forte em mim hoje?', 9],
 ['Apoiar não é controlar', 'Forçar, vigiar ou resolver tudo no lugar da pessoa pode até atrasar a recuperação. Ela precisa dar os próprios passos. Você pode caminhar ao lado.', 'O que estou tentando resolver que só a outra pessoa pode resolver?', 5],
 ['Coloque limites claros', 'Limite é dizer com calma o que você não vai aceitar e o que acontece se ele for quebrado. Comece por um simples e específico, e cumpra. Limite também é amor.', 'Qual limite protege a minha casa hoje?', 53],
 ['Abuso não se tolera', 'Perdoar não é aceitar agressão. O Senhor não espera que você suporte abuso. Saia de perto, fique em segurança e peça ajuda.', null, 58],
 ['Não guarde isso sozinho', 'Procure apoio de pessoas de confiança e participe do grupo de apoio para cônjuges e familiares. Proteja a privacidade de quem está em recuperação: conte só ao necessário.', 'Com quem posso conversar ainda esta semana?', 40]
];
const SALA = [
 ['Antes de começar', '3 min', 'Combinados da turma', ['O que for dito aqui fica aqui.', 'Ninguém é obrigado a falar.', 'Falamos do princípio, sem apontar ninguém.', 'Não damos detalhes de uso nem citamos nomes.']],
 ['Vídeo', '6 min', 'Assistam ao vídeo do 1º passo', 'v'],
 ['Conversa', '7 min', 'Por que é tão difícil dizer “preciso de ajuda”?', ['O que costuma nos impedir?', 'O que muda depois que dizemos?'], 'Dê alguns segundos de silêncio. Se ninguém falar, comece você com um exemplo simples, que não precisa ser sobre dependência.'],
 ['Ideia central', '5 min', 'Não é falta de força de vontade', ['A dependência tira, aos poucos, a liberdade de escolher.', 'A mentira isola.', 'A honestidade abre a porta para a ajuda.'], 'Peça que alguém explique com as próprias palavras.'],
 ['Escritura', '8 min', '“E quem encontrar misericórdia e perseverar até o fim, será salvo.”', ['Alma 32:13. Leiam o versículo inteiro.', 'Que esperança Alma oferece a quem está no fundo do poço?']],
 ['Como ajudar', '8 min', 'Alguém conta a você que está lutando contra um vício. O que fazer?', ['O que dizer primeiro?', 'O que não dizer?', 'Com quem essa pessoa pode contar?'], 'Conduza para três atitudes: ouvir sem julgar, guardar segredo e ir junto buscar ajuda.'],
 ['Convite', '3 min', 'Nesta semana', ['Escreva, só para você, uma verdade que precisa dizer a Deus.', 'Pense em alguém que precisa saber que não está sozinho.']],
 ['Para encerrar', '2 min', 'Onde encontrar ajuda', ['Para começar os 12 passos, procure o bispo ou outro líder da ala ou da estaca.', 'Reuniões de recuperação da Igreja: gratuitas e confidenciais.', 'CAPS AD: atendimento do SUS para álcool e drogas.', 'CVV, 188: alguém para ouvir, a qualquer hora.'], 'Terminem com uma oração. Fique mais alguns minutos na sala, para o caso de alguém querer conversar a sós.']
];
