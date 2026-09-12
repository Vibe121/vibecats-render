/*
 * NEON MUSES — Women in Light  ·  MAR-A-LAGO MUSES — Lookmaxxed
 * ---------------------------------------------------------------------------
 * One art file, two generative portraits of women. Press M to switch.
 *
 * NEON: a glowing neon profile framed by symmetric mandala patterns and
 * flowing strands of light. Every click reshuffles the palette, the mandala
 * and the muse's hair.
 *
 * MAR-A-LAGO: a tongue-in-cheek front-on portrait in the "Mar-a-Lago face"
 * aesthetic — deep bronze tan, high-volume blonde blowout, overfilled glossy
 * lips, filler-plumped cheeks, lash extensions, laminated arched brows and
 * plenty of gold — "rated" by a looksmaxxing-style HUD with canthal-tilt
 * lines, facial-thirds guides and a Palm Beach score. Women only.
 *
 * Built with p5.js. The "neon" look comes from layering translucent strokes
 * and pushing the 2D canvas `shadowBlur` to bloom each line into soft light.
 */

let mode = 'neon';        // 'neon' | 'maralago'
let muse;                 // the current generative portrait (per mode)
let t = 0;                // global animation clock

const MODE_BG = { neon: '#07060d', maralago: '#1a0824' };
const MODE_HINT = {
  neon: 'click · reshuffle the muse &nbsp;·&nbsp; M · mar-a-lago muses',
  maralago: 'click · new muse &nbsp;·&nbsp; G · overlay &nbsp;·&nbsp; M · neon muses',
};

// ---------------------------------------------------------------------------
// p5 entry points — dispatch to whichever sketch is active
// ---------------------------------------------------------------------------

function setup() {
  const size = Math.min(window.innerWidth, window.innerHeight) * 0.92;
  const c = createCanvas(size, size);
  c.parent('canvas-holder');
  colorMode(RGB, 255, 255, 255, 255);
  textFont('monospace');

  if (window.location.hash === '#maralago') mode = 'maralago';
  setMode(mode);
}

function setMode(next) {
  mode = next;
  t = 0;
  document.body.style.background = MODE_BG[mode];
  const hint = document.querySelector('.hint');
  if (hint) hint.innerHTML = MODE_HINT[mode];
  if (history.replaceState) {
    history.replaceState(null, '', mode === 'maralago' ? '#maralago' : ' ');
  }
  background(MODE_BG[mode]);
  if (mode === 'neon') neonSetup(); else lagoSetup();
}

function newMuse() {
  t = 0;
  if (mode === 'neon') neonNewMuse(); else lagoNewMuse();
}

function windowResized() {
  const size = Math.min(window.innerWidth, window.innerHeight) * 0.92;
  resizeCanvas(size, size);
  if (mode === 'neon') { seedStars(); neonNewMuse(); } else { seedSparkles(); }
}

function draw() {
  t += 1;
  if (mode === 'neon') neonDraw(); else lagoDraw();
}

function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    newMuse();
  }
}

function keyPressed() {
  if (key === ' ') newMuse();
  if (key === 'm' || key === 'M') setMode(mode === 'neon' ? 'maralago' : 'neon');
  if (key === 'g' || key === 'G') showHud = !showHud;
  if (key === 's' || key === 'S') {
    saveCanvas(mode === 'neon' ? 'neon-muse' : 'maralago-muse', 'png');
  }
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

// Turn on canvas bloom for the neon effect.
function glow(col, amount) {
  drawingContext.shadowBlur = amount;
  drawingContext.shadowColor = col;
}
function noGlow() {
  drawingContext.shadowBlur = 0;
}

// Build an rgba color from a hex string plus an alpha (0–255).
function colorWithAlpha(hex, alpha) {
  const c = color(hex);
  return color(red(c), green(c), blue(c), constrain(alpha, 0, 255));
}

// ===========================================================================
// NEON MUSES
// ===========================================================================

let bgStars = [];         // drifting background sparkles
let palette;              // active neon palette

// A handful of curated neon palettes. Each is a set of vivid, saturated hues
// that read well against a near-black background.
const PALETTES = [
  ['#ff2e9a', '#ff5fd2', '#a06bff', '#3df0ff', '#fffb96'], // hot pink / cyan
  ['#ff0066', '#ff8c42', '#ffd166', '#06d6a0', '#9b5de5'], // sunset bloom
  ['#f72585', '#b5179e', '#7209b7', '#4361ee', '#4cc9f0'], // electric violet
  ['#00f5d4', '#00bbf9', '#fee440', '#f15bb5', '#9b5de5'], // candy neon
  ['#ff499e', '#d264b6', '#a480cf', '#779be7', '#49b6ff'], // pastel glow
];


function neonSetup() {
  seedStars();
  neonNewMuse();
}

function neonNewMuse() {
  palette = random(PALETTES);
  muse = {
    petals: floor(random(8, 16)),       // mandala symmetry
    rings: floor(random(3, 6)),         // mandala depth
    strands: floor(random(26, 42)),     // hair / flow lines
    flowSpeed: random(0.0008, 0.0018),
    hairHue: random(palette),
    skinHue: random(palette),
    seed: random(10000),
  };
}

function seedStars() {
  bgStars = [];
  const count = floor((width * height) / 5500);
  for (let i = 0; i < count; i++) {
    bgStars.push({
      x: random(width),
      y: random(height),
      r: random(0.6, 2.2),
      tw: random(TWO_PI),       // twinkle phase
      c: random(PALETTES.flat()),
    });
  }
}

// ---------------------------------------------------------------------------
// Draw loop
// ---------------------------------------------------------------------------

function neonDraw() {
  // Deep, slightly warm black with a soft radial vignette glow in the centre.
  backgroundWash();
  drawStars();

  push();
  translate(width / 2, height / 2);

  drawMandala();        // glowing symmetric pattern behind the figure
  drawHair();           // flowing neon strands framing the face
  neonDrawFace();       // the woman's luminous profile
  drawJewels();         // sparkling accents

  pop();
}

function backgroundWash() {
  // Fade rather than hard-clear so motion leaves faint light trails.
  noStroke();
  fill(7, 6, 13, 60);
  rect(0, 0, width, height);

  // Central bloom.
  const g = drawingContext.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, width * 0.7
  );
  g.addColorStop(0, 'rgba(40,20,60,0.35)');
  g.addColorStop(1, 'rgba(7,6,13,0)');
  drawingContext.fillStyle = g;
  rect(0, 0, width, height);
}

