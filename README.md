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
  and hair flow.
- **S** — save the current frame as a PNG.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, loads p5.js and the sketch |
| `sketch.js` | All generative art logic |
