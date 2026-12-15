import {
  INK,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  drawBook,
  drawGear,
  drawInkCircle,
  drawInkEllipse,
  drawInkRect,
  drawVignette,
  roundRectPath,
} from './palette.js';

export const parlorScene = {
  id: 'parlor',
  levelNumber: 1,
  name: "Clockmaker's Parlor",
  difficulty: 'Easy',
  timeLimit: 90,
  targetCount: 6,
  description: 'A warm brass workshop filled with pendulums, gears, books, and evening tea.',
  differences: [
    { id: 'moon_phase', label: 'Crescent moon direction', x: 328, y: 120, r: 30 },
    { id: 'clock_hands', label: 'Grandfather clock time', x: 108, y: 152, r: 32 },
    { id: 'pendulum_bob', label: 'Pendulum swing position', x: 108, y: 274, r: 32 },
    { id: 'lamp_shade', label: 'Pendant lamp colour', x: 242, y: 92, r: 32 },
    { id: 'book_missing', label: 'Shelf book missing', x: 486, y: 128, r: 30 },
    { id: 'fern_leaf', label: 'Extra fern frond', x: 536, y: 98, r: 30 },
    { id: 'gear_teeth', label: 'Wall brass gear size', x: 204, y: 205, r: 30 },
    { id: 'teacup_color', label: 'Teacup glaze swap', x: 432, y: 318, r: 28 },
    { id: 'loupe_pos', label: 'Bench loupe shifted', x: 262, y: 322, altX: 296, altY: 322, r: 28 },
    { id: 'rug_stripes', label: 'Rug border diamonds', x: 315, y: 492, r: 38 },
  ],

  draw(ctx, diff) {
    // 1. Warm panelled wallpaper & wainscoting
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 385);
    wallGrad.addColorStop(0, '#5a3b2c');
    wallGrad.addColorStop(1, '#7c533b');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, SCENE_WIDTH, 385);

    ctx.strokeStyle = 'rgba(42, 24, 16, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 30; x < SCENE_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 315);
      ctx.stroke();
    }

    // Wainscoting
    drawInkRect(ctx, 0, 315, SCENE_WIDTH, 70, '#442b1f', INK, 2);
    for (let x = 18; x < SCENE_WIDTH; x += 72) {
      drawInkRect(ctx, x, 325, 56, 50, '#523425', '#2a1a12', 1.5, 4);
    }

    // Wooden floorboards
    const floorGrad = ctx.createLinearGradient(0, 385, 0, SCENE_HEIGHT);
    floorGrad.addColorStop(0, '#8d5b3a');
    floorGrad.addColorStop(1, '#663e24');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 385, SCENE_WIDTH, SCENE_HEIGHT - 385);
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 1.6;
    for (let y = 415; y < SCENE_HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(SCENE_WIDTH, y);
      ctx.stroke();
    }

    // 2. Arched window with night sky & crescent moon
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(270, 260);
    ctx.lineTo(270, 128);
    ctx.arc(330, 128, 60, Math.PI, 0, false);
    ctx.lineTo(390, 260);
    ctx.closePath();
    const skyGrad = ctx.createLinearGradient(0, 68, 0, 260);
    skyGrad.addColorStop(0, '#162442');
    skyGrad.addColorStop(1, '#2b4776');
    ctx.fillStyle = skyGrad;
    ctx.fill();
    ctx.clip();

    // Distant rooftops
    ctx.fillStyle = '#1b273c';
    ctx.fillRect(268, 212, 42, 50);
    ctx.beginPath();
    ctx.moveTo(266, 212);
    ctx.lineTo(289, 188);
    ctx.lineTo(312, 212);
    ctx.fill();
    ctx.fillRect(318, 200, 38, 62);
    ctx.fillRect(360, 218, 34, 44);
    ctx.fillStyle = '#f6cb64';
    ctx.fillRect(327, 215, 7, 10);
    ctx.fillRect(341, 215, 7, 10);

    // Stars
    const starPts = [[295, 105], [364, 108], [306, 152], [358, 162], [344, 92]];
    ctx.fillStyle = '#fff5c8';
    for (const [sx, sy] of starPts) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Difference: crescent moon facing right vs left
    const moonX = 328;
    const moonY = 120;
    ctx.fillStyle = '#fde28a';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d3258';
    ctx.beginPath();
    ctx.arc(diff.moon_phase ? moonX - 6 : moonX + 6, moonY - 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Window frame & mullions
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(270, 260);
    ctx.lineTo(270, 128);
    ctx.arc(330, 128, 60, Math.PI, 0, false);
    ctx.lineTo(390, 260);
    ctx.closePath();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(330, 68);
    ctx.lineTo(330, 260);
    ctx.moveTo(270, 178);
    ctx.lineTo(390, 178);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    drawInkRect(ctx, 260, 258, 140, 12, '#492e20', INK, 2, 3);

    // 3. Hanging pendant lamp (Difference: shade colour teal vs crimson)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(242, 0);
    ctx.lineTo(242, 74);
    ctx.stroke();

    const lampFill = diff.lamp_shade ? '#b64642' : '#3a867e';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(222, 74);
    ctx.lineTo(262, 74);
    ctx.lineTo(276, 106);
    ctx.lineTo(208, 106);
    ctx.closePath();
    ctx.fillStyle = lampFill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawInkCircle(ctx, 242, 108, 8, '#ffe999', INK, 1.5);
    ctx.restore();

    // Soft light cone
    const cone = ctx.createRadialGradient(242, 114, 6, 242, 220, 150);
    cone.addColorStop(0, 'rgba(255, 232, 145, 0.24)');
    cone.addColorStop(1, 'rgba(255, 232, 145, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(212, 106);
    ctx.lineTo(272, 106);
    ctx.lineTo(340, 325);
    ctx.lineTo(145, 325);
    ctx.closePath();
    ctx.fill();

    // 4. Grandfather Clock on the left
    drawInkRect(ctx, 64, 92, 88, 308, '#4e2f1f', INK, 2.5, 8);
    drawInkRect(ctx, 56, 82, 104, 16, '#653e29', INK, 2, 4);
    drawInkRect(ctx, 58, 392, 100, 18, '#3f2417', INK, 2, 3);
    // Clock dial
    drawInkCircle(ctx, 108, 152, 31, '#f4ebd4', INK, 2.2);
    drawInkCircle(ctx, 108, 152, 25, '#faf4e6', '#b89448', 1.4);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(108 + Math.cos(a) * 20, 152 + Math.sin(a) * 20);
      ctx.lineTo(108 + Math.cos(a) * 24, 152 + Math.sin(a) * 24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // Difference: Clock hands 10:10 vs 02:40
    ctx.save();
    ctx.translate(108, 152);
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    if (diff.clock_hands) {
      ctx.lineTo(14, -7);
    } else {
      ctx.lineTo(-13, -8);
    }
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    if (diff.clock_hands) {
      ctx.lineTo(-12, 16);
    } else {
      ctx.lineTo(16, -12);
    }
    ctx.stroke();
    drawInkCircle(ctx, 0, 0, 3, '#c89232', INK, 1.2);
    ctx.restore();

    // Pendulum glass cabinet (Difference: pendulum angle left vs right)
    drawInkRect(ctx, 78, 202, 60, 165, '#251a14', INK, 2, 4);
    ctx.save();
    ctx.translate(108, 208);
    const pendAngle = diff.pendulum_bob ? 0.25 : -0.24;
    ctx.rotate(pendAngle);
    ctx.strokeStyle = '#d8b058';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 68);
    ctx.stroke();
    drawInkCircle(ctx, 0, 74, 12, '#e2b755', INK, 2);
    ctx.restore();

    // 5. Wall Brass Gears (Difference: outer gear size / teeth)
    drawGear(ctx, 204, 205, diff.gear_teeth ? 27 : 20, 6, diff.gear_teeth ? 10 : 7, '#d8a642', 0.2);
    drawGear(ctx, 178, 232, 14, 4, 6, '#b88234', 0.5);

    // 6. Wall Bookshelf on right
    drawInkRect(ctx, 418, 154, 154, 14, '#5a3622', INK, 2, 3);
    drawInkRect(ctx, 434, 168, 12, 14, '#3e2415', INK, 1.6);
    drawInkRect(ctx, 540, 168, 12, 14, '#3e2415', INK, 1.6);

    drawBook(ctx, 424, 96, 18, 58, '#8c3b36', '#e6c373');
    drawBook(ctx, 443, 102, 16, 52, '#3a685b', '#e6c373');
    drawBook(ctx, 460, 94, 17, 60, '#3e5378', '#e6c373');
    // Difference: crimson slim book missing on shelf
    if (!diff.book_missing) {
      drawBook(ctx, 478, 100, 16, 54, '#c77a38', '#f5dfa0');
    }
    drawBook(ctx, 496, 104, 18, 50, '#6a4a78', '#e6c373', 0.12);

    // Potted fern on right end of shelf (Difference: extra tall frond)
    drawInkRect(ctx, 520, 122, 32, 32, '#b95f3c', INK, 2, 3);
    drawInkRect(ctx, 516, 117, 40, 8, '#ce7049', INK, 2, 3);
    const frondAngles = [-0.85, -0.35, 0.25, 0.8];
    for (const a of frondAngles) {
      ctx.save();
      ctx.translate(536, 118);
      ctx.rotate(a);
      drawInkEllipse(ctx, 0, -20, 6, 18, '#4a8d52', INK, 1.6);
      ctx.restore();
    }
    if (diff.fern_leaf) {
      ctx.save();
      ctx.translate(536, 118);
      ctx.rotate(-0.08);
      drawInkEllipse(ctx, 0, -28, 6.5, 22, '#62b368', INK, 1.6);
      ctx.restore();
    }

    // 7. Clockmaker's Workbench
    drawInkRect(ctx, 182, 336, 332, 22, '#6f4228', INK, 2.2, 4);
    drawInkRect(ctx, 196, 358, 18, 86, '#56321e', INK, 2);
    drawInkRect(ctx, 482, 358, 18, 86, '#56321e', INK, 2);
    drawInkRect(ctx, 214, 358, 268, 30, '#5e3721', INK, 2);
    drawInkCircle(ctx, 275, 373, 4, '#d8a642', INK, 1.4);
    drawInkCircle(ctx, 415, 373, 4, '#d8a642', INK, 1.4);

    // Workbench mat & gears
    drawInkRect(ctx, 224, 328, 130, 8, '#365b4c', INK, 1.6, 2);
    drawGear(ctx, 328, 324, 12, 4, 6, '#e0b44e', 0.1);

    // Difference: Magnifying loupe shifted left/right on mat
    const loupeX = diff.loupe_pos ? 296 : 262;
    ctx.save();
    ctx.translate(loupeX, 322);
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(9, 6);
    ctx.lineTo(20, 15);
    ctx.stroke();
    drawInkCircle(ctx, 0, 0, 11, '#cde7f2', '#d2a03c', 2.4);
    ctx.restore();

    // Open ledger on bench
    drawInkRect(ctx, 366, 324, 36, 12, '#efe3c6', INK, 1.6, 2);
    ctx.beginPath();
    ctx.moveTo(384, 324);
    ctx.lineTo(384, 336);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Teacup & saucer (Difference: glaze colour porcelain blue vs terracotta red)
    drawInkEllipse(ctx, 432, 333, 20, 5, '#e8dfd0', INK, 1.8);
    const cupColor = diff.teacup_color ? '#c44d3e' : '#4a7ea8';
    drawInkRect(ctx, 419, 314, 24, 18, cupColor, INK, 1.8, 5);
    ctx.beginPath();
    ctx.arc(444, 323, 5, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wooden stool under bench
    drawInkRect(ctx, 318, 404, 66, 12, '#7b4b2f', INK, 2, 4);
    drawInkRect(ctx, 326, 416, 10, 42, '#5c3721', INK, 1.8);
    drawInkRect(ctx, 366, 416, 10, 42, '#5c3721', INK, 1.8);

    // 8. Patterned Persian Rug on floor (Difference: center diamond count 3 vs 4)
    ctx.save();
    roundRectPath(ctx, 162, 456, 306, 78, 8);
    ctx.fillStyle = '#8b2f2d';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawInkRect(ctx, 174, 466, 282, 58, '#a74238', '#e2c074', 2, 4);

    const diamondXs = diff.rug_stripes ? [225, 285, 345, 405] : [240, 315, 390];
    for (const dx of diamondXs) {
      ctx.beginPath();
      ctx.moveTo(dx, 478);
      ctx.lineTo(dx + 18, 495);
      ctx.lineTo(dx, 512);
      ctx.lineTo(dx - 18, 495);
      ctx.closePath();
      ctx.fillStyle = '#e7c676';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();

    drawVignette(ctx, 0.14);
  },
};
