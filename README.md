# Neon Muses — Women in Light

A generative p5.js artwork celebrating women, rendered as glowing neon
profiles framed by symmetric mandala patterns and flowing strands of light.

![p5.js generative art](https://img.shields.io/badge/p5.js-generative%20art-ff2e9a)

<p align="center">
  <img src="preview.png" width="46%" alt="Neon muse — pink profile and lotus mandala" />
  <img src="preview2.png" width="46%" alt="Neon muse — cyan profile and electric mandala" />
</p>

## The piece

Each composition layers:

- **A luminous female profile** drawn as a single glowing contour, with a
  soft inner aura, a calm almond eye, brow and lips.
- **A rotating neon mandala** of lotus-like petals and concentric rings —
  symmetric, decorative, pulsing with light.
- **Flowing hair strands** driven by a Perlin-noise flow field, so the light
  drifts like silk around the head.
- **Sparkling jewels and a starfield** that twinkle in the surrounding dark.

The "neon" glow comes from pushing the 2D canvas `shadowBlur` so every stroke
blooms into soft light against a near-black, slightly warm background.

## Mar-a-Lago Muses — Lookmaxxed (women only)

The same art file has a second mode — press **M** — that riffs on the "Mar-a-Lago face" look and the
looksmaxxing rating culture around it. Every muse is a woman rendered
front-on with:

- **Deep bronze tan and heavy contour**, with hollowed cheeks and glossy
  highlights on the forehead, nose and chin.
- **Filler everywhere** — overlined, overfilled, high-gloss lips and
  plumped malar cheeks, both randomised per muse.
- **Lash extensions, winged liner and laminated high-arch brows**, with an
  always-positive canthal tilt.
- **A high-volume blonde blowout** of glowing strands framing the face, gold
  hoops and a diamond pendant.
- **A looksmaxxing "report" overlay** — facial-thirds guides, canthal-tilt
  rays, bizygomatic brackets, filler readouts and a Palm Beach score that,
  by design, never drops below the high eights.

<p align="center">
  <img src="preview-maralago.png" width="60%" alt="Mar-a-Lago muse with lookmaxx report overlay" />
</p>

Press **M** to switch between the two muses (or open `index.html#maralago`
to start there). **Click** or **Space** for a new muse, **G** toggles the
overlay, **S** saves.

## Run it

It's a single self-contained sketch — no build step.

```bash
# from the project root, start any static server, e.g.
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` directly in a browser.

## Interaction

- **Click** or press **Space** — reshuffle the muse: a new palette, mandala
  and hair flow (or a new Mar-a-Lago muse).
- **M** — switch between Neon Muses and Mar-a-Lago Muses.
- **G** — toggle the lookmaxx overlay (Mar-a-Lago mode).
- **S** — save the current frame as a PNG.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, loads p5.js and the sketch |
| `sketch.js` | All generative art logic — both the Neon Muses and Mar-a-Lago Muses modes |
