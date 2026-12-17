// Lentera Pasar Malam — a spot-the-difference game in four painted scenes.
// Two panels show the same place with a handful of quiet disagreements;
// click either panel where they differ. Keyboard ring, hints, a par timer,
// streak scoring and a star rating keep the hunt moving.
import { SCENES, PANEL_W, PANEL_H, paintScene, differencesOf } from './scenes.js';
import { playFound, playMiss, playHint, playComplete, playClick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const W = 1280;
const H = 800;
const PANEL_Y = 168;
const LEFT_X = 44;
const RIGHT_X = W - 44 - PANEL_W;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'title', // title | play | complete
  sceneIndex: 0,
  found: new Set(),
  hintsLeft: 3,
  hintPulse: null,
  mistakes: 0,
  streak: 0,
  bestStreak: 0,
  score: 0,
  startedAt: 0,
  elapsed: 0,
  frozenTime: null,
  ring: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0 },
  flash: null,
  message: '',
  messageUntil: 0,
  totalFoundAll: 0,
};

function scene() {
  return SCENES[state.sceneIndex];
}
function diffs() {
  return differencesOf(scene());
}
function remaining() {
  return diffs().length - state.found.size;
}

function startScene(index, keepScore = true) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.hintsLeft = 3;
  state.hintPulse = null;
  state.mistakes = 0;
  state.streak = 0;
  state.elapsed = 0;
  state.frozenTime = null;
  state.startedAt = performance.now();
  state.mode = 'play';
  if (!keepScore) {
    state.score = 0;
    state.totalFoundAll = 0;
  }
  say(`${scene().name}. Find ${diffs().length} differences.`);
}

function say(text) {
  status.textContent = text;
  state.message = text;
  state.messageUntil = performance.now() + 2600;
}

function elapsedNow(now) {
  if (state.frozenTime !== null) return state.frozenTime;
  if (state.mode !== 'play') return state.elapsed;
  return state.elapsed + (now - state.startedAt) / 1000;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function tryMark(panelX, panelY, now) {
  if (state.mode !== 'play') return;
  const list = diffs();
  let hit = -1;
  let best = Infinity;
  list.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - panelX, d.y - panelY);
    if (dist < d.r && dist < best) {
      best = dist;
      hit = i;
    }
  });
  if (hit >= 0) {
    state.found.add(hit);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.totalFoundAll += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.flash = { x: panelX, y: panelY, at: now, good: true };
    playFound(state.streak);
    if (remaining() === 0) {
      state.frozenTime = elapsedNow(now);
      const parBonus = Math.max(0, Math.round((scene().par - state.frozenTime) * 2));
      state.score += parBonus;
      state.mode = 'complete';
      playComplete();
      say(`Scene complete in ${formatTime(state.frozenTime)}. Press N for the next scene.`);
    } else {
      say(`Found: ${list[hit].label}. ${remaining()} to go.`);
    }
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 30);
    state.elapsed += 5; // a wrong tap costs five seconds of par time
    state.flash = { x: panelX, y: panelY, at: now, good: false };
    playMiss();
    say('Not there — five seconds added.');
  }
}

function useHint(now) {
  if (state.mode !== 'play' || state.hintsLeft <= 0) return;
  const left = diffs().map((d, i) => ({ d, i })).filter(({ i }) => !state.found.has(i));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintPulse = { x: pick.d.x, y: pick.d.y, until: now + 2200 };
  playHint();
  say(`A lantern glows near one difference. ${state.hintsLeft} hints left.`);
}

function stars() {
  const t = state.frozenTime ?? elapsedNow(performance.now());
  let n = 1;
  if (t <= scene().par) n += 1;
  if (state.mistakes <= 2) n += 1;
  return n;
}

