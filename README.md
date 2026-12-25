# BroCode Ecosystem Design Studio (`brocode-design-studio`)

A zero-dependency HTML/CSS/JS Design Control Plane and hosted 2-file SDK that broadcasts **one unified visual style** (surface world, animated `<bc-icon>` pack, element look, and motion engine) across all 6 BroCode Intellect apps while **every app preserves its own brand color palette**.

## Repository Structure

- `index.html` — Live BroCode Ecosystem Design Studio (8 ready-made presets + 4-axis customizer + All 6 Apps Live grid + Icon Lab).
- `sdk/v1/brocode-ui.css` — Scoped `.bc-*` design system stylesheet (10 Surface Worlds, 6 Element Looks, 5 Motion Profiles, 6 Icon Pack styles, all keyframes).
- `sdk/v1/brocode-ui.js` — Lightweight vanilla JS runtime with `<bc-icon>` native Web Component (including exact `32x32` DES-UX-002 3D-outline icons + 5 additional packs), cursor aura, scroll-reveal observer, and live config hydrator.
- `sdk/v1/ecosystem-style.json` — Active global ecosystem style config.
- `demo/connected-app-demo.html` — Standalone proof-of-concept app connected via 2 lines of HTML.
- `supabase/001_ecosystem_style.sql` — Ready-to-run Supabase `ecosystem-core` migration (`public.ecosystem_active_style`) with RLS policies.
- `netlify.toml` — CORS headers (`Access-Control-Allow-Origin: *`) on `/sdk/*` so Railway, Render, and Netlify apps can load the SDK cross-origin.

## Run Locally

```bash
cd /Users/sire/Projects/brocode-design-studio
npx serve .
# Studio:         http://localhost:3000
# Connected Demo: http://localhost:3000/demo/connected-app-demo.html
```

## Host & Connect to All 6 Apps

1. Push this repo to GitHub (`GuanKid/brocode-design-studio`) and deploy to Netlify (publish directory `.`).
2. Add these 2 lines to `<head>` in any BroCode app (swap `data-app` to `studio`, `one`, `gaia`, `leadforge`, `applyos`, or `fxengine`):

```html
<link rel="stylesheet" href="YOUR_NETLIFY_URL/sdk/v1/brocode-ui.css" />
<script src="YOUR_NETLIFY_URL/sdk/v1/brocode-ui.js"
  data-app="gaia"
  data-style-url="YOUR_NETLIFY_URL/sdk/v1/ecosystem-style.json"
  defer></script>
```

3. To update the look across all 6 apps later, update `sdk/v1/ecosystem-style.json` (or connect `data-supabase-url` + `data-supabase-key` after running `supabase/001_ecosystem_style.sql`) and push—every connected app updates automatically while keeping its own palette.
