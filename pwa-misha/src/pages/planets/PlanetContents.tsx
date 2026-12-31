import { PlanetArticle, PlanetSection } from "../../components/PlanetArticle";
import AboutPlanet from "./AboutPlanet";
import ArtPlanet from "./ArtPlanet";
import NotesPlanet from "./NotesPlanet";
import NightNote from "./NightNote";
import PathPlanet from "./PathPlanet";
import ProjectsPlanet from "./ProjectsPlanet";
import type { PlanetId } from "../../types/Planet";
import type { RocketArtwork } from "../../types/Rocket";

type PlanetContentsProps = { planetId: PlanetId; placeId: string; placeTitle: string; placeSubtitle?: string; rocketCount: number; onLaunchRocket: (artwork: RocketArtwork) => void; onClearRockets: () => void };

export default function PlanetContents({ planetId, placeId, placeTitle, placeSubtitle, rocketCount, onLaunchRocket, onClearRockets }: PlanetContentsProps) {
  return <PlanetArticle>{getContents(planetId, placeId, placeTitle, placeSubtitle, rocketCount, onLaunchRocket, onClearRockets)}</PlanetArticle>;
}

function getContents(planetId: PlanetId, placeId: string, placeTitle: string, placeSubtitle: string | undefined, rocketCount: number, onLaunchRocket: (artwork: RocketArtwork) => void, onClearRockets: () => void) {
  if (planetId === "projects") return <ProjectsPlanet placeId={placeId} />;
  if (planetId === "art") return <ArtPlanet placeId={placeId} rocketCount={rocketCount} onLaunchRocket={onLaunchRocket} onClearRockets={onClearRockets} />;
  if (planetId === "path") return <PathPlanet placeId={placeId} placeTitle={placeTitle} placeSubtitle={placeSubtitle} />;
  if (placeId === "about") return <AboutPlanet />;
  if (placeId === "garden") return <PlanetSection><ul className="reference-list"><li>Hypnospace Outlaw</li><li>The Amazing World of Gumball</li><li>Mixed media</li></ul></PlanetSection>;
  if (placeId === "moon") return <NightNote />;
  return <NotesPlanet />;
}
