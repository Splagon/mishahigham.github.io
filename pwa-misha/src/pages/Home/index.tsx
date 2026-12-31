import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { X } from "lucide-react";
import PlanetMap from "../../components/PlanetMap";
import PrismField from "../../components/PrismField";
import MeteorShower from "../../components/MeteorShower";
import Starfield from "../../components/Starfield";
import SkyCredit, { type SkyCreditDetails } from "../../components/SkyCredit";
import { loadRockets, MAX_ROCKETS, saveRockets } from "../../utils/rocketStorage";
import { PLANETS } from "../../data/planets";
import type { Area, Place, PlanetId } from "../../types/Planet";
import type { Rocket, RocketArtwork } from "../../types/Rocket";
import "./index.css";

const PlanetPanel = lazy(() => import("../../components/PlanetPanel"));

function PlanetPanelLoading({ title, subtitle, areaTitle, planetTitle, planetId, placeId, onClose }: { title: string; subtitle?: string; areaTitle: string; planetTitle: string; planetId: PlanetId; placeId: string; onClose: () => void }) {
  return <section className={`discovery-note note-${planetId} ${placeId === "sketchbook" ? "note-sketchbook" : ""} ${subtitle ? "note-has-subtitle" : ""}`} role="status" aria-live="polite"><div className="note-tape" aria-hidden="true" /><header className="note-heading"><span>{planetTitle} / {areaTitle}</span><button className="close-note" onClick={onClose} aria-label="Zoom out of this detail"><X size={14} aria-hidden="true" /></button></header><div className="note-reading">{planetId !== "projects" && <>{title && <h2>{title}</h2>}{subtitle && <p className="discovery-subtitle">{subtitle}</p>}</>}<p>Opening this page…</p></div></section>;
}

