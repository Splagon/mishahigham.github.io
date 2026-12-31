# Planet exploration

The page has four zoom levels: the full map, a planet surface, an area and an object. It uses one map throughout. Buildings and their contents stay in that map at fixed positions and sizes. A camera transform moves and scales the map. An object opens a small note beside the enlarged world. On narrow screens, the note sits below the object.

```mermaid
stateDiagram-v2
    [*] --> Map
    Map --> Planet: Select a planet or scroll in
    Planet --> Area: Enter a building or scroll in
    Area --> Object: Select an object or scroll in
    Object --> Area: Back, Escape or scroll out
    Area --> Planet: Back, Escape or scroll out
    Object --> Map: Launch a rocket from the sketchbook
    Planet --> Map: Back, Escape or scroll out
```

## Navigation

Each planet, area, object and interactive prop is a native button. Tab and Enter can open them. Labels appear on keyboard focus. Hover shows no labels. Accessible names remain available to screen readers. The page has no discovery score, checklist or completion state.

A downward wheel gesture enters the planet under the pointer. Over empty space, it enters the art planet. Within a planet, it enters the area nearest the pointer. Within an area, it opens the nearest content object. An upward gesture leaves one view.

Small wheel deltas accumulate. After a transition, the gesture must stop before the next zoom. This stops trackpad momentum from crossing several views in one gesture. Horizontal gestures and browser zoom gestures keep their normal behaviour.

Scroll down inside a note to read more. An upward gesture returns to the area from any position in the note. Closing a note restores focus to its object. Leaving an area restores focus to its entrance. Leaving a planet restores focus to that planet. Focus stays inside an open note.

## Manchester sky