function drawStars() {
  noStroke();
  for (const s of bgStars) {
    const a = 120 + 120 * sin(t * 0.03 + s.tw);
    glow(s.c, 8);
    fill(colorWithAlpha(s.c, a));
    circle(s.x, s.y, s.r);
  }
  noGlow();
}

// ---------------------------------------------------------------------------
// Mandala — symmetric neon pattern behind the muse
// ---------------------------------------------------------------------------

function drawMandala() {
  const R = width * 0.46;
  push();
  rotate(t * 0.0015);

  for (let ring = 0; ring < muse.rings; ring++) {
    const rr = map(ring, 0, muse.rings, R * 0.35, R);
    const col = palette[ring % palette.length];
    const pulse = 0.5 + 0.5 * sin(t * 0.02 + ring);

    noFill();
    glow(col, 18 + 14 * pulse);

    for (let i = 0; i < muse.petals; i++) {
      const ang = (TWO_PI / muse.petals) * i + ring * 0.2;
      push();
      rotate(ang);

      // Petal: a pair of mirrored arcs forming a leaf/lotus shape.
      stroke(colorWithAlpha(col, 150));
      strokeWeight(1.6);
      const petalLen = rr;
      const petalW = rr * (0.16 + 0.05 * sin(t * 0.01 + i));
      beginShape();
      curveVertex(0, 0);
      curveVertex(0, 0);
      curveVertex(petalW, -petalLen * 0.45);
      curveVertex(0, -petalLen);
      curveVertex(-petalW, -petalLen * 0.45);
      curveVertex(0, 0);
      curveVertex(0, 0);
      endShape();

      // Dot at the petal tip.
      glow(col, 16);
      fill(colorWithAlpha(col, 220));
      noStroke();
      circle(0, -petalLen, 4 + 3 * pulse);
      noFill();
      stroke(colorWithAlpha(col, 150));
      pop();
    }
  }

  // Concentric guide rings.
  for (let ring = 1; ring <= muse.rings; ring++) {
    const rr = (R / muse.rings) * ring;
    glow(palette[ring % palette.length], 10);
    stroke(colorWithAlpha(palette[ring % palette.length], 40));
    strokeWeight(1);
    noFill();
    circle(0, 0, rr * 2);
  }

  noGlow();
  pop();
}

// ---------------------------------------------------------------------------
// Hair — flowing neon strands that frame the face
// ---------------------------------------------------------------------------

function drawHair() {
  // Strands begin on a ring outside the face so they frame it rather than
  // cover it, then stream outward and downward like flowing hair.
  const startR = width * 0.235;
  noFill();

  for (let i = 0; i < muse.strands; i++) {
    const p = i / muse.strands;
    // Anchor angles sweep around the crown and right (back) of the head,
    // deliberately leaving the front-left — where the face profile is — open.
    const baseAng = map(p, 0, 1, -HALF_PI - 0.4, HALF_PI + 1.1);
    const col = lerpColor(
      color(muse.hairHue),
      color(random(palette)),
      noise(i * 0.3, t * 0.002)
    );

    glow(col.toString('#rrggbb'), 12);
    stroke(red(col), green(col), blue(col), 78);
    strokeWeight(map(noise(i, 5), 0, 1, 0.7, 2.2));

    // Start the strand on the head ring.
    const sx = cos(baseAng) * startR;
    const sy = sin(baseAng) * startR;

    beginShape();
    curveVertex(sx, sy);
    const segs = 24;
    for (let s = 0; s <= segs; s++) {
      const sp = s / segs;
      // Flow field driven by Perlin noise + time for a silky, drifting motion.
      const n = noise(i * 0.15, sp * 1.8, t * muse.flowSpeed);
      const ang = baseAng + (n - 0.5) * 2.0 + sin(t * 0.01 + i) * 0.12;
      const radius = startR + sp * (width * 0.26) * (0.7 + 0.6 * noise(i, sp));
      const x = cos(ang) * radius;
      const y = sin(ang) * radius + sp * sp * width * 0.12; // gravity-like fall
      curveVertex(x, y);
    }
    endShape();
  }
  noGlow();
}

// ---------------------------------------------------------------------------
// Face — a luminous female profile drawn as a glowing line
// ---------------------------------------------------------------------------

function neonDrawFace() {
  const S = width * 0.0019; // scale factor relative to canvas
  push();
  scale(S);

  const skin = muse.skinHue;
  const accent = random([muse.hairHue, palette[0], palette[2]]);

  // Soft filled aura behind the silhouette — a little darker than the canvas
  // so the bright contour pops and the figure separates from the hair.
  noStroke();
  noGlow();
  fill(7, 6, 13, 165);
  faceSilhouette(true);

  glow(skin, 45);
  fill(colorWithAlpha(skin, 30));
  faceSilhouette(true);

  // The defining contour line of the profile, glowing brightly. Drawn twice:
  // a wide soft halo, then a crisp bright core line.
  noFill();
  glow(skin, 34 + 10 * sin(t * 0.03));
  stroke(colorWithAlpha(skin, 120));
  strokeWeight(6);
  faceSilhouette(false);
  stroke(255, 255, 255, 235);
  strokeWeight(2.4);
  faceSilhouette(false);

  // Eye — a calm almond with a glowing iris.
  glow(accent, 18);
  stroke(colorWithAlpha(accent, 230));
  strokeWeight(2.4);
  noFill();
  beginShape();
  curveVertex(-40, -40);
  curveVertex(-40, -40);
  curveVertex(-18, -50);
  curveVertex(6, -42);
  curveVertex(-18, -34);
  curveVertex(-40, -40);
  curveVertex(-40, -40);
  endShape();
  noStroke();
  fill(colorWithAlpha(accent, 255));
  circle(-20, -42, 9);
  fill(255, 255, 255, 230);
  circle(-22, -44, 3);

  // Lips — a soft glowing accent.
  glow(palette[0], 16);
  noFill();
  stroke(colorWithAlpha(palette[0], 230));
  strokeWeight(2.6);
  beginShape();
  curveVertex(-50, 70);
  curveVertex(-50, 70);
  curveVertex(-66, 66);
  curveVertex(-78, 72);
  curveVertex(-66, 80);
  curveVertex(-50, 76);
  curveVertex(-50, 76);
  endShape();

  // Brow.
  glow(skin, 14);
  stroke(colorWithAlpha(skin, 200));
  strokeWeight(2.2);
  noFill();
  beginShape();
  curveVertex(-44, -56);
  curveVertex(-44, -56);
  curveVertex(-22, -64);
  curveVertex(8, -58);
  curveVertex(8, -58);
  endShape();

  noGlow();
  pop();
}

