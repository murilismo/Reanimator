// Estado do jogo. Karma é oculto (sem UI).
export const CURE_X = 10; // pontos de Sanidade recuperados por condição ativa, para curar uma
export const state = { char: null, sanity: 100, karma: 0, lab: '', labKey: '', madness: [], recovery: 0 };

export function reset() {
  Object.assign(state, { char: null, sanity: 100, karma: 0, lab: '', labKey: '', madness: [], recovery: 0 });
}

// Aplica efeitos. Retorna a chave da condição curada (ou null).
export function apply(fx) {
  if (!fx) return null;
  let cured = null;
  if (fx.sanity) {
    const old = state.sanity;
    state.sanity = Math.max(0, Math.min(100, old + fx.sanity));
    const gain = state.sanity - old;
    if (gain > 0 && state.madness.length) {
      state.recovery += gain;
      if (state.recovery >= CURE_X * state.madness.length) {
        cured = state.madness.splice(Math.floor(Math.random() * state.madness.length), 1)[0];
        state.recovery = 0;
      }
    }
  }
  if (fx.karma) state.karma += fx.karma;
  return cured;
}
