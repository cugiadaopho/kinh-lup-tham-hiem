import { makeCanvas } from './canvasHelper';

/** Shimmering Pink-Gold Scallop Shell Treat (Màn 3: Coral Reef) */
export function drawPearlShellCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 112);
  ctx.save();
  ctx.translate(56, 62);
  const g = ctx.createRadialGradient(-8, -12, 6, 0, 0, 44);
  g.addColorStop(0, '#fff2f5');
  g.addColorStop(0.55, '#f4a8bd');
  g.addColorStop(1, '#b85a7c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.bezierCurveTo(-40, 14, -44, -26, 0, -36);
  ctx.bezierCurveTo(44, -26, 40, 14, 0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#823b56';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 248, 0.55)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(i * 14, -26);
    ctx.stroke();
  }
  ctx.restore();
  return c;
}

/** Iridescent Glowing Ocean Pearl (Màn 3: Starfish treat) */
export function drawSeaPearlCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(86, 86);
  const halo = ctx.createRadialGradient(43, 43, 8, 43, 43, 40);
  halo.addColorStop(0, 'rgba(220, 255, 250, 0.8)');
  halo.addColorStop(1, 'rgba(180, 245, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 86, 86);

  const pg = ctx.createRadialGradient(34, 34, 3, 43, 43, 22);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(0.4, '#f8efff');
  pg.addColorStop(0.8, '#b8dce8');
  pg.addColorStop(1, '#75a2b8');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(43, 43, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  return c;
}

/** Swaying Pastel Seaweed Frond (Màn 3: swipe_clear cover) */
export function drawSeaweedFrondCanvas(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(110, 110);
  const palettes: [string, string, string][] = [
    ['#9ef2b8', '#42a878', '#1f6348'],
    ['#a8f4e8', '#42a3a8', '#1f5e66'],
    ['#d8f58c', '#6fb848', '#336b24'],
  ];
  const [light, mid, dark] = palettes[variant % palettes.length];
  ctx.save();
  ctx.translate(55, 58);
  const g = ctx.createLinearGradient(0, -40, 0, 36);
  g.addColorStop(0, light);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 36);
  ctx.bezierCurveTo(-24, 16, -26, -18, 0, -42);
  ctx.bezierCurveTo(26, -18, 24, 16, 0, 36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Giant Pearlescent Scallop Clam Pad (Màn 3: Sea Turtle cover) */
export function drawClamPadCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(280, 185);
  const cx = 140;
  const cy = 98;
  ctx.fillStyle = 'rgba(12, 42, 56, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 112, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(cx - 24, cy - 22, 12, cx, cy, 118);
  g.addColorStop(0, '#fff2fa');
  g.addColorStop(0.5, '#e8b8d6');
  g.addColorStop(0.85, '#9d74a8');
  g.addColorStop(1, '#684c78');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 112, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c416b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 255, 0.45)';
  ctx.lineWidth = 2.4;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 52);
    ctx.quadraticCurveTo(cx + i * 24, cy, cx + i * 32, cy - 48);
    ctx.stroke();
  }
  return c;
}

