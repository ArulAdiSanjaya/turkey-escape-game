// Gobble Run bootstrap: wire the canvas to the game and start the loop.
// The page exposes the game on window.__gobble for play-testing.
import { GobbleRun } from './game.js';

const canvas = document.getElementById('game');
const game = new GobbleRun(canvas);
window.__gobble = game;
game.start();