// Profile silhouette of a woman facing left, drawn in a local coordinate
// space (~ -110..110). `closeShape` fills the area; otherwise it's the outline.
function faceSilhouette(closeShape) {
  beginShape();
  // forehead
  curveVertex(-30, -150);
  curveVertex(-30, -150);
  curveVertex(-70, -120);
  curveVertex(-86, -80);
  // nose bridge + nose
  curveVertex(-92, -50);
  curveVertex(-104, -10);
  curveVertex(-92, 6);
  // lips area
  curveVertex(-86, 30);
  curveVertex(-94, 60);
  curveVertex(-78, 78);
  // chin
  curveVertex(-72, 104);
  curveVertex(-40, 132);
  curveVertex(0, 140);
  // neck / jaw back
  curveVertex(20, 120);
  curveVertex(18, 60);
  // back of head
  curveVertex(40, 0);
  curveVertex(50, -70);
  curveVertex(20, -130);
  curveVertex(-30, -150);
  if (closeShape) {
    curveVertex(-30, -150);
  }
  endShape(closeShape ? CLOSE : undefined);
}

// ---------------------------------------------------------------------------
// Jewels — sparkling accents around the figure
// ---------------------------------------------------------------------------

function drawJewels() {
  randomSeed(muse.seed);
  const count = 18;
  for (let i = 0; i < count; i++) {
    const ang = random(TWO_PI);
    const rad = random(width * 0.12, width * 0.42);
    const x = cos(ang) * rad;
    const y = sin(ang) * rad;
    const col = random(palette);
    const tw = 0.5 + 0.5 * sin(t * 0.05 + i * 1.3);

    glow(col, 14 * tw + 4);
    stroke(colorWithAlpha(col, 200 * tw + 40));
    strokeWeight(1.4);
    const s = random(4, 10);
    line(x - s, y, x + s, y);
    line(x, y - s, x, y + s);
    noStroke();
    fill(colorWithAlpha(col, 255));
    circle(x, y, 2.4);
  }
  randomSeed();
  noGlow();
}

// ===========================================================================
// MAR-A-LAGO MUSES — Lookmaxxed (women only)
// ===========================================================================

let sparkles = [];      // gold glitter drifting around the frame
let showHud = true;     // looksmaxxing overlay on/off

// Palettes ------------------------------------------------------------------
const BLONDES = ['#f7e7a1', '#f2d67a', '#ffe9a8', '#fff1b8', '#e9c46a', '#ffd97a'];
const IRISES  = ['#3fa9f5', '#55c1ff', '#4bd6b9', '#7fb3ff', '#3cc8a0', '#2e86de'];
const LIPS    = ['#ff6fa5', '#ff4f8b', '#e8748f', '#ff8fb8', '#d94a6e', '#f5a3b5', '#ff5c7a'];
const GOLD    = '#ffcf5a';
const TEAL    = '#3df0ff';
const RED     = '#ff3355';
const PINK    = '#ff2e9a';

const SKIN_LIGHT = '#f2c9a2';   // "just back from the club"
const SKIN_DEEP  = '#c9702c';   // "just back from the terrace"

function lagoSetup() {
  seedSparkles();
  lagoNewMuse();
}

function lagoNewMuse() {
  muse = {
    tan:         random(0.45, 1.0),   // bronze depth
    lipVolume:   random(1.15, 2.1),   // filler multiplier
    cheekFiller: random(0.7, 1.5),    // malar projection
    browArch:    random(0.7, 1.5),    // lamination lift
    lashLength:  random(0.9, 1.7),    // extension length
    canthalTilt: random(0.12, 0.34),  // radians, always "positive"
    hairVolume:  random(0.95, 1.45),  // blowout volume
    hairHue:     random(BLONDES),
    irisHue:     random(IRISES),
    lipHue:      random(LIPS),
    smile:       random() < 0.75,
    reportId:    floor(random(1000, 9999)),
    seed:        floor(random(100000)),
  };
  muse.stats = computeStats(muse);
}

// Satirical looksmaxxing readouts. Everyone scores high — that is the joke.
function computeStats(m) {
  const n = (v, lo, hi) => constrain((v - lo) / (hi - lo), 0, 1);
  const bars = [
    ['BRONZE INDEX',   n(m.tan, 0.45, 1.0)],
    ['FILLER VOLUME',  n(m.lipVolume, 1.15, 2.1)],
    ['MALAR PROJECT.', n(m.cheekFiller, 0.7, 1.5)],
    ['LASH EXTENSION', n(m.lashLength, 0.9, 1.7)],
    ['BLOWOUT VOLUME', n(m.hairVolume, 0.95, 1.45)],
    ['BROW LIFT',      n(m.browArch, 0.7, 1.5)],
  ];
  const avg = bars.reduce((a, b) => a + b[1], 0) / bars.length;
  const score = 8.4 + avg * 1.5;
  const tiers = [
    [8.8, 'GUEST LIST PENDING'],
    [9.3, 'SUNSET TERRACE TIER'],
    [9.7, 'BALLROOM CERTIFIED'],
    [10.1, 'PALM BEACH APEX'],
  ];
  const tier = tiers.find((x) => score < x[0])[1];
  return { bars, score, tier };
}

