// Capítulo 1, "From the Dark". TEXTO PROVISÓRIO: serve para testar o motor.
// Cena: { bg, speaker, text, choices[], next, label, effects, test, morbid, paranoid }
// Escolha: { text, next, effects: {sanity, karma, trust}, set: {campo: valor}, if: state => bool,
//            dark: true (brilha com Fascínio mórbido), lean: ['nat', 'jax'] (brilho suave para esses personagens; nada é bloqueado) }
// Karma: peso por escolha de -3 a +3; o total acumulado não tem teto (limiares dos finais definidos depois).
// Confiança de Halsey (trust): 0 a 100, começa em 50; a barra só aparece com Halsey em cena.
// Som: ambience: 'grilos' ou 'fire' (liga), null (desliga), ausente (mantém); music: false (silencia a trilha), true (volta);
//      sfx: 'nome' ou { name, times, gap }
// Teste de Sanidade: test: { difficulty: 'normal'|'hard'|'extreme', loss: { success, failure } } (número ou 'NdM'),
//      ou função (state) => test. O teste roda depois do texto e antes das escolhas.
// Narração: { narration: 'texto' ou (state) => 'texto', next, hold? }. Seleção: { text (cabeçalho), select: [{key,name,traits,desc}], next }.
// Loucura: morbid (texto extra com Fixação no corpo), paranoid (texto extra com Paranoia).

const porPersonagem = (base, v) => (s) => base + ' ' + (v[s.char] || '');

// RASCUNHO PARA A ABERTURA DO CAP. 2 (só quem fugiu vê o jornal).
// Fundo: (s) => 'jornal_incendio_' + s.labKey
// chapman:   'A velha casa da fazenda Chapman queimou durante a noite. Os vizinhos viram o clarão, mas ninguém chegou a tempo.'
// aylesbury: 'O celeiro abandonado da estrada de Aylesbury foi consumido pelo fogo. A vigília dos bombeiros durou até o amanhecer.'
// armazem:   'O armazém desativado ao lado do campus da Miskatonic pegou fogo na madrugada. As chamas foram vistas de longe, iluminando o campus.'
// Em todos: 'Encontraram também sinais de uma cova aberta no cemitério.'

// Segundo parágrafo do Texto 4, igual para as três reações ao Dr. Halsey.
const PROIBICAO = 'De qualquer maneira, não adiantou. A Universidade proibiu definitivamente os experimentos nefastos.';

