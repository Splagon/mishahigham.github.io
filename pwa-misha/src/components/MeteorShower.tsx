import { useEffect, useState, type CSSProperties } from "react";
import logo from "../assets/mah_logo_no_bg.webp";
import "./MeteorShower.css";

type Meteor = { id: number; left: number; top: number; dx: number; dy: number; angle: number; delay: number; duration: number; size: number; tailLength: number };
type MeteorOrigin = { left: number; top: number };

function randomBetween(minimum: number, maximum: number): number {
  return minimum + Math.random() * (maximum - minimum);
}

function createMeteor(id: number, index: number, origin: MeteorOrigin, width: number): Meteor {
  const cluster = Math.floor(index / 5);
  const positionInCluster = index % 5;
  const laneOffset = positionInCluster - 2;
  const dx = randomBetween(width * .42, width * .62);
  const dy = dx * .38;
  const left = origin.left + laneOffset * 13 + cluster * 5;
  const top = origin.top + laneOffset * 9 + cluster * 4;
  return { id, left, top, dx, dy, angle: Math.atan2(dy, dx) * 180 / Math.PI, delay: cluster * 2_300 + positionInCluster * 95 + randomBetween(0, 80), duration: randomBetween(1850, 2500), size: randomBetween(20, 29), tailLength: randomBetween(52, 86) };
}

function createShower(firstId: number): Meteor[] {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const origin = { left: randomBetween(-width * .06, width * .48), top: randomBetween(-height * .08, height * .54) };
  const count = 18 + Math.floor(Math.random() * 3);
  return Array.from({ length: count }, (_, index) => createMeteor(firstId + index, index, origin, width));
}

export default function MeteorShower() {
  const [meteors, setMeteors] = useState<Meteor[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let nextId = 0;
    let showerTimer = 0;
    let clearTimer = 0;
    let cancelled = false;

    function scheduleShower(delay: number) {
      showerTimer = window.setTimeout(() => {
        if (cancelled) return;
        const shower = createShower(nextId);
        nextId += shower.length;
        setMeteors(shower);
        clearTimer = window.setTimeout(() => {
          setMeteors([]);
          scheduleShower(randomBetween(45_000, 75_000));
        }, 10_000);
      }, delay);
    }

    scheduleShower(randomBetween(12_000, 24_000));
    return () => { cancelled = true; window.clearTimeout(showerTimer); window.clearTimeout(clearTimer); };
  }, []);

  return <div className="meteor-shower" aria-hidden="true">{meteors.map((meteor) => <span key={meteor.id} className="meteor" style={{ left: meteor.left, top: meteor.top, "--meteor-x": `${meteor.dx}px`, "--meteor-y": `${meteor.dy}px`, "--meteor-angle": `${meteor.angle}deg`, "--meteor-delay": `${meteor.delay}ms`, "--meteor-duration": `${meteor.duration}ms`, "--meteor-size": `${meteor.size}px`, "--meteor-tail-length": `${meteor.tailLength}px` } as CSSProperties}><span className="meteor-tail">{Array.from({ length: 8 }, (_, index) => <i key={index} style={{ "--voxel-offset": `${index * meteor.tailLength / 8}px`, "--voxel-size": `${Math.max(2, 7 - index * .55)}px`, "--voxel-opacity": `${Math.max(.18, .85 - index * .09)}` } as CSSProperties} />)}</span><img src={logo} alt="" /></span>)}</div>;
}
