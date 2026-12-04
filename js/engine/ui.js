const $ = (id) => document.getElementById(id);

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
  $('speaker').textContent = speaker || '';
  $('text').textContent = text;
  const box = $('choices');
  box.replaceChildren();
  for (const c of choices) {
    const b = document.createElement('button');
    b.textContent = c.text;
    if (c.glow) b.classList.add('glow');
    b.addEventListener('click', () => onPick(c, b));
    box.appendChild(b);
  }
}
