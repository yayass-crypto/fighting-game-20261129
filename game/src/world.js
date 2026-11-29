// world.js — the match: rounds, timer, strikes, sparks, shake, KO and winner.
// One job: match flow and combat resolution (no drawing, no input polling).
import { GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, MOVES } from './config.js';
import { makeFighter, stepFighter, applyHit, gainMeter, moveData } from './fighters.js';
import { mulberry32, range } from './random.js';

export function makeWorld(seed) {
  return {
    phase: 'title',        // title | intro | fight | roundEnd | matchEnd
    phaseT: 0,
    round: 1,
    timer: ROUND_TIME,
    timerFrames: 0,
    p1: makeFighter('kira', 0, 380),
    p2: makeFighter('bram', 1, 900),
    sparks: [],
    floats: [],            // damage numbers
    shake: 0,
    hitstop: 0,
    winner: null,          // fighter object or null
    roundWinner: null,
    banner: '',
    bannerSub: '',
    cpuP2: false,
    rng: mulberry32(seed || 1234),
    ash: [],
    log: [],
  };
}

export function startMatch(w, cpuP2) {
  w.cpuP2 = !!cpuP2;
  w.round = 1;
  w.p1.wins = 0;
  w.p2.wins = 0;
  startRound(w);
}

export function startRound(w) {
  const w1 = w.p1.wins, w2 = w.p2.wins;
  w.p1 = makeFighter('kira', 0, 380);
  w.p2 = makeFighter('bram', 1, 900);
  w.p1.wins = w1; w.p2.wins = w2;
  w.timer = ROUND_TIME;
  w.timerFrames = 0;
  w.sparks = []; w.floats = [];
  w.winner = null; w.roundWinner = null;
  w.phase = 'intro';
  w.phaseT = 0;
  w.banner = `ROUND ${w.round}`;
  w.bannerSub = `${w.p1.def.name}  vs  ${w.p2.def.name}`;
}

function addSpark(w, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = w.rng() * Math.PI * 2;
    const sp = 2 + w.rng() * 6;
    w.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, life: 14 + w.rng() * 10, color });
  }
}

function addFloat(w, x, y, text, color) {
  w.floats.push({ x, y, text, color, life: 40 });
}

function resolveStrike(w, atk, def, moveKey, range) {
  const dx = def.x - atk.x;
  const dist = Math.abs(dx);
  const inFront = Math.sign(dx) === atk.facing || dist < 30;
  if (!inFront) return;
  if (dist > range + 30) return; // out of reach: a whiff
  const isSpecial = moveKey === 'special';
  const dmg = isSpecial ? atk.def.special.damage : moveData(atk, moveKey).damage;
  const push = isSpecial ? 18 : (MOVES[moveKey]?.push ?? 10);
  const hitX = atk.x + atk.facing * Math.min(dist, range * 0.7);
  const hitY = atk.y - 95;
  const res = applyHit(def, dmg, push, atk.facing);
  gainMeter(atk, isSpecial ? 0 : (MOVES[moveKey]?.meter ?? 10));
  gainMeter(def, res.blocked ? 4 : 6);
  addSpark(w, hitX, hitY, res.blocked ? '#9fd8ff' : (isSpecial ? atk.def.special.color : '#ffd23e'), res.blocked ? 6 : 16);
  addFloat(w, hitX, hitY - 30, res.blocked ? 'BLOCK' : `-${res.damage}`, res.blocked ? '#9fd8ff' : '#ffffff');
  w.shake = res.blocked ? 3 : (isSpecial ? 12 : 7);
  w.hitstop = res.blocked ? 2 : (isSpecial ? 8 : 4);
  w.log.push(`${atk.def.name} ${isSpecial ? atk.def.special.name : MOVES[moveKey].name} -> ${def.def.name} ${res.blocked ? 'BLOCKED' : '-' + res.damage}`);
  if (w.log.length > 40) w.log.shift(); // the log is a debug trail, not a memory leak
}

