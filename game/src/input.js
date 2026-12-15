import { SCENE_HEIGHT, SCENE_WIDTH } from './scenes/palette.js';

function mapClientToScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: SCENE_WIDTH / 2, y: SCENE_HEIGHT / 2 };
  }
  const x = ((clientX - rect.left) / rect.width) * SCENE_WIDTH;
  const y = ((clientY - rect.top) / rect.height) * SCENE_HEIGHT;
  return {
    x: Math.max(0, Math.min(SCENE_WIDTH, x)),
    y: Math.max(0, Math.min(SCENE_HEIGHT, y)),
  };
}

export function attachInputHandlers({
  leftCanvas,
  rightCanvas,
  getState,
  onSpotAttempt,
  onHint,
  onRestart,
  onToggleLevels,
  onToggleMute,
}) {
  const heldKeys = new Set();

  const bindCanvas = (canvas, panelSide) => {
    canvas.addEventListener('pointermove', (event) => {
      const state = getState();
      if (!state || state.status !== 'playing') return;
      const pos = mapClientToScene(canvas, event.clientX, event.clientY);
      state.pointer.x = pos.x;
      state.pointer.y = pos.y;
      state.pointer.active = true;
      state.pointer.panel = panelSide;
      state.cursor.visible = false;
    });

    canvas.addEventListener('pointerleave', () => {
      const state = getState();
      if (!state) return;
      state.pointer.active = false;
    });

    canvas.addEventListener('pointerdown', (event) => {
      const state = getState();
      if (!state || state.status !== 'playing') return;
      const pos = mapClientToScene(canvas, event.clientX, event.clientY);
      state.cursor.x = pos.x;
      state.cursor.y = pos.y;
      state.cursor.visible = false;
      onSpotAttempt(pos.x, pos.y, panelSide);
    });
  };

  bindCanvas(leftCanvas, 'left');
  bindCanvas(rightCanvas, 'right');

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(key)) {
      event.preventDefault();
    }
    heldKeys.add(key);

    const state = getState();
    if (!state) return;

    if (key === 'h' || key === 'H') {
      onHint();
      return;
    }
    if (key === 'r' || key === 'R') {
      onRestart();
      return;
    }
    if (key === 'm' || key === 'M') {
      onToggleMute();
      return;
    }
    if (key === 'Escape') {
      onToggleLevels();
      return;
    }

    if (state.status !== 'playing') return;

    if (key === 'Enter' || key === ' ') {
      if (!state.cursor.visible) {
        state.cursor.visible = true;
      } else {
        onSpotAttempt(state.cursor.x, state.cursor.y, 'left');
      }
      return;
    }

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(key)) {
      state.cursor.visible = true;
      state.pointer.active = false;
    }
  });

  window.addEventListener('keyup', (event) => {
    heldKeys.delete(event.key);
  });

  return function updateKeyboardCursor(state, dt) {
    if (!state || state.status !== 'playing') return;
    let dx = 0;
    let dy = 0;
    if (heldKeys.has('ArrowLeft') || heldKeys.has('a') || heldKeys.has('A')) dx -= 1;
    if (heldKeys.has('ArrowRight') || heldKeys.has('d') || heldKeys.has('D')) dx += 1;
    if (heldKeys.has('ArrowUp') || heldKeys.has('w') || heldKeys.has('W')) dy -= 1;
    if (heldKeys.has('ArrowDown') || heldKeys.has('s') || heldKeys.has('S')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const mag = Math.hypot(dx, dy);
      const speed = 260;
      state.cursor.visible = true;
      state.cursor.x = Math.max(12, Math.min(SCENE_WIDTH - 12, state.cursor.x + (dx / mag) * speed * dt));
      state.cursor.y = Math.max(12, Math.min(SCENE_HEIGHT - 12, state.cursor.y + (dy / mag) * speed * dt));
    }
  };
}
