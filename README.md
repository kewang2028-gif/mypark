# MyPark website

A campus parking planner styled after Apple Maps. Student concept prototype; all conditions are simulated.

## Pages
- `index.html`: landing page with a live map preview and a drag-to-see-it-fill demo
- `app.html`: the full-screen map app

## Run it locally
```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Then open http://localhost:8080. Needs an internet connection: map tiles (CARTO / OpenStreetMap), the map engine (MapLibre, via unpkg), routing (public OSRM servers) and place search (Nominatim) all load from the web.

## Host it
Upload the whole folder to any static host (GitHub Pages, Netlify, a campus web space). No build step, no API keys.

## Files
- `js/data.js`: every campus-specific fact plus the simulated forecast model. Swap this file to pilot another campus.
- `js/app.js`: map, routing, panels, time scrubber, navigation playback, search, favorites
- `css/base.css`: shared Apple-style system colors (light + dark)

## Shareable links
The app keeps its state in the URL, e.g. `app.html#to=kfbs&day=tue&t=710&game=1` (t = minutes after midnight).
