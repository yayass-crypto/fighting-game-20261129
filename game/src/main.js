// main.js — boot: size the canvas, create the game, expose headless hooks.
// One job: start the game and publish window.__ashfall for playtests.
import { VIEW_W, VIEW_H } from './config.js';
import { createGame } from './game.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
canvas.setAttribute('aria-label', 'Ashfall Duel — a two-player fighting game. Player 1 uses A, D, W, S and F, G, H, Q, T. Player 2 uses the arrow keys and J, K, L, I, semicolon.');

const params = new URLSearchParams(window.location.search);
const game = createGame(canvas, params);

window.__ashfall = game;
window.__ashfallError = null;
window.addEventListener('error', (e) => { window.__ashfallError = String(e.message || e.error); });
