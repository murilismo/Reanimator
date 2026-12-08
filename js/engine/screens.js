// Telas especiais: menu principal, narração sobre preto e seleção de personagem. Injeta o próprio CSS.
import { LANGS, getLang, setLang, loc, t } from './i18n.js';
import { unlockAudio, sfx } from './audio.js';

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
.card:active,.card:focus-visible{border-color:#d9cfb8;outline:2px solid #8a2a22}
/* Menu principal: capa do jogo no fundo (arte em pé, inteira), botão Jogar e bandeiras de idioma.
   O título já está desenhado na capa, por isso não há título em texto.
   Em pé, a arte preenche a largura e os botões ficam nas faixas escuras acima/abaixo dela.
   Deitado, a arte encosta na direita e os botões ficam na faixa escura da esquerda. */
.scr.menu{padding:0;cursor:default}
.menu-bg{position:absolute;inset:0;background:url(assets/img/capa_menu.jpg) center/contain no-repeat #14110f;image-rendering:pixelated}
.menu .scr-in{position:relative;z-index:1;margin:0 auto;width:100%;max-width:640px;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:28px 24px 40px}
@media (min-aspect-ratio: 1/1){.menu-bg{background-position:right center}.menu .scr-in{align-items:flex-start;margin:0;max-width:420px}}
.menu-flags{display:flex;gap:10px}
.flag-btn{font-size:26px;line-height:1;background:rgba(31,26,22,.75);border:1px solid #8f866f;border-radius:8px;padding:8px 12px;cursor:pointer}
.flag-btn.on{border-color:#d9cfb8;box-shadow:0 0 12px rgba(217,207,184,.55)}
.menu-play{font:inherit;font-style:normal;font-size:22px;letter-spacing:2px;color:#d9cfb8;background:#1f1a16;border:1px solid #8f866f;padding:14px 46px;min-height:56px;cursor:pointer}
.menu-play:active,.menu-play:focus-visible{border-color:#d9cfb8;outline:2px solid #8a2a22}`;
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

// Só começa a digitar depois do primeiro toque do jogador (o do menu principal).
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

// Menu principal: capa do jogo no fundo, botão Jogar e bandeiras de idioma no topo.
// Sem título em texto: o título já está desenhado na capa.
// Resolve quando o jogador toca em Jogar. O primeiro toque no menu libera o áudio.
// O rótulo de Jogar muda na hora quando o idioma troca (Jogar / Play / Jugar).
export function menu() {
  return new Promise((resolve) => {
    const box = mk('menu');
    const bg = document.createElement('div');
    bg.className = 'menu-bg';
    layer.insertBefore(bg, box);
    const flags = document.createElement('div');
    flags.className = 'menu-flags';
    const play = document.createElement('button');
    play.className = 'menu-play';
    const refresh = () => {
      play.textContent = t('play');
      flags.querySelectorAll('.flag-btn').forEach((b) => b.classList.toggle('on', b.dataset.lang === getLang()));
    };
    for (const l of LANGS) {
      const b = document.createElement('button');
      b.className = 'flag-btn';
      b.dataset.lang = l.code;
      b.textContent = l.flag;
      b.setAttribute('aria-label', l.name);
      b.addEventListener('click', () => { setLang(l.code); refresh(); });
      flags.appendChild(b);
    }
    refresh();
    layer.addEventListener('pointerdown', () => unlockAudio(), { once: true });
    play.addEventListener('click', () => { sfx('click'); resolve(); }, { once: true });
    box.append(flags, play);
  });
}

// Narração: o 1º toque completa o texto, o 2º avança. hold (ms) bloqueia toques no início.
export function narrate(text, hold = 0) {
  return new Promise(async (resolve) => {
    const box = mk();
    const hint = document.createElement('div');
    hint.className = 'scr-hint'; hint.textContent = t('tapContinue');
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
        const e = document.createElement(tag); e.textContent = loc(txt); d.appendChild(e);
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
