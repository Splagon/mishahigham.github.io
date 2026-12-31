import { useEffect, useRef } from "react";
import type { Renderer } from "ogl";
import "./PrismField.css";

type LightPosition = { x: number; y: number };
const DEFAULT_LIGHT: LightPosition = { x: .18, y: .26 };

const VERTEX_SHADER = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 uResolution;
uniform vec2 uLens;
uniform float uZoom;
varying vec2 vUv;

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 scale = vec2(aspect, 1.0);
  vec2 point = (vUv - 0.5) * scale;
  vec2 lens = (uLens - 0.5) * scale;
  vec2 offset = point - lens;
  float distanceToGlass = length(offset);
  float pull = exp(-distanceToGlass * 4.0) * 0.045;
  point += offset / max(distanceToGlass, 0.025) * pull;

  float ribPosition = (point.x + point.y * 0.08) * 34.0;
  float rib = fract(ribPosition) - 0.5;
  float column = floor(ribPosition) / 34.0;
  vec2 glass = vec2(column + rib * 0.008, point.y + rib * 0.09);
  vec2 around = (glass - lens) * vec2(0.72, 1.15);
  float arch = length(around) - 0.53;
  float arc = exp(-abs(arch) * 12.0);
  float coolEdge = exp(-abs(arch + 0.027) * 45.0);
  float warmEdge = exp(-abs(arch - 0.025) * 39.0);
  float ridge = exp(-abs(arch) * 85.0);

  float ribbonLine = glass.y + 0.16 - sin(glass.x * 1.7) * 0.16 - lens.y * 0.35;
  ribbonLine += sin(glass.x * 4.0) * 0.025;
  float ribbon = exp(-abs(ribbonLine) * 15.0);
  float split = exp(-abs(ribbonLine + 0.035) * 34.0);
  float threads = pow(max(0.0, sin(ribbonLine * 105.0 + sin(glass.x * 5.0) * 2.0)), 14.0) * exp(-abs(ribbonLine) * 6.0);
  float trailLine = point.y - sin(point.x * 2.8 + lens.x * 3.0) * 0.17 - lens.y * 0.55;
  float trail = exp(-abs(trailLine) * 155.0) + exp(-abs(trailLine + 0.024) * 210.0) * 0.55;
  trail *= 0.12;

  vec3 teal = vec3(0.22, 0.83, 0.84);
  vec3 pink = vec3(0.95, 0.72, 0.86);
  vec3 cream = vec3(1.0, 0.95, 0.78);
  vec3 colour = teal * (coolEdge * 0.8 + split * 0.6 + trail * 0.65);
  colour += pink * (arc * 0.58 + ribbon * 0.72 + warmEdge * 0.35);
  colour += cream * (ridge * 0.55 + threads * 0.5 + trail * 0.3);
  colour = min(colour, vec3(1.0));
  float ribs = 0.72 + 0.28 * smoothstep(-0.48, 0.35, rib);
  float alpha = clamp((arc * 0.5 + ribbon * 0.45 + split * 0.2 + threads * 0.17 + ridge * 0.15 + trail * 0.5) * ribs, 0.0, 0.72);
  alpha *= 1.0 - min(uZoom, 2.0) * 0.24;
  gl_FragColor = vec4(colour, alpha);
}
`;

function readLogoPosition(surface: HTMLElement): LightPosition {
  const marks = Array.from(surface.querySelectorAll<HTMLElement>(".title-misha, .title-homepage"));
  const bounds = marks.map((mark) => mark.getBoundingClientRect());
  const surfaceBounds = surface.getBoundingClientRect();
  if (!bounds.length || !surfaceBounds.width || !surfaceBounds.height) return DEFAULT_LIGHT;
  const left = Math.min(...bounds.map((rect) => rect.left));
  const right = Math.max(...bounds.map((rect) => rect.right));
  const top = Math.min(...bounds.map((rect) => rect.top));
  const bottom = Math.max(...bounds.map((rect) => rect.bottom));
  return { x: (left + right - surfaceBounds.left * 2) / (surfaceBounds.width * 2), y: (top + bottom - surfaceBounds.top * 2) / (surfaceBounds.height * 2) };
}

export default function PrismField({ depth = 0 }: { depth?: number }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const depthRef = useRef(depth);
  const lightRef = useRef<LightPosition>(DEFAULT_LIGHT);
  const redrawRef = useRef(() => {});

  useEffect(() => { depthRef.current = depth; redrawRef.current(); }, [depth]);

  useEffect(() => {
    const parent = hostRef.current?.parentElement;
    if (!parent) return;
    const surface: HTMLElement = parent;
    function placeRefraction() {
      const light = readLogoPosition(surface);
      lightRef.current = light;
      surface.style.setProperty("--refraction-x", `${light.x * 100}%`);
      surface.style.setProperty("--refraction-y", `${light.y * 100}%`);
      surface.style.setProperty("--refraction-angle", `${(light.x - .5) * 35}deg`);
      redrawRef.current();
    }
    const observer = new ResizeObserver(placeRefraction);
    observer.observe(surface);
    surface.querySelectorAll<HTMLElement>(".title-misha, .title-homepage").forEach((mark) => observer.observe(mark));
    placeRefraction();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const field: HTMLDivElement = host;
    let renderer: Renderer | null = null;
    let disposed = false;
    let handleResize: (() => void) | null = null;
    let handleVisibilityChange: (() => void) | null = null;
    let drawFrame: () => void = () => {};

    async function mountField() {
      try {
        const { Geometry, Mesh, Program, Renderer: OGLRenderer } = await import("ogl");
        if (disposed) return;
        renderer = new OGLRenderer({ alpha: true, antialias: false, depth: false, dpr: 1, premultipliedAlpha: false, powerPreference: "low-power" });
        const gl = renderer.gl;
        const resolution = new Float32Array([1, 1]);
        const lens = new Float32Array([lightRef.current.x, 1 - lightRef.current.y]);
        gl.clearColor(0, 0, 0, 0);
        gl.canvas.className = "prism-canvas";
        field.appendChild(gl.canvas);
        const geometry = new Geometry(gl, {
          position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) },
          uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) },
        });
        const program = new Program(gl, {
          vertex: VERTEX_SHADER,
          fragment: FRAGMENT_SHADER,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          uniforms: { uResolution: { value: resolution }, uLens: { value: lens }, uZoom: { value: depthRef.current } },
        });
        const mesh = new Mesh(gl, { geometry, program });
        drawFrame = () => {
          if (!renderer || disposed) return;
          lens[0] = lightRef.current.x;
          lens[1] = 1 - lightRef.current.y;
          program.uniforms.uZoom.value = depthRef.current;
          renderer.render({ scene: mesh });
        };
        redrawRef.current = drawFrame;
        handleResize = () => {
          const bounds = field.getBoundingClientRect();
          if (!renderer || !bounds.width || !bounds.height) return;
          renderer.dpr = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(1_000_000 / (bounds.width * bounds.height)));
          renderer.setSize(bounds.width, bounds.height);
          resolution[0] = bounds.width;
          resolution[1] = bounds.height;
          drawFrame();
        };
        handleVisibilityChange = () => { if (document.visibilityState === "visible") drawFrame(); };
        handleResize();
        window.addEventListener("resize", handleResize);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        field.classList.add("prism-field-ready");
      } catch {
        renderer?.gl.canvas.remove();
      }
    }

    const mountTimer = window.setTimeout(() => { void mountField(); }, 250);
    return () => {
      disposed = true;
      window.clearTimeout(mountTimer);
      redrawRef.current = () => {};
      if (handleResize) window.removeEventListener("resize", handleResize);
      if (handleVisibilityChange) document.removeEventListener("visibilitychange", handleVisibilityChange);
      renderer?.gl.canvas.remove();
      renderer?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      field.classList.remove("prism-field-ready");
    };
  }, []);

  return <div className="prism-field" ref={hostRef} aria-hidden="true">
    <div className="prism-fallback">
      <div className="prism-caustic" />
      <svg className="prism-threads" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path d="M-80 730C130 440 310 920 530 630S820 320 1080 610M-80 738C130 455 310 928 530 642S820 340 1080 618" />
        <path d="M-80 750C150 420 300 900 540 655S830 300 1080 630" />
      </svg>
      <div className="prism-ribbon prism-ribbon-one" />
      <div className="prism-ribbon prism-ribbon-two" />
    </div>
  </div>;
}
