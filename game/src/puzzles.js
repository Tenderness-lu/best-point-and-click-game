// puzzles.js — the story-logic chain, one hotspot at a time.
// Mint calms bees -> jar fills with honey -> kettle + water + mint + honey
// -> stove brews storm tea -> Mabel trades the brass key -> stairs unlock
// -> cloth cleans the lens, oil feeds the lamp, crank lights it. Every
// wrong order answers with a hint instead of silence.

import { G, say, think, has, give, take, swap, setGoal } from './state.js';
import { itemName } from './inventory.js';
import { talkToMabel, serveTea, mabelEndingLine } from './dialogue.js';
import { sfx } from './audio.js';

export function goToScene(scene, x, y) {
  G.scene = scene;
  G.wren.x = x; G.wren.y = y; G.wren.tx = x; G.wren.ty = y;
  G.wren.walking = false; G.wren.pending = null;
  G.hover = null;
}

function no(speaker, text) { sfx('no'); say(speaker, text); }

// Called when Wren arrives at a hotspot (or immediately, if already there).
// `held` is the inventory item the player clicked first, or null.
export function useHotspot(id, held) {
  G.moves++;
  const f = G.flags;
  switch (id) {
    case 'herbBed': {
      if (held) return wrongItem(held, 'the mint bed');
      if (has('mint')) return say('Wren', 'I have a bundle already. The bed can keep the rest for spring.');
      give('mint'); sfx('pickup');
      return say('Wren', f.mintPicked
        ? 'More mint. One bundle for the bees, one for the tea — the bed provides.'
        : 'Mint, sharp enough to wake the dead. Bees hate its smoke; Mabel loves its tea.');
    }
    case 'crate': {
      if (held) return wrongItem(held, 'the crate');
      if (f.jarTaken) return say('Wren', 'Only straw and one very smug spider left in the crate.');
      f.jarTaken = true; give('jar'); sfx('pickup');
      return say('Wren', 'An empty jam jar, clean and dry. Exactly honey-sized.');
    }
    case 'beehive': {
      if (held === 'mint') {
        take('mint'); f.beesCalm = true; f.mintPicked = true; sfx('buzz');
        return say('Wren', 'I wave the mint bundle through the hive smoke-hole. The buzzing slows '
          + 'to a drowsy hum. Now a jar could go in safely…');
      }
      if (held === 'jar') {
        if (!f.beesCalm) return sting();
        swap('jar', 'honey'); sfx('pickup');
        return say('Wren', 'Slowly… there. A full jar of amber honey, and not one angry bee.');
      }
      if (held) return wrongItem(held, 'the beehive');
      if (has('honey')) return say('Wren', 'The bees are asleep and the jar is full. Leave them their dreams.');
      if (!f.beesCalm) return sting();
      return say('Wren', 'The bees are calm. If I had a jar, I could take honey now.');
    }
    case 'well': {
      if (held) return wrongItem(held, 'the well');
      return say('Wren', 'Black water, far below, holding one small moon. The kitchen sink is kinder.');
    }
    case 'ship': {
      if (held) return wrongItem(held, 'the ship');
      return say('Wren', 'One ship, running for the harbour mouth, trusting our light. '
        + 'It does not know the lamp is dark. Yet.');
    }
    case 'kitchenDoor': {
      if (held) return wrongItem(held, 'the kitchen door');
      goToScene('kitchen', 170, 556); sfx('step');
      return say('Wren', 'Warmth, woodsmoke, and Mabel\u2019s kettle-song. Home, of a sort.');
    }
    case 'gardenDoor': {
      if (held) return wrongItem(held, 'the garden door');
      goToScene('garden', 980, 556); sfx('step');
      return say('Wren', 'Back into the weather. The ship is closer than I would like.');
    }
    case 'mabel': {
      if (held === 'tea') return serveTea();
      if (held) return no('Mabel', 'Not that, love. Storm tea — mint, honey, kettle, stove. Then the key.');
      return talkToMabel();
    }
    case 'sink': {
      if (held === 'kettle') {
        swap('kettle', 'fullKettle'); sfx('splash');
        return say('Wren', 'Kettle filled to the brim. Now mint and honey can go in — click one, then the kettle.');
      }
      if (held === 'fullKettle') return say('Wren', 'It is already full. Any more and I am watering the floor.');
      if (held) return wrongItem(held, 'the sink');
      return say('Wren', 'A deep sink, cold and clear. The copper kettle would fill nicely here.');
    }
    case 'kettleHook': {
      if (held) return wrongItem(held, 'the kettle hook');
      if (f.kettleTaken) return say('Wren', 'Just the hook, swinging a little, remembering the kettle.');
      f.kettleTaken = true; give('kettle'); sfx('pickup');
      return say('Wren', 'Mabel\u2019s copper kettle. Empty — water first, then everything else.');
    }
    case 'stove': {
      if (held === 'fullKettle') {
        if (!f.mintInKettle || !f.honeyInKettle) {
          const missing = !f.mintInKettle && !f.honeyInKettle ? 'mint and honey'
            : !f.mintInKettle ? 'the mint' : 'the honey';
          return no('Wren', 'Not yet — ' + missing + ' must go into the kettle first, '
            + 'or I am only boiling weather. Click the item, then the kettle in my bag.');
        }
        swap('fullKettle', 'tea'); sfx('brew');
        setGoal('Take the storm tea to Mabel.');
        return say('Wren', 'It sings, it steams, it smells like a harbour at dawn. Storm tea, ready for Mabel.');
      }
      if (held === 'kettle') return no('Wren', 'An empty kettle on a hot stove is just a drum. Fill it at the sink.');
      if (held) return wrongItem(held, 'the stove');
      return say('Wren', 'The iron stove ticks with heat. A full, loaded kettle belongs on top.');
    }
    case 'clothHook': {
      if (held) return wrongItem(held, 'the cloth hook');
      if (f.clothTaken) return say('Wren', 'The hook is bare. The cloth is in my bag, being soft at things.');
      f.clothTaken = true; give('cloth'); sfx('pickup');
      return say('Wren', 'The lens cloth, soft as a moth. For glass that must shine.');
    }
    case 'stairsDoor': {
      if (f.stairsOpen) {
        goToScene('lamp', 1080, 560); sfx('step');
        return say('Wren', 'Up the iron stairs, into the glass crown of the tower.');
      }
      if (held === 'brassKey') {
        f.stairsOpen = true; take('brassKey'); sfx('unlock');
        setGoal('In the lamp room: clean the lens, oil the lamp, turn the crank.');
        return say('Wren', 'The brass key turns like it was oiled yesterday. The stairs are open — click them to climb.');
      }
      if (held) return wrongItem(held, 'the stair door');
      return no('Wren', 'Locked, and the keyhole is brass-ringed. Mabel keeps that key — '
        + 'and Mabel, tonight, needs storm tea first.');
    }
    case 'telescope': {
      if (held) return wrongItem(held, 'the telescope');
      return say('Wren', 'Through the glass: the ship, her lanterns swinging, feeling for the channel. Hurry, Wren.');
    }
    case 'oilCan': {
      if (held) return wrongItem(held, 'the oil can');
      if (f.oilTaken) return say('Wren', 'A pale ring on the boards where the oil can stood for forty years.');
      f.oilTaken = true; give('oil'); sfx('pickup');
      return say('Wren', 'Lamp oil, smelling of pennies and patience.');
    }
    case 'lens': {
      if (held === 'cloth') {
        if (f.lensClean) return say('Wren', 'It already shines. I can see my own worried face, twice.');
        f.lensClean = true; sfx('pickup');
        return say('Wren', 'Round and round with the cloth. Salt and soot give up; the great lens clears like ice on a pond.');
      }
      if (held === 'oil') return no('Wren', 'Oil on the lens would blind it. The oil belongs in the lamp bowl by the brass crank.');
      if (held) return wrongItem(held, 'the great lens');
      return say('Wren', f.lensClean
        ? 'Clean and clear. Now the lamp needs oil, then the crank.'
        : 'The great lens is filmed with salt and soot. It wants the soft cloth from the kitchen.');
    }
    case 'crank': {
      if (held === 'oil') {
        if (f.oiled) return say('Wren', 'The lamp bowl is full. Any more oil is just a puddle with ambitions.');
        f.oiled = true; take('oil'); sfx('splash');
        return say('Wren', 'Oil into the lamp bowl, slow and steady. Now the crank can do its work.');
      }
      if (held) return wrongItem(held, 'the crank');
      if (!f.lensClean) return no('Wren', 'Lighting a dirty lens only makes a brighter fog. Clean it with the cloth first.');
      if (!f.oiled) return no('Wren', 'The crank turns, the wick coughs, nothing catches. The lamp needs oil first — the can is in this room.');
      return lightTheLamp();
    }
    case 'stairsDown': {
      if (held) return wrongItem(held, 'the stairs');
      goToScene('kitchen', 1020, 556); sfx('step');
      return say('Wren', 'Down again. Mabel will want a full report and half the credit.');
    }
    default:
      return say('Wren', 'Nothing answers there.');
  }
}

