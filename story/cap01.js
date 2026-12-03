// Capítulo 1, "From the Dark". TEXTO PROVISÓRIO: serve para testar o motor.
// Cena: { bg (string ou função de state), speaker, text (string ou função de state), choices[], next, label, effects }
// Escolha: { text, next, effects: {sanity, karma}, set: {campo: valor}, if: state => bool }

const porPersonagem = (base, v) => (s) => base + ' ' + (v[s.char] || '');

// Notícia do incêndio, uma por laboratório (texto provisório).
const noticia = {
  chapman: 'A velha casa da fazenda Chapman queimou durante a noite. Os vizinhos viram o clarão, mas ninguém chegou a tempo.',
  aylesbury: 'O celeiro abandonado da estrada de Aylesbury foi consumido pelo fogo. A vigília dos bombeiros durou até o amanhecer.',
  armazem: 'O armazém desativado à beira do Miskatonic pegou fogo na madrugada. As chamas se refletiam no rio.',
};
const jornalDoIncendio = (s) => noticia[s.labKey] + ' Encontraram também sinais de uma cova aberta no cemitério.';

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
      { text: 'Um jovem sem família.', effects: { karma: -1 }, next: 'espec1' },
      { text: 'Um idoso com velório movimentado.', effects: { karma: -1 }, next: 'espec1' },
      { text: 'O cemitério de indigentes.', effects: { karma: -1 }, next: 'espec1' },
    ],
  },
  espec1: {
    bg: 'cemiterio_noite',
    text: 'Vocês cavam, carregam o corpo e aplicam o primeiro soro. Nada acontece. O silêncio pesa.',
    effects: { sanity: -15 },
    next: 'soro',
  },
  soro: {
    bg: (s) => 'lab_' + s.labKey,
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
    text: 'Antes do fim, o corpo desperta com berros guturais que não parecem humanos.',
    choices: [
      { text: 'Fugir.', effects: { sanity: 5 }, next: 'fugir' },
      { text: 'Ir olhar.', next: 'morte' },
    ],
  },
  fugir: {
    bg: (s) => 'incendio_' + s.labKey,
    text: (s) => 'Você escapa. Atrás de você, ' + s.lab + ' arde na noite.\n\nNa manhã seguinte, o jornal conta: ' + jornalDoIncendio(s) + '\n\n(Fim do Cap. 1. O Cap. 2 ainda não existe.)',
    choices: [{ text: 'Recomeçar', next: '@restart' }],
  },
  morte: {
    bg: (s) => 'jornal_incendio_' + s.labKey,
    text: (s) => 'Você se aproxima. O jornal da manhã conta: ' + jornalDoIncendio(s) + '\n\nConquista: Curiosidade Fatal.\n"Alguns sons deviam ser deixados no escuro."',
    choices: [{ text: 'Voltar ao início', next: '@restart' }],
  },
};
