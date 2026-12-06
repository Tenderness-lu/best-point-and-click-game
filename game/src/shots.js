// shots.js — deterministic screenshot staging via ?shot=<name>.
// Each stage is a real mid-game state rendered by the game's own code,
// frozen at a fixed clock so re-rendering gives the identical frame.

import { G, resetGame, say, give, setGoal } from './state.js';

export function stageShot(name) {
  resetGame();
  G.frozen = true;
  G.time = 2.4;
  if (name === 'cover') {
    // Garden mid-game: Wren, mint bed / beehive / crate / well / door
    // hotspots labelled, a dialogue line, two objects in the strip.
    G.scene = 'garden';
    G.wren.x = 505; G.wren.y = 556; G.wren.facing = 1;
    give('mint'); give('jar');
    G.flags.jarTaken = true;
    setGoal('Brew storm tea: mint + honey in the kettle, heated on the stove.');
    say('Wren', 'Mint picked, jar ready. Calm the bees with mint smoke, '
      + 'then the honey — Mabel is waiting, and so is that ship.');
    G.hover = 'beehive';
    G.mouse.x = 408; G.mouse.y = 434;
  } else if (name === 'kitchen') {
    // Mabel mid-conversation, with the choice she will remember.
    G.scene = 'kitchen';
    G.wren.x = 720; G.wren.y = 556; G.wren.facing = 1;
    give('honey'); give('kettle');
    G.flags.jarTaken = true; G.flags.beesCalm = true; G.flags.kettleTaken = true;
    G.metMabel = true;
    setGoal('Brew storm tea: mint + honey in the kettle, heated on the stove.');
    say('Mabel', 'Mint smoke and courage, Wren. Kettle, sink, stove — '
      + 'bring it hot, and the brass key is yours.', [
      { label: '\u201CHot as harbour dawn. Promise.\u201D', act: () => {} },
      { label: '\u201CYou once arm-wrestled a gale…\u201D', act: () => {} },
    ]);
    G.hover = 'mabel';
    G.mouse.x = 917; G.mouse.y = 330;
  } else if (name === 'lamp') {
    // The lamp room puzzle moment: lens, oil, crank, cloth in hand.
    G.scene = 'lamp';
    G.wren.x = 800; G.wren.y = 560; G.wren.facing = 1;
    give('cloth');
    G.flags.stairsOpen = true; G.flags.clothTaken = true;
    G.flags.teaServed = true;
    setGoal('In the lamp room: clean the lens, oil the lamp, turn the crank.');
    say('Wren', 'Salt and soot on the great lens. Cloth first, then oil in the lamp bowl, '
      + 'then the brass crank — in that order, like Mabel said.');
    G.selected = 'cloth';
    G.hover = 'lens';
    G.mouse.x = 640; G.mouse.y = 300;
  } else if (name === 'ending') {
    G.scene = 'lamp';
    G.mode = 'ending';
    G.wren.x = 820; G.wren.y = 560; G.wren.facing = -1;
    give('cloth');
    G.flags.stairsOpen = true; G.flags.lensClean = true;
    G.flags.oiled = true; G.flags.lampLit = true; G.flags.teaServed = true;
    G.flags.oilTaken = true; G.flags.clothTaken = true;
    G.mabelMood = 'kind';
    G.moves = 21;
    G.endingLine = 'Mabel, below, raises her cup to the light: \u201CKeepers keep promises.\u201D';
    setGoal('The lamp is lit. The ship is safe.');
    say('Wren', 'The crank turns, the wick catches, and the whole cliff blooms with light. '
      + 'Out on the water, the ship answers with her lantern.');
  }
  return true;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}
