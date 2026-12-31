import { PlanetSection } from "../../components/PlanetArticle";
import ArtGallery from "../../components/ArtGallery";
import PixelStudy from "../../components/PixelStudy";
import Sketchbook from "../../components/Sketchbook";
import { ARTWORKS } from "../../data/artworks";
import type { RocketArtwork } from "../../types/Rocket";

export default function ArtPlanet({ placeId, rocketCount, onLaunchRocket, onClearRockets }: { placeId: string; rocketCount: number; onLaunchRocket: (artwork: RocketArtwork) => void; onClearRockets: () => void }) {
  if (placeId === "sketchbook") return <PlanetSection><p>Draw a rocket with square pixel blocks and send it across the sky.</p><Sketchbook rocketCount={rocketCount} onLaunchRocket={onLaunchRocket} onClearRockets={onClearRockets} /></PlanetSection>;
  if (placeId === "random-planet-study") return <PlanetSection><PixelStudy /><p>This is a small, seeded planet renderer. Each sample chooses a surface material and colour palette, then uses that seed to shape its bands, terrain and orientation.</p><p>The renderer samples the sphere on a 42 × 42 canvas grid. It combines surface colour with curvature lighting and Bayer dithering, then draws with smoothing disabled so the square pixels stay crisp when enlarged. Click the planet to generate a fresh seed and compare another surface.</p></PlanetSection>;
  return <PlanetSection><ArtGallery artworks={ARTWORKS} /></PlanetSection>;
}
