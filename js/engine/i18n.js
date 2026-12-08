// Idiomas do jogo: português brasileiro (padrão), inglês e espanhol.
// A escolha fica salva no navegador (localStorage) e o menu lembra dela.
// Textos da história usam L(pt, en, es); textos da interface usam t('chave').

export const LANGS = [
  { code: 'pt', flag: '🇧🇷', name: 'Português' },
  { code: 'en', flag: '🇺🇸', name: 'English' },
  { code: 'es', flag: '🇪🇸', name: 'Español' },
];

const KEY = 'rea_lang';
let lang = 'pt';
try {
  const saved = localStorage.getItem(KEY);
  if (LANGS.some((l) => l.code === saved)) lang = saved;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
} catch {}

export function getLang() { return lang; }

export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  lang = code;
  try {
    localStorage.setItem(KEY, code);
    document.documentElement.lang = code === 'pt' ? 'pt-BR' : code;
  } catch {}
}

// Monta um valor localizado: L('pt', 'en', 'es').
export function L(pt, en, es) { return { pt, en, es }; }

// Resolve um valor para um idioma: string passa direto; objeto {pt,en,es}
// devolve o idioma pedido (com fallback para pt).
export function locLang(v, code) {
  if (v && typeof v === 'object') return v[code] ?? v.pt ?? '';
  return v ?? '';
}

// Resolve um valor localizado: função recebe o state e o resultado é resolvido;
// objeto {pt,en,es} devolve o idioma ativo; string passa direto.
export function loc(v, state) {
  if (typeof v === 'function') v = v(state);
  return locLang(v, lang);
}

// Textos da interface. Chame t() na hora de usar (nunca no topo do módulo),
// para respeitar o idioma escolhido no menu.
const UI = {
  play: L('Jogar', 'Play', 'Jugar'),
  sanity: L('Sanidade', 'Sanity', 'Cordura'),
  trust: L('Confiança', 'Trust', 'Confianza'),
  tapContinue: L('toque para continuar', 'tap to continue', 'toca para continuar'),
  continue: L('Continuar', 'Continue', 'Continuar'),
  restart: L('Recomeçar', 'Restart', 'Reiniciar'),
  understood: L('Entendi', 'Understood', 'Entendido'),
  sanityTest: L('Teste de Sanidade', 'Sanity Test', 'Prueba de Cordura'),
  difficulty: L('Dificuldade', 'Difficulty', 'Dificultad'),
  successIf: L('sucesso se ≤', 'success if ≤', 'éxito si ≤'),
  resist: L('você resiste.', 'you hold on.', 'resistes.'),
  giveWay: L('sua mente cede.', 'your mind gives way.', 'tu mente cede.'),
  diffNormal: L('normal', 'normal', 'normal'),
  diffHard: L('difícil', 'hard', 'difícil'),
  diffExtreme: L('muito difícil', 'very hard', 'muy difícil'),
  cured: L('A condição «{name}» se dissipa.', 'The «{name}» condition fades.', 'La condición «{name}» se disipa.'),
  calmTitle: L('Reduzir efeitos', 'Reduce effects', 'Reducir efectos'),
  helpP1: L('Alguns momentos abalam a mente. Dois dados de dez formam um número de 1 a 100.',
    'Some moments shake the mind. Two ten-sided dice form a number from 1 to 100.',
    'Algunos momentos sacuden la mente. Dos dados de diez forman un número del 1 al 100.'),
  helpP2: L('Se o resultado for menor ou igual ao limite (sua Sanidade, ou uma fração dela nos testes difíceis), você resiste e perde pouco. Se for maior, perde mais.',
    'If the result is less than or equal to the limit (your Sanity, or a fraction of it in hard tests), you resist and lose little. If it is higher, you lose more.',
    'Si el resultado es menor o igual al límite (tu Cordura, o una fracción de ella en las pruebas difíciles), resistes y pierdes poco. Si es mayor, pierdes más.'),
  helpP3: L('Uma falha com perda de 5 ou mais pode deixar uma <b>condição de loucura</b>. Recuperar Sanidade aos poucos cura essas condições.',
    'A failure with a loss of 5 or more can leave a <b>madness condition</b>. Slowly recovering Sanity cures these conditions.',
    'Un fallo con una pérdida de 5 o más puede dejar una <b>condición de locura</b>. Recuperar Cordura poco a poco cura estas condiciones.'),
};

export function t(key, vars) {
  let s = locLang(UI[key], lang);
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', v);
  return s;
}