function sting() {
  G.stingCount++;
  sfx('sting');
  return say('Wren', 'Ow! One bee, one opinion, delivered personally. Mint smoke calms them — '
    + 'pick mint from the bed and use it on the hive first.');
}

function wrongItem(held, where) {
  sfx('no');
  say('Wren', 'The ' + itemName(held) + ' does nothing at ' + where + '. Think, Wren: what does this place want?');
}

// Clicking one inventory item while another is held: combine, or explain.
export function combineItems(held, target) {
  G.moves++;
  const f = G.flags;
  const pair = [held, target].sort().join('+');
  if (pair === 'fullKettle+mint') {
    take('mint'); f.mintInKettle = true; sfx('pickup');
    return say('Wren', 'Mint into the water. It already smells like Mabel\u2019s good days.');
  }
  if (pair === 'fullKettle+honey') {
    take('honey'); f.honeyInKettle = true; sfx('pickup');
    return say('Wren', 'Honey, in a slow amber ribbon. Liquid courage, aboard.');
  }
  if (pair === 'kettle+mint' || pair === 'honey+kettle') {
    return no('Wren', 'Into a dry kettle? Water first — fill it at the sink, then load it.');
  }
  if (pair === 'honey+mint') {
    return no('Wren', 'Mint and honey alone are just a sweet leaf. They belong in a kettle of water.');
  }
  sfx('no');
  return say('Wren', 'The ' + itemName(held) + ' and the ' + itemName(target) + ' refuse to combine. Fair enough.');
}

export function examineItem(id) {
  const hints = {
    mint: 'Sharp, green, calming. Smoke for bees, tea for keepers.',
    jar: 'Clean, dry, and exactly honey-sized. A calm hive could fill it.',
    honey: 'Amber and slow. It belongs in a kettle of water.',
    kettle: 'Empty. Sink first, then mint and honey, then the stove.',
    fullKettle: 'Cold water, ready. Click mint or honey, then click this kettle.',
    tea: 'Mint, honey, and steam. Mabel is waiting, hands out.',
    brassKey: 'Heavy and warm. It fits the lamp-room stair door.',
    cloth: 'Soft as a moth. The great lens wants exactly this.',
    oil: 'Lamp oil. The lamp bowl by the crank drinks it.',
  };
  say('Wren', itemName(id) + ' — ' + (hints[id] || ''));
}

function lightTheLamp() {
  G.flags.lampLit = true;
  G.mode = 'ending';
  sfx('lamp');
  G.endingLine = mabelEndingLine();
  setGoal('The lamp is lit. The ship is safe.');
  say('Wren', 'The crank turns, the wick catches, and the whole cliff blooms with light. '
    + 'Out on the water, the ship answers with her lantern — seen, safe, coming home.');
  think('');
}
