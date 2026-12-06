// Painting for The Last Lighthouse: every pixel is drawn in code, no assets.
// Three depth layers: far sky and sea through the window, the lamp-room
// interior in the middle, and a dark foreground frame at the edges.
import { PALETTE, VIEW_W, VIEW_H, HOTSPOTS, ITEMS } from './config.js';
import { scatter } from './random.js';

const STARS = scatter(7, 90, 70, 60, 220, 130);
const DUST = scatter(21, 46, 560, 90, 360, 420);
const FOG_A = scatter(101, 14, 60, 150, 240, 90);
const FOG_B = scatter(202, 10, 60, 200, 240, 60);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function drawSkyAndSea(ctx, t) {
  // The view through the window: clipped to the window pane.
  ctx.save();
  ctx.beginPath();
  ctx.rect(66, 66, 248, 228);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 52, 0, 300);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(60, 52, 1160, 260);
  // Stars, faint through the fog.
  ctx.fillStyle = 'rgba(220, 232, 244, 0.75)';
  for (const s of STARS) {
    const tw = 0.4 + 0.35 * Math.sin(t * s.s + s.x);
    ctx.globalAlpha = Math.max(0.12, tw);
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // Moon, a cold coin low over the water.
  ctx.fillStyle = '#dfe8ee';
  ctx.beginPath();
  ctx.arc(258, 108, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(223, 232, 238, 0.25)';
  ctx.beginPath();
  ctx.arc(258, 108, 27, 0, Math.PI * 2);
  ctx.fill();
  // Sea: dark bands with a faint moon path.
  ctx.fillStyle = '#16324a';
  ctx.fillRect(60, 212, 260, 100);
  ctx.fillStyle = 'rgba(223, 232, 238, 0.16)';
  for (let i = 0; i < 5; i++) {
    const wob = Math.sin(t * 0.7 + i * 1.7) * 6;
    ctx.fillRect(232 + wob, 222 + i * 16, 54 - i * 6, 3);
  }
  // Rocks the Halcyon must miss.
  ctx.fillStyle = '#0b1a29';
  ctx.beginPath();
  ctx.moveTo(60, 312);
  ctx.lineTo(150, 252);
  ctx.lineTo(215, 312);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(238, 312);
  ctx.lineTo(292, 262);
  ctx.lineTo(320, 312);
  ctx.closePath();
  ctx.fill();
  // Two drifting fog banks inside the window view.
  for (const bank of [FOG_A, FOG_B]) {
    ctx.fillStyle = 'rgba(150, 180, 200, 0.10)';
    for (const f of bank) {
      const drift = Math.sin(t * 0.12 + f.y) * 14;
      ctx.beginPath();
      ctx.ellipse(f.x + drift, f.y, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawRoom(ctx) {
  // Walls.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 52, 1280, 548);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 52, 1280, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < 1280; x += 96) ctx.fillRect(x, 62, 2, 538);
  // Floor boards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, 1280, 40);
  ctx.fillStyle = PALETTE.floorLine;
  for (let y = 566; y < 600; y += 11) ctx.fillRect(0, y, 1280, 2);
  // Foreground frame: dark edges that give the scene depth.
  const edge = ctx.createLinearGradient(0, 0, 60, 0);
  edge.addColorStop(0, 'rgba(6,10,18,0.85)');
  edge.addColorStop(1, 'rgba(6,10,18,0)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 52, 60, 548);
  const edgeR = ctx.createLinearGradient(1280, 0, 1220, 0);
  edgeR.addColorStop(0, 'rgba(6,10,18,0.85)');
  edgeR.addColorStop(1, 'rgba(6,10,18,0)');
  ctx.fillStyle = edgeR;
  ctx.fillRect(1220, 52, 60, 548);
}

function drawWindowFrame(ctx) {
  // Mullions and sill over the sky view, left side.
  ctx.strokeStyle = '#1c2f45';
  ctx.lineWidth = 14;
  ctx.strokeRect(60, 60, 260, 240);
  ctx.beginPath();
  ctx.moveTo(190, 60);
  ctx.lineTo(190, 300);
  ctx.moveTo(60, 180);
  ctx.lineTo(320, 180);
  ctx.stroke();
  ctx.fillStyle = '#1c2f45';
  ctx.fillRect(52, 300, 276, 16);
}

function drawChart(ctx) {
  // A framed chart of the rocks pinned between window and lens.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(356, 116, 118, 96);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(364, 124, 102, 80);
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(380, 190);
  ctx.quadraticCurveTo(410, 150, 450, 168);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(390, 196);
  ctx.quadraticCurveTo(420, 168, 452, 186);
  ctx.stroke();
  ctx.fillStyle = '#8a3a2a';
  ctx.beginPath();
  ctx.moveTo(398, 158);
  ctx.lineTo(404, 170);
  ctx.lineTo(392, 170);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4a32';
  ctx.font = 'italic 10px Georgia, serif';
  ctx.fillText('KESTREL ROCKS', 372, 138);
}

function drawDesk(ctx, world) {
  // Keeper's desk, bottom left: logbook open on it, oil can beside it.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(56, 486, 420, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(56, 478, 420, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(70, 500, 12, 100);
  ctx.fillRect(450, 500, 12, 100);
  // Open logbook: two cream pages.
  ctx.fillStyle = '#e8ddc2';
  ctx.beginPath();
  ctx.moveTo(96, 452);
  ctx.lineTo(180, 444);
  ctx.lineTo(180, 478);
  ctx.lineTo(96, 478);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(180, 444);
  ctx.lineTo(264, 452);
  ctx.lineTo(264, 478);
  ctx.lineTo(180, 478);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(106, 456 + i * 7);
    ctx.lineTo(170, 452 + i * 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(190, 452 + i * 7);
    ctx.lineTo(254, 456 + i * 7);
    ctx.stroke();
  }
  // Brass oil can on the desk — gone once Mara has taken it.
  if (world.flags.hasOil) return;
  const cx = 386;
  const cy = 452;
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, cx - 26, cy - 8, 52, 34, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(cx - 26, cy - 8, 52, 5);
  ctx.beginPath();
  ctx.moveTo(cx + 24, cy - 2);
  ctx.lineTo(cx + 42, cy - 18);
  ctx.lineTo(cx + 46, cy - 12);
  ctx.lineTo(cx + 26, cy + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(cx - 8, cy - 18, 16, 12);
  // Warm glint so the can reads as pickable.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(cx - 20, cy - 4, 6, 24);
}

function drawChest(ctx, world) {
  const x = 980;
  const y = 486;
  // Brass-bound keeper's chest, bottom right.
  ctx.fillStyle = '#3a2a16';
  rr(ctx, x, y, 220, 104, 8);
  ctx.fill();
  ctx.fillStyle = '#54371d';
  rr(ctx, x, y, 220, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 8, y, 10, 104);
  ctx.fillRect(x + 202, y, 10, 104);
  ctx.fillRect(x, y + 30, 220, 8);
  // Three brass dials on the lid, or an open lid.
  if (world.flags.chestOpen) {
    ctx.fillStyle = '#2a1d10';
    ctx.fillRect(x + 20, y + 44, 180, 48);
    ctx.fillStyle = '#d8c690';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('“Every keeper has', x + 34, y + 62);
    ctx.fillText('darkened it once.”', x + 34, y + 80);
    // Lid swung open, leaning back.
    ctx.fillStyle = '#54371d';
    ctx.save();
    ctx.translate(x + 110, y);
    ctx.rotate(-0.5);
    ctx.fillRect(-110, -26, 220, 30);
    ctx.restore();
  } else {
    for (let i = 0; i < 3; i++) {
      const dx = x + 52 + i * 58;
      ctx.fillStyle = PALETTE.brassBright;
      ctx.beginPath();
      ctx.arc(dx, y + 18, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.outline;
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      const letters = world.flags.readLogbook ? ['E', 'L', 'I'] : ['·', '·', '·'];
      ctx.fillText(letters[i], dx, y + 24);
      ctx.textAlign = 'left';
    }
  }
  // Brass key glinting inside once opened is handled by the inventory strip.
}

function drawRadio(ctx, world) {
  const x = 1010;
  const y = 116;
  ctx.fillStyle = '#3c2a1a';
  rr(ctx, x, y, 156, 96, 6);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  rr(ctx, x + 10, y + 12, 62, 40, 4);
  ctx.fill();
  // Green tuning glow, jittering like a live signal.
  const jitter = world.flags.lampLit ? 0.9 : 0.35 + 0.25 * Math.sin(world.time * 6);
  ctx.fillStyle = `rgba(120, 220, 140, ${jitter.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(x + 41, y + 32, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 118, y + 32, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.outline;
  ctx.beginPath();
  ctx.arc(x + 118, y + 32, 4, 0, Math.PI * 2);
  ctx.fill();
  // Speaker grille.
  ctx.strokeStyle = '#6b4d2a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 62 + i * 7);
    ctx.lineTo(x + 154, y + 62 + i * 7);
    ctx.stroke();
  }
  // Aerial.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 150, y + 6);
  ctx.lineTo(x + 172, y - 34);
  ctx.stroke();
}

function drawLens(ctx, world) {
  const cx = 746;
  const cy = 250;
  const glow = world.lampGlow;
  // Warm halo behind the lens when it wakes.
  if (glow > 0.02) {
    const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 260);
    halo.addColorStop(0, `rgba(255, 179, 71, ${(0.65 * glow).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
  }
  // Brass pedestal.
  ctx.fillStyle = '#4a3a20';
  ctx.fillRect(cx - 26, 396, 52, 120);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 46, 392, 92, 12);
  ctx.fillRect(cx - 40, 508, 80, 10);
  // Fresnel lens: three concentric rings and vertical prisms.
  const base = glow > 0.25 ? '#ffe9b0' : '#8fa8bd';
  const ring = glow > 0.25 ? '#ffb347' : '#5d7a94';
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.arc(cx, cy, 158, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.arc(cx, cy, 146, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ring;
  ctx.lineWidth = 7;
  for (const r of [112, 78, 44]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(42, 26, 46, 0.55)';
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 144, 0, Math.PI * 2);
  ctx.clip();
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 34, cy - 138);
    ctx.lineTo(cx + i * 34, cy + 138);
    ctx.stroke();
  }
  ctx.restore();
  // Core bulb, bright when lit.
  ctx.fillStyle = glow > 0.25 ? '#fff6d8' : '#31465c';
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fill();
  if (glow > 0.02) {
    ctx.fillStyle = `rgba(255, 246, 216, ${(0.75 * glow).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 30 + 12 * glow, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dust motes drifting in the light shaft.
  if (glow > 0.1) {
    ctx.fillStyle = `rgba(255, 220, 150, ${(0.6 * glow).toFixed(2)})`;
    for (const d of DUST) {
      const dy = ((d.y + world.time * 6 * d.s) % 420) + 90;
      ctx.fillRect(d.x, dy, d.r, d.r);
    }
  }
}

function drawBeam(ctx, world) {
  if (!world.flags.lampLit) return;
  const cx = 746;
  const cy = 250;
  const ang = world.beamAngle;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, -640, 0);
  beam.addColorStop(0, 'rgba(255, 200, 110, 0.55)');
  beam.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-640, -120);
  ctx.lineTo(-640, 120);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMara(ctx, world) {
  const m = world.mara;
  const x = m.x;
  const ground = 600;
  const bob = m.walking ? Math.abs(Math.sin(m.phase)) * 3 : Math.sin(world.time * 1.4) * 1.2;
  const top = ground - 168 + bob;
  const dir = m.facing >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(x, top);
  ctx.scale(dir, 1);
  // Robe: a keeper's dark blue coat, readable by silhouette.
  ctx.fillStyle = PALETTE.maraRobe;
  ctx.beginPath();
  ctx.moveTo(-26, 168);
  ctx.quadraticCurveTo(-30, 80, -16, 46);
  ctx.lineTo(16, 46);
  ctx.quadraticCurveTo(30, 80, 26, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-26, 150, 52, 18);
  // Belt and buttons.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-24, 96, 48, 5);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(0, 98, 6, 0, Math.PI * 2);
  ctx.fill();
  // Head, hair bun at the back, face in profile toward the lens.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(4, 26, 17, 0, Math.PI * 2);
  ctx.fill();
  // Nose and one eye, so she reads as a person, not a pawn.
  ctx.beginPath();
  ctx.moveTo(19, 22);
  ctx.lineTo(26, 28);
  ctx.lineTo(19, 31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(11, 22, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c22';
  ctx.beginPath();
  ctx.arc(0, 16, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-14, 4, 8, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf — the one warm accent on Mara herself.
  ctx.fillStyle = PALETTE.redScarf;
  ctx.fillRect(-18, 40, 40, 12);
  const flutter = Math.sin(world.time * 2.2) * 3;
  ctx.beginPath();
  ctx.moveTo(-16, 44);
  ctx.quadraticCurveTo(-38, 52 + flutter, -44, 74 + flutter);
  ctx.lineTo(-30, 76 + flutter);
  ctx.quadraticCurveTo(-24, 58, -14, 52);
  ctx.closePath();
  ctx.fill();
  // Arms: one resting, one toward the lens.
  ctx.strokeStyle = PALETTE.maraRobe;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, 56);
  ctx.lineTo(34, 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, 56);
  ctx.lineTo(-26, 100);
  ctx.stroke();
  // Walking legs, two-frame swing.
  if (m.walking) {
    const swing = Math.sin(m.phase) * 14;
    ctx.strokeStyle = '#1c2f45';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-8, 160);
    ctx.lineTo(-8 + swing, 172);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 160);
    ctx.lineTo(8 - swing, 172);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPip(ctx, world) {
  const t = world.time;
  if (world.flags.lampLit) {
    // Pip wheels around the beam, free at last.
    const px = 746 - 260 + Math.sin(t * 0.9) * 60;
    const py = 200 + Math.cos(t * 1.3) * 46;
    drawGull(ctx, px, py, 1.15, t, true);
    return;
  }
  // On the windowsill, head bobbing, one eye shut by an old scar.
  const bob = Math.sin(t * 2.4) * 2;
  drawGull(ctx, 168, 268 + bob, 1, t, false);
}

function drawGull(ctx, x, y, scale, t, flying) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const flap = flying ? Math.sin(t * 9) * 0.5 : Math.sin(t * 1.8) * 0.06;
  // Wings.
  ctx.fillStyle = PALETTE.pipGrey;
  ctx.save();
  ctx.rotate(-0.5 - flap);
  ctx.beginPath();
  ctx.ellipse(-8, -12, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Body and tail.
  ctx.fillStyle = PALETTE.pipWhite;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.lineTo(-38, -10);
  ctx.lineTo(-36, 4);
  ctx.closePath();
  ctx.fill();
  // Head, orange beak, one good eye.
  ctx.beginPath();
  ctx.arc(20, -12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.moveTo(28, -14);
  ctx.lineTo(40, -10);
  ctx.lineTo(28, -7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(22, -14, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Scar line over the shut right eye.
  ctx.strokeStyle = '#8a7a6a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.lineTo(24, -10);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, world, objective) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW_W, 52);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 52, VIEW_W, 2);
  // Title, glowing faintly amber like the lamp that should be lit.
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('THE LAST LIGHTHOUSE', 20, 33);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Kestrel Point  ·  11:47 PM  ·  fog, thick as wool', 300, 32);
  // Objective on the right.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objective, 1260, 32);
  ctx.textAlign = 'left';
  // Three progress dots: oil, key, light.
  const steps = [world.flags.oilUsed, world.flags.hasKey, world.flags.lampLit];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = steps[i] ? PALETTE.amber : '#33475e';
    ctx.beginPath();
    ctx.arc(640 + i * 22, 30, 6, 0, Math.PI * 2);
    ctx.fill();
    if (!steps[i]) {
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('H hotspots · M sound · R restart', 20, 46);
}

function drawDialogBar(ctx, world) {
  const d = world.dialog;
  if (!d.text) return;
  ctx.fillStyle = 'rgba(10, 18, 30, 0.92)';
  ctx.fillRect(0, 600, VIEW_W, 60);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 600, VIEW_W, 2);
  // Speaker portrait: a small painted circle.
  ctx.fillStyle = d.speaker === 'Pip' ? PALETTE.pipWhite : d.speaker === 'Halcyon' ? '#2f5a3a' : PALETTE.maraRobe;
  ctx.beginPath();
  ctx.arc(34, 630, 20, 0, Math.PI * 2);
  ctx.fill();
  if (d.speaker === 'Mara') {
    ctx.fillStyle = PALETTE.redScarf;
    ctx.fillRect(16, 642, 36, 6);
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(34, 626, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2c22';
    ctx.beginPath();
    ctx.arc(34, 620, 10, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (d.speaker === 'Pip') {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.moveTo(44, 628);
    ctx.lineTo(54, 632);
    ctx.lineTo(44, 636);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(36, 626, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7ddc8c';
    ctx.beginPath();
    ctx.arc(34, 630, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(d.speaker.toUpperCase(), 66, 622);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, d.text, 1180);
  lines.forEach((line, i) => ctx.fillText(line, 66, 644 + i * 18));
}

function drawHoverCaption(ctx, world) {
  if (world.dialog.text || !world.hoverId) return;
  const spot = HOTSPOTS.find((h) => h.id === world.hoverId);
  if (!spot) return;
  ctx.fillStyle = 'rgba(10, 18, 30, 0.85)';
  ctx.fillRect(0, 600, VIEW_W, 60);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(spot.hover, VIEW_W / 2, 636);
  ctx.textAlign = 'left';
}

function drawInventoryStrip(ctx, world) {
  ctx.fillStyle = '#0a1420';
  ctx.fillRect(0, 660, VIEW_W, 60);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 660, VIEW_W, 2);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('INVENTORY', 20, 696);
  const slots = ['oil', 'key'];
  slots.forEach((id, i) => {
    const x = 130 + i * 120;
    const y = 668;
    const item = ITEMS[id];
    const held = world.inventory.includes(id);
    const selected = world.selected === id;
    ctx.fillStyle = held ? '#1d3247' : 'rgba(29, 50, 71, 0.35)';
    rr(ctx, x, y, 104, 44, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 2;
      rr(ctx, x, y, 104, 44, 6);
      ctx.stroke();
    } else if (!held) {
      ctx.strokeStyle = '#3d5a76';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      rr(ctx, x, y, 104, 44, 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (held) {
      if (id === 'oil') drawOilIcon(ctx, x + 24, y + 22);
      else drawKeyIcon(ctx, x + 24, y + 22);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '13px Georgia, serif';
      ctx.fillText(item.name, x + 44, y + 27);
    } else {
      ctx.fillStyle = '#5a7089';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillText('empty', x + 38, y + 27);
    }
  });
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item, then click where to use it.', 1260, 696);
  ctx.textAlign = 'left';
}

function drawOilIcon(ctx, x, y) {
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, x - 12, y - 8, 24, 16, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 11, y - 2);
  ctx.lineTo(x + 19, y - 10);
  ctx.lineTo(x + 21, y - 6);
  ctx.lineTo(x + 12, y + 3);
  ctx.closePath();
  ctx.fill();
}

function drawKeyIcon(ctx, x, y) {
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x - 6, y - 4, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 1, y - 4);
  ctx.lineTo(x + 18, y - 4);
  ctx.moveTo(x + 13, y - 4);
  ctx.lineTo(x + 13, y + 3);
  ctx.moveTo(x + 18, y - 4);
  ctx.lineTo(x + 18, y + 3);
  ctx.stroke();
}

function drawHighlight(ctx, world) {
  if (!world.highlight) return;
  for (const spot of HOTSPOTS) {
    // A taken oil can leaves no prop on the desk: hide its outline too.
    if (spot.id === 'oilcan' && world.flags.hasOil) continue;
    const pulse = 0.5 + 0.3 * Math.sin(world.time * 4);
    ctx.strokeStyle = `rgba(247, 201, 72, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    rr(ctx, spot.rect.x, spot.rect.y, spot.rect.w, spot.rect.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(247, 201, 72, ${pulse.toFixed(2)})`;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(spot.label, spot.rect.x + 6, spot.rect.y - 6);
  }
}

function drawHoverGlow(ctx, world) {
  if (!world.hoverId || world.highlight) return;
  const spot = HOTSPOTS.find((h) => h.id === world.hoverId);
  if (!spot) return;
  ctx.strokeStyle = 'rgba(255, 207, 125, 0.8)';
  ctx.lineWidth = 2;
  rr(ctx, spot.rect.x, spot.rect.y, spot.rect.w, spot.rect.h, 10);
  ctx.stroke();
}

function drawNoteCard(ctx, world) {
  if (!world.noteCard) return;
  const card = world.noteCard;
  ctx.fillStyle = 'rgba(232, 221, 194, 0.97)';
  rr(ctx, 380, 120, 520, 120, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 2;
  rr(ctx, 380, 120, 520, 120, 8);
  ctx.stroke();
  ctx.fillStyle = '#3a2c22';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(card.title, 404, 152);
  ctx.font = 'italic 17px Georgia, serif';
  card.lines.forEach((line, i) => ctx.fillText(line, 404, 184 + i * 26));
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#6a5a42';
  ctx.fillText('Click anywhere to put it away.', 404, 226);
}

function drawEndingPanel(ctx, world) {
  if (!world.flags.endingShown) return;
  ctx.fillStyle = 'rgba(13, 24, 38, 0.95)';
  rr(ctx, 390, 408, 500, 138, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  rr(ctx, 390, 408, 500, 138, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS LIT', 640, 448);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, 'The beam swings out over the black water. The Halcyon answers with her horn. Kestrel Point is lit again.', 460);
  lines.forEach((line, i) => ctx.fillText(line, 640, 482 + i * 24));
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Thank you for playing — press R to keep the light.', 640, 534);
  ctx.textAlign = 'left';
}

// The one call the game loop makes each frame.
export function renderGame(ctx, world, objective) {
  const t = world.time;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#0a1626';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawRoom(ctx);
  drawSkyAndSea(ctx, t);
  drawWindowFrame(ctx);
  drawChart(ctx);
  drawDesk(ctx, world);
  drawChest(ctx, world);
  drawRadio(ctx, world);
  drawLens(ctx, world);
  drawBeam(ctx, world);
  drawMara(ctx, world);
  drawPip(ctx, world);
  drawEndingPanel(ctx, world);
  drawNoteCard(ctx, world);
  drawHoverGlow(ctx, world);
  drawHighlight(ctx, world);
  drawDialogBar(ctx, world);
  drawHoverCaption(ctx, world);
  drawInventoryStrip(ctx, world);
  drawHud(ctx, world, objective);
}
