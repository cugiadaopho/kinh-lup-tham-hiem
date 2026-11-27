import { makeCanvas, sprinkleGrain } from './canvasHelper';

/** Cozy painter's cross-section underground burrow (X-Ray layer) */
export function drawRabbitBurrowCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(440, 320);
  const soil = ctx.createRadialGradient(220, 175, 25, 220, 165, 200);
  soil.addColorStop(0, '#6a4526');
  soil.addColorStop(0.55, '#462b16');
  soil.addColorStop(0.85, '#2d1a0c');
  soil.addColorStop(1, 'rgba(38, 22, 10, 0)');
  ctx.fillStyle = soil;
  ctx.beginPath();
  ctx.ellipse(220, 170, 190, 130, 0, 0, Math.PI * 2);
  ctx.fill();

  const cave = ctx.createRadialGradient(220, 180, 20, 220, 170, 140);
  cave.addColorStop(0, '#8d5d35');
  cave.addColorStop(0.65, '#59371c');
  cave.addColorStop(1, '#351f0e');
  ctx.fillStyle = cave;
  ctx.beginPath();
  ctx.ellipse(220, 172, 138, 92, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#b99354';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const bx = 130 + i * 10 + (Math.random() - 0.5) * 8;
    const by = 228 + (Math.random() - 0.5) * 14;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + 12, by - 9, bx + 22, by + 2);
    ctx.stroke();
  }

  ctx.strokeStyle = '#3b210e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(75, 115);
  ctx.bezierCurveTo(130, 82, 200, 74, 265, 92);
  ctx.stroke();

  ctx.strokeStyle = '#6f4726';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(82, 112);
  ctx.bezierCurveTo(140, 82, 205, 76, 262, 92);
  ctx.stroke();

  ctx.strokeStyle = '#4f3016';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(315, 100);
  ctx.bezierCurveTo(350, 132, 360, 172, 336, 212);
  ctx.stroke();

  for (const [px, py, rx, ry] of [
    [95, 195, 9, 6],
    [345, 165, 11, 7],
    [120, 115, 7, 5],
    [312, 228, 10, 6],
  ]) {
    ctx.fillStyle = '#75563b';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  sprinkleGrain(ctx, 440, 320, 180, 0.06);
  return c;
}

