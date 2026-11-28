import type { StickerId } from '../../core/EventBus';
import { makeCanvas } from './canvasHelper';

/** Soft warm radial glow for lantern, sunbeams, sparkles, and X-Ray torch light */
export function drawGlowCanvas(colorHex = '#FFE7A3', size = 256): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(size, size);
  const r = size / 2;
  const g = ctx.createRadialGradient(r, r, r * 0.04, r, r, r);
  g.addColorStop(0, colorHex);
  g.addColorStop(0.35, colorHex + '99');
  g.addColorStop(0.7, colorHex + '28');
  g.addColorStop(1, colorHex + '00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

/** Hand-crafted Brass & Warm Carved Wood Explorer's Magnifying Glass */
export function drawMagnifyingGlassCanvas(radius = 126): HTMLCanvasElement {
  const size = radius * 3.8;
  const [c, ctx] = makeCanvas(size, size);
  const cx = size * 0.42;
  const cy = size * 0.42;

  const halo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.24);
  halo.addColorStop(0, 'rgba(255, 224, 138, 0.0)');
  halo.addColorStop(0.52, 'rgba(255, 220, 128, 0.34)');
  halo.addColorStop(1, 'rgba(255, 210, 110, 0.0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI * 0.24);

  const collarGrad = ctx.createLinearGradient(radius - 2, -16, radius + 34, 16);
  collarGrad.addColorStop(0, '#9e7232');
  collarGrad.addColorStop(0.45, '#f6d88c');
  collarGrad.addColorStop(1, '#78501f');
  ctx.fillStyle = collarGrad;
  ctx.beginPath();
  ctx.roundRect(radius - 4, -14, 34, 28, 6);
  ctx.fill();
  ctx.strokeStyle = '#5a3a14';
  ctx.lineWidth = 2;
  ctx.stroke();

  const handleGrad = ctx.createLinearGradient(radius + 26, -22, radius + 26, 22);
  handleGrad.addColorStop(0, '#a86e3c');
  handleGrad.addColorStop(0.35, '#865229');
  handleGrad.addColorStop(0.75, '#593317');
  handleGrad.addColorStop(1, '#3c200d');
  ctx.fillStyle = handleGrad;
  ctx.beginPath();
  ctx.moveTo(radius + 26, -12);
  ctx.bezierCurveTo(radius + 78, -18, radius + 135, -24, radius + 162, -15);
  ctx.arc(radius + 162, 0, 15, -Math.PI / 2, Math.PI / 2);
  ctx.bezierCurveTo(radius + 135, 24, radius + 78, 18, radius + 26, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b1e0c';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 222, 178, 0.26)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(radius + 36, -6);
  ctx.quadraticCurveTo(radius + 100, -11, radius + 150, -7);
  ctx.stroke();

  ctx.fillStyle = collarGrad;
  ctx.beginPath();
  ctx.arc(radius + 170, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const glassRim = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
  glassRim.addColorStop(0, 'rgba(255, 248, 224, 0.0)');
  glassRim.addColorStop(0.84, 'rgba(255, 240, 195, 0.08)');
  glassRim.addColorStop(1, 'rgba(255, 225, 145, 0.26)');
  ctx.fillStyle = glassRim;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 245, 0.42)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.84, Math.PI * 1.08, Math.PI * 1.44);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 245, 0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.88, Math.PI * 0.14, Math.PI * 0.34);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  const brassGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  brassGrad.addColorStop(0, '#fae09b');
  brassGrad.addColorStop(0.28, '#c7923f');
  brassGrad.addColorStop(0.55, '#f6da91');
  brassGrad.addColorStop(0.82, '#8b5e22');
  brassGrad.addColorStop(1, '#d8aa58');
  ctx.strokeStyle = brassGrad;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#533512';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  return c;
}

/** Glowing Golden Starlight Shard */
export function drawStarlightShardCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  const glow = ctx.createRadialGradient(48, 48, 4, 48, 48, 44);
  glow.addColorStop(0, 'rgba(255, 253, 224, 1)');
  glow.addColorStop(0.32, 'rgba(255, 222, 118, 0.85)');
  glow.addColorStop(0.7, 'rgba(255, 194, 72, 0.22)');
  glow.addColorStop(1, 'rgba(255, 180, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 96, 96);

  ctx.fillStyle = '#fffdf0';
  ctx.beginPath();
  ctx.moveTo(48, 14);
  ctx.quadraticCurveTo(52, 44, 82, 48);
  ctx.quadraticCurveTo(52, 52, 48, 82);
  ctx.quadraticCurveTo(44, 52, 14, 48);
  ctx.quadraticCurveTo(44, 44, 48, 14);
  ctx.closePath();
  ctx.fill();
  return c;
}

