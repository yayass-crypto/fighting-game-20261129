// art.js — every pixel the game shows, drawn in code: arena, fighters, effects.
// One job: render the world to the canvas (no state changes, no input).
import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, MOVES } from './config.js';
import { moveData } from './fighters.js';

export function drawWorld(ctx, w) {
  ctx.save();
  if (w.shake > 0.5) ctx.translate((Math.random() - 0.5) * w.shake, (Math.random() - 0.5) * w.shake);
  drawArena(ctx, w);
  if (w.phase !== 'title') {
    // When the fighters stand close their name tags would collide: push them apart.
    const close = Math.abs(w.p1.x - w.p2.x) < 240;
    drawFighter(ctx, w.p2, w, close ? 110 : 0);
    drawFighter(ctx, w.p1, w, close ? -110 : 0);
  }
  drawSparks(ctx, w);
  drawFloats(ctx, w);
  ctx.restore();
}

function drawArena(ctx, w) {
  // Dusk sky over a volcanic valley.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

  // Low sun and drifting embers in the sky.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(640, 150, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,179,71,0.25)';
  ctx.beginPath(); ctx.arc(640, 150, 70, 0, Math.PI * 2); ctx.fill();

  // Volcano silhouettes.
  ctx.fillStyle = '#2a1428';
  volcano(ctx, 120, 300, 260, 190);
  volcano(ctx, 1120, 330, 300, 160);
  ctx.fillStyle = '#1d0e20';
  volcano(ctx, 420, 360, 200, 120);
  volcano(ctx, 900, 370, 180, 110);

  // Falling ash.
  ctx.fillStyle = 'rgba(201,184,168,0.55)';
  for (const a of w.ash) { ctx.fillRect(a.x, a.y, a.s, a.s); }

  // Arena floor: packed ash with a fighting circle.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  ctx.strokeStyle = 'rgba(255,210,62,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 545, 430, 22, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,122,47,0.10)';
  ctx.beginPath(); ctx.ellipse(640, 545, 430, 22, 0, 0, Math.PI * 2); ctx.fill();
}

function volcano(ctx, x, baseY, width, height) {
  ctx.beginPath();
  ctx.moveTo(x - width / 2, baseY);
  ctx.lineTo(x - width * 0.12, baseY - height);
  ctx.lineTo(x + width * 0.12, baseY - height);
  ctx.lineTo(x + width / 2, baseY);
  ctx.closePath(); ctx.fill();
  // Glowing crater.
  ctx.fillStyle = 'rgba(255,106,0,0.8)';
  ctx.fillRect(x - width * 0.12, baseY - height, width * 0.24, 6);
}

