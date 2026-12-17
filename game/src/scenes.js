// The four hand-built scenes of Lentera Pasar Malam. Each scene is a list of
// painted elements on a 560x420 panel; an element carrying a `diff` index is
// one of the differences, and the right-hand panel paints it altered
// (hidden, recoloured, moved, shrunk or flipped) so the pair disagrees
// exactly there and nowhere else.
export const PANEL_W = 560;
export const PANEL_H = 420;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function skyGradient(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function starField(ctx, seed, count, maxY) {
  const rnd = seeded(seed);
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL_W;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hillBand(ctx, y, amp, color, seed) {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, y);
  for (let x = 0; x <= PANEL_W; x += 56) {
    ctx.quadraticCurveTo(x + 28, y - amp - rnd() * amp, x + 56, y + (rnd() - 0.5) * 14);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();
}

function groundBand(ctx, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
}

function waterBand(ctx, y, color, sparkle) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.strokeStyle = sparkle;
  ctx.lineWidth = 2;
  const rnd = seeded(77);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * (PANEL_W - 40);
    const yy = y + 10 + rnd() * (PANEL_H - y - 24);
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + 18 + rnd() * 26, yy);
    ctx.stroke();
  }
}

const PAINTERS = {
  lantern(ctx, e) {
    ctx.strokeStyle = 'rgba(30,20,40,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.s * 1.5);
    ctx.lineTo(e.x, e.y - e.s * 0.8);
    ctx.stroke();
    const glow = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, e.s * 1.6);
    glow.addColorStop(0, 'rgba(255,214,140,0.55)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.s * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.s * 0.72, e.s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,20,0.45)';
    ctx.lineWidth = 1.4;
    for (const f of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, Math.abs(f) * e.s + 2, e.s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(e.x - e.s * 0.34, e.y - e.s * 1.12, e.s * 0.68, 5);
    ctx.fillRect(e.x - e.s * 0.34, e.y + e.s * 1.02, e.s * 0.68, 5);
  },
  balloon(ctx, e) {
    ctx.strokeStyle = 'rgba(40,30,50,0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + e.s);
    ctx.quadraticCurveTo(e.x + 8, e.y + e.s * 1.7, e.x - 4, e.y + e.s * 2.4);
    ctx.stroke();
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.s * 0.82, e.s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(e.x - e.s * 0.3, e.y - e.s * 0.35, e.s * 0.22, e.s * 0.38, -0.4, 0, Math.PI * 2);
    ctx.fill();
  },
  wheel(ctx, e) {
    ctx.strokeStyle = e.c;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(a) * e.s, e.y + Math.sin(a) * e.s);
      ctx.stroke();
      ctx.fillStyle = ['#ffb84d', '#ff6b81', '#4ecdc4', '#ffe66d'][i % 4];
      ctx.beginPath();
      ctx.arc(e.x + Math.cos(a) * e.s, e.y + Math.sin(a) * e.s, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = e.c;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x - e.s * 0.55, e.y + e.s * 1.55);
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + e.s * 0.55, e.y + e.s * 1.55);
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(e.x, e.y, 9, 0, Math.PI * 2);
    ctx.fill();
  },
  stall(ctx, e) {
    ctx.fillStyle = e.c2 || '#7a4a2b';
    ctx.fillRect(e.x - e.s, e.y, e.s * 2, e.s * 1.15);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(e.x - e.s, e.y + e.s * 0.55, e.s * 2, 6);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fff3d6' : e.c;
      ctx.beginPath();
      const x0 = e.x - e.s * 1.12 + (i * e.s * 2.24) / 5;
      ctx.moveTo(x0, e.y);
      ctx.lineTo(x0 + (e.s * 2.24) / 5, e.y);
      ctx.lineTo(x0 + (e.s * 2.24) / 10, e.y - e.s * 0.62);
      ctx.closePath();
      ctx.fill();
    }
    const rnd = seeded(Math.round(e.x + e.y));
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = ['#ffb84d', '#ff6b81', '#95d46a', '#ffe66d'][i % 4];
      ctx.beginPath();
      ctx.arc(e.x - e.s * 0.8 + rnd() * e.s * 1.6, e.y + e.s * 0.3 + rnd() * e.s * 0.4, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  cat(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.s * 1.05, e.s * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(e.x + e.s * 0.95, e.y - e.s * 0.45, e.s * 0.52, 0, Math.PI * 2);
    ctx.fill();
    for (const d of [-0.3, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(e.x + e.s * (0.95 + d - 0.18), e.y - e.s * 0.82);
      ctx.lineTo(e.x + e.s * (0.95 + d), e.y - e.s * 1.3);
      ctx.lineTo(e.x + e.s * (0.95 + d + 0.18), e.y - e.s * 0.82);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = e.c;
    ctx.lineWidth = e.s * 0.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(e.x - e.s, e.y);
    ctx.quadraticCurveTo(e.x - e.s * 1.7, e.y - e.s * 0.9, e.x - e.s * 1.35, e.y - e.s * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath();
    ctx.arc(e.x + e.s * 1.12, e.y - e.s * 0.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  },
  sign(ctx, e) {
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(e.x - 3, e.y, 6, e.s * 1.5);
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.roundRect(e.x - e.s, e.y - e.s * 0.55, e.s * 2, e.s * 0.95, 8);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = `bold ${Math.round(e.s * 0.52)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e.label || 'PASAR', e.x, e.y - e.s * 0.06);
  },
  boat(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 1.5, e.y);
    ctx.lineTo(e.x + e.s * 1.5, e.y);
    ctx.lineTo(e.x + e.s * 1.05, e.y + e.s * 0.62);
    ctx.lineTo(e.x - e.s * 1.05, e.y + e.s * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x, e.y - e.s * 1.9);
    ctx.stroke();
    ctx.fillStyle = e.c2 || '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(e.x + 4, e.y - e.s * 1.85);
    ctx.lineTo(e.x + 4, e.y - e.s * 0.25);
    ctx.lineTo(e.x + e.s * 1.15, e.y - e.s * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(e.x - 4, e.y - e.s * 1.6);
    ctx.lineTo(e.x - 4, e.y - e.s * 0.25);
    ctx.lineTo(e.x - e.s * 0.85, e.y - e.s * 0.25);
    ctx.closePath();
    ctx.fill();
  },
  lighthouse(ctx, e) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#fff3d6' : e.c;
      const w = e.s * (1 - i * 0.13);
      ctx.fillRect(e.x - w / 2, e.y - i * e.s * 0.85, w, e.s * 0.85);
    }
    ctx.fillStyle = '#33304d';
    ctx.fillRect(e.x - e.s * 0.42, e.y - e.s * 3.85, e.s * 0.84, e.s * 0.5);
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath();
    ctx.arc(e.x, e.y - e.s * 3.6, e.s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33304d';
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 0.55, e.y - e.s * 3.85);
    ctx.lineTo(e.x, e.y - e.s * 4.45);
    ctx.lineTo(e.x + e.s * 0.55, e.y - e.s * 3.85);
    ctx.closePath();
    ctx.fill();
  },
  bird(ctx, e) {
    ctx.strokeStyle = e.c;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(e.x - e.s * 0.55, e.y, e.s * 0.55, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(e.x + e.s * 0.55, e.y, e.s * 0.55, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  },
  fish(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.s, e.s * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 0.9, e.y);
    ctx.lineTo(e.x - e.s * 1.55, e.y - e.s * 0.55);
    ctx.lineTo(e.x - e.s * 1.55, e.y + e.s * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(e.x + e.s * 0.55, e.y - e.s * 0.12, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(e.x + e.s * 0.6, e.y - e.s * 0.12, 1.8, 0, Math.PI * 2);
    ctx.fill();
  },
  tree(ctx, e) {
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(e.x - 5, e.y - e.s * 0.4, 10, e.s * 1.1);
    const blobs = [[0, -1.15, 0.85], [-0.62, -0.7, 0.62], [0.62, -0.7, 0.62], [0, -0.55, 0.78]];
    for (const [dx, dy, r] of blobs) {
      ctx.fillStyle = e.c;
      ctx.beginPath();
      ctx.arc(e.x + dx * e.s, e.y + dy * e.s, r * e.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(e.x - e.s * 0.3, e.y - e.s * 1.25, e.s * 0.42, 0, Math.PI * 2);
    ctx.fill();
  },
  flower(ctx, e) {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + e.s * 1.5);
    ctx.quadraticCurveTo(e.x + 4, e.y + e.s * 0.7, e.x, e.y);
    ctx.stroke();
    ctx.fillStyle = e.c;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(e.x + Math.cos(a) * e.s * 0.62, e.y + Math.sin(a) * e.s * 0.62, e.s * 0.5, e.s * 0.34, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.s * 0.42, 0, Math.PI * 2);
    ctx.fill();
  },
  mushroom(ctx, e) {
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(e.x - e.s * 0.32, e.y, e.s * 0.64, e.s * 0.95);
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.arc(e.x, e.y + 2, e.s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [dx, dy, r] of [[-0.45, -0.42, 0.16], [0.1, -0.68, 0.2], [0.52, -0.35, 0.14]]) {
      ctx.beginPath();
      ctx.arc(e.x + dx * e.s, e.y + dy * e.s, r * e.s, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  tent(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 1.5, e.y + e.s);
    ctx.lineTo(e.x, e.y - e.s * 1.1);
    ctx.lineTo(e.x + e.s * 1.5, e.y + e.s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 0.48, e.y + e.s);
    ctx.lineTo(e.x, e.y - e.s * 0.25);
    ctx.lineTo(e.x + e.s * 0.48, e.y + e.s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath();
    ctx.arc(e.x, e.y + e.s * 0.55, 5, 0, Math.PI * 2);
    ctx.fill();
  },
  kite(ctx, e) {
    ctx.strokeStyle = 'rgba(40,30,50,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + e.s);
    ctx.quadraticCurveTo(e.x - 22, e.y + e.s * 2.2, e.x + 6, e.y + e.s * 3.4);
    ctx.stroke();
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.s);
    ctx.lineTo(e.x + e.s * 0.75, e.y);
    ctx.lineTo(e.x, e.y + e.s);
    ctx.lineTo(e.x - e.s * 0.75, e.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = e.c2 || '#ffe66d';
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.s);
    ctx.lineTo(e.x + e.s * 0.75, e.y);
    ctx.lineTo(e.x, e.y);
    ctx.closePath();
    ctx.fill();
  },
  house(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.fillRect(e.x - e.s, e.y - e.s * 0.4, e.s * 2, e.s * 1.7);
    ctx.fillStyle = e.c2 || '#8a3b3b';
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 1.18, e.y - e.s * 0.4);
    ctx.lineTo(e.x, e.y - e.s * 1.35);
    ctx.lineTo(e.x + e.s * 1.18, e.y - e.s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    for (const [dx, dy] of [[-0.55, 0.15], [0.35, 0.15], [-0.55, 0.85], [0.35, 0.85]]) {
      ctx.fillRect(e.x + dx * e.s, e.y + dy * e.s, e.s * 0.42, e.s * 0.5);
    }
  },
  window(ctx, e) {
    ctx.fillStyle = '#3a2c4d';
    ctx.fillRect(e.x - e.s * 0.62, e.y - e.s * 0.78, e.s * 1.24, e.s * 1.56);
    ctx.fillStyle = e.c;
    ctx.fillRect(e.x - e.s * 0.48, e.y - e.s * 0.64, e.s * 0.96, e.s * 1.28);
    ctx.strokeStyle = '#3a2c4d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.s * 0.64);
    ctx.lineTo(e.x, e.y + e.s * 0.64);
    ctx.moveTo(e.x - e.s * 0.48, e.y);
    ctx.lineTo(e.x + e.s * 0.48, e.y);
    ctx.stroke();
  },
  lamp(ctx, e) {
    ctx.strokeStyle = '#2e2a44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + e.s * 1.9);
    ctx.lineTo(e.x, e.y - e.s * 0.7);
    ctx.quadraticCurveTo(e.x, e.y - e.s * 1.15, e.x + e.s * 0.75, e.y - e.s * 1.15);
    ctx.stroke();
    const glow = ctx.createRadialGradient(e.x + e.s * 0.8, e.y - e.s, 2, e.x + e.s * 0.8, e.y - e.s, e.s * 1.7);
    glow.addColorStop(0, 'rgba(255,224,150,0.6)');
    glow.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(e.x + e.s * 0.8, e.y - e.s, e.s * 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.arc(e.x + e.s * 0.8, e.y - e.s, e.s * 0.34, 0, Math.PI * 2);
    ctx.fill();
  },
  cloud(ctx, e) {
    ctx.fillStyle = e.c;
    for (const [dx, dy, r] of [[-0.8, 0.15, 0.55], [0, -0.18, 0.8], [0.85, 0.12, 0.6], [0.1, 0.3, 0.7]]) {
      ctx.beginPath();
      ctx.arc(e.x + dx * e.s, e.y + dy * e.s, r * e.s, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  flag(ctx, e) {
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.s);
    ctx.lineTo(e.x, e.y + e.s * 1.3);
    ctx.stroke();
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - e.s);
    ctx.quadraticCurveTo(e.x + e.s * 0.9, e.y - e.s * 0.78, e.x + e.s * 1.55, e.y - e.s * 0.95);
    ctx.quadraticCurveTo(e.x + e.s * 0.9, e.y - e.s * 0.42, e.x, e.y - e.s * 0.28);
    ctx.closePath();
    ctx.fill();
  },
  moon(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.c2 || 'rgba(0,0,0,0)';
    if (e.c2) {
      ctx.beginPath();
      ctx.arc(e.x + e.s * 0.45, e.y - e.s * 0.25, e.s * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  jar(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 0.45, e.y - e.s * 0.85);
    ctx.lineTo(e.x + e.s * 0.45, e.y - e.s * 0.85);
    ctx.quadraticCurveTo(e.x + e.s * 0.95, e.y - e.s * 0.2, e.x + e.s * 0.8, e.y + e.s * 0.75);
    ctx.quadraticCurveTo(e.x, e.y + e.s * 1.05, e.x - e.s * 0.8, e.y + e.s * 0.75);
    ctx.quadraticCurveTo(e.x - e.s * 0.95, e.y - e.s * 0.2, e.x - e.s * 0.45, e.y - e.s * 0.85);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(e.x - e.s * 0.5, e.y - e.s * 0.4, e.s * 0.28, e.s * 0.95);
  },
};

function el(kind, x, y, s, c, extra = {}) {
  return { kind, x, y, s, c, diff: -1, ...extra };
}
function diffEl(kind, x, y, s, c, alt, label, extra = {}) {
  return { kind, x, y, s, c, alt, label, ...extra };
}

export const SCENES = [
  {
    name: 'Pasar Malam',
    sub: 'Night market under the big wheel',
    par: 150,
    bg(ctx) {
      skyGradient(ctx, '#241447', '#5b2a6e');
      starField(ctx, 11, 70, 210);
      hillBand(ctx, 300, 26, '#33204f', 5);
      groundBand(ctx, 348, '#3d2758');
      ctx.fillStyle = 'rgba(255,214,140,0.13)';
      ctx.fillRect(0, 348, PANEL_W, 6);
    },
    elements: [
      el('wheel', 452, 128, 78, '#ffd9ec'),
      el('moon', 66, 58, 26, '#ffeeb8', { c2: '#2c1850' }),
      el('stall', 92, 292, 52, '#ff6b81'),
      el('stall', 268, 300, 46, '#4ecdc4'),
      el('stall', 428, 306, 42, '#ffb84d'),
      el('lantern', 150, 96, 17, '#ff8c42'),
      el('lantern', 230, 76, 15, '#ff6b81'),
      el('lantern', 318, 92, 17, '#ffe66d'),
      el('lantern', 392, 70, 14, '#4ecdc4'),
      el('balloon', 196, 168, 20, '#ff6b81'),
      el('balloon', 352, 182, 17, '#4ecdc4'),
      el('cat', 512, 378, 17, '#2e2440'),
      el('sign', 268, 238, 40, '#c94f6d', { label: 'PASAR' }),
      el('jar', 168, 372, 20, '#b5651d'),
      el('jar', 356, 378, 16, '#7a4a8c'),
      diffEl('lantern', 84, 150, 16, '#ffe66d', 'hide', 'a hanging lantern vanishes'),
      diffEl('balloon', 286, 150, 19, '#ffe66d', 'color', 'a balloon changes colour', { altC: '#95d46a' }),
      diffEl('cat', 206, 386, 15, '#4a3558', 'hide', 'the market cat slips away'),
      diffEl('flag', 452, 34, 17, '#ff6b81', 'color', 'the wheel flag turns teal', { altC: '#4ecdc4' }),
      diffEl('sign', 84, 226, 30, '#2a9d8f', 'color', 'the small sign turns plum', { label: 'KOPI', altC: '#7a4a8c' }),
      diffEl('jar', 470, 374, 18, '#2a9d8f', 'shrink', 'a clay jar shrinks'),
      diffEl('lantern', 512, 196, 15, '#ff8c42', 'move', 'a lantern drifts sideways', { dx: -34, dy: 18 }),
      diffEl('balloon', 120, 212, 16, '#b388ff', 'hide', 'a violet balloon pops'),
    ],
  },
  {
    name: 'Dermaga Fajar',
    sub: 'Dawn over the little pier',
    par: 165,
    bg(ctx) {
      skyGradient(ctx, '#2b4a7a', '#f2a65a');
      starField(ctx, 23, 26, 120);
      hillBand(ctx, 238, 34, '#3d5a80', 9);
      waterBand(ctx, 292, '#1d4e6b', 'rgba(255,214,150,0.5)');
      groundBand(ctx, 392, '#6b4a2f');
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      for (let x = 0; x < PANEL_W; x += 46) ctx.fillRect(x, 392, 4, 28);
    },
    elements: [
      el('moon', 492, 62, 30, '#ffb84d'),
      el('lighthouse', 66, 300, 30, '#e4572e'),
      el('boat', 210, 322, 40, '#8a3b3b', { c2: '#fff3d6' }),
      el('boat', 420, 336, 34, '#2a9d8f', { c2: '#ffe9a8' }),
      el('bird', 170, 84, 17, '#22304d'),
      el('bird', 268, 62, 14, '#22304d'),
      el('bird', 352, 104, 15, '#22304d'),
      el('cloud', 150, 140, 34, 'rgba(255,227,196,0.9)'),
      el('cloud', 430, 158, 28, 'rgba(255,227,196,0.85)'),
      el('lamp', 318, 330, 24, '#ffe66d'),
      el('fish', 150, 362, 17, '#ffb84d'),
      el('fish', 300, 374, 14, '#ff8c42'),
      el('jar', 500, 386, 17, '#7a4a2b'),
      el('cat', 128, 404, 14, '#33304d'),
      diffEl('bird', 446, 84, 16, '#22304d', 'hide', 'one gull flies off'),
      diffEl('fish', 452, 368, 16, '#4ecdc4', 'color', 'a fish turns coral', { altC: '#ff6b81' }),
      diffEl('flag', 210, 240, 15, '#ff6b81', 'color', 'the boat flag turns gold', { altC: '#ffe66d' }),
      diffEl('cloud', 308, 176, 26, 'rgba(255,240,220,0.92)', 'hide', 'a small cloud dissolves'),
      diffEl('lantern', 66, 356, 14, '#ffe66d', 'hide', 'the pier lantern goes out'),
      diffEl('balloon', 516, 196, 16, '#ff8c42', 'move', 'a balloon drifts down the pier', { dx: -30, dy: 26 }),
      diffEl('jar', 238, 398, 15, '#2a9d8f', 'shrink', 'a crate jar shrinks'),
      diffEl('cat', 388, 404, 13, '#5a3a4d', 'hide', 'the pier cat hides'),
    ],
  },
  {
    name: 'Kebun Lentera',
    sub: 'A lantern garden after rain',
    par: 180,
    bg(ctx) {
      skyGradient(ctx, '#173a4d', '#2a7a6e');
      starField(ctx, 37, 44, 170);
      hillBand(ctx, 272, 30, '#1e5245', 13);
      groundBand(ctx, 330, '#265c3f');
      ctx.fillStyle = 'rgba(140,220,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(420, 386, 104, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    elements: [
      el('moon', 500, 56, 24, '#eaffd0', { c2: '#1b4256' }),
      el('tree', 84, 300, 62, '#2f7d4f'),
      el('tree', 470, 292, 54, '#35915c'),
      el('tree', 268, 282, 44, '#2a6e47'),
      el('tent', 178, 330, 40, '#e4572e'),
      el('lantern', 150, 150, 15, '#ffe66d'),
      el('lantern', 330, 128, 16, '#ff8c42'),
      el('lantern', 430, 168, 14, '#ff6b81'),
      el('kite', 356, 84, 24, '#ff6b81', { c2: '#ffe66d' }),
      el('flower', 66, 378, 13, '#ff6b81'),
      el('flower', 130, 396, 11, '#b388ff'),
      el('flower', 300, 390, 12, '#ffb84d'),
      el('mushroom', 238, 384, 17, '#e4572e'),
      el('cat', 338, 404, 14, '#22392e'),
      el('bird', 196, 78, 15, '#dff3e4'),
      diffEl('flower', 206, 402, 12, '#4ecdc4', 'hide', 'a teal flower is picked'),
      diffEl('mushroom', 92, 402, 15, '#b388ff', 'color', 'a mushroom turns red', { altC: '#e4572e' }),
      diffEl('lantern', 250, 186, 14, '#4ecdc4', 'hide', 'a garden lantern darkens'),
      diffEl('kite', 96, 92, 20, '#4ecdc4', 'color', 'a kite turns orange', { altC: '#ff8c42', c2: '#fff3d6' }),
      diffEl('fish', 420, 386, 15, '#ffb84d', 'hide', 'the pond fish dives'),
      diffEl('flower', 512, 396, 12, '#ffe66d', 'shrink', 'a yellow flower wilts smaller'),
      diffEl('balloon', 452, 238, 16, '#95d46a', 'move', 'a balloon floats over the pond', { dx: 26, dy: -24 }),
      diffEl('bird', 292, 56, 13, '#dff3e4', 'hide', 'a night bird leaves'),
    ],
  },
  {
    name: 'Atap Kota Senja',
    sub: 'Rooftops at dusk, laundry and cats',
    par: 195,
    bg(ctx) {
      skyGradient(ctx, '#3b2a63', '#d96f4e');
      starField(ctx, 51, 52, 190);
      hillBand(ctx, 318, 22, '#4a3268', 17);
      groundBand(ctx, 372, '#38254f');
    },
    elements: [
      el('moon', 72, 64, 27, '#ffeeb8', { c2: '#46306e' }),
      el('house', 104, 318, 56, '#6e4a7a', { c2: '#8a3b3b' }),
      el('house', 268, 330, 48, '#7a5a4a', { c2: '#5a3a6e' }),
      el('house', 430, 322, 58, '#546e8a', { c2: '#a04a3a' }),
      el('window', 104, 300, 17, '#ffe9a8'),
      el('window', 430, 306, 16, '#ffd166'),
      el('lamp', 196, 356, 22, '#ffe66d'),
      el('lamp', 512, 362, 20, '#ffe66d'),
      el('cat', 268, 252, 15, '#2e2440'),
      el('bird', 330, 82, 15, '#2e2440'),
      el('bird', 424, 60, 13, '#2e2440'),
      el('cloud', 210, 118, 30, 'rgba(255,205,190,0.88)'),
      el('flag', 430, 232, 16, '#4ecdc4'),
      el('jar', 160, 396, 16, '#b5651d'),
      diffEl('window', 268, 322, 15, '#ffe9a8', 'color', 'a window goes dark', { altC: '#4a4066' }),
      diffEl('cat', 104, 226, 14, '#3a2c4d', 'hide', 'the roof cat naps elsewhere'),
      diffEl('lantern', 356, 196, 15, '#ff8c42', 'hide', 'a balcony lantern vanishes'),
      diffEl('flag', 104, 196, 15, '#ff6b81', 'color', 'a rooftop flag turns gold', { altC: '#ffe66d' }),
      diffEl('bird', 150, 92, 14, '#2e2440', 'hide', 'a dusk bird departs'),
      diffEl('balloon', 500, 150, 17, '#b388ff', 'move', 'a balloon sinks behind a roof', { dx: -28, dy: 30 }),
      diffEl('flower', 330, 398, 12, '#ff6b81', 'shrink', 'a window-box flower shrinks'),
      diffEl('sign', 512, 300, 26, '#2a9d8f', 'color', 'the cafe sign turns coral', { label: 'TEH', altC: '#e4572e' }),
    ],
  },
];

// Assign each difference its index, in element order.
for (const scene of SCENES) {
  let n = 0;
  for (const e of scene.elements) {
    if (e.alt) e.diff = n++;
  }
  scene.diffCount = n;
}

export function differencesOf(scene) {
  return scene.elements
    .filter((e) => e.diff >= 0)
    .sort((a, b) => a.diff - b.diff)
    .map((e) => ({ x: e.x, y: e.y, r: Math.max(30, e.s * 1.9), label: e.label }));
}

function altered(e) {
  const copy = { ...e };
  if (e.alt === 'color') copy.c = e.altC;
  if (e.alt === 'move') {
    copy.x += e.dx || 0;
    copy.y += e.dy || 0;
  }
  if (e.alt === 'shrink') copy.s = e.s * 0.52;
  return copy;
}

export function paintScene(ctx, scene, variant) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  scene.bg(ctx);
  for (const e of scene.elements) {
    if (variant === 1 && e.diff >= 0) {
      if (e.alt === 'hide') continue;
      PAINTERS[e.kind](ctx, altered(e));
    } else {
      PAINTERS[e.kind](ctx, e);
    }
  }
  ctx.restore();
}
