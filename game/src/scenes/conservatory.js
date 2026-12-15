import {
  INK,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  drawInkCircle,
  drawInkEllipse,
  drawInkRect,
  drawVignette,
} from './palette.js';

function drawButterfly(ctx, cx, cy, wingColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = wingColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-7, -3, 7, 5, -0.4, 0, Math.PI * 2);
  ctx.ellipse(7, -3, 7, 5, 0.4, 0, Math.PI * 2);
  ctx.ellipse(-5, 5, 5, 4, 0.3, 0, Math.PI * 2);
  ctx.ellipse(5, 5, 5, 4, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawInkRect(ctx, -1.5, -7, 3, 15, INK, INK, 0.5, 1);
  ctx.restore();
}

export const conservatoryScene = {
  id: 'conservatory',
  levelNumber: 3,
  name: 'Botanical Conservatory',
  difficulty: 'Challenging',
  timeLimit: 120,
  targetCount: 10,
  description: 'A sunlit Victorian glasshouse brimming with koi, hanging blooms, and exotic palms.',
  differences: [
    { id: 'transom_gem', label: 'Stained glass diamond', x: 300, y: 74, r: 28 },
    { id: 'left_basket', label: 'Left basket blooms', x: 112, y: 150, r: 30 },
    { id: 'right_basket_h', label: 'Right basket height', x: 488, y: 146, r: 32 },
    { id: 'palm_fronds', label: 'Center palm frond count', x: 300, y: 215, r: 34 },
    { id: 'butterfly_color', label: 'Butterfly wing tint', x: 196, y: 196, r: 28 },
    { id: 'butterfly_extra', label: 'Second butterfly missing', x: 406, y: 204, r: 28 },
    { id: 'pot_stripe', label: 'Terracotta pot band', x: 88, y: 316, r: 28 },
    { id: 'watering_can', label: 'Watering can direction', x: 504, y: 324, r: 32 },
    { id: 'fountain_spout', label: 'Fountain water arc', x: 300, y: 344, r: 30 },
    { id: 'koi_fish', label: 'Pond koi fish count', x: 324, y: 408, r: 30 },
    { id: 'lily_pad', label: 'Pink lotus blossom', x: 254, y: 402, r: 28 },
    { id: 'bench_plaque', label: 'Botanical plaque colour', x: 158, y: 467, r: 28 },
    { id: 'stepping_stone', label: 'Extra path stone', x: 452, y: 504, r: 32 },
  ],

  draw(ctx, diff) {
    // 1. Warm greenhouse sky through glass panes
    const glassGrad = ctx.createLinearGradient(0, 0, 0, 355);
    glassGrad.addColorStop(0, '#a8d5e5');
    glassGrad.addColorStop(0.6, '#d9efe3');
    glassGrad.addColorStop(1, '#f7ecc8');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(0, 0, SCENE_WIDTH, 355);

    // Sunbeam shafts
    ctx.fillStyle = 'rgba(255, 250, 214, 0.28)';
    ctx.beginPath();
    ctx.moveTo(175, 0);
    ctx.lineTo(255, 0);
    ctx.lineTo(395, 360);
    ctx.lineTo(275, 360);
    ctx.closePath();
    ctx.fill();

    // Arched Victorian iron glasshouse ribs
    ctx.strokeStyle = '#314740';
    ctx.lineWidth = 4;
    for (let x = 60; x <= 540; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x, 355);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(300, 195, 240, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.lineTo(SCENE_WIDTH, 120);
    ctx.stroke();

    // Stained-glass transom diamond (Difference: ruby vs cobalt)
    ctx.save();
    ctx.translate(300, 74);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(22, 0);
    ctx.lineTo(0, 24);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fillStyle = diff.transom_gem ? '#3c6eb5' : '#c94545';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // 2. Greenhouse garden floor & brick edging
    const floor = ctx.createLinearGradient(0, 355, 0, SCENE_HEIGHT);
    floor.addColorStop(0, '#5a8055');
    floor.addColorStop(1, '#3b593a');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 355, SCENE_WIDTH, SCENE_HEIGHT - 355);
    drawInkRect(ctx, 0, 344, SCENE_WIDTH, 14, '#7d4b3a', INK, 2);

    // 3. Central tall palm behind fountain
    const frondSet = diff.palm_fronds
      ? [-1.25, -0.7, -0.18, 0.28, 0.8, 1.3]
      : [-1.15, -0.55, 0, 0.55, 1.15];
    for (const ang of frondSet) {
      ctx.save();
      ctx.translate(300, 260);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(18, -42, 0, -82);
      ctx.quadraticCurveTo(-18, -42, 0, 0);
      ctx.fillStyle = '#3f844c';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }
    drawInkRect(ctx, 290, 256, 20, 74, '#735036', INK, 2);

    // 4. Left & right hanging flower baskets
    const drawBasket = (cx, cy, bloomColor) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, 120);
      ctx.lineTo(cx, cy - 12);
      ctx.moveTo(cx - 18, cy + 4);
      ctx.lineTo(cx, cy - 12);
      ctx.lineTo(cx + 18, cy + 4);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy + 4, 22, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = '#8b5738';
      ctx.fill();
      ctx.stroke();

      for (const [ox, oy] of [[-12, -4], [0, -8], [12, -3], [-6, 3], [8, 4]]) {
        drawInkCircle(ctx, cx + ox, cy + oy, 7, bloomColor, INK, 1.5);
      }
    };
    drawBasket(112, 152, diff.left_basket ? '#f0c44b' : '#e05f7b');
    drawBasket(488, diff.right_basket_h ? 132 : 162, '#a974d4');

    // 5. Tiered plant stands left & right
    drawInkRect(ctx, 44, 338, 108, 12, '#6d442b', INK, 2, 3);
    drawInkRect(ctx, 64, 296, 48, 42, '#c86841', INK, 2, 3);
    // Difference: pot decorative stripe present vs missing
    if (!diff.pot_stripe) {
      drawInkRect(ctx, 64, 312, 48, 8, '#f0deb8', INK, 1.5);
    }
    for (const [fx, fy] of [[72, 282], [88, 272], [104, 282]]) {
      drawInkCircle(ctx, fx, fy, 14, '#519655', INK, 1.8);
    }

    // Right bench + watering can (Difference: spout facing left vs right)
    drawInkRect(ctx, 446, 338, 114, 12, '#6d442b', INK, 2, 3);
    ctx.save();
    ctx.translate(504, 326);
    if (diff.watering_can) {
      ctx.scale(-1, 1);
    }
    drawInkRect(ctx, -16, -12, 28, 24, '#50929a', INK, 2, 3);
    ctx.beginPath();
    ctx.moveTo(12, 2);
    ctx.lineTo(28, -10);
    ctx.lineTo(24, -14);
    ctx.lineTo(12, -4);
    ctx.closePath();
    ctx.fillStyle = '#50929a';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-16, -2, 10, Math.PI * 0.5, Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();

    // 6. Butterflies (Difference: left wing colour, right butterfly missing)
    drawButterfly(ctx, 196, 196, diff.butterfly_color ? '#53b7e8' : '#f29f38');
    if (!diff.butterfly_extra) {
      drawButterfly(ctx, 406, 204, '#f29f38');
    }

    // 7. Koi Fountain Pond
    drawInkEllipse(ctx, 300, 412, 128, 54, '#c7bfb0', INK, 2.4);
    drawInkEllipse(ctx, 300, 412, 112, 42, '#3b8298', INK, 2);

    // Fountain center pedestal & spout (Difference: water plumes higher vs lower)
    drawInkRect(ctx, 291, 366, 18, 42, '#d8d0c0', INK, 1.8);
    drawInkEllipse(ctx, 300, 366, 26, 8, '#e3dccd', INK, 1.8);
    ctx.strokeStyle = '#d7f4fc';
    ctx.lineWidth = 2.6;
    const arcTop = diff.fountain_spout ? 322 : 342;
    ctx.beginPath();
    ctx.moveTo(300, 362);
    ctx.quadraticCurveTo(278, arcTop, 266, 392);
    ctx.moveTo(300, 362);
    ctx.quadraticCurveTo(322, arcTop, 334, 392);
    ctx.stroke();

    // Lily pad & lotus blossom (Difference: blossom present vs missing)
    drawInkEllipse(ctx, 254, 408, 16, 8, '#53a358', INK, 1.6);
    if (!diff.lily_pad) {
      drawInkCircle(ctx, 254, 402, 7, '#f28fa8', INK, 1.5);
    }

    // Koi fish (Difference: 2 koi vs 1 koi)
    const drawKoi = (kx, ky, rot) => {
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(rot);
      drawInkEllipse(ctx, 0, 0, 13, 5, '#eb6b3b', INK, 1.4);
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-19, -5);
      ctx.lineTo(-19, 5);
      ctx.closePath();
      ctx.fillStyle = '#f8f0dc';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    };
    drawKoi(346, 422, 0.35);
    if (!diff.koi_fish) {
      drawKoi(324, 408, -0.2);
    }

    // 8. Foreground shrubs, botanical plaque & stepping stones
    drawInkCircle(ctx, 78, 466, 36, '#396f43', INK, 2);
    drawInkCircle(ctx, 114, 480, 28, '#4b8a51', INK, 2);
    drawInkCircle(ctx, 520, 466, 36, '#396f43', INK, 2);

    // Botanical specimen plaque (Difference: brass vs emerald plaque)
    drawInkRect(ctx, 155, 474, 6, 30, '#443528', INK, 1.6);
    drawInkRect(ctx, 136, 456, 44, 22, diff.bench_plaque ? '#4a916d' : '#dfb354', INK, 1.8, 3);

    // Stepping stones (Difference: extra foreground stone on right)
    drawInkEllipse(ctx, 266, 504, 30, 12, '#b9b1a2', INK, 1.8);
    drawInkEllipse(ctx, 344, 514, 32, 13, '#c8c0b1', INK, 1.8);
    if (diff.stepping_stone) {
      drawInkEllipse(ctx, 452, 504, 28, 12, '#b9b1a2', INK, 1.8);
    }

    drawVignette(ctx, 0.11);
  },
};
