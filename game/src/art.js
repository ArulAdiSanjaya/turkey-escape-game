// All of Gobble Run's art is drawn in code with canvas paths — an original
// Thanksgiving cast: Giblet the turkey, Farmer Bram, and the farm-to-kitchen
// scenery. No image files, no copied sprites.
import { GROUND_Y, VIEW_W, VIEW_H } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- The turkey -----------------------------------------------------------
export function drawTurkey(ctx, x, y, opts = {}) {
  const {
    sliding = false,
    running = 0, // animation clock, seconds
    blink = false,
    scared = false,
  } = opts;
  const legSwing = Math.sin(running * 14) * (sliding ? 2 : 8);
  ctx.save();
  ctx.translate(x, y);
  if (sliding) ctx.scale(1.25, 0.62);

  // Tail feathers: a fan of autumn colours behind the body.
  const tailColors = ['#c0392b', '#e67e22', '#f1c40f', '#8e44ad', '#d35400'];
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    const tx = Math.cos(angle) * 34;
    const ty = Math.sin(angle) * 34 - 6;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdebd0';
    ctx.beginPath();
    ctx.ellipse(0, -12, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs (two, mid-stride).
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.lineTo(-6 + legSwing, 44);
  ctx.moveTo(8, 26);
  ctx.lineTo(8 - legSwing, 44);
  ctx.stroke();

  // Body: a plump brown oval.
  ctx.fillStyle = '#7b4b2a';
  ellipse(ctx, 0, 0, 34, 30);
  ctx.fillStyle = '#9c6644';
  ellipse(ctx, 6, 6, 24, 20);

  // Wing, slightly raised when running.
  ctx.fillStyle = '#5d3a1f';
  ctx.save();
  ctx.translate(-4, -2);
  ctx.rotate(-0.25 + Math.sin(running * 14) * 0.12);
  ctx.beginPath();
  ctx.ellipse(-8, 0, 20, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#7b4b2a';
  ctx.fillRect(20, -38, 12, 26);
  ctx.fillStyle = '#c0392b';
  circle(ctx, 26, -46, 13); // head
  // Wattle.
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.ellipse(34, -36, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(36, -50);
  ctx.lineTo(50, -44);
  ctx.lineTo(36, -40);
  ctx.closePath();
  ctx.fill();
  // Eye — wide and scared when the farmer is close.
  ctx.fillStyle = '#ffffff';
  circle(ctx, 30, -50, scared ? 5.5 : 4.5);
  if (!blink) {
    ctx.fillStyle = '#1a1a1a';
    circle(ctx, 31.5, -50, 2.2);
  }
  ctx.restore();
}

// --- The farmer -----------------------------------------------------------
export function drawFarmer(ctx, x, y, running, angry = false) {
  const swing = Math.sin(running * 11) * 9;
  ctx.save();
  ctx.translate(x, y);

  // Legs, chasing hard.
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -38);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -38);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();

  // Overalls.
  ctx.fillStyle = '#2e5aa8';
  ctx.fillRect(-16, -78, 32, 44);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-16, -78, 32, 10); // shirt
  ctx.fillStyle = '#2e5aa8';
  ctx.fillRect(-16, -78, 7, 22);
  ctx.fillRect(9, -78, 7, 22);

  // Arms pumping, one hand gripping the carving knife.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(-26, -52 + swing * 0.5);
  ctx.moveTo(14, -72);
  ctx.lineTo(28, -56 - swing * 0.5);
  ctx.stroke();
  // The carving knife in his hand.
  ctx.save();
  ctx.translate(30, -58 - swing * 0.5);
  ctx.rotate(0.7);
  ctx.fillStyle = '#7f8c8d';
  ctx.fillRect(-3, -26, 6, 26);
  ctx.beginPath();
  ctx.moveTo(-3, -26);
  ctx.lineTo(3, -26);
  ctx.lineTo(0, -36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(-3, 0, 6, 10);
  ctx.restore();

  // Head with a straw hat.
  ctx.fillStyle = '#f5c99b';
  circle(ctx, 0, -92, 14);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(0, -102, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -116, 22, 15);
  // Moustache and angry brows.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -86);
  ctx.quadraticCurveTo(0, -82, 8, -86);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-9, -99);
  ctx.lineTo(-2, angry ? -96 : -98);
  ctx.moveTo(9, -99);
  ctx.lineTo(2, angry ? -96 : -98);
  ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -5, -94, 1.8);
  circle(ctx, 5, -94, 1.8);
  ctx.restore();
}