function seedSparkles() {
  sparkles = [];
  const count = floor((width * height) / 7000);
  for (let i = 0; i < count; i++) {
    sparkles.push({
      x: random(width),
      y: random(height),
      r: random(0.8, 2.6),
      tw: random(TWO_PI),
      c: random([GOLD, '#fff1b8', '#ffffff', PINK]),
    });
  }
}

// ---------------------------------------------------------------------------
// Draw loop
// ---------------------------------------------------------------------------

function lagoDraw() {
  randomSeed(muse.seed);   // everything below that uses random() is stable

  drawSunset();
  drawPalms();
  drawSparkles();

  // Portrait in a local coordinate space of roughly -230..230 wide and
  // -210..300 tall, scaled to the canvas.
  const S = width / 520;
  push();
  translate(width / 2, height / 2 - 12 * S);
  scale(S);

  drawHalo();
  drawHairBack();
  drawNeckAndShoulders();
  lagoDrawFace();
  drawHairFront();
  drawJewellery();
  if (showHud) drawHudLocal();
  pop();

  if (showHud) drawHudPanel();
}

// ---------------------------------------------------------------------------
// Backdrop — Palm Beach sunset, palms and glitter
// ---------------------------------------------------------------------------

function drawSunset() {
  const g = drawingContext.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0.0, '#2a0b3d');
  g.addColorStop(0.35, '#7a1f6a');
  g.addColorStop(0.62, '#ff5f6d');
  g.addColorStop(0.82, '#ffb347');
  g.addColorStop(1.0, '#3d1d4f');
  drawingContext.fillStyle = g;
  noStroke();
  rect(0, 0, width, height);

  // Low sun on the horizon.
  glow('#ffd166', 60);
  fill(255, 214, 120, 200);
  circle(width / 2, height * 0.8, width * 0.34);
  noGlow();

  // Ocean band.
  fill(40, 20, 70, 140);
  rect(0, height * 0.86, width, height * 0.14);
}

function drawPalms() {
  push();
  strokeCap(ROUND);
  palm(width * 0.03, height * 1.04, 1);
  palm(width * 0.97, height * 1.04, -1);
  pop();
}

// A palm silhouette leaning into the frame. `dir` = +1 leans right, -1 left.
function palm(x, y, dir) {
  const sway = sin(t * 0.012) * 0.03;
  push();
  translate(x, y);
  scale(dir, 1);

  // Trunk — a lazy curve from the corner up to the crown.
  const cx = width * 0.13, cy = -height * 0.56;
  noFill();
  stroke(30, 8, 40, 215);
  strokeWeight(width * 0.018);
  bezier(0, 0, -width * 0.02, -height * 0.3, width * 0.15, -height * 0.34, cx, cy);
  strokeWeight(width * 0.006);
  stroke(70, 30, 70, 120);
  for (let i = 1; i < 12; i++) {
    const p = i / 12;
    const px = bezierPoint(0, -width * 0.02, width * 0.15, cx, p);
    const py = bezierPoint(0, -height * 0.3, -height * 0.34, cy, p);
    line(px - width * 0.008, py, px + width * 0.008, py);
  }

  // Fronds — tapered leaves fanning from the crown and drooping.
  noStroke();
  fill(30, 8, 40, 225);
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = map(i, 0, fronds - 1, -PI * 1.08, 0.22) + sway * (i % 2 ? 1 : -1);
    const len = width * (0.13 + 0.04 * sin(i * 1.7));
    push();
    translate(cx, cy);
    rotate(a);
    beginShape();
    vertex(0, 0);
    bezierVertex(len * 0.35, -len * 0.16, len * 0.75, -len * 0.02, len, len * 0.32);
    bezierVertex(len * 0.72, len * 0.16, len * 0.35, len * 0.04, 0, 0);
    endShape(CLOSE);
    // leaflet notches along the outer edge
    stroke(30, 8, 40, 225);
    strokeWeight(width * 0.003);
    for (let k = 2; k < 9; k++) {
      const p = k / 9;
      const lx = bezierPoint(0, len * 0.35, len * 0.75, len, p);
      const ly = bezierPoint(0, -len * 0.16, -len * 0.02, len * 0.32, p);
      line(lx, ly, lx + len * 0.06, ly + len * 0.12);
    }
    noStroke();
    pop();
  }
  pop();
}

function drawSparkles() {
  noStroke();
  for (const s of sparkles) {
    const a = 90 + 150 * max(0, sin(t * 0.04 + s.tw));
    glow(s.c, 10);
    fill(colorWithAlpha(s.c, a));
    circle(s.x, s.y, s.r);
    if (a > 200) {
      stroke(colorWithAlpha(s.c, a * 0.6));
      strokeWeight(0.8);
      line(s.x - s.r * 3, s.y, s.x + s.r * 3, s.y);
      line(s.x, s.y - s.r * 3, s.x, s.y + s.r * 3);
      noStroke();
    }
  }
  noGlow();
}

// Golden ring light behind the head — every Palm Beach selfie has one.
function drawHalo() {
  const g = drawingContext.createRadialGradient(0, -20, 40, 0, -20, 320);
  g.addColorStop(0, 'rgba(255,225,150,0.55)');
  g.addColorStop(0.5, 'rgba(255,190,90,0.18)');
  g.addColorStop(1, 'rgba(255,150,80,0)');
  drawingContext.fillStyle = g;
  noStroke();
  circle(0, -20, 640);
}

// ---------------------------------------------------------------------------
// Skin helpers
// ---------------------------------------------------------------------------

function skinColor(shade = 0) {
  // shade: negative = highlight, positive = contour
  const base = lerpColor(color(SKIN_LIGHT), color(SKIN_DEEP), muse.tan);
  if (shade < 0) return lerpColor(base, color('#fff0d8'), -shade);
  if (shade > 0) return lerpColor(base, color('#7a3a14'), shade);
  return base;
}

// ---------------------------------------------------------------------------
// Hair — high-volume blonde blowout, back layer then framing front strands
// ---------------------------------------------------------------------------

