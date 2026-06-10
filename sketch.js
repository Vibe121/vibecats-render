/*
 * NEON MUSES — Women in Light
 * ---------------------------------------------------------------------------
 * A generative homage to women, rendered as glowing neon profiles framed by
 * symmetric mandala patterns and flowing strands of light. Every click
 * reshuffles the palette, the mandala and the muse's flowing hair.
 *
 * Built with p5.js. The "neon" look comes from layering translucent strokes
 * and pushing the 2D canvas `shadowBlur` to bloom each line into soft light.
 */

let muse;                 // the current generative portrait
let bgStars = [];         // drifting background sparkles
let palette;              // active neon palette
let t = 0;                // global animation clock

// A handful of curated neon palettes. Each is a set of vivid, saturated hues
// that read well against a near-black background.
const PALETTES = [
  ['#ff2e9a', '#ff5fd2', '#a06bff', '#3df0ff', '#fffb96'], // hot pink / cyan
  ['#ff0066', '#ff8c42', '#ffd166', '#06d6a0', '#9b5de5'], // sunset bloom
  ['#f72585', '#b5179e', '#7209b7', '#4361ee', '#4cc9f0'], // electric violet
  ['#00f5d4', '#00bbf9', '#fee440', '#f15bb5', '#9b5de5'], // candy neon
  ['#ff499e', '#d264b6', '#a480cf', '#779be7', '#49b6ff'], // pastel glow
];

function setup() {
  const size = Math.min(window.innerWidth, window.innerHeight) * 0.92;
  const c = createCanvas(size, size);
  c.parent('canvas-holder');
  colorMode(RGB, 255, 255, 255, 255);

  seedStars();
  newMuse();
}

function windowResized() {
  const size = Math.min(window.innerWidth, window.innerHeight) * 0.92;
  resizeCanvas(size, size);
  seedStars();
  newMuse();
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

function newMuse() {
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

function draw() {
  t += 1;

  // Deep, slightly warm black with a soft radial vignette glow in the centre.
  backgroundWash();
  drawStars();

  push();
  translate(width / 2, height / 2);

  drawMandala();        // glowing symmetric pattern behind the figure
  drawHair();           // flowing neon strands framing the face
  drawFace();           // the woman's luminous profile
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

function drawFace() {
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

// ---------------------------------------------------------------------------
// Helpers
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

function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    newMuse();
  }
}

function keyPressed() {
  if (key === ' ') newMuse();
  if (key === 's' || key === 'S') saveCanvas('neon-muse', 'png');
}
