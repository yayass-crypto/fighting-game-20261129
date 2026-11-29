// fighters.js — one fighter: position, health, meter, moves and hit reactions.
// One job: the combat model for a single fighter (no drawing, no match flow).
import { MOVES, FIGHTERS, GROUND_Y, BLOCK_CHIP } from './config.js';

export function makeFighter(id, side, x) {
  const def = FIGHTERS[id];
  return {
    id, side, def,
    x, y: GROUND_Y, vx: 0, vy: 0,
    facing: side === 0 ? 1 : -1,
    hp: def.hp, maxHp: def.hp,
    meter: 0,
    state: 'idle',           // idle | walk | jump | attack | block | hit | ko | win
    stateT: 0,               // frames in current state
    move: null,              // active move key
    moveT: 0,                // frames since move started
    moveHitDone: false,
    blocking: false,
    onGround: true,
    dashT: 0,
    wins: 0,
    flash: 0,                // hit flash frames
    walkPhase: 0,
  };
}

export function moveData(f, key) {
  const base = MOVES[key];
  const mul = f.def.damageMul[key] ?? 1;
  const rmul = f.def.rangeMul[key] ?? 1;
  return { ...base, damage: Math.round(base.damage * mul), range: Math.round(base.range * rmul) };
}

export function startMove(f, key) {
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko') return false;
  f.move = key;
  f.moveT = 0;
  f.moveHitDone = false;
  f.state = 'attack';
  f.stateT = 0;
  return true;
}

export function startSpecial(f) {
  if (f.meter < f.def.special.cost) return false;
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko') return false;
  f.meter = 0;
  f.move = 'special';
  f.moveT = 0;
  f.moveHitDone = false;
  f.state = 'attack';
  f.stateT = 0;
  return true;
}

// Advance one fighter's state machine one frame. Returns events for the world.
export function stepFighter(f, input, dt) {
  const events = [];
  f.stateT++;
  if (f.flash > 0) f.flash--;
  if (f.dashT > 0) f.dashT--;

  // Gravity and landing.
  if (!f.onGround) {
    f.vy += 0.7;
    f.y += f.vy;
    if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; } }
  }

  if (f.state === 'ko' || f.state === 'win') { f.vx = 0; return events; }

  if (f.state === 'hit') {
    f.x += f.vx; f.vx *= 0.85;
    if (f.stateT > 14) { f.state = 'idle'; f.stateT = 0; }
    return events;
  }

  if (f.state === 'attack') {
    const m = f.move === 'special'
      ? { startup: 12, active: 10, recover: 22, range: f.def.special.range }
      : moveData(f, f.move);
    f.moveT++;
    const total = m.startup + m.active + m.recover;
    if (f.moveT >= total) { f.state = 'idle'; f.stateT = 0; f.move = null; }
    else if (f.moveT >= m.startup && f.moveT < m.startup + m.active && !f.moveHitDone) {
      events.push({ type: 'strike', move: f.move, range: m.range });
      f.moveHitDone = true;
    }
    return events;
  }

  // Grounded, free to act.
  f.blocking = !!input.block && f.onGround;
  f.state = f.blocking ? 'block' : (input.left || input.right ? 'walk' : 'idle');
  if (f.state === 'walk') f.walkPhase += 0.25;
  const speed = f.def.walkSpeed * (f.blocking ? 0 : 1);
  if (input.left) f.x -= speed;
  if (input.right) f.x += speed;
  if (f.dashT > 0) f.x += f.facing * f.def.dashSpeed * 0.6;
  if (input.jump && f.onGround) {
    f.vy = f.def.jumpVel; f.onGround = false; f.state = 'jump'; f.stateT = 0;
    events.push({ type: 'jump' });
  }
  if (input.dash && f.dashT <= 0 && f.onGround) { f.dashT = 10; events.push({ type: 'dash' }); }
  if (input.jab) { if (startMove(f, 'jab')) events.push({ type: 'swing', move: 'jab' }); }
  else if (input.heavy) { if (startMove(f, 'heavy')) events.push({ type: 'swing', move: 'heavy' }); }
  else if (input.kick) { if (startMove(f, 'kick')) events.push({ type: 'swing', move: 'kick' }); }
  else if (input.upper) { if (startMove(f, 'upper')) events.push({ type: 'swing', move: 'upper' }); }
  else if (input.special) { if (startSpecial(f)) events.push({ type: 'special', move: 'special' }); }
  return events;
}

// Apply a hit to this fighter. Returns the damage actually dealt.
export function applyHit(f, rawDamage, push, attackerFacing) {
  if (f.state === 'ko') return 0;
  if (f.blocking && f.onGround) {
    const chip = Math.max(1, Math.round(rawDamage * BLOCK_CHIP));
    f.hp = Math.max(0, f.hp - chip);
    f.vx = attackerFacing * 2;
    f.flash = 4;
    return { damage: chip, blocked: true };
  }
  f.hp = Math.max(0, f.hp - rawDamage);
  f.state = 'hit';
  f.stateT = 0;
  f.move = null;
  f.vx = attackerFacing * push * 0.4;
  f.flash = 8;
  if (f.hp <= 0) { f.state = 'ko'; f.stateT = 0; }
  return { damage: rawDamage, blocked: false };
}

export function gainMeter(f, amount) {
  f.meter = Math.min(100, f.meter + amount);
}
