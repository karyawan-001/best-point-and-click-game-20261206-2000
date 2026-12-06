// Screenshot staging: each ?shot= name sets one deterministic world state
// from a fresh world, so a screenshot is a real render of the game's code.
import { LINES } from './config.js';
import { say, takeItem } from './world.js';

function base(world) {
  world.time = 1.6;
  world.dialog.sticky = true;
}

// Cover: mid-game, both items in hand, Mara before the lens, the lens
// hotspot glowing, dialogue about the key. Every first-criterion element
// in one frame: painted scene, character, three visible hotspots, one
// dialogue line, two inventory objects.
export function stagePlay(world) {
  base(world);
  takeItem(world, 'oil');
  takeItem(world, 'key');
  world.flags.hasOil = true;
  world.flags.hasKey = true;
  world.flags.oilUsed = true;
  world.flags.readLogbook = true;
  world.mara.x = 560;
  world.mara.facing = 1;
  world.lampGlow = 0.25;
  world.highlight = true;
  say(world, 'Mara', LINES.lensOilOnly, true);
}

// Dialogue: Mara at the radio, the Halcyon's captain answering through fog.
export function stageTalk(world) {
  base(world);
  takeItem(world, 'oil');
  takeItem(world, 'key');
  world.flags.hasOil = true;
  world.flags.hasKey = true;
  world.mara.x = 880;
  world.mara.facing = 1;
  world.flags.radioHeard = true;
  say(world, 'Halcyon', LINES.radioDark, true);
}

// Use: Mara turning the key at the lens, the lens half awake.
export function stageUse(world) {
  base(world);
  takeItem(world, 'oil');
  world.flags.hasOil = true;
  world.flags.oilUsed = true;
  world.flags.keyUsed = true;
  world.flags.hasKey = true;
  world.flags.readLogbook = true;
  world.mara.x = 560;
  world.mara.facing = 1;
  world.lampGlow = 0.5;
  say(world, 'Mara', LINES.keyTurn, true);
}

// Solve: the ending. Beam sweeping, Pip wheeling around it, the captain's
// answer, and the ending panel over the lit room.
export function stageSolve(world) {
  base(world);
  world.flags.oilUsed = true;
  world.flags.keyUsed = true;
  world.flags.lampLit = true;
  world.flags.endingShown = true;
  world.lampGlow = 1;
  world.beamAngle = -0.3;
  world.mara.x = 930;
  world.mara.facing = -1;
  say(world, 'Halcyon', LINES.radioLit, true);
}

export function stageShot(name, world) {
  if (name === 'play') stagePlay(world);
  else if (name === 'talk') stageTalk(world);
  else if (name === 'use') stageUse(world);
  else if (name === 'solve') stageSolve(world);
  else stagePlay(world);
  return name;
}
