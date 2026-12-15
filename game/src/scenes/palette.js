/**
 * Shared vector-illustration primitives for a coherent storybook-ink & gouache style.
 * Scene coordinates are always 600 x 560.
 */

export const SCENE_WIDTH = 600;
export const SCENE_HEIGHT = 560;
export const INK = '#241e1c';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawInkRect(ctx, x, y, w, h, fill, stroke = INK, lineWidth = 2, radius = 0) {
  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInkCircle(ctx, x, y, r, fill, stroke = INK, lineWidth = 2) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInkEllipse(ctx, x, y, rx, ry, fill, stroke = INK, lineWidth = 2, rot = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGear(ctx, cx, cy, outerR, innerR, teeth, fill, angle = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : outerR * 0.78;
    const a0 = i * step;
    const a1 = a0 + step * 0.72;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
    } else {
      ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    }
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  drawInkCircle(ctx, 0, 0, innerR, '#2c2521', INK, 1.8);
  ctx.restore();
}

export function drawFivePointStar(ctx, cx, cy, outerR, innerR, fill, stroke = INK, lineWidth = 1.5, rot = -Math.PI / 2) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBook(ctx, x, y, w, h, color, stripeColor = '#f4d98c', tilt = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.rotate(tilt);
  drawInkRect(ctx, -w / 2, -h, w, h, color, INK, 1.8, 2);
  ctx.fillStyle = stripeColor;
  ctx.fillRect(-w / 2 + 2, -h + 8, w - 4, 4);
  ctx.fillRect(-w / 2 + 2, -14, w - 4, 4);
  ctx.restore();
}

export function drawVignette(ctx, alpha = 0.14) {
  ctx.save();
  ctx.strokeStyle = `rgba(18, 13, 10, ${Math.min(0.45, alpha * 2.2)})`;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, SCENE_WIDTH - 8, SCENE_HEIGHT - 8);
  ctx.strokeStyle = 'rgba(255, 245, 224, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(9, 9, SCENE_WIDTH - 18, SCENE_HEIGHT - 18);
  ctx.restore();
}
