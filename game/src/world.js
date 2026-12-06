// World state and puzzle logic for The Last Lighthouse.
// One table of flags that only ever grows: nothing the player learns or
// earns is taken away again, so the game can never deadlock.
import { LINES, OBJECTIVE } from './config.js';

export function createWorld() {
  return {
    time: 0,
    flags: {
      hasOil: false,
      oilUsed: false,
      readLogbook: false,
      chestOpen: false,
      hasKey: false,
      keyUsed: false,
      lampLit: false,
      radioHeard: false,
      pipTalked: false,
      endingShown: false,
    },
    inventory: [],
    selected: null,
    mara: { x: 400, y: 0, targetX: null, walking: false, phase: 0, facing: 1 },
    dialog: { speaker: 'Mara', text: '', until: 0, sticky: false },
    hoverId: null,
    highlight: false,
    noteCard: null,
    lampGlow: 0,
    beamAngle: 0,
    muted: false,
    log: [],
  };
}

export function say(world, speaker, text, sticky = false) {
  world.dialog = { speaker, text, until: world.time + 5200, sticky };
  world.log.push(`${speaker}: ${text}`);
}

export function currentObjective(world) {
  const f = world.flags;
  if (f.lampLit) return OBJECTIVE.lit;
  if (f.hasOil && f.hasKey) return OBJECTIVE.ready;
  if (f.hasKey) return OBJECTIVE.key;
  if (f.hasOil) return OBJECTIVE.oil;
  return OBJECTIVE.start;
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function takeItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
  if (id === 'oil') world.flags.hasOil = true;
  if (id === 'key') world.flags.hasKey = true;
}

export function dropItem(world, id) {
  world.inventory = world.inventory.filter((item) => item !== id);
  if (world.selected === id) world.selected = null;
}

export function pickUpOilCan(world) {
  if (world.flags.hasOil && !world.flags.oilUsed) return LINES.oilAlready;
  if (world.flags.oilUsed) return LINES.oilAlready;
  takeItem(world, 'oil');
  return LINES.oilTaken;
}

export function readLogbook(world) {
  if (world.flags.readLogbook) return LINES.logbookAgain;
  world.flags.readLogbook = true;
  world.noteCard = {
    title: 'Logbook — Elias, first keeper',
    lines: ['“The key sleeps in my chest.', 'The lock remembers my name.”'],
  };
  return LINES.logbook;
}

export function openChestWithCode(world) {
  if (world.flags.chestOpen) return LINES.chestEmpty;
  if (!world.flags.readLogbook) return LINES.chestLocked;
  world.flags.chestOpen = true;
  takeItem(world, 'key');
  return LINES.chestOpen;
}

export function useOilOnLens(world) {
  if (world.flags.oilUsed) return LINES.lensOilDone;
  world.flags.oilUsed = true;
  dropItem(world, 'oil');
  return LINES.lensOilOnly;
}

export function useKeyOnLens(world) {
  if (!world.flags.oilUsed) return LINES.wrongOnLensKey;
  world.flags.keyUsed = true;
  dropItem(world, 'key');
  return LINES.keyTurn;
}

export function lightTheLamp(world) {
  if (world.flags.lampLit) return LINES.lensLit;
  if (!world.flags.oilUsed) return LINES.lensDark;
  if (!world.flags.keyUsed) {
    return world.flags.hasKey ? LINES.lensKeyOnly : LINES.lensDark;
  }
  world.flags.lampLit = true;
  world.flags.endingShown = true;
  return LINES.ending;
}

export function talkToPip(world) {
  world.flags.pipTalked = true;
  return world.flags.lampLit ? LINES.pipLit : LINES.pipEarly;
}

export function answerRadio(world) {
  world.flags.radioHeard = true;
  return world.flags.lampLit ? LINES.radioLit : LINES.radioDark;
}

