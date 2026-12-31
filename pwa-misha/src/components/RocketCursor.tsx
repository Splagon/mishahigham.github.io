import { useEffect, useRef } from "react";

type SmokePoint = { x: number; y: number; time: number };

const SMOKE_LIFETIME = 620;

export default function RocketCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cursorRef.current;
    const universe = element?.parentElement;
    if (!element || !universe) return;
    const cursor: HTMLDivElement = element;

    const smoke = Array.from(cursor.querySelectorAll<HTMLElement>(".rocket-smoke"));
    let points: SmokePoint[] = [];
    let lastPointer: { x: number; y: number } | null = null;
    let distanceSinceSmoke = 0;
    let pointerX = 0;
    let pointerY = 0;
    let frameId = 0;

    function drawTrail(time: number) {
      points = points.filter((point) => time - point.time < SMOKE_LIFETIME);
      smoke.forEach((particle, index) => {
        const point = points[index];
        if (!point) {
          particle.style.opacity = "0";
          return;
        }

        const age = Math.max(0, (time - point.time) / SMOKE_LIFETIME);
        particle.style.setProperty("--smoke-x", `${point.x - pointerX + cursor.offsetWidth * 0.95}px`);
        particle.style.setProperty("--smoke-y", `${point.y - pointerY + cursor.offsetHeight * 0.05}px`);
        particle.style.setProperty("--smoke-scale", `${1 - age * 0.65}`);
        particle.style.opacity = `${1 - age}`;
      });

      frameId = points.length ? window.requestAnimationFrame(drawTrail) : 0;
    }

    function leaveSmoke(event: PointerEvent) {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (lastPointer) distanceSinceSmoke += Math.hypot(pointerX - lastPointer.x, pointerY - lastPointer.y);
      if (lastPointer && distanceSinceSmoke >= 8) {
        points.unshift({ ...lastPointer, time: performance.now() });
        points = points.slice(0, smoke.length);
        distanceSinceSmoke = 0;
      }
      lastPointer = { x: pointerX, y: pointerY };
      if (!frameId && points.length) frameId = window.requestAnimationFrame(drawTrail);
    }

    universe.addEventListener("pointermove", leaveSmoke, { passive: true });
    return () => {
      universe.removeEventListener("pointermove", leaveSmoke);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div className="rocket-cursor" ref={cursorRef} aria-hidden="true">
      <span className="rocket-smoke rocket-smoke-one" />
      <span className="rocket-smoke rocket-smoke-two" />
      <span className="rocket-smoke rocket-smoke-three" />
      <span className="rocket-smoke rocket-smoke-four" />
      <span className="rocket-smoke rocket-smoke-five" />
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges" focusable="false">
        <path fill="#11151d" d="M27 2h3v3h2v5h-3v3h-3v3h-3v3h-3v3h-3v3h-3v3H9v-7h3v-4h3v-3h3v-3h3V11h3V7h3z" />
        <path fill="#f7f0e8" d="M27 5h2v4h-3v3h-3v3h-3v3h-3v3h-3v3h-3v-3h3v-4h3v-3h3v-3h3v-3h3z" />
        <path fill="#72d5c9" d="M21 13h4v4h-4z" />
        <path fill="#d8b252" d="M10 20h4v6h-5v-4h1zM14 24h4v4h-4z" />
        <path fill="#efa994" d="M8 25h3v4H8z" />
      </svg>
    </div>
  );
}