// ---------- drawing ----------
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBackdrop(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1238');
  g.addColorStop(0.55, '#2c1a4d');
  g.addColorStop(1, '#17102b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // a string of paper lanterns across the top
  ctx.strokeStyle = 'rgba(255,214,140,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(W / 2, 64, W, 18);
  ctx.stroke();
  const cols = ['#ff8c42', '#ff6b81', '#ffe66d', '#4ecdc4', '#b388ff'];
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const x = t * W;
    if (Math.abs(x - W / 2) < 52) continue; // keep the counter clear
    const y = 18 + Math.sin(t * Math.PI) * 30 + Math.sin(now / 700 + i) * 2;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.ellipse(x, y + 14, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.5)';
    ctx.beginPath();
    ctx.ellipse(x - 3, y + 9, 4, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHud(now) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('Lentera Pasar Malam', 44, 92);
  ctx.fillStyle = 'rgba(255,240,214,0.78)';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`${scene().name} — ${scene().sub}`, 46, 124);

  // the big remaining counter, centre stage
  const left = remaining();
  ctx.textAlign = 'center';
  ctx.fillStyle = left === 0 ? '#95d46a' : '#ffd166';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(String(left), W / 2, 88);
  ctx.fillStyle = 'rgba(255,240,214,0.85)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(left === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', W / 2, 124);
  // progress dots
  const list = diffs();
  const dotGap = 26;
  const startX = W / 2 - ((list.length - 1) * dotGap) / 2;
  list.forEach((d, i) => {
    ctx.beginPath();
    ctx.arc(startX + i * dotGap, 148, 7, 0, Math.PI * 2);
    if (state.found.has(i)) {
      ctx.fillStyle = '#95d46a';
      ctx.fill();
      ctx.strokeStyle = '#eaffd0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX + i * dotGap - 3.4, 148);
      ctx.lineTo(startX + i * dotGap - 0.8, 151);
      ctx.lineTo(startX + i * dotGap + 3.8, 145);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(255,217,150,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });

  // right-hand stats
  ctx.textAlign = 'right';
  const t = elapsedNow(now);
  const overPar = t > scene().par;
  ctx.fillStyle = overPar ? '#ff9d9d' : '#fff3d6';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(formatTime(t), W - 44, 84);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(255,240,214,0.78)';
  ctx.fillText(`par ${formatTime(scene().par)}   ·   score ${state.score}   ·   hints ${'✦'.repeat(state.hintsLeft)}${'·'.repeat(3 - state.hintsLeft)}`, W - 44, 116);
  if (state.streak >= 2) {
    ctx.fillStyle = '#ffb84d';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`streak ×${state.streak}`, W - 44, 142);
  }
}

function drawPanel(x, variant, now) {
  ctx.save();
  roundRect(x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 18);
  ctx.fillStyle = '#0f0a22';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  paintScene(ctx, scene(), variant);
  // found markers: a gold ring and tick on both panels
  const list = diffs();
  list.forEach((d, i) => {
    if (!state.found.has(i)) return;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82 + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#95d46a';
    ctx.beginPath();
    ctx.arc(d.x + d.r * 0.62, d.y - d.r * 0.62, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#173a1e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.62 - 5, d.y - d.r * 0.62);
    ctx.lineTo(d.x + d.r * 0.62 - 1, d.y - d.r * 0.62 + 4.4);
    ctx.lineTo(d.x + d.r * 0.62 + 5.6, d.y - d.r * 0.62 - 4.6);
    ctx.stroke();
  });
  // hint pulse
  if (state.hintPulse && now < state.hintPulse.until) {
    const k = 1 - (state.hintPulse.until - now) / 2200;
    const r = 26 + Math.sin(k * Math.PI * 5) * 9;
    ctx.strokeStyle = 'rgba(255,230,109,0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(state.hintPulse.x, state.hintPulse.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFooter(now) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (state.message && now < state.messageUntil) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(state.message, W / 2, 636);
  }
  ctx.fillStyle = 'rgba(255,240,214,0.72)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click either picture where they differ  ·  Arrow keys + Enter mark with the ring  ·  H hint  ·  N next scene  ·  R restart  ·  1–4 choose scene', W / 2, 676);
  // scene tabs
  SCENES.forEach((s, i) => {
    const x = W / 2 + (i - 1.5) * 196;
    roundRect(x - 88, 700, 176, 44, 22);
    ctx.fillStyle = i === state.sceneIndex ? '#c94f6d' : 'rgba(255,243,214,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`${i + 1} · ${s.name}`, x, 723);
  });
  // keyboard ring
  if (state.mode === 'play') {
    const px = (state.ring.panel === 0 ? LEFT_X : RIGHT_X) + state.ring.x;
    const py = PANEL_Y + state.ring.y;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(px, py, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.flash && now - state.flash.at < 450) {
    const k = (now - state.flash.at) / 450;
    ctx.strokeStyle = state.flash.good ? 'rgba(149,212,106,0.9)' : 'rgba(255,107,129,0.9)';
    ctx.lineWidth = 4;
    for (const baseX of [LEFT_X, RIGHT_X]) {
      ctx.beginPath();
      ctx.arc(baseX + state.flash.x, PANEL_Y + state.flash.y, 14 + k * 30, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawTitle(now) {
  drawBackdrop(now);
  drawPanel(LEFT_X, 0, now);
  drawPanel(RIGHT_X, 1, now);
  ctx.fillStyle = 'rgba(18,10,38,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('Lentera Pasar Malam', W / 2, 268);
  ctx.fillStyle = '#ffd9ec';
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('Spot the difference in four painted night scenes', W / 2, 330);
  ctx.fillStyle = 'rgba(255,248,230,0.92)';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Two pictures, a few quiet disagreements. Click where they differ —', W / 2, 402);
  ctx.fillText('a lantern gone, a cat slipped away, a balloon turned green.', W / 2, 434);
  ctx.fillText('Beat par, keep your streak, spend hints wisely.', W / 2, 466);
  roundRect(W / 2 - 170, 522, 340, 68, 34);
  ctx.fillStyle = '#c94f6d';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('▶  Start hunting', W / 2, 557);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(255,240,214,0.75)';
  ctx.fillText('Mouse or arrow keys + Enter · H for a hint · scenes: Pasar Malam, Dermaga Fajar, Kebun Lentera, Atap Kota Senja', W / 2, 640);
}

function drawComplete(now) {
  drawBackdrop(now);
  drawHud(now);
  drawPanel(LEFT_X, 0, now);
  drawPanel(RIGHT_X, 1, now);
  drawFooter(now);
  ctx.fillStyle = 'rgba(18,10,38,0.62)';
  roundRect(W / 2 - 330, 238, 660, 300, 26);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(`${scene().name} complete!`, W / 2, 300);
  const n = stars();
  ctx.font = '54px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('★'.repeat(n) + '☆'.repeat(3 - n), W / 2, 362);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`Time ${formatTime(state.frozenTime ?? 0)} of par ${formatTime(scene().par)} · mistakes ${state.mistakes} · best streak ×${Math.max(state.bestStreak, 1)}`, W / 2, 420);
  ctx.fillText(`Score ${state.score}`, W / 2, 456);
  ctx.fillStyle = '#ffd9ec';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('Press N or click for the next scene', W / 2, 500);
}

function draw(now) {
  if (state.mode === 'title') drawTitle(now);
  else if (state.mode === 'complete') drawComplete(now);
  else {
    drawBackdrop(now);
    drawHud(now);
    drawPanel(LEFT_X, 0, now);
    drawPanel(RIGHT_X, 1, now);
    drawFooter(now);
  }
}

function frame(now) {
  draw(now);
  requestAnimationFrame(frame);
}

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  const now = performance.now();
  if (state.mode === 'title') {
    playClick();
    startScene(0, false);
    return;
  }
  if (state.mode === 'complete') {
    playClick();
    startScene(state.sceneIndex + 1);
    return;
  }
  // scene tabs
  if (p.y >= 700 && p.y <= 744) {
    SCENES.forEach((s, i) => {
      const x = W / 2 + (i - 1.5) * 196;
      if (Math.abs(p.x - x) <= 88) {
        playClick();
        startScene(i);
      }
    });
    return;
  }
  for (const [panel, baseX] of [[0, LEFT_X], [1, RIGHT_X]]) {
    const lx = p.x - baseX;
    const ly = p.y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      state.ring = { x: lx, y: ly, panel };
      tryMark(lx, ly, now);
      return;
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const key = ev.key.toLowerCase();
  if (state.mode === 'title' && (key === 'enter' || key === ' ')) {
    startScene(0, false);
    return;
  }
  if (key >= '1' && key <= '4') {
    startScene(Number(key) - 1);
    return;
  }
  if (key === 'n') {
    startScene(state.sceneIndex + 1);
    return;
  }
  if (key === 'r') {
    startScene(state.sceneIndex);
    return;
  }
  if (key === 'h') {
    useHint(now);
    return;
  }
  const step = ev.shiftKey ? 42 : 16;
  if (key === 'arrowleft') state.ring.x = Math.max(8, state.ring.x - step);
  else if (key === 'arrowright') state.ring.x = Math.min(PANEL_W - 8, state.ring.x + step);
  else if (key === 'arrowup') state.ring.y = Math.max(8, state.ring.y - step);
  else if (key === 'arrowdown') state.ring.y = Math.min(PANEL_H - 8, state.ring.y + step);
  else if (key === 'tab') {
    state.ring.panel = 1 - state.ring.panel;
    ev.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    tryMark(state.ring.x, state.ring.y, now);
  } else return;
  ev.preventDefault();
});

// Screenshot poses: ?shot=cover|play|garden|complete renders a real,
// mid-hunt frame of the game itself for the dossier.
if (shot) {
  const poses = {
    cover: { scene: 0, found: [0, 1, 3], score: 350, time: 64, streak: 3 },
    play: { scene: 1, found: [0, 2], score: 225, time: 88, streak: 2 },
    garden: { scene: 2, found: [1, 4, 6], score: 475, time: 112, streak: 3 },
    complete: { scene: 3, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 940, time: 141, streak: 5 },
  };
  const pose = poses[shot] || poses.cover;
  startScene(pose.scene, false);
  state.found = new Set(pose.found);
  state.score = pose.score;
  state.streak = pose.streak;
  state.bestStreak = pose.streak;
  state.elapsed = pose.time;
  state.ring = { x: 524, y: 382, panel: 1 };
  state.startedAt = performance.now();
  state.message = '';
  if (shot === 'complete') {
    state.frozenTime = pose.time;
    state.mode = 'complete';
  }
  if (shot === 'title') state.mode = 'title';
}

requestAnimationFrame(frame);
