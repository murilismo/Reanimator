// Capítulo 1, "From the Dark". TEXTO PROVISÓRIO: serve para testar o motor.
// Cena: { bg (string ou função de state), speaker, text (string ou função de state), choices[], next, label, effects }
// Escolha: { text, next, effects: {sanity, karma}, set: {campo: valor}, if: state => bool }
// Som: ambience: 'grilos' ou 'fire' (liga), null (desliga), ausente (mantém); music: false (silencia a trilha), true (volta);
//      sfx: 'nome' ou { name, times, gap }

const porPersonagem = (base, v) => (s) => base + ' ' + (v[s.char] || '');

// RASCUNHO PARA A ABERTURA DO CAP. 2 (só quem fugiu vê o jornal).
// Fundo: (s) => 'jornal_incendio_' + s.labKey
// chapman:   'A velha casa da fazenda Chapman queimou durante a noite. Os vizinhos viram o clarão, mas ninguém chegou a tempo.'
// aylesbury: 'O celeiro abandonado da estrada de Aylesbury foi consumido pelo fogo. A vigília dos bombeiros durou até o amanhecer.'
// armazem:   'O armazém desativado à beira do Miskatonic pegou fogo na madrugada. As chamas se refletiam no rio.'
// Em todos: 'Encontraram também sinais de uma cova aberta no cemitério.'

export const scenes = {
  start: {
    bg: 'sala_miskatonic',
    text: 'Arkham, 1905. Universidade Miskatonic. Quem é você?',
    choices: [
      { text: 'Keith Gardens', set: { char: 'keith' }, next: 'abertura' },
      { text: 'Nathalie "Nat" Hernandéz', set: { char: 'nat' }, next: 'abertura' },
      { text: 'Jackson "Jax" Hightower', set: { char: 'jax' }, next: 'abertura' },
    ],
  },
  abertura: {
    bg: 'sala_miskatonic',
    speaker: 'Herbert West',
    text: porPersonagem('"A vida é um processo químico e físico. A alma é um mito. Se o corpo não apodreceu, ele pode voltar."', {
      keith: '(Você o observa um segundo a mais do que deveria.)',
      nat: '(Você já está pensando em como testar isso.)',
      jax: '(Você sente que, se algo der errado, o peso cairá sobre você.)',
    }),
    next: 'halsey',
  },
  halsey: {
    bg: 'sala_miskatonic',
    speaker: 'Dr. Halsey',
    text: 'Seus experimentos estão suspensos, West. Sem discussão.',
    choices: [
      { text: 'Defender West.', next: 'lab' },
      { text: 'Concordar com o Dr. Halsey.', next: 'lab' },
      { text: 'Ficar calado.', next: 'lab' },
    ],
  },
  lab: {
    bg: 'estrada_noite',
    ambience: 'grilos',
    text: 'Vocês precisam de um lugar discreto. A estrada segue para o lado de Meadow Hill, onde fica a velha fazenda Chapman. Onde montar o laboratório?',
    choices: [
      { text: 'Fazenda Chapman', set: { lab: 'a fazenda Chapman', labKey: 'chapman' }, next: 'obit' },
      { text: 'Celeiro abandonado na estrada de Aylesbury', set: { lab: 'o celeiro da estrada de Aylesbury', labKey: 'aylesbury' }, next: 'obit' },
      { text: 'Armazém desativado à beira do Miskatonic', set: { lab: 'o armazém à beira do Miskatonic', labKey: 'armazem' }, next: 'obit' },
    ],
  },
  obit: {
    bg: 'jornal_obituario',
    text: 'No obituário, West procura um corpo fresco. Quem vocês escolhem?',
    choices: [
      { text: 'Um jovem sem família.', effects: { karma: -1 }, next: 'escavacao' },
      { text: 'Um idoso com velório movimentado.', effects: { karma: -1 }, next: 'escavacao' },
      { text: 'O cemitério de indigentes.', effects: { karma: -1 }, next: 'escavacao' },
    ],
  },
  escavacao: {
    bg: null,
    text: 'A pá corta a terra úmida. Uma vez. Outra. Mais uma.',
    sfx: { name: 'digging', times: 3, gap: 400 },
    next: 'espec1',
  },
  espec1: {
    bg: 'cemiterio_noite',
    text: 'Vocês cavam, carregam o corpo e aplicam o primeiro soro. Nada acontece. O silêncio pesa.',
    effects: { sanity: -15 },
    next: 'soro',
  },
  soro: {
    bg: (s) => 'lab_' + s.labKey,
    ambience: null,
    sfx: 'soro',
    speaker: 'Herbert West',
    text: 'Preparei um segundo soro. Qual concentração?',
    choices: [
      { text: 'Baixa.', effects: { sanity: -10 }, next: 'despertar' },
      { text: 'Média.', effects: { sanity: -17 }, next: 'despertar' },
      { text: 'Alta.', effects: { sanity: -25 }, next: 'despertar' },
    ],
  },
  despertar: {
    bg: (s) => 'lab_' + s.labKey,
    sfx: 'gritos',
    text: 'Antes do fim, o corpo desperta com berros guturais que não parecem humanos.',
    choices: [
      { text: 'Fugir.', effects: { sanity: 5 }, next: 'fugir' },
      { text: 'Ir olhar.', next: 'morte' },
    ],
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
    choices: [{ text: 'Voltar ao início', next: '@restart' }],
  },
};
