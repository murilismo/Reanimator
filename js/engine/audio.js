// Áudio do jogo. Nada toca antes do primeiro toque (regra dos navegadores).
// Arquivos em assets/audio/. Para trocar um volume, mexa na tabela VOL (0 a 1).

const BASE = 'assets/audio/';
const FILES = {
  trilha: 'trilha_cap1.ogg',
  grilos: 'ambiente_grilos.mp3',
  click: 'click.mp3',
  digging: 'digging.mp3',
  gritos: 'gritos_criatura.mp3',
  karma: 'karma.mp3',
  sanidade: 'sanidade.mp3',
  soro: 'soro.mp3',
};
const VOL = {
  trilha: 0.35,
  grilos: 0.25,
  click: 0.5,
  digging: 0.8,
  gritos: 0.9,
  karma: 0.8,
  sanidade: 0.8,
  soro: 0.8,
};

let unlocked = false;
let music = null;
let amb = null;
let ambName = null;
let ambWanted = null;
let overlay = null;

function make(name, loop) {
  const a = new Audio(BASE + FILES[name]);
  a.loop = !!loop;
  a.volume = VOL[name] ?? 0.8;
  return a;
}

function play(a) {
  const p = a.play();
  if (p && p.catch) p.catch(() => {});
}

// spec: 'nome' ou { name, times, gap } (gap em ms entre uma repetição e outra)
export function sfx(spec) {
  if (!unlocked || !spec || !FILES[typeof spec === 'string' ? spec : spec.name]) return;
  const { name, times = 1, gap = 0 } = typeof spec === 'string' ? { name: spec } : spec;
  let n = 0;
  const next = () => {
    if (n++ >= times) return;
    const a = make(name, false);
    a.addEventListener('ended', () => setTimeout(next, gap), { once: true });
    play(a);
  };
  next();
}

function applyAmbience() {
  if (ambWanted === ambName) return;
  if (amb) { amb.pause(); amb = null; }
  ambName = ambWanted;
  if (ambName && FILES[ambName]) {
    amb = make(ambName, true);
    play(amb);
  }
}

// name: 'grilos' liga; null desliga.
export function ambience(name) {
  ambWanted = name;
  if (unlocked) applyAmbience();
}

function unlock() {
  unlocked = true;
  music = make('trilha', true);
  play(music);
  applyAmbience();
  if (overlay) { overlay.remove(); overlay = null; }
}

export function showStartScreen() {
  if (unlocked || overlay) return;
  overlay = document.createElement('div');
  overlay.textContent = 'Toque para começar';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
    'background:#14110f;color:#d9cfb8;font:20px Georgia,serif;letter-spacing:1px;cursor:pointer;';
  overlay.addEventListener('click', unlock, { once: true });
  document.body.appendChild(overlay);
}

// Pausa tudo quando o app vai para segundo plano.
document.addEventListener('visibilitychange', () => {
  if (!unlocked) return;
  if (document.hidden) { music && music.pause(); amb && amb.pause(); }
  else { music && play(music); amb && play(amb); }
});
