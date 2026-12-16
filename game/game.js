'use strict';
/* The Clockwork Conservatory — an original spot-the-difference game.
   Three hand-drawn canvas scenes, twelve differences each. Every scene is
   painted twice from the same code; the altered copy flips twelve small
   details. No images, no network, no libraries. */
const W = 760, H = 560;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

/* ---------- tiny painting helpers ---------- */
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function ring(c, x, y, r, col, w = 3) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function cloud(c, x, y, s, col) {
  ellipse(c, x, y, 44 * s, 17 * s, col); ellipse(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, col);
  ellipse(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, col); ellipse(c, x + 4 * s, y - 11 * s, 28 * s, 15 * s, col);
}
function bird(c, x, y, s, col) {
  c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.92);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function star(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = col; c.fill();
}
function leaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  c.fillStyle = col; c.fill();
  line(c, 2, 0, len - 3, 0, 'rgba(0,0,0,.18)', 1.4);
  c.restore();
}
function flower(c, x, y, r, petal, core) {
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    ellipse(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.95, r * 0.6, petal, a);
  }
  circle(c, x, y, r * 0.62, core);
}
function lantern(c, x, y, s, glow, body) {
  line(c, x, y - 26 * s, x, y - 12 * s, 'rgba(60,40,20,.7)', 2);
  const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,210,120,0)');
  circle(c, x, y, 34 * s, g);
  rrect(c, x - 11 * s, y - 13 * s, 22 * s, 27 * s, 7 * s, body);
  rrect(c, x - 13 * s, y - 16 * s, 26 * s, 5 * s, 2 * s, '#5d4326');
  rrect(c, x - 13 * s, y + 13 * s, 26 * s, 5 * s, 2 * s, '#5d4326');
  line(c, x, y - 12 * s, x, y + 13 * s, 'rgba(93,67,38,.55)', 1.6);
  circle(c, x, y, 4.5 * s, '#fff3c4');
}
function cat(c, x, y, s, fur, stripes) {
  ellipse(c, x, y, 26 * s, 15 * s, fur);                       // body
  circle(c, x + 24 * s, y - 13 * s, 13 * s, fur);              // head
  poly(c, [[x + 14 * s, y - 22 * s], [x + 17 * s, y - 34 * s], [x + 23 * s, y - 24 * s]], fur);
  poly(c, [[x + 27 * s, y - 24 * s], [x + 34 * s, y - 34 * s], [x + 36 * s, y - 21 * s]], fur);
  c.beginPath(); c.arc(x - 30 * s, y - 12 * s, 17 * s, Math.PI * 0.4, Math.PI * 1.45);
  c.strokeStyle = fur; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();   // tail
  if (stripes) for (let i = 0; i < 3; i++)
    line(c, x - 8 * s + i * 9 * s, y - 14 * s, x - 11 * s + i * 9 * s, y - 3 * s, 'rgba(0,0,0,.28)', 3 * s);
  circle(c, x + 28 * s, y - 15 * s, 1.9 * s, '#26221e');
  circle(c, x + 36 * s, y - 10 * s, 1.7 * s, '#c96f7d');
  line(c, x + 34 * s, y - 8 * s, x + 44 * s, y - 10 * s, 'rgba(0,0,0,.35)', 1.2);
  line(c, x + 34 * s, y - 6 * s, x + 44 * s, y - 3 * s, 'rgba(0,0,0,.35)', 1.2);
  ellipse(c, x - 14 * s, y + 14 * s, 10 * s, 4.5 * s, fur);
  ellipse(c, x + 16 * s, y + 14 * s, 10 * s, 4.5 * s, fur);
}
function butterfly(c, x, y, s, wing, spot) {
  ellipse(c, x - 11 * s, y - 7 * s, 12 * s, 8 * s, wing, -0.6);
  ellipse(c, x + 11 * s, y - 7 * s, 12 * s, 8 * s, wing, 0.6);
  ellipse(c, x - 9 * s, y + 7 * s, 9 * s, 6.5 * s, wing, 0.5);
  ellipse(c, x + 9 * s, y + 7 * s, 9 * s, 6.5 * s, wing, -0.5);
  circle(c, x - 13 * s, y - 8 * s, 3 * s, spot); circle(c, x + 13 * s, y - 8 * s, 3 * s, spot);
  ellipse(c, x, y, 3.2 * s, 11 * s, '#3a2c20');
  line(c, x, y - 10 * s, x - 8 * s, y - 19 * s, '#3a2c20', 1.6);
  line(c, x, y - 10 * s, x + 8 * s, y - 19 * s, '#3a2c20', 1.6);
}
function pine(c, x, y, s, dark, light) {
  rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#6b4a2c');
  for (let i = 0; i < 3; i++) {
    const wdt = (46 - i * 11) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - wdt / 2, y - (34 + i * 24) * s], [x + wdt / 2, y - (34 + i * 24) * s], [x, top]], i % 2 ? light : dark);
  }
}
function grassTufts(c, seed, y0, y1, col, n = 46) {
  let s = seed;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = 14 + rnd() * (W - 28), y = y0 + rnd() * (y1 - y0), h = 7 + rnd() * 9;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 3, y - h * 0.6, x - 5, y - h);
    c.moveTo(x + 3, y); c.quadraticCurveTo(x + 4, y - h * 0.7, x + 7, y - h * 0.9); c.stroke();
  }
}

/* =====================================================================
   SCENE 1 — Dawn Glasshouse
   ===================================================================== */
