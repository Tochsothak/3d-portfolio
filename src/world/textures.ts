import * as THREE from 'three';

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTexture(repeat = 6): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512);
  ctx.fillStyle = '#4f6f3b';
  ctx.fillRect(0, 0, 512, 512);

  // Organic soil & sunlit grass patches
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 22;
    const tone = Math.random();
    if (tone < 0.35) {
      ctx.fillStyle = 'rgba(104, 134, 62, 0.22)';
    } else if (tone < 0.7) {
      ctx.fillStyle = 'rgba(58, 86, 42, 0.25)';
    } else {
      ctx.fillStyle = 'rgba(128, 120, 68, 0.14)';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine blade strokes
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(130, 162, 78, 0.35)' : 'rgba(42, 66, 30, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 3 - Math.random() * 5);
    ctx.stroke();
  }

  return configureTexture(canvas, repeat, repeat, true);
}

export function createSandstoneTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512);
  ctx.fillStyle = '#9f8f76';
  ctx.fillRect(0, 0, 512, 512);

  // Masonry block courses
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 512 / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const shade = Math.floor((Math.random() - 0.5) * 24);
      ctx.fillStyle = `rgb(${156 + shade}, ${140 + shade}, ${116 + shade})`;
      ctx.fillRect(bx + 1, by + 1, colW - 2, rowH - 2);
      ctx.strokeStyle = 'rgba(68, 58, 46, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, colW, rowH);
    }
  }

  // Mineral speckle
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(72, 62, 48, 0.18)' : 'rgba(215, 200, 175, 0.16)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Weathered rain streaks & subtle moss stains
  for (let i = 0; i < 48; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 320;
    const h = 40 + Math.random() * 140;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    const isMoss = Math.random() > 0.72;
    grad.addColorStop(0, isMoss ? 'rgba(72, 88, 56, 0.24)' : 'rgba(62, 54, 44, 0.26)');
    grad.addColorStop(1, 'rgba(62, 54, 44, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, 4 + Math.random() * 10, h);
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createWoodTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#6c4930';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const alpha = 0.08 + Math.random() * 0.16;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(42, 26, 16, ${alpha})` : `rgba(132, 94, 62, ${alpha})`;
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + (Math.random() - 0.5) * 6, 170, y + (Math.random() - 0.5) * 6, 256, y);
    ctx.stroke();
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createHammeredGoldTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 3 + Math.random() * 8;
    const grad = ctx.createRadialGradient(x - 1, y - 1, 0.5, x, y, r);
    grad.addColorStop(0, 'rgba(255, 232, 156, 0.35)');
    grad.addColorStop(0.7, 'rgba(196, 138, 38, 0.22)');
    grad.addColorStop(1, 'rgba(140, 92, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(canvas, 2, 2, true);
}

export function createKbachTexture(repeatX = 6, repeatY = 1): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#8b7a62';
  ctx.fillRect(0, 0, 256, 256);

  // Carved Khmer kbach-inspired geometric scroll & lotus petal frieze
  ctx.strokeStyle = '#d9b466';
  ctx.lineWidth = 4;
  for (let x = 0; x < 256; x += 64) {
    // Lotus arch
    ctx.beginPath();
    ctx.moveTo(x + 4, 210);
    ctx.quadraticCurveTo(x + 32, 46, x + 60, 210);
    ctx.stroke();

    // Inner diamond & scroll
    ctx.beginPath();
    ctx.moveTo(x + 32, 96);
    ctx.lineTo(x + 46, 148);
    ctx.lineTo(x + 32, 194);
    ctx.lineTo(x + 18, 148);
    ctx.closePath();
    ctx.stroke();

    // Side curls
    ctx.beginPath();
    ctx.arc(x + 12, 184, 7, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 52, 184, 7, Math.PI * 1.5, Math.PI);
    ctx.stroke();
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createWaterBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rx = 8 + Math.random() * 26;
    const ry = 2 + Math.random() * 5;
    const shade = Math.random() > 0.5 ? 165 : 95;
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.22)`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(canvas, 4, 4, false);
}
