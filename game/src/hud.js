// hud.js — health bars, timer, round pips, banners and the title / winner screens.
// One job: everything drawn on top of the arena that is not a fighter.
import { VIEW_W, VIEW_H, PALETTE, ROUNDS_TO_WIN } from './config.js';
import { roundRect } from './art.js';

export function drawHud(ctx, w) {
  drawHealthBar(ctx, 40, 18, 520, w.p1, true);
  drawHealthBar(ctx, VIEW_W - 40 - 520, 18, 520, w.p2, false);
  // Timer in the middle.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, VIEW_W / 2 - 42, 14, 84, 52, 10); ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(w.timer)), VIEW_W / 2, 52);
  // Round pips under the timer (hidden on the title screen, where the
  // big title text sits in the same place).
  if (w.phase !== 'title') {
    drawPips(ctx, VIEW_W / 2 - 70, 74, w.p1.wins);
    drawPips(ctx, VIEW_W / 2 + 70, 74, w.p2.wins);
    // Round label.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`ROUND ${w.round}`, VIEW_W / 2, 96);
  }

  if (w.banner) drawBanner(ctx, w.banner, w.bannerSub);
  if (w.phase === 'title') drawTitle(ctx, w);
  if (w.phase === 'matchEnd') drawWinner(ctx, w);
  if (w.phase === 'fight' || w.phase === 'intro') drawHints(ctx, w);
}

function drawHealthBar(ctx, x, y, width, f, leftToRight) {
  const def = f.def;
  // Name + portrait chip.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x, y, width, 26, 6); ctx.fill();
  ctx.fillStyle = def.color;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = leftToRight ? 'left' : 'right';
  ctx.fillText(def.name, leftToRight ? x + 10 : x + width - 10, y + 19);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(def.title, leftToRight ? x + 76 : x + width - 76, y + 18);

  // Bar frame.
  const by = y + 32;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x, by, width, 20, 6); ctx.fill();
  const frac = Math.max(0, f.hp / f.maxHp);
  const fillW = Math.max(0, (width - 6) * frac);
  const grad = ctx.createLinearGradient(x, 0, x + width, 0);
  grad.addColorStop(0, def.color);
  grad.addColorStop(1, def.accent);
  ctx.fillStyle = grad;
  if (leftToRight) { roundRect(ctx, x + 3, by + 3, fillW, 14, 5); ctx.fill(); }
  else { roundRect(ctx, x + width - 3 - fillW, by + 3, fillW, 14, 5); ctx.fill(); }
  // Low-health pulse.
  if (frac < 0.25 && Math.floor(Date.now() / 300) % 2 === 0) {
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 2;
    roundRect(ctx, x, by, width, 20, 6); ctx.stroke();
  }

  // Special meter below the health bar.
  const my = by + 26;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x, my, width, 10, 5); ctx.fill();
  const mfrac = f.meter / 100;
  ctx.fillStyle = mfrac >= 1 ? PALETTE.meter : '#8a7a3a';
  if (mfrac > 0) { roundRect(ctx, leftToRight ? x + 2 : x + width - 2 - (width - 4) * mfrac, my + 2, (width - 4) * mfrac, 6, 3); ctx.fill(); }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = leftToRight ? 'left' : 'right';
  ctx.fillText(mfrac >= 1 ? `${def.special.name} READY` : 'SPECIAL METER', leftToRight ? x + 2 : x + width - 2, my + 22);
}

function drawPips(ctx, cx, y, wins) {
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    ctx.fillStyle = i < wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(cx + (i - 0.5) * 18, y, 7, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBanner(ctx, text, sub) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 150, VIEW_W, 110);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 24;
  ctx.fillText(text, VIEW_W / 2, 210);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(sub, VIEW_W / 2, 246);
  }
  ctx.restore();
}

function drawTitle(ctx, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,18,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 30;
  ctx.fillText('ASHFALL DUEL', VIEW_W / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.text;
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('a two-player fighting game — best of three rounds', VIEW_W / 2, 192);

  // Fighter cards.
  drawFighterCard(ctx, 300, 250, w.p1);
  drawFighterCard(ctx, 980, 250, w.p2);
  ctx.fillStyle = '#ff3b30';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('VS', VIEW_W / 2, 320);

  // Mode buttons (mouse-clickable; also keyboard).
  const cpu = w.cpuP2;
  button(ctx, VIEW_W / 2 - 260, 400, 240, 52, cpu ? 'P2: CPU [C]' : 'P2: HUMAN [C]', !cpu);
  button(ctx, VIEW_W / 2 + 20, 400, 240, 52, 'START — ENTER', true);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('P1 — A/D move · W jump · S block · F jab · G heavy · H kick · Q cut · T special · E dash', VIEW_W / 2, 490);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · J jab · K heavy · L kick · I cut · ; special · U dash', VIEW_W / 2, 514);
  ctx.fillText('M mute · R rematch · click the buttons with the mouse', VIEW_W / 2, 538);
  ctx.restore();
}

function drawFighterCard(ctx, cx, y, f) {
  const def = f.def;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, cx - 130, y, 260, 110, 12); ctx.fill();
  ctx.strokeStyle = def.color; ctx.lineWidth = 2;
  roundRect(ctx, cx - 130, y, 260, 110, 12); ctx.stroke();
  ctx.fillStyle = def.color;
  ctx.beginPath(); ctx.arc(cx, y + 42, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(cx + 2, y + 38, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.name, cx, y + 88);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(def.title, cx, y + 106);
}

export function button(ctx, x, y, w, h, label, active) {
  ctx.fillStyle = active ? '#ff7a2f' : 'rgba(255,255,255,0.12)';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = active ? '#ffd23e' : 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = active ? '#1b1030' : PALETTE.text;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
}

function drawWinner(ctx, w) {
  const win = w.winner;
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,18,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 28;
  ctx.fillText(`${win.def.name} WINS`, VIEW_W / 2, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.text;
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`the Ashfall Duel — ${w.p1.wins} : ${w.p2.wins} rounds`, VIEW_W / 2, 252);
  ctx.fillStyle = win.def.color;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`"${win.def.taunt}"`, VIEW_W / 2, 290);
  button(ctx, VIEW_W / 2 - 120, 330, 240, 52, 'REMATCH — R', true);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('press R or click REMATCH to fight again', VIEW_W / 2, 420);
  ctx.restore();
}

function drawHints(ctx, w) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, 12, VIEW_H - 30, 560, 22, 8); ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('P1: A/D W S · F G H Q T · E dash      P2: ← → ↑ ↓ · J K L I ; · U dash      M mute', 22, VIEW_H - 15);
  ctx.restore();
}