function hairStrand(x0, y0, side, spread, len, phase, weight, alpha, wave) {
  const segs = 22;
  strokeWeight(weight);
  noFill();
  beginShape();
  curveVertex(x0, y0);
  for (let s = 0; s <= segs; s++) {
    const p = s / segs;
    const ease = 1 - pow(1 - p, 2);
    const sway = noise(phase, p * 2, t * 0.004) - 0.5;
    const x = x0 + side * spread * ease + sin(p * PI * 2.6 + phase) * wave * p + sway * 26 * p;
    const y = y0 + len * p + cos(p * PI * 2 + phase) * 6 * p;
    curveVertex(x, y);
  }
  endShape();
  void alpha;
}

function drawHairBack() {
  const hv = muse.hairVolume;
  const hair = color(muse.hairHue);
  const dark = lerpColor(hair, color('#8a5a1a'), 0.55);

  // Big soft volume behind everything.
  noStroke();
  glow(muse.hairHue, 30);
  fill(dark);
  beginShape();
  curveVertex(0, -215 * hv);
  curveVertex(0, -215 * hv);
  curveVertex(-110 * hv, -185 * hv);
  curveVertex(-165 * hv, -60);
  curveVertex(-150 * hv, 120);
  curveVertex(-125 * hv, 275);
  curveVertex(-60, 300);
  curveVertex(60, 300);
  curveVertex(125 * hv, 275);
  curveVertex(150 * hv, 120);
  curveVertex(165 * hv, -60);
  curveVertex(110 * hv, -185 * hv);
  curveVertex(0, -215 * hv);
  curveVertex(0, -215 * hv);
  endShape(CLOSE);
  noGlow();

  // Broad, soft body strands give the blowout its weight.
  for (let i = 0; i < 40; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const col = lerpColor(hair, dark, random(0.1, 0.6));
    stroke(red(col), green(col), blue(col), 55);
    hairStrand(side * random(0, 30), -150 * hv - random(0, 40), side,
      random(110, 185) * hv, random(380, 470), random(100), random(5, 10), 0, random(6, 14));
  }

  // Sweeping strands: alternating sides, crown to hem.
  for (let i = 0; i < 130; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x0 = side * random(2, 40);
    const y0 = -150 * hv - random(0, 45);
    const light = random() < 0.35;
    const col = light ? lerpColor(hair, color('#fffbe6'), 0.6) : lerpColor(hair, dark, random(0, 0.8));
    stroke(red(col), green(col), blue(col), light ? 150 : 110);
    hairStrand(x0, y0, side, random(80, 185) * hv, random(380, 470), random(100),
      random(1.2, 3.2), 0, random(6, 16));
  }
  noGlow();
}

function drawHairFront() {
  const hv = muse.hairVolume;
  const hair = color(muse.hairHue);
  const light = lerpColor(hair, color('#fffbe6'), 0.55);

  // Crown puff — the blowout lift above the hairline.
  glow(muse.hairHue, 18);
  noFill();
  for (let i = 0; i < 26; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const a0 = -HALF_PI + side * random(0.05, 0.6);
    const r = 150 * hv + random(-4, 26);
    const col = random() < 0.4 ? light : hair;
    stroke(red(col), green(col), blue(col), 160);
    strokeWeight(random(1.4, 3));
    beginShape();
    for (let s = 0; s <= 10; s++) {
      const a = a0 + side * (s / 10) * 0.9;
      const rr = r - s * 2 + sin(t * 0.02 + i) * 2;
      curveVertex(cos(a) * rr * 0.98, -30 + sin(a) * rr);
    }
    endShape();
  }

  // Face-framing pieces that fall over the temples and shoulders.
  for (let i = 0; i < 34; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x0 = side * random(48, 88);
    const y0 = -150 * hv + random(0, 30);
    const col = random() < 0.45 ? light : hair;
    stroke(red(col), green(col), blue(col), 175);
    hairStrand(x0, y0, side, random(50, 110) * hv, random(300, 440), random(100),
      random(1.4, 3.4), 0, random(8, 18));
  }
  noGlow();
}

// ---------------------------------------------------------------------------
// Neck, shoulders
// ---------------------------------------------------------------------------

function drawNeckAndShoulders() {
  noStroke();
  fill(skinColor(0.12));
  // neck
  beginShape();
  vertex(-46, 118);
  vertex(46, 118);
  vertex(64, 222);
  vertex(-64, 222);
  endShape(CLOSE);

  // décolletage / shoulders
  fill(skinColor(0));
  beginShape();
  curveVertex(-260, 320);
  curveVertex(-260, 320);
  curveVertex(-170, 236);
  curveVertex(-80, 222);
  curveVertex(0, 232);
  curveVertex(80, 222);
  curveVertex(170, 236);
  curveVertex(260, 320);
  curveVertex(260, 320);
  endShape(CLOSE);

  // collarbone highlights
  fill(colorWithAlpha('#fff0d8', 70));
  ellipse(-70, 238, 90, 12);
  ellipse(70, 238, 90, 12);
}

// ---------------------------------------------------------------------------
// Face — frontal, heavily contoured
// ---------------------------------------------------------------------------

function faceOutline() {
  const cf = muse.cheekFiller;
  beginShape();
  curveVertex(0, -152);
  curveVertex(0, -152);
  curveVertex(54, -146);
  curveVertex(90, -108);
  curveVertex(100, -58);
  curveVertex(101 + 9 * cf, -8);
  curveVertex(92, 48);
  curveVertex(72, 102);
  curveVertex(42, 140);
  curveVertex(0, 154);
  curveVertex(-42, 140);
  curveVertex(-72, 102);
  curveVertex(-92, 48);
  curveVertex(-101 - 9 * cf, -8);
  curveVertex(-100, -58);
  curveVertex(-90, -108);
  curveVertex(-54, -146);
  curveVertex(0, -152);
  curveVertex(0, -152);
  endShape(CLOSE);
}

