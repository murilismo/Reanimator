import { state } from './state.js';
import { TABLE, draw } from './madness.js';
import { burst } from './effects.js';

const FACTOR = { normal: 1, hard: 0.5, extreme: 0.25 };
const LABEL = { normal: 'normal', hard: 'difícil', extreme: 'muito difícil' };
const die = (n) => Math.floor(Math.random() * n) + 1;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (b) => new Promise((r) => b.addEventListener('click', r, { once: true }));

function loss(spec) {
  if (typeof spec === 'number') return spec;
  const [n, f] = spec.split('d').map(Number);
  let t = 0; for (let i = 0; i < n; i++) t += die(f);
  return t;
}
function box(html) {
  const o = document.createElement('div');
  o.className = 'ov';
  o.innerHTML = '<div class="ov-box">' + html + '</div>';
  document.body.appendChild(o);
  return o;
}

async function help() {
  try { if (localStorage.getItem('rea_help')) return; } catch {}
  const o = box('<h2>Teste de Sanidade</h2>' +
    '<p>Alguns momentos abalam a mente. Dois dados de dez formam um número de 1 a 100.</p>' +
    '<p>Se o resultado for menor ou igual ao limite (sua Sanidade, ou uma fração dela nos testes difíceis), você resiste e perde pouco. Se for maior, perde mais.</p>' +
    '<p>Uma falha com perda de 5 ou mais pode deixar uma <b>condição de loucura</b>. Recuperar Sanidade aos poucos cura essas condições.</p>' +
    '<button class="ov-btn">Entendi</button>');
  await click(o.querySelector('button'));
  o.remove();
  try { localStorage.setItem('rea_help', '1'); } catch {}
}

// t: { difficulty: 'normal'|'hard'|'extreme', loss: { success, failure } } (número ou '1d6')
// Retorna { success, loss, madness } sem alterar o state.
export async function run(t) {
  await help();
  const diff = t.difficulty || 'normal';
  const limit = Math.max(1, Math.floor(state.sanity * FACTOR[diff]));
  const tens = die(10) - 1, units = die(10) - 1;
  const roll = tens + units === 0 ? 100 : tens * 10 + units;
  const o = box('<h2>Teste de Sanidade</h2>' +
    '<p class="dim">Dificuldade ' + LABEL[diff] + ' · sucesso se ≤ <b>' + limit + '</b></p>' +
    '<div class="dice"><span id="d1">00</span><span id="d2">0</span></div>' +
    '<p id="res">&nbsp;</p><button class="ov-btn" hidden>Continuar</button>');
  const d1 = o.querySelector('#d1'), d2 = o.querySelector('#d2'), res = o.querySelector('#res');
  let f1 = false, f2 = false;
  const iv = setInterval(() => {
    if (!f1) d1.textContent = String((die(10) - 1) * 10).padStart(2, '0');
    if (!f2) d2.textContent = die(10) - 1;
  }, 70);
  await sleep(900); f1 = true; d1.textContent = String(tens * 10).padStart(2, '0');
  await sleep(700); f2 = true; d2.textContent = units; clearInterval(iv);
  await sleep(300);
  const success = roll <= limit;
  const lost = loss(success ? t.loss.success : t.loss.failure);
  const madness = !success && lost >= 5 ? draw(state.madness) : null;
  let html = '<b>' + roll + '</b> — ' + (success ? 'você resiste.' : 'sua mente cede.') + '<br>Sanidade −' + lost;
  if (madness) html += '<br><span class="bad">' + TABLE[madness].name + '</span><br><i>' + TABLE[madness].desc + '</i>';
  res.innerHTML = html;
  if (!success) burst();
  const b = o.querySelector('button'); b.hidden = false;
  await click(b);
  o.remove();
  return { success, loss: lost, madness };
}
