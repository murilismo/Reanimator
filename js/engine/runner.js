import { state, reset, apply } from './state.js';
import * as ui from './ui.js';
import * as audio from './audio.js';
import { scenes } from '../../story/cap01.js';

let busy = false; // evita toques duplos durante a transição

export function start(fade = false) {
  audio.showStartScreen();
  if (!fade) {
    reset();
    audio.ambience(null);
    show('start', null);
    return;
  }
  busy = true;
  audio.stopSfx(ui.T_OUT);
  ui.transition(() => {
    reset();
    audio.ambience(null);
    audio.setMusic(true);
    show('start', null);
  });
}

// Som das perdas: sanidade e karma negativos.
function somDosEfeitos(e) {
  if (!e) return;
  if (e.sanity < 0) audio.sfx('sanidade');
  if (e.karma < 0) audio.sfx('karma');
}

// Troca de cena com transição: efeitos da cena anterior somem junto com a tela.
function go(id, pending) {
  busy = true;
  audio.stopSfx(ui.T_OUT);
  ui.transition(() => show(id, pending));
}

function show(id, pending) {
  const s = scenes[id];
  if (!s) { console.error('Cena inexistente:', id); busy = false; return; }
  apply(s.effects);
  somDosEfeitos(pending); // consequência da escolha anterior, sentida ao chegar
  somDosEfeitos(s.effects);
  if ('music' in s) audio.setMusic(s.music);
  if ('ambience' in s) audio.ambience(s.ambience);
  if (s.sfx) audio.sfx(s.sfx);
  ui.setSanity(state.sanity);
  ui.setAvatar(state.char);
  ui.setBackground(typeof s.bg === 'function' ? s.bg(state) : s.bg);
  const text = typeof s.text === 'function' ? s.text(state) : s.text;
  const choices = (s.choices || [{ text: s.label || 'Continuar', next: s.next }])
    .filter((c) => !c.if || c.if(state));
  busy = false;
  ui.render({ speaker: s.speaker, text }, choices, (c) => {
    if (busy) return;
    audio.sfx('click');
    if (c.set) Object.assign(state, c.set);
    apply(c.effects);
    if (c.next === '@restart') start(true);
    else go(c.next, c.effects);
  });
}