const DIFFS_1 = [
  { id: 'sun',        x: 636, y: 84,  r: 42, name: 'the sun changed colour' },
  { id: 'bird',       x: 447, y: 91,  r: 42, name: 'a bird vanished' },
  { id: 'clock',      x: 128, y: 150, r: 40, name: 'the clock tells another time' },
  { id: 'window',     x: 206, y: 238, r: 34, name: 'a tower window went dark' },
  { id: 'lantern',    x: 330, y: 196, r: 36, name: 'the middle lantern turned teal' },
  { id: 'butterfly',  x: 560, y: 250, r: 38, name: 'the butterfly changed its wings' },
  { id: 'cat',        x: 238, y: 452, r: 52, name: 'the cat lost its stripes' },
  { id: 'flowers',    x: 648, y: 470, r: 46, name: 'the big flowers changed colour' },
  { id: 'pot',        x: 92,  y: 478, r: 42, name: 'the plant pot was repainted' },
  { id: 'cushion',    x: 452, y: 448, r: 44, name: 'the bench cushion changed colour' },
  { id: 'can',        x: 539, y: 492, r: 50, name: 'the watering can moved' },
  { id: 'sign',       x: 356, y: 372, r: 40, name: 'the signpost arrow flipped' },
];
function drawGlasshouse(c, alt) {
  const D = id => alt && DIFFS_1.some(d => d.id === id);
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, H, [[0, '#ffe3ae'], [0.42, '#ffd9c2'], [0.72, '#cfe8d8'], [1, '#a8d3ae']]));
  // sun + halo
  const sunCol = D('sun') ? '#ff8a5c' : '#ffd94d';
  const halo = c.createRadialGradient(636, 84, 6, 636, 84, 96);
  halo.addColorStop(0, D('sun') ? 'rgba(255,138,92,.75)' : 'rgba(255,217,77,.8)');
  halo.addColorStop(1, 'rgba(255,220,140,0)');
  circle(c, 636, 84, 96, halo); circle(c, 636, 84, 34, sunCol);
  circle(c, 636, 84, 34, 'rgba(255,255,255,.18)');
  cloud(c, 150, 66, 1.0, 'rgba(255,252,246,.95)'); cloud(c, 392, 48, 0.75, 'rgba(255,252,246,.9)');
  cloud(c, 540, 128, 0.62, 'rgba(255,246,235,.85)');
  bird(c, 470, 78, 1.15, '#5d6b7a'); bird(c, 516, 104, 0.85, '#5d6b7a');
  if (!D('bird')) bird(c, 424, 104, 0.95, '#5d6b7a');
  // distant hills
  poly(c, [[0, 300], [130, 216], [268, 292], [392, 228], [540, 300], [660, 240], [760, 296], [760, 380], [0, 380]], '#9cc49b');
  poly(c, [[0, 340], [180, 272], [360, 338], [560, 282], [760, 342], [760, 420], [0, 420]], '#7fb287');
  // glass dome ribs behind everything
  c.save(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    c.beginPath(); c.ellipse(380, 560, 120 + i * 108, 470, 0, Math.PI, TAU); c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.ellipse(380, 560, 760, 150 + i * 110, 0, Math.PI, TAU); c.stroke();
  }
  c.restore();
  // clock tower, left
  rect(c, 92, 176, 76, 238, '#e8d7b8'); rect(c, 92, 176, 76, 238, 'rgba(160,120,70,.12)');
  for (let y = 196; y < 400; y += 26) line(c, 92, y, 168, y, 'rgba(150,115,70,.35)', 2);
  poly(c, [[82, 180], [178, 180], [130, 108]], '#b5543a');
  circle(c, 130, 104, 7, '#e9b84f'); line(c, 130, 104, 130, 88, '#8a5f1c', 3);
  circle(c, 128, 150, 27, '#fffaf0'); ring(c, 128, 150, 27, '#8a5f1c', 4);
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    line(c, 128 + Math.cos(a) * 21, 150 + Math.sin(a) * 21, 128 + Math.cos(a) * 24.5, 150 + Math.sin(a) * 24.5, '#8a5f1c', 2);
  }
  const hourA = (D('clock') ? 10.2 : 7.05) / 12 * TAU - Math.PI / 2;
  const minA = (D('clock') ? 8 : 2) / 60 * TAU - Math.PI / 2;
  line(c, 128, 150, 128 + Math.cos(hourA) * 14, 150 + Math.sin(hourA) * 14, '#3a2c20', 4);
  line(c, 128, 150, 128 + Math.cos(minA) * 20, 150 + Math.sin(minA) * 20, '#3a2c20', 3);
  circle(c, 128, 150, 3.4, '#b5543a');
  // tower windows (one goes dark)
  const win = (x, y, lit) => { rrect(c, x - 11, y - 16, 22, 32, 10, lit ? '#ffd94d' : '#5d6b7a'); rrect(c, x - 11, y - 16, 22, 32, 10, 'rgba(255,255,255,.14)'); line(c, x, y - 16, x, y + 16, '#8a5f1c', 2); };
  rect(c, 186, 214, 40, 200, '#dfc9a4'); poly(c, [[180, 216], [232, 216], [206, 168]], '#a34a34');
  win(130, 238, true); win(130, 306, true); win(206, 238, !D('window'));
  // greenhouse arch, centre-right
  c.beginPath(); c.ellipse(520, 414, 196, 178, 0, Math.PI, TAU);
  c.fillStyle = 'rgba(214,240,238,.55)'; c.fill();
  c.strokeStyle = '#5d7a6a'; c.lineWidth = 5; c.stroke();
  c.save(); c.beginPath(); c.ellipse(520, 414, 196, 178, 0, Math.PI, TAU); c.clip();
  c.strokeStyle = 'rgba(93,122,106,.55)'; c.lineWidth = 2.5;
  for (let x = 356; x <= 684; x += 41) { c.beginPath(); c.moveTo(x, 414); c.lineTo(x, 226); c.stroke(); }
  for (let y = 268; y <= 400; y += 44) { c.beginPath(); c.moveTo(324, y); c.lineTo(716, y); c.stroke(); }
  // giant leaves inside
  leaf(c, 420, 414, 120, -1.15, '#4e9a5f'); leaf(c, 452, 414, 140, -1.45, '#63b374');
  leaf(c, 600, 414, 128, -1.95, '#4e9a5f'); leaf(c, 640, 414, 104, -2.25, '#7cc48a');
  leaf(c, 520, 414, 96, -1.57, '#57a868');
  flower(c, 452, 318, 13, '#ff9db1', '#ffd94d'); flower(c, 612, 300, 11, '#c3a6ff', '#fff3c4');
  flower(c, 540, 352, 10, '#ffb26b', '#c6452c');
  c.restore();
  rect(c, 500, 356, 40, 58, '#7a5a38'); rrect(c, 506, 364, 28, 50, 12, '#5d4326');
  circle(c, 530, 392, 3, '#e9b84f');
  // hanging lanterns on a string
  c.beginPath(); c.moveTo(196, 150); c.quadraticCurveTo(400, 216, 640, 150);
  c.strokeStyle = 'rgba(80,58,32,.65)'; c.lineWidth = 2.5; c.stroke();
  lantern(c, 262, 188, 1.0, 'rgba(255,190,90,.55)', '#ffb26b');
  lantern(c, 330, 206, 1.05, D('lantern') ? 'rgba(90,220,205,.6)' : 'rgba(255,190,90,.55)', D('lantern') ? '#3fbfae' : '#ffcf7d');
  lantern(c, 402, 214, 1.0, 'rgba(255,190,90,.55)', '#ff9db1');
  lantern(c, 474, 206, 1.0, 'rgba(255,190,90,.55)', '#ffb26b');
  lantern(c, 548, 186, 0.95, 'rgba(255,190,90,.55)', '#ffcf7d');
  butterfly(c, 560, 250, 1.25, D('butterfly') ? '#7d6bff' : '#ff8fab', D('butterfly') ? '#ffd94d' : '#fff3c4');
  butterfly(c, 300, 300, 0.85, '#6bc7d6', '#ffffff');
  // ground + winding path
  rect(c, 0, 414, W, H - 414, grad(c, 0, 414, 0, H, [[0, '#8fce8f'], [1, '#5da868']]));
  poly(c, [[330, 560], [398, 560], [392, 470], [420, 414], [470, 414], [436, 478], [452, 560]], '#ecd9ae');
  for (let i = 0; i < 6; i++) ellipse(c, 386 + (i % 2) * 30, 540 - i * 21, 17, 6.5, 'rgba(190,160,105,.55)');
  grassTufts(c, 12345, 430, 548, 'rgba(46,110,58,.65)');
  // signpost
  rect(c, 350, 356, 9, 66, '#7a5a38');
  const dir = D('sign') ? -1 : 1;
  poly(c, [[354, 352], [354 + 52 * dir, 352], [354 + 66 * dir, 363], [354 + 52 * dir, 374], [354, 374]], '#a9743f');
  poly(c, [[354, 380], [354 - 44 * dir, 380], [354 - 56 * dir, 390], [354 - 44 * dir, 400], [354, 400]], '#8a5f33');
  circle(c, 354, 350, 6, '#e9b84f');
  // fountain, left-centre
  ellipse(c, 262, 414, 62, 15, '#b9cdd6'); ellipse(c, 262, 410, 56, 12, '#8fd0e8');
  rect(c, 254, 366, 16, 44, '#9fb6c2'); ellipse(c, 262, 366, 30, 8, '#b9cdd6');
  ellipse(c, 262, 363, 25, 6, '#8fd0e8'); circle(c, 262, 348, 6, '#9fb6c2');
  c.strokeStyle = 'rgba(140,210,240,.9)'; c.lineWidth = 2.6;
  for (const dx of [-38, -20, 0, 20, 38]) {
    c.beginPath(); c.moveTo(262, 348);
    c.quadraticCurveTo(262 + dx * 0.7, 330, 262 + dx * 1.35, 406); c.stroke();
  }
  // bench with cushion
  rect(c, 402, 428, 104, 10, '#7a5a38'); rect(c, 402, 452, 104, 10, '#7a5a38');
  rrect(c, 410, 436, 88, 17, 7, D('cushion') ? '#7d6bff' : '#e05a4e');
  rect(c, 408, 462, 9, 26, '#5d4326'); rect(c, 492, 462, 9, 26, '#5d4326');
  rect(c, 402, 414, 8, 40, '#7a5a38'); rect(c, 498, 414, 8, 40, '#7a5a38');
  // cat on the grass
  ellipse(c, 238, 476, 52, 10, 'rgba(46,110,58,.35)');
  cat(c, 238, 452, 1.35, '#f2a65a', !D('cat'));
  // big potted plant, far left
  poly(c, [[58, 462], [126, 462], [116, 516], [68, 516]], D('pot') ? '#3f8fbf' : '#c96f4a');
  rect(c, 52, 450, 80, 16, D('pot') ? '#2f6f96' : '#a85538');
  leaf(c, 92, 452, 86, -1.9, '#4e9a5f'); leaf(c, 92, 452, 98, -1.45, '#63b374');
  leaf(c, 92, 452, 84, -1.0, '#57a868'); leaf(c, 92, 452, 64, -2.35, '#7cc48a');
  flower(c, 66, 392, 10, '#ff9db1', '#ffd94d'); flower(c, 122, 386, 9, '#ffd94d', '#e07a2e');
  // flower bed, right
  ellipse(c, 648, 502, 96, 34, '#6db374');
  const petal = D('flowers') ? '#6bc7d6' : '#ff7d9c';
  const spots = [[596, 486], [636, 472], [678, 484], [614, 508], [660, 510], [700, 502], [648, 492]];
  for (const [x, y] of spots) { line(c, x, y + 16, x, y + 4, '#3f7d4a', 2.5); flower(c, x, y, 10, petal, '#fff3c4'); }
  flower(c, 580, 520, 8, '#ffd94d', '#e07a2e'); flower(c, 716, 526, 8, '#c3a6ff', '#fff3c4');
  // watering can (it moves)
  const canX = D('can') ? 512 : 566, canY = 492;
  rrect(c, canX - 22, canY - 16, 44, 34, 7, '#4e9a8f');
  poly(c, [[canX - 22, canY - 8], [canX - 44, canY - 24], [canX - 38, canY - 30], [canX - 18, canY - 18]], '#3d7f75');
  circle(c, canX - 42, canY - 27, 7, '#357066');
  c.beginPath(); c.arc(canX + 24, canY, 13, -1.2, 1.2); c.strokeStyle = '#357066'; c.lineWidth = 5; c.stroke();
  ellipse(c, canX, canY - 17, 15, 5, '#357066');
  // scattered small flowers + stones
  const small = [[168, 516], [300, 532], [356, 500], [140, 470], [724, 452], [40, 540]];
  for (const [x, y] of small) flower(c, x, y, 6.5, '#ffffff', '#ffd94d');
  ellipse(c, 196, 536, 20, 8, 'rgba(150,150,140,.6)'); ellipse(c, 540, 540, 24, 9, 'rgba(150,150,140,.5)');
}

