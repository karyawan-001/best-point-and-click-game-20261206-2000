// Mouse and keyboard input for The Last Lighthouse.
// One click is one intent: Mara walks to the hotspot first, then the
// action happens — walking and using answer at once.
import { HOTSPOTS, VIEW_W, VIEW_H } from './config.js';
import { actOnHotspot, useItemOnHotspot } from './world.js';

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (pointInRect(x, y, spot.rect)) return spot;
  }
  return null;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

// Inventory slots live in the strip at the bottom of the screen.
export function inventorySlotAt(x, y) {
  if (y < 668 || y > 712) return null;
  if (x >= 130 && x <= 234) return 'oil';
  if (x >= 250 && x <= 354) return 'key';
  return null;
}

export function attachInput(canvas, world, audio) {
  let pending = null;

  function finishWalk() {
    if (!pending) return;
    const job = pending;
    pending = null;
    if (job.item) {
      useItemOnHotspot(world, job.item, job.hotspot.id);
      audio.playUse();
    } else {
      actOnHotspot(world, job.hotspot.id);
      audio.playClick();
    }
  }

  function sendMara(world, hotspot, item) {
    world.noteCard = null;
    world.mara.targetX = hotspot.walkX;
    pending = { hotspot, item: item || null };
    // Already standing close enough: act at once, no waiting.
    if (Math.abs(world.mara.x - hotspot.walkX) < 24) finishWalk();
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    const spot = hotspotAt(p.x, p.y);
    world.hoverId = spot ? spot.id : null;
    const slot = inventorySlotAt(p.x, p.y);
    canvas.style.cursor = spot || slot ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    if (world.noteCard) {
      world.noteCard = null;
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot) {
      if (world.inventory.includes(slot)) {
        world.selected = world.selected === slot ? null : slot;
        audio.playClick();
      }
      return;
    }
    const spot = hotspotAt(p.x, p.y);
    if (!spot) return;
    if (world.selected) {
      const item = world.selected;
      sendMara(world, spot, item);
      return;
    }
    sendMara(world, spot, null);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') {
      world.highlight = !world.highlight;
    } else if (key === 'm') {
      world.muted = !world.muted;
      audio.setMuted(world.muted);
    } else if (key === 'r') {
      window.location.reload();
    } else if (key === 'escape') {
      world.selected = null;
      world.noteCard = null;
    }
  });

  return {
    // Called every frame: when Mara arrives, run the queued action.
    update() {
      if (pending && world.mara.targetX === null) finishWalk();
    },
  };
}
