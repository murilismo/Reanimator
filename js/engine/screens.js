// Telas especiais: narração sobre preto e seleção de personagem. Injeta o próprio CSS.
const st = document.createElement('style');
st.textContent = `
.scr{position:fixed;inset:0;z-index:1000;background:#14110f;display:flex;padding:24px;overflow-y:auto;font-family:Georgia,"Times New Roman",serif;cursor:pointer}
.scr-in{margin:auto;max-width:34em;width:100%;text-align:center;font-style:italic;color:#8f866f;font-size:19px;line-height:1.7}
.scr-line{margin:0 0 .5em;opacity:0;transition:opacity 1.4s ease}
.scr-gap{margin:0;height:.9em}
.scr-line.on{opacity:1}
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
const readMs = (t) => Math.min(3000, 700 + t.length * 22); // tempo de leitura antes da próxima linha

function lines(box, text) { // linhas aparecem em fade, uma após a outra; devolve {els, end}
  const els = []; let t = 0;
  for (const line of text.split('\n')) {
    const p = document.createElement('p');
    p.textContent = line || '\u00a0';
    p.className = line ? 'scr-line' : 'scr-gap';
    box.appendChild(p);
    if (line) { els.push([p, t]); t += readMs(line); }
  }
  return { els, end: t };
}

// Narração: o 1º toque mostra tudo na hora, o 2º avança. hold (ms) bloqueia toques no início.
export function narrate(text, hold = 0) {
  return new Promise((resolve) => {
    const box = mk();
    const { els, end } = lines(box, text);
    const hint = document.createElement('div');
    hint.className = 'scr-hint'; hint.textContent = 'toque para continuar';
    box.appendChild(hint);
    const t0 = Date.now(); let all = false;
    const timers = els.map(([p, t]) => setTimeout(() => p.classList.add('on'), t + 100));
    const reveal = () => { all = true; timers.forEach(clearTimeout); els.forEach(([p]) => p.classList.add('on')); hint.classList.add('on'); };
    timers.push(setTimeout(reveal, end + 600));
    layer.addEventListener('click', () => {
      if (Date.now() - t0 < hold) return;
      if (!all) reveal(); else resolve();
    });
  });
}

// Seleção: cabeçalho em fade, depois um cartão por personagem. Resolve com a chave escolhida.
// list: [{ key, name, traits, desc }]; os avatares vêm de assets/img/avatar_<key>.png
export function pick(list, header) {
  return new Promise((resolve) => {
    const box = mk('sel');
    const h = lines(box, header);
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
      box.appendChild(b);
      return b;
    });
    h.els.forEach(([p, t]) => setTimeout(() => p.classList.add('on'), t + 100));
    cards.forEach((b, i) => setTimeout(() => b.classList.add('on'), h.end + 600 + i * 1100));
  });
}
