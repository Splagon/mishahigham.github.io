import { PlanetSection } from "../../components/PlanetArticle";

export default function NotesPlanet() {
  return <>
    <p>How the planet artwork, content, animation and caching are built.</p>
    <PlanetSection title="Seeded planet surfaces">
      <p>When the page starts, a random seed selects a surface pattern and colour palette for every planet. Adding <code>?seed=123</code> to the address makes the same set of surfaces appear again.</p>
    </PlanetSection>
    <PlanetSection title="Pixel size and curved shadow">
      <p>Zooming in increases the canvas grid, while CSS counter-scaling keeps each pixel close to five screen pixels and prevents the browser from discarding the added detail. A 4×4 Bayer pattern varies the shadow pixels to make the dark edge follow the sphere’s curve.</p>
    </PlanetSection>
    <PlanetSection title="Automatic content layout">
      <p>Work, study and project entries are structured records. The layout helper calculates marker positions from the number of records and gives each one a larger hit area, so adding an entry also rearranges the planet layout.</p>
    </PlanetSection>
    <PlanetSection title="Pixel landmark artwork">
      <p>Each landmark starts as a small grid of characters. The renderer maps those characters to colours from the planet seed, then paints the sprite, paper rim and contact shadow into the planet’s own pixel buffer. Panel and launch controls use Lucide SVG icons.</p>
    </PlanetSection>
    <PlanetSection title="Gallery data">
      <p>Each gallery record stores an ID, title, preview, optional full image and description. The gallery builds a card and detail dialog from each record, using the full image when one is supplied.</p>
    </PlanetSection>
    <PlanetSection title="Planet motion and rocket paths">
      <p>Planet motion advances in fixed 50 ms steps, then requestAnimationFrame draws the latest positions. Fixed steps keep the simulation consistent across display refresh rates. Motion pauses when the page is hidden, reduced motion is enabled or a planet is open.</p>
      <p>A rocket’s seed determines its elliptical Bezier path around the moving planets. Front and rear layers create the orbit occlusion. Drawings are saved in localStorage, with a twenty-rocket first-in, first-out limit.</p>
    </PlanetSection>
    <PlanetSection title="Meteor showers">
      <p>Each shower lasts ten seconds and sends 18–20 meteors through four close clusters. They share one direction; square voxel blocks form each trail, and the glow fades as the meteor burns out. Long random gaps keep showers occasional, and reduced-motion settings disable them.</p>
    </PlanetSection>
    <PlanetSection title="Sky data and offline support">
      <p>Time-based star and galaxy positions are projected for Manchester and drawn as SVG. A validated sky snapshot is stored locally for up to seven days. The service worker precaches the app files and caches sky requests network-first, so it can show saved data offline but needs a connection to refresh it.</p>
    </PlanetSection>
  </>;
}
