# WW2 Grand Strategy — World Map Foundation

This is Stage 1 of the browser-based grand-strategy sandbox: an interactive worldwide administrative-province map.

## Open the game

**GitHub Pages:** open repository Settings → Pages. Under Build and deployment choose **Deploy from a branch**, select `main` and `/ (root)`, then save. GitHub will show the playable website URL after deployment.

You can also run it locally with any static web server (for example, VS Code Live Server).

## Map controls

- Drag the map to pan.
- Scroll to zoom; use + / − or Fit.
- Click a province to inspect it.
- Search for a province or country in the inspector.
- Use **Choose GeoJSON** if you want to load a different dataset.

## Data

The app first checks for `data/provinces.geojson`. If that file is not present, it loads Natural Earth's 1:10m Admin-1 GeoJSON from the pinned v5.1.1 public source. If neither source is available, use the file picker to load the supplied `admin1.geojson`.

The dataset contains modern administrative boundaries, not historical 1936–1945 borders. Historical country ownership will be added in a later stage.

Source: [Natural Earth vector data](https://github.com/nvkelso/natural-earth-vector). Natural Earth data is public domain.

## Current build

- Canvas-based world map renderer
- Province and multipolygon rendering
- Pan, zoom, fit and reset controls
- Province click selection and details
- Province/country search
- Local GeoJSON file loading
- Responsive dark interface

## Roadmap

1. Country ownership, national colours and capitals.
2. Country information panels and province assignment.
3. Map editor / map maker.
4. Economy, military, diplomacy and autonomous sandbox AI.
