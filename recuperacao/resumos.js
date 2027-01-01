/* Resumo de cada parte: a = Assistir, e = Entender (e fim do Refletir), g = Agir */
const RES = {
1: { a: 'O 1º passo é reconhecer a verdade: perdi o controle e preciso da ajuda de Deus e de outras pessoas.', e: ['A dependência começa como alívio e acaba tirando a liberdade de escolher.', 'Esconder o problema isola e prende ainda mais.', 'Dizer a verdade é onde a recuperação começa.'], g: 'Seja humilde, converse com alguém de confiança e participe das reuniões.' },
2: { a: 'O 2º passo é voltar a ter esperança: Deus tem poder para curar, e isso vale também para mim.', e: ['O cansaço e a dúvida são naturais no começo.', 'Ver quem se recuperou ajuda a acreditar.', 'Uma recaída não apaga o progresso.'], g: 'Conheça melhor o amor de Deus, ore com honestidade e leia um pouco por dia.' },
3: { a: 'O 3º passo é uma decisão: entregar a vida aos cuidados do Pai e de Jesus Cristo.', e: ['A decisão é sua, não da família nem dos amigos.', 'Ter medo de confiar é normal, e o Senhor é paciente.', 'A entrega se renova um dia de cada vez.'], g: 'Entregue a Deus o que você não controla, faça a sua parte e renove os convênios.' },
4: { a: 'O 4º passo é escrever sobre a própria vida com honestidade, para enxergar o que precisa de cura.', e: ['O inventário mostra o que está por baixo da dependência.', 'Entram as fraquezas e também os pontos fortes.', 'Comece simples e com a ajuda de um mentor.'], g: 'Ore, sente-se e escreva sobre um assunto de cada vez.' },
5: { a: 'O 5º passo é sair do segredo: contar a verdade a Deus e a quem pode ajudar.', e: ['O segredo isola, e falar com alguém de confiança alivia.', 'Não deixe muito tempo entre o 4º e o 5º passo.', 'O objetivo é ter paz, não reviver os erros.'], g: 'Marque a conversa com o mentor ou com o bispo e, depois, aceite o perdão do Senhor.' },
6: { a: 'O 6º passo é ficar pronto para que Deus mude não só as atitudes, mas também o coração.', e: ['Parar é importante, e o Senhor oferece ainda mais.', 'Algumas fraquezas parecem proteção, mas podem ser soltas.', 'A mudança é aos poucos. Tenha paciência.'], g: 'Conte a Deus em que você quer mudar e fique perto de quem faz bem a você.' },
7: { a: 'O 7º passo é pedir ao Pai, com humildade, que tire de nós o que não conseguimos tirar sozinhos.', e: ['Mudar por conta própria não basta. É preciso pedir ajuda.', 'A mudança acontece nos pequenos momentos do dia.', 'Ter fraquezas não diminui o seu valor.'], g: 'Pare durante o dia, faça uma oração simples e pense nas orações do sacramento.' },
8: { a: 'O 8º passo é preparar o coração: listar quem foi prejudicado e querer fazer as pazes.', e: ['Ainda não é hora de procurar as pessoas.', 'A lista inclui o motivo e também o seu próprio nome.', 'Perdoar solta você, mas não obriga a aceitar maus-tratos.'], g: 'Faça a lista, trabalhe o perdão e ore por quem está nela.' },
9: { a: 'O 9º passo é reparar o mal causado, quando isso for possível e não machucar ninguém.', e: ['Reconheça o erro, sem se justificar.', 'Se o contato puder ferir, converse antes com o mentor.', 'Perdoar é escolha da outra pessoa.'], g: 'Prepare-se, converse com calma e anote as bênçãos que já recebeu.' },
10: { a: 'O 10º passo é cuidar de cada dia: olhar para si mesmo e corrigir logo o que for preciso.', e: ['Um pequeno inventário diário protege o que você conquistou.', 'Admitir o erro cedo evita acumular culpa e raiva.', 'Leve a Deus os sentimentos difíceis antes que cresçam.'], g: 'Comece o dia com uma oração e termine lembrando o que foi bom e o que pode melhorar.' },
11: { a: 'O 11º passo é buscar a vontade do Senhor todos os dias e receber forças para segui-la.', e: ['Deus quer falar com você.', 'A resposta costuma vir de um jeito simples, às vezes por outra pessoa.', 'Ouvir o Senhor se aprende com prática.'], g: 'Ore, estude e reserve alguns minutos de silêncio.' },
12: { a: 'O 12º passo é viver o que aprendeu e levar esperança a outras pessoas.', e: ['A caminhada continua depois do 12º passo.', 'A sua história pode dar esperança a alguém.', 'Ajude sem carregar e lembre-se também das famílias.'], g: 'Sirva em coisas simples, na recuperação, na família e no templo.' },
f: ['Você não é responsável pelas escolhas de quem ama.', 'Cuide de você, apoie sem controlar e coloque limites com carinho.', 'Sua segurança vem primeiro, e você não precisa passar por isso sozinho.']
};
/* O que levar para a conversa com o líder em cada passo (textos do Guia do Membro) */
const LID = {
1: 'Conte que você quer começar. Uma frase simples já basta: “Preciso de ajuda e quero iniciar os 12 passos”.',
2: 'Conte como está a sua esperança hoje. O seu líder pode orar com você e mostrar que você não está sozinho.',
3: 'Conte que você decidiu confiar em Deus e pergunte como pode renovar seus convênios.',
4: 'Antes de escrever o inventário, peça ajuda para encontrar um mentor que acompanhe você.',
5: 'Com o mentor, você compartilha o inventário. Com o bispo ou o presidente de ramo, o que precisar ser confessado. Peça um horário em particular.',
6: 'Conte o que você quer mudar e em que ainda sente dificuldade.',
7: 'Converse sobre o que você está pedindo a Deus e sobre o que tem sentido ao orar.',
8: 'Se perdoar alguém estiver pesado demais, não leve isso sozinho. Converse com o seu líder.',
9: 'Antes de procurar alguém que você prejudicou, peça conselho ao seu mentor ou ao seu líder.',
10: 'Combine conversas de tempos em tempos para contar como estão os seus dias.',
11: 'Conte o que você tem sentido ao orar e estudar. Se quiser, peça uma bênção do sacerdócio.',
12: 'Pergunte como você pode servir e ajudar quem está começando.'
};