// --- Obstacles ------------------------------------------------------------
export function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.33);
  ctx.lineTo(x + w, y + h * 0.33);
  ctx.moveTo(x, y + h * 0.66);
  ctx.lineTo(x + w, y + h * 0.66);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x + 4, y + 4, w - 8, 8);
}

export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, y + h * 0.25, w, 8);
  ctx.fillRect(x, y + h * 0.65, w, 8);
  for (let i = 0; i < 3; i++) {
    const px = x + 6 + i * ((w - 12) / 2);
    ctx.fillRect(px, y, 10, h);
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px + 5, y - 8);
    ctx.lineTo(px + 10, y);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawPumpkin(ctx, x, y, w, h) {
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, x + w / 2, y + h / 2 + 4, w / 2, h / 2 - 2);
  ctx.strokeStyle = '#c96a12';
  ctx.lineWidth = 3;
  for (const off of [-w / 4, 0, w / 4]) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2 + off, y + h / 2 + 4, 5, h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(x + w / 2 - 3, y - 6, 6, 12);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y + h * 0.4);
  ctx.lineTo(x + w * 0.42, y + h * 0.55);
  ctx.lineTo(x + w * 0.3, y + h * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.7, y + h * 0.4);
  ctx.lineTo(x + w * 0.58, y + h * 0.55);
  ctx.lineTo(x + w * 0.7, y + h * 0.62);
  ctx.closePath();
  ctx.fill();
}