export default function Home() {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetId | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [activePlace, setActivePlace] = useState<Place | null>(null);
  const [rockets, setRockets] = useState<Rocket[]>(loadRockets);
  const [skyCredit, setSkyCredit] = useState<SkyCreditDetails>({ label: "Loading", observedAt: null });
  const [newestRocket, setNewestRocket] = useState("");
  const [launchStatus, setLaunchStatus] = useState("");
  const [pixelBurst, setPixelBurst] = useState<{ id: number; x: number; y: number; bits: Array<{ x: number; y: number; delay: number; hue: number }> } | null>(null);
  const pixelBurstId = useRef(0);
  const universeRef = useRef<HTMLElement>(null);
  const planetFocus = useRef<HTMLElement | null>(null);
  const areaFocus = useRef<HTMLElement | null>(null);
  const placeFocus = useRef<HTMLElement | null>(null);
  const wheelGesture = useRef({ amount: 0, lastAt: 0, lockedUntil: 0 });
  const activeWorld = PLANETS.find((planet) => planet.id === selectedPlanet);
  const depth = activePlace ? 3 : selectedArea ? 2 : selectedPlanet ? 1 : 0;
  const updateSkyCredit = useCallback((details: SkyCreditDetails) => setSkyCredit(details), []);

  function maybeScatterPixels(event: PointerEvent<HTMLElement>) {
    if (Math.random() >= 0.0005) return;
    const id = ++pixelBurstId.current;
    const bits = Array.from({ length: 21 }, () => ({ x: (Math.random() - .5) * 150, y: (Math.random() - .5) * 130, delay: Math.random() * 130, hue: Math.floor(Math.random() * 360) }));
    setPixelBurst({ id, x: event.clientX, y: event.clientY, bits });
    window.setTimeout(() => setPixelBurst((current) => current?.id === id ? null : current), 1500);
  }

  const openPlanet = useCallback((planetId: PlanetId) => {
    planetFocus.current = universeRef.current?.querySelector<HTMLElement>(`[data-world="${planetId}"] .planet-entry`) ?? null;
    placeFocus.current = null;
    areaFocus.current = null;
    setSelectedPlanet(planetId);
    setSelectedArea(null);
    setActivePlace(null);
    wheelGesture.current.lockedUntil = performance.now() + 900;
  }, []);

  const enterArea = useCallback((area: Area) => {
    areaFocus.current = universeRef.current?.querySelector<HTMLElement>(`.is-active [data-area="${area.id}"]`) ?? null;
    placeFocus.current = null;
    setSelectedArea(area);
    setActivePlace(area.places[0] ?? null);
    wheelGesture.current.lockedUntil = performance.now() + 900;
  }, []);

  const explorePlace = useCallback((place: Place) => {
    placeFocus.current = universeRef.current?.querySelector<HTMLElement>(`.is-active [data-place="${place.id}"]`) ?? null;
    setActivePlace(place);
    setLaunchStatus("");
    wheelGesture.current.lockedUntil = performance.now() + 900;
  }, []);

  const zoomOut = useCallback(() => {
    if (!selectedPlanet) return;
    if (activePlace || selectedArea) { setActivePlace(null); setSelectedArea(null); }
    else setSelectedPlanet(null);
    wheelGesture.current.lockedUntil = performance.now() + 900;
  }, [activePlace, selectedArea, selectedPlanet]);

  function launchRocket(artwork: RocketArtwork) {
    const rocket = { ...artwork, id: crypto.getRandomValues(new Uint32Array(3)).join("-"), seed: Math.random() };
    const nextRockets = [...rockets, rocket].slice(-MAX_ROCKETS);
    setRockets(nextRockets);
    setNewestRocket(rocket.id);
    setLaunchStatus(saveRockets(nextRockets) ? "Rocket launched. Saved on this device." : "Rocket launched for this visit.");
    setActivePlace(null);
    setSelectedArea(null);
    setSelectedPlanet(null);
    wheelGesture.current.lockedUntil = performance.now() + 900;
  }

  function clearRockets() {
    setRockets([]);
    setNewestRocket("");
    setLaunchStatus("Rocket fleet cleared.");
    saveRockets([]);
  }

  useEffect(() => {
    const universe = universeRef.current;
    if (!universe) return;
    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const target = event.target as HTMLElement;
      const reading = target.closest<HTMLElement>("[data-reading]");
      if (reading && event.deltaY > 0) return;
      event.preventDefault();
      const now = performance.now();
      const gesture = wheelGesture.current;
      if (now < gesture.lockedUntil) { gesture.lockedUntil = Math.max(gesture.lockedUntil, now + 180); return; }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (now - gesture.lastAt > 180 || Math.sign(delta) !== Math.sign(gesture.amount)) gesture.amount = 0;
      gesture.amount += delta;
      gesture.lastAt = now;
      if (Math.abs(gesture.amount) < 45) return;
      gesture.amount = 0;
      if (delta < 0) return zoomOut();
      if (!selectedPlanet) return openPlanet((target.closest<HTMLElement>("[data-world]")?.dataset.world as PlanetId) || "art");
      if (activePlace) return;
      const world = PLANETS.find((planet) => planet.id === selectedPlanet)!;
      const spots = Array.from(universe!.querySelectorAll<HTMLElement>(selectedArea ? ".is-active [data-place]:not(:disabled)" : ".is-active [data-area]:not(:disabled)"));
      const nearest = spots.sort((first, second) => distanceToPointer(first, event) - distanceToPointer(second, event))[0];
      if (!selectedArea) { const area = world.areas.find((item) => item.id === nearest?.dataset.area); if (area) enterArea(area); return; }
      const place = selectedArea.places.find((item) => item.id === nearest?.dataset.place);
      if (place) explorePlace(place);
    }
    function distanceToPointer(element: HTMLElement, event: WheelEvent) {
      const bounds = element.getBoundingClientRect();
      return Math.hypot(event.clientX - bounds.left - bounds.width / 2, event.clientY - bounds.top - bounds.height / 2);
    }
    universe.addEventListener("wheel", handleWheel, { passive: false });
    return () => universe.removeEventListener("wheel", handleWheel);
  }, [selectedPlanet, selectedArea, activePlace, openPlanet, enterArea, explorePlace, zoomOut]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") zoomOut();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [zoomOut]);

  useEffect(() => {
    if (activePlace) return;
    const target = selectedPlanet ? (selectedArea ? placeFocus.current : areaFocus.current) ?? universeRef.current?.querySelector<HTMLElement>(selectedArea ? ".is-active .area-place:not(:disabled)" : ".is-active .area-entry:not(:disabled)") : planetFocus.current;
    target?.focus({ preventScroll: true });
  }, [selectedPlanet, selectedArea, activePlace]);

  return (
    <main className={`universe depth-${depth}`} ref={universeRef} onClick={maybeScatterPixels} tabIndex={0} aria-label="Misha Higham’s website">
      <PrismField depth={depth} />
      <Starfield interactive={!selectedPlanet} onSkyStatusChange={updateSkyCredit} />
      {!selectedPlanet && <MeteorShower />}
      <span className="launch-status" role="status">{launchStatus}</span>
      <div className="paper-grain" aria-hidden="true" />
      <section className="welcome-copy" aria-label="Welcome to Misha Higham’s website" inert={Boolean(selectedPlanet)}>
        <p className="home-stamp">personal web home</p>
        <h1><span className="title-misha">Misha</span><br /><span className="title-homepage">Higham</span></h1>
      </section>
      <PlanetMap selectedPlanet={selectedPlanet} selectedArea={selectedArea} activePlace={activePlace} rockets={rockets} newestRocket={newestRocket} onOpen={openPlanet} onEnterArea={enterArea} onExplore={explorePlace} />
      {pixelBurst && <span className="pixel-burst" key={pixelBurst.id} style={{ left: pixelBurst.x, top: pixelBurst.y }} aria-hidden="true">{pixelBurst.bits.map((bit, index) => <i key={index} style={{ "--spark-x": `${bit.x}px`, "--spark-y": `${bit.y}px`, "--spark-delay": `${bit.delay}ms`, "--spark-hue": `${bit.hue}deg` } as CSSProperties} />)}</span>}
      {activeWorld && <div className="world-navigation"><button className="zoom-out" onClick={zoomOut} aria-label="Zoom out">Back</button><div className="world-caption"><h1>{selectedArea?.title ?? activeWorld.title}</h1></div></div>}
      {activeWorld && activePlace && <Suspense fallback={<PlanetPanelLoading title={activePlace.title} subtitle={activePlace.subtitle} areaTitle={selectedArea?.title ?? activeWorld.title} planetTitle={activeWorld.title} planetId={activeWorld.id} placeId={activePlace.id} onClose={zoomOut} />}><PlanetPanel planet={activeWorld} areaTitle={selectedArea?.title ?? activeWorld.title} place={activePlace} rocketCount={rockets.length} onClose={zoomOut} onLaunchRocket={launchRocket} onClearRockets={clearRockets} /></Suspense>}
      <footer className="home-footer">
        <span className="copyright">© {new Date().getFullYear()} Misha Higham</span>
        <SkyCredit {...skyCredit} />
      </footer>
    </main>
  );
}
