// Tabela de Loucura. Para incluir condição: acrescente aqui e trate o efeito em effects.js/runner.js.
export const TABLE = {
  fixacao:    { name: 'Fixação no corpo',  desc: 'Seus olhos se demoram onde não deviam. Descrições mórbidas ganham detalhes.' },
  paranoia:   { name: 'Paranoia',          desc: 'Cada palavra de West e Halsey parece ter outro sentido.' },
  insonia:    { name: 'Insônia',           desc: 'O mundo treme levemente. O texto não para quieto.' },
  dissociacao:{ name: 'Dissociação',       desc: 'Por instantes, você não se reconhece.' },
  fascinio:   { name: 'Fascínio mórbido',  desc: 'Algumas escolhas sombrias passam a chamar por você.' },
  tremor:     { name: 'Tremor nas mãos',   desc: 'Às vezes o toque falha, e a escolha escorrega.' },
};
export function draw(active) {
  const free = Object.keys(TABLE).filter((k) => !active.includes(k));
  return free.length ? free[Math.floor(Math.random() * free.length)] : null;
}
