import { state, reset, apply } from './state.js';
import * as ui from './ui.js';
import * as audio from './audio.js';
import { scenes } from '../../story/cap01.js';

export function start() {
  reset();
  audio.showStartScreen();
  audio.ambience(null);
  go('start');
}

// Som das perdas: sanidade e karma negativos.
function somDosEfeitos(e) {
  if (!e) return;
  if (e.sanity < 0) audio.sfx('sanidade');
  if (e.karma < 0) audio.sfx('karma');
}

function go(id) {
  const s = scenes[id];
  if (!s) { console.error('Cena inexistente:', id); return; }
  apply(s.effects);
  somDosEfeitos(s.effects);
  if ('ambience' in s) audio.ambience(s.ambience);
  if (s.sfx) audio.sfx(s.sfx);
  ui.setSanity(state.sanity);
  ui.setAvatar(state.char);
  ui.setBackground(typeof s.bg === 'function' ? s.bg(state) : s.bg);
  const text = typeof s.text === 'function' ? s.text(state) : s.text;
  const choices = (s.choices || [{ text: s.label || 'Continuar', next: s.next }])
    .filter((c) => !c.if || c.if(state));
  ui.render({ speaker: s.speaker, text }, choices, (c) => {
    audio.sfx('click');
    if (c.set) Object.assign(state, c.set);
    ui.setAvatar(state.char);
    apply(c.effects);
    somDosEfeitos(c.effects);
    ui.setSanity(state.sanity);
    if (c.next === '@restart') start();
    else go(c.next);
  });
}
