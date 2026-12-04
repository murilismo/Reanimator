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
  fire: 'fire.mp3',
};
const VOL = {
  trilha: 0.35,
  grilos: 0.6,
  click: 0.5,
  digging: 0.8,
  gritos: 0.9,
  karma: 1,
  sanidade: 1,
  soro: 0.8,
  fire: 0.8,
};

// Sons que NÃO são cortados na troca de cena.
const KEEP = new Set(['click']);
// Sons que abaixam a trilha por um instante, para se destacarem.
const DUCK = new Set(['karma', 'sanidade', 'gritos']);
const DUCK_LEVEL = 0.25; // a trilha vai a 25% do volume normal
const DUCK_MS = 2000;    // tempo que a trilha fica baixa

let unlocked = false;
let music = null;
let musicFade = null;
let musicOn = true;
let duckTimer = null;
let amb = null;
let ambName = null;
let ambWanted = null;
let overlay = null;
let gen = 0;            // muda a cada corte de efeitos; cancela repetições pendentes
const active = new Set(); // efeitos de cena tocando agora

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

// Muda o volume de a até "to" em ms. Devolve o id do intervalo.
function fade(a, to, ms, done) {
  if (!ms) { a.volume = to; if (done) done(); return null; }
  const from = a.volume;
  const t0 = performance.now();
  const id = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k >= 1) { clearInterval(id); if (done) done(); }
  }, 40);
  return id;
}

function fadeMusic(to, ms) {
  if (!music) return;
  clearInterval(musicFade);
  musicFade = fade(music, to, ms);
}

function duck() {
  if (!music || !musicOn) return;
  fadeMusic(VOL.trilha * DUCK_LEVEL, 150);
  clearTimeout(duckTimer);
  duckTimer = setTimeout(() => { if (musicOn) fadeMusic(VOL.trilha, 1200); }, DUCK_MS);
}

// spec: 'nome' ou { name, times, gap } (gap em ms entre uma repetição e outra)
export function sfx(spec) {
  if (!unlocked || !spec) return;
  const { name, times = 1, gap = 0 } = typeof spec === 'string' ? { name: spec } : spec;
  if (!FILES[name]) return;
  if (DUCK.has(name)) duck();
  const myGen = gen;
  let n = 0;
  const next = () => {
    if (myGen !== gen || n++ >= times) return;
    const a = make(name, false);
    if (!KEEP.has(name)) active.add(a);
    a.addEventListener('ended', () => { active.delete(a); setTimeout(next, gap); }, { once: true });
    play(a);
  };
  next();
}

// Liga ou desliga a trilha com fade (desligada, nada a traz de volta até music(true)).
export function setMusic(on) {
  musicOn = on;
  clearTimeout(duckTimer);
  fadeMusic(on ? VOL.trilha : 0, on ? 2500 : 1500);
}

// Corta com fade os efeitos da cena que está saindo e cancela repetições pendentes.
export function stopSfx(ms = 300) {
  gen++;
  for (const a of active) {
    if (!ms) a.pause();
    else fade(a, 0, ms, () => a.pause());
  }
  active.clear();
}

function applyAmbience() {
  if (ambWanted === ambName) return;
  if (amb) {
    const old = amb;
    fade(old, 0, 800, () => old.pause());
    amb = null;
  }
  ambName = ambWanted;
  if (ambName && FILES[ambName]) {
    amb = make(ambName, true);
    const target = amb.volume;
    amb.volume = 0;
    play(amb);
    fade(amb, target, 1500);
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
  music.volume = 0;
  play(music);
  fadeMusic(VOL.trilha, 2500);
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