export function drawOven(ctx, x, y, w, h, time) {
  // The dreaded Thanksgiving oven, door glowing, heat shimmering.
  ctx.fillStyle = '#3d3d3d';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#555555';
  ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = '#222222';
  ctx.fillRect(x + 10, y + 22, w - 20, h - 34);
  const flicker = 0.75 + Math.sin(time * 9) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flicker)}, 20, ${0.85 * flicker})`;
  ctx.fillRect(x + 16, y + 28, w - 32, h - 46);
  // Temperature on the oven's top strip, where it stays readable.
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('425°F', x + w / 2, y + 11);
  // Heat waves.
  ctx.strokeStyle = 'rgba(255,120,40,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const hx = x + 16 + i * (w / 3);
    ctx.beginPath();
    ctx.moveTo(hx, y - 4);
    ctx.quadraticCurveTo(hx + 6, y - 16, hx, y - 28);
    ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('HOT!', x + w / 2, y - 34);
}

export function drawHangingKnife(ctx, x, y, w, h, time) {
  // A carving knife dangling from a branch — slide under it.
  const sway = Math.sin(time * 2.2) * 6;
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 90);
  ctx.lineTo(x + w / 2 + sway, y);
  ctx.stroke();
  ctx.save();
  ctx.translate(x + w / 2 + sway, y);
  ctx.rotate(0.12 + Math.sin(time * 2.2) * 0.08);
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(-5, -14, 10, 14);
  ctx.restore();
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SLIDE!', x + w / 2, y - 96);
}

export function drawFallingKnife(ctx, x, y, w, h, progress) {
  // progress 0..1: knife drops from the sky onto its landing spot.
  const fallY = -120 + progress * (y + h + 120);
  ctx.save();
  ctx.translate(x + w / 2, fallY);
  ctx.rotate(Math.PI);
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(-6, -16, 12, 16);
  ctx.restore();
  // Telegraph: the shadow where it will land.
  ctx.fillStyle = `rgba(192, 57, 43, ${0.25 + 0.35 * Math.abs(Math.sin(progress * Math.PI * 4))})`;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h - 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- Pickups ---------------------------------------------------------------
export function drawCorn(ctx, x, y, time) {
  const bob = Math.sin(time * 4 + x) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4ac0d';
  for (let r = -1; r <= 1; r++) {
    ctx.beginPath();
    ctx.ellipse(r * 6, 0, 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.lineTo(0, 26);
  ctx.lineTo(8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, time) {
  const bob = Math.sin(time * 5 + x) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 3) * 0.2);
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d35400';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.restore();
}

// --- Scenery ----------------------------------------------------------------
export function drawScenery(ctx, stage, scroll, time, kitchen) {
  // Sky gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun / moon.
  ctx.fillStyle = kitchen ? '#ffd54f' : '#fff3b0';
  circle(ctx, 1080, 90, kitchen ? 34 : 46);
  ctx.fillStyle = 'rgba(255,243,176,0.35)';
  circle(ctx, 1080, 90, kitchen ? 48 : 64);

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - scroll * 0.12 + time * 6) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    const cy = 70 + i * 36;
    ellipse(ctx, cx, cy, 52, 18);
    ellipse(ctx, cx + 34, cy + 6, 38, 14);
  }

  if (kitchen) {
    drawKitchenRoom(ctx, time);
    return;
  }

  // Rolling hills, two parallax layers.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const hillY = GROUND_Y - 70 - Math.sin((x + scroll * 0.3) * 0.008) * 42;
    ctx.lineTo(x, hillY);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Farmhouse and barn silhouettes drifting past.
  const bx = VIEW_W - ((scroll * 0.45) % (VIEW_W + 500)) + 80;
  drawFarmhouse(ctx, bx, GROUND_Y - 8);
  const tx = VIEW_W - ((scroll * 0.45 + 700) % (VIEW_W + 500)) + 80;
  drawTree(ctx, tx, GROUND_Y - 8);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 12);
  // Fence posts scrolling along the ground line.
  ctx.fillStyle = '#6b4423';
  for (let i = 0; i < 14; i++) {
    const px = ((i * 110 - scroll) % (VIEW_W + 110) + VIEW_W + 110) % (VIEW_W + 110) - 55;
    ctx.fillRect(px, GROUND_Y - 26, 8, 26);
  }
}

function drawFarmhouse(ctx, x, groundY) {
  ctx.fillStyle = '#a93226';
  ctx.fillRect(x, groundY - 90, 120, 90);
  ctx.fillStyle = '#7b241c';
  ctx.beginPath();
  ctx.moveTo(x - 10, groundY - 90);
  ctx.lineTo(x + 60, groundY - 130);
  ctx.lineTo(x + 130, groundY - 90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fdebd0';
  ctx.fillRect(x + 20, groundY - 60, 22, 22);
  ctx.fillRect(x + 78, groundY - 60, 22, 22);
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(x + 50, groundY - 42, 20, 42);
}

function drawTree(ctx, x, groundY) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 7, groundY - 70, 14, 70);
  ctx.fillStyle = '#d35400';
  circle(ctx, x, groundY - 92, 34);
  circle(ctx, x - 26, groundY - 70, 24);
  circle(ctx, x + 26, groundY - 70, 24);
  ctx.fillStyle = '#e67e22';
  circle(ctx, x - 12, groundY - 100, 6);
  circle(ctx, x + 14, groundY - 82, 6);
}

function drawKitchenRoom(ctx, time) {
  // Warm tiled kitchen wall behind the run.
  ctx.fillStyle = '#8e5a3b';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let y = 40; y < GROUND_Y; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 40; x < VIEW_W; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Hanging pots and a window with the woods beyond.
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(90, 90, 180, 130);
  ctx.fillStyle = '#7fae4a';
  ctx.fillRect(100, 100, 160, 110);
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.moveTo(100, 210);
  ctx.lineTo(180, 130);
  ctx.lineTo(260, 210);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d3a1f';
  ctx.lineWidth = 5;
  for (const px of [420, 520, 620]) {
    ctx.beginPath();
    ctx.moveTo(px, 60);
    ctx.lineTo(px, 96);
    ctx.stroke();
    ctx.fillStyle = '#3d3d3d';
    ctx.beginPath();
    ctx.arc(px, 112, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // Counter top along the floor.
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(0, GROUND_Y - 26, VIEW_W, 26);
}
