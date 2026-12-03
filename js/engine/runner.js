import { state, reset, apply } from './state.js';
import * as ui from './ui.js';
import { scenes } from '../../story/cap01.js';

export function start() {
  reset();
  go('start');
}

function go(id) {
  const s = scenes[id];
  if (!s) { console.error('Cena inexistente:', id); return; }
  apply(s.effects);
  ui.setSanity(state.sanity);
  ui.setAvatar(state.char);
  ui.setBackground(typeof s.bg === 'function' ? s.bg(state) : s.bg);
  const text = typeof s.text === 'function' ? s.text(state) : s.text;
  const choices = (s.choices || [{ text: s.label || 'Continuar', next: s.next }])
    .filter((c) => !c.if || c.if(state));
  ui.render({ speaker: s.speaker, text }, choices, (c) => {
    if (c.set) Object.assign(state, c.set);
    ui.setAvatar(state.char);
    apply(c.effects);
    ui.setSanity(state.sanity);
    if (c.next === '@restart') start();
    else go(c.next);
  });
}
