// Telas especiais: narração sobre preto e seleção de personagem. Injeta o próprio CSS.
const CHAR_MS = 32;    // ms por caractere (velocidade da "máquina de escrever")
const LINE_PAUSE = 500; // pausa ao fim de cada linha
const KEY_VOL = 0.5;    // volume da tecla (0 a 1)
const KEY_MIN = 95;     // intervalo mínimo entre teclas (ms)
const KEY_MAX = 210;    // intervalo máximo entre teclas (ms)

const st = document.createElement('style');
st.textContent = `
.scr{position:fixed;inset:0;z-index:1000;background:#14110f;display:flex;padding:24px;overflow-y:auto;font-family:Georgia,"Times New Roman",serif;cursor:pointer}
.scr-in{margin:auto;max-width:34em;width:100%;text-align:center;font-style:italic;color:#8f866f;font-size:19px;line-height:1.7}
.scr-line{margin:0 0 .5em}
.scr-line .r{visibility:hidden}
.scr-gap{margin:0;height:.9em}
.scr-hint{margin-top:2em;font-size:13px;opacity:0;transition:opacity 1.2s ease}
.scr-hint.on{opacity:.6}
.scr.sel{cursor:default}
.sel .scr-in{max-width:640px}
.card{display:flex;gap:14px;align-items:flex-start;width:100%;text-align:left;font:inherit;font-style:normal;color:#d9cfb8;background:#1f1a16;border:1px solid #8f866f;padding:12px;margin-top:12px;opacity:0;transition:opacity 1.2s ease;pointer-events:none;cursor:pointer}
.card.on{opacity:1;pointer-events:auto}
.card img{width:72px;height:72px;flex:none;image-rendering:pixelated;border:1px solid #8f866f;background:#14110f}
.card b{display:block;font-size:18px}
.card i{display:block;color:#8f866f;margin:2px 0 6px;font-size:14px}
.card span{font-size:15px;line-height:1.45}
.card:active,.card:focus-visible{border-color:#d9cfb8;outline:2px solid #8a2a22}`;
document.head.appendChild(st);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Som de tecla: vários players em rodízio, para as teclas se sobreporem sem cortar.
const pool = Array.from({ length: 8 }, () => {
  const a = new Audio('assets/audio/tecla.mp3');
  a.preload = 'auto'; a.volume = KEY_VOL;
  return a;
});
let pi = 0, typing = false;
function key() {
  const a = pool[pi++ % pool.length];
  a.currentTime = 0;
  a.volume = KEY_VOL * (0.7 + Math.random() * 0.3); // força da tecla varia
  a.playbackRate = 0.92 + Math.random() * 0.16;      // duração/tom varia
  a.play().catch(() => {});
}
// Cadência independente das letras: rajadas de 3 a 7 teclas em ritmo irregular, com respiros.
// Só soa enquanto há digitação (silêncio nas pausas entre linhas).
async function keys(h) {
  while (!h.done) {
    if (!typing) { await sleep(60); continue; }
    const burst = 3 + Math.floor(Math.random() * 5);
    for (let i = 0; i < burst && typing && !h.done; i++) {
      key();
      await sleep(KEY_MIN + Math.random() * (KEY_MAX - KEY_MIN));
    }
    await sleep(120 + Math.random() * 320);
  }
}

// Só começa a digitar depois do primeiro toque do jogador (o da tela "Toque para começar").
const gesture = new Promise((res) => {
  const f = () => { document.removeEventListener('pointerdown', f, true); setTimeout(res, 500); };
  document.addEventListener('pointerdown', f, true);
});

let layer = null;
export function clear() { if (layer) { layer.remove(); layer = null; } }
function mk(cls) {
  clear();
  layer = document.createElement('div');
  layer.className = 'scr ' + (cls || '');
  const box = document.createElement('div');
  box.className = 'scr-in';
  layer.appendChild(box);
  document.body.appendChild(layer);
  return box;
}

// Digita o texto linha por linha, letra por letra. O texto restante fica invisível
// (ocupa o lugar), então nada pula na tela. Devolve { skip(), done }.
function typeText(box, text, onDone) {
  const items = [];
  for (const line of text.split('\n')) {
    const p = document.createElement('p');
    if (!line) { p.className = 'scr-gap'; box.appendChild(p); continue; }
    p.className = 'scr-line';
    const t = document.createElement('span'), r = document.createElement('span');
    r.className = 'r'; r.textContent = line;
    p.append(t, r); box.appendChild(p);
    items.push({ t, r, line });
  }
  const h = { done: false, skip: null };
  let stop = false;
  const finish = () => {
    if (h.done) return;
    h.done = true; stop = true; typing = false;
    items.forEach(({ t, r, line }) => { t.textContent = line; r.textContent = ''; });
    if (onDone) onDone();
  };
  h.skip = finish;
  keys(h);
  (async () => {
    for (const { t, r, line } of items) {
      typing = true;
      for (let i = 1; i <= line.length; i++) {
        if (stop) return;
        t.textContent = line.slice(0, i); r.textContent = line.slice(i);
        const c = line[i - 1];
        await sleep(CHAR_MS + (c === '.' || c === '…' ? 260 : c === ',' ? 130 : 0));
      }
      typing = false;
      await sleep(LINE_PAUSE);
    }
    finish();
  })();
  return h;
}

// Narração: o 1º toque completa o texto, o 2º avança. hold (ms) bloqueia toques no início.
export function narrate(text, hold = 0) {
  return new Promise(async (resolve) => {
    const box = mk();
    const hint = document.createElement('div');
    hint.className = 'scr-hint'; hint.textContent = 'toque para continuar';
    const lyr = layer;
    await gesture;
    if (layer !== lyr) return;
    const t0 = Date.now();
    const h = typeText(box, text, () => { box.appendChild(hint); requestAnimationFrame(() => hint.classList.add('on')); });
    lyr.addEventListener('click', () => {
      if (Date.now() - t0 < Math.max(hold, 400)) return;
      if (!h.done) h.skip(); else resolve();
    });
  });
}

// Seleção: cabeçalho digitado, depois um cartão por personagem (fade). Resolve com a chave escolhida.
// list: [{ key, name, traits, desc }]; os avatares vêm de assets/img/avatar_<key>.png
export function pick(list, header) {
  return new Promise(async (resolve) => {
    const box = mk('sel');
    const lyr = layer;
    const cards = list.map((it) => {
      const b = document.createElement('button');
      b.className = 'card';
      const img = new Image();
      img.alt = ''; img.src = 'assets/img/avatar_' + it.key + '.png';
      img.onerror = () => { img.style.visibility = 'hidden'; };
      const d = document.createElement('div');
      for (const [tag, txt] of [['b', it.name], ['i', it.traits], ['span', it.desc]]) {
        const e = document.createElement(tag); e.textContent = txt; d.appendChild(e);
      }
      b.append(img, d);
      b.addEventListener('click', () => resolve(it.key), { once: true });
      return b;
    });
    await gesture;
    if (layer !== lyr) return;
    const h = typeText(box, header, () => {
      cards.forEach((b, i) => { box.appendChild(b); setTimeout(() => requestAnimationFrame(() => b.classList.add('on')), 500 + i * 1100); });
    });
    lyr.addEventListener('click', () => { if (!h.done) h.skip(); });
  });
}
