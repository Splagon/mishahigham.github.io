function fraction(value: number): number {
  return value - Math.floor(value);
}

export function createRocketRoute(centerX: number, centerY: number, planetDiameter: number, seed: number): string {
  const radiusX = planetDiameter * (.55 + fraction(seed * 13.37) * .16);
  const radiusY = planetDiameter * (.44 + fraction(seed * 29.71) * .08);
  const curve = .55228475;
  const left = centerX - radiusX;
  const right = centerX + radiusX;
  const top = centerY - radiusY;
  const bottom = centerY + radiusY;
  return `M${left.toFixed(2)},${centerY.toFixed(2)} C${left.toFixed(2)},${(centerY + radiusY * curve).toFixed(2)} ${(centerX - radiusX * curve).toFixed(2)},${bottom.toFixed(2)} ${centerX.toFixed(2)},${bottom.toFixed(2)} C${(centerX + radiusX * curve).toFixed(2)},${bottom.toFixed(2)} ${right.toFixed(2)},${(centerY + radiusY * curve).toFixed(2)} ${right.toFixed(2)},${centerY.toFixed(2)} C${right.toFixed(2)},${(centerY - radiusY * curve).toFixed(2)} ${(centerX + radiusX * curve).toFixed(2)},${top.toFixed(2)} ${centerX.toFixed(2)},${top.toFixed(2)} C${(centerX - radiusX * curve).toFixed(2)},${top.toFixed(2)} ${left.toFixed(2)},${(centerY - radiusY * curve).toFixed(2)} ${left.toFixed(2)},${centerY.toFixed(2)} Z`;
}
