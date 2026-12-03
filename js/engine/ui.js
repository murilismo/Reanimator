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

// choices: [{ text, ... }]. onPick recebe a escolha clicada.
export function render({ speaker, text }, choices, onPick) {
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
