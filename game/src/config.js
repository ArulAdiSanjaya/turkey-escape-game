// Gobble Run — shared constants, stage definitions and a tiny seeded RNG.
// The turkey ("Giblet") runs from the farmyard, through the barn, into the
// kitchen, and out to the woods. Everything is drawn in code; no assets.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const PLAYER_X = 240;
export const ESCAPE_DISTANCE = 1500; // metres to the woods
export const GRAVITY = 2600; // px / s^2
export const JUMP_VELOCITY = -980; // px / s
export const SLIDE_TIME = 0.55; // seconds
export const MAX_HEARTS = 3;

// A small deterministic RNG so screenshot presets always stage the same scene.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// One stage per stretch of the run. The palette, the ground and the
// obstacle mix all change, so the run reads as farmyard -> barn -> kitchen.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    sky: ['#ffd9a0', '#ff9e5e'],
    hill: '#c98a3d',
    ground: '#8a5a2b',
    grass: '#7fae4a',
    label: 'The Farmyard',
    obstacles: ['hay', 'fence', 'pumpkin'],
  },
  {
    name: 'BARN',
    from: 500,
    sky: ['#e8a06a', '#b65a4e'],
    hill: '#7a4a30',
    ground: '#6b4423',
    grass: '#a8843a',
    label: 'The Old Barn',
    obstacles: ['hay', 'fence', 'knife', 'pumpkin'],
  },
  {
    name: 'KITCHEN',
    from: 1000,
    sky: ['#f7c873', '#d97b3f'],
    hill: '#5e3a24',
    ground: '#4a2c1c',
    grass: '#c96f2e',
    label: 'The Kitchen!',
    obstacles: ['oven', 'knife', 'falling', 'fence'],
  },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const candidate of STAGES) {
    if (distance >= candidate.from) stage = candidate;
  }
  return stage;
}

// Speed grows with distance so the late run stays tense.
export function runSpeed(distance) {
  return Math.min(620, 330 + distance * 0.22);
}

// Points for each pickup.
export const PICKUP_SCORE = { corn: 10, feather: 50 };
