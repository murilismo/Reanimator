import { t } from './i18n.js';

const $ = (id) => document.getElementById(id);

// Aplica o idioma ativo aos textos fixos da interface (ex.: "Sanidade").
export function applyLang() { $('sanity-label').textContent = t('sanity'); }

export function setSanity(v) {
  $('sanity-fill').style.width = v + '%';
  $('sanity-num').textContent = v;
}

let avatarKey = null;
export function setAvatar(char) {
  if (char === avatarKey) return;
  avatarKey = char;
  const img = $('avatar');
  if (!char) { img.hidden = true; return; }
  img.onload = () => { img.hidden = false; };
  img.onerror = () => { img.hidden = true; };
  img.src = 'assets/img/avatar_' + char + '.png';
}

let bgKey = null;
export function setBackground(name) {
  if (name === bgKey) return;
  bgKey = name;
  $('stage').style.backgroundImage = name ? 'url(assets/img/bg_' + name + '.png)' : 'none';
}

// Transição entre cenas: escurece, troca o conteúdo no escuro e clareia.
export const T_OUT = 450; // ms para escurecer
export const T_IN = 700;  // ms para clarear
let veil = null;
export function transition(swap) {
  if (!veil) {
    veil = document.createElement('div');
    veil.style.cssText =
      'position:fixed;inset:0;z-index:5000;background:#14110f;opacity:0;pointer-events:none;';
    document.body.appendChild(veil);
  }
  veil.style.pointerEvents = 'auto'; // bloqueia toques durante o escurecimento
  veil.style.transition = 'opacity ' + T_OUT + 'ms ease';
  veil.style.opacity = '1';
  setTimeout(() => {
    swap();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      veil.style.transition = 'opacity ' + T_IN + 'ms ease';
      veil.style.opacity = '0';
      veil.style.pointerEvents = 'none';
    }));
  }, T_OUT);
}

// ---- Confiança de Halsey: barra amarela fina, sem número, só com Halsey em cena ----
export const TRUST_MS = 1200; // duração do movimento da barra quando a Confiança muda
let trustEl = null;
let trustFill = null;
let trustFlashTimer = null;
function ensureTrust() {
  if (trustEl) return;
  const stage = $('stage');
  if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
  trustEl = document.createElement('div');
  trustEl.id = 'trust';
  const label = document.createElement('span');
  label.textContent = t('trust');
  const bar = document.createElement('div');
  bar.id = 'trust-bar';
  trustFill = document.createElement('div');
  trustFill.id = 'trust-fill';
  bar.appendChild(trustFill);
  trustEl.append(label, bar);
  stage.appendChild(trustEl);
}
export function showTrust(on) {
  ensureTrust();
  trustEl.classList.toggle('on', !!on);
}
// slow = true: a barra se move devagar e dá um brilho amarelo (quando o jogador muda a Confiança).
export function setTrust(v, slow = false) {
  ensureTrust();
  trustFill.style.transition = slow ? 'width ' + TRUST_MS + 'ms ease' : 'none';
  if (!slow) void trustFill.offsetWidth; // aplica sem animar
  trustFill.style.width = v + '%';
  if (slow) {
    trustEl.classList.add('flash');
    clearTimeout(trustFlashTimer);
    trustFlashTimer = setTimeout(() => trustEl.classList.remove('flash'), TRUST_MS);
  }
}

// ---- Calafrio do Karma: vinheta com batimento cardíaco (tum-tum, o 2º mais fraco) ----
// Karma negativo: vermelho-escuro. Positivo: branco-pálido, mais suave. Intensidade pela gravidade (1 a 3).
const KARMA_RGB = { neg: '150,38,30', pos: '217,207,184' };
const KARMA_PEAK = [0.4, 0.6, 0.85];
let pulseEl = null;
export function karmaPulse(k) {
  if (!k || typeof Element === 'undefined' || !Element.prototype.animate) return;
  if (!pulseEl) {
    pulseEl = document.createElement('div');
    pulseEl.style.cssText = 'position:fixed;inset:0;z-index:6000;pointer-events:none;opacity:0;';
    document.body.appendChild(pulseEl);
  }
  const rgb = k < 0 ? KARMA_RGB.neg : KARMA_RGB.pos;
  const peak = KARMA_PEAK[Math.min(3, Math.abs(k)) - 1] * (k < 0 ? 1 : 0.75);
  pulseEl.style.background =
    'radial-gradient(ellipse at center, rgba(' + rgb + ',0) 40%, rgba(' + rgb + ',0.95) 100%)';
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frames = calm
    ? [{ opacity: 0, offset: 0 }, { opacity: peak * 0.6, offset: 0.3 }, { opacity: 0, offset: 1 }]
    : [
        { opacity: 0, offset: 0 },
        { opacity: peak, offset: 0.12 },        // tum
        { opacity: peak * 0.15, offset: 0.26 },
        { opacity: peak * 0.6, offset: 0.4 },   // tum (mais fraco)
        { opacity: 0, offset: 0.8 },
        { opacity: 0, offset: 1 },
      ];
  // delay: o pulso começa quando a nova cena já está clareando
  pulseEl.animate(frames, { duration: calm ? 1200 : 1600, delay: 350, easing: 'ease-out' });
}

// Retrato do NPC sobre o fundo, escolhido pelo nome de quem fala.
// Para incluir outro personagem, acrescente a linha aqui e suba assets/img/avatar_<chave>.png
const NPCS = {
  'Herbert West': 'west',
  'Dr. Halsey': 'halsey',
};
const FADE_MS = 400; // duração do fade do retrato (em ms)
let npcImg = null;
let npcKey = null;
let npcTimer = null;
function setNpc(speaker) {
  const key = NPCS[speaker] || null;
  if (key === npcKey) return;
  npcKey = key;
  if (!npcImg) {
    const stage = $('stage');
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    npcImg = document.createElement('img');
    npcImg.alt = '';
    npcImg.style.cssText =
      'position:absolute;left:50%;bottom:0;transform:translateX(-50%);' +
      'height:80%;max-width:70%;object-fit:contain;image-rendering:pixelated;pointer-events:none;' +
      'opacity:0;transition:opacity ' + FADE_MS + 'ms ease;';
    stage.appendChild(npcImg);
  }
  clearTimeout(npcTimer);
  npcImg.style.opacity = '0'; // some com fade
  if (!key) return;
  // espera o fade de saída terminar antes de trocar a imagem e fazer o fade de entrada
  npcTimer = setTimeout(() => {
    const show = () => { npcImg.style.opacity = '1'; };
    npcImg.onload = show;
    npcImg.onerror = () => { npcImg.style.opacity = '0'; };
    const src = 'assets/img/avatar_' + key + '.png';
    if (!npcImg.src.endsWith(src)) npcImg.src = src;
    if (npcImg.complete && npcImg.naturalWidth) show();
  }, FADE_MS);
}

// choices: [{ text, ... }]. onPick recebe a escolha clicada.
export function render({ speaker, text }, choices, onPick) {
  setNpc(speaker);
  showTrust(speaker === 'Dr. Halsey');
  $('speaker').textContent = speaker || '';
  $('text').textContent = text;
  const box = $('choices');
  box.replaceChildren();
  for (const c of choices) {
    const b = document.createElement('button');
    b.textContent = c.text;
    if (c.glow) b.classList.add('glow'); // Fascínio mórbido
    if (c.lean) b.classList.add('lean'); // inclinação do personagem
    b.addEventListener('click', () => onPick(c, b));
    box.appendChild(b);
  }
}
