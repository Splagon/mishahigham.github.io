import type { CSSProperties } from "react";
import type { Area, Place } from "../types/Planet";
import { AREA_SIZE } from "../utils/worldCoordinates";
import "./AreaScene.css";

export default function AreaScene({ area, open, available, contentOpen, activePlaceId, onEnter, onExplore }: { area: Area; open: boolean; available: boolean; contentOpen: boolean; activePlaceId: string | null; onEnter: () => void; onExplore: (place: Place) => void }) {
  const style = { left: `${area.x}%`, top: `${area.y}%`, width: `${(area.hitbox?.width ?? AREA_SIZE.width) * 100}%`, height: `${(area.hitbox?.height ?? AREA_SIZE.height) * 100}%` } as CSSProperties;
  return <div className={`area-scene ${open ? "is-open" : ""}`} data-scene={area.id} style={style} inert={contentOpen}>
    <button className="area-entry" data-area={area.id} aria-label={`Enter ${area.title}`} aria-expanded={open} disabled={!available} onClick={onEnter}><span className="place-whisper">{area.title}</span></button>
    {area.places.map((place) => <button key={place.id} className={`area-place ${activePlaceId === place.id ? "is-selected" : ""}`} data-place={place.id} style={{ left: `${place.x}%`, top: `${place.y}%` }} aria-label={`Explore ${place.title}`} disabled={!open || contentOpen} onClick={() => onExplore(place)}><span className="place-whisper">{place.title}</span></button>)}
  </div>;
}
