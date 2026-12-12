# Tansin Habib — Portfolio

Live: https://tansinhabib26.github.io/tansin-portfolio/

A 3D portfolio. A translucent obsidian monolith floats in deep space, and the camera orbits it as you scroll. Each face shows one project as a hologram with live shader previews. The page is built for recruiters first. The hero gives a 10-second skim (role, location, availability, CVs, top three projects). Each project reads as a short case study (problem, approach, result, metrics). A **Quick view** button switches off the 3D for a plain, fast page.

## How it works
- `index.html`: all content, SEO, Open Graph and JSON-LD tags
- `style.css`: layout, glass panels, HUD, dock, 2D fallback, quick view
- `script.js`: HUD clock and scroll readouts, reveal, magnetic dock and buttons, avatar tilt, quick view toggle
- `src/monolith.js`: the Three.js scene (source)
- `assets/js/monolith.js`: the bundled scene. It's built from `src/` and only loaded when the 3D view is used.
- `assets/cv/`: web copies of the CVs. `Tansin_Habib_CV.pdf` is the data centre technician CV (behind the "Download CV" buttons); the other is the Full Stack CV. The phone number is left out on purpose.
- `assets/og-image.png`: preview image for LinkedIn and other link shares
- `assets/ttt-taxi-preview.jpg`: TTT TAXI Ride view screenshot

## When the 3D scene is skipped
The page shows a light CSS-only monolith instead when any of these is true:
- the visitor prefers reduced motion
- WebGL isn't available
- the device reports low memory or Data Saver
- Quick view is on

You can test it with `?2d`, `?3d` or `?quick` in the URL.

## Rebuild the 3D scene
```bash
npm install
npm run build   # writes assets/js/monolith.js
npm run serve   # http://localhost:8765
```
When you change CSS or JS, bump the `?v=` number in `index.html` so phones don't keep an old cached copy.

## Publish
GitHub Pages serves `main` from the repository root, so merging to `main` publishes the site.

## Keeping it in sync
The text on this site matches the two master CVs and the LinkedIn profile. When a fact changes (dates, licence, skills), update all three together.
