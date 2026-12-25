/* Resumo da aula de domingo.
   Nova semana: acrescente a aula nova no COMEÇO de cada lista (português e espanhol) e deixe as antigas embaixo,
   para o link já compartilhado de cada semana (/aula/AAAA-MM-DD) continuar abrindo a aula certa.
   Use sempre um nome novo para a capa e para a imagem do vídeo (ex.: aula-capa-2027-01-03.jpg) e ponha os arquivos em sw.js.
   Escritura: ["nome", "caminho no site da Igreja", "versículo ou intervalo"]. */
window.AULAS = [
  {
    id: "2026-12-27",
    semana: "21 a 27 de dezembro",
    titulo: "Natal: Jesus Cristo, o Libertador prometido",
    capa: "aula-capa.jpg",
    capaAlt: "A pintura “Um Menino Nos Nasceu”, de Simon Dewey, imagem de abertura da lição",
    ideia: "No Natal celebramos que o Messias esperado pelos profetas veio e continua vindo à nossa vida.",
    /* o que será ensinado, por que importa, o que levar para a vida */
    minuto: [
      "Os profetas do Velho Testamento esperaram por séculos um Libertador. A aula mostra que essa esperança começou a se cumprir quando Jesus Cristo nasceu.",
      "Ele não veio só para o povo daquela época. Veio também por você, para tomar sobre Si as suas dores e os seus pecados.",
      "Escolha um título de Jesus Cristo que ajude você a se lembrar Dele durante o próximo ano."
    ],
    /* t título, d explicação, r escritura principal, v texto literal do versículo, s símbolos (opcional) */
    pontos: [
      { t: "Israel esperava um Libertador", d: "O povo de Israel viveu em cativeiro no Egito e na Babilônia, e também sofria pelos próprios pecados. Os profetas lembravam que viria um Messias para libertá-lo.",
        r: ["Isaías 61:1", "ot/isa/61", "1"], v: "O Espírito do Senhor Deus está sobre mim, porque o Senhor me ungiu para pregar boas novas aos mansos; enviou-me a restaurar os contritos de coração, a apregoar liberdade aos cativos, e a abertura de prisão aos presos;" },
      { t: "Os profetas já se alegravam por Ele", d: "Séculos antes de Jesus nascer, os profetas já falavam Dele com alegria. É essa mesma alegria que celebramos no Natal.",
        r: ["Isaías 25:9", "ot/isa/25", "9"], v: "E naquele dia se dirá: Eis que este é o nosso Deus, a quem aguardávamos, e ele nos salvará; este é o Senhor, a quem aguardávamos; na sua salvação nos regozijaremos e nos alegraremos." },
      { t: "Os símbolos apontam para Cristo", d: "Muitos símbolos do Natal e do Velho Testamento nos ajudam a lembrar do Salvador. Veja o que cada um ensina:",
        r: ["João 8:12", "nt/john/8", "12"], v: "Falou-lhes, pois, Jesus outra vez, dizendo: Eu sou a luz do mundo; quem me segue não andará em trevas, mas terá a luz da vida.",
        s: [
          ["Estrela", "Os magos viram a estrela Dele e foram adorá-Lo.", ["Mateus 2:2", "nt/matt/2", "2"]],
          ["Pastor", "O bom Pastor dá a vida pelas ovelhas.", ["João 10:11", "nt/john/10", "11"]],
          ["Cordeiro", "Abraão disse que Deus proveria o cordeiro.", ["Gênesis 22:8", "ot/gen/22", "8"]],
          ["Água", "Quem bebe da água que Ele dá nunca mais tem sede.", ["João 4:7–14", "nt/john/4", "7-14"]],
          ["Rocha", "Ele é o alicerce firme da nossa vida.", ["Isaías 28:16", "ot/isa/28", "16"]],
          ["Renovo", "O ramo novo que nasceria da família de Davi.", ["Isaías 11:1–2", "ot/isa/11", "1-2"]],
          ["Luz", "Quem O segue não anda em trevas.", ["João 8:12", "nt/john/8", "12"]]
        ] },
      { t: "Cada título ensina algo sobre Ele", d: "Jesus Cristo tem muitos nomes nas escrituras, e cada um mostra algo que Ele é para nós. Ele é Conselheiro para quem precisa de direção e Príncipe da Paz para quem está aflito.",
        r: ["Isaías 9:6", "ot/isa/9", "6"], v: "Porque um menino nos nasceu, um filho se nos deu, e o principado está sobre os seus ombros, e o seu nome se chamará Maravilhoso, Conselheiro, Deus Forte, Pai da Eternidade, Príncipe da Paz." },
      { t: "Ele veio para libertar você", d: "O Libertador nasceu num estábulo, em Belém. Ele tomou sobre Si as nossas dores e os nossos pecados, e continua vindo à nossa vida toda vez que O buscamos.",
        r: ["Isaías 53:5", "ot/isa/53", "5"], v: "Porém ele foi ferido pelas nossas transgressões, e moído pelas nossas iniquidades; o castigo que nos traz a paz estava sobre ele, e pelas suas pisaduras fomos sarados." }
    ],
    comentar: [
      "Os profetas esperaram o Messias por séculos. Quando penso nisso, dou mais valor a poder conhecê-Lo hoje.",
      "Gosto do título Príncipe da Paz, porque Ele me dá paz mesmo quando os problemas não vão embora.",
      "Neste Natal, quando eu olhar para uma estrela ou uma luz, quero me lembrar de Jesus Cristo."
    ],
    pergunta: "De que modo cada título influencia o que você sente por Ele?",
    /* outras escrituras da lição, por assunto */
    mais: [
      ["Alegria no Redentor", [["Salmos 35:9", "ot/ps/35", "9"], ["Isaías 25:8–9", "ot/isa/25", "8-9"], ["Isaías 44:21–24", "ot/isa/44", "21-24"], ["Isaías 51:11", "ot/isa/51", "11"], ["Sofonias 3:14–20", "ot/zeph/3", "14-20"], ["Moisés 5:5–11", "pgp/moses/5", "5-11"]]],
      ["Símbolos de Cristo", [["Números 24:17", "ot/num/24", "17"], ["Salmos 23", "ot/ps/23", ""], ["Lucas 15:4–7", "nt/luke/15", "4-7"], ["Êxodo 12:5", "ot/ex/12", "5"], ["1 Pedro 1:18–20", "nt/1-pet/1", "18-20"], ["Jeremias 2:13", "ot/jer/2", "13"], ["2 Samuel 22:2–3", "ot/2-sam/22", "2-3"], ["Jeremias 23:5", "ot/jer/23", "5"], ["Salmos 27:1", "ot/ps/27", "1"], ["Isaías 9:2", "ot/isa/9", "2"]]],
      ["Títulos de Jesus Cristo", [["Salmos 23:1", "ot/ps/23", "1"], ["Salmos 83:18", "ot/ps/83", "18"], ["Isaías 7:14", "ot/isa/7", "14"], ["Isaías 12:2", "ot/isa/12", "2"], ["Isaías 63:16", "ot/isa/63", "16"], ["Amós 4:13", "ot/amos/4", "13"], ["Zacarias 14:16", "ot/zech/14", "16"], ["Moisés 7:53", "pgp/moses/7", "53"]]],
      ["O nascimento de Jesus", [["Mateus 1:18–25", "nt/matt/1", "18-25"], ["Mateus 2:1–12", "nt/matt/2", "1-12"], ["Lucas 1:26–38", "nt/luke/1", "26-38"], ["Lucas 2:1–20", "nt/luke/2", "1-20"]]]
    ],
    /* na área Vídeos aparece a fileira "Para a aula da semana": os de "videos" que existem no acervo, os de "acervo" (ids)
       e, para completar, os do tema (chaves em videos/data.js: conferencia, filmes, vemsegue, jesus, natal...) */
    acervo: ["2015-12-1000-why-we-need-a-savior"],
    acervoTema: "natal",
    video: { t: "Por Que Precisamos de um Salvador", d: "2 min 15 s · vídeo da Igreja sobre o tema da aula", h: "47bdc9531607c3bc2ef436a7f506730a346f6437", capa: "aula-video.jpg" },
    /* título, duração, quem fala, código oficial do vídeo, id no acervo (só se tiver legenda) */
    videos: [
      ["O Menino Jesus: A História da Natividade", "17:56", "Encenação", "b52e6d789281cd7303a2ce4f3b23f376e744b1f5"],
      ["O Dom da Bondade", "12:31", "Presidente Henry B. Eyring", "ac2f32x4v1pn73i4z2ljcrh4ak7bktaayw4zia5b", "2025-12-1040-the-gift-of-kindness"],
      ["Aceitar o Presente", "10:29", "Presidente Timothy L. Farnes", "d7lebtr9l4x4h6o4acg5j7yzxngjuw9obqnpzkr6", "2025-12-1020-accept-the-gift"]
    ],
    link: "https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-old-testament-2026/52?lang=por",
    fonte: "Vem, e Segue-Me — Para Uso em Casa e na Igreja: Velho Testamento 2026"
  }
];
window.AULAS_ES = [
  {
    id: "2026-12-27",
    semana: "21 – 27 de diciembre",
    titulo: "Navidad: Jesucristo, el Libertador prometido",
    capa: "aula-capa.jpg",
    capaAlt: "La pintura “Un niño nos es nacido”, de Simon Dewey, imagen de apertura de la lección",
    ideia: "En Navidad celebramos que el Mesías que esperaban los profetas vino y sigue viniendo a nuestra vida.",
    /* o que será ensinado, por que importa, o que levar para a vida */
    minuto: [
      "Los profetas del Antiguo Testamento esperaron durante siglos a un Libertador. La clase muestra que esa esperanza comenzó a cumplirse cuando nació Jesucristo.",
      "Él no vino solo para el pueblo de aquella época. Vino también por ti, para tomar sobre Sí tus dolores y tus pecados.",
      "Elige un título de Jesucristo que te ayude a recordarlo durante el próximo año."
    ],
    /* t título, d explicação, r escritura principal, v texto literal do versículo, s símbolos (opcional) */
    pontos: [
      { t: "Israel esperaba un Libertador", d: "El pueblo de Israel vivió en cautiverio en Egipto y en Babilonia, y también sufría por sus propios pecados. Los profetas recordaban que vendría un Mesías para libertarlo.",
        r: ["Isaías 61:1", "ot/isa/61", "1"], v: "El espíritu de Jehová el Señor está sobre mí, porque me ha ungido Jehová para proclamar buenas nuevas a los mansos; me ha enviado a vendar a los quebrantados de corazón, a proclamar libertad a los cautivos y a los prisioneros apertura de la cárcel;" },
      { t: "Los profetas ya se alegraban por Él", d: "Siglos antes de que Jesús naciera, los profetas ya hablaban de Él con alegría. Es esa misma alegría la que celebramos en Navidad.",
        r: ["Isaías 25:9", "ot/isa/25", "9"], v: "Y se dirá en aquel día: He aquí, este es nuestro Dios, le hemos esperado, y nos salvará; este es Jehová; le hemos esperado, nos gozaremos y nos alegraremos en su salvación." },
      { t: "Los símbolos señalan a Cristo", d: "Muchos símbolos de la Navidad y del Antiguo Testamento nos ayudan a recordar al Salvador. Mira lo que enseña cada uno:",
        r: ["Juan 8:12", "nt/john/8", "12"], v: "Y Jesús les habló otra vez, diciendo: Yo soy la luz del mundo; el que me sigue no andará en tinieblas, sino que tendrá la luz de la vida.",
        s: [
          ["Estrella", "Los magos vieron Su estrella y fueron a adorarlo.", ["Mateo 2:2", "nt/matt/2", "2"]],
          ["Pastor", "El buen Pastor da Su vida por las ovejas.", ["Juan 10:11", "nt/john/10", "11"]],
          ["Cordero", "Abraham dijo que Dios proveería el cordero.", ["Génesis 22:8", "ot/gen/22", "8"]],
          ["Agua", "Quien bebe del agua que Él da no vuelve a tener sed.", ["Juan 4:7–14", "nt/john/4", "7-14"]],
          ["Roca", "Él es el cimiento firme de nuestra vida.", ["Isaías 28:16", "ot/isa/28", "16"]],
          ["Renuevo", "La rama nueva que nacería de la familia de David.", ["Isaías 11:1–2", "ot/isa/11", "1-2"]],
          ["Luz", "Quien lo sigue no anda en tinieblas.", ["Juan 8:12", "nt/john/8", "12"]]
        ] },
      { t: "Cada título enseña algo sobre Él", d: "Jesucristo tiene muchos nombres en las Escrituras, y cada uno muestra algo que Él es para nosotros. Es Consejero para quien necesita dirección y Príncipe de paz para quien está afligido.",
        r: ["Isaías 9:6", "ot/isa/9", "6"], v: "Porque un niño nos es nacido, hijo nos es dado; y el principado estará sobre su hombro; y se llamará su nombre Admirable, Consejero, Dios fuerte, Padre eterno, Príncipe de paz." },
      { t: "Él vino para libertarte", d: "El Libertador nació en un establo, en Belén. Tomó sobre Sí nuestros dolores y nuestros pecados, y sigue viniendo a nuestra vida cada vez que lo buscamos.",
        r: ["Isaías 53:5", "ot/isa/53", "5"], v: "Mas él herido fue por nuestras transgresiones, molido por nuestras iniquidades; el castigo de nuestra paz fue sobre él, y por sus heridas fuimos nosotros sanados." }
    ],
    comentar: [
      "Los profetas esperaron al Mesías durante siglos. Cuando pienso en eso, valoro más poder conocerlo hoy.",
      "Me gusta el título Príncipe de paz, porque Él me da paz aun cuando los problemas no se van.",
      "Esta Navidad, cuando mire una estrella o una luz, quiero recordar a Jesucristo."
    ],
    pergunta: "¿De qué modo influye cada uno de los títulos en cómo piensas en Él?",
    /* outras escrituras da lição, por assunto */
    mais: [
      ["Gozo en el Redentor", [["Salmos 35:9", "ot/ps/35", "9"], ["Isaías 25:8–9", "ot/isa/25", "8-9"], ["Isaías 44:21–24", "ot/isa/44", "21-24"], ["Isaías 51:11", "ot/isa/51", "11"], ["Sofonías 3:14–20", "ot/zeph/3", "14-20"], ["Moisés 5:5–11", "pgp/moses/5", "5-11"]]],
      ["Símbolos de Cristo", [["Números 24:17", "ot/num/24", "17"], ["Salmos 23", "ot/ps/23", ""], ["Lucas 15:4–7", "nt/luke/15", "4-7"], ["Éxodo 12:5", "ot/ex/12", "5"], ["1 Pedro 1:18–20", "nt/1-pet/1", "18-20"], ["Jeremías 2:13", "ot/jer/2", "13"], ["2 Samuel 22:2–3", "ot/2-sam/22", "2-3"], ["Jeremías 23:5", "ot/jer/23", "5"], ["Salmos 27:1", "ot/ps/27", "1"], ["Isaías 9:2", "ot/isa/9", "2"]]],
      ["Títulos de Jesucristo", [["Salmos 23:1", "ot/ps/23", "1"], ["Salmos 83:18", "ot/ps/83", "18"], ["Isaías 7:14", "ot/isa/7", "14"], ["Isaías 12:2", "ot/isa/12", "2"], ["Isaías 63:16", "ot/isa/63", "16"], ["Amós 4:13", "ot/amos/4", "13"], ["Zacarías 14:16", "ot/zech/14", "16"], ["Moisés 7:53", "pgp/moses/7", "53"]]],
      ["El nacimiento de Jesús", [["Mateo 1:18–25", "nt/matt/1", "18-25"], ["Mateo 2:1–12", "nt/matt/2", "1-12"], ["Lucas 1:26–38", "nt/luke/1", "26-38"], ["Lucas 2:1–20", "nt/luke/2", "1-20"]]]
    ],
    acervo: ["2015-12-1000-why-we-need-a-savior"],
    acervoTema: "natal",
    video: { t: "Por qué necesitamos un Salvador", d: "2 min 15 s · video de la Iglesia sobre el tema de la clase", h: "591f9b234ceacd1cdec91e19f985d8bebc241506", capa: "aula-video.jpg" },
    /* título, duração, quem fala, código oficial do vídeo, id no acervo (só se tiver legenda) */
    videos: [
      ["El Niño Jesús: Un relato de la Natividad", "17:56", "Representación", "e14a9f190543ab652358d77da7bf062d70da5053"],
      ["El regalo de la bondad", "12:31", "Presidente Henry B. Eyring", "wgsc3haxqqkr6k3mwyi8o0a949scnxm2aadscr6i", "2025-12-1040-the-gift-of-kindness"],
      ["Acepten la dádiva", "10:29", "Presidente Timothy L. Farnes", "zvjvtk4fqe6emszebbl5kk5jfnn49y3dq5px6lic", "2025-12-1020-accept-the-gift"]
    ],
    link: "https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-old-testament-2026/52?lang=spa",
    fonte: "Ven, sígueme — Para el hogar y la Iglesia: Antiguo Testamento 2026"
  }
];
window.AULA = window.AULAS[0];
window.AULA_ES = window.AULAS_ES[0];
