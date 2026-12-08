import { state, reset, apply } from './state.js';
import * as ui from './ui.js';
import * as audio from './audio.js';
import * as fx from './effects.js';
import { loc, t } from './i18n.js';
import { run as runTest } from './test.js';
import * as scr from './screens.js';
import { TABLE } from './madness.js';
import { scenes } from '../../story/cap01.js';

let busy = false; // evita toques duplos durante a transição
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function start(fade = false) {
  if (!fade) {
    // Primeira abertura: menu principal (arte, Jogar, bandeiras de idioma).
    reset(); fx.update(state);
    audio.ambience(null);
    await scr.menu();
    ui.applyLang(); fx.applyLang();
    show('start', null);
    return;
  }
  busy = true;
  audio.stopSfx(ui.T_OUT);
  ui.transition(() => {
    reset(); fx.update(state);
    audio.ambience(null);
    audio.setMusic(true);
    show('start', null);
  });
}

function somDosEfeitos(e) {
  if (!e) return;
  if (e.sanity < 0) audio.sfx('sanidade');
  if (e.karma < 0) audio.sfx('karma');
  if (e.karma) ui.karmaPulse(e.karma); // calafrio visual (batimento na vinheta)
}

function go(id, pending, cured) {
  busy = true;
  audio.stopSfx(ui.T_OUT);
  ui.transition(() => show(id, pending, cured));
}

function curedNotice(k) { if (k) fx.notice(t('cured', { name: loc(TABLE[k].name) })); }

async function show(id, pending, cured) {
  const s = scenes[id];
  if (!s) { console.error('Cena inexistente:', id); busy = false; return; }
  scr.clear();
  const c2 = apply(s.effects);
  somDosEfeitos(pending);
  somDosEfeitos(s.effects);
  if ('music' in s) audio.setMusic(s.music);
  if ('ambience' in s) audio.ambience(s.ambience);
  if (s.sfx) audio.sfx(s.sfx);
  ui.setSanity(state.sanity);
  ui.setAvatar(state.char);
  ui.setBackground(typeof s.bg === 'function' ? s.bg(state) : s.bg);
  ui.showTrust(false); // a barra de Confiança só aparece (via render) com Halsey em cena
  ui.setTrust(state.trust);
  fx.update(state);
  fx.dissociate(state);
  curedNotice(cured || c2);

  if (s.narration) { // narração sobre preto; avança no toque. Aceita texto ou função (state) => texto
    busy = false;
    const n = loc(s.narration, state);
    await scr.narrate(n, s.hold || 0);
    go(s.next);
    return;
  }
  if (s.select) { // seleção de personagem; s.text é o cabeçalho
    busy = false;
    state.char = await scr.pick(s.select, loc(s.text, state));
    audio.sfx('click');
    go(s.next);
    return;
  }

  let text = loc(s.text, state);
  if (s.morbid && state.madness.includes('fixacao')) text += '\n\n' + loc(s.morbid, state);
  if (s.paranoid && state.madness.includes('paranoia')) text += '\n\n' + loc(s.paranoid, state);

  const test = typeof s.test === 'function' ? s.test(state) : s.test;
  if (test) { // teste de Sanidade: texto aparece, escolhas só depois da rolagem
    busy = true;
    ui.render({ speaker: s.speaker, text }, [], () => {});
    const r = await runTest(test);
    if (r.loss) { audio.sfx('sanidade'); apply({ sanity: -r.loss }); }
    if (r.madness) state.madness.push(r.madness);
    ui.setSanity(state.sanity);
    fx.update(state);
  }

  const choices = (s.choices || [{ text: loc(s.label, state) || t('continue'), next: s.next }])
    .filter((c) => !c.if || c.if(state))
    .map((c) => ({
      ...c,
      text: loc(c.text, state),
      glow: c.dark && state.madness.includes('fascinio'),
      lean: !!(c.lean && c.lean.includes(state.char)), // lean: ['nat', 'jax']; nenhuma opção é bloqueada
    }));
  busy = false;
  ui.render({ speaker: s.speaker, text }, choices, async (c, btn) => {
    if (busy) return;
    if (state.madness.includes('tremor') && !btn.dataset.slipped && Math.random() < 0.2) {
      btn.dataset.slipped = '1'; // a mão falha uma vez: o botão escorrega
      btn.classList.add('slip');
      setTimeout(() => btn.classList.remove('slip'), 500);
      return;
    }
    audio.sfx('click');
    if (c.set) Object.assign(state, c.set);
    const cu = apply(c.effects);
    if (c.effects && c.effects.trust) { // deixa o jogador ver a barra de Confiança mudar antes da transição
      busy = true;
      ui.setTrust(state.trust, true);
      await sleep(ui.TRUST_MS + 300);
    }
    if (c.next === '@restart') start(true);
    else go(c.next, c.effects, cu);
  });
}
