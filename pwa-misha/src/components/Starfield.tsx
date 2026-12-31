import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { getManchesterSky, SKY_REFRESH_MS } from "../utils/getManchesterSky";
import { getConstellationLines } from "../utils/getConstellationLines";
import { GALAXY_PROFILES } from "../data/galaxyProfiles";
import { loadManchesterSkyCache, saveManchesterSkyCache } from "../utils/skyCache";
import type { ManchesterSky, SkyPoint } from "../types/SkyPoint";
import SkyCredit, { type SkyCreditDetails } from "./SkyCredit";
import "./Starfield.css";

const STAR_RAYS = ["M0-2.5 .3-.35 1.7 0 .3.35 0 2.5-.3.35-1.7 0-.3-.35Z", "M-.22-2.1H.22V-.22H2V.22H.22V2.1H-.22V.22H-2V-.22H-.22Z", "M-1.5-1.8 .1-.4 1.8-1.1 .4.1 1.1 1.7-.2.4-1.8 1.1-.4-.1Z"];
const LABEL_HOLD_MS = 3_000;
const LABEL_FADE_MS = 850;

function StarLight({ star }: { star: SkyPoint }) {
  const variant = Array.from(star.id).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 4;
  return <>
    <circle className="star-halo" cx={star.x} cy={star.y} r={star.radius * 2.8} opacity={star.opacity} />
    {variant < STAR_RAYS.length && <path className={`star-rays star-rays-${variant}`} d={STAR_RAYS[variant]} transform={`translate(${star.x} ${star.y}) rotate(${variant * 17}) scale(${star.radius})`} opacity={star.opacity} />}
    <circle className="star-core" data-star={star.id} cx={star.x} cy={star.y} r={star.radius} opacity={star.opacity} />
  </>;
}

function GalaxyLight({ galaxy }: { galaxy: SkyPoint }) {
  const profile = GALAXY_PROFILES[galaxy.id];
  const objectType = (galaxy.objectType ?? profile?.objectType ?? "").toLowerCase();
  const morphology = objectType.includes("elliptical") ? "elliptical" : objectType.includes("lenticular") ? "lenticular" : objectType.includes("irregular") ? "irregular" : "spiral";
  const radius = profile ? Math.max(1.2, Math.min(36, profile.majorAxisArcmin * 500 / 10_800)) : galaxy.radius;
  const axisRatio = Math.max(.12, Math.min(1, galaxy.axisRatio ?? (profile ? profile.minorAxisArcmin / profile.majorAxisArcmin : .45)));
  const positionAngle = galaxy.positionAngleDeg ?? profile?.positionAngleDeg;
  const rotation = positionAngle === undefined ? -25 : -90 - positionAngle;
  return <g className={`galaxy-morphology-${morphology}`} transform={`rotate(${rotation} ${galaxy.x} ${galaxy.y})`} opacity={galaxy.opacity}>
    <ellipse className="galaxy-halo" data-galaxy={galaxy.id} cx={galaxy.x} cy={galaxy.y} rx={radius} ry={radius * axisRatio} />
    <ellipse className="galaxy-disc" cx={galaxy.x} cy={galaxy.y} rx={radius * .65} ry={radius * axisRatio * .65} />
    <ellipse className="galaxy-core" cx={galaxy.x} cy={galaxy.y} rx={radius * .16} ry={radius * axisRatio * .16} />
  </g>;
}

function getConstellationPaths(stars: SkyPoint[]): Array<{ name: string; path: string }> {
  const paths = new Map<string, string[]>();
  for (const { constellation, from, to } of getConstellationLines(stars)) {
    const line = `M${from.x.toFixed(2)},${from.y.toFixed(2)}L${to.x.toFixed(2)},${to.y.toFixed(2)}`;
    paths.set(constellation, [...(paths.get(constellation) ?? []), line]);
  }
  return Array.from(paths, ([name, lines]) => ({ name, path: lines.join(" ") }));
}

