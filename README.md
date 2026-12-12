# Janus — brand presentation

A brand presentation for **Janus**, a calendar app that replans your day when it breaks, in two directions. Same brand, same nine sections, same copy and assets; only the world around it changes.

Plain HTML, CSS and JavaScript. No framework, no build step.

```
index.html        chooser: links to both directions
graphite/         calm and quiet: light surfaces, large type, radius 12
industrial/       raw interior: concrete, brushed steel, black glass, hard edges
assets/           every image used (shared by both directions; nothing else is loaded except the Outfit font)
assets/industrial/  optional photo slots for the Industrial materials (see its README)
vercel.json       trailingSlash, so /graphite and /industrial resolve their relative paths
```

## Run it locally

From the repository root:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 and pick a direction, or go straight to http://localhost:8000/graphite/ or http://localhost:8000/industrial/.

## Deploy on Vercel

Import the repository in Vercel and keep the defaults: Framework preset **Other**, no build command, output directory = the project root. Or with the CLI:

```bash
npx vercel --prod
```

## Notes

- **Light and dark mode.** Both directions use the same sun/moon toggle (top right). It defaults to the system setting and remembers a choice in `localStorage` (`janus-theme`), shared across the chooser and both directions. Every asset with a light and dark version swaps with the mode.
- **Motion** respects `prefers-reduced-motion`. Graphite: 150–600 ms, soft. Industrial: 300–800 ms, ease-in-out, hard-edged shutters and a light sweep across steel.
- **Industrial materials** are drawn in CSS/SVG (noise tiles and gradients). To use real photos instead, drop `concrete-light.jpg`, `concrete-dark.jpg` or `steel.jpg` into `assets/industrial/`; the page checks for them once on load and uses any it finds. Until then those three checks show as 404s in the browser console, which is expected.
- **The Day view demo** in section 7 uses the tasks and times shown in the app screens.
- The coin image is an AI concept render and is labelled as one in both directions.
