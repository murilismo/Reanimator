// Capítulo 1, "From the Dark". TEXTO PROVISÓRIO: serve para testar o motor.
// Textos em três idiomas: use L(pt, en, es). Nomes próprios ficam intactos
// (Arkham, Miskatonic, Herbert West, Halsey, Keith, Nat, Jax).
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

import { L, locLang } from '../js/engine/i18n.js';

const porPersonagem = (base, v) => (s) => {
  const suf = v[s.char];
  return L(
    [locLang(base, 'pt'), suf && locLang(suf, 'pt')].filter(Boolean).join(' '),
    [locLang(base, 'en'), suf && locLang(suf, 'en')].filter(Boolean).join(' '),
    [locLang(base, 'es'), suf && locLang(suf, 'es')].filter(Boolean).join(' '),
  );
};

// Nomes dos laboratórios e da cova, por labKey (usados nas cenas de fuga e morte).
const LAB = {
  chapman: L('a fazenda Chapman', 'Chapman Farm', 'la granja Chapman'),
  aylesbury: L('o celeiro da estrada de Aylesbury', 'the barn on Aylesbury road', 'el granero del camino de Aylesbury'),
  armazem: L('o armazém ao lado do campus', 'the warehouse beside the campus', 'el almacén junto al campus'),
  default: L('o laboratório', 'the laboratory', 'el laboratorio'),
};
const COVA = {
  chapman: L('no porão', 'in the cellar', 'en el sótano'),
  aylesbury: L('sob o assoalho do celeiro', 'under the barn floorboards', 'bajo el suelo del granero'),
  armazem: L('no subsolo do armazém', 'in the warehouse basement', 'en el sótano del almacén'),
  default: L('no laboratório', 'in the laboratory', 'en el laboratorio'),
};

// RASCUNHO PARA A ABERTURA DO CAP. 2 (só quem fugiu vê o jornal).
// Fundo: (s) => 'jornal_incendio_' + s.labKey
// chapman:   'A velha casa da fazenda Chapman queimou durante a noite. Os vizinhos viram o clarão, mas ninguém chegou a tempo.'
// aylesbury: 'O celeiro abandonado da estrada de Aylesbury foi consumido pelo fogo. A vigília dos bombeiros durou até o amanhecer.'
// armazem:   'O armazém desativado ao lado do campus da Miskatonic pegou fogo na madrugada. As chamas foram vistas de longe, iluminando o campus.'
// Em todos: 'Encontraram também sinais de uma cova aberta no cemitério.'

// Segundo parágrafo do Texto 4, igual para as três reações ao Dr. Halsey.
const PROIBICAO = L(
  'De qualquer maneira, não adiantou. A Universidade proibiu definitivamente os experimentos nefastos.',
  'In any case, it was no use. The University definitively banned the nefarious experiments.',
  'De cualquier manera, no sirvió de nada. La Universidad prohibió definitivamente los experimentos nefastos.',
);