function drawFighter(ctx, f, w, tagDx) {
  const def = f.def;
  const bob = f.state === 'idle' ? Math.sin(f.stateT * 0.08) * 3 : 0;
  const y = f.y + bob;
  ctx.save();
  ctx.translate(f.x, y);
  ctx.scale(f.facing * 1.15, 1.15);

  if (f.state === 'ko') { drawKo(ctx, f); ctx.restore(); return; }

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 52, 9, 0, 0, Math.PI * 2); ctx.fill();

  const flash = f.flash > 0;
  const body = flash ? '#ffffff' : def.color;
  const dark = flash ? '#ffffff' : def.dark;
  const accent = flash ? '#ffffff' : def.accent;

  // Legs.
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 0;
  const jumping = !f.onGround;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -62);
  ctx.lineTo(-12 + walkSwing, jumping ? -18 : 0);
  ctx.moveTo(0, -62);
  ctx.lineTo(14 - walkSwing, jumping ? -26 : 0);
  ctx.stroke();

  // Torso.
  ctx.fillStyle = body;
  roundRect(ctx, -20, -118, 40, 60, 12);
  ctx.fill();
  // Belt / sash.
  ctx.fillStyle = accent;
  ctx.fillRect(-20, -66, 40, 8);

  // Head.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(4, -138, 17, 0, Math.PI * 2); ctx.fill();
  // Headband (Kira) / stone helm crest (Bram).
  if (f.id === 'kira') {
    ctx.fillStyle = accent;
    ctx.fillRect(-13, -152, 36, 7);
    ctx.strokeStyle = accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-12, -148); ctx.quadraticCurveTo(-26, -128, -18, -112); ctx.stroke();
  } else {
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(-12, -150); ctx.lineTo(20, -150); ctx.lineTo(4, -168); ctx.closePath(); ctx.fill();
  }

  drawArms(ctx, f, body, dark, accent);

  // Special aura when the meter is full.
  if (f.meter >= 100 && f.state !== 'hit') {
    ctx.strokeStyle = def.special.color;
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(f.stateT * 0.2);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -80, 78, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Attack reach arc: shows the move's range while it is active.
  if (f.state === 'attack' && f.move) {
    const m = f.move === 'special'
      ? { range: def.special.range, startup: 12, active: 10 }
      : moveData(f, f.move);
    const inWindow = f.moveT >= m.startup && f.moveT < m.startup + m.active;
    if (inWindow) {
      ctx.strokeStyle = f.move === 'special' ? def.special.color : 'rgba(255,210,62,0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(0, -90, m.range, -0.5, 0.5); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();

  // Name tag under the fighter (pushed aside when the fighters stand close).
  const tagX = f.x + (tagDx || 0);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  const label = `${def.name} · ${def.title}`;
  ctx.font = 'bold 13px system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  roundRect(ctx, tagX - tw / 2 - 8, f.y + 14, tw + 16, 20, 9);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.fillText(label, tagX, f.y + 28);
  ctx.restore();
}

function drawArms(ctx, f, body, dark, accent) {
  const m = f.move;
  ctx.strokeStyle = body;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  const armY = -104;

  if (f.state === 'block') {
    // Crossed guard in front of the chest.
    ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(30, armY + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, armY + 12); ctx.lineTo(30, armY + 2); ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(30, armY + 4, 6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (f.state === 'hit') {
    ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(-22, armY - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, armY + 10); ctx.lineTo(-18, armY + 26); ctx.stroke();
    return;
  }
  if (f.state === 'win') {
    ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(16, armY - 42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, armY + 10); ctx.lineTo(24, armY + 8); ctx.stroke();
    return;
  }
  if (f.state === 'attack' && m) {
    const ext = attackExtension(f, m);
    if (m === 'kick' || m === 'upper') {
      // Leg strike: rear arm guards, front leg extends.
      ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(-14, armY + 14); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(6, -58);
      ctx.lineTo(ext, m === 'upper' ? -118 : -78);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(ext, m === 'upper' ? -118 : -78, 7, 0, Math.PI * 2); ctx.fill();
    } else if (m === 'special') {
      // Both arms thrust forward, energy gathering.
      ctx.strokeStyle = f.def.special.color; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(52, armY - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, armY + 12); ctx.lineTo(52, armY + 6); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(58, armY, 12 + Math.sin(f.moveT * 0.6) * 4, 0, Math.PI * 2); ctx.fill();
      // The special's reach: a lash of fire / a shockwave line.
      if (f.moveT >= 12) {
        const len = Math.min(f.def.special.range, (f.moveT - 12) * 40);
        ctx.strokeStyle = f.def.special.color;
        ctx.lineWidth = f.id === 'kira' ? 8 : 14;
        ctx.beginPath(); ctx.moveTo(58, armY);
        if (f.id === 'kira') {
          ctx.quadraticCurveTo(58 + len * 0.5, armY - 40, 58 + len, armY - 10);
        } else {
          ctx.lineTo(58 + len, armY + 2);
        }
        ctx.stroke();
      }
    } else {
      // Punch: front arm extends to the move's reach.
      ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(ext, armY - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, armY + 12); ctx.lineTo(-12, armY + 22); ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(ext, armY - 4, 7, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // Idle / walk guard.
  const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 6 : 0;
  ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(22, armY - 2 + swing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, armY + 12); ctx.lineTo(18, armY + 16 - swing); ctx.stroke();
}

function attackExtension(f, m) {
  const md = m === 'special' ? null : moveData(f, m);
  const total = m === 'special' ? 44 : (md.startup + md.active + md.recover);
  const t = Math.min(1, f.moveT / total);
  const peak = m === 'special' ? 58 : 26 + (md.range - 30) * 0.55;
  // Ease out to full extension, hold, then retract.
  const phase = t < 0.4 ? t / 0.4 : (t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3);
  return 20 + peak * phase;
}

function drawKo(ctx, f) {
  // Fallen fighter, lying on the ash.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 6, 70, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f.flash > 0 ? '#ffffff' : f.def.color;
  roundRect(ctx, -70, -22, 140, 26, 12);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(78, -10, 16, 0, Math.PI * 2); ctx.fill();
  // Dizzy stars.
  ctx.fillStyle = '#ffd23e';
  for (let i = 0; i < 3; i++) {
    const a = f.stateT * 0.08 + i * 2.1;
    ctx.beginPath(); ctx.arc(78 + Math.cos(a) * 26, -34 + Math.sin(a) * 10, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSparks(ctx, w) {
  for (const s of w.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / 20);
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloats(ctx, w) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px system-ui, sans-serif';
  for (const f of w.floats) {
    ctx.globalAlpha = Math.max(0, f.life / 40);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
