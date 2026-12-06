// dialogue.js — Mabel remembers. Her lines branch on how Wren first spoke
// to her, whether the bees stung Wren, and whether the tea promise was kept.

import { G, say, setGoal, give, take, has } from './state.js';
import { sfx } from './audio.js';

export function talkToMabel() {
  sfx('talk');
  if (has('tea')) { serveTea(); return; }
  if (!G.metMabel) {
    G.metMabel = true;
    say('Mabel', 'Wren? You climbed the cliff in this weather? The lamp is dark, my hands are '
      + 'frozen stiff, and that ship out there is trusting us. I cannot climb, love. Not tonight.', [
      { label: '\u201CI\u2019ll light it. First, tea for your hands.\u201D', act: () => chooseTone('kind') },
      { label: '\u201CFrozen? You once arm-wrestled a gale.\u201D', act: () => chooseTone('teasing') },
    ]);
    return;
  }
  if (G.flags.teaServed) {
    say('Mabel', G.mabelMood === 'teasing'
      ? 'Still cheeky. Good. Cheek climbs stairs better than fear does. Now go light my lamp.'
      : 'You kept your word, Wren. Keepers remember that. Now go light my lamp.');
    return;
  }
  const stingNote = G.stingCount > 0
    ? ' And I can see that bee sting from here — mint smoke first, jar second, remember?'
    : '';
  say('Mabel', 'Storm tea, the way I taught you: mint and honey in the kettle, water from the sink, '
    + 'heat on the stove. Bring it hot and the brass key is yours.' + stingNote);
}

function chooseTone(tone) {
  G.mabelMood = tone;
  G.promisedTea = true;
  setGoal('Brew storm tea: mint + honey in the kettle, heated on the stove.');
  if (tone === 'kind') {
    say('Mabel', 'Tea first. You always did know the order of things. Mint from the bed, honey from '
      + 'the hive — calm the bees with mint smoke before you open it — then my kettle, the sink, the stove.');
  } else {
    say('Mabel', 'Ha! The gale won, cheeky. Fine — prove it: mint from the bed, honey from the hive '
      + '(mint smoke calms the bees first), then my kettle, the sink, the stove. Hot tea, then the key.');
  }
}

export function serveTea() {
  take('tea');
  G.flags.teaServed = true;
  give('brassKey');
  sfx('brew');
  setGoal('Unlock the lamp-room stairs with the brass key.');
  const memory = G.mabelMood === 'teasing'
    ? 'Arm-wrestled a gale, did I? And you brewed like a keeper. Take the brass key, cheeky.'
    : 'You said tea first, and tea it is. Keepers keep promises, Wren. Take the brass key.';
  const sting = G.stingCount > 0 ? ' Mind that sting on the stairs.' : '';
  say('Mabel', memory + sting + ' Clean the lens, oil the lamp, then turn the crank — in that order.');
}

export function mabelEndingLine() {
  if (G.mabelMood === 'teasing') return 'Mabel, below, is laughing into her tea: \u201CThe gale loses again!\u201D';
  if (G.mabelMood === 'kind') return 'Mabel, below, raises her cup to the light: \u201CKeepers keep promises.\u201D';
  return 'Below, Mabel raises her cup to the light.';
}
