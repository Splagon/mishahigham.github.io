export const MANCHESTER = { latitude: 53.4808, longitude: -2.2426 };
const RADIANS = Math.PI / 180;

export function projectSkyPosition(altitude: number, azimuth: number) {
  const radius = (90 - altitude) / 90 * 500;
  const bearing = azimuth * RADIANS;
  return { x: 500 - radius * Math.sin(bearing), y: 500 - radius * Math.cos(bearing) };
}

function getSiderealAngle(date: Date) {
  const days = date.getTime() / 86_400_000 - 10957.5;
  const midnight = Math.floor(days - .5) + .5;
  const hours = (days - midnight) * 24;
  const centuries = days / 36525;
  const mean = 6.697375 + .065709824279 * midnight + 1.0027379 * hours + .0000258 * centuries ** 2;
  const nutation = -.000319 * Math.sin((125.04 - .052954 * days) * RADIANS) - .000024 * Math.sin(2 * (280.47 + .98565 * days) * RADIANS);
  const correction = nutation * Math.cos((23.4393 - .0000004 * days) * RADIANS);
  return ((mean + correction) % 24) * 15;
}

// USNO sidereal time and horizon equations; coordinates must use the equator of date.
export function getHorizonPosition(rightAscension: number, declination: number, date: Date, latitude: number, longitude: number) {
  const hourAngle = (getSiderealAngle(date) + longitude - rightAscension) * RADIANS;
  const dec = declination * RADIANS;
  const lat = latitude * RADIANS;
  const altitude = Math.asin(Math.max(-1, Math.min(1, Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hourAngle)))) / RADIANS;
  const azimuth = (Math.atan2(-Math.sin(hourAngle) * Math.cos(dec), Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(hourAngle)) / RADIANS + 360) % 360;
  return { altitude, azimuth };
}
