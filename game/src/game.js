// game.js — the frame loop: read input, step the world, draw it.
// One job: glue input + world + art + hud into one running game.
import { VIEW_W, VIEW_H } from './config.js';
import { makeWorld, startMatch, startRound, stepWorld } from './world.js';
import { drawWorld } from './art.js';
import { drawHud, button } from './hud.js';
import { makeInput, bindInput, playerInput, endFrame } from './input.js';
import { makeCpu, cpuInput } from './ai.js';
import { SoundBank } from './audio.js';
import { applyShot } from './shots.js';

export function createGame(canvas, params) {
  const ctx = canvas.getContext('2d');
  const seed = Number(params.get('seed') || '1');
  const world = makeWorld(seed);
  const input = makeInput();
  const cpu = makeCpu();
  const sounds = new SoundBank();
  let frames = 0;
  let last = 0;

  const shot = params.get('shot');
  if (shot) applyShot(world, shot, seed);

  function pointIn(x, y, bx, by, bw, bh) {
    return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
  }

  function onKey(code) {
    sounds.ensure();
    if (code === 'KeyM') { sounds.toggleMute(); return; }
    if (code === 'KeyR') {
      if (world.phase === 'matchEnd' || world.phase === 'roundEnd') {
        startMatch(world, world.cpuP2);
      }
      return;
    }
    if (code === 'KeyC' && world.phase === 'title') { world.cpuP2 = !world.cpuP2; return; }
    if (code === 'Enter') {
      if (world.phase === 'title') startMatch(world, world.cpuP2);
      else if (world.phase === 'matchEnd') startMatch(world, world.cpuP2);
    }
  }

  bindInput(input, canvas, onKey);

  function handleClicks() {
    if (!input.mouse.clicked) return;
    const { x, y } = input.mouse;
    if (world.phase === 'title') {
      if (pointIn(x, y, VIEW_W / 2 - 260, 400, 240, 52)) { world.cpuP2 = !world.cpuP2; sounds.click(); }
      else if (pointIn(x, y, VIEW_W / 2 + 20, 400, 240, 52)) { sounds.ensure(); startMatch(world, world.cpuP2); }
    } else if (world.phase === 'matchEnd') {
      if (pointIn(x, y, VIEW_W / 2 - 120, 330, 240, 52)) { sounds.click(); startMatch(world, world.cpuP2); }
    }
  }

  function frame(t) {
    frames++;
    const dt = Math.min(50, t - last || 16);
    last = t;
    handleClicks();
    if (!shot) {
      const p1in = playerInput(input, 'p1');
      const p2in = playerInput(input, 'p2');
      const cpuIn = world.cpuP2 ? cpuInput(cpu, world.p2, world.p1, world) : null;
      stepWorld(world, { p1: p1in, p2: p2in }, cpuIn, sounds);
    } else {
      // Staged screenshots stay frozen in their moment.
      if (world.shake > 0) world.shake *= 0.85;
    }
    endFrame(input);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    drawWorld(ctx, world);
    drawHud(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    world, input, sounds,
    get frames() { return frames; },
    get state() { return world.phase; },
  };
}