/** Crisp juicy painted carrot with leafy green top */
export function drawCarrotCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(130, 130);
  ctx.save();
  ctx.translate(65, 68);
  ctx.rotate(-0.48);

  for (const a of [-0.45, -0.15, 0.15, 0.45]) {
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(a);
    const lg = ctx.createLinearGradient(0, 0, 0, -30);
    lg.addColorStop(0, '#3a6e25');
    lg.addColorStop(1, '#7fc24b');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(0, -16, 6.5, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const body = ctx.createLinearGradient(-16, -34, 16, 40);
  body.addColorStop(0, '#ff9f40');
  body.addColorStop(0.45, '#ef6d22');
  body.addColorStop(1, '#b84210');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.quadraticCurveTo(0, -39, 16, -30);
  ctx.bezierCurveTo(15, 2, 7, 30, 0, 44);
  ctx.bezierCurveTo(-7, 30, -15, 2, -16, -30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b320d';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 42, 8, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.lineTo(2, -12);
  ctx.moveTo(-2, 4);
  ctx.lineTo(9, 6);
  ctx.moveTo(-6, 20);
  ctx.lineTo(3, 21);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 232, 185, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -24);
  ctx.quadraticCurveTo(-8, 0, -3, 26);
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Glistening painter's organic lotus leaf with wavy botanical rim & dewdrops */
export function drawLotusLeafCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(280, 175);
  const cx = 140;
  const cy = 92;

  const traceOrganicLotus = (ox: number, oy: number, rx: number, ry: number): void => {
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = 0.08 + (i / steps) * (Math.PI * 1.9);
      const wave = 1 + Math.sin(a * 7) * 0.032 + Math.cos(a * 11) * 0.018;
      const x = ox + Math.cos(a) * rx * wave;
      const y = oy + Math.sin(a) * ry * wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.quadraticCurveTo(ox + rx * 0.35, oy + 2, ox + rx * 0.55, oy + 3);
    ctx.closePath();
  };

  ctx.fillStyle = 'rgba(12, 44, 34, 0.36)';
  traceOrganicLotus(cx, cy + 10, 118, 62);
  ctx.fill();

  const pad = ctx.createRadialGradient(cx - 28, cy - 18, 10, cx, cy, 124);
  pad.addColorStop(0, '#9bd960');
  pad.addColorStop(0.5, '#4b9238');
  pad.addColorStop(0.88, '#2d6326');
  pad.addColorStop(1, '#20481c');
  ctx.fillStyle = pad;
  traceOrganicLotus(cx, cy, 116, 60);
  ctx.fill();
  ctx.strokeStyle = '#1f471b';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(196, 242, 138, 0.34)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 12; i++) {
    const angle = 0.25 + (i / 11) * (Math.PI * 1.56);
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy);
    ctx.quadraticCurveTo(
      cx + Math.cos(angle + 0.08) * 56,
      cy + Math.sin(angle + 0.08) * 30,
      cx + Math.cos(angle) * 102,
      cy + Math.sin(angle) * 52,
    );
    ctx.stroke();
  }

  for (const [dx, dy, dr] of [
    [82, 74, 10.5],
    [106, 114, 7.5],
    [188, 68, 8.5],
    [172, 118, 6.5],
    [66, 98, 5.5],
  ]) {
    ctx.fillStyle = 'rgba(20, 58, 28, 0.26)';
    ctx.beginPath();
    ctx.ellipse(dx + 1, dy + 3, dr, dr * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    const dg = ctx.createRadialGradient(dx - dr * 0.3, dy - dr * 0.3, 1, dx, dy, dr);
    dg.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
    dg.addColorStop(0.45, 'rgba(202, 245, 238, 0.56)');
    dg.addColorStop(1, 'rgba(85, 165, 120, 0.34)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.ellipse(dx, dy, dr, dr * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

/** Glossy hand-painted Oak Acorn for Red Squirrel */
export function drawAcornCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  ctx.save();
  ctx.translate(48, 50);
  ctx.rotate(-0.22);

  const ng = ctx.createRadialGradient(-8, -4, 4, 0, 6, 28);
  ng.addColorStop(0, '#e3a154');
  ng.addColorStop(0.55, '#a86125');
  ng.addColorStop(1, '#5e3210');
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.bezierCurveTo(-20, 18, -8, 28, 0, 32);
  ctx.bezierCurveTo(8, 28, 20, 18, 18, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#47240b';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 235, 198, 0.55)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.quadraticCurveTo(-9, 14, -3, 21);
  ctx.stroke();

  const cg = ctx.createLinearGradient(-22, -24, 22, 0);
  cg.addColorStop(0, '#96683c');
  cg.addColorStop(0.5, '#6b4522');
  cg.addColorStop(1, '#422812');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.ellipse(0, -8, 22, 13, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(0, 2, -22, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#361e0c';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = '#4d2e14';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.quadraticCurveTo(3, -30, 8, -32);
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Cozy X-Ray cutaway inside the ancient gnarled Oak Tree Hollow */
export function drawOakHollowCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(320, 320);
  const outer = ctx.createRadialGradient(160, 160, 20, 160, 160, 145);
  outer.addColorStop(0, '#784c26');
  outer.addColorStop(0.55, '#4b2d14');
  outer.addColorStop(0.86, '#2b180a');
  outer.addColorStop(1, 'rgba(35, 19, 8, 0)');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.ellipse(160, 162, 136, 132, 0, 0, Math.PI * 2);
  ctx.fill();

  const inner = ctx.createRadialGradient(160, 165, 16, 160, 165, 102);
  inner.addColorStop(0, '#9c6737');
  inner.addColorStop(0.7, '#5c381a');
  inner.addColorStop(1, '#331d0c');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.ellipse(160, 166, 98, 96, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm wood floor & soft bark grain (replaces flat green ellipse!)
  const floor = ctx.createRadialGradient(160, 224, 12, 160, 226, 86);
  floor.addColorStop(0, 'rgba(176, 126, 72, 0.72)');
  floor.addColorStop(0.65, 'rgba(98, 62, 28, 0.55)');
  floor.addColorStop(1, 'rgba(46, 26, 12, 0)');
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.ellipse(160, 226, 82, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(218, 174, 114, 0.22)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const r = 74 + i * 9;
    ctx.beginPath();
    ctx.arc(160, 166, r, Math.PI * 0.92, Math.PI * 1.48);
    ctx.stroke();
  }
  sprinkleGrain(ctx, 320, 320, 120, 0.05);
  return c;
}

/** Glowing Woodland Berry for Chameleon color-change magic */
export function drawMagicBerryCanvas(colorHex: string, darkHex: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(86, 86);
  const glow = ctx.createRadialGradient(43, 45, 6, 43, 45, 40);
  glow.addColorStop(0, colorHex + 'aa');
  glow.addColorStop(1, colorHex + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 86, 86);

  ctx.fillStyle = '#539437';
  ctx.beginPath();
  ctx.ellipse(35, 22, 10, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(51, 22, 10, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();

  const bg = ctx.createRadialGradient(36, 39, 3, 43, 47, 22);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.24, colorHex);
  bg.addColorStop(1, darkHex);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(43, 47, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = darkHex;
  ctx.lineWidth = 2;
  ctx.stroke();

  return c;
}

/** Rich botanical lobed autumn maple leaf for swipe & tap physics */
export function drawAutumnLeafCanvas(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 112);
  const palettes: [string, string, string][] = [
    ['#f8b34c', '#d85f22', '#7e2a0d'],
    ['#fae068', '#d98c24', '#824b0f'],
    ['#ec7042', '#b5341c', '#64170c'],
  ];
  const [light, mid, dark] = palettes[variant % palettes.length];
  ctx.save();
  ctx.translate(56, 58);

  ctx.fillStyle = 'rgba(22, 34, 14, 0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 10, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createLinearGradient(-32, -40, 32, 34);
  g.addColorStop(0, light);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;

  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(10, -24, 18, -28);
  ctx.quadraticCurveTo(28, -22, 38, -14);
  ctx.quadraticCurveTo(24, -2, 34, 12);
  ctx.quadraticCurveTo(18, 22, 12, 20);
  ctx.quadraticCurveTo(6, 30, 0, 28);
  ctx.quadraticCurveTo(-6, 30, -12, 20);
  ctx.quadraticCurveTo(-18, 22, -34, 12);
  ctx.quadraticCurveTo(-24, -2, -38, -14);
  ctx.quadraticCurveTo(-28, -22, -18, -28);
  ctx.quadraticCurveTo(-10, -24, 0, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 242, 204, 0.5)';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 42);
  ctx.moveTo(0, 6);
  ctx.lineTo(24, -10);
  ctx.moveTo(0, 6);
  ctx.lineTo(-24, -10);
  ctx.moveTo(0, 18);
  ctx.lineTo(18, 12);
  ctx.moveTo(0, 18);
  ctx.lineTo(-18, 12);
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Warm painterly watercolor Radiant Storybook Sun (Act 3 Draggable Climax) */
export function drawRadiantSunCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(220, 220);
  const cx = 110;
  const cy = 110;

  const aura = ctx.createRadialGradient(cx, cy, 34, cx, cy, 108);
  aura.addColorStop(0, 'rgba(255, 244, 182, 0.92)');
  aura.addColorStop(0.55, 'rgba(255, 212, 102, 0.42)');
  aura.addColorStop(1, 'rgba(255, 190, 72, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 220, 220);

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    const rg = ctx.createLinearGradient(0, -52, 0, -76);
    rg.addColorStop(0, 'rgba(255, 234, 138, 0.85)');
    rg.addColorStop(1, 'rgba(255, 206, 84, 0.08)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, -64, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const disk = ctx.createRadialGradient(cx - 14, cy - 14, 6, cx, cy, 52);
  disk.addColorStop(0, '#fffce6');
  disk.addColorStop(0.45, '#ffe582');
  disk.addColorStop(0.88, '#f5b742');
  disk.addColorStop(1, '#e09626');
  ctx.fillStyle = disk;
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 250, 220, 0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();

  return c;
}

/** Golden buttery cookie crumb for Worker Ant (Màn 2) */
export function drawCookieCrumbCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(118, 118);
  ctx.save();
  ctx.translate(59, 60);

  ctx.fillStyle = 'rgba(35, 22, 10, 0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 12, 38, 28, 0.1, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(-10, -10, 6, 0, 0, 42);
  g.addColorStop(0, '#f9da94');
  g.addColorStop(0.55, '#d69948');
  g.addColorStop(1, '#8c561e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-34, -10);
  ctx.quadraticCurveTo(-18, -36, 14, -30);
  ctx.quadraticCurveTo(40, -18, 34, 10);
  ctx.quadraticCurveTo(22, 34, -8, 30);
  ctx.quadraticCurveTo(-36, 22, -34, -10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#663a10';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  for (const [cx, cy, cr] of [
    [-12, -8, 6.5],
    [14, -10, 5.5],
    [4, 12, 7],
    [-16, 14, 5],
  ]) {
    ctx.fillStyle = '#4f2c14';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 232, 200, 0.4)';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, cr * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return c;
}

/** Shimmering translucent morning Dewdrop pearl for Garden Snail */
export function drawDewdropCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(92, 92);
  ctx.save();
  ctx.translate(46, 48);

  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 42);
  halo.addColorStop(0, 'rgba(182, 252, 255, 0.65)');
  halo.addColorStop(1, 'rgba(140, 235, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-46, -46, 92, 92);

  const dg = ctx.createRadialGradient(-9, -8, 3, 0, 4, 28);
  dg.addColorStop(0, '#ffffff');
  dg.addColorStop(0.32, '#c8f8ff');
  dg.addColorStop(0.75, '#59bfd4');
  dg.addColorStop(1, '#287a96');
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.bezierCurveTo(22, -4, 26, 22, 0, 26);
  ctx.bezierCurveTo(-26, 22, -22, -4, 0, -28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.ellipse(-7, -4, 4.5, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Soft painterly Blossom Petal covering Monarch Butterfly */
export function drawBlossomPetalCanvas(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(106, 106);
  const palettes: [string, string, string][] = [
    ['#fff0f5', '#f6a2bd', '#b94c70'],
    ['#fff7e0', '#fbd07a', '#c28128'],
    ['#fce8ff', '#d69ef0', '#844ca8'],
  ];
  const [light, mid, dark] = palettes[variant % palettes.length];
  ctx.save();
  ctx.translate(53, 55);

  const g = ctx.createRadialGradient(-8, -14, 4, 0, 0, 44);
  g.addColorStop(0, light);
  g.addColorStop(0.65, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.bezierCurveTo(-34, 12, -36, -28, -10, -38);
  ctx.quadraticCurveTo(0, -30, 10, -38);
  ctx.bezierCurveTo(36, -28, 34, 12, 0, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(-4, -2, -8, -22);
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(4, -2, 8, -22);
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Oversized glossy Four-Leaf Clover Pad covering Ladybug */
export function drawCloverPadCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(280, 190);
  const cx = 140;
  const cy = 96;

  ctx.fillStyle = 'rgba(14, 44, 30, 0.34)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 114, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const [lx, ly, rot] of [
    [-48, -16, -0.55],
    [48, -16, 0.55],
    [-42, 24, -2.5],
    [42, 24, 2.5],
  ]) {
    ctx.save();
    ctx.translate(cx + lx, cy + ly);
    ctx.rotate(rot);
    const lg = ctx.createRadialGradient(-8, -8, 6, 0, 0, 56);
    lg.addColorStop(0, '#a6e466');
    lg.addColorStop(0.55, '#4c9c3a');
    lg.addColorStop(1, '#265c22');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f4a1c';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  for (const [dx, dy, dr] of [
    [98, 78, 9],
    [182, 82, 8],
    [142, 114, 7],
  ]) {
    const dg = ctx.createRadialGradient(dx - 2, dy - 2, 1, dx, dy, dr);
    dg.addColorStop(0, 'rgba(255,255,255,0.95)');
    dg.addColorStop(0.5, 'rgba(205,248,244,0.55)');
    dg.addColorStop(1, 'rgba(80,165,120,0.32)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.ellipse(dx, dy, dr, dr * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

/** Glowing Nectar Flower Bud for fuzzy Honeybee */
export function drawFlowerBudCanvas(colorHex: string, darkHex: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  const glow = ctx.createRadialGradient(48, 48, 6, 48, 48, 44);
  glow.addColorStop(0, colorHex + 'bb');
  glow.addColorStop(1, colorHex + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 96, 96);

  ctx.save();
  ctx.translate(48, 48);
  for (let p = 0; p < 5; p++) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.fillStyle = colorHex;
    ctx.beginPath();
    ctx.ellipse(0, -14, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = darkHex;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe56b';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Warm spiral Garden Stone & Snail Shell X-Ray hideout */
export function drawSnailHollowCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(320, 320);
  const outer = ctx.createRadialGradient(160, 160, 20, 160, 160, 146);
  outer.addColorStop(0, '#856c50');
  outer.addColorStop(0.55, '#524436');
  outer.addColorStop(0.86, '#2d261f');
  outer.addColorStop(1, 'rgba(38, 32, 26, 0)');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.ellipse(160, 162, 138, 128, 0, 0, Math.PI * 2);
  ctx.fill();

  const inner = ctx.createRadialGradient(160, 165, 16, 160, 165, 98);
  inner.addColorStop(0, '#a88c66');
  inner.addColorStop(0.7, '#63513c');
  inner.addColorStop(1, '#362c20');
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.ellipse(160, 166, 96, 90, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft warm sunlit stone & pebble floor (no jarring flat green oval!)
  const ledge = ctx.createRadialGradient(160, 224, 10, 160, 226, 84);
  ledge.addColorStop(0, 'rgba(196, 168, 128, 0.65)');
  ledge.addColorStop(0.65, 'rgba(122, 98, 72, 0.45)');
  ledge.addColorStop(1, 'rgba(54, 44, 32, 0)');
  ctx.fillStyle = ledge;
  ctx.beginPath();
  ctx.ellipse(160, 226, 82, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const [px, py, rx, ry] of [
    [118, 226, 9, 5],
    [198, 222, 11, 6],
    [152, 234, 8, 4.5],
  ]) {
    ctx.fillStyle = 'rgba(210, 190, 158, 0.35)';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  sprinkleGrain(ctx, 320, 320, 110, 0.05);
  return c;
}
