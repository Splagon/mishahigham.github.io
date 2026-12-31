import { useEffect, useRef, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import PlanetContents from "../pages/planets/PlanetContents";
import type { Place, Planet } from "../types/Planet";
import type { RocketArtwork } from "../types/Rocket";

type PlanetPanelProps = { planet: Planet; areaTitle: string; place: Place; rocketCount: number; onClose: () => void; onLaunchRocket: (artwork: RocketArtwork) => void; onClearRockets: () => void };

export default function PlanetPanel({ planet, areaTitle, place, rocketCount, onClose, onLaunchRocket, onClearRockets }: PlanetPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => { panelRef.current?.focus({ preventScroll: true }); }, [place]);

  function keepFocus(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab") return;
    const controls = Array.from(panelRef.current!.querySelectorAll<HTMLElement>("button, a[href], canvas[tabindex]"));
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }

  const projectPage = planet.id === "projects";

  return (
      <section className={`discovery-note note-${planet.id} ${place.id === "sketchbook" ? "note-sketchbook" : ""} ${place.subtitle ? "note-has-subtitle" : ""}`} role="dialog" aria-modal="true" aria-labelledby={projectPage ? undefined : "discovery-title"} aria-label={projectPage ? place.title : undefined} tabIndex={-1} ref={panelRef} onKeyDown={keepFocus}>
      <div className="note-tape" aria-hidden="true" />
      <header className="note-heading"><span>{planet.title} / {areaTitle}</span><button className="close-note" onClick={onClose} aria-label="Zoom out of this detail"><X size={14} aria-hidden="true" /></button></header>
      <div className="note-reading" data-reading>
        {!projectPage && <h2 id="discovery-title">{place.title}</h2>}
        {!projectPage && place.subtitle && <p className="discovery-subtitle">{place.subtitle}</p>}
        <PlanetContents planetId={planet.id} placeId={place.id} placeTitle={place.title} placeSubtitle={place.subtitle} rocketCount={rocketCount} onLaunchRocket={onLaunchRocket} onClearRockets={onClearRockets} />
      </div>
    </section>
  );
}
