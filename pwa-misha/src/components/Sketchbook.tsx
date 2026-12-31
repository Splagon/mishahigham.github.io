import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Eraser, Rocket } from "lucide-react";
import { captureRocket } from "../utils/captureRocket";
import type { RocketArtwork } from "../types/Rocket";

const INKS = ["#514659", "#b06f83", "#587d75", "#b48b3f"];
const STORAGE_KEY = "misha-universe-doodle";
const BRUSH_SIZES = { min: 6, max: 42, step: 6 };

export default function Sketchbook({ rocketCount, onLaunchRocket, onClearRockets }: { rocketCount: number; onLaunchRocket: (artwork: RocketArtwork) => void; onClearRockets: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brush = useRef<{ id: number; x: number; y: number } | null>(null);
  const edited = useRef(false);
  const [ink, setInk] = useState(INKS[0]);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [brushSize, setBrushSize] = useState(12);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current!;
    const image = new Image();
    image.onload = () => {
      if (edited.current) return;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0);
      setHasDrawing(true);
    };
    try { const savedDrawing = localStorage.getItem(STORAGE_KEY); if (savedDrawing) image.src = savedDrawing; } catch { /* Drawing still works when browser storage is disabled. */ }
    return () => { image.onload = null; };
  }, []);

  function getPoint(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) * canvas.width / bounds.width, y: (event.clientY - bounds.top) * canvas.height / bounds.height };
  }

  function drawPixelLine(context: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }) {
    const deltaX = to.x - from.x;
    const deltaY = to.y - from.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(deltaX, deltaY) / brushSize));
    context.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    context.fillStyle = ink;
    for (let step = 0; step <= steps; step += 1) {
      const progress = step / steps;
      const x = Math.floor((from.x + deltaX * progress) / brushSize) * brushSize;
      const y = Math.floor((from.y + deltaY * progress) / brushSize) * brushSize;
      context.fillRect(x, y, brushSize, brushSize);
    }
    context.globalCompositeOperation = "source-over";
  }

  function draw(event: PointerEvent<HTMLCanvasElement>) {
    const previous = brush.current;
    if (!previous || previous.id !== event.pointerId || !event.isPrimary) return;
    const context = event.currentTarget.getContext("2d")!;
    const point = getPoint(event);
    drawPixelLine(context, previous, point);
    brush.current = { id: event.pointerId, ...point };
  }

  function startDrawing(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0 || brush.current || !event.currentTarget.getContext("2d")) return;
    const point = getPoint(event);
    edited.current = true;
    brush.current = { id: event.pointerId, x: point.x - .1, y: point.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setMessage("");
    draw(event);
    if (tool === "pen") setHasDrawing(true);
  }

  function saveDrawing(event: PointerEvent<HTMLCanvasElement>) {
    if (brush.current?.id !== event.pointerId) return;
    brush.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const drawingExists = tool !== "eraser" || hasVisiblePixels(event.currentTarget);
    if (tool === "eraser") setHasDrawing(drawingExists);
    try { if (drawingExists) localStorage.setItem(STORAGE_KEY, event.currentTarget.toDataURL("image/png")); else localStorage.removeItem(STORAGE_KEY); } catch { /* Keep the current page usable if storage is full. */ }
  }

  function hasVisiblePixels(canvas: HTMLCanvasElement): boolean {
    const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let index = 3; index < pixels.length; index += 4) if (pixels[index] > 0) return true;
    return false;
  }

  function clearDrawing() {
    const canvas = canvasRef.current!;
    const pointerId = brush.current?.id;
    brush.current = null;
    edited.current = true;
    if (pointerId !== undefined && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
    setMessage("");
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Clearing the canvas does not need storage. */ }
  }

  function launchRocket() {
    const artwork = captureRocket(canvasRef.current!, true);
    if (!artwork) { setHasDrawing(false); setMessage("Draw a rocket first."); return; }
    onLaunchRocket(artwork);
  }

  return <div className="sketchbook" data-tool={tool}>
    <div className="ink-box" role="group" aria-label="Pixel drawing tools and colours">
      {INKS.map((colour, index) => <button key={colour} type="button" className="ink-swatch" style={{ background: colour }} aria-label={["Graphite", "Rose", "Moss green", "Ochre"][index]} aria-pressed={tool === "pen" && ink === colour} onClick={() => { setInk(colour); setTool("pen"); }} />)}
      <label className="custom-ink"><span>Any colour</span><input type="color" aria-label="Choose any colour" value={ink} onChange={(event) => { setInk(event.currentTarget.value); setTool("pen"); }} /></label>
      <button type="button" className="eraser-tool" aria-label="Pixel eraser" aria-pressed={tool === "eraser"} onClick={() => setTool("eraser")}><Eraser size={15} aria-hidden="true" /><span>Eraser</span></button>
      <button type="button" className="rubber" onClick={clearDrawing}>Clear all</button>
    </div>
    <div className="drawing-options">
      <label className="brush-control"><span>Thickness <output>{brushSize}px</output></span><input type="range" min={BRUSH_SIZES.min} max={BRUSH_SIZES.max} step={BRUSH_SIZES.step} value={brushSize} onChange={(event) => setBrushSize(Number(event.currentTarget.value))} /></label>
    </div>
    <canvas ref={canvasRef} width="800" height="540" onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={saveDrawing} onPointerCancel={saveDrawing} onLostPointerCapture={saveDrawing} aria-label="Draw a rocket pointing up with square pixel blocks, using your finger or a pointer." />
    <p className="sketchbook-caption">{tool === "eraser" ? "Pixel Eraser · square blocks · adjust thickness" : "Pixel Pen · square blocks · choose any colour and thickness"}</p>
    <div className="launch-actions"><button className="launch-rocket" type="button" disabled={!hasDrawing} onClick={launchRocket}><Rocket size={16} aria-hidden="true" /><span>Launch rocket</span></button><button className="clear-rockets" type="button" disabled={!rocketCount} onClick={onClearRockets}>Clear rockets ({rocketCount})</button></div>
    {message && <p className="sketchbook-message" role="status">{message}</p>}
  </div>;
}
