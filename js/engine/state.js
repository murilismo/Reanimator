// Estado do jogo. Karma é oculto (sem UI). Outros campos entram nas próximas etapas.
export const state = { char: null, sanity: 100, karma: 0, lab: '', labKey: '' };

export function reset() {
  state.char = null;
  state.sanity = 100;
  state.karma = 0;
  state.lab = '';
  state.labKey = '';
}

export function apply(fx) {
  if (!fx) return;
  if (fx.sanity) state.sanity = Math.max(0, Math.min(100, state.sanity + fx.sanity));
  if (fx.karma) state.karma += fx.karma;
}
