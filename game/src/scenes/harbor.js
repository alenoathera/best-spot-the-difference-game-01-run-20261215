import {
  INK,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  drawInkCircle,
  drawInkEllipse,
  drawInkRect,
  drawVignette,
} from './palette.js';

function drawGull(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.quadraticCurveTo(-6, -8, 0, 0);
  ctx.quadraticCurveTo(6, -8, 14, 2);
  ctx.stroke();
  ctx.restore();
}

export const harborScene = {
  id: 'harbor',
  levelNumber: 2,
  name: 'Harbor Lighthouse',
  difficulty: 'Medium',
  timeLimit: 105,
  targetCount: 8,
  description: 'Coastal twilight cliffs with a striped lighthouse, moored sloop, and tidal buoys.',
  differences: [
    { id: 'sun_height', label: 'Setting sun altitude', x: 356, y: 204, r: 34 },
    { id: 'cloud_puff', label: 'Extra dusk cloud', x: 468, y: 92, r: 36 },
    { id: 'gull_count', label: 'Extra flying gull', x: 248, y: 112, r: 30 },
    { id: 'lighthouse_stripe', label: 'Lighthouse band colour', x: 136, y: 225, r: 30 },
    { id: 'beacon_beam', label: 'Lantern glass tint', x: 136, y: 107, r: 28 },
    { id: 'cottage_window', label: 'Cottage window glow', x: 248, y: 294, r: 28 },
    { id: 'weathervane_dir', label: 'Weathervane arrow', x: 237, y: 216, r: 28 },
    { id: 'distant_ship', label: 'Horizon ship missing', x: 486, y: 258, r: 32 },
    { id: 'boat_sail', label: 'Sailboat jib colour', x: 356, y: 318, r: 34 },
    { id: 'buoy_bell', label: 'Harbor buoy shifted', x: 526, y: 392, altX: 492, altY: 392, r: 28 },
    { id: 'dock_barrel', label: 'Pier rope barrel', x: 184, y: 385, r: 28 },
    { id: 'crab_rock', label: 'Tidepool sea star', x: 320, y: 492, r: 30 },
  ],

  draw(ctx, diff) {
    // 1. Twilight gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, 290);
    sky.addColorStop(0, '#274472');
    sky.addColorStop(0.55, '#647aa3');
    sky.addColorStop(1, '#efb178');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SCENE_WIDTH, 290);

    // Setting sun (Difference: sun position higher vs lower)
    const sunY = diff.sun_height ? 188 : 220;
    drawInkCircle(ctx, 356, sunY, 28, '#ffd470', '#e79e4f', 2);

    // Clouds
    const drawCloud = (cx, cy, w) => {
      ctx.save();
      ctx.fillStyle = '#f8d8be';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx - w * 0.25, cy, 14, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(cx, cy - 8, 18, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(cx + w * 0.26, cy, 13, Math.PI * 1.35, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawCloud(210, 82, 56);
    if (diff.cloud_puff) {
      drawCloud(468, 92, 54);
    }

    // Gulls
    drawGull(ctx, 292, 92, 0.9);
    drawGull(ctx, 326, 128, 0.75);
    if (!diff.gull_count) {
      drawGull(ctx, 248, 112, 1.0);
    }

    // 2. Ocean horizon & shimmering water
    const sea = ctx.createLinearGradient(0, 270, 0, SCENE_HEIGHT);
    sea.addColorStop(0, '#295f86');
    sea.addColorStop(0.5, '#1e4a6d');
    sea.addColorStop(1, '#14334d');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 270, SCENE_WIDTH, SCENE_HEIGHT - 270);

    // Sun shimmer on water
    ctx.fillStyle = 'rgba(255, 212, 112, 0.25)';
    for (let i = 0; i < 6; i++) {
      const w = 52 - i * 6;
      ctx.fillRect(356 - w / 2, 278 + i * 16, w, 5);
    }

    // Wave highlights
    ctx.strokeStyle = 'rgba(214, 236, 250, 0.36)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      const y = 310 + row * 46;
      for (let x = 220 + (row % 2) * 38; x < 570; x += 94) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 18, y - 6, x + 36, y);
        ctx.stroke();
      }
    }

    // Distant horizon silhouette ship (Difference: present vs missing)
    if (!diff.distant_ship) {
      ctx.save();
      ctx.fillStyle = '#20314a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(464, 266);
      ctx.lineTo(508, 266);
      ctx.lineTo(500, 274);
      ctx.lineTo(470, 274);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(486, 266);
      ctx.lineTo(486, 240);
      ctx.lineTo(501, 261);
      ctx.lineTo(486, 261);
      ctx.fillStyle = '#ede3cf';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Rocky headland cliff on the left
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.lineTo(195, 292);
    ctx.lineTo(295, 326);
    ctx.lineTo(265, 368);
    ctx.lineTo(130, 410);
    ctx.lineTo(0, 422);
    ctx.closePath();
    ctx.fillStyle = '#5f6770';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Grass top on cliff
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.lineTo(195, 292);
    ctx.lineTo(295, 326);
    ctx.lineTo(286, 336);
    ctx.lineTo(185, 306);
    ctx.lineTo(0, 305);
    ctx.closePath();
    ctx.fillStyle = '#4e7c4d';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Striped Lighthouse
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(108, 296);
    ctx.lineTo(118, 126);
    ctx.lineTo(154, 126);
    ctx.lineTo(164, 296);
    ctx.closePath();
    ctx.fillStyle = '#f5efe0';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Stripes (Difference: middle band crimson vs deep navy)
    const bandColor = diff.lighthouse_stripe ? '#2f537a' : '#c6463b';
    const drawStripe = (yTop, yBot, wTop, wBot, color) => {
      ctx.beginPath();
      ctx.moveTo(136 - wTop, yTop);
      ctx.lineTo(136 + wTop, yTop);
      ctx.lineTo(136 + wBot, yBot);
      ctx.lineTo(136 - wBot, yBot);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    };
    drawStripe(154, 184, 19, 21, '#c6463b');
    drawStripe(210, 240, 23, 25, bandColor);
    drawStripe(262, 290, 26, 28, '#c6463b');

    // Lighthouse door & gallery
    drawInkRect(ctx, 127, 266, 18, 30, '#4f3524', INK, 1.8, 4);
    drawInkRect(ctx, 108, 120, 56, 8, '#343c47', INK, 2, 2);

    // Lantern room (Difference: warm yellow glow vs cool cyan glow)
    const lanternGlass = diff.beacon_beam ? '#7fd8e8' : '#ffe272';
    drawInkRect(ctx, 120, 94, 32, 26, lanternGlass, INK, 2, 2);
    ctx.beginPath();
    ctx.moveTo(116, 94);
    ctx.lineTo(136, 72);
    ctx.lineTo(156, 94);
    ctx.closePath();
    ctx.fillStyle = '#c6463b';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // 5. Keeper's Cottage beside lighthouse
    drawInkRect(ctx, 194, 268, 86, 52, '#eadec8', INK, 2.2, 2);
    ctx.beginPath();
    ctx.moveTo(186, 268);
    ctx.lineTo(237, 234);
    ctx.lineTo(288, 268);
    ctx.closePath();
    ctx.fillStyle = '#8b4338';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Chimney
    drawInkRect(ctx, 206, 236, 14, 22, '#694d42', INK, 1.8);
    // Cottage door & window (Difference: window lit amber vs dark blue)
    drawInkRect(ctx, 208, 286, 18, 34, '#563928', INK, 1.8, 2);
    const winFill = diff.cottage_window ? '#273a59' : '#f8cb63';
    drawInkRect(ctx, 236, 284, 24, 20, winFill, INK, 1.8, 2);
    ctx.beginPath();
    ctx.moveTo(248, 284);
    ctx.lineTo(248, 304);
    ctx.moveTo(236, 294);
    ctx.lineTo(260, 294);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Weathervane on cottage roof peak (Difference: arrow pointing left vs right)
    ctx.save();
    ctx.translate(237, 234);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();
    const dir = diff.weathervane_dir ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14 * dir, -18);
    ctx.lineTo(6 * dir, -22);
    ctx.lineTo(6 * dir, -14);
    ctx.closePath();
    ctx.fillStyle = '#e0ad42';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. Wooden Pier on lower left
    drawInkRect(ctx, 0, 398, 248, 16, '#8c5d3c', INK, 2.2, 2);
    for (const px of [34, 96, 158, 220]) {
      drawInkRect(ctx, px, 414, 14, 72, '#613e26', INK, 2);
    }
    // Pier lantern post
    drawInkRect(ctx, 56, 342, 8, 56, '#393f47', INK, 1.8);
    drawInkCircle(ctx, 60, 336, 9, '#ffd86b', INK, 1.8);

    // Difference: Pier barrel present vs missing
    if (!diff.dock_barrel) {
      drawInkRect(ctx, 170, 368, 28, 34, '#9a6034', INK, 2, 6);
      ctx.beginPath();
      ctx.moveTo(170, 378);
      ctx.lineTo(198, 378);
      ctx.moveTo(170, 392);
      ctx.lineTo(198, 392);
      ctx.strokeStyle = '#3b2b20';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 7. Moored Sailboat
    ctx.save();
    // Hull
    ctx.beginPath();
    ctx.moveTo(316, 358);
    ctx.lineTo(448, 358);
    ctx.lineTo(426, 386);
    ctx.lineTo(334, 386);
    ctx.closePath();
    ctx.fillStyle = '#d84f3f';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawInkRect(ctx, 326, 353, 110, 7, '#f2ead7', INK, 1.6, 2);

    // Mast & sails (Difference: jib sail teal vs cream)
    ctx.strokeStyle = '#4f3524';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(378, 353);
    ctx.lineTo(378, 252);
    ctx.stroke();

    // Mainsail
    ctx.beginPath();
    ctx.moveTo(380, 260);
    ctx.lineTo(380, 344);
    ctx.lineTo(438, 344);
    ctx.closePath();
    ctx.fillStyle = '#faf3e3';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Jib sail
    ctx.beginPath();
    ctx.moveTo(375, 268);
    ctx.lineTo(375, 344);
    ctx.lineTo(324, 348);
    ctx.closePath();
    ctx.fillStyle = diff.boat_sail ? '#4a9b95' : '#f2d072';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // 8. Floating Harbor Buoy (Difference: shifted left/right)
    const buoyX = diff.buoy_bell ? 492 : 526;
    ctx.save();
    ctx.translate(buoyX, 396);
    drawInkEllipse(ctx, 0, 12, 22, 7, '#c74437', INK, 2);
    ctx.beginPath();
    ctx.moveTo(-12, 10);
    ctx.lineTo(-6, -18);
    ctx.lineTo(6, -18);
    ctx.lineTo(12, 10);
    ctx.closePath();
    ctx.fillStyle = '#f2efe4';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawInkCircle(ctx, 0, -22, 5, '#ffd86b', INK, 1.6);
    ctx.restore();

    // 9. Foreground rocky shoal + sea star
    ctx.beginPath();
    ctx.moveTo(228, 560);
    ctx.lineTo(254, 488);
    ctx.lineTo(328, 466);
    ctx.lineTo(426, 484);
    ctx.lineTo(465, 560);
    ctx.closePath();
    ctx.fillStyle = '#535c66';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Tidepool sea star (Difference: orange sea star present vs missing)
    if (!diff.crab_rock) {
      ctx.save();
      ctx.translate(320, 492);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 15 : 6;
        const a = (i * Math.PI) / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#e56f45';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    drawVignette(ctx, 0.13);
  },
};