// One frame of the match. `inputs` = { p1, p2 } of edge-triggered action flags
// plus held movement; `cpuInput` is the CPU's p2 input when enabled.
export function stepWorld(w, inputs, cpuInput, sounds) {
  w.phaseT++;
  // Ambient ash drift (visual only).
  if (w.ash.length < 60 && w.rng() < 0.3) {
    w.ash.push({ x: w.rng() * 1280, y: -10, vy: range(w.rng, 0.4, 1.2), vx: range(w.rng, -0.3, 0.3), s: range(w.rng, 1, 3.5) });
  }
  for (const a of w.ash) { a.y += a.vy; a.x += a.vx; if (a.y > 583) { a.y = -10; a.x = w.rng() * 1280; } }

  if (w.shake > 0) w.shake *= 0.85;
  if (w.hitstop > 0) { w.hitstop--; return; }
  for (const s of w.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.3; s.life--; }
  w.sparks = w.sparks.filter((s) => s.life > 0);
  for (const f of w.floats) { f.y -= 1.2; f.life--; }
  w.floats = w.floats.filter((f) => f.life > 0);

  if (w.phase === 'intro') {
    if (w.phaseT === 50) { w.banner = 'FIGHT!'; w.bannerSub = ''; sounds?.bell(); }
    if (w.phaseT > 80) { w.phase = 'fight'; w.phaseT = 0; w.banner = ''; }
    return;
  }
  if (w.phase === 'roundEnd' || w.phase === 'matchEnd') {
    // Loser stays down, winner celebrates.
    if (w.phaseT > 150 && w.phase === 'roundEnd') {
      if (w.p1.wins >= ROUNDS_TO_WIN || w.p2.wins >= ROUNDS_TO_WIN) {
        w.phase = 'matchEnd'; w.phaseT = 0;
        w.winner = w.p1.wins >= ROUNDS_TO_WIN ? w.p1 : w.p2;
        w.banner = `${w.winner.def.name} WINS`;
        w.bannerSub = 'the Ashfall Duel';
        sounds?.roundWin();
      } else {
        w.round++;
        startRound(w);
      }
    }
    return;
  }
  if (w.phase !== 'fight') return;

  // Timer (60 fps).
  w.timerFrames++;
  if (w.timerFrames >= 60) { w.timerFrames = 0; w.timer = Math.max(0, w.timer - 1); }

  const p2in = w.cpuP2 ? cpuInput : inputs.p2;
  const e1 = stepFighter(w.p1, inputs.p1);
  const e2 = stepFighter(w.p2, p2in);
  for (const e of [...e1, ...e2]) {
    const atk = e1.includes(e) ? w.p1 : w.p2;
    const def = atk === w.p1 ? w.p2 : w.p1;
    if (e.type === 'strike') {
      const hpBefore = def.hp;
      resolveStrike(w, atk, def, e.move, e.range);
      if (def.hp < hpBefore) {
        if (e.move === 'special') sounds?.special();
        else if (e.move === 'heavy') sounds?.heavy();
        else if (e.move === 'kick') sounds?.kick();
        else sounds?.jab();
      }
    }
    else if (e.type === 'swing') sounds?.whiff();
    else if (e.type === 'special') sounds?.special();
    else if (e.type === 'jump') sounds?.jump();
  }
  // Play hit sounds when a strike landed (log grew).
  // Keep fighters facing each other and inside the arena.
  for (const f of [w.p1, w.p2]) {
    f.x = Math.max(60, Math.min(1220, f.x));
  }
  if (w.p1.x < w.p2.x) { w.p1.facing = 1; w.p2.facing = -1; }
  else { w.p1.facing = -1; w.p2.facing = 1; }

  // Round end by KO or time.
  const ko = w.p1.hp <= 0 || w.p2.hp <= 0;
  const timeUp = w.timer <= 0;
  if (ko || timeUp) {
    let rw;
    if (w.p1.hp === w.p2.hp) rw = w.p1.hp <= 0 ? null : (w.p1.hp > w.p2.hp ? w.p1 : w.p2);
    else rw = w.p1.hp > w.p2.hp ? w.p1 : w.p2;
    if (ko) {
      rw = w.p1.hp <= 0 ? w.p2 : w.p1;
      w.banner = 'K.O.!';
      sounds?.ko();
    } else {
      w.banner = 'TIME UP';
      sounds?.bell();
    }
    if (rw) {
      rw.wins++;
      rw.state = 'win'; rw.stateT = 0;
      w.roundWinner = rw;
      w.bannerSub = `${rw.def.name} takes round ${w.round}`;
    } else {
      w.bannerSub = 'a draw — no one takes the round';
    }
    w.phase = 'roundEnd';
    w.phaseT = 0;
  }
}
