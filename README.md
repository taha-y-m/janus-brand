# Janus — brand presentation

A single-page brand presentation for **Janus**, a calendar app that replans your day when it breaks.

Plain HTML, CSS and JavaScript. No framework, no build step.

```
index.html   the nine sections
style.css    tokens, light/dark mode, layout, motion
script.js    theme toggle, scroll reveals, progress, logo flip, app tabs, Day view demo
assets/      every image used on the page (nothing is loaded from elsewhere except the Outfit font)
```

## Run it locally

Any static file server works. From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Opening `index.html` directly from disk also works, but a server matches how Vercel serves it.

## Deploy on Vercel

Import the repository in Vercel and keep the defaults: Framework preset **Other**, no build command, output directory = the project root. No `vercel.json` is needed. With the Vercel CLI:

```bash
npx vercel --prod
```

## Notes

- **Light and dark mode.** The sun/moon toggle (top right) defaults to the system setting and remembers a choice in `localStorage` (`janus-theme`). Every asset with a light and dark version swaps with the mode.
- **Motion** stays between 150 and 600 ms and is switched off under `prefers-reduced-motion`; the Day view demo then shows its final state.
- **The Day view demo** in section 7 uses the tasks and times shown in the app screens: adding *Analyse document* (2:00–3:00, fixed) shrinks *Report writing* to 1:30–2:00, moves *Admin* to 3:00–4:00 and *Gym* to 4:00–5:00, and leaves *Team sync* where it is.
- The coin image is an AI concept render and is labelled as one.
