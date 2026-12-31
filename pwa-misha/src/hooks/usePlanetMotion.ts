import { useLayoutEffect, useRef, type RefObject } from "react";
import { createPlanetSystem, MOTION_STEP, resizePlanetSystem, stepPlanetSystem, type PlanetSystem } from "../utils/planetMotion";
import type { PlanetId } from "../types/Planet";

export default function usePlanetMotion(mapRef: RefObject<HTMLElement | null>, selectedPlanet: PlanetId | null) {
  const selectedRef = useRef(selectedPlanet);
  const paused = useRef({ pointer: false, focus: false });
  const syncAnimationRef = useRef(() => {});
  useLayoutEffect(() => { selectedRef.current = selectedPlanet; syncAnimationRef.current(); }, [selectedPlanet]);

  useLayoutEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const worlds = new Map(Array.from(map.querySelectorAll<HTMLElement>("[data-world]"), (world) => [world.dataset.world, world]));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let system: PlanetSystem | null = null;
    let frame = 0;
    let previousTime = 0;
    let accumulated = 0;

    function drawWorlds() {
      for (const body of system?.bodies ?? []) {
        const world = worlds.get(body.id);
        if (!world) continue;
        world.style.left = `${body.x}px`;
        world.style.top = `${body.y}px`;
        world.style.width = `${body.radius * 2}px`;
        world.style.setProperty("--planet-spin", `${body.angle}deg`);
      }
    }

    function resizeWorlds() {
      const width = map!.clientWidth;
      const height = map!.clientHeight;
      if (!width || !height) return;
      system = system ? resizePlanetSystem(system, width, height) : createPlanetSystem(width, height);
      drawWorlds();
    }

    function canAnimate() {
      return Boolean(system) && !selectedRef.current && !paused.current.pointer && !paused.current.focus && !reducedMotion.matches && !document.hidden;
    }

    function stopAnimation() {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      accumulated = 0;
    }

    function animate(time: number) {
      frame = 0;
      if (!canAnimate()) { stopAnimation(); return; }
      const elapsed = previousTime ? Math.min((time - previousTime) / 1000, .1) : 0;
      previousTime = time;
      accumulated += elapsed;
      if (accumulated >= MOTION_STEP) {
        while (accumulated >= MOTION_STEP) { system = stepPlanetSystem(system!, MOTION_STEP); accumulated -= MOTION_STEP; }
        drawWorlds();
      }
      frame = window.requestAnimationFrame(animate);
    }

    function syncAnimation() {
      if (canAnimate()) {
        if (!frame) frame = window.requestAnimationFrame(animate);
      } else stopAnimation();
    }

    resizeWorlds();
    syncAnimationRef.current = syncAnimation;
    window.addEventListener("resize", resizeWorlds);
    document.addEventListener("visibilitychange", syncAnimation);
    reducedMotion.addEventListener("change", syncAnimation);
    syncAnimation();
    return () => {
      stopAnimation();
      syncAnimationRef.current = () => {};
      window.removeEventListener("resize", resizeWorlds);
      document.removeEventListener("visibilitychange", syncAnimation);
      reducedMotion.removeEventListener("change", syncAnimation);
    };
  }, [mapRef]);

  return {
    pausePointer: () => { paused.current.pointer = true; syncAnimationRef.current(); },
    resumePointer: () => { paused.current.pointer = false; syncAnimationRef.current(); },
    pauseFocus: () => { paused.current.focus = true; syncAnimationRef.current(); },
    resumeFocus: () => { paused.current.focus = false; syncAnimationRef.current(); },
  };
}
