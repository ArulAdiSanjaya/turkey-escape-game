// Keyboard + mouse input for Gobble Run. Keys are edge-triggered (pressed
// this frame) as well as held, so a jump never depends on key-repeat timing.
// Mouse/touch: click = jump, and on-screen buttons on the menus.
export class Input {
  constructor(canvas) {
    this.keysDown = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };
    this._onKeyDown = (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.keysDown.add(event.code);
    };
    this._onKeyUp = (event) => this.keysDown.delete(event.code);
    this._onMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 1280;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * 720;
    };
    this._onMouseDown = (event) => {
      this._onMouseMove(event);
      this.mouse.clicked = true;
      this.pressed.add('MouseClick');
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
  }

  // Call once per frame after the game has read the inputs.
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }

  jumpPressed() {
    return (
      this.pressed.has('Space') ||
      this.pressed.has('ArrowUp') ||
      this.pressed.has('KeyW') ||
      this.pressed.has('MouseClick')
    );
  }

  slideHeld() {
    return this.keysDown.has('ArrowDown') || this.keysDown.has('KeyS');
  }

  anyKey(code) {
    return this.pressed.has(code);
  }

  clickedInside(rect) {
    return (
      this.mouse.clicked &&
      this.mouse.x >= rect.x &&
      this.mouse.x <= rect.x + rect.w &&
      this.mouse.y >= rect.y &&
      this.mouse.y <= rect.y + rect.h
    );
  }
}
