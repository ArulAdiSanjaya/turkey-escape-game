// Gobble Run — the game itself: states (title / playing / paused / over),
// the turkey's physics, the farmer's chase, the HUD, and the end screens.
// Screenshot presets (?shot=start|play|kitchen|end) stage a fixed scene so
// the maker's screenshots always show the game at its best.
import {
  ESCAPE_DISTANCE,
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  MAX_HEARTS,
  PLAYER_X,
  SLIDE_TIME,
  VIEW_H,
  VIEW_W,
  clamp,
  stageFor,
} from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import {
  drawCorn,
  drawFallingKnife,
  drawFarmer,
  drawFeather,
  drawFence,
  drawHangingKnife,
  drawHayBale,
  drawOven,
  drawPumpkin,
  drawScenery,
  drawTurkey,
} from './art.js';
import { World } from './world.js';

const TITLE = 'GOBBLE RUN';
const SUBTITLE = 'The Great Thanksgiving Escape';

export class GobbleRun {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.state = 'title'; // title | playing | paused | over
    this.outcome = null; // 'escaped' | 'caught'
    this.time = 0;
    this.score = 0;
    this.hearts = MAX_HEARTS;
    this.farmerGap = 70; // 0 = the farmer grabs the turkey
    this.stumbleTimer = 0;
    this.flashTimer = 0;
    this.best = 0;
    this.turkey = { y: GROUND_Y - 44, vy: 0, grounded: true, sliding: false, slideTimer: 0 };
    this.world = new World(20261128);
    this.farmerX = -140; // off-screen left until the chase heats up
    this.lastFrame = 0;
    this.shotMode = null;
    this._applyShotPreset();
    this._bindResize();
  }

  // --- Screenshot presets -------------------------------------------------
  _applyShotPreset() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (!shot) return;
    this.shotMode = shot;
    if (shot === 'start') {
      this.state = 'title';
    } else if (shot === 'play' || shot === 'kitchen') {
      this.state = 'playing';
      const distance = shot === 'kitchen' ? 1120 : 320;
      this.world = new World(7);
      this.world.distance = distance;
      this.world.scroll = distance * 14;
      this.score = shot === 'kitchen' ? 4860 : 1240;
      this.hearts = 3;
      this.farmerGap = 62;
      // Stage a lively mid-run moment: turkey mid-jump over a bale,
      // the farmer closing in, corn in the air.
      this.turkey.y = GROUND_Y - 44 - 150;
      this.turkey.vy = -220;
      this.turkey.grounded = false;
      this.world.obstacles = [
        { kind: 'hay', x: 430, y: GROUND_Y - 62, w: 74, h: 62, passed: false, hit: false },
        { kind: 'fence', x: 760, y: GROUND_Y - 58, w: 96, h: 58, passed: false, hit: false },
      ];
      if (shot === 'kitchen') {
        this.world.obstacles = [
          { kind: 'oven', x: 470, y: GROUND_Y - 96, w: 120, h: 96, passed: false, hit: false },
          { kind: 'knife', x: 820, y: GROUND_Y - 96, w: 26, h: 74, passed: false, hit: false },
        ];
      } else {
        this.world.obstacles.push({
          kind: 'knife', x: 1020, y: GROUND_Y - 96, w: 26, h: 74, passed: false, hit: false,
        });
      }
      this.world.pickups = [
        { kind: 'corn', x: 560, y: GROUND_Y - 150, taken: false },
        { kind: 'corn', x: 604, y: GROUND_Y - 150, taken: false },
        { kind: 'corn', x: 648, y: GROUND_Y - 150, taken: false },
        { kind: 'feather', x: 900, y: GROUND_Y - 190, taken: false },
      ];
      this.farmerX = 60;
    } else if (shot === 'end') {
      this.state = 'over';
      this.outcome = 'escaped';
      this.score = 7420;
      this.best = 7420;
      this.world.distance = ESCAPE_DISTANCE;
      this.hearts = 2;
    }
  }

  _bindResize() {
    const fit = () => {
      const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
      this.canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
      this.canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
    };
    window.addEventListener('resize', fit);
    fit();
  }

  start() {
    this.lastFrame = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000 || 0.016);
      this.lastFrame = now;
      this.update(dt);
      this.render();
      this.input.endFrame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  startRun() {
    this.state = 'playing';
    this.outcome = null;
    this.score = 0;
    this.hearts = MAX_HEARTS;
    this.farmerGap = 70;
    this.stumbleTimer = 0;
    this.world.reset((Date.now() % 2147483647) || 1);
    this.turkey = { y: GROUND_Y - 44, vy: 0, grounded: true, sliding: false, slideTimer: 0 };
    this.farmerX = -140;
    this.sounds.ensure();
    this.sounds.gobble();
  }

  endRun(outcome) {
    this.state = 'over';
    this.outcome = outcome;
    this.best = Math.max(this.best, this.score);
    if (outcome === 'escaped') this.sounds.escapeFanfare();
    else this.sounds.caughtSting();
  }

  // --- Update ---------------------------------------------------------------
  update(dt) {
    this.time += dt;
    if (this.state === 'title') {
      if (this.input.jumpPressed() || this.input.anyKey('Enter')) this.startRun();
      return;
    }
    if (this.state === 'over') {
      if (this.input.anyKey('KeyR') || this.input.jumpPressed()) this.startRun();
      return;
    }
    if (this.state !== 'playing') return;

    if (this.input.anyKey('KeyP')) {
      this.state = 'paused';
      return;
    }
    if (this.input.anyKey('KeyM')) this.sounds.toggleMute();

    const turkey = this.turkey;

    // Jump / slide.
    if (this.input.jumpPressed() && turkey.grounded && !turkey.sliding) {
      turkey.vy = JUMP_VELOCITY;
      turkey.grounded = false;
      this.sounds.ensure();
      this.sounds.jump();
    }
    if (this.input.slideHeld() && turkey.grounded) {
      if (!turkey.sliding) this.sounds.slide();
      turkey.sliding = true;
      turkey.slideTimer = SLIDE_TIME;
    }
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0 || !this.input.slideHeld()) turkey.sliding = false;
    }

    // Vertical physics.
    if (!turkey.grounded) {
      turkey.vy += GRAVITY * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y - 44) {
        turkey.y = GROUND_Y - 44;
        turkey.vy = 0;
        turkey.grounded = true;
      }
    }

    const speed = this.world.currentSpeed();
    this.world.update(dt, speed, false);

    // The farmer gains on every stumble and closes in when the gap is low;
    // a clean run slowly opens the gap again.
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;
    else this.farmerGap = clamp(this.farmerGap + 2.2 * dt, 0, 100);
    const chaseX = PLAYER_X - 120 - this.farmerGap * 1.0;
    this.farmerX += (chaseX - this.farmerX) * Math.min(1, dt * 3);

    // Collisions.
    const result = this.world.collide(turkey);
    this.score += result.scored;
    for (const kind of result.picked) {
      if (kind === 'corn') this.sounds.corn();
      else this.sounds.feather();
    }
    if (result.hit) this._onHit(result.hit);

    // Distance itself scores: one point a metre.
    this.score += this.world.distance * dt * 1.0;

    if (this.flashTimer > 0) this.flashTimer -= dt;

    // Win: reach the woods. Lose: out of hearts, or the farmer closes in.
    if (this.world.distance >= ESCAPE_DISTANCE) {
      this.endRun('escaped');
    } else if (this.hearts <= 0 || this.farmerGap <= 0) {
      this.endRun('caught');
    }
  }

  _onHit(obstacle) {
    this.hearts -= 1;
    this.farmerGap = clamp(this.farmerGap - 30, 0, 100);
    this.stumbleTimer = 1.2;
    this.flashTimer = 0.35;
    this.sounds.thud();
    this.sounds.spotted();
    if (this.hearts <= 0 || this.farmerGap <= 0) return; // endRun handles it
  }

  // --- Render ---------------------------------------------------------------
  render() {
    const ctx = this.ctx;
    const stage = stageFor(this.world.distance);
    const kitchen = stage.name === 'KITCHEN';
    ctx.save();
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    drawScenery(ctx, stage, this.world.scroll, this.time, kitchen);

    if (this.state === 'title') {
      this._renderTitle(ctx);
      ctx.restore();
      return;
    }

    // On the end screen the overlay draws its own turkey/farmer; the live
    // world behind it stays hidden so nothing shows twice.
    const showWorld = this.state !== 'over';

    // Obstacles and pickups.
    if (showWorld) {
      for (const obstacle of this.world.obstacles) this._drawObstacle(ctx, obstacle);
      for (const pickup of this.world.pickups) {
        if (pickup.kind === 'corn') drawCorn(ctx, pickup.x, pickup.y, this.time);
        else drawFeather(ctx, pickup.x, pickup.y, this.time);
      }

      // The farmer, chasing from the left.
      if (this.farmerX > -160) {
        drawFarmer(ctx, this.farmerX, GROUND_Y, this.time, this.farmerGap < 35);
      }

      // The turkey.
      const scared = this.farmerGap < 35 || this.stumbleTimer > 0;
      if (this.flashTimer > 0 && Math.floor(this.time * 20) % 2 === 0) {
        // Hit flash: skip drawing every other frame.
      } else {
        drawTurkey(ctx, PLAYER_X, this.turkey.y, {
          sliding: this.turkey.sliding,
          running: this.time,
          scared,
        });
      }
    }

    this._renderHud(ctx, stage);

    if (this.state === 'paused') this._renderPaused(ctx);
    if (this.state === 'over') this._renderEnd(ctx);
    ctx.restore();
  }

  _drawObstacle(ctx, obstacle) {
    const { x, y, w, h } = obstacle;
    switch (obstacle.kind) {
      case 'hay': drawHayBale(ctx, x, y, w, h); break;
      case 'fence': drawFence(ctx, x, y, w, h); break;
      case 'pumpkin': drawPumpkin(ctx, x, y, w, h); break;
      case 'oven': drawOven(ctx, x, y, w, h, this.time); break;
      case 'knife': drawHangingKnife(ctx, x, y, w, h, this.time); break;
      case 'falling':
        if (obstacle.state !== 'done') drawFallingKnife(ctx, x, y, w, h, obstacle.progress);
        break;
      default: break;
    }
  }

  _renderHud(ctx, stage) {
    // Top bar: score, distance, hearts, stage.
    ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, 64);
    ctx.fillStyle = '#fff8e7';
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(this.score)}`, 24, 42);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${Math.floor(this.world.distance)} m / ${ESCAPE_DISTANCE} m`, 330, 40);
    // Progress bar to the woods.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(330, 50, 260, 8);
    ctx.fillStyle = '#7fae4a';
    ctx.fillRect(330, 50, 260 * clamp(this.world.distance / ESCAPE_DISTANCE, 0, 1), 8);

    // Hearts.
    for (let i = 0; i < MAX_HEARTS; i++) {
      const hx = 660 + i * 40;
      ctx.font = '28px sans-serif';
      ctx.fillText(i < this.hearts ? '❤' : '♡', hx, 44);
    }

    // Farmer gap meter.
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('FARMER', VIEW_W - 24, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(VIEW_W - 224, 34, 200, 12);
    ctx.fillStyle = this.farmerGap < 35 ? '#c0392b' : '#e67e22';
    ctx.fillRect(VIEW_W - 224, 34, 200 * clamp(this.farmerGap / 100, 0, 1), 12);
    ctx.textAlign = 'left';

    // Stage banner.
    ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
    ctx.fillRect(24, 76, 210, 34);
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(stage.label.toUpperCase(), 36, 99);

    // Controls hint.
    ctx.fillStyle = 'rgba(30, 18, 8, 0.5)';
    ctx.fillRect(VIEW_W - 330, VIEW_H - 34, 306, 26);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '15px sans-serif';
    ctx.fillText('SPACE jump · ↓ slide · P pause · M mute', VIEW_W - 320, VIEW_H - 16);

    if (this.farmerGap < 35 && this.state === 'playing') {
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", VIEW_W / 2, 120);
      ctx.textAlign = 'left';
    }
  }

  _renderTitle(ctx) {
    // Big autumn title card over the farmyard. The turkey and the farmer
    // stand at the edges so the centred lines never cross them.
    drawTurkey(ctx, 190, GROUND_Y - 44, { running: this.time });
    drawFarmer(ctx, 1090, GROUND_Y, this.time, true);
    ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
    ctx.fillRect(0, 130, VIEW_W, 250);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText(TITLE, VIEW_W / 2, 220);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(SUBTITLE, VIEW_W / 2, 268);
    ctx.font = '20px sans-serif';
    ctx.fillText(
      'Thanksgiving is coming — and you are the main course.',
      VIEW_W / 2,
      306,
    );
    ctx.fillText(
      'Outrun Farmer Bram from the farmyard to the woods. Jump the bales,',
      VIEW_W / 2,
      334,
    );
    ctx.fillText(
      'slide under the carving knives, and whatever you do — stay out of the oven.',
      VIEW_W / 2,
      360,
    );
    const pulse = 0.6 + Math.sin(this.time * 4) * 0.4;
    ctx.fillStyle = `rgba(30, 18, 8, ${0.55 * pulse + 0.25})`;
    ctx.fillRect(VIEW_W / 2 - 260, 408, 520, 44);
    ctx.fillStyle = `rgba(255, 213, 79, ${pulse})`;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 440);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '17px sans-serif';
    ctx.fillText('SPACE / ↑ / click — jump      ↓ / S — slide      P — pause      M — mute', VIEW_W / 2, 480);
    ctx.fillText('Corn +10 · Golden feather +50 · Clearing an obstacle +25 · 3 stumbles and you are dinner', VIEW_W / 2, 508);
    ctx.textAlign = 'left';
  }

  _renderPaused(ctx) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8e7';
    ctx.textAlign = 'center';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 330);
    ctx.font = '22px sans-serif';
    ctx.fillText('Press P to keep running', VIEW_W / 2, 380);
    ctx.textAlign = 'left';
  }

  _renderEnd(ctx) {
    const escaped = this.outcome === 'escaped';
    ctx.fillStyle = 'rgba(20, 12, 6, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    if (escaped) {
      ctx.fillStyle = '#7fae4a';
      ctx.font = 'bold 72px sans-serif';
      ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 250);
      ctx.fillStyle = '#fff8e7';
      ctx.font = '26px sans-serif';
      ctx.fillText('Giblet made it to the woods — no Thanksgiving dinner today.', VIEW_W / 2, 300);
      drawTurkey(ctx, VIEW_W / 2, 430, { running: this.time });
    } else {
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 72px sans-serif';
      ctx.fillText('CAUGHT!', VIEW_W / 2, 250);
      ctx.fillStyle = '#fff8e7';
      ctx.font = '26px sans-serif';
      ctx.fillText('Farmer Bram got you. The oven was already preheated to 425°F…', VIEW_W / 2, 300);
      drawFarmer(ctx, VIEW_W / 2, 470, this.time, true);
    }
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(this.score)}   ·   ${Math.floor(this.world.distance)} m`, VIEW_W / 2, 540);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Best score: ${Math.floor(this.best)}`, VIEW_W / 2, 576);
    const pulse = 0.6 + Math.sin(this.time * 4) * 0.4;
    ctx.fillStyle = `rgba(255, 213, 79, ${pulse})`;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 630);
    ctx.textAlign = 'left';
  }
}
