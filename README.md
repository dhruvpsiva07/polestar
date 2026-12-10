# Polestar

Mobile-first showcase for the Polestar vlog series. Static HTML/CSS/JS — no build step,
no dependencies, no framework. Meant to be linked from the Instagram bio.

## Files

```
index.html          page shell
assets/styles.css   all styling (design tokens live at the top)
assets/app.js       card rendering, modal, arc accordion
assets/data.js      ← the only file you edit to add content
```

## Adding an episode

Open `assets/data.js` and add a string to the right `episodes` array. Numbering is
automatic and runs continuously across the whole season, so arc 2 picks up where
arc 1 stopped. Nothing else needs changing.

## Adding a season

Copy a season object in `assets/data.js`. Set `status: "soon"` to show the
COMING SOON panel instead of arcs, or `status: "live"` once arcs exist.

## Adding a cover image

Drop the file in `assets/` and set `cover: "assets/s1-cover.jpg"` on that season.
Use a 3:2 image, roughly 1200×800, saved as JPG or WebP under ~250KB. Until then
`coverColor` fills the space with a solid colour.

## Publishing

GitHub Pages, from the `main` branch, root folder. Settings → Pages → Source:
"Deploy from a branch" → `main` / `/ (root)`.