function lagoDrawFace() {
  const cf = muse.cheekFiller;
  noStroke();

  // Base skin.
  fill(skinColor(0));
  faceOutline();

  // Contour — clipped to the face so shading stays inside the outline.
  drawingContext.save();
  clipToFace();

  // Temples + jaw shade (heavy Instagram contour).
  fill(colorWithAlpha(skinColor(0.6).toString('#rrggbb'), 70));
  ellipse(-92, -60, 70, 150);
  ellipse(92, -60, 70, 150);
  push(); translate(-78, 60); rotate(0.55); ellipse(0, 0, 40, 110); pop();
  push(); translate(78, 60); rotate(-0.55); ellipse(0, 0, 40, 110); pop();

  // Under-cheekbone hollow.
  fill(colorWithAlpha(skinColor(0.7).toString('#rrggbb'), 60));
  push(); translate(-70, 34); rotate(0.5); ellipse(0, 0, 70, 22); pop();
  push(); translate(70, 34); rotate(-0.5); ellipse(0, 0, 70, 22); pop();

  // Highlights: forehead, nose bridge, chin, cheekbones.
  glow('#fff0d8', 24);
  fill(colorWithAlpha('#fff0d8', 80));
  ellipse(0, -100, 70, 40);
  ellipse(0, 118, 44, 26);
  rect(-5, -50, 10, 70, 5);

  // Cheek filler — plumped, glossy malar highlight plus blush.
  for (const s of [-1, 1]) {
    fill(colorWithAlpha('#ff8fa8', 60));
    ellipse(s * 66, 16, 62 * cf, 42 * cf);
    glow('#ffffff', 30 * cf);
    fill(colorWithAlpha('#fff5e6', 120));
    ellipse(s * 60, 2, 36 * cf, 20 * cf);
  }
  noGlow();
  drawingContext.restore();

  drawBrows();
  drawEye(-1);
  drawEye(1);
  drawNose();
  drawLips();
}

function clipToFace() {
  // Rebuild the face outline as a raw canvas path for clipping.
  const ctx = drawingContext;
  const cf = muse.cheekFiller;
  const pts = [
    [0, -152], [54, -146], [90, -108], [100, -58], [101 + 9 * cf, -8],
    [92, 48], [72, 102], [42, 140], [0, 154], [-42, 140], [-72, 102],
    [-92, 48], [-101 - 9 * cf, -8], [-100, -58], [-90, -108], [-54, -146],
  ];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];
    // Catmull-Rom → cubic Bézier so the clip matches curveVertex().
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
  }
  ctx.closePath();
  ctx.clip();
}

// Laminated, high-arch brows.
function drawBrows() {
  const lift = 14 * muse.browArch;
  noStroke();
  fill('#3b2413');
  for (const s of [-1, 1]) {
    beginShape();
    vertex(s * 12, -62);
    bezierVertex(s * 26, -66 - lift, s * 44, -66 - lift, s * 56, -60 - lift * 0.6);
    bezierVertex(s * 44, -62 - lift * 0.5, s * 28, -58 - lift * 0.55, s * 12, -54);
    endShape(CLOSE);
    // brow-bone highlight
    fill(colorWithAlpha('#fff0d8', 60));
    ellipse(s * 40, -46 - lift * 0.3, 34, 8);
    fill('#3b2413');
  }
}

function drawEye(side) {
  const tilt = muse.canthalTilt;
  const ll = muse.lashLength;
  const iris = muse.irisHue;
  const ctx = drawingContext;

  push();
  translate(side * 44, -30);

  // Smoky bronze lid.
  noStroke();
  fill(colorWithAlpha('#7a3a14', 70));
  ellipse(side * 4, -8, 62, 30);

  rotate(-side * tilt);   // outer corner lifted — always a "positive tilt"

  // Eye white with the iris clipped inside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.bezierCurveTo(-12, -15, 10, -15, 22, 0);
  ctx.bezierCurveTo(10, 11, -12, 11, -22, 0);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  glow(iris, 14);
  fill(iris);
  circle(side * 2, 0, 22);
  noGlow();
  fill(lerpColor(color(iris), color('#08202a'), 0.6));
  circle(side * 2, 0, 22);
  fill(iris);
  circle(side * 2, 0, 16);
  fill(10, 10, 14);
  circle(side * 2, 0, 8);
  fill(255, 255, 255, 240);
  circle(side * 2 - 4, -4, 4);
  ctx.restore();

  // Winged liner.
  stroke(20, 10, 10);
  strokeWeight(3);
  noFill();
  bezier(-22, 0, -12, -15, 10, -15, 22, 0);
  strokeWeight(2.6);
  line(22, 0, 22 + side * 12, -7);

  // Lash extensions, fanning up and out; longer toward the outer corner.
  stroke(15, 8, 8, 230);
  for (let k = 0; k <= 15; k++) {
    const p = k / 15;
    const bx = bezierPoint(-22, -12, 10, 22, p);
    const by = bezierPoint(0, -15, -15, 0, p);
    const outer = side > 0 ? p : 1 - p; // 0 inner → 1 outer
    const len = (5 + 11 * outer + 3 * sin(p * PI)) * ll;
    const ang = -HALF_PI + side * (0.25 + 0.8 * outer) * (side > 0 ? 1 : 1);
    const dirX = cos(ang) * (side > 0 ? 1 : -1) * side;
    strokeWeight(1 + 0.8 * outer);
    line(bx, by, bx + dirX * len, by + sin(ang) * len);
  }
  // Lower lashes, modest.
  strokeWeight(0.8);
  for (let k = 2; k < 14; k += 2) {
    const p = k / 15;
    const bx = bezierPoint(-22, -12, 10, 22, p);
    const by = bezierPoint(0, 11, 11, 0, p);
    line(bx, by, bx, by + 4 * ll);
  }
  pop();
}

// A small, upturned, contoured nose.
function drawNose() {
  noFill();
  stroke(colorWithAlpha(skinColor(0.7).toString('#rrggbb'), 90));
  strokeWeight(5);
  bezier(-8, -40, -11, -10, -13, 14, -12, 26);
  bezier(8, -40, 11, -10, 13, 14, 12, 26);
  glow('#fff0d8', 12);
  stroke(colorWithAlpha('#fff0d8', 120));
  strokeWeight(3);
  line(0, -34, 0, 20);
  noGlow();
  noStroke();
  fill(colorWithAlpha('#7a3a14', 140));
  ellipse(-11, 30, 8, 5);
  ellipse(11, 30, 8, 5);
  fill(colorWithAlpha('#fff0d8', 110));
  ellipse(0, 26, 12, 8);
}

