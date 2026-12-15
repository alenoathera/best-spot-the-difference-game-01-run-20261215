import {
  INK,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  drawBook,
  drawFivePointStar,
  drawInkCircle,
  drawInkEllipse,
  drawInkRect,
  drawVignette,
} from './palette.js';

export const observatoryScene = {
  id: 'observatory',
  levelNumber: 4,
  name: "Astronomer's Observatory",
  difficulty: 'Master',
  timeLimit: 135,
  targetCount: 12,
  description: 'A midnight domed study of brass telescopes, celestial charts, and spinning orreries.',
  differences: [
    { id: 'planet_ring', label: 'Ringed planet tilt', x: 300, y: 112, r: 30 },
    { id: 'constellation_star', label: 'Extra bright star', x: 354, y: 148, r: 26 },
    { id: 'dome_rivets', label: 'Dome rib rivets', x: 144, y: 124, r: 30 },
    { id: 'owl_perch', label: 'Perched barn owl', x: 468, y: 140, r: 30 },
    { id: 'telescope_band', label: 'Telescope brass collar', x: 244, y: 244, r: 30 },
    { id: 'telescope_lens', label: 'Eyepiece cap tint', x: 164, y: 298, r: 28 },
    { id: 'chart_pin', label: 'Star chart tack colour', x: 458, y: 232, r: 22 },
    { id: 'chart_orbit', label: 'Chart orbit rings', x: 504, y: 262, r: 28 },
    { id: 'orrery_moon', label: 'Orrery orbiting planet', x: 434, y: 312, altX: 384, altY: 326, r: 26 },
    { id: 'candle_flame', label: 'Desk candle missing', x: 92, y: 352, r: 24 },
    { id: 'atlas_spine', label: 'Star atlas spine colour', x: 63, y: 231, r: 28 },
    { id: 'astrolabe_shift', label: 'Desk astrolabe shifted', x: 154, y: 362, altX: 180, altY: 362, r: 24 },
    { id: 'zodiac_center', label: 'Floor medallion star', x: 300, y: 492, r: 34 },
    { id: 'stair_baluster', label: 'Ladder rung count', x: 552, y: 375, r: 32 },
  ],

  draw(ctx, diff) {
    // 1. Observatory interior curved dome
    const wall = ctx.createLinearGradient(0, 0, 0, 430);
    wall.addColorStop(0, '#182138');
    wall.addColorStop(0.65, '#253352');
    wall.addColorStop(1, '#313d5e');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, SCENE_WIDTH, 430);

    // Dome ribs
    ctx.strokeStyle = '#3f4f73';
    ctx.lineWidth = 4;
    for (const rx of [90, 175, 425, 510]) {
      ctx.beginPath();
      ctx.moveTo(300, -10);
      ctx.quadraticCurveTo(rx, 150, rx < 300 ? rx - 30 : rx + 30, 420);
      ctx.stroke();
    }

    // Difference: Dome rivets present vs absent on left rib
    if (!diff.dome_rivets) {
      for (const [rx, ry] of [[156, 102], [142, 128], [130, 154]]) {
        drawInkCircle(ctx, rx, ry, 3.5, '#d7a948', INK, 1.2);
      }
    }

    // 2. Dome slit revealing starry midnight sky
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(222, 240);
    ctx.lineTo(234, 64);
    ctx.arc(300, 64, 66, Math.PI, 0, false);
    ctx.lineTo(378, 240);
    ctx.closePath();
    const sky = ctx.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, '#070b18');
    sky.addColorStop(1, '#182c54');
    ctx.fillStyle = sky;
    ctx.fill();
    ctx.clip();

    // Background stars
    const stars = [[254, 72], [338, 66], [268, 162], [326, 182], [250, 122]];
    for (const [sx, sy] of stars) {
      drawFivePointStar(ctx, sx, sy, 4, 1.8, '#fff2bc', null, 0);
    }
    // Difference: extra bright star
    if (diff.constellation_star) {
      drawFivePointStar(ctx, 354, 148, 7, 3, '#ffe072', INK, 1);
    }

    // Ringed planet (Difference: ring tilt angle reversed)
    ctx.save();
    ctx.translate(300, 112);
    drawInkCircle(ctx, 0, 0, 16, '#e5b777', INK, 1.8);
    ctx.rotate(diff.planet_ring ? -0.45 : 0.42);
    ctx.beginPath();
    ctx.ellipse(0, 0, 29, 7, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#f6df9d';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Dome slit frame
    ctx.beginPath();
    ctx.moveTo(222, 240);
    ctx.lineTo(234, 64);
    ctx.arc(300, 64, 66, Math.PI, 0, false);
    ctx.lineTo(378, 240);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // 3. Stone balcony floor & zodiac inlay
    const floor = ctx.createLinearGradient(0, 420, 0, SCENE_HEIGHT);
    floor.addColorStop(0, '#444b5e');
    floor.addColorStop(1, '#2b303e');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 420, SCENE_WIDTH, SCENE_HEIGHT - 420);
    drawInkRect(ctx, 0, 412, SCENE_WIDTH, 10, '#6a5b4a', INK, 2);

    // Zodiac floor medallion (Difference: center gold star vs crescent)
    drawInkEllipse(ctx, 300, 492, 92, 34, '#363c4d', '#c59843', 2.4);
    drawInkEllipse(ctx, 300, 492, 62, 22, '#282d3b', '#c59843', 1.6);
    if (diff.zodiac_center) {
      drawInkCircle(ctx, 300, 492, 12, '#e3b857', INK, 1.6);
    } else {
      drawFivePointStar(ctx, 300, 492, 16, 7, '#e3b857', INK, 1.5);
    }

    // 4. Perched owl on right dome beam (Difference: owl present vs missing)
    drawInkRect(ctx, 434, 160, 74, 10, '#6c4830', INK, 2, 2);
    if (!diff.owl_perch) {
      ctx.save();
      ctx.translate(468, 140);
      drawInkEllipse(ctx, 0, 4, 13, 17, '#c7b8a3', INK, 1.8);
      drawInkCircle(ctx, 0, -10, 10, '#ddd2bf', INK, 1.8);
      drawInkCircle(ctx, -4, -11, 2.5, '#f0b840', INK, 1);
      drawInkCircle(ctx, 4, -11, 2.5, '#f0b840', INK, 1);
      ctx.restore();
    }

    // 5. Left star-atlas bookcase
    drawInkRect(ctx, 26, 200, 88, 122, '#4f3322', INK, 2.2, 3);
    drawInkRect(ctx, 34, 256, 72, 8, '#6a442d', INK, 1.6);
    drawBook(ctx, 38, 208, 14, 48, '#3d6386', '#f2cf78');
    // Difference: spine colour crimson vs emerald
    drawBook(ctx, 55, 206, 16, 50, diff.atlas_spine ? '#458460' : '#a83e3b', '#f2cf78');
    drawBook(ctx, 73, 212, 15, 44, '#7d5385', '#f2cf78');
    drawBook(ctx, 38, 268, 15, 46, '#9e6234', '#f2cf78');
    drawBook(ctx, 56, 268, 16, 46, '#396b67', '#f2cf78');

    // 6. Central Brass Telescope on Tripod
    // Tripod legs
    ctx.strokeStyle = '#5c3b26';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(246, 286);
    ctx.lineTo(192, 438);
    ctx.moveTo(246, 286);
    ctx.lineTo(246, 446);
    ctx.moveTo(246, 286);
    ctx.lineTo(304, 438);
    ctx.stroke();

    // Brass tube
    ctx.save();
    ctx.translate(232, 252);
    ctx.rotate(-0.58);
    drawInkRect(ctx, -72, -14, 154, 28, '#d4a345', INK, 2.2, 4);
    // Difference: middle collar silver vs dark bronze
    drawInkRect(ctx, 2, -16, 18, 32, diff.telescope_band ? '#98a9ba' : '#855825', INK, 2, 2);
    drawInkRect(ctx, 78, -18, 14, 36, '#e8bf68', INK, 2, 2);
    // Eyepiece end (Difference: eyepiece colour teal vs crimson)
    drawInkRect(ctx, -88, -8, 18, 16, diff.telescope_lens ? '#3d8f92' : '#a83e3b', INK, 2, 2);
    ctx.restore();
    drawInkCircle(ctx, 246, 286, 9, '#b88635', INK, 2);

    // 7. Pinned Star Chart Board on right
    drawInkRect(ctx, 438, 214, 118, 84, '#6e492f', INK, 2.2, 4);
    drawInkRect(ctx, 446, 222, 102, 68, '#efe3c6', INK, 1.8, 2);
    // Chart tack (Difference: red tack vs blue tack)
    drawInkCircle(ctx, 458, 232, 5, diff.chart_pin ? '#3d7ec2' : '#cc4640', INK, 1.5);
    // Orbit rings (Difference: 2 rings vs 3 rings)
    ctx.strokeStyle = '#4e5d7a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(504, 262, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(504, 262, 20, 0, Math.PI * 2);
    ctx.stroke();
    if (diff.chart_orbit) {
      ctx.beginPath();
      ctx.arc(504, 262, 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 8. Pedestal Orrery on right-center
    drawInkRect(ctx, 386, 360, 48, 66, '#5c3c28', INK, 2, 3);
    drawInkRect(ctx, 380, 352, 60, 10, '#784f34', INK, 2, 2);
    ctx.strokeStyle = '#d4a345';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(410, 352);
    ctx.lineTo(410, 318);
    ctx.moveTo(382, 326);
    ctx.lineTo(436, 312);
    ctx.stroke();
    drawInkCircle(ctx, 410, 318, 9, '#ffd35c', INK, 1.8);
    // Difference: orbiting planet on left vs right arm
    drawInkCircle(ctx, diff.orrery_moon ? 384 : 434, diff.orrery_moon ? 326 : 312, 6, '#5ea5d4', INK, 1.6);

    // 9. Astronomer's Desk on left
    drawInkRect(ctx, 72, 376, 134, 16, '#6e452b', INK, 2.2, 3);
    drawInkRect(ctx, 84, 392, 16, 54, '#54331f', INK, 2);
    drawInkRect(ctx, 178, 392, 16, 54, '#54331f', INK, 2);

    // Candle on desk (Difference: candle flame & holder present vs missing)
    if (!diff.candle_flame) {
      drawInkRect(ctx, 86, 348, 12, 28, '#f4ebd4', INK, 1.8, 2);
      drawInkEllipse(ctx, 92, 338, 4, 8, '#ffcf56', INK, 1.4);
    }

    // Desk astrolabe (Difference: shifted left/right)
    const astroX = diff.astrolabe_shift ? 180 : 154;
    drawInkCircle(ctx, astroX, 362, 13, '#d7a948', INK, 1.8);
    drawInkCircle(ctx, astroX, 362, 7, '#28334c', INK, 1.4);

    // 10. Rolling library ladder on far right (Difference: 4 rungs vs 5 rungs)
    ctx.strokeStyle = '#734b30';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(526, 444);
    ctx.lineTo(548, 306);
    ctx.moveTo(560, 444);
    ctx.lineTo(576, 306);
    ctx.stroke();
    const rungYs = diff.stair_baluster ? [330, 356, 382, 408, 430] : [336, 368, 400, 430];
    for (const ry of rungYs) {
      const t = (ry - 306) / (444 - 306);
      const lx = 548 - t * (548 - 526);
      const rx = 576 - t * (576 - 560);
      ctx.beginPath();
      ctx.moveTo(lx, ry);
      ctx.lineTo(rx, ry);
      ctx.stroke();
    }

    drawVignette(ctx, 0.16);
  },
};
