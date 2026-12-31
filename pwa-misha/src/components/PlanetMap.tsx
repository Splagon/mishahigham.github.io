import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { PLANETS } from "../data/planets";
import type { Area, Place, PlanetId } from "../types/Planet";
import WorldArtwork from "./WorldArtwork";
import AreaScene from "./AreaScene";
import usePlanetMotion from "../hooks/usePlanetMotion";
import { createPlanetGenerations } from "../utils/pixelPlanet";
import { getPlacePosition } from "../utils/worldCoordinates";
import RocketFleet from "./RocketFleet";
import type { Rocket } from "../types/Rocket";

type PlanetMapProps = { selectedPlanet: PlanetId | null; selectedArea: Area | null; activePlace: Place | null; rockets: Rocket[]; newestRocket: string; onOpen: (planetId: PlanetId) => void; onEnterArea: (area: Area) => void; onExplore: (place: Place) => void };

function getPageSeed(): number {
  const querySeed = new URLSearchParams(window.location.search).get("seed");
  const seed = querySeed === null ? NaN : Number(querySeed);
  return Number.isSafeInteger(seed) ? seed : Math.floor(Math.random() * 1_000_000_000);
}

export default function PlanetMap({ selectedPlanet, selectedArea, activePlace, rockets, newestRocket, onOpen, onEnterArea, onExplore }: PlanetMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const [generationSeed] = useState(getPageSeed);
  const [generations] = useState(() => createPlanetGenerations(generationSeed));
  const motion = usePlanetMotion(mapRef, selectedPlanet);

  useLayoutEffect(() => {
    function frameWorld() {
      const map = mapRef.current;
      const world = map?.querySelector<HTMLElement>(`[data-world="${selectedPlanet}"]`);
      if (!map || !world) return setCamera({ x: 0, y: 0, scale: 1 });
      const { clientWidth: width, clientHeight: height } = map;
      const worldSize = Number.parseFloat(world.style.width);
      if (!width || !height || !worldSize) return setCamera({ x: 0, y: 0, scale: 1 });
      const smallScreen = width < 700;
      const diameter = smallScreen ? width * 1.18 : Math.min(width * .94, height * .85);
      const scale = diameter / worldSize * (activePlace ? 4.4 : selectedArea ? 3.2 : 1);
      const focus = selectedArea && activePlace ? getPlacePosition(selectedArea, activePlace) : selectedArea ?? { x: 50, y: 50 };
      const centreX = Number.parseFloat(world.style.left) + (focus.x - 50) / 100 * worldSize;
      const centreY = Number.parseFloat(world.style.top) + (focus.y - 50) / 100 * worldSize;
      const targetX = activePlace && !smallScreen ? width * .32 : width / 2;
      const targetY = activePlace && smallScreen ? height * .28 : height * .52;
      setCamera({ x: targetX - centreX * scale, y: targetY - centreY * scale, scale });
    }
    frameWorld();
    window.addEventListener("resize", frameWorld);
    return () => window.removeEventListener("resize", frameWorld);
  }, [selectedPlanet, selectedArea, activePlace]);

  return <section className={`planet-map ${selectedPlanet ? "map-entered" : ""} ${selectedArea ? "map-in-area" : ""} ${activePlace ? "map-close-up" : ""}`} aria-label="Planet map" data-planet-seed={generationSeed} ref={mapRef} onPointerEnter={motion.pausePointer} onPointerLeave={motion.resumePointer} onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) motion.pauseFocus(); else motion.resumeFocus(); }} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) motion.resumeFocus(); }}>
    <div className="map-camera" style={{ "--camera-scale": camera.scale, transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})` } as CSSProperties}>
      <RocketFleet rockets={rockets} paused={Boolean(selectedPlanet)} newestId={newestRocket} />
      {PLANETS.map((planet) => {
        const isActive = selectedPlanet === planet.id;
        const area = isActive ? selectedArea : null;
        const place = isActive ? activePlace : null;
        const depth = !isActive ? 0 : place ? 3 : area ? 2 : 1;
        return <div key={planet.id} data-world={planet.id} className={`world-island ${planet.className} ${isActive ? "is-active" : ""}`} style={{ "--world-colour": planet.colour } as CSSProperties} inert={Boolean(selectedPlanet && !isActive)}>
          <div className="world-cutout">
            <WorldArtwork planetId={planet.id} areas={planet.areas} defaultIcon={planet.defaultIcon} depth={depth} scale={isActive ? camera.scale : 1} generation={generations[planet.id]} />
            {planet.areas.map((district) => <AreaScene key={district.id} area={district} open={area?.id === district.id} available={isActive && !area} contentOpen={Boolean(place)} activePlaceId={area?.id === district.id ? place?.id ?? null : null} onEnter={() => onEnterArea(district)} onExplore={onExplore} />)}
          </div>
          <button className="planet-entry" aria-label={`Explore ${planet.title}: ${planet.hint}`} aria-expanded={isActive} onClick={() => onOpen(planet.id)} tabIndex={selectedPlanet ? -1 : 0} disabled={Boolean(selectedPlanet)}><span className="planet-whisper">{planet.title}</span></button>
        </div>;
      })}
    </div>
  </section>;
}
