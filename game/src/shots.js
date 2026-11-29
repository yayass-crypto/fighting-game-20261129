// shots.js — deterministic ?shot= staging for the screenshots.
// One job: put the game into a fixed, readable state for each screenshot.
//   ?shot=title   — title screen, both fighters on their cards
//   ?shot=fight   — mid-fight, P1's round kick landing on P2 with sparks
//   ?shot=special — P2's QUAKE SLAM special mid-blast, P1 blocking
//   ?shot=winner  — round over, K.O. banner and "KIRA WINS"
import { makeWorld, startMatch, startRound } from './world.js';

export function applyShot(world, name, seed) {
  if (name === 'title') {
    world.phase = 'title';
    world.phaseT = 0;
    return;
  }
  if (name === 'fight') {
    startMatch(world, false);
    world.phase = 'fight';
    world.phaseT = 30;
    world.banner = ''; world.bannerSub = '';
    world.timer = 47;
    world.p1.x = 560; world.p2.x = 660;
    world.p1.hp = 78; world.p2.hp = 64;
    world.p1.meter = 62; world.p2.meter = 45;
    // P1 mid round-kick, P2 reeling from the hit.
    world.p1.state = 'attack'; world.p1.move = 'kick'; world.p1.moveT = 8; world.p1.stateT = 8;
    world.p2.state = 'hit'; world.p2.stateT = 4; world.p2.flash = 6;
    for (let i = 0; i < 24; i++) {
      world.sparks.push({ x: 628 + i * 2, y: 405 - (i % 5) * 6, vx: 1.5, vy: -1.5, life: 18, color: '#ffd23e' });
    }
    world.floats.push({ x: 655, y: 330, text: '-8', color: '#ffffff', life: 40 });
    return;
  }
  if (name === 'special') {
    startMatch(world, false);
    world.phase = 'fight';
    world.phaseT = 40;
    world.banner = ''; world.bannerSub = '';
    world.timer = 33;
    world.p1.x = 470; world.p2.x = 700;
    world.p1.hp = 55; world.p2.hp = 71;
    world.p1.meter = 30; world.p2.meter = 100;
    // P2 unleashing QUAKE SLAM, P1 braced in block.
    world.p2.state = 'attack'; world.p2.move = 'special'; world.p2.moveT = 16; world.p2.stateT = 16;
    world.p1.state = 'block'; world.p1.blocking = true;
    world.shake = 6;
    for (let i = 0; i < 18; i++) {
      world.sparks.push({ x: 640 + i * 8, y: 430 - (i % 3) * 12, vx: 2, vy: -2, life: 16, color: '#9fd8ff' });
    }
    world.floats.push({ x: 640, y: 380, text: 'QUAKE SLAM!', color: '#9fd8ff', life: 40 });
    return;
  }
  if (name === 'winner') {
    startMatch(world, false);
    world.phase = 'roundEnd';
    world.phaseT = 20;
    world.timer = 12;
    world.p1.x = 560; world.p2.x = 700;
    world.p1.hp = 41; world.p2.hp = 0;
    world.p1.wins = 1; world.p2.wins = 0;
    world.p1.state = 'win'; world.p1.stateT = 20;
    world.p2.state = 'ko'; world.p2.stateT = 20;
    world.roundWinner = world.p1;
    world.banner = 'K.O.!';
    world.bannerSub = 'KIRA takes round 1';
    return;
  }
}