/** Diegetic stitched leather Explorer's Field Guide icon */
export function drawLeatherBookCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(92, 92);
  ctx.save();
  ctx.translate(46, 46);
  ctx.rotate(-0.08);

  ctx.fillStyle = 'rgba(18, 28, 14, 0.38)';
  ctx.beginPath();
  ctx.roundRect(-28, -32, 60, 70, 9);
  ctx.fill();

  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath();
  ctx.roundRect(-22, -33, 52, 66, 6);
  ctx.fill();

  const lg = ctx.createLinearGradient(-30, -34, 24, 34);
  lg.addColorStop(0, '#a87143');
  lg.addColorStop(0.5, '#7e4e29');
  lg.addColorStop(1, '#583318');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.roundRect(-30, -35, 54, 70, 8);
  ctx.fill();
  ctx.strokeStyle = '#3f220e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = '#f2d394';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(-22, -28, 39, 56);
  ctx.setLineDash([]);

  ctx.fillStyle = '#f6d58e';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 7, 15, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c89646';
  ctx.beginPath();
  ctx.roundRect(14, -8, 15, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#533512';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Carved wooden medallion slot for progress HUD */
export function drawWoodenMedallionCanvas(lit: boolean): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(76, 76);
  const cx = 38;
  const cy = 38;

  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 38);
    glow.addColorStop(0, 'rgba(255, 224, 128, 0.85)');
    glow.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 76, 76);
  }

  const bg = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 26);
  if (lit) {
    bg.addColorStop(0, '#ffe8a1');
    bg.addColorStop(0.65, '#d59c44');
    bg.addColorStop(1, '#8c5c20');
  } else {
    bg.addColorStop(0, '#8d6c4c');
    bg.addColorStop(0.7, '#644830');
    bg.addColorStop(1, '#432e1d');
  }
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = lit ? '#fff2c2' : '#3a2616';
  ctx.lineWidth = 3;
  ctx.stroke();

  return c;
}