/* =====================================================================
   SCENE 2 — Night Harbor Market
   ===================================================================== */
const DIFFS_2 = [
  { id: 'moon',    x: 118, y: 82,  r: 42, name: 'the moon changed phase' },
  { id: 'star',    x: 330, y: 64,  r: 34, name: 'a bright star appeared' },
  { id: 'beam',    x: 612, y: 118, r: 52, name: 'the lighthouse beam swung away' },
  { id: 'sail',    x: 238, y: 300, r: 48, name: 'the sail changed colour' },
  { id: 'flag',    x: 452, y: 196, r: 38, name: 'the harbour flag flipped' },
  { id: 'awning',  x: 128, y: 356, r: 52, name: 'the stall awning changed stripes' },
  { id: 'fishsign',x: 330, y: 330, r: 42, name: 'the fish on the sign turned around' },
  { id: 'lanterns',x: 560, y: 300, r: 46, name: 'one string lantern went out' },
  { id: 'cat2',    x: 656, y: 452, r: 50, name: 'the harbour cat changed colour' },
  { id: 'crates',  x: 470, y: 478, r: 48, name: 'a crate vanished' },
  { id: 'buoy',    x: 150, y: 492, r: 42, name: 'the buoy lost its stripe' },
  { id: 'window2', x: 700, y: 250, r: 40, name: 'a cottage window lit up' },
];
function drawHarbor(c, alt) {
  const D = id => alt && DIFFS_2.some(d => d.id === id);
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, H, [[0, '#14264d'], [0.45, '#1d3a63'], [0.72, '#27506e'], [1, '#173a4d']]));
  // stars (deterministic)
  let s = 987654;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 110; i++) {
    const x = rnd() * W, y = rnd() * 300, r = 0.8 + rnd() * 1.7;
    circle(c, x, y, r, `rgba(255,246,214,${0.35 + rnd() * 0.6})`);
  }
  if (D('star')) { star(c, 330, 64, 15, '#ffe98a'); circle(c, 330, 64, 26, 'rgba(255,233,138,.18)'); }
  else star(c, 330, 64, 7, 'rgba(255,246,214,.8)');
  // moon
  const mg = c.createRadialGradient(118, 82, 8, 118, 82, 84);
  mg.addColorStop(0, 'rgba(255,240,190,.55)'); mg.addColorStop(1, 'rgba(255,240,190,0)');
  circle(c, 118, 82, 84, mg);
  circle(c, 118, 82, 34, '#f7e8b8');
  circle(c, 106, 70, 7, 'rgba(210,190,140,.55)'); circle(c, 130, 94, 5, 'rgba(210,190,140,.5)');
  circle(c, 124, 66, 4, 'rgba(210,190,140,.45)');
  if (D('moon')) circle(c, 140, 72, 30, '#1a3260');
  cloud(c, 300, 108, 0.9, 'rgba(38,62,102,.9)'); cloud(c, 540, 66, 0.7, 'rgba(38,62,102,.85)');
  // lighthouse on the rocks, right
  poly(c, [[648, 330], [760, 330], [760, 420], [668, 420]], '#2c3e55');
  poly(c, [[668, 420], [700, 356], [736, 420]], '#24344a');
  const beamTo = D('beam') ? [760, 250] : [452, 66];
  poly(c, [[700, 118], beamTo, [beamTo[0], beamTo[1] + 74]], 'rgba(255,236,160,.20)');
  poly(c, [[700, 118], beamTo, [beamTo[0], beamTo[1] + 40]], 'rgba(255,236,160,.16)');
  poly(c, [[678, 330], [722, 330], [714, 150], [686, 150]], '#f2ead8');
  poly(c, [[683, 268], [717, 268], [714, 222], [686, 222]], '#c6452c');
  poly(c, [[687, 196], [713, 196], [711, 162], [689, 162]], '#c6452c');
  rect(c, 682, 138, 36, 14, '#33475f');
  rrect(c, 688, 108, 24, 32, 4, '#ffd94d'); circle(c, 700, 124, 8, '#fff6cf');
  poly(c, [[682, 110], [718, 110], [700, 84]], '#33475f'); circle(c, 700, 80, 4.5, '#e9b84f');
  rrect(c, 693, 292, 14, 38, 6, '#33475f');
  // cottage behind the market, far right
  rect(c, 664, 238, 84, 74, '#e6d3ae'); poly(c, [[656, 240], [756, 240], [706, 198]], '#8a4a3a');
  rect(c, 726, 206, 14, 30, '#b9a888');
  rrect(c, 682, 262, 20, 24, 3, '#ffd94d'); line(c, 692, 262, 692, 286, '#8a6f45', 2);
  rrect(c, 716, 262, 20, 24, 3, D('window2') ? '#ffd94d' : '#33475f');
  line(c, 726, 262, 726, 286, '#8a6f45', 2);
  rrect(c, 698, 292, 18, 20, 3, '#7a5a38');
  // sea
  rect(c, 0, 386, W, H - 386, grad(c, 0, 386, 0, H, [[0, '#1d4e63'], [1, '#123447']]));
  c.strokeStyle = 'rgba(150,220,235,.4)'; c.lineWidth = 2.4; c.lineCap = 'round';
  let ws = 24680;
  const wrnd = () => (ws = (ws * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 42; i++) {
    const x = 16 + wrnd() * (W - 60), y = 398 + wrnd() * 140, len = 16 + wrnd() * 30;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 4, x + len, y); c.stroke();
  }
  // moonlight path on the water
  for (let i = 0; i < 9; i++) ellipse(c, 118 + (i % 3 - 1) * 14, 404 + i * 16, 30 - i * 1.6, 3.4, 'rgba(247,232,184,.30)');
  // sailboat, left-centre
  line(c, 238, 268, 238, 392, '#5d4326', 5);
  poly(c, [[246, 278], [246, 384], [316, 384]], D('sail') ? '#ff8a5c' : '#f7ecd7');
  poly(c, [[230, 292], [230, 384], [176, 384]], D('sail') ? '#f7ecd7' : '#ffd9a8');
  line(c, 246, 330, 282, 330, 'rgba(160,120,70,.5)', 2.5);
  poly(c, [[168, 392], [324, 392], [300, 424], [192, 424]], '#8a4a3a');
  rect(c, 168, 388, 156, 8, '#a9743f');
  lantern(c, 306, 372, 0.8, 'rgba(255,190,90,.6)', '#ffcf7d');
  ellipse(c, 246, 434, 78, 7, 'rgba(150,220,235,.25)');
  // small rowboat
  poly(c, [[356, 452], [446, 452], [428, 476], [372, 476]], '#4e7d8f');
  rect(c, 356, 448, 90, 7, '#6ba3b5');
  line(c, 404, 452, 452, 428, '#a9743f', 4); ellipse(c, 404, 486, 52, 6, 'rgba(150,220,235,.22)');
  // quay
  rect(c, 0, 404, 470, 14, '#6b5a48');
  for (let x = 8; x < 470; x += 34) line(c, x, 404, x, 418, 'rgba(0,0,0,.25)', 2);
  rect(c, 470, 418, 290, 142, '#57493a');
  for (let x = 486; x < 760; x += 36) line(c, x, 418, x, 560, 'rgba(0,0,0,.18)', 2);
  // market stall, left
  rect(c, 58, 372, 10, 66, '#7a5a38'); rect(c, 196, 372, 10, 66, '#7a5a38');
  for (let i = 0; i < 7; i++) {
    const colA = D('awning') ? '#3f8fbf' : '#c6452c', colB = '#f7ecd7';
    poly(c, [[44 + i * 25, 372], [69 + i * 25, 372], [62 + i * 25, 330], [51 + i * 25, 330]], i % 2 ? colB : colA);
  }
  rect(c, 52, 424, 162, 14, '#8a5f33');
  const goods = ['#ff9d5c', '#ffd94d', '#ff7d9c', '#9ed08a', '#ffb26b', '#ff8a5c'];
  goods.forEach((gcol, i) => { circle(c, 76 + i * 24, 414, 10, gcol); circle(c, 84 + i * 24, 404, 9, gcol); });
  // fish sign stall, centre
  rect(c, 292, 356, 10, 82, '#7a5a38'); rect(c, 392, 356, 10, 82, '#7a5a38');
  for (let i = 0; i < 6; i++)
    poly(c, [[282 + i * 22, 356], [304 + i * 22, 356], [298 + i * 22, 320], [288 + i * 22, 320]], i % 2 ? '#f7ecd7' : '#1f6f6b');
  rrect(c, 306, 306, 84, 40, 8, '#f7ecd7'); rrect(c, 306, 306, 84, 40, 8, 'rgba(180,140,80,.15)');
  const fx = 348, fdir = D('fishsign') ? -1 : 1;
  ellipse(c, fx, 326, 24, 11, '#4e9ab5');
  poly(c, [[fx - 22 * fdir, 326], [fx - 38 * fdir, 314], [fx - 38 * fdir, 338]], '#35708c');
  circle(c, fx + 14 * fdir, 322, 3, '#14264d');
  c.beginPath(); c.arc(fx + 2 * fdir, 326, 8, -1.1, 1.1); c.strokeStyle = '#35708c'; c.lineWidth = 2.4; c.stroke();
  rect(c, 288, 424, 120, 14, '#8a5f33');
  for (let i = 0; i < 4; i++) ellipse(c, 312 + i * 28, 412, 12, 6, '#b9d6e2');
  // flag pole between stalls
  line(c, 452, 300, 452, 168, '#d9c9a8', 4); circle(c, 452, 164, 5, '#e9b84f');
  const fdir2 = D('flag') ? -1 : 1;
  poly(c, [[452, 172], [452 + 52 * fdir2, 184], [452, 198]], '#e05a4e');
  poly(c, [[452, 172], [452 + 52 * fdir2, 184], [452, 186]], '#ffd94d');
  // string lanterns over the quay (one goes out)
  c.beginPath(); c.moveTo(420, 252); c.quadraticCurveTo(560, 316, 700, 252);
  c.strokeStyle = 'rgba(220,200,160,.6)'; c.lineWidth = 2.2; c.stroke();
  const stringAt = t => [420 + 280 * t, 252 + Math.sin(t * Math.PI) * 46];
  [0.14, 0.32, 0.5, 0.68, 0.86].forEach((t, i) => {
    const [x, y] = stringAt(t);
    const out = D('lanterns') && i === 2;
    lantern(c, x, y + 22, 0.9, out ? 'rgba(0,0,0,0)' : 'rgba(255,190,90,.55)',
      out ? '#4a4238' : ['#ff9db1', '#ffcf7d', '#ffb26b', '#ffcf7d', '#9ed0c8'][i]);
  });
  // crates on the quay (one vanishes)
  const crate = (x, y, col) => {
    rrect(c, x, y, 52, 44, 4, col);
    line(c, x, y, x + 52, y + 44, 'rgba(0,0,0,.22)', 3); line(c, x + 52, y, x, y + 44, 'rgba(0,0,0,.22)', 3);
    rrect(c, x, y, 52, 44, 4, 'rgba(255,255,255,.06)');
  };
  crate(438, 470, '#a9743f'); crate(494, 470, '#8a5f33');
  if (!D('crates')) crate(466, 426, '#b98a4e');
  circle(c, 462, 462, 9, '#ff9d5c'); circle(c, 482, 460, 9, '#ffd94d'); circle(c, 520, 462, 9, '#ff7d9c');
  // barrels + rope coil
  const barrel = (x, y) => {
    ellipse(c, x, y, 20, 7, '#8a5f33'); rect(c, x - 20, y, 40, 42, '#a9743f');
    ellipse(c, x, y + 42, 20, 7, '#7a4f28');
    line(c, x - 20, y + 12, x + 20, y + 12, '#5d4326', 3); line(c, x - 20, y + 30, x + 20, y + 30, '#5d4326', 3);
  };
  barrel(596, 470); barrel(640, 478);
  ring(c, 566, 530, 20, '#c9ab6d', 5); ring(c, 566, 530, 12, '#b98a4e', 4);
  // harbour cat on a crate
  crate(622, 470, '#8a5f33');
  cat(c, 650, 446, 1.15, D('cat2') ? '#8d99ae' : '#3c3a44', false);
  // buoy in the water (stripe vanishes)
  ellipse(c, 150, 514, 30, 7, 'rgba(150,220,235,.3)');
  poly(c, [[132, 512], [168, 512], [160, 478], [140, 478]], '#e05a4e');
  if (!D('buoy')) rect(c, 137, 490, 26, 9, '#f7ecd7');
  circle(c, 150, 472, 6, '#ffd94d'); line(c, 150, 478, 150, 466, '#5d4326', 3);
  // gulls asleep on posts
  for (const px of [96, 540]) {
    rect(c, px - 4, 452, 8, 44, '#5d4326');
    ellipse(c, px, 444, 15, 9, '#eef2f4'); circle(c, px + 13, 438, 6.5, '#eef2f4');
    poly(c, [[px + 18, 438], [px + 27, 441], [px + 18, 443]], '#ffb26b');
    circle(c, px + 15, 437, 1.6, '#14264d');
  }
}

