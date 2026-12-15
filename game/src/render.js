import { SCENE_HEIGHT, SCENE_WIDTH } from './scenes/palette.js';

export class TwinSceneRenderer {
  constructor(leftCanvas, rightCanvas) {
    this.leftCanvas = leftCanvas;
    this.rightCanvas = rightCanvas;
    this.leftCtx = leftCanvas.getContext('2d');
    this.rightCtx = rightCanvas.getContext('2d');

    this.leftBuffer = document.createElement('canvas');
    this.leftBuffer.width = SCENE_WIDTH;
    this.leftBuffer.height = SCENE_HEIGHT;
    this.leftBufferCtx = this.leftBuffer.getContext('2d');

    this.rightBuffer = document.createElement('canvas');
    this.rightBuffer.width = SCENE_WIDTH;
    this.rightBuffer.height = SCENE_HEIGHT;
    this.rightBufferCtx = this.rightBuffer.getContext('2d');

    this.cachedKey = '';
  }

  ensureBaseBuffers(state) {
    const activeIds = state.differences.map((d) => d.id).join(',');
    const key = `${state.scene.id}:${activeIds}`;
    if (this.cachedKey === key) {
      return;
    }
    this.cachedKey = key;

    this.leftBufferCtx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    state.scene.draw(this.leftBufferCtx, {});

    this.rightBufferCtx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    state.scene.draw(this.rightBufferCtx, state.diffFlags);
  }

  render(state, animTimeSec = 0) {
    this.ensureBaseBuffers(state);
    this.renderPanel(this.leftCtx, this.leftBuffer, state, 'left', animTimeSec);
    this.renderPanel(this.rightCtx, this.rightBuffer, state, 'right', animTimeSec);
  }

  renderPanel(ctx, baseBuffer, state, panelSide, animTimeSec) {
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    ctx.drawImage(baseBuffer, 0, 0);

    // 1. Found difference markers on both panels
    let foundNumber = 0;
    for (const diff of state.differences) {
      if (!diff.found) continue;
      foundNumber += 1;
      const drawRingAt = (rx, ry, radius, isPrimary) => {
        ctx.save();
        if (!isPrimary) {
          ctx.setLineDash([5, 4]);
        }
        // Outer dark halo for high contrast on any background
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(18, 28, 24, 0.72)';
        ctx.lineWidth = isPrimary ? 6.5 : 4;
        ctx.stroke();

        // Crisp emerald inner ring
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#3ef084';
        ctx.lineWidth = isPrimary ? 3.2 : 2;
        ctx.stroke();
        ctx.setLineDash([]);

        if (isPrimary) {
          // Subtle pale fill tint
          ctx.fillStyle = 'rgba(62, 240, 132, 0.14)';
          ctx.fill();

          const bx = rx + radius * 0.72;
          const by = ry - radius * 0.72;
          ctx.beginPath();
          ctx.arc(bx, by, 10, 0, Math.PI * 2);
          ctx.fillStyle = '#1f8a4c';
          ctx.fill();
          ctx.strokeStyle = '#eafff2';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(foundNumber), bx, by + 0.5);
        }
        ctx.restore();
      };

      const ringR = Math.max(24, diff.r - 2);
      drawRingAt(diff.x, diff.y, ringR, true);
      if (diff.altX !== undefined && diff.altY !== undefined) {
        drawRingAt(diff.altX, diff.altY, ringR - 6, false);
      }
    }

    // 2. Hint region pulse halo (general neighborhood, not exact center)
    if (state.activeHint) {
      const { cx, cy, r } = state.activeHint;
      const pulse = 0.5 + 0.5 * Math.sin(animTimeSec * 5.2);
      ctx.save();
      ctx.fillStyle = `rgba(255, 209, 77, ${0.14 + pulse * 0.08})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -animTimeSec * 22;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 4 + pulse * 4, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffcf48';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(24, 20, 12, 0.85)';
      ctx.fillRect(cx - 42, cy - r - 20, 84, 18);
      ctx.strokeStyle = '#ffcf48';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx - 42, cy - r - 20, 84, 18);
      ctx.fillStyle = '#ffe58f';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HINT REGION', cx, cy - r - 11);
      ctx.restore();
    }

    // 3. Expanding find bursts
    for (const burst of state.bursts) {
      const t = 1 - burst.ttl / burst.maxTtl;
      const alpha = Math.max(0, 1 - t);
      const radius = 22 + t * 34;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(burst.x, burst.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff199';
      ctx.lineWidth = 3;
      ctx.stroke();

      if (panelSide === 'right') {
        const py = Math.max(28, burst.y - 34 - t * 18);
        const px = Math.max(76, Math.min(SCENE_WIDTH - 76, burst.x));
        ctx.fillStyle = 'rgba(19, 36, 26, 0.9)';
        ctx.fillRect(px - 68, py - 12, 136, 22);
        ctx.strokeStyle = '#53f296';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(px - 68, py - 12, 136, 22);
        ctx.fillStyle = '#eafff2';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+${burst.points} · ${burst.label}`, px, py - 1);
      }
      ctx.restore();
    }

    // 4. Wrong-click red X indicators
    for (const miss of state.misses) {
      const alpha = Math.max(0, miss.ttl / miss.maxTtl);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ff5c5c';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const s = 11;
      ctx.beginPath();
      ctx.moveTo(miss.x - s, miss.y - s);
      ctx.lineTo(miss.x + s, miss.y + s);
      ctx.moveTo(miss.x + s, miss.y - s);
      ctx.lineTo(miss.x - s, miss.y + s);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Synchronized mirror pointer or keyboard reticle
    if (state.status === 'playing') {
      if (state.cursor.visible) {
        this.drawReticle(ctx, state.cursor.x, state.cursor.y, true);
      } else if (state.pointer.active) {
        this.drawReticle(ctx, state.pointer.x, state.pointer.y, false);
      }
    }
  }

  drawReticle(ctx, x, y, isKeyboard) {
    ctx.save();
    ctx.strokeStyle = isKeyboard ? '#ffd35c' : 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = isKeyboard ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.arc(x, y, isKeyboard ? 18 : 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(20, 25, 35, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, (isKeyboard ? 18 : 12) + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    if (isKeyboard) {
      ctx.strokeStyle = '#ffd35c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 24, y);
      ctx.lineTo(x - 10, y);
      ctx.moveTo(x + 10, y);
      ctx.lineTo(x + 24, y);
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x, y - 10);
      ctx.moveTo(x, y + 10);
      ctx.lineTo(x, y + 24);
      ctx.stroke();
    }
    ctx.restore();
  }
}