/** Creative nature stickers for Living Field Guide decoration */
export function drawStickerCanvas(id: StickerId): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.save();
  ctx.translate(64, 64);

  if (id === 'flower_crown') {
    ctx.strokeStyle = '#4e7d34';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 6, 44, 16, 0, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    const pts: [number, number, string][] = [
      [-34, 4, '#fffdf4'],
      [-18, -6, '#ffe57f'],
      [0, -10, '#fffdf4'],
      [18, -6, '#ffd2d9'],
      [34, 4, '#fffdf4'],
    ];
    for (const [fx, fy, petal] of pts) {
      ctx.fillStyle = petal;
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 5, 3.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f3a830';
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'leaf_hat') {
    const g = ctx.createLinearGradient(-34, -22, 34, 20);
    g.addColorStop(0, '#8dcf58');
    g.addColorStop(0.55, '#4c8e35');
    g.addColorStop(1, '#2c5c20');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-42, 12);
    ctx.bezierCurveTo(-36, -24, 34, -26, 42, 12);
    ctx.quadraticCurveTo(0, 24, -42, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#254a1a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.strokeStyle = '#5c3b1e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(6, -32, 16, -28);
    ctx.stroke();
  } else {
    const sg = ctx.createRadialGradient(-8, -6, 4, 0, 4, 30);
    sg.addColorStop(0, '#ff6f61');
    sg.addColorStop(0.6, '#d93025');
    sg.addColorStop(1, '#8c1814');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.quadraticCurveTo(0, -24, 22, -14);
    ctx.bezierCurveTo(26, 12, 10, 32, 0, 36);
    ctx.bezierCurveTo(-10, 32, -26, 12, -22, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#731310';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffe28a';
    for (const [sx, sy] of [
      [-10, -4],
      [0, -2],
      [10, -4],
      [-6, 10],
      [6, 10],
      [0, 22],
    ]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4e8f34';
    ctx.beginPath();
    ctx.moveTo(-18, -16);
    ctx.lineTo(-6, -12);
    ctx.lineTo(0, -24);
    ctx.lineTo(6, -12);
    ctx.lineTo(18, -16);
    ctx.lineTo(6, -6);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
  return c;
}

/** Carved wooden round button. */
export function drawCarvedButtonCanvas(
  icon: 'back' | 'music' | 'camera' | 'lock' | 'map' | 'replay' | 'fullscreen' | 'lantern',
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(88, 88);
  const cx = 44;
  const cy = 44;

  ctx.fillStyle = 'rgba(15, 24, 12, 0.36)';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, 34, 0, Math.PI * 2);
  ctx.fill();

  const wood = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 35);
  if (icon === 'lock') {
    wood.addColorStop(0, '#f0d084');
    wood.addColorStop(0.65, '#b68236');
    wood.addColorStop(1, '#6f4818');
  } else {
    wood.addColorStop(0, '#cf975d');
    wood.addColorStop(0.6, '#966131');
    wood.addColorStop(1, '#5d3819');
  }
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.arc(cx, cy, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f230d';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 236, 198, 0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, Math.PI * 1.1, Math.PI * 1.85);
  ctx.stroke();

  ctx.fillStyle = '#fff5dc';
  ctx.strokeStyle = '#fff5dc';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (icon === 'back') {
    ctx.beginPath();
    ctx.moveTo(52, 30);
    ctx.lineTo(34, 44);
    ctx.lineTo(52, 58);
    ctx.stroke();
  } else if (icon === 'music') {
    ctx.beginPath();
    ctx.moveTo(37, 52);
    ctx.lineTo(37, 30);
    ctx.lineTo(55, 26);
    ctx.lineTo(55, 48);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(33, 53, 6, 4.5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(51, 49, 6, 4.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'camera') {
    ctx.beginPath();
    ctx.roundRect(26, 33, 36, 25, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(44, 46, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(36, 28, 14, 5);
  } else if (icon === 'map') {
    ctx.beginPath();
    ctx.arc(44, 44, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.moveTo(44, 30);
    ctx.lineTo(49, 44);
    ctx.lineTo(44, 48);
    ctx.lineTo(39, 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.moveTo(44, 58);
    ctx.lineTo(49, 44);
    ctx.lineTo(44, 40);
    ctx.lineTo(39, 44);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'lantern') {
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#efbe69';
    ctx.beginPath();
    ctx.arc(44, 26, 5, Math.PI, 0);
    ctx.stroke();

    const glass = ctx.createRadialGradient(44, 46, 2, 44, 46, 18);
    glass.addColorStop(0, '#ffefaf');
    glass.addColorStop(0.52, '#d79742');
    glass.addColorStop(1, '#69401c');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.roundRect(31, 31, 26, 30, 7);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fff0b8';
    ctx.beginPath();
    ctx.moveTo(33, 30);
    ctx.lineTo(55, 30);
    ctx.moveTo(33, 62);
    ctx.lineTo(55, 62);
    ctx.stroke();
    ctx.fillStyle = '#fff8d4';
    ctx.beginPath();
    ctx.moveTo(44, 37);
    ctx.lineTo(46.3, 43.7);
    ctx.lineTo(53, 46);
    ctx.lineTo(46.3, 48.3);
    ctx.lineTo(44, 55);
    ctx.lineTo(41.7, 48.3);
    ctx.lineTo(35, 46);
    ctx.lineTo(41.7, 43.7);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'replay') {
    // Friendly circular refresh arrow (Play again with new hiding spots!)
    ctx.beginPath();
    ctx.arc(44, 44, 15, -Math.PI * 0.72, Math.PI * 0.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, 30);
    ctx.lineTo(36, 33);
    ctx.lineTo(32, 41);
    ctx.stroke();
  } else if (icon === 'fullscreen') {
    // 4 clean outward corner brackets for mobile fullscreen toggle
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(29, 37);
    ctx.lineTo(29, 29);
    ctx.lineTo(37, 29);
    // Top-right
    ctx.moveTo(51, 29);
    ctx.lineTo(59, 29);
    ctx.lineTo(59, 37);
    // Bottom-right
    ctx.moveTo(59, 51);
    ctx.lineTo(59, 59);
    ctx.lineTo(51, 59);
    // Bottom-left
    ctx.moveTo(37, 59);
    ctx.lineTo(29, 59);
    ctx.lineTo(29, 51);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(44, 36, 8, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(33, 38, 22, 18, 4);
    ctx.fill();
  }
  return c;
}