// Overlined, overfilled, high-gloss lips.
function drawLips() {
  const v = muse.lipVolume;
  const W = 52 * sqrt(v);
  const uh = 11 * v;
  const lh = 19 * v;
  const y = 88;
  const lip = color(muse.lipHue);
  const liner = lerpColor(lip, color('#5a1030'), 0.45);

  noStroke();
  // Liner (drawn slightly larger — the overline).
  fill(liner);
  lipShape(W + 3, uh + 2, lh + 3, y);
  // Fill.
  fill(lip);
  lipShape(W, uh, lh, y);

  // Mouth opening / veneers.
  if (muse.smile) {
    fill(60, 10, 30);
    beginShape();
    vertex(-W * 0.78, y + 1);
    bezierVertex(-W * 0.3, y + 4, W * 0.3, y + 4, W * 0.78, y + 1);
    bezierVertex(W * 0.3, y + 10, -W * 0.3, y + 10, -W * 0.78, y + 1);
    endShape(CLOSE);
    glow('#ffffff', 10);
    fill(255, 255, 255, 245);
    beginShape();
    vertex(-W * 0.7, y + 1.5);
    bezierVertex(-W * 0.3, y + 3, W * 0.3, y + 3, W * 0.7, y + 1.5);
    bezierVertex(W * 0.3, y + 8, -W * 0.3, y + 8, -W * 0.7, y + 1.5);
    endShape(CLOSE);
    noGlow();
    stroke(200, 200, 210, 120);
    strokeWeight(0.8);
    for (let x = -W * 0.5; x <= W * 0.5; x += W * 0.17) line(x, y + 2, x, y + 6);
    noStroke();
  } else {
    stroke(90, 20, 40, 160);
    strokeWeight(1.5);
    line(-W * 0.8, y, W * 0.8, y);
    noStroke();
  }

  // Gloss.
  const shimmer = 0.85 + 0.15 * sin(t * 0.05);
  glow('#ffffff', 18);
  fill(255, 255, 255, 150 * shimmer);
  ellipse(-W * 0.25, y + lh * 0.45, W * 0.45, lh * 0.36);
  fill(255, 255, 255, 110 * shimmer);
  ellipse(W * 0.3, y + lh * 0.5, W * 0.25, lh * 0.25);
  ellipse(0, y - uh * 0.55, W * 0.5, uh * 0.3);
  noGlow();
}

function lipShape(W, uh, lh, y) {
  beginShape();
  // upper lip with cupid's bow
  vertex(-W, y);
  bezierVertex(-W * 0.6, y - uh * 0.9, -W * 0.25, y - uh, -W * 0.17, y - uh);
  bezierVertex(-W * 0.08, y - uh, -W * 0.03, y - uh * 0.7, 0, y - uh * 0.7);
  bezierVertex(W * 0.03, y - uh * 0.7, W * 0.08, y - uh, W * 0.17, y - uh);
  bezierVertex(W * 0.25, y - uh, W * 0.6, y - uh * 0.9, W, y);
  // lower lip
  bezierVertex(W * 0.75, y + lh, W * 0.3, y + lh * 1.05, 0, y + lh * 1.05);
  bezierVertex(-W * 0.3, y + lh * 1.05, -W * 0.75, y + lh, -W, y);
  endShape(CLOSE);
}

// ---------------------------------------------------------------------------
// Jewellery — hoops and a diamond pendant
// ---------------------------------------------------------------------------

function drawJewellery() {
  noFill();
  glow(GOLD, 18);
  stroke(GOLD);
  strokeWeight(4.5);
  circle(-112, 44, 40);
  circle(112, 44, 40);
  stroke(255, 250, 220, 200);
  strokeWeight(1.5);
  arc(-112, 44, 40, 40, PI + 0.5, PI + 1.6);
  arc(112, 44, 40, 40, PI + 1.5, PI + 2.6);

  // Chain.
  stroke(GOLD);
  strokeWeight(1.8);
  bezier(-92, 210, -60, 262, 60, 262, 92, 210);

  // Pendant.
  const tw = 0.7 + 0.3 * sin(t * 0.08);
  glow('#ffffff', 26 * tw);
  fill(255, 255, 255, 240);
  noStroke();
  beginShape();
  vertex(0, 244); vertex(9, 254); vertex(0, 270); vertex(-9, 254);
  endShape(CLOSE);
  stroke(255, 255, 255, 180 * tw);
  strokeWeight(1);
  line(-16, 257, 16, 257);
  line(0, 241, 0, 273);
  noGlow();
}

// ---------------------------------------------------------------------------
// Looksmaxxing HUD — the "analysis" overlay
// ---------------------------------------------------------------------------

function hudLine(x1, y1, x2, y2, col, a = 170) {
  glow(col, 8);
  stroke(colorWithAlpha(col, a));
  strokeWeight(1);
  line(x1, y1, x2, y2);
}

function hudLabel(txt, x, y, col, align = LEFT) {
  noStroke();
  noGlow();
  fill(0, 0, 0, 120);
  textSize(8);
  textAlign(align, CENTER);
  const w = textWidth(txt) + 8;
  rect(align === LEFT ? x - 3 : x - w + 3, y - 6, w, 12, 2);
  glow(col, 6);
  fill(col);
  text(txt, x, y);
  noGlow();
}

