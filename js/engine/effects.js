// Efeitos visuais da Loucura. Carrega css/loucura.css sozinho.
import { t } from './i18n.js';

const $ = (id) => document.getElementById(id);
const has = (st, k) => st.madness.includes(k);

// Reaplica o idioma ativo ao botão de reduzir efeitos (o idioma pode mudar no menu).
export function applyLang() {
  const b = document.getElementById('calm-btn');
  if (b) { b.title = t('calmTitle'); b.setAttribute('aria-label', t('calmTitle')); }
}

export function calm() { try { return localStorage.getItem('rea_calm') === '1'; } catch { return false; } }

function init() {
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = 'css/loucura.css';
  document.head.appendChild(l);
  document.body.classList.toggle('calm', calm());
  const b = document.createElement('button');
  b.id = 'calm-btn'; b.textContent = '◐'; b.title = t('calmTitle');
  b.setAttribute('aria-label', t('calmTitle'));
  b.onclick = () => {
    const on = !document.body.classList.contains('calm');
    document.body.classList.toggle('calm', on);
    try { localStorage.setItem('rea_calm', on ? '1' : '0'); } catch {}
  };
  $('hud').appendChild(b);
}
init();

// Intensidade por quantidade de pontos: 1, 2, 3+.
export function update(st) {
  const g = $('game');
  g.classList.remove('m1', 'm2', 'm3');
  const n = Math.min(3, st.madness.length);
  if (n) g.classList.add('m' + n);
  $('text').classList.toggle('insomnia', has(st, 'insonia'));
}

export function burst() {
  if (calm()) return;
  const g = $('game');
  g.classList.add('burst');
  setTimeout(() => g.classList.remove('burst'), 700);
}

export function dissociate(st) {
  if (!has(st, 'dissociacao') || calm()) return;
  const a = $('avatar');
  a.style.opacity = '0';
  setTimeout(() => { a.style.opacity = ''; }, 3000);
}

export function notice(msg) {
  const d = document.createElement('div');
  d.className = 'notice'; d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 4200);
}