The background uses [SpaceCatalog’s visible sky API](https://spacecatalog.org/api) for Manchester city centre (53.4808° north, 2.2426° west). No API key or visitor location is needed. The API returns the brightest 100 objects above the horizon. The page selects HYG star records and excludes the Sun, planets, Moon and deep-sky objects. Invalid coordinates are discarded.

Galaxies use a separate SpaceCatalog catalogue request because the brightest 100 objects rarely include them. This request selects galaxies down to catalogue magnitude 9, with a limit of 50 records. The page uses OpenNGC records with valid coordinates. It requests `frame=date` and the star response’s observation time, so the API applies precession and nutation before returning `epoch_ra_deg` and `epoch_dec_deg`.

`skyCoordinates.ts` converts these coordinates to altitude and azimuth for Manchester. It uses the US Naval Observatory’s [sidereal time](https://aa.usno.navy.mil/faq/GAST) and [horizon equations](https://aa.usno.navy.mil/faq/alt_az), with UTC as an approximation to UT1 and TT. Objects below the horizon are discarded. Stars and galaxies then use the same map projection. An independent API horizon fixture checks Andromeda’s projected position to within 0.2 map units on the 1,000-unit map.

Galaxies appear as small, steady elliptical glows behind the stars. Their sizes and orientations are illustrative symbols, not measured angular shapes or photographs. They have no blur filter, shader or extra animation. Tap, click and keyboard selection show their names in the same way as star names. Galaxy controls also become inactive when a planet opens.

If the galaxy request fails, the stars still appear. A galaxy response for a different epoch is discarded. The production PWA stores up to 12 galaxy responses for seven days, keyed by the full request URL. This lets a saved star snapshot use galaxy data for the same observation time. Galaxy data comes from [OpenNGC, Mattia Verga](https://github.com/mattiaverga/OpenNGC), via SpaceCatalog, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Requests use the current UTC time in five-minute steps. The API rounds the observer location to 0.25° and its time to five minutes. The page refreshes every five minutes while visible, and refreshes when the tab becomes visible again.

Altitude and azimuth are projected into an azimuthal equidistant sky map. The zenith is at its centre, with north up and east left as viewed looking upwards. The map keeps its proportions and is cropped to fill the screen. Small, bright star cores vary in size and opacity with the API’s apparent magnitude at altitude. Each star has a stable shape based on its identifier: a point, a narrow diamond, a cross or short uneven rays. Pale cream, blue and lilac rays add slight colour variation. A compact halo and staggered opacity changes add a gentle twinkle without moving the stars or fading them away. Reduced motion disables twinkling. There is no decorative star grid.

Stars remain drawn during daylight. Cloud cover and daylight visibility are not simulated. The timestamp in the sky credit is the API’s observation time, not the page load time. The credit opens the data attribution and map orientation.

In the full map, hover or focus a star to highlight its constellation without a label. Tap, click, Enter or Space to show its name and constellation as small text beside it. A second selection, an outside press or Escape clears the text. Resizing closes the label. Hovering another object leaves the selected name in place. The highlight covers the members present in the response. Star controls are inactive while a planet is open.

Faint dotted lines show western constellation figures behind the stars. They become slightly brighter when a star in that constellation is active. Connections come from Stellarium, matched to HYG names. A segment appears only when both endpoints are in the current API response, so some figures are incomplete. See [constellation data](constellation-data.md) for sources, licence and data preparation.

## Planet movement

The portfolio planets use a slow two-dimensional gravity simulation. Each visit varies the starting positions over a 24% range around their layout areas, with random tangential velocities and rotation. Projects starts in the central area and Art starts towards the upper right. The planets attract each other, separate at contact and bounce off the edges of the available play area. Speed is limited to five CSS pixels per second, with a lower limit on smaller screens.

The play area leaves space for the name and footer. All planets share a viewport-based diameter, capped at 650 pixels, so none dominates the map. Every planet has a minimum diameter of 44 pixels. Resizing preserves relative positions and adapts sizes and velocities to the new area.

`planetMotion.ts` owns the simulation. `usePlanetMotion.ts` runs it in fixed 50-millisecond steps and writes positions to the existing DOM elements. It does not render React on each frame. Motion pauses for hover, visible keyboard focus, an open planet, a hidden tab or reduced motion. The camera uses the current planet position when a visitor enters a world.

Dashed lines predict the next three minutes using the same simulation and time step. They include attraction, collisions and wall bounces. Predictions refresh every five seconds and after a resize. The paths pause with the planets and fade when a world opens.

Tests run ten-minute simulations for phone, landscape and large-monitor sizes. They check boundaries, separation, speed, collisions, resizing and agreement between predicted paths and actual movement. A page-flow test also checks hover pause, selection, reduced motion and resizing. These geometry and lifecycle checks do not measure browser paint performance.

A local Node.js 26 measurement on 30 December 2026 ran 20 warm three-minute forecasts at each of four viewport sizes: 390 × 844, 1440 × 900, 3440 × 1440 and 3840 × 2160. Mean computation time per viewport was 2.28–2.59 milliseconds. The slowest forecast took 5.76 milliseconds. This measures forecast computation on the development machine. It does not establish a browser frame rate.

If a refresh fails, the current sky remains marked as saved. In a production PWA, a network-first cache can also restore the last successful API response for up to seven days. A response more than ten minutes old is marked as saved even if the request succeeds. With no available data, the page shows an unavailable status and draws no replacement stars.

Star data comes from [HYG Database v4.1, Astronexus](https://codeberg.org/astronexus/hyg), through SpaceCatalog. HYG-derived positions and the rendered starfield are provided under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The sky credit contains the attribution and licence links. This data and rendering licence does not change the licence of unrelated site artwork or code.

## Artwork and light

The page uses a near-black ink background, broad refracted colour and fine light trails. The name uses heavy serif type in solid pale mustard and mint, with open letter spacing and a small tilt. A single dark shadow keeps it readable over the light. Note headers and tape share the pastel teal, pink and mustard palette. The site logo and Fraunces variable font are local assets. Longer text uses Georgia.

`WorldArtwork.tsx` draws five optical worlds. Each uses different geometry and a separate palette. Their dark ink bodies, layered spectra and fine ribs form one visual family.

| Planet | Structure | Palette |
| --- | --- | --- |
| Misha | An intertwined ribbon and tilted loop | Mint, cream and lilac |
| Art | Broad folded curtains with crossing light | Cyan, pink and peach |
| Projects | Offset apertures and concentric lenses | Pale green, teal and amber |
| Work and study | Stacked waves and contour lines | Mustard, coral and mint |
| Notes | An offset eclipse with a fine crescent | Lilac, ice blue and pink |

Each planet keeps its optical design at every zoom level. Small buildings and outdoor areas sit on narrow causeways across the light. Paths join their real positions. The map contains these buildings, floors, objects and props from the first render. Zooming changes the camera transform. It does not replace the planet with terrain or add a larger scene over it. Warm windows and slow chimney smoke add movement. The artwork is original SVG, with stepped edges and crisp rendering. It uses no game assets.

Each surface has two areas:

| Planet | Area and content | Area and content |
| --- | --- | --- |
| Misha | House: a desk opens the about page | Garden: books open the references |
| Art | Studio: an easel opens the gallery | Launch yard: a drawing desk opens the sketchbook |
| Projects | Workshop: a computer opens the projects | Radio hut: a terminal opens PETRAI |
| Work and study | Station: a noticeboard opens work history | Library: books open education |
| Notes | Post office: a letterbox opens notes | Observatory: a telescope opens the moon page |

Entering an area moves the camera towards its existing footprint. For an indoor area, the roof folds upwards and the front walls become transparent. This exposes the floor and objects beneath that roof. Outdoor areas enlarge in place. The surrounding world stays visible at its normal opacity. Each area has a lamp and a second interactive prop: shutters, a fountain, a windmill, a fan, an aerial, a signal or an observatory dome. Select a prop to change it; select it again to reverse the change. Prop state stays in place when the visitor leaves and returns during the same page visit. Opening content makes the scene inert until the note closes.

`PlanetMap.tsx` supplies the four zoom depths and camera position. `WorldArtwork.tsx` keeps the optical shell. `WorldSurface.tsx` draws the connecting paths. `AreaScene.tsx` draws each building and its contents together. It sits inside the same rotating planet container as the optical artwork. The home logo and project images appear within the rooms. There are no characters, quests, scores or completion prompts.

`src/data/planets.ts` places each area in planet-relative percentages. Objects use percentages within their area. `worldCoordinates.ts` shares the scene size and converts an object position to planet coordinates. The camera uses this position at the closest zoom. Rooms stay centred when the viewport changes. Content objects move beside a note on wide screens and above it on narrow screens.

SVG gradients, strokes and patterns keep the artwork sharp when enlarged. CSS handles the transitions and small animations. No extra JavaScript animation loop or WebGL renderer is added. All ten areas stay mounted. Floors, objects, paths, optical geometry and rib spacing stay unchanged across zoom levels. Roof and wall transitions expose the interiors in place. Reduced motion removes transitions and animation, while props still change state. The page-flow tests visit all ten areas, use both props, open the content and return through each level. They also check that the same floors, objects and buildings remain at the same coordinates, the optical geometry stays unchanged, and prop state survives leaving an area. Camera geometry checks cover phone portrait, phone landscape and a large monitor. These checks do not measure browser paint performance or verify the final browser layout.

The zoomable worlds use the original PNG images from the repository: the 500-pixel logo, 419-pixel Footy Rush image and 2,048-pixel Greggor image. Small images elsewhere use the WebP thumbnails. The camera does not keep a permanent compositor layer, and planet artwork does not use a filter on the whole SVG. Planet drift stops when a world opens. These settings let the browser redraw the vector artwork at the settled zoom size. Raster images remain limited by their source resolution.

On devices with a fine pointer and hover, the OGL shader draws broad arcs, ribbed bands and fine trails across the background. Moving over empty space bends the light. Holding the primary pointer increases its intensity. A click on empty space swaps cool and warm colour. The planet surfaces share the response. The light becomes fainter inside a planet or note. Controls, links, stars and reading areas keep their own input behaviour.

Touch devices use CSS gradients, masks and SVG trails instead of starting WebGL. A tap on empty space moves the colour and changes its warmth. A swipe leaves it unchanged. Touch input has no pointer-following glow or displacement filter. The two edge ribbons drift by a few pixels over 32–41 seconds. Reduced motion stops this drift. The page container sets the sizes, so browser bars do not resize a drawing buffer.

Focus the page background to control the light with arrow keys. Enter swaps the palette. Home restores the starting position and palette. These keys leave focused controls and open content alone. There is no separate light widget or visible instruction panel.

The renderer caps its drawing buffer at one million pixels and its pixel ratio at 1.25. Automatic draws are at least one thirtieth of a second apart. Pointer response uses interpolation and limited velocity. Animation pauses in a hidden tab, and its clock resumes without a large time jump. Reduced motion freezes the clock; direct input and navigation update a still frame. The CSS light field also works when WebGL cannot start.

Page-flow tests cover touch swipes and taps, independent controls, keyboard input and navigation. Renderer lifecycle tests check buffer sizes at 3,840 × 2,160 and 5,120 × 1,440, draw scheduling, visibility, reduced motion and context release. These tests use a renderer substitute because the DOM test environment has no WebGL. They verify the limits and input flow, and do not measure GPU rendering or a phone frame rate.

## Art and sketchbook

The gallery has an explicit empty state. Add real artwork in `src/pages/planets/ArtPlanet.tsx`; keep local image files in `src/assets/` so Vite includes them in the PWA build.

The sketchbook accepts a mouse, pen or finger. Draw a rocket pointing upwards, then select **Launch rocket** to return to the map and see that drawing fly. The canvas stays transparent beneath its CSS paper background. `captureRocket.ts` finds the painted pixels, adds a small margin and exports a PNG with a maximum edge of 192 pixels. Blank drawings cannot launch. Clear removes the draft from the canvas and storage; it leaves launched rockets alone.

The draft is saved after each stroke under `misha-universe-doodle`. Launched drawings use `misha-rockets`. Both stay on the current device. There is no upload or shared collection. `rocketStorage.ts` keeps the latest 12 rockets and rejects damaged saved records. If storage is unavailable or full, launching still works for the current visit and the status message states this limit.

Rocket identifiers use [`crypto.getRandomValues`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), which is available in HTTP contexts. Launching therefore also works on the local network preview without `crypto.randomUUID`.

`RocketFleet.tsx` displays the actual PNG drawings, with a small light edge so dark pencil marks remain visible. `rocketFlight.ts` builds a closed, smooth cubic route from six seeded points. The route and its control points stay inside the viewport with room for the drawing and trail. CSS moves each rocket along its path over 100–180 seconds and turns its nose in the direction of travel. Each saved seed gives the drawing a separate route. Resizing refits the routes. No JavaScript flight loop runs between these updates.

Flights pause and fade while a planet is open, and pause when the tab is hidden. Reduced motion displays the drawings without flight or arrival animation. Pointer events pass through the fleet, so it cannot block planets, stars or drawing controls.

The drawing-to-launch page tests use a real Skia canvas through the development dependency [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas). They check actual pointer strokes, pencil colour, transparent PNG pixels, cropping, launch, route boundaries on desktop and phone sizes, tab visibility, saved drafts, reload, clearing, damaged data, storage limits and full-storage recovery. API calls use recorded fixtures. These tests do not measure browser paint performance.
