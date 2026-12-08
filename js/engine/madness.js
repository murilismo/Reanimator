// Tabela de Loucura. Para incluir condição: acrescente aqui e trate o efeito em effects.js/runner.js.
// Nomes e descrições nos três idiomas (L). Resolva com loc() na hora de mostrar.
import { L } from './i18n.js';

export const TABLE = {
  fixacao:    { name: L('Fixação no corpo', 'Fixation on the body', 'Fijación en el cuerpo'),
                desc: L('Seus olhos se demoram onde não deviam. Descrições mórbidas ganham detalhes.',
                  'Your eyes linger where they should not. Morbid descriptions gain detail.',
                  'Tus ojos se detienen donde no deberían. Las descripciones mórbidas ganan detalles.') },
  paranoia:   { name: L('Paranoia', 'Paranoia', 'Paranoia'),
                desc: L('Cada palavra de West e Halsey parece ter outro sentido.',
                  'Every word from West and Halsey seems to carry another meaning.',
                  'Cada palabra de West y Halsey parece tener otro sentido.') },
  insonia:    { name: L('Insônia', 'Insomnia', 'Insomnio'),
                desc: L('O mundo treme levemente. O texto não para quieto.',
                  'The world trembles slightly. The text will not sit still.',
                  'El mundo tiembla levemente. El texto no se queda quieto.') },
  dissociacao:{ name: L('Dissociação', 'Dissociation', 'Disociación'),
                desc: L('Por instantes, você não se reconhece.',
                  'For moments, you do not recognize yourself.',
                  'Por instantes, no te reconoces.') },
  fascinio:   { name: L('Fascínio mórbido', 'Morbid fascination', 'Fascinación mórbida'),
                desc: L('Algumas escolhas sombrias passam a chamar por você.',
                  'Some dark choices begin to call to you.',
                  'Algunas elecciones sombrías empiezan a llamarte.') },
  tremor:     { name: L('Tremor nas mãos', 'Trembling hands', 'Temblor en las manos'),
                desc: L('Às vezes o toque falha, e a escolha escorrega.',
                  'Sometimes the touch fails, and the choice slips away.',
                  'A veces el toque falla, y la elección se escurre.') },
};
export function draw(active) {
  const free = Object.keys(TABLE).filter((k) => !active.includes(k));
  return free.length ? free[Math.floor(Math.random() * free.length)] : null;
}
