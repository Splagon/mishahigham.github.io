# Website app

Misha Higham’s personal website uses React, TypeScript and Vite. Visitors can zoom into five abstract planets, approach their buildings and select objects to read the content. Buildings and interiors stay in the same world throughout each zoom. The site includes an art space and a sketchbook.

## Start development

Use Node.js 24 and npm. From this folder, run:

```sh
npm ci
npm run dev
```

Open the address from Vite, usually `http://localhost:5173`. Vite reloads the app when a source file changes.

## Check the app

```sh
npm test
npm run lint
npm run build
```

The tests render the complete page and sky component in Happy DOM. They check planet content, zoom gestures, long notes, keyboard focus, sky refresh and API failures. Recorded API responses keep tests off the network. They do not check the browser layout or WebGL output. Check those in a browser at desktop and mobile sizes.

To serve the production build:

```sh
npm run preview
```

Vite writes the build to `dist`. The PWA caches the app shell, local font and site assets after the production build has loaded once. The sketchbook saves drawings on the current device.

## Edit the site

- `src/pages/Home/index.tsx` controls the current planet, area and object.
- `src/components/PlanetMap.tsx` moves the camera and places the area entrances.
- `src/utils/planetMotion.ts` handles slow gravity, collisions, sizing and predicted paths. `src/hooks/usePlanetMotion.ts` updates the moving map and pauses it during interaction.
- `src/components/WorldArtwork.tsx` draws five optical planet designs. `WorldSurface.tsx` connects their buildings with paths. `AreaScene.tsx` keeps each building and its contents in one fixed footprint, with roofs that open as the camera approaches.
- `src/pages/planets/` contains the text, project lists and art space. `ArtPlanet.tsx` contains an empty gallery until artwork is added.
- `src/data/planets.ts` sets the planet names, surface areas and object positions within each area.
- `src/pages/Home/index.css` sets the layout, palette and material textures.
- `src/components/PrismField.tsx` draws the refracted background and handles interaction with empty space. Its CSS file supplies the touch and fallback version. Planet surfaces, type and note materials share the light palette.
- `src/components/Sketchbook.tsx` captures drawings and launches them into `RocketFleet.tsx`. Rockets stay on this device, return on later visits and follow CSS motion paths. See [planet exploration](docs/exploration.md#art-and-sketchbook).
- `src/components/Starfield.tsx` displays the Manchester sky, named stars and galaxies, faint dotted constellation figures and source credits. `src/utils/getManchesterSky.ts` loads the sky; `getManchesterGalaxies.ts` adds OpenNGC galaxies above the horizon. [Constellation data](docs/constellation-data.md) documents the figure sources and licence.

Read [the exploration notes](docs/exploration.md) for navigation, lighting and accessibility details. The local Fraunces font includes its [licence](public/fonts/Fraunces/OFL.txt).
