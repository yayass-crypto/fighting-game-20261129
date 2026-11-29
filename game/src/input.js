// input.js — keyboard + mouse, with edge-triggered actions (one press = one move).
// One job: turn raw DOM events into the per-frame input objects the world reads.
import { KEYS } from './config.js';

export function makeInput() {
  return {
    keys: new Set(),
    pressed: new Set(),   // codes pressed since last frame (edge-triggered)
    mouse: { x: 0, y: 0, clicked: false },
  };
}

export function bindInput(input, canvas, onKey) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
    onKey?.(e.code);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    input.mouse.clicked = true;
  });
}

// Build the per-frame input for one player from the shared key state.
export function playerInput(input, which) {
  const k = KEYS[which];
  const held = (code) => input.keys.has(code);
  const hit = (code) => input.pressed.has(code);
  return {
    left: held(k.left), right: held(k.right),
    jump: hit(k.jump) || (which === 'p1' && hit('Space')), // Space jumps P1 too
    block: held(k.block),
    jab: hit(k.jab), heavy: hit(k.heavy), kick: hit(k.kick),
    upper: hit(k.upper), special: hit(k.special), dash: hit(k.dash),
  };
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
