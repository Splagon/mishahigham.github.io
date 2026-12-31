import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Rocket } from "../types/Rocket";
import { createRocketRoute } from "../utils/rocketFlight";
import "./RocketFleet.css";

export default function RocketFleet({ rockets, paused, newestId }: { rockets: Rocket[]; paused: boolean; newestId: string }) {
  const fleetRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(document.hidden);

  useEffect(() => {
    function followVisibility() { setHidden(document.hidden); }
    document.addEventListener("visibilitychange", followVisibility);
    return () => document.removeEventListener("visibilitychange", followVisibility);
  }, []);

  useLayoutEffect(() => {
    if (!rockets.length) return;
    function fitRoutes() {
      const fleet = fleetRef.current;
      const worlds = fleet?.parentElement?.querySelectorAll<HTMLElement>("[data-world]");
      if (!fleet || !worlds?.length) return;
      for (const rocket of rockets) {
        const world = worlds[Math.min(worlds.length - 1, Math.floor(rocket.seed * worlds.length))];
        const centerX = Number.parseFloat(world.style.left);
        const centerY = Number.parseFloat(world.style.top);
        const diameter = Number.parseFloat(world.style.width);
        if (![centerX, centerY, diameter].every(Number.isFinite)) continue;
        const route = `path("${createRocketRoute(centerX, centerY, diameter, rocket.seed)}")`;
        fleet.querySelectorAll<HTMLElement>(`.rocket-flight[data-rocket="${rocket.id}"]`).forEach((ship) => { ship.style.offsetPath = route; });
      }
    }
    let frame = 0;
    let previousUpdate = 0;
    function followPlanets(time: number) {
      if (time - previousUpdate >= 50) { fitRoutes(); previousUpdate = time; }
      frame = window.requestAnimationFrame(followPlanets);
    }
    fitRoutes();
    frame = window.requestAnimationFrame(followPlanets);
    window.addEventListener("resize", fitRoutes);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("resize", fitRoutes); };
  }, [rockets]);

  return <div className={`rocket-fleet ${paused ? "rocket-fleet-zoomed" : ""}`} data-paused={paused || hidden} ref={fleetRef} aria-hidden="true">
    {(["back", "front"] as const).map((layer) => <div className={`rocket-layer rocket-layer-${layer}`} key={layer}>
      {rockets.map((rocket) => {
        const duration = 120 + rocket.seed * 80;
        const phase = rocket.seed * 100 % 100;
        const staticHidden = layer === "front" ? phase >= 50 : phase < 50;
        return <div className={`rocket-flight ${rocket.id === newestId ? "rocket-new" : ""} ${staticHidden ? "rocket-static-hidden" : ""}`} data-rocket={rocket.id} key={rocket.id} style={{ animationDuration: `${duration}s`, animationDelay: `${-duration * phase / 100}s`, "--rocket-phase": `${phase}%` } as CSSProperties}>
          <img src={rocket.image} width={rocket.width} height={rocket.height} alt="" draggable={false} />
          <span className="rocket-trail" />
        </div>;
      })}
    </div>)}
  </div>;
}