export const scenes = {
  // Narração (sobre preto) e seleção de personagem. Cada \n é uma linha com fade; \n\n cria um espaço.
  start: {
    narration: 'Arkham, 1905…\nUniversidade Miskatonic,\nDepartamento de medicina.\n\nUm estudante notável, conhecido por suas loucuras sobre a natureza da morte e a possibilidade de superá-la artificialmente. Seu nome era Herbert West. Loiro, franzino, olhos azuis, óculos…',
    next: 'escolha',
  },
  escolha: {
    text: 'Suas ideias eram amplamente ridicularizadas pela academia. E eu era sua companhia mais próxima.\n\nEstávamos no terceiro ano, a maravilha e o diabolismo de seus experimentos me fascinavam extremamente… Eu era…',
    select: [
      { key: 'keith', name: 'Keith Gardens', traits: 'Branco, 1.75 de altura, cabelos castanhos, estrutura franzina.',
        desc: 'Um jovem estudante de medicina, com aspirações de ter uma vida mediana. Eu gostava de música, defendia valores do tradicionalismo americano, gostava de esportes e era fascinado pela musculatura humana.' },
      { key: 'nat', name: 'Nathalie “Nat” Hernandéz', traits: 'Latina, 1.67 de altura, cabelos pretos e levemente ondulados até o meio das costas, corpo curvilíneo.',
        desc: 'Uma jovem estudante de medicina, com aspirações de trabalhar com autópsias, pois eu sonhava em analisar e descobrir causas da morte. Eu costumava manter minhas raízes culturais, gostava de taxidermia e era fascinada por notícias sensacionalistas.' },
      { key: 'jax', name: 'Jackson “Jax” Hightower', traits: 'Negro, 1,89 de altura, cabelos estilo black power curto, corpo atlético e musculoso.',
        desc: 'Um jovem estudante de medicina, com aspirações de me especializar em medicina do esporte, pois eu sonhava em trabalhar com isso. Eu gostava de frequentar salões de dança e clubes da comunidade, de dançar, e era fascinado por jogar futebol americano, atuando como halfback pelo time da universidade Miskatonic.' },
    ],
    next: 'abertura',
  },
  abertura: {
    bg: 'sala_miskatonic',
    speaker: 'Herbert West',
    text: porPersonagem('"A vida é um processo químico e físico. A alma é um mito. Se o corpo não apodreceu, ele pode voltar."', {
      keith: '(Você o observa um segundo a mais do que deveria.)',
      nat: '(Você já está pensando em como testar isso.)',
      jax: '(Você sente que, se algo der errado, o peso cairá sobre você.)',
    }),
    paranoid: '(Ele disse "ele pode voltar". Voltar para quem? Por que olhou para você ao dizer isso?)',
    next: 'narra3',
  },
  // Insert de narração (Texto 3): apresenta Halsey antes de ele aparecer.
  narra3: {
    narration:
      'O Doutor Allan Halsey era o reitor da Universidade Miskatonic. Muito renomado no meio da medicina local por seu trabalho com o comportamento dos perturbados, ele comandava a escola com firmeza e decisões solidamente embasadas.\n' +
      'Ele sempre foi, em certo nível, conivente com os estudos de West. Até que meu amigo se tornou um inconveniente para a faculdade. E eu sempre fui tolerante com os estudos de Herbert.\n' +
      'Depois que West, em vários experimentos com diferentes soros de animação, maltratou e feriu um número imenso de porquinhos-da-índia, coelhos, gatos, cães e macacos, o Doutor Halsey interditou suas pesquisas.',
    next: 'halsey',
  },
  // Aqui nasce a Confiança de Halsey (começa em 50). A barra mexe devagar antes da transição para a narração.
  halsey: {
    bg: 'sala_miskatonic',
    speaker: 'Dr. Halsey',
    text: '"Seus experimentos estão suspensos, West. Sem discussão."',
    paranoid: '(Halsey fala com West, mas é a você que ele encara. Ele sabe de algo.)',
    choices: [
      { text: 'Defender West.', effects: { trust: -15 }, next: 'narra4a' },
      { text: 'Concordar com o Dr. Halsey.', effects: { trust: 15 }, next: 'narra4b' },
      { text: 'Ficar calado.', effects: { trust: 0 }, next: 'narra4c' },
    ],
  },
  // Insert de narração (Texto 4): o 1º parágrafo varia com a reação; o 2º (PROIBICAO) é igual.
  narra4a: {
    narration:
      'Eu disse que era injusto. Que àquela altura, interromper os estudos de West era apenas uma medida de contenção de danos à imagem da Miskatonic como instituição, indo contra o progresso científico que estávamos conquistando… Mas nem eu acreditava muito nisso.\n' +
      PROIBICAO,
    next: 'narra5',
  },
  narra4b: {
    narration:
      'Mesmo com a amizade que me unia a West, eu disse que seria melhor mudarmos o foco para outras pesquisas, mesmo sabendo que não seria fácil convencer o jovem prodígio a parar.\n' +
      PROIBICAO,
    next: 'narra5',
  },
  narra4c: {
    narration:
      'Eu não sabia como reagir, nem o que dizer. Deixei que West defendesse suas teses, enquanto assistia à discussão acadêmica e ética se desenrolar.\n' +
      PROIBICAO,
    next: 'narra5',
  },
  // Insert de narração (Texto 5): apresenta os três locais antes da escolha.
  narra5: {
    narration:
      'A interdição do nosso laboratório e a forte recomendação do Dr. Halsey contra as teorias de West não foram suficientes para dar fim à sua ambição. E eu não sei por que não abandonei o barco antes do naufrágio.\n' +
      'Agora precisávamos de um novo local para montar nosso laboratório clandestino. As opções que tínhamos não eram ideais, mas era o possível para não causar alvoroço.\n' +
      'A Fazenda Chapman, além de Meadow Hill: um lugar afastado da cidade, quieto, mas básico. O casebre era simples demais, apesar de fornecer o disfarce ideal.\n' +
      'O celeiro abandonado na estrada de Aylesbury: outra opção afastada da cidade, mas com uma estrutura maior do que o casebre. Entretanto, a construção estava em más condições.\n' +
      'Um armazém desativado, ao lado do campus da Miskatonic: seguramente, a melhor estrutura. Porém, a logística era complicada, e os riscos de sermos descobertos, muito mais evidentes…',
    next: 'lab',
  },
  lab: {
    bg: 'estrada_noite',
    ambience: 'grilos',
    text: 'Onde montar o laboratório?',
    choices: [
      { text: 'Fazenda Chapman', set: { lab: 'a fazenda Chapman', labKey: 'chapman' }, next: 'narra6' },
      { text: 'Celeiro abandonado na estrada de Aylesbury', set: { lab: 'o celeiro da estrada de Aylesbury', labKey: 'aylesbury' }, next: 'narra6' },
      { text: 'Armazém desativado ao lado do campus', set: { lab: 'o armazém ao lado do campus', labKey: 'armazem' }, next: 'narra6' },
    ],
  },
  // Insert de narração (Texto 6): entra entre a escolha do laboratório e o obituário.
  narra6: {
    narration:
      'Enquanto estávamos no laboratório da Universidade, jamais precisávamos ir atrás de espécimes nós mesmos. Era tudo fornecido pela instituição.\n' +
      'Então, começamos a procurar as oportunidades ideais, acompanhando os obituários do jornal.\n' +
      'Agíamos como carniceiros, sempre procurando os cadáveres mais frescos que pudéssemos encontrar.',
    next: 'obit',
  },
  // Karma (escala -3 a +3 por escolha): quanto mais dano a terceiros, mais pesa. O cemitério é o caminho mais fácil.
  obit: {
    bg: 'jornal_obituario',
    text: 'No obituário, West procura um corpo fresco. Quem vocês escolhem?',
    choices: [
      { text: 'Um jovem sem família.', effects: { karma: -2 }, next: 'narra8' },
      { text: 'Um idoso com velório movimentado.', effects: { karma: -1 }, next: 'narra8' },
      { text: 'O cemitério de indigentes.', effects: { karma: -1 }, lean: ['nat'], next: 'narra8' },
    ],
  },
  // Insert de narração (Texto 8): entra entre o obituário e a escavação. Fica em silêncio de propósito
  // (o som das pás entra só na cena seguinte, para dar impacto).
  narra8: {
    narration:
      'Realizamos uma tarefa repulsiva naquela madrugada.\n' +
      'Com pás e lamparinas a óleo, o processo de escavação era sórdido, e ficamos felizes quando nossas pás encontraram o caixão.',
    next: 'escavacao',
  },
  escavacao: {
    bg: null,
    text: 'A pá corta a terra úmida. Uma vez. Outra. Mais uma.',
    sfx: { name: 'digging', times: 3, gap: 400 },
    next: 'espec1',
  },
  // Primeira perda FIXA (-15): deixa a Sanidade baixa o bastante para os testes seguintes poderem falhar.
  espec1: {
    bg: 'cemiterio_noite',
    text: 'Vocês cavam, carregam o corpo e aplicam o primeiro soro. Nada acontece. O silêncio pesa.',
    morbid: 'A carne já cedia sob os dedos, fria e mole, e você reparou em cada detalhe sem querer.',
    effects: { sanity: -15 },
    next: 'narra7',
  },
  // Insert de narração (Texto 7): entra antes da cena do soro.
  narra7: {
    narration:
      'O soro sempre variava, com o intuito de atingir os resultados esperados da reanimação.\n' +
      'A base consistia em um composto de adrenalina, microdoses de estricnina, fósforo branco, e um composto de éter com tecidos biológicos.\n' +
      'E a isso, costumávamos adicionar um estabilizador químico à base de formaldeído.\n' +
      'Vez ou outra, exausto de tanto pensar e experimentar com diferentes concentrações, West me pedia para definir as concentrações do soro.\n' +
      'Lembro de uma vez, logo depois de montarmos nosso laboratório clandestino, em que ele me perguntou qual seria a concentração de fósforo branco para o teste com o espécime que tínhamos.',
    next: 'soro',
  },
  // A concentração agora define a DIFICULDADE do teste na cena seguinte (despertar).
  soro: {
    bg: (s) => 'lab_' + s.labKey,
    ambience: null,
    sfx: 'soro',
    speaker: 'Herbert West',
    text: 'Preparei um segundo soro. Qual concentração de fósforo branco devemos usar nesse?',
    paranoid: '(Ele sorri ao perguntar. Por que pergunta a você?)',
    choices: [
      { text: 'Baixa.', set: { dose: 'baixa' }, next: 'despertar' },
      { text: 'Média.', set: { dose: 'media' }, next: 'despertar' },
      { text: 'Alta.', set: { dose: 'alta' }, next: 'despertar' },
    ],
  },
  despertar: {
    bg: (s) => 'lab_' + s.labKey,
    sfx: 'gritos',
    text: 'Antes do fim, o corpo desperta com berros guturais que não parecem humanos.',
    morbid: 'Os músculos se contorcem sob a pele, cada fibra reagindo, e você não consegue desviar o olhar.',
    test: (s) => ({
      baixa: { difficulty: 'normal',  loss: { success: 2, failure: '1d6' } },
      media: { difficulty: 'hard',    loss: { success: 3, failure: '1d8' } },
      alta:  { difficulty: 'extreme', loss: { success: 4, failure: '2d6' } },
    }[s.dose] || { difficulty: 'normal', loss: { success: 2, failure: '1d6' } }),
    choices: [
      { text: 'Fugir.', effects: { sanity: 5 }, lean: ['jax'], next: 'narra9' },
      { text: 'Ir olhar.', dark: true, lean: ['nat'], next: 'morte' },
    ],
  },
  // Insert de narração (Texto 9): só para quem foge; entra antes da cena do incêndio.
  // Função de state: o lugar da cova muda conforme o laboratório escolhido.
  narra9: {
    narration: (s) => {
      const cova = {
        chapman: 'no porão',
        aylesbury: 'sob o assoalho do celeiro',
        armazem: 'no subsolo do armazém',
      }[s.labKey] || 'no laboratório';
      return (
        'As esperanças já estavam se esgotando, pela falta de sinais do nosso prêmio pavoroso, que jazia na mesa de dissecação improvisada no laboratório.\n' +
        'Já havíamos aberto a cova ' + cova + ', e iríamos descartar o nosso fracasso ao amanhecer.\n' +
        'Como animais desabalados, West e eu saltamos a janela mais próxima, revirando tubos, lâmpadas e pipetas, mergulhando loucamente no abismo estrelado daquela noite.'
      );
    },
    next: 'fugir',
  },
  fugir: {
    bg: (s) => 'incendio_' + s.labKey,
    music: false,
    ambience: 'fire',
    text: (s) => 'Você escapa. Atrás de você, ' + s.lab + ' arde na noite. Você não olha para trás.\n\n(Fim do Cap. 1. O Cap. 2 ainda não existe.)',
    choices: [{ text: 'Recomeçar', next: '@restart' }],
  },
  morte: {
    bg: (s) => 'incendio_' + s.labKey,
    music: false,
    ambience: 'fire',
    text: (s) => 'Você se aproxima. Os berros cessam, e as chamas tomam ' + s.lab + '. Você não sai.\n\nConquista: Curiosidade Fatal.\n"Alguns sons deviam ser deixados no escuro."',
    choices: [{ text: 'Recomeçar', next: '@restart' }],
  },
};