// What happens when Mara reaches a hotspot she was sent to.
export function actOnHotspot(world, id) {
  const f = world.flags;
  switch (id) {
    case 'oilcan': {
      const line = pickUpOilCan(world);
      say(world, 'Mara', line);
      return line;
    }
    case 'logbook': {
      const line = readLogbook(world);
      say(world, 'Mara', line);
      return line;
    }
    case 'chest': {
      const line = openChestWithCode(world);
      say(world, 'Mara', line);
      return line;
    }
    case 'lens': {
      if (f.lampLit) {
        say(world, 'Mara', LINES.lensLit);
        return LINES.lensLit;
      }
      if (f.oilUsed && f.hasKey) {
        const turn = useKeyOnLens(world);
        say(world, 'Mara', turn);
        const done = lightTheLamp(world);
        say(world, 'Mara', done, true);
        return done;
      }
      if (f.oilUsed) {
        say(world, 'Mara', LINES.lensOilOnly);
        return LINES.lensOilOnly;
      }
      if (f.hasKey) {
        say(world, 'Mara', LINES.lensKeyOnly);
        return LINES.lensKeyOnly;
      }
      say(world, 'Mara', LINES.lensDark);
      return LINES.lensDark;
    }
    case 'radio': {
      const line = answerRadio(world);
      say(world, 'Halcyon', line);
      return line;
    }
    case 'pip': {
      const line = talkToPip(world);
      say(world, 'Pip', line);
      return line;
    }
    default:
      return '';
  }
}

// Using a held inventory item on a hotspot. Three tiers of feedback:
// it works, it is clearly wrong (a wry line), or it is nearly right (a hint).
export function useItemOnHotspot(world, itemId, hotspotId) {
  const f = world.flags;
  if (itemId === 'oil' && hotspotId === 'lens') {
    const line = useOilOnLens(world);
    say(world, 'Mara', line);
    return line;
  }
  if (itemId === 'key' && hotspotId === 'lens') {
    const turn = useKeyOnLens(world);
    say(world, 'Mara', turn);
    if (f.keyUsed) {
      const done = lightTheLamp(world);
      say(world, 'Mara', done, true);
      return done;
    }
    return turn;
  }
  if (itemId === 'key' && hotspotId === 'chest') {
    say(world, 'Mara', LINES.wrongKeyChest);
    return LINES.wrongKeyChest;
  }
  if (itemId === 'oil' && hotspotId === 'chest') {
    say(world, 'Mara', LINES.wrongOilChest);
    return LINES.wrongOilChest;
  }
  if (hotspotId === 'logbook') {
    say(world, 'Mara', LINES.wrongOnBook);
    return LINES.wrongOnBook;
  }
  if (hotspotId === 'radio') {
    say(world, 'Mara', LINES.wrongOnRadio);
    return LINES.wrongOnRadio;
  }
  if (hotspotId === 'pip') {
    say(world, 'Mara', LINES.wrongOnPip);
    return LINES.wrongOnPip;
  }
  if (hotspotId === 'oilcan') {
    say(world, 'Mara', LINES.wrongOnBook);
    return LINES.wrongOnBook;
  }
  say(world, 'Mara', LINES.useNothing);
  return LINES.useNothing;
}

// Per-frame update: Mara walks toward her target, the lamp warms up,
// the beam sweeps once the lamp is lit.
export function updateWorld(world, dt) {
  world.time += dt;
  const mara = world.mara;
  if (mara.targetX !== null) {
    const dx = mara.targetX - mara.x;
    const step = 260 * dt;
    if (Math.abs(dx) <= step) {
      mara.x = mara.targetX;
      mara.targetX = null;
      mara.walking = false;
    } else {
      mara.x += Math.sign(dx) * step;
      mara.facing = Math.sign(dx);
      mara.walking = true;
      mara.phase += dt * 9;
    }
  }
  const targetGlow = world.flags.lampLit ? 1 : world.flags.oilUsed ? 0.25 : 0;
  world.lampGlow += (targetGlow - world.lampGlow) * Math.min(1, dt * 2.2);
  if (world.flags.lampLit) {
    world.beamAngle = Math.sin(world.time * 0.45) * 0.42;
  }
  if (world.dialog.text && !world.dialog.sticky && world.time > world.dialog.until) {
    world.dialog.text = '';
  }
}