/** Glowing Pastel Sea Anemone Bud (Màn 3: Seahorse tap_bloom) */
export function drawSeaAnemoneBudCanvas(colorHex: string, darkHex: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  const glow = ctx.createRadialGradient(48, 48, 6, 48, 48, 44);
  glow.addColorStop(0, colorHex + 'cc');
  glow.addColorStop(1, colorHex + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 96, 96);

  ctx.save();
  ctx.translate(48, 48);
  for (let i = 0; i < 8; i++) {
    ctx.rotate((Math.PI * 2) / 8);
    ctx.fillStyle = colorHex;
    ctx.beginPath();
    ctx.roundRect(-4.5, -24, 9, 20, 4.5);
    ctx.fill();
    ctx.strokeStyle = darkHex;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.fillStyle = '#fff5b8';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Shimmering Silver Salmon Fish Treat (Màn 4 Snow & Màn 9 Otter) */
export function drawSilverFishCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(120, 84);
  ctx.save();
  ctx.translate(60, 42);
  const g = ctx.createLinearGradient(0, -18, 0, 20);
  g.addColorStop(0, '#8cc8e8');
  g.addColorStop(0.5, '#e6f6ff');
  g.addColorStop(1, '#6898ba');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(38, 0);
  ctx.quadraticCurveTo(10, -24, -24, -6);
  ctx.lineTo(-42, -18);
  ctx.lineTo(-34, 0);
  ctx.lineTo(-42, 18);
  ctx.lineTo(-24, 6);
  ctx.quadraticCurveTo(10, 24, 38, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b6582';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#253b4d';
  ctx.beginPath();
  ctx.arc(22, -4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Delicate Crystalline Winter Snowflake (Màn 4: swipe_clear cover) */
export function drawSnowflakeCanvas(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(106, 106);
  const tints = ['#eef9ff', '#dff5ff', '#f5ecff'];
  const col = tints[variant % tints.length];
  ctx.save();
  ctx.translate(53, 53);

  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 46);
  halo.addColorStop(0, 'rgba(255,255,255,0.9)');
  halo.addColorStop(1, 'rgba(180,230,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-53, -53, 106, 106);

  ctx.strokeStyle = col;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.moveTo(0, -18);
    ctx.lineTo(-10, -26);
    ctx.moveTo(0, -18);
    ctx.lineTo(10, -26);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6da6cc';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Sparkling Floating Crystal Ice Floe Pad (Màn 4: Arctic Hare cover) */
export function drawIceFloeCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(280, 180);
  const cx = 140;
  const cy = 94;
  ctx.fillStyle = 'rgba(20, 56, 84, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 114, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(cx - 24, cy - 20, 12, cx, cy, 120);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#d6f2ff');
  g.addColorStop(1, '#85c4e6');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 108, cy + 8);
  ctx.quadraticCurveTo(cx - 88, cy - 52, cx - 10, cy - 58);
  ctx.quadraticCurveTo(cx + 88, cy - 54, cx + 112, cy - 4);
  ctx.quadraticCurveTo(cx + 95, cy + 52, cx + 8, cy + 58);
  ctx.quadraticCurveTo(cx - 84, cy + 56, cx - 108, cy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a99bf';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  return c;
}

/** Sparkling Frosted Arctic Winter Berry (Màn 4: Reindeer tap_bloom) */
export function drawFrostBerryCanvas(colorHex: string, darkHex: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(92, 92);
  const glow = ctx.createRadialGradient(46, 46, 6, 46, 46, 42);
  glow.addColorStop(0, colorHex + 'cc');
  glow.addColorStop(1, colorHex + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 92, 92);

  ctx.fillStyle = '#4c8f68';
  ctx.beginPath();
  ctx.ellipse(36, 24, 12, 5.5, -0.45, 0, Math.PI * 2);
  ctx.ellipse(56, 24, 12, 5.5, 0.45, 0, Math.PI * 2);
  ctx.fill();

  const bg = ctx.createRadialGradient(38, 42, 3, 46, 48, 21);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.32, colorHex);
  bg.addColorStop(1, darkHex);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(46, 48, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  return c;
}

/** Sweet Striped Savanna Melon (Màn 5: Meerkat treat) */
export function drawSavannaMelonCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 112);
  ctx.save();
  ctx.translate(56, 58);
  const g = ctx.createRadialGradient(-10, -10, 6, 0, 0, 38);
  g.addColorStop(0, '#ffe37d');
  g.addColorStop(0.55, '#e89d34');
  g.addColorStop(1, '#9e5c16');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 28, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e3d0c';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 250, 220, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 22, -2.5, -0.6);
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Warm Golden Savanna Acacia Pod / Treat (Màn 5: Lion Cub) */
export function drawAcaciaPodCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  ctx.save();
  ctx.translate(48, 48);
  ctx.rotate(-0.35);
  const g = ctx.createLinearGradient(-28, -14, 28, 14);
  g.addColorStop(0, '#f5c76e');
  g.addColorStop(0.55, '#c77c2c');
  g.addColorStop(1, '#784414');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#542c0a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Sunlit Golden Savanna Grass / Farm Hay Tuft (Màn 5, 6, 8: swipe_clear) */
export function drawSavannaGrassCanvas(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(108, 108);
  const palettes: [string, string][] = [
    ['#fae078', '#b87f24'],
    ['#f5c85c', '#9e681c'],
    ['#d4e672', '#7a8f28'],
  ];
  const [light, dark] = palettes[variant % palettes.length];
  ctx.save();
  ctx.translate(54, 68);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.28);
    ctx.fillStyle = i % 2 === 0 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(-7, 8);
    ctx.quadraticCurveTo(0, -48, 7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4714';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  return c;
}

/** Crisp Red Orchard Apple (Màn 6: Cozy Farm treat) */
export function drawFarmAppleCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(104, 104);
  ctx.save();
  ctx.translate(52, 56);
  const g = ctx.createRadialGradient(-10, -10, 4, 0, 4, 34);
  g.addColorStop(0, '#ff8f7a');
  g.addColorStop(0.45, '#e03c2f');
  g.addColorStop(1, '#8c1a14');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.bezierCurveTo(28, -32, 36, 12, 12, 28);
  ctx.quadraticCurveTo(0, 32, -12, 28);
  ctx.bezierCurveTo(-36, 12, -28, -32, 0, -24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#69120d';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = '#5c3818';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.quadraticCurveTo(2, -36, 8, -38);
  ctx.stroke();

  ctx.fillStyle = '#5ca83d';
  ctx.beginPath();
  ctx.ellipse(12, -30, 10, 5.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Sweet Sunny Tropical Banana (Màn 7: Rainforest treat) */
export function drawBananaCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 112);
  ctx.save();
  ctx.translate(56, 56);
  const g = ctx.createLinearGradient(-28, -28, 28, 28);
  g.addColorStop(0, '#fff299');
  g.addColorStop(0.55, '#f4c838');
  g.addColorStop(1, '#bf8818');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.quadraticCurveTo(18, -14, 32, 24);
  ctx.quadraticCurveTo(-8, 30, -32, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d560d';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Broad Emerald Tropical / Fern Leaf (Màn 7, 10, 11: swipe_clear) */
export function drawTropicalLeafCanvas(variant: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(112, 112);
  const palettes: [string, string, string][] = [
    ['#98e366', '#459c38', '#1e571c'],
    ['#b8eb6c', '#5fb040', '#2b6922'],
    ['#7ad99c', '#2e8f5c', '#165234'],
  ];
  const [light, mid, dark] = palettes[variant % palettes.length];
  ctx.save();
  ctx.translate(56, 58);
  const g = ctx.createLinearGradient(-28, -40, 28, 36);
  g.addColorStop(0, light);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.bezierCurveTo(36, -18, 34, 24, 0, 38);
  ctx.bezierCurveTo(-34, 24, -36, -18, 0, -42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(240, 255, 210, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 36);
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Honey-Glazed Golden Desert Date (Màn 8: Desert Oasis treat) */
export function drawGoldenDateCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(96, 96);
  ctx.save();
  ctx.translate(48, 50);
  ctx.rotate(-0.3);
  const g = ctx.createRadialGradient(-6, -8, 4, 0, 0, 28);
  g.addColorStop(0, '#ffd87a');
  g.addColorStop(0.5, '#c97222');
  g.addColorStop(1, '#6e340c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4d2207';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Plump Prehistoric Honey-Peach Dino Fruit (Màn 10: Dino Valley) */
export function drawDinoFruitCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(106, 106);
  ctx.save();
  ctx.translate(53, 56);
  const g = ctx.createRadialGradient(-10, -10, 4, 0, 4, 34);
  g.addColorStop(0, '#ffe899');
  g.addColorStop(0.5, '#f29444');
  g.addColorStop(1, '#b54c24');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 2, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#782d12';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#53a642';
  ctx.beginPath();
  ctx.ellipse(-10, -24, 12, 6, -0.45, 0, Math.PI * 2);
  ctx.ellipse(10, -24, 12, 6, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return c;
}

/** Crisp Jade Bamboo Shoot Treat (Màn 11: Bamboo Valley) */
export function drawBambooShootCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(104, 114);
  ctx.save();
  ctx.translate(52, 60);
  ctx.rotate(-0.2);
  const g = ctx.createLinearGradient(-16, -38, 16, 36);
  g.addColorStop(0, '#c8f582');
  g.addColorStop(0.5, '#62b346');
  g.addColorStop(1, '#316e26');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.quadraticCurveTo(22, 6, 18, 34);
  ctx.quadraticCurveTo(0, 40, -18, 34);
  ctx.quadraticCurveTo(-22, 6, 0, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#24521c';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(240, 255, 200, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, 12);
  ctx.lineTo(12, 12);
  ctx.moveTo(-9, -6);
  ctx.lineTo(9, -6);
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Luminous Golden Star-Fruit Treat (Màn 12: Cloud Kingdom) */
export function drawStarFruitCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(106, 106);
  ctx.save();
  ctx.translate(53, 53);
  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
  halo.addColorStop(0, 'rgba(255, 242, 150, 0.85)');
  halo.addColorStop(1, 'rgba(255, 224, 100, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-53, -53, 106, 106);

  const g = ctx.createRadialGradient(-6, -6, 4, 0, 0, 34);
  g.addColorStop(0, '#fffce0');
  g.addColorStop(0.55, '#ffe066');
  g.addColorStop(1, '#d9981e');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 32 : 15;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9e6b10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Fluffy Pearlescent Rainbow Cloud Pad (Màn 12: Star Dragon cover) */
export function drawCloudPadCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(280, 185);
  const cx = 140;
  const cy = 96;
  ctx.fillStyle = 'rgba(130, 105, 165, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 14, 114, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  const puffs: [number, number, number][] = [
    [-64, 10, 44],
    [64, 10, 44],
    [-26, -14, 52],
    [28, -12, 50],
    [0, 16, 54],
  ];
  for (const [px, py, pr] of puffs) {
    const g = ctx.createRadialGradient(cx + px - 10, cy + py - 10, 6, cx + px, cy + py, pr);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.65, '#fff0f8');
    g.addColorStop(1, '#e0d2f5');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}
