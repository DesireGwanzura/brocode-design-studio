# BroCode Design Library Studio

This is an additive workspace at `/library/`. It is deliberately separate from the existing v1 Design Studio, SDK, demo, and Supabase migration. No existing file is replaced or edited.

## Open

- Local: serve the repository root and open `/library/`.
- Hosted: `https://YOUR-HOST/library/`.

The studio is dependency-free at runtime (Google Fonts are optional; system fallbacks are provided).

## Included

- **Icon library:** 41 shared semantic symbols across Core, Product, Actions, Communication and Files, implemented in **fourteen distinct icon packs**: Coreline, Monogram, Orbit, Blueprint, Organic, Pixelcraft, Living Emoji, Glasshouse, Chrome, Inkprint, Botanical, Memphis, Wireframe and Holographic. Every pack contains the same icon meanings (including Inbox); selecting a pack changes the visual identity, never the meaning. Living Emoji uses original, inline SVG character artwork generated from each symbol's meaning — not the device's standard emoji font.
- **Logo workshop:** five mark directions, six product identities, editable wordmark/descriptor and SVG export.
- **Layout systems:** exactly five approved layout presets. Selecting one updates all six app previews together; there are no per-app layout overrides.
- **Motion & feedback:** all 41 semantic characters have meaning-specific hover motion (including rocket launch, inbox opening, search peek, bell ring, heartbeat, star spin, upload/download movement, lock snap, shield pulse, chart rise, calendar flip, code typing, file opening, messaging, exchange and more), plus confetti bursts on success, success/error/warning/loading states, motion presets and reduced-motion support. The emoji artwork is authored in the library, exports as SVG, and behaves consistently across platforms.
- **Theme studio:** ten theme directions with a live interface preview. Each app keeps its own accent colour.
- **Export:** JSON tokens, CSS variables, SVG symbol sprite and a small vanilla JavaScript theme hydrator.

## Guardrails

1. The library is a visual system, not an app workflow or authorization layer.
2. The six product accent colours remain distinct.
3. Layout choice is global and restricted to IDs 01–05.
4. Motion must respect `prefers-reduced-motion`.
5. Exports are portable HTML/CSS/JS/SVG/JSON. The existing `sdk/v1` contract is unchanged; this workspace does not silently replace it.

## Files

- `index.html` — studio interface
- `library.css` — studio and preview styles
- `library.js` — icon catalog, logo builder, layout matrix, theme and export logic