/* =====================================================================
   SCENE 3 — Dusk Observatory
   ===================================================================== */
const DIFFS_3 = [
  { id: 'balloon',  x: 150, y: 118, r: 54, name: 'the balloon changed its stripes' },
  { id: 'comet',    x: 470, y: 84,  r: 46, name: 'the comet lost its tail' },
  { id: 'telescope',x: 560, y: 252, r: 54, name: 'the telescope tilted the other way' },
  { id: 'domeflag', x: 662, y: 206, r: 40, name: 'the dome flag changed colour' },
  { id: 'owl',      x: 300, y: 300, r: 42, name: 'the owl closed its eyes' },
  { id: 'pine',     x: 92,  y: 372, r: 52, name: 'a pine tree shrank' },
  { id: 'tent',     x: 210, y: 470, r: 54, name: 'the tent changed colour' },
  { id: 'campfire', x: 360, y: 492, r: 46, name: 'the campfire grew' },
  { id: 'fox',      x: 492, y: 486, r: 50, name: 'the fox lost its white tail-tip' },
  { id: 'mushrooms',x: 640, y: 500, r: 46, name: 'a mushroom appeared' },
  { id: 'sign3',    x: 420, y: 398, r: 42, name: 'the trail sign gained a star' },
  { id: 'window3',  x: 650, y: 392, r: 42, name: 'the observatory door window went dark' },
];
function drawObservatory(c, alt) {
  const D = id => alt && DIFFS_3.some(d => d.id === id);
  rect(c, 0, 0, W, H, grad(c, 0, 0, 0, H, [[0, '#2c2a5e'], [0.4, '#6b4a7d'], [0.68, '#c96f5a'], [0.85, '#e8a06a'], [1, '#7d9a6a']]));
  let s = 13579;
  const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * 260;
    circle(c, x, y, 0.8 + rnd() * 1.6, `rgba(255,246,214,${0.3 + rnd() * 0.65})`);
  }
  star(c, 356, 66, 9, '#ffe98a'); star(c, 700, 60, 7, '#fff3c4'); star(c, 250, 140, 6, '#ffe98a');
  // comet (tail vanishes)
  circle(c, 470, 84, 9, '#fff6cf'); circle(c, 470, 84, 20, 'rgba(255,246,207,.25)');
  if (!D('comet')) {
    poly(c, [[476, 78], [580, 34], [586, 44], [482, 92]], 'rgba(180,230,255,.55)');
    poly(c, [[474, 90], [556, 66], [560, 74], [480, 96]], 'rgba(255,220,170,.5)');
  }
  // crescent moon
  circle(c, 664, 92, 24, '#f7e8b8'); circle(c, 678, 84, 21, '#37336a');
  // hot-air balloon (stripes change)
  const bx = 150, by = 118;
  const stripes = D('balloon') ? ['#3f8fbf', '#f7ecd7', '#3fbfae', '#f7ecd7', '#3f8fbf']
                               : ['#e05a4e', '#f7ecd7', '#ffb26b', '#f7ecd7', '#e05a4e'];
  c.save();
  c.beginPath(); c.ellipse(bx, by, 52, 60, 0, 0, TAU); c.clip();
  stripes.forEach((col, i) => rect(c, bx - 52 + i * 21, by - 62, 21, 124, col));
  ellipse(c, bx - 16, by - 26, 18, 30, 'rgba(255,255,255,.28)', 0.4);
  c.restore();
  c.beginPath(); c.ellipse(bx, by, 52, 60, 0, 0, TAU);
  c.strokeStyle = 'rgba(60,40,60,.45)'; c.lineWidth = 2.5; c.stroke();
  line(c, bx - 34, by + 48, bx - 16, by + 84, '#5d4326', 2.2);
  line(c, bx + 34, by + 48, bx + 16, by + 84, '#5d4326', 2.2);
  rrect(c, bx - 19, by + 84, 38, 28, 4, '#a9743f');
  line(c, bx - 19, by + 94, bx + 19, by + 94, 'rgba(0,0,0,.25)', 2.5);
  circle(c, bx, by + 78, 8, '#f2c49b');                       // tiny pilot
  poly(c, [[bx - 10, by + 74], [bx + 10, by + 74], [bx, by + 60]], '#c6452c');
  // layered mountains with snow
  poly(c, [[0, 356], [120, 238], [238, 330], [348, 252], [470, 344], [586, 262], [700, 338], [760, 300], [760, 440], [0, 440]], '#4a4478');
  for (const [x, y] of [[120, 238], [348, 252], [586, 262]])
    poly(c, [[x - 26, y + 34], [x, y], [x + 26, y + 34], [x + 10, y + 24], [x, y + 36], [x - 12, y + 22]], '#f2ecf7');
  poly(c, [[0, 410], [170, 330], [340, 402], [520, 336], [760, 404], [760, 480], [0, 480]], '#3d5a4a');
  // observatory, right
  rect(c, 566, 316, 168, 128, '#e6d3ae');
  for (let y = 340; y < 440; y += 24) line(c, 566, y, 734, y, 'rgba(150,115,70,.3)', 2);
  c.beginPath(); c.ellipse(650, 318, 92, 84, 0, Math.PI, TAU);
  c.fillStyle = '#7d8aa8'; c.fill(); c.strokeStyle = '#57637f'; c.lineWidth = 4; c.stroke();
  c.save(); c.beginPath(); c.ellipse(650, 318, 92, 84, 0, Math.PI, TAU); c.clip();
  c.strokeStyle = 'rgba(87,99,127,.6)'; c.lineWidth = 2.5;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(650, 318, Math.abs(i) * 26 + 8, 84, 0, Math.PI, TAU); c.stroke(); }
  rect(c, 636, 226, 30, 92, '#2c2a4a');                        // dome slit
  c.restore();
  // telescope poking out (tilts the other way)
  c.save(); c.translate(560, 262); c.rotate(D('telescope') ? 0.5 : -0.42);
  rrect(c, -14, -86, 30, 104, 12, '#c9a24a');
  rrect(c, -18, -96, 38, 20, 8, '#8a5f1c');
  rrect(c, -8, 14, 18, 16, 5, '#57637f');
  ring(c, 1, -40, 17, '#8a5f1c', 4);
  c.restore();
  line(c, 560, 276, 532, 330, '#57637f', 6); line(c, 560, 276, 590, 330, '#57637f', 6);
  // dome flag
  line(c, 648, 238, 648, 196, '#d9c9a8', 3.5);
  poly(c, [[648, 198], [684, 207], [648, 218]], D('domeflag') ? '#3fbfae' : '#e05a4e');
  star(c, 660, 207, 5.5, '#fff3c4');
  // door + windows
  rrect(c, 632, 372, 36, 72, 16, '#7a5a38');
  circle(c, 650, 394, 10, D('window3') ? '#33475f' : '#ffd94d');
  ring(c, 650, 394, 10, '#5d4326', 3); circle(c, 660, 414, 3, '#e9b84f');
  rrect(c, 586, 348, 24, 30, 4, '#ffd94d'); line(c, 598, 348, 598, 378, '#8a6f45', 2);
  rrect(c, 692, 348, 24, 30, 4, '#ffd94d'); line(c, 704, 348, 704, 378, '#8a6f45', 2);
  lantern(c, 612, 402, 0.85, 'rgba(255,190,90,.55)', '#ffcf7d');
  // meadow
  rect(c, 0, 444, W, H - 444, grad(c, 0, 444, 0, H, [[0, '#5d8a5a'], [1, '#3f6b45']]));
  grassTufts(c, 777, 456, 550, 'rgba(30,80,40,.6)', 40);
  // pines (one shrinks)
  pine(c, 92, 444, D('pine') ? 0.62 : 1.25, '#2e5a44', '#3d7a58');
  pine(c, 168, 452, 0.95, '#2e5a44', '#3d7a58');
  pine(c, 470, 448, 0.8, '#2e5a44', '#3d7a58');
  pine(c, 36, 458, 0.85, '#2e5a44', '#3d7a58');
  // owl on a branch (eyes close)
  line(c, 252, 330, 348, 318, '#5d4326', 7);
  leaf(c, 262, 326, 34, -0.5, '#3d7a58'); leaf(c, 336, 320, 30, -2.6, '#3d7a58');
  ellipse(c, 300, 300, 21, 26, '#a9743f'); ellipse(c, 300, 308, 14, 17, '#e8d7b8');
  poly(c, [[284, 282], [288, 266], [296, 280]], '#8a5f33');
  poly(c, [[316, 282], [312, 266], [304, 280]], '#8a5f33');
  if (D('owl')) {
    line(c, 286, 294, 296, 294, '#3a2c20', 3); line(c, 304, 294, 314, 294, '#3a2c20', 3);
  } else {
    circle(c, 291, 294, 6.5, '#fff'); circle(c, 309, 294, 6.5, '#fff');
    circle(c, 291, 294, 3.2, '#26221e'); circle(c, 309, 294, 3.2, '#26221e');
    circle(c, 292.5, 292.5, 1.1, '#fff'); circle(c, 310.5, 292.5, 1.1, '#fff');
  }
  poly(c, [[296, 302], [304, 302], [300, 308]], '#e07a2e');
  line(c, 292, 326, 292, 332, '#e07a2e', 3); line(c, 308, 326, 308, 332, '#e07a2e', 3);
  // tent (changes colour)
  const tentCol = D('tent') ? '#3f8fbf' : '#e07a2e';
  poly(c, [[140, 512], [210, 420], [280, 512]], tentCol);
  poly(c, [[210, 420], [280, 512], [238, 512]], 'rgba(0,0,0,.16)');
  poly(c, [[186, 512], [210, 462], [234, 512]], '#5d3a26');
  poly(c, [[210, 462], [234, 512], [210, 512]], '#ffd9a8');
  line(c, 140, 512, 118, 528, '#d9c9a8', 2); line(c, 280, 512, 302, 528, '#d9c9a8', 2);
  lantern(c, 150, 470, 0.8, 'rgba(255,190,90,.6)', '#ffcf7d');
  // trail sign (gains a star)
  rect(c, 415, 392, 9, 62, '#7a5a38');
  rrect(c, 382, 366, 76, 30, 6, '#a9743f');
  poly(c, [[392, 381], [428, 381], [420, 373], [428, 373], [440, 381], [428, 389], [420, 389], [428, 381]], '#f7ecd7');
  if (D('sign3')) star(c, 448, 381, 8, '#ffd94d');
  // campfire (grows)
  const fire = D('campfire') ? 1.55 : 1.0;
  ellipse(c, 360, 520, 44, 11, 'rgba(0,0,0,.22)');
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU;
    ellipse(c, 360 + Math.cos(a) * 38, 518 + Math.sin(a) * 8, 9, 6, '#8d99ae');
  }
  line(c, 332, 518, 388, 506, '#6b4a2c', 8); line(c, 388, 518, 332, 506, '#7a5a38', 8);
  const flame = (x, y, wdt, hgt, col) => {
    c.beginPath(); c.moveTo(x - wdt, y);
    c.quadraticCurveTo(x - wdt * 0.7, y - hgt * 0.55, x, y - hgt);
    c.quadraticCurveTo(x + wdt * 0.7, y - hgt * 0.55, x + wdt, y);
    c.closePath(); c.fillStyle = col; c.fill();
  };
  const fg = c.createRadialGradient(360, 496, 4, 360, 496, 74 * fire);
  fg.addColorStop(0, 'rgba(255,180,80,.5)'); fg.addColorStop(1, 'rgba(255,150,60,0)');
  circle(c, 360, 496, 74 * fire, fg);
  flame(360, 514, 21 * fire, 52 * fire, '#e05a2c');
  flame(360, 514, 14 * fire, 38 * fire, '#ffb26b');
  flame(360, 514, 7.5 * fire, 24 * fire, '#fff3c4');
  circle(c, 344, 478 - 14 * fire, 2.6, '#ffd94d'); circle(c, 374, 466 - 16 * fire, 2.2, '#ffb26b');
  circle(c, 360, 452 - 18 * fire, 2, '#ffd94d');
  // fox (white tail-tip vanishes)
  ellipse(c, 492, 518, 46, 9, 'rgba(0,0,0,.2)');
  ellipse(c, 492, 488, 34, 19, '#e07a2e');
  circle(c, 526, 470, 16, '#e07a2e');
  poly(c, [[514, 460], [516, 442], [524, 456]], '#c65f22');
  poly(c, [[530, 456], [540, 442], [542, 460]], '#c65f22');
  poly(c, [[536, 474], [556, 482], [536, 488]], '#f7ecd7');
  circle(c, 554, 481, 3, '#26221e'); circle(c, 530, 467, 2.4, '#26221e');
  c.beginPath(); c.arc(448, 478, 26, Math.PI * 0.55, Math.PI * 1.5);
  c.strokeStyle = '#e07a2e'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke();
  if (!D('fox')) circle(c, 437, 456, 10.5, '#f7ecd7');
  rect(c, 472, 500, 9, 20, '#c65f22'); rect(c, 508, 500, 9, 20, '#c65f22');
  ellipse(c, 476, 522, 9, 4.5, '#8a4a1e'); ellipse(c, 512, 522, 9, 4.5, '#8a4a1e');
  ellipse(c, 500, 496, 20, 11, '#f7e3c8');
  // mushrooms (one appears)
  const shroom = (x, y, s2, col) => {
    rrect(c, x - 5 * s2, y - 14 * s2, 10 * s2, 15 * s2, 4 * s2, '#f2e6cf');
    c.beginPath(); c.ellipse(x, y - 14 * s2, 17 * s2, 11 * s2, 0, Math.PI, TAU);
    c.fillStyle = col; c.fill();
    circle(c, x - 7 * s2, y - 19 * s2, 2.6 * s2, '#fff'); circle(c, x + 6 * s2, y - 22 * s2, 2.1 * s2, '#fff');
  };
  shroom(618, 522, 1.15, '#c6452c'); shroom(664, 528, 0.85, '#e07a2e');
  if (D('mushrooms')) shroom(642, 502, 1.3, '#7d6bff');
  // fireflies + small flowers
  for (const [x, y] of [[120, 486], [316, 440], [440, 462], [580, 470], [700, 452], [250, 532]])
    { circle(c, x, y, 3, '#ffe98a'); circle(c, x, y, 8, 'rgba(255,233,138,.25)'); }
  for (const [x, y] of [[96, 532], [540, 536], [716, 530]]) flower(c, x, y, 6.5, '#ff9db1', '#fff3c4');
}