function drawHudLocal() {
  const m = muse;
  const blink = 0.75 + 0.25 * sin(t * 0.06);
  const deg = (m.canthalTilt * 180 / PI).toFixed(1);

  noFill();
  // Facial thirds.
  hudLine(-150, -152, 150, -152, TEAL, 70);
  hudLine(-150, -62, 150, -62, TEAL, 70);
  hudLine(-150, 32, 150, 32, TEAL, 70);
  hudLine(-150, 154, 150, 154, TEAL, 70);
  hudLine(0, -175, 0, 175, TEAL, 40);
  hudLabel('TRICHION', -148, -160, TEAL);
  hudLabel('GLABELLA', -148, -70, TEAL);
  hudLabel('SUBNASALE', -148, 24, TEAL);
  hudLabel('MENTON', -148, 146, TEAL);

  // Canthal tilt rays through each eye.
  for (const s of [-1, 1]) {
    const cx = s * 44, cy = -30;
    const dx = cos(-s * m.canthalTilt) * s, dy = sin(-s * m.canthalTilt);
    hudLine(cx - dx * 70, cy - dy * 70, cx + dx * 70, cy + dy * 70, RED, 200 * blink);
    hudLine(cx - 70 * s, cy, cx + 70 * s, cy, RED, 60);
    // corner markers
    noStroke();
    fill(RED);
    circle(cx - 22 * dx, cy - 22 * dy, 3);
    circle(cx + 22 * dx, cy + 22 * dy, 3);
  }
  hudLabel(`CANTHAL +${deg}° ▲HUNTER`, 108, -78, RED, LEFT);
  hudLine(108, -78, 66, -36, RED, 120);

  // Cheekbone width bracket.
  const cw = 101 + 9 * m.cheekFiller;
  hudLine(-cw, -8, -cw - 30, -8, GOLD);
  hudLine(cw, -8, cw + 30, -8, GOLD);
  hudLabel(`MALAR +${(0.6 + m.cheekFiller * 0.9).toFixed(1)}ml`, cw + 34, -8, GOLD);
  hudLabel(`BIZYGOMATIC ${(cw * 1.42).toFixed(0)}mm`, -cw - 34, -8, GOLD, RIGHT);

  // Lips.
  const W = 52 * sqrt(m.lipVolume);
  const lh = 19 * m.lipVolume;
  hudLine(W + 6, 88 - 11 * m.lipVolume, W + 6, 88 + lh, PINK);
  hudLine(W + 6, 88, W + 40, 88, PINK);
  hudLabel(`LIPS 1:${(1.4 + m.lipVolume * 0.3).toFixed(1)} · FILLER ×${m.lipVolume.toFixed(1)}`, W + 44, 88, PINK);

  // Lashes / brows / hair.
  hudLine(-96, -66, -150, -96, TEAL);
  hudLabel(`LASH EXT ${(8 + m.lashLength * 6).toFixed(0)}mm`, -150, -104, TEAL, RIGHT);
  hudLine(-56, -62 - 14 * m.browArch, -120, -120, TEAL);
  hudLabel(`BROW LIFT ${(m.browArch * 100).toFixed(0)}%`, -124, -128, TEAL, RIGHT);
  hudLine(-110, -150 * m.hairVolume - 20, -160, -190, GOLD);
  hudLabel(`BLOWOUT ${(m.hairVolume * 100).toFixed(0)}%`, -162, -198, GOLD, RIGHT);

  // Tan.
  hudLine(-84, 70, -150, 110, GOLD);
  hudLabel(`BRONZE ${(m.tan * 100).toFixed(0)}%  SPF 0`, -150, 118, GOLD, RIGHT);

  noGlow();
}

// Screen-space report panel with the score and stat bars.
function drawHudPanel() {
  const m = muse;
  const pad = width * 0.022;
  const pw = width * 0.30;
  const rowH = width * 0.024;
  const ph = rowH * (m.stats.bars.length + 5.2);
  const x = width - pw - pad;
  const y = pad;

  noStroke();
  fill(5, 3, 12, 175);
  rect(x, y, pw, ph, 6);
  glow(TEAL, 8);
  noFill();
  stroke(colorWithAlpha(TEAL, 140));
  strokeWeight(1);
  rect(x, y, pw, ph, 6);
  noGlow();
  noStroke();

  textAlign(LEFT, CENTER);
  textSize(width * 0.017);
  fill(TEAL);
  text(`LOOKMAXX REPORT #${m.reportId}`, x + pad * 0.6, y + rowH * 0.8);
  fill(255, 255, 255, 150);
  textSize(width * 0.014);
  text('MAR-A-LAGO FACE · WOMEN', x + pad * 0.6, y + rowH * 1.7);

  // Score.
  const scoreY = y + rowH * 2.9;
  textSize(width * 0.05);
  glow(GOLD, 14);
  fill(GOLD);
  text(m.stats.score.toFixed(1), x + pad * 0.6, scoreY);
  noGlow();
  textSize(width * 0.014);
  fill(255, 255, 255, 200);
  text('/ 10', x + pad * 0.6 + width * 0.085, scoreY + width * 0.006);
  fill(PINK);
  textSize(width * 0.013);
  text(`▲ ${m.stats.tier}`, x + pad * 0.6, scoreY + rowH * 1.25);

  // Stat bars.
  const barX = x + pw * 0.46;
  const barW = pw * 0.48;
  for (let i = 0; i < m.stats.bars.length; i++) {
    const [name, v] = m.stats.bars[i];
    const by = y + rowH * (5.3 + i);
    fill(255, 255, 255, 190);
    textSize(width * 0.012);
    textAlign(LEFT, CENTER);
    text(name, x + pad * 0.6, by);
    fill(255, 255, 255, 30);
    rect(barX, by - rowH * 0.18, barW, rowH * 0.36, 2);
    const col = [GOLD, PINK, PINK, TEAL, GOLD, TEAL][i % 6];
    glow(col, 10);
    fill(col);
    const anim = min(1, (t - 0) / 60);
    rect(barX, by - rowH * 0.18, barW * (0.35 + 0.65 * v) * anim, rowH * 0.36, 2);
    noGlow();
  }

  // Title, bottom-left, in screen space.
  textAlign(LEFT, BOTTOM);
  textSize(width * 0.016);
  fill(255, 255, 255, 170);
  text('MAR-A-LAGO MUSES', pad, height - pad * 1.9);
  textSize(width * 0.011);
  fill(255, 255, 255, 110);
  text('click · new muse   G · overlay   M · neon muses   S · save', pad, height - pad);
}