export default function Starfield({ interactive = true, onSkyStatusChange }: { interactive?: boolean; onSkyStatusChange?: (details: SkyCreditDetails) => void }) {
  const [sky, setSky] = useState<ManchesterSky | null>(loadManchesterSkyCache);
  const [status, setStatus] = useState(sky ? "loaded" : "loading");
  const [hoveredObject, setHoveredObject] = useState<string | null>(null);
  const [pinnedObject, setPinnedObject] = useState<string | null>(null);
  const [hoveredConstellation, setHoveredConstellation] = useState<string | null>(null);
  const [pinnedConstellation, setPinnedConstellation] = useState<string | null>(null);
  const [labelPosition, setLabelPosition] = useState({ left: 0, top: 0 });
  const [constellationLabelPosition, setConstellationLabelPosition] = useState({ left: 0, top: 0 });
  const [labelFading, setLabelFading] = useState(false);
  const hoverTimer = useRef<number | null>(null);
  const leaveTimer = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const objects = useMemo(() => sky ? [...sky.galaxies, ...sky.stars] : [], [sky]);
  const constellations = useMemo(() => sky ? getConstellationPaths(sky.stars) : [], [sky]);
  const activeObject = interactive ? objects.find((star) => star.id === (hoveredObject ?? pinnedObject)) : undefined;
  const labelledObject = activeObject;
  const activeConstellation = hoveredConstellation ?? (activeObject?.kind === "star" ? activeObject.constellation : null) ?? pinnedConstellation;
  const labelledConstellation = interactive ? activeConstellation : null;

  function clearSelection() {
    cancelLabelTimers();
    fadeSelection();
  }

  function finishFade() {
    setHoveredObject(null);
    setPinnedObject(null);
    setHoveredConstellation(null);
    setPinnedConstellation(null);
    setLabelFading(false);
    leaveTimer.current = null;
  }

  function fadeSelection() {
    setLabelFading(true);
    leaveTimer.current = window.setTimeout(() => {
      finishFade();
    }, LABEL_FADE_MS);
  }

  function cancelLabelTimers() {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    hoverTimer.current = null;
    leaveTimer.current = null;
  }

  function leaveHover() {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    hoverTimer.current = null;
    if (pinnedObject || pinnedConstellation) return;
    leaveTimer.current = window.setTimeout(fadeSelection, LABEL_HOLD_MS);
  }

  function positionLabel(objectId: string, target: SVGGraphicsElement) {
    const markers = Array.from(svgRef.current?.querySelectorAll<SVGGraphicsElement>("[data-star], [data-galaxy]") ?? []);
    const marker = markers.find((item) => item.getAttribute("data-star") === objectId || item.getAttribute("data-galaxy") === objectId) ?? target;
    const bounds = marker.getBoundingClientRect();
    const labelWidth = 150;
    const right = bounds.right + 6;
    const left = right + labelWidth <= window.innerWidth ? right : bounds.left - labelWidth - 6;
    setLabelPosition({ left: Math.max(8, Math.min(window.innerWidth - labelWidth, left)), top: Math.max(8, Math.min(window.innerHeight - 30, bounds.top + bounds.height / 2 - 10)) });
  }

  function positionConstellationLabel(name: string) {
    const path = Array.from(svgRef.current?.querySelectorAll<SVGGraphicsElement>("[data-constellation]") ?? []).find((item) => item.getAttribute("data-constellation") === name);
    if (!path) return;
    const bounds = path.getBoundingClientRect();
    const svgPath = path as SVGPathElement;
    let anchorX = bounds.left + bounds.width / 2;
    let anchorY = bounds.top + bounds.height / 2;
    const pathLength = typeof svgPath.getTotalLength === "function" ? svgPath.getTotalLength() : 0;
    const matrix = pathLength > 0 ? svgPath.getScreenCTM() : null;
    if (matrix) {
      const point = svgPath.getPointAtLength(pathLength / 2);
      anchorX = matrix.a * point.x + matrix.c * point.y + matrix.e;
      anchorY = matrix.b * point.x + matrix.d * point.y + matrix.f;
    }
    const labelWidth = 160;
    const labelGap = 4;
    const right = anchorX + labelGap;
    const left = right + labelWidth <= window.innerWidth ? right : anchorX - labelWidth - labelGap;
    setConstellationLabelPosition({ left: Math.max(8, Math.min(window.innerWidth - labelWidth, left)), top: Math.max(8, Math.min(window.innerHeight - 30, anchorY - 10)) });
  }

  function showObject(objectId: string, element: SVGGraphicsElement) {
    if (!interactive) return;
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
    setLabelFading(false);
    if (hoveredObject === objectId && !hoveredConstellation) return;
    hoverTimer.current = window.setTimeout(() => {
      positionLabel(objectId, element);
      const object = objects.find((item) => item.id === objectId);
      if (object?.kind === "star" && object.constellation) positionConstellationLabel(object.constellation);
      setPinnedObject(null);
      setPinnedConstellation(null);
      setHoveredConstellation(null);
      setHoveredObject(objectId);
      hoverTimer.current = null;
    }, 120);
  }

  function showConstellation(name: string) {
    if (!interactive) return;
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
    setLabelFading(false);
    if (hoveredConstellation === name && !hoveredObject) return;
    hoverTimer.current = window.setTimeout(() => {
      positionConstellationLabel(name);
      setPinnedObject(null);
      setPinnedConstellation(null);
      setHoveredObject(null);
      setHoveredConstellation(name);
      hoverTimer.current = null;
    }, 120);
  }

  function selectObject(objectId: string, element: SVGGElement) {
    cancelLabelTimers();
    setLabelFading(false);
    if (pinnedObject === objectId) { fadeSelection(); return; }
    positionLabel(objectId, element);
    const object = objects.find((item) => item.id === objectId);
    if (object?.kind === "star" && object.constellation) positionConstellationLabel(object.constellation);
    if (interactive) {
      setHoveredObject(null);
      setHoveredConstellation(null);
      setPinnedConstellation(null);
      setPinnedObject(objectId);
      leaveTimer.current = window.setTimeout(fadeSelection, LABEL_HOLD_MS);
    }
  }

  function selectConstellation(name: string) {
    cancelLabelTimers();
    setLabelFading(false);
    if (!interactive) return;
    if (pinnedConstellation === name) { fadeSelection(); return; }
    positionConstellationLabel(name);
    setHoveredObject(null);
    setHoveredConstellation(null);
    setPinnedObject(null);
    setPinnedConstellation(name);
    leaveTimer.current = window.setTimeout(fadeSelection, LABEL_HOLD_MS);
  }

  function handleConstellationKey(event: KeyboardEvent<SVGGraphicsElement>, name: string) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectConstellation(name);
  }

  function handleObjectKey(event: KeyboardEvent<SVGGElement>, objectId: string) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectObject(objectId, event.currentTarget);
  }

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest("[data-sky-target], [data-constellation-target]")) clearSelection();
    }
    function dismissOnEscape(event: globalThis.KeyboardEvent) { if (event.key === "Escape") clearSelection(); }
    window.addEventListener("pointerdown", dismissOutside);
    window.addEventListener("keydown", dismissOnEscape);
    window.addEventListener("resize", clearSelection);
    return () => { cancelLabelTimers(); window.removeEventListener("pointerdown", dismissOutside); window.removeEventListener("keydown", dismissOnEscape); window.removeEventListener("resize", clearSelection); };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let refreshTimer: number | null = null;
    let refreshInFlight = false;

    async function refreshSky() {
      if (document.visibilityState === "hidden" || !navigator.onLine || refreshInFlight) return;
      refreshInFlight = true;
      try {
        const nextSky = await getManchesterSky(new Date(), controller.signal);
        if (controller.signal.aborted) return;
        setSky(nextSky);
        saveManchesterSkyCache(nextSky);
        setStatus("loaded");
      } catch {
        if (!controller.signal.aborted) setStatus("unavailable");
      } finally {
        refreshInFlight = false;
      }
    }

    function scheduleRefresh(delay = SKY_REFRESH_MS) {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = document.visibilityState === "visible" ? window.setTimeout(async () => { refreshTimer = null; await refreshSky(); scheduleRefresh(); }, delay) : null;
    }

    function resumeSky() {
      if (document.visibilityState === "hidden") { if (refreshTimer !== null) window.clearTimeout(refreshTimer); refreshTimer = null; return; }
      void refreshSky();
      scheduleRefresh();
    }

    const cacheAge = sky ? Math.max(0, Date.now() - Date.parse(sky.observedAt)) : Infinity;
    if (!sky || cacheAge >= SKY_REFRESH_MS) {
      if (navigator.onLine) void refreshSky();
      else setStatus("unavailable");
    }
    scheduleRefresh(sky ? Math.max(1_000, SKY_REFRESH_MS - cacheAge) : SKY_REFRESH_MS);
    document.addEventListener("visibilitychange", resumeSky);
    window.addEventListener("online", resumeSky);
    return () => { controller.abort(); if (refreshTimer !== null) window.clearTimeout(refreshTimer); document.removeEventListener("visibilitychange", resumeSky); window.removeEventListener("online", resumeSky); };
  }, []);

  const observedAt = sky ? new Date(sky.observedAt) : null;
  const saved = status === "unavailable" || Boolean(observedAt && Date.now() - observedAt.getTime() > SKY_REFRESH_MS * 2);
  const time = observedAt?.toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" });
  const label = sky ? `${saved ? "Saved " : ""}${time}` : status === "loading" ? "Loading" : "Unavailable";

  useEffect(() => {
    onSkyStatusChange?.({ label, observedAt: sky?.observedAt ?? null });
  }, [label, onSkyStatusChange, sky?.observedAt]);

  return <>
    <svg className={`starfield ${interactive ? "starfield-interactive" : ""}`} ref={svgRef} viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" role="group" aria-hidden={!interactive} aria-label={sky ? `Stars and galaxies above Manchester at ${sky.observedAt}` : status === "loading" ? "Loading Manchester sky" : "Manchester sky data unavailable"}>
      <defs>
        <radialGradient id="starlight"><stop stopColor="#fffdf1" stopOpacity=".65" /><stop offset=".3" stopColor="#e2f3ff" stopOpacity=".22" /><stop offset="1" stopColor="#b7cde4" stopOpacity="0" /></radialGradient>
        <radialGradient id="galaxy-spiral-light"><stop stopColor="#fff0d0" stopOpacity=".58" /><stop offset=".28" stopColor="#9abbd0" stopOpacity=".28" /><stop offset="1" stopColor="#9abbd0" stopOpacity="0" /></radialGradient>
        <radialGradient id="galaxy-elliptical-light"><stop stopColor="#fff0c8" stopOpacity=".58" /><stop offset=".42" stopColor="#d6c29e" stopOpacity=".28" /><stop offset="1" stopColor="#d6c29e" stopOpacity="0" /></radialGradient>
        <radialGradient id="galaxy-lenticular-light"><stop stopColor="#f4eedc" stopOpacity=".55" /><stop offset=".38" stopColor="#a9b8c1" stopOpacity=".27" /><stop offset="1" stopColor="#a9b8c1" stopOpacity="0" /></radialGradient>
        <radialGradient id="galaxy-irregular-light"><stop stopColor="#ffe5c5" stopOpacity=".54" /><stop offset=".34" stopColor="#a2c8cf" stopOpacity=".3" /><stop offset="1" stopColor="#a2c8cf" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="constellation-lines">
        {constellations.map(({ name, path }) => <g key={name}>
          <path className={`constellation-line ${activeConstellation === name ? "constellation-line-active" : ""}`} data-constellation={name} d={path} />
          <path className="constellation-hit" data-constellation-target={name} d={path} role="button" tabIndex={interactive ? 0 : -1} aria-label={`Explore ${name} constellation`} aria-pressed={pinnedConstellation === name} onPointerEnter={(event) => { if (event.pointerType !== "touch") showConstellation(name); }} onPointerLeave={leaveHover} onFocus={() => showConstellation(name)} onBlur={leaveHover} onClick={() => selectConstellation(name)} onKeyDown={(event) => handleConstellationKey(event, name)} />
        </g>)}
      </g>
      {objects.map((point, index) => <g className={`sky-${point.kind} ${activeConstellation && activeConstellation === point.constellation ? "constellation-highlight" : ""}`} key={point.id} style={{ "--twinkle-duration": `${4.8 + index % 5 * .7}s`, "--twinkle-delay": `${-index * 1.3}s` } as CSSProperties}>
        {point.kind === "star" ? <StarLight star={point} /> : <GalaxyLight galaxy={point} />}
        <g className="sky-target" data-sky-target={point.id} data-star-target={point.kind === "star" ? point.id : undefined} data-galaxy-target={point.kind === "galaxy" ? point.id : undefined} role="button" tabIndex={interactive ? 0 : -1} aria-label={`${point.name}${point.kind === "galaxy" ? ", galaxy" : ""}, constellation ${point.constellation ?? "not listed"}`} aria-pressed={pinnedObject === point.id} onPointerEnter={(event) => { if (event.pointerType !== "touch") showObject(point.id, event.currentTarget); }} onPointerLeave={leaveHover} onFocus={(event) => showObject(point.id, event.currentTarget)} onBlur={leaveHover} onClick={(event) => selectObject(point.id, event.currentTarget)} onKeyDown={(event) => handleObjectKey(event, point.id)}>
          <circle className="sky-hit" cx={point.x} cy={point.y} r={point.radius} />
        </g>
      </g>)}
    </svg>
    {labelledObject && <span className={`star-label ${labelFading ? "star-label-fading" : "star-label-visible"}`} role="tooltip" style={labelPosition}><span className="star-name">{labelledObject.name}</span></span>}
    {labelledConstellation && <span className={`star-label star-label-constellation ${labelFading ? "star-label-fading" : "star-label-visible"}`} role="tooltip" style={constellationLabelPosition}><span className="star-constellation">{labelledConstellation}</span></span>}
    {!onSkyStatusChange && <SkyCredit label={label} observedAt={sky?.observedAt ?? null} />}
  </>;
}