const LEVELS = [
  { name: 'Dawn Glasshouse', diffs: DIFFS_1, draw: drawGlasshouse },
  { name: 'Night Harbor Market', diffs: DIFFS_2, draw: drawHarbor },
  { name: 'Dusk Observatory', diffs: DIFFS_3, draw: drawObservatory },
];

/* =====================================================================
   Game engine
   ===================================================================== */
const params = new URLSearchParams(location.search);
const SHOT = params.has('shot');
const state = {
  level: clamp(parseInt(params.get('level') || '0', 10) || 0, 0, 2),
  found: new Set(), mistakes: 0, hints: 3, score: 0, totalScore: 0,
  seconds: 0, penalty: 0, running: true, paused: false, finished: false,
  completed: new Set(), streak: 0, bestStreak: 0,
  marks: [],            // transient wrong-click crosses {x,y,t,panel}
  pulses: [],           // transient found / hint pulses {x,y,t,kind}
  reticle: { panel: 0, x: W / 2, y: H / 2, visible: false },
  sound: true, lastFoundName: '',
};
const panels = [$('panel-a'), $('panel-b')];
const ctxs = panels.map(p => p.getContext('2d'));
let audio = null;
function tone(freq, dur = 0.14, type = 'sine', vol = 0.16, when = 0) {
  if (!state.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* sound is a garnish, never a blocker */ }
}
const sndFound = () => { tone(880, .16, 'sine', .18); tone(1318, .22, 'sine', .15, .09); };
const sndWrong = () => tone(196, .2, 'triangle', .14);
const sndWin = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'sine', .16, i * .13));