export const scenes = {
  // Narração (sobre preto) e seleção de personagem. Cada \n é uma linha com fade; \n\n cria um espaço.
  start: {
    narration: L(
      'Arkham, 1905…\nUniversidade Miskatonic,\nDepartamento de medicina.\n\nUm estudante notável, conhecido por suas loucuras sobre a natureza da morte e a possibilidade de superá-la artificialmente. Seu nome era Herbert West. Loiro, franzino, olhos azuis, óculos…',
      'Arkham, 1905…\nMiskatonic University,\nDepartment of Medicine.\n\nA remarkable student, known for his mad ideas about the nature of death and the possibility of overcoming it artificially. His name was Herbert West. Blond, slight, blue eyes, glasses…',
      'Arkham, 1905…\nUniversidad Miskatonic,\nDepartamento de Medicina.\n\nUn estudiante notable, conocido por sus locuras sobre la naturaleza de la muerte y la posibilidad de superarla artificialmente. Se llamaba Herbert West. Rubio, enjuto, ojos azules, gafas…',
    ),
    next: 'escolha',
  },
  escolha: {
    text: L(
      'Suas ideias eram amplamente ridicularizadas pela academia. E eu era sua companhia mais próxima.\n\nEstávamos no terceiro ano, a maravilha e o diabolismo de seus experimentos me fascinavam extremamente… Eu era…',
      'His ideas were widely ridiculed by academia. And I was his closest companion.\n\nWe were in our third year; the wonder and the devilry of his experiments fascinated me immensely… I was…',
      'Sus ideas eran ampliamente ridiculizadas por la academia. Y yo era su compañía más cercana.\n\nEstábamos en tercer año; la maravilla y la diablura de sus experimentos me fascinaban enormemente… Yo era…',
    ),
    select: [
      { key: 'keith', name: 'Keith Gardens',
        traits: L('Branco, 1.75 de altura, cabelos castanhos, estrutura franzina.',
          'White, 1.75 m tall, brown hair, slight build.',
          'Blanco, 1,75 de altura, cabello castaño, estructura enjuta.'),
        desc: L('Um jovem estudante de medicina, com aspirações de ter uma vida mediana. Eu gostava de música, defendia valores do tradicionalismo americano, gostava de esportes e era fascinado pela musculatura humana.',
          'A young medical student, aspiring to an ordinary life. I liked music, defended the values of traditional American life, liked sports, and was fascinated by human musculature.',
          'Un joven estudiante de medicina, con aspiraciones de tener una vida común. Me gustaba la música, defendía los valores del tradicionalismo estadounidense, me gustaban los deportes y me fascinaba la musculatura humana.') },
      { key: 'nat', name: 'Nathalie “Nat” Hernandéz',
        traits: L('Latina, 1.67 de altura, cabelos pretos e levemente ondulados até o meio das costas, corpo curvilíneo.',
          'Latina, 1.67 m tall, black hair, lightly wavy down to the middle of her back, curvy build.',
          'Latina, 1,67 de altura, cabello negro y levemente ondulado hasta la mitad de la espalda, cuerpo curvilíneo.'),
        desc: L('Uma jovem estudante de medicina, com aspirações de trabalhar com autópsias, pois eu sonhava em analisar e descobrir causas da morte. Eu costumava manter minhas raízes culturais, gostava de taxidermia e era fascinada por notícias sensacionalistas.',
          'A young medical student, aspiring to work with autopsies, as I dreamed of examining bodies and discovering causes of death. I kept to my cultural roots, liked taxidermy, and was fascinated by sensationalist news.',
          'Una joven estudiante de medicina, con aspiraciones de trabajar con autopsias, pues soñaba con analizar y descubrir causas de muerte. Solía mantener mis raíces culturales, me gustaba la taxidermia y me fascinaban las noticias sensacionalistas.') },
      { key: 'jax', name: 'Jackson “Jax” Hightower',
        traits: L('Negro, 1,89 de altura, cabelos estilo black power curto, corpo atlético e musculoso.',
          'Black, 1.89 m tall, short black-power hair, athletic and muscular build.',
          'Negro, 1,89 de altura, cabello estilo black power corto, cuerpo atlético y musculoso.'),
        desc: L('Um jovem estudante de medicina, com aspirações de me especializar em medicina do esporte, pois eu sonhava em trabalhar com isso. Eu gostava de frequentar salões de dança e clubes da comunidade, de dançar, e era fascinado por jogar futebol americano, atuando como halfback pelo time da universidade Miskatonic.',
          'A young medical student, aspiring to specialize in sports medicine, as I dreamed of working in it. I liked going to dance halls and community clubs, dancing, and was fascinated by playing American football, as halfback for the Miskatonic University team.',
          'Un joven estudiante de medicina, con aspiraciones de especializarme en medicina del deporte, pues soñaba con trabajar en eso. Me gustaba frecuentar salones de baile y clubes de la comunidad, bailar, y me fascinaba jugar al fútbol americano, como halfback del equipo de la Universidad Miskatonic.') },
    ],
    next: 'abertura',
  },
  abertura: {
    bg: 'sala_miskatonic',
    speaker: 'Herbert West',
    text: porPersonagem(L(
      '"A vida é um processo químico e físico. A alma é um mito. Se o corpo não apodreceu, ele pode voltar."',
      '"Life is a chemical and physical process. The soul is a myth. If the body has not rotted, it can return."',
      '"La vida es un proceso químico y físico. El alma es un mito. Si el cuerpo no se ha podrido, puede volver."',
    ), {
      keith: L('(Você o observa um segundo a mais do que deveria.)',
        '(You watch him a second longer than you should.)',
        '(Lo observas un segundo más de lo debido.)'),
      nat: L('(Você já está pensando em como testar isso.)',
        '(You are already thinking about how to test this.)',
        '(Ya estás pensando en cómo probar eso.)'),
      jax: L('(Você sente que, se algo der errado, o peso cairá sobre você.)',
        '(You feel that if something goes wrong, the weight will fall on you.)',
        '(Sientes que, si algo sale mal, el peso caerá sobre ti.)'),
    }),
    paranoid: L('(Ele disse "ele pode voltar". Voltar para quem? Por que olhou para você ao dizer isso?)',
      '(He said "it can return". Return to whom? Why did he look at you when he said it?)',
      '(Dijo "puede volver". ¿Volver adónde? ¿Por qué te miró al decirlo?)'),
    next: 'narra3',
  },
  // Insert de narração (Texto 3): apresenta Halsey antes de ele aparecer.
  narra3: {
    narration: L(
      'O Doutor Allan Halsey era o reitor da Universidade Miskatonic. Muito renomado no meio da medicina local por seu trabalho com o comportamento dos perturbados, ele comandava a escola com firmeza e decisões solidamente embasadas.\n' +
      'Ele sempre foi, em certo nível, conivente com os estudos de West. Até que meu amigo se tornou um inconveniente para a faculdade. E eu sempre fui tolerante com os estudos de Herbert.\n' +
      'Depois que West, em vários experimentos com diferentes soros de animação, maltratou e feriu um número imenso de porquinhos-da-índia, coelhos, gatos, cães e macacos, o Doutor Halsey interditou suas pesquisas.',
      'Doctor Allan Halsey was the dean of Miskatonic University. Highly renowned in local medicine for his work on the behaviour of the disturbed, he ran the school with a firm hand and solidly grounded decisions.\n' +
      'He always, to a certain extent, turned a blind eye to West\'s studies. Until my friend became an inconvenience to the college. And I was always tolerant of Herbert\'s studies.\n' +
      'After West, in various experiments with different reanimation serums, mistreated and injured an immense number of guinea pigs, rabbits, cats, dogs and monkeys, Doctor Halsey shut down his research.',
      'El doctor Allan Halsey era el rector de la Universidad Miskatonic. Muy renombrado en la medicina local por su trabajo con el comportamiento de los perturbados, dirigía la escuela con firmeza y decisiones sólidamente fundamentadas.\n' +
      'Siempre fue, hasta cierto punto, cómplice de los estudios de West. Hasta que mi amigo se convirtió en un inconveniente para la facultad. Y yo siempre fui tolerante con los estudios de Herbert.\n' +
      'Después de que West, en varios experimentos con diferentes sueros de reanimación, maltratara e hiriera a un número inmenso de cobayas, conejos, gatos, perros y monos, el doctor Halsey prohibió sus investigaciones.',
    ),
    next: 'halsey',
  },
  // Aqui nasce a Confiança de Halsey (começa em 50). A barra mexe devagar antes da transição para a narração.
  halsey: {
    bg: 'sala_miskatonic',
    speaker: 'Dr. Halsey',
    text: L('"Seus experimentos estão suspensos, West. Sem discussão."',
      '"Your experiments are suspended, West. No discussion."',
      '"Sus experimentos están suspendidos, West. Sin discusión."'),
    paranoid: L('(Halsey fala com West, mas é a você que ele encara. Ele sabe de algo.)',
      '(Halsey speaks to West, but it is you he stares at. He knows something.)',
      '(Halsey habla con West, pero es a ti a quien mira fijamente. Sabe algo.)'),
    choices: [
      { text: L('Defender West.', 'Defend West.', 'Defender a West.'), effects: { trust: -15 }, lean: ['keith'], next: 'narra4a' },
      { text: L('Concordar com o Dr. Halsey.', 'Agree with Dr. Halsey.', 'Estar de acuerdo con el Dr. Halsey.'), effects: { trust: 15 }, next: 'narra4b' },
      { text: L('Ficar calado.', 'Stay silent.', 'Quedarse callado.'), effects: { trust: 0 }, next: 'narra4c' },
    ],
  },
  // Insert de narração (Texto 4): o 1º parágrafo varia com a reação; o 2º (PROIBICAO) é igual.
  narra4a: {
    narration: L(
      'Eu disse que era injusto. Que àquela altura, interromper os estudos de West era apenas uma medida de contenção de danos à imagem da Miskatonic como instituição, indo contra o progresso científico que estávamos conquistando… Mas nem eu acreditava muito nisso.\n' + PROIBICAO.pt,
      'I said it was unfair. That by then, interrupting West\'s studies was merely damage control for Miskatonic\'s image as an institution, running against the scientific progress we were achieving… But I hardly believed it myself.\n' + PROIBICAO.en,
      'Dije que era injusto. Que a esas alturas, interrumpir los estudios de West era solo una medida de contención de daños a la imagen de la Miskatonic como institución, en contra del progreso científico que estábamos logrando… Pero ni yo mismo lo creía demasiado.\n' + PROIBICAO.es,
    ),
    next: 'narra5',
  },
  narra4b: {
    narration: L(
      'Mesmo com a amizade que me unia a West, eu disse que seria melhor mudarmos o foco para outras pesquisas, mesmo sabendo que não seria fácil convencer o jovem prodígio a parar.\n' + PROIBICAO.pt,
      'Even with the friendship that bound me to West, I said it would be better to shift our focus to other research, even knowing it would not be easy to convince the young prodigy to stop.\n' + PROIBICAO.en,
      'Aun con la amistad que me unía a West, dije que sería mejor cambiar el enfoque hacia otras investigaciones, aun sabiendo que no sería fácil convencer al joven prodigio de parar.\n' + PROIBICAO.es,
    ),
    next: 'narra5',
  },
  narra4c: {
    narration: L(
      'Eu não sabia como reagir, nem o que dizer. Deixei que West defendesse suas teses, enquanto assistia à discussão acadêmica e ética se desenrolar.\n' + PROIBICAO.pt,
      'I did not know how to react, or what to say. I let West defend his theses while I watched the academic and ethical argument unfold.\n' + PROIBICAO.en,
      'No sabía cómo reaccionar, ni qué decir. Dejé que West defendiera sus tesis, mientras observaba cómo se desarrollaba la discusión académica y ética.\n' + PROIBICAO.es,
    ),
    next: 'narra5',
  },
  // Insert de narração (Texto 5): apresenta os três locais antes da escolha.
  narra5: {
    narration: L(
      'A interdição do nosso laboratório e a forte recomendação do Dr. Halsey contra as teorias de West não foram suficientes para dar fim à sua ambição. E eu não sei por que não abandonei o barco antes do naufrágio.\n' +
      'Agora precisávamos de um novo local para montar nosso laboratório clandestino. As opções que tínhamos não eram ideais, mas era o possível para não causar alvoroço.\n' +
      'A Fazenda Chapman, além de Meadow Hill: um lugar afastado da cidade, quieto, mas básico. O casebre era simples demais, apesar de fornecer o disfarce ideal.\n' +
      'O celeiro abandonado na estrada de Aylesbury: outra opção afastada da cidade, mas com uma estrutura maior do que o casebre. Entretanto, a construção estava em más condições.\n' +
      'Um armazém desativado, ao lado do campus da Miskatonic: seguramente, a melhor estrutura. Porém, a logística era complicada, e os riscos de sermos descobertos, muito mais evidentes…',
      'The shutdown of our laboratory and Dr. Halsey\'s stern warning against West\'s theories were not enough to end his ambition. And I do not know why I did not abandon ship before the wreck.\n' +
      'Now we needed a new place to set up our clandestine laboratory. The options we had were not ideal, but they were what we could manage without causing a stir.\n' +
      'Chapman Farm, beyond Meadow Hill: a place far from town, quiet, but basic. The cottage was too simple, though it provided the ideal cover.\n' +
      'The abandoned barn on Aylesbury road: another option far from town, but with a larger structure than the cottage. The building, however, was in poor condition.\n' +
      'A disused warehouse, beside the Miskatonic campus: surely the best structure. But the logistics were complicated, and the risks of being discovered far more evident…',
      'La clausura de nuestro laboratorio y la firme advertencia del Dr. Halsey contra las teorías de West no fueron suficientes para poner fin a su ambición. Y no sé por qué no abandoné el barco antes del naufragio.\n' +
      'Ahora necesitábamos un nuevo lugar para montar nuestro laboratorio clandestino. Las opciones que teníamos no eran ideales, pero eran lo posible para no causar revuelo.\n' +
      'La granja Chapman, más allá de Meadow Hill: un lugar alejado de la ciudad, tranquilo, pero básico. La casucha era demasiado simple, aunque proporcionaba el disfraz ideal.\n' +
      'El granero abandonado en el camino de Aylesbury: otra opción alejada de la ciudad, pero con una estructura mayor que la casucha. Sin embargo, la construcción estaba en mal estado.\n' +
      'Un almacén en desuso, junto al campus de la Miskatonic: seguramente, la mejor estructura. Pero la logística era complicada, y los riesgos de ser descubiertos, mucho más evidentes…',
    ),
    next: 'lab',
  },
  lab: {
    bg: 'estrada_noite',
    ambience: 'grilos',
    text: L('Onde montar o laboratório?', 'Where should we set up the laboratory?', '¿Dónde montar el laboratorio?'),
    choices: [
      { text: L('Fazenda Chapman', 'Chapman Farm', 'Granja Chapman'), set: { labKey: 'chapman' }, next: 'narra6' },
      { text: L('Celeiro abandonado na estrada de Aylesbury', 'Abandoned barn on Aylesbury road', 'Granero abandonado en el camino de Aylesbury'), set: { labKey: 'aylesbury' }, next: 'narra6' },
      { text: L('Armazém desativado ao lado do campus', 'Disused warehouse beside the campus', 'Almacén en desuso junto al campus'), set: { labKey: 'armazem' }, next: 'narra6' },
    ],
  },
  // Insert de narração (Texto 6): entra entre a escolha do laboratório e o obituário.
  narra6: {
    narration: L(
      'Enquanto estávamos no laboratório da Universidade, jamais precisávamos ir atrás de espécimes nós mesmos. Era tudo fornecido pela instituição.\n' +
      'Então, começamos a procurar as oportunidades ideais, acompanhando os obituários do jornal.\n' +
      'Agíamos como carniceiros, sempre procurando os cadáveres mais frescos que pudéssemos encontrar.',
      'While we were in the University laboratory, we never needed to fetch specimens ourselves. Everything was provided by the institution.\n' +
      'So we began looking for the ideal opportunities, following the obituaries in the newspaper.\n' +
      'We acted like butchers, always seeking the freshest corpses we could find.',
      'Mientras estábamos en el laboratorio de la Universidad, jamás necesitábamos ir a buscar especímenes nosotros mismos. Todo lo proporcionaba la institución.\n' +
      'Entonces, empezamos a buscar las oportunidades ideales, siguiendo los obituarios del periódico.\n' +
      'Actuábamos como carniceros, buscando siempre los cadáveres más frescos que pudiéramos encontrar.',
    ),
    next: 'obit',
  },
  // Karma (escala -3 a +3 por escolha): quanto mais dano a terceiros, mais pesa. O cemitério é o caminho mais fácil.
  obit: {
    bg: 'jornal_obituario',
    text: L('No obituário, West procura um corpo fresco. Quem vocês escolhem?',
      'In the obituary, West looks for a fresh body. Whom do you choose?',
      'En el obituario, West busca un cuerpo fresco. ¿A quién eligen?'),
    choices: [
      { text: L('Um jovem sem família.', 'A young man with no family.', 'Un joven sin familia.'), effects: { karma: -2 }, next: 'narra8' },
      { text: L('Um idoso com velório movimentado.', 'An old man with a busy wake.', 'Un anciano con un velorio concurrido.'), effects: { karma: -1 }, next: 'narra8' },
      { text: L('O cemitério de indigentes.', "The paupers' cemetery.", 'El cementerio de indigentes.'), effects: { karma: -1 }, lean: ['nat'], next: 'narra8' },
    ],
  },
  // Insert de narração (Texto 8): entra entre o obituário e a escavação. Fica em silêncio de propósito
  // (o som das pás entra só na cena seguinte, para dar impacto).
  narra8: {
    narration: L(
      'Realizamos uma tarefa repulsiva naquela madrugada.\n' +
      'Com pás e lamparinas a óleo, o processo de escavação era sórdido, e ficamos felizes quando nossas pás encontraram o caixão.',
      'We carried out a repulsive task that night.\n' +
      'With shovels and oil lamps, the digging was sordid work, and we were glad when our shovels found the coffin.',
      'Realizamos una tarea repulsiva aquella madrugada.\n' +
      'Con palas y lámparas de aceite, el proceso de excavación era sórdido, y nos alegramos cuando nuestras palas encontraron el ataúd.',
    ),
    next: 'escavacao',
  },
  escavacao: {
    bg: null,
    text: L('A pá corta a terra úmida. Uma vez. Outra. Mais uma.',
      'The shovel cuts the damp earth. Once. Again. Once more.',
      'La pala corta la tierra húmeda. Una vez. Otra. Una más.'),
    sfx: { name: 'digging', times: 3, gap: 400 },
    next: 'espec1',
  },
  // Primeira perda FIXA (-15): deixa a Sanidade baixa o bastante para os testes seguintes poderem falhar.
  espec1: {
    bg: 'cemiterio_noite',
    text: L('Vocês cavam, carregam o corpo e aplicam o primeiro soro. Nada acontece. O silêncio pesa.',
      'You dig, carry the body and apply the first serum. Nothing happens. The silence weighs heavy.',
      'Cavan, cargan el cuerpo y aplican el primer suero. No pasa nada. El silencio pesa.'),
    morbid: L('A carne já cedia sob os dedos, fria e mole, e você reparou em cada detalhe sem querer.',
      'The flesh already yielded under your fingers, cold and soft, and you noticed every detail without meaning to.',
      'La carne ya cedía bajo los dedos, fría y blanda, y reparaste en cada detalle sin querer.'),
    effects: { sanity: -15 },
    next: 'narra7',
  },
  // Insert de narração (Texto 7): entra antes da cena do soro.
  narra7: {
    narration: L(
      'O soro sempre variava, com o intuito de atingir os resultados esperados da reanimação.\n' +
      'A base consistia em um composto de adrenalina, microdoses de estricnina, fósforo branco, e um composto de éter com tecidos biológicos.\n' +
      'E a isso, costumávamos adicionar um estabilizador químico à base de formaldeído.\n' +
      'Vez ou outra, exausto de tanto pensar e experimentar com diferentes concentrações, West me pedia para definir as concentrações do soro.\n' +
      'E foi assim depois do primeiro soro com aquele cadáver.',
      'The serum always varied, in pursuit of the expected results of reanimation.\n' +
      'The base consisted of a compound of adrenaline, microdoses of strychnine, white phosphorus, and a compound of ether with biological tissues.\n' +
      'And to this we used to add a chemical stabilizer based on formaldehyde.\n' +
      'Now and then, exhausted from so much thinking and experimenting with different concentrations, West would ask me to set the serum concentrations.\n' +
      'And so it was after the first serum with that corpse.',
      'El suero siempre variaba, con el fin de alcanzar los resultados esperados de la reanimación.\n' +
      'La base consistía en un compuesto de adrenalina, microdosis de estricnina, fósforo blanco, y un compuesto de éter con tejidos biológicos.\n' +
      'Y a eso, solíamos añadir un estabilizador químico a base de formaldehído.\n' +
      'De vez en cuando, exhausto de tanto pensar y experimentar con diferentes concentraciones, West me pedía definir las concentraciones del suero.\n' +
      'Y así fue después del primer suero con aquel cadáver.',
    ),
    next: 'soro',
  },
  // A concentração agora define a DIFICULDADE do teste na cena seguinte (despertar).
  soro: {
    bg: (s) => 'lab_' + s.labKey,
    ambience: null,
    sfx: 'soro',
    speaker: 'Herbert West',
    text: L('Preparei um segundo soro. Qual concentração de fósforo branco devemos usar nesse?',
      'I have prepared a second serum. What concentration of white phosphorus should we use in this one?',
      'Preparé un segundo suero. ¿Qué concentración de fósforo blanco debemos usar en este?'),
    paranoid: L('(Ele sorri ao perguntar. Por que pergunta a você?)',
      '(He smiles as he asks. Why is he asking you?)',
      '(Sonríe al preguntar. ¿Por qué te pregunta a ti?)'),
    choices: [
      { text: L('Baixa.', 'Low.', 'Baja.'), set: { dose: 'baixa' }, next: 'despertar' },
      { text: L('Média.', 'Medium.', 'Media.'), set: { dose: 'media' }, next: 'despertar' },
      { text: L('Alta.', 'High.', 'Alta.'), set: { dose: 'alta' }, next: 'despertar' },
    ],
  },
  despertar: {
    bg: (s) => 'lab_' + s.labKey,
    sfx: 'gritos',
    text: L('Antes do fim, o corpo desperta com berros guturais que não parecem humanos.',
      'Before the end, the body wakes with guttural screams that do not sound human.',
      'Antes del final, el cuerpo despierta con gritos guturales que no parecen humanos.'),
    morbid: L('Os músculos se contorcem sob a pele, cada fibra reagindo, e você não consegue desviar o olhar.',
      'The muscles writhe beneath the skin, every fibre reacting, and you cannot look away.',
      'Los músculos se retuercen bajo la piel, cada fibra reaccionando, y no puedes apartar la mirada.'),
    test: (s) => ({
      baixa: { difficulty: 'normal',  loss: { success: 2, failure: '1d6' } },
      media: { difficulty: 'hard',    loss: { success: 3, failure: '1d8' } },
      alta:  { difficulty: 'extreme', loss: { success: 4, failure: '2d6' } },
    }[s.dose] || { difficulty: 'normal', loss: { success: 2, failure: '1d6' } }),
    choices: [
      { text: L('Fugir.', 'Run.', 'Huir.'), effects: { sanity: 5 }, lean: ['jax'], next: 'narra9' },
      { text: L('Ir olhar.', 'Go look.', 'Ir a mirar.'), dark: true, lean: ['nat'], next: 'morte' },
    ],
  },
  // Insert de narração (Texto 9): só para quem foge; entra antes da cena do incêndio.
  // Função de state: o lugar da cova muda conforme o laboratório escolhido.
  narra9: {
    narration: (s) => {
      const cova = COVA[s.labKey] || COVA.default;
      return L(
        'As esperanças já estavam se esgotando, pela falta de sinais do nosso prêmio pavoroso, que jazia na mesa de dissecação improvisada no laboratório.\n' +
        'Já havíamos aberto a cova ' + cova.pt + ', e iríamos descartar o nosso fracasso ao amanhecer.\n' +
        'Como animais desabalados, West e eu saltamos a janela mais próxima, revirando tubos, lâmpadas e pipetas, mergulhando loucamente no abismo estrelado daquela noite.',
        'Hope was already running out, for want of any sign of our dreadful prize, lying on the improvised dissecting table in the laboratory.\n' +
        'We had already opened the grave ' + cova.en + ', and we would dispose of our failure at dawn.\n' +
        'Like panicked animals, West and I leapt through the nearest window, upending tubes, lamps and pipettes, plunging madly into the starry abyss of that night.',
        'Las esperanzas ya se estaban agotando, por falta de señales de nuestro espantoso premio, que yacía en la mesa de disección improvisada del laboratorio.\n' +
        'Ya habíamos abierto la fosa ' + cova.es + ', e íbamos a deshacernos de nuestro fracaso al amanecer.\n' +
        'Como animales despavoridos, West y yo saltamos por la ventana más cercana, volcando tubos, lámparas y pipetas, sumergiéndonos locamente en el abismo estrellado de aquella noche.',
      );
    },
    next: 'fugir',
  },
  fugir: {
    bg: (s) => 'incendio_' + s.labKey,
    music: false,
    ambience: 'fire',
    text: (s) => {
      const lab = LAB[s.labKey] || LAB.default;
      return L(
        'Você escapa. Atrás de você, ' + lab.pt + ' arde na noite. Você não olha para trás.\n\n(Fim do Cap. 1. O Cap. 2 ainda não existe.)',
        'You escape. Behind you, ' + lab.en + ' burns in the night. You do not look back.\n\n(End of Chapter 1. Chapter 2 does not exist yet.)',
        'Escapas. Detrás de ti, ' + lab.es + ' arde en la noche. No miras atrás.\n\n(Fin del Cap. 1. El Cap. 2 aún no existe.)',
      );
    },
    choices: [{ text: L('Recomeçar', 'Restart', 'Reiniciar'), next: '@restart' }],
  },
  morte: {
    bg: (s) => 'incendio_' + s.labKey,
    music: false,
    ambience: 'fire',
    text: (s) => {
      const lab = LAB[s.labKey] || LAB.default;
      return L(
        'Você se aproxima. Os berros cessam, e as chamas tomam ' + lab.pt + '. Você não sai.\n\nConquista: Curiosidade Fatal.\n"Alguns sons deviam ser deixados no escuro."',
        'You approach. The screams cease, and the flames take ' + lab.en + '. You do not leave.\n\nAchievement: Fatal Curiosity.\n"Some sounds should be left in the dark."',
        'Te acercas. Los gritos cesan, y las llamas toman ' + lab.es + '. No sales.\n\nLogro: Curiosidad Fatal.\n"Algunos sonidos deberían dejarse en la oscuridad."',
      );
    },
    choices: [{ text: L('Recomeçar', 'Restart', 'Reiniciar'), next: '@restart' }],
  },
};
