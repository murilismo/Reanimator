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

// Retrato do NPC sobre o fundo, escolhido pelo nome de quem fala.
// Para incluir outro personagem, acrescente a linha aqui e suba assets/img/avatar_<chave>.png
const NPCS = {
  'Herbert West': 'west',
  'Dr. Halsey': 'halsey',
};
let npcImg = null;
let npcKey = null;
function setNpc(speaker) {
  const key = NPCS[speaker] || null;
  if (key === npcKey) return;
  npcKey = key;
  if (!npcImg) {
    const stage = $('stage');
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    npcImg = document.createElement('img');
    npcImg.alt = '';
    npcImg.hidden = true;
    npcImg.style.cssText =
      'position:absolute;left:50%;bottom:0;transform:translateX(-50%);' +
      'height:80%;max-width:70%;object-fit:contain;image-rendering:pixelated;pointer-events:none;';
    stage.appendChild(npcImg);
  }
  if (!key) { npcImg.hidden = true; return; }
  npcImg.hidden = true;
  npcImg.onload = () => { npcImg.hidden = false; };
  npcImg.onerror = () => { npcImg.hidden = true; };
  npcImg.src = 'assets/img/avatar_' + key + '.png';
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
    b.addEventListener('click', () => onPick(c), { once: true });
    box.appendChild(b);
  }
}
