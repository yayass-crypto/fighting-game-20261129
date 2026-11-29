// config.js — tuning, palette and fighter definitions for Ashfall Duel.
// One job: every number the game balances on lives here.
export const VIEW_W = 1280;
export const VIEW_H = 583;
export const GROUND_Y = 500;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const BLOCK_CHIP = 0.15; // blocked hits still chip this share of damage

export const PALETTE = {
  skyTop: '#1b1030',
  skyMid: '#3d1a3a',
  skyLow: '#7a2e2e',
  ground: '#241a20',
  groundTop: '#3a2a28',
  ash: '#c9b8a8',
  kira: '#ff7a2f',      // ember orange
  kiraDark: '#c94a12',
  kiraAccent: '#ffd23e',
  bram: '#5fb4d6',      // cold steel blue
  bramDark: '#2e6f8e',
  bramAccent: '#d8f4ff',
  hpKira: '#ff9a3d',
  hpBram: '#54b9e8',
  meter: '#ffe14d',
  text: '#f5ead9',
  muted: '#b8a894',
};

export const MOVES = {
  jab:   { name: 'Jab',        damage: 5,  range: 78,  startup: 4,  active: 3, recover: 9,  push: 6,  meter: 8,  height: 0 },
  heavy: { name: 'Heavy',      damage: 11, range: 88,  startup: 9,  active: 4, recover: 16, push: 14, meter: 14, height: 0 },
  kick:  { name: 'Round Kick', damage: 8,  range: 118, startup: 7,  active: 4, recover: 13, push: 11, meter: 11, height: 0 },
  upper: { name: 'Rising Cut', damage: 9,  range: 70,  startup: 8,  active: 5, recover: 15, push: 10, meter: 12, height: 1 },
};

// Per-fighter tuning. Kira is fast and long-reaching; Bram is slow and hits hard.
export const FIGHTERS = {
  kira: {
    id: 'kira', name: 'KIRA', title: 'the Ember Dancer',
    color: PALETTE.kira, dark: PALETTE.kiraDark, accent: PALETTE.kiraAccent,
    hp: 100, walkSpeed: 3.4, jumpVel: -13.5, dashSpeed: 9,
    damageMul: { jab: 1.0, heavy: 0.9, kick: 1.15, upper: 1.0, special: 1.0 },
    rangeMul: { jab: 1.0, heavy: 1.0, kick: 1.25, upper: 1.0 },
    special: { name: 'EMBER LASH', damage: 18, range: 260, cost: 100, color: '#ff6a00' },
    taunt: 'Dance in the ash!',
  },
  bram: {
    id: 'bram', name: 'BRAM', title: 'the Stone Brawler',
    color: PALETTE.bram, dark: PALETTE.bramDark, accent: PALETTE.bramAccent,
    hp: 100, walkSpeed: 2.5, jumpVel: -12.0, dashSpeed: 7,
    damageMul: { jab: 1.1, heavy: 1.35, kick: 1.0, upper: 1.2, special: 1.0 },
    rangeMul: { jab: 1.0, heavy: 1.15, kick: 1.0, upper: 1.0 },
    special: { name: 'QUAKE SLAM', damage: 22, range: 150, cost: 100, color: '#9fd8ff' },
    taunt: 'Stone does not blink.',
  },
};

export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', heavy: 'KeyG', kick: 'KeyH', upper: 'KeyQ', special: 'KeyT', dash: 'KeyE' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'KeyJ', heavy: 'KeyK', kick: 'KeyL', upper: 'KeyI', special: 'Semicolon', dash: 'KeyU' },
};