function fmtTime(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function level() { return LEVELS[state.level]; }

function render(now = performance.now()) {
  const lv = level();
  for (let p = 0; p < 2; p++) {
    const c = ctxs[p];
    c.clearRect(0, 0, W, H);
    lv.draw(c, p === 1);
    // found markers: brass ring + check badge on BOTH pictures
    for (const d of lv.diffs) {
      if (!state.found.has(d.id)) continue;
      ring(c, d.x, d.y, d.r * 0.82, 'rgba(255,255,255,.92)', 7);
      ring(c, d.x, d.y, d.r * 0.82, '#1f8a70', 4);
      circle(c, d.x + d.r * 0.58, d.y - d.r * 0.58, 13, '#1f8a70');
      ring(c, d.x + d.r * 0.58, d.y - d.r * 0.58, 13, '#ffffff', 2.5);
      c.beginPath();
      c.moveTo(d.x + d.r * 0.58 - 6, d.y - d.r * 0.58);
      c.lineTo(d.x + d.r * 0.58 - 1.5, d.y - d.r * 0.58 + 5);
      c.lineTo(d.x + d.r * 0.58 + 6.5, d.y - d.r * 0.58 - 5);
      c.strokeStyle = '#fff'; c.lineWidth = 3.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    }
    // pulses (found celebration / hint)
    for (const pu of state.pulses) {
      const age = (now - pu.t) / 900;
      if (age > 1) continue;
      ring(c, pu.x, pu.y, 14 + age * 52, pu.kind === 'hint'
        ? `rgba(255,205,60,${1 - age})` : `rgba(60,220,170,${1 - age})`, 5 - age * 3);
    }
    // wrong-click crosses
    for (const m of state.marks) {
      if (m.panel !== p) continue;
      const age = (now - m.t) / 650;
      if (age > 1) continue;
      c.save(); c.globalAlpha = 1 - age;
      line(c, m.x - 13, m.y - 13, m.x + 13, m.y + 13, '#e03a2c', 5);
      line(c, m.x + 13, m.y - 13, m.x - 13, m.y + 13, '#e03a2c', 5);
      c.restore();
    }
    // keyboard reticle
    if (state.reticle.visible && state.reticle.panel === p) {
      const { x, y } = state.reticle;
      ring(c, x, y, 20, 'rgba(255,255,255,.9)', 5);
      ring(c, x, y, 20, '#b8862e', 3);
      line(c, x - 30, y, x - 12, y, '#b8862e', 3); line(c, x + 12, y, x + 30, y, '#b8862e', 3);
      line(c, x, y - 30, x, y - 12, '#b8862e', 3); line(c, x, y + 12, x, y + 30, '#b8862e', 3);
      circle(c, x, y, 3, '#b8862e');
    }
    if (state.paused && !state.finished) {
      rect(c, 0, 0, W, H, 'rgba(30,36,54,.55)');
      c.fillStyle = '#fff'; c.font = 'bold 44px Georgia,serif'; c.textAlign = 'center';
      c.fillText('Paused', W / 2, H / 2);
      c.font = 'italic 20px Georgia,serif';
      c.fillText('press P or the Pause button to keep looking', W / 2, H / 2 + 38);
    }
  }
  state.pulses = state.pulses.filter(pu => now - pu.t < 900);
  state.marks = state.marks.filter(m => now - m.t < 650);
}

function syncHud() {
  const lv = level(), total = lv.diffs.length, found = state.found.size;
  $('hud-level').textContent = (state.level + 1) + ' · ' + lv.name;
  $('hud-found').textContent = found + ' / ' + total;
  $('hud-remaining').textContent = String(total - found);
  $('hud-time').textContent = fmtTime(state.seconds + state.penalty);
  $('hud-score').textContent = String(state.totalScore + state.score);
  $('hud-mistakes').textContent = String(state.mistakes);
  $('hint-count').textContent = '(' + state.hints + ')';
  $('btn-hint').disabled = state.hints <= 0 || state.finished;
  $('btn-pause').textContent = state.paused ? '▶ Resume' : '⏸ Pause';
  $('btn-sound').textContent = state.sound ? '🔊 Sound on' : '🔇 Sound off';
  document.querySelectorAll('.level-btn').forEach((b, i) =>
    b.classList.toggle('active', i === state.level));
  $('level-stars').textContent = LEVELS.map((_, i) => state.completed.has(i) ? '★' : '☆').join(' ');
  const dots = $('dots');
  dots.innerHTML = '';
  lv.diffs.forEach(d => {
    const el = document.createElement('span');
    el.className = 'dot' + (state.found.has(d.id) ? ' on' : '');
    el.textContent = state.found.has(d.id) ? '✓' : '';
    el.title = state.found.has(d.id) ? d.name : 'still hiding…';
    dots.appendChild(el);
  });
  $('found-names').textContent = state.lastFoundName
    ? '✓ ' + state.lastFoundName + (total - found > 0 ? ` — ${total - found} still hiding.` : ' — that was the last one!')
    : 'Nothing found yet — look closely at colours, counts and small objects.';
}

function startLevel(idx, keepScore = true) {
  state.level = clamp(idx, 0, LEVELS.length - 1);
  state.found = new Set(); state.mistakes = 0; state.hints = 3;
  state.seconds = 0; state.penalty = 0; state.paused = false;
  state.finished = false; state.streak = 0; state.lastFoundName = '';
  state.marks = []; state.pulses = [];
  if (!keepScore) { state.score = 0; state.totalScore = 0; state.completed = new Set(); }
  else state.score = 0;
  $('overlay').hidden = true;
  syncHud(); render();
}

function guess(x, y, panel) {
  if (state.paused || state.finished) return;
  const lv = level();
  let best = null, bestDist = Infinity;
  for (const d of lv.diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 12 && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    state.found.add(best.id);
    state.streak += 1; state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gain = 100 + Math.min(50, (state.streak - 1) * 10);
    state.score += gain;
    state.lastFoundName = best.name + ` (+${gain})`;
    state.pulses.push({ x: best.x, y: best.y, t: performance.now(), kind: 'found' });
    sndFound();
    if (state.found.size === lv.diffs.length) finishLevel();
  } else {
    state.mistakes += 1; state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.penalty += 5;
    state.marks.push({ x, y, t: performance.now(), panel });
    sndWrong();
  }
  syncHud(); render();
}

function finishLevel() {
  state.finished = true;
  state.completed.add(state.level);
  const timeBonus = Math.max(0, 600 - (state.seconds + state.penalty) * 2);
  const cleanBonus = state.mistakes === 0 ? 250 : 0;
  state.score += timeBonus + cleanBonus;
  state.totalScore += state.score;
  const finalScore = state.score; state.score = 0;
  sndWin();
  const all = state.completed.size === LEVELS.length;
  $('overlay-title').textContent = all ? '🏆 Conservatory mastered!' : '★ Scene complete!';
  $('overlay-text').textContent = all
    ? 'Every quiet change in all three scenes, found. The clockwork garden is yours.'
    : `All twelve changes in “${level().name}” found. The next scene is already ticking…`;
  $('overlay-stats').innerHTML =
    `<div><b>${fmtTime(state.seconds + state.penalty)}</b><span>time</span></div>` +
    `<div><b>${state.mistakes}</b><span>mistakes</span></div>` +
    `<div><b>${state.bestStreak}</b><span>best streak</span></div>` +
    `<div><b>${finalScore}</b><span>scene score</span></div>` +
    `<div><b>${state.totalScore}</b><span>total score</span></div>`;
  $('overlay-next').textContent = all ? '↺ Play again from scene 1'
    : 'Next scene: ' + LEVELS[(state.level + 1) % LEVELS.length].name + ' →';
  $('overlay').hidden = false;
  syncHud();
}

function useHint() {
  if (state.hints <= 0 || state.paused || state.finished) return;
  const left = level().diffs.filter(d => !state.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hints -= 1; state.score = Math.max(0, state.score - 40);
  const t = performance.now();
  state.pulses.push({ x: d.x, y: d.y, t, kind: 'hint' });
  setTimeout(() => { state.pulses.push({ x: d.x, y: d.y, t: performance.now(), kind: 'hint' }); }, 420);
  tone(1174, .18, 'sine', .12);
  syncHud(); render();
}

/* ---------- input ---------- */
panels.forEach((canvas, p) => {
  canvas.addEventListener('pointerdown', ev => {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * W;
    const y = (ev.clientY - r.top) / r.height * H;
    state.reticle = { panel: p, x, y, visible: false };
    guess(x, y, p);
  });
  canvas.addEventListener('focus', () => {
    state.reticle.panel = p; state.reticle.visible = true; render();
  });
});
document.addEventListener('keydown', ev => {
  const step = ev.shiftKey ? 26 : 11;
  const r = state.reticle;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) {
    ev.preventDefault(); r.visible = true;
    if (ev.key === 'ArrowLeft') r.x = clamp(r.x - step, 8, W - 8);
    if (ev.key === 'ArrowRight') r.x = clamp(r.x + step, 8, W - 8);
    if (ev.key === 'ArrowUp') r.y = clamp(r.y - step, 8, H - 8);
    if (ev.key === 'ArrowDown') r.y = clamp(r.y + step, 8, H - 8);
    render();
  } else if (ev.key === 'Enter' && r.visible) {
    ev.preventDefault(); guess(r.x, r.y, r.panel);
  } else if (ev.key === 'h' || ev.key === 'H') useHint();
  else if (ev.key === 'p' || ev.key === 'P') togglePause();
});
function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused; syncHud(); render();
}
$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => startLevel(state.level));
$('btn-sound').addEventListener('click', () => { state.sound = !state.sound; syncHud(); });
document.querySelectorAll('.level-btn').forEach(btn =>
  btn.addEventListener('click', () => startLevel(parseInt(btn.dataset.level, 10))));
$('overlay-next').addEventListener('click', () => {
  if (state.completed.size === LEVELS.length) startLevel(0, false);
  else startLevel((state.level + 1) % LEVELS.length);
});

/* ---------- clock + animation loop ---------- */
setInterval(() => {
  if (!SHOT && !state.paused && !state.finished) {
    state.seconds += 1; $('hud-time').textContent = fmtTime(state.seconds + state.penalty);
  }
}, 1000);
(function loop(now) {
  if (state.pulses.length || state.marks.length) render(now);
  requestAnimationFrame(loop);
})(performance.now());

/* ---------- boot (shot mode pre-finds some differences for screenshots) ---------- */
startLevel(state.level, false);
if (SHOT) {
  const n = clamp(parseInt(params.get('found') || '5', 10) || 0, 0, 11);
  level().diffs.slice(0, n).forEach(d => state.found.add(d.id));
  state.seconds = 96; state.mistakes = 1; state.hints = 2;
  state.score = n * 110 - 25; state.streak = n; state.bestStreak = n;
  state.lastFoundName = level().diffs[n - 1].name + ' (+110)';
  if (params.get('done')) state.completed = new Set([0, 1]);
  syncHud(); render();
}
