// The world: obstacle and pickup spawning, movement, and collisions.
// The turkey runs in place at PLAYER_X while the world scrolls past;
// distances are in metres (1 metre = 14 px of scroll).
import {
  GROUND_Y,
  PLAYER_X,
  PICKUP_SCORE,
  clamp,
  mulberry32,
  runSpeed,
  stageFor,
} from './config.js';

const PX_PER_METRE = 14;

const OBSTACLE_DEFS = {
  hay: { w: 74, h: 62, y: GROUND_Y - 62, jump: true },
  fence: { w: 96, h: 58, y: GROUND_Y - 58, jump: true },
  pumpkin: { w: 58, h: 48, y: GROUND_Y - 48, jump: true },
  oven: { w: 120, h: 96, y: GROUND_Y - 96, jump: true },
  knife: { w: 26, h: 74, y: GROUND_Y - 96, slide: true },
  falling: { w: 30, h: 30, y: GROUND_Y - 30, falling: true },
};

function makeObstacle(kind, x, rng) {
  const def = OBSTACLE_DEFS[kind];
  const obstacle = {
    kind,
    x,
    y: def.y,
    w: def.w,
    h: def.h,
    passed: false,
    hit: false,
  };
  if (kind === 'falling') {
    // The knife hangs in the air, telegraphs, then drops.
    obstacle.state = 'wait';
    obstacle.timer = 0.55 + rng() * 0.5;
    obstacle.progress = 0;
  }
  return obstacle;
}

function makePickup(kind, x, y) {
  return { kind, x, y, taken: false, bob: 0 };
}

export class World {
  constructor(seed) {
    this.rng = mulberry32(seed);
    this.scroll = 0;
    this.distance = 0;
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawnAt = 260; // px of scroll until the next spawn
    this.spawnGapMin = 300;
  }

  reset(seed) {
    this.rng = mulberry32(seed);
    this.scroll = 0;
    this.distance = 0;
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawnAt = 260;
  }

  // Spawn patterns ahead of the player, just off the right edge.
  spawnAhead() {
    const stage = stageFor(this.distance);
    const kinds = stage.obstacles;
    const kind = kinds[Math.floor(this.rng() * kinds.length)];
    const x = 1280 + 80 + this.rng() * 120;
    this.obstacles.push(makeObstacle(kind, x, this.rng));
    // Sometimes a second obstacle close behind the first, for a combo jump.
    if (this.rng() < 0.3) {
      const kind2 = kinds[Math.floor(this.rng() * kinds.length)];
      this.obstacles.push(makeObstacle(kind2, x + 190 + this.rng() * 80, this.rng));
    }
    // A line of corn (or a golden feather) to reward the jump.
    if (this.rng() < 0.65) {
      const n = 3 + Math.floor(this.rng() * 3);
      const baseY = kind === 'knife' ? GROUND_Y - 30 : GROUND_Y - 130;
      for (let i = 0; i < n; i++) {
        this.pickups.push(makePickup('corn', x + 40 + i * 44, baseY));
      }
    } else if (this.rng() < 0.25) {
      this.pickups.push(makePickup('feather', x + 60, GROUND_Y - 170));
    }
  }

  update(dt, speed, paused) {
    if (paused) return;
    const dx = speed * dt;
    this.scroll += dx;
    this.distance += dx / PX_PER_METRE;
    this.nextSpawnAt -= dx;
    if (this.nextSpawnAt <= 0) {
      this.spawnAhead();
      const gap = this.spawnGapMin + this.rng() * 260;
      this.nextSpawnAt = Math.max(240, gap - this.distance * 0.05);
    }
    for (const obstacle of this.obstacles) {
      obstacle.x -= dx;
      if (obstacle.kind === 'falling') this.updateFallingKnife(obstacle, dt);
    }
    for (const pickup of this.pickups) pickup.x -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
  }

  updateFallingKnife(obstacle, dt) {
    if (obstacle.state === 'wait') {
      obstacle.timer -= dt;
      if (obstacle.timer <= 0) obstacle.state = 'falling';
    } else if (obstacle.state === 'falling') {
      obstacle.progress = Math.min(1, obstacle.progress + dt * 3.2);
      if (obstacle.progress >= 1) {
        obstacle.state = 'landed';
        obstacle.timer = 0.7; // stuck in the ground briefly, then gone
      }
    } else if (obstacle.state === 'landed') {
      obstacle.timer -= dt;
      if (obstacle.timer <= 0) obstacle.state = 'done';
    }
  }

  // The turkey's hitbox: smaller than the drawing, and low while sliding.
  turkeyBox(turkey) {
    if (turkey.sliding) {
      return { x: PLAYER_X - 34, y: GROUND_Y - 34, w: 78, h: 34 };
    }
    return { x: PLAYER_X - 26, y: turkey.y - 52, w: 58, h: 96 };
  }

  obstacleBox(obstacle) {
    if (obstacle.kind === 'knife') {
      // The blade hangs low: only a sliding turkey passes under it.
      return { x: obstacle.x + 4, y: obstacle.y + 18, w: obstacle.w - 8, h: obstacle.h - 18 };
    }
    if (obstacle.kind === 'falling') {
      if (obstacle.state !== 'falling' && obstacle.state !== 'landed') {
        return null; // still in the air — nothing to hit yet
      }
      const y = obstacle.state === 'falling'
        ? -120 + obstacle.progress * (GROUND_Y + 120)
        : GROUND_Y - 60;
      return { x: obstacle.x, y, w: obstacle.w, h: 64 };
    }
    return { x: obstacle.x + 6, y: obstacle.y + 8, w: obstacle.w - 12, h: obstacle.h - 8 };
  }

  static boxesHit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Returns { hit, scored, picked } for this frame.
  collide(turkey) {
    const result = { hit: null, scored: 0, picked: [] };
    const box = this.turkeyBox(turkey);
    for (const obstacle of this.obstacles) {
      if (obstacle.hit || obstacle.passed) continue;
      const ob = this.obstacleBox(obstacle);
      if (ob && World.boxesHit(box, ob)) {
        obstacle.hit = true;
        result.hit = obstacle;
        break;
      }
      if (!obstacle.passed && obstacle.x + obstacle.w < PLAYER_X - 30) {
        obstacle.passed = true;
        result.scored += 25; // cleared it cleanly
      }
    }
    for (const pickup of this.pickups) {
      if (pickup.taken) continue;
      const pb = { x: pickup.x - 16, y: pickup.y - 20, w: 32, h: 40 };
      if (World.boxesHit(box, pb)) {
        pickup.taken = true;
        result.picked.push(pickup.kind);
        result.scored += PICKUP_SCORE[pickup.kind];
      }
    }
    return result;
  }

  // How fast the world is scrolling right now.
  currentSpeed() {
    return runSpeed(this.distance);
  }
}

export { clamp };
