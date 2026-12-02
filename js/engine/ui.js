const $ = (id) => document.getElementById(id);

export function setSanity(v) {
  $('sanity-fill').style.width = v + '%';
  $('sanity-num').textContent = v;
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
