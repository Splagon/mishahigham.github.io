import type { Area, LandmarkKind } from "../types/Planet";

type RGB = [number, number, number];
type LandmarkPalette = { outline: RGB; paper: RGB; accents: RGB[]; shadow: RGB; tape: RGB; highlight: RGB };

const SPRITES: Record<LandmarkKind, string[]> = {
  home: ["..########..", ".#aaaaaaaa#.", "#aaaaaaaaaa#", "#aabbbbaaaa#", "#aabbbbaaaa#", "#aaaaaaaaaa#", "#aaccaaaaaa#", ".#aaaaaaa#..", "..########.."],
  garden: ["....b....", "...bbb...", "..ababb..", "...b.....", ".a.b.b.a..", "..ababa...", ".#aaaaa#..", "..#####...", "...#.#...."],
  studio: ["..########..", ".#aaaaaaaa#.", "#aabbbbbbaa#", "#aabcccbaa#", "#aabcccbaa#", "#aabbbbbbaa#", "#aaaaaaaaaa#", ".#aaa##aaa#.", "..########.."],
  "launch-yard": ["...##d##...", "..#aaaaa#..", ".#aaabbbaa#.", "#aaaaa#aaaa#", "#aaaaa#aaaa#", ".#aaa###aa#.", "..#aaaaa#...", "...#ccc#....", "....#c#....."],
  workshop: ["..########..", ".#aaaaaaaa#.", "#aabbbbbbaa#", "#aabb##bbaa#", "#aaa#cc#aaa#", "#aaa#cc#aaa#", ".#aaaaaaa#..", "..##a##a##...", "...#ccc#....."],
  radio: [".....d.....", "....#a#....", "...#aba#...", "..#a###a#..", "...#a#a....", "....#a.....", "...#aaa#....", "..#aaaaa#...", ".#########.."],
  station: ["..########..", ".#aaaaaaaa#.", "#aabbbbbbaa#", "#aabbbbbbaa#", "#aaaaaaaaaa#", "..#aaa#aaa#..", "..#aaa#aaa#..", ".##########..", "...#....#...."],
  library: ["..##....##..", ".#aaaa..aaaa#.", "#aabbaa.aabb#", "#aabbaa.aabb#", "#aabbaa.aabb#", "#aabbaa.aabb#", ".#aaaa..aaaa#.", "..##a..a##...", "....#..#......"],
  "post-office": ["..########..", ".#aaaaaaaa#.", "#aaaaaaaaaa#", "#aabbbbbaaa#", "#aa#bbbb#aa#", "#aaa#bb#aaa#", "#aaaa##aaaa#", ".#aaaaaaaa#.", "..########.."],
  observatory: [".....#.....", "....#a#....", "...#aba#...", "..#a#a#a#..", ".#a#b#a#...", "#aaa#aaaa#..", "...#aaa#....", "..#aaaaa#...", ".#########.."],
  school: ["....d....", "...#a#...", "..#####..", ".#aaaaa#.", "#aabbbbaa#", "#aaccbbaa#", "#aa###aa#.", "#aa###aa#.", ".#aaaaaa#.", "..#a##a#..", "...#..#..."],
  stadium: ["..d.......d..", "...#.....#...", "..###########..", ".#aaaaaaaaaaa#.", "#aabbccddbbbaa#", "#abccddbbccdaa#", "#aa#########aa#", ".#aaaaaaaaaaa#.", "..#aaaaaaaaa#..", "...#########..."],
  office: ["...#######...", "..#aaaaaaa#..", ".#abbcbbaa#.", ".#acbdcbaa#.", ".#abdcabaa#.", ".#acbabca#.", ".#aaaaaaa#.", "..#a###a#..", "...#...#..."],
  hat: ["...bbbbb...", "..#aaaaa#..", ".#aaaaaaa#.", "############", "...#.#.#...."],
  cog: ["...##.##...", "..#aaaaa#..", ".#aabbbbaa#.", "#aabaaaaab#", "#bba###aab#", "#aab###bba#", "#abaaaaaba#", ".#aabbbba#..", "..#aaaaa#...", "...##.##...."],
  penguin: ["....#d....", "...#bbb...", "..#bbabb#..", ".#bbbabbb#.", "#bbbbaaabb#", "#bbbbaaabb#", "#bbbbabbbb#", ".#bbbabbb#..", "..#ddddd#...", "...#...#...."],
  football: ["....###....", "..##aaa##..", ".#aabbbbaa#.", "#aabaaaabaa#", "#abaaaabaaa#", "#aaabaaaab#.", ".#aabbbbaa#.", "..##aaa##...", "....###...."],
  robot: ["....#d....", "....#a....", "..#######..", ".#abaaaaba#.", "#abbaabbba#", "#abaaaaaba#", "#abbbabbba#", ".#aaaaaaa#..", "..#a###a#...", "..#.....#..."],
  music: [".......#...", ".......#...", ".......#...", "..#####a...", ".#aaaaaa#..", ".#aaaaaa#..", ".#aaaaaa#..", "..#aaa##...", "..#b#b#....", ".#bb#bb#..."],
  dinghy: ["........#........", ".......#a#........", ".....#aa##c#.....", "....#aaa##cc#....", "...#aaaa##ccc#...", "..#aaaaa##cccc#..", ".#aaaaaa##ccccc#.", "..#aaaaa##cccc#..", "...#aaaa##ccc#...", "....#aaa#cc##....", "......#b#........", "..#############..", ".#aaaaaaaaaaaaa#.", "..#abbbbbbbbba#..", "...############.."],
};

const PALETTES: LandmarkPalette[] = [
  { outline: [35, 43, 48], paper: [241, 224, 183], accents: [[205, 135, 145], [103, 190, 177], [232, 166, 91], [69, 102, 112]], shadow: [20, 28, 35], tape: [232, 203, 154], highlight: [249, 239, 211] },
  { outline: [31, 39, 57], paper: [231, 222, 200], accents: [[139, 164, 216], [214, 132, 113], [211, 185, 108], [112, 145, 136]], shadow: [18, 25, 41], tape: [221, 194, 165], highlight: [249, 239, 221] },
  { outline: [40, 45, 43], paper: [221, 226, 192], accents: [[177, 126, 172], [91, 162, 148], [204, 135, 93], [102, 122, 162]], shadow: [25, 29, 31], tape: [211, 197, 152], highlight: [246, 240, 207] },
  { outline: [41, 37, 48], paper: [235, 212, 190], accents: [[107, 163, 177], [208, 135, 135], [204, 174, 104], [135, 142, 186]], shadow: [22, 22, 33], tape: [223, 187, 156], highlight: [249, 233, 209] },
  { outline: [34, 47, 54], paper: [224, 215, 192], accents: [[137, 183, 131], [216, 149, 112], [130, 154, 204], [187, 130, 159]], shadow: [18, 31, 37], tape: [211, 192, 156], highlight: [245, 235, 210] },
];

function hash(seed: number, x: number, y: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

function isOnPlanet(x: number, y: number, size: number): boolean {
  return Math.hypot((x + 0.5) / size * 2 - 1, (y + 0.5) / size * 2 - 1) <= 0.93;
}

function blendPixel(data: Uint8ClampedArray, gridSize: number, x: number, y: number, colour: RGB, opacity: number): void {
  if (x < 0 || x >= gridSize || y < 0 || y >= gridSize || !isOnPlanet(x, y, gridSize)) return;
  const offset = (y * gridSize + x) * 4;
  const inverse = 1 - opacity;
  data[offset] = data[offset] * inverse + colour[0] * opacity;
  data[offset + 1] = data[offset + 1] * inverse + colour[1] * opacity;
  data[offset + 2] = data[offset + 2] * inverse + colour[2] * opacity;
  data[offset + 3] = 255;
}

function getPalette(area: Area, seed: number, index: number): LandmarkPalette {
  const paletteIndex = Math.floor(hash(seed, index + area.x, area.y) * PALETTES.length);
  const base = PALETTES[paletteIndex];
  const accentShift = Math.floor(hash(seed, index + area.y, area.x) * base.accents.length);
  return { ...base, accents: base.accents.map((_, accentIndex) => base.accents[(accentIndex + accentShift) % base.accents.length]) };
}

function spriteColour(symbol: string, palette: LandmarkPalette): RGB | null {
  if (symbol === "#") return palette.outline;
  if (symbol === "a") return palette.paper;
  if (symbol >= "b" && symbol <= "e") return palette.accents[symbol.charCodeAt(0) - 98];
  return null;
}

function spriteSymbolAt(sprite: string[], spriteWidth: number, size: number, pixelX: number, pixelY: number, flipped: boolean): string {
  if (pixelX < 0 || pixelX >= size || pixelY < 0 || pixelY >= size) return ".";
  const row = sprite[Math.floor(pixelY / size * sprite.length)];
  const rowOffset = Math.floor((spriteWidth - row.length) / 2);
  const sourceX = Math.floor(pixelX / size * spriteWidth) - rowOffset;
  if (sourceX < 0 || sourceX >= row.length) return ".";
  return row[flipped ? row.length - 1 - sourceX : sourceX];
}

function touchesSprite(sprite: string[], spriteWidth: number, size: number, pixelX: number, pixelY: number, flipped: boolean): boolean {
  for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
    for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
      if (spriteSymbolAt(sprite, spriteWidth, size, pixelX + offsetX, pixelY + offsetY, flipped) !== ".") return true;
    }
  }
  return false;
}

function paintSpriteShadow(data: Uint8ClampedArray, gridSize: number, left: number, top: number, sprite: string[], spriteWidth: number, size: number, flipped: boolean, palette: LandmarkPalette, opacity: number): void {
  for (let pixelY = 0; pixelY < size; pixelY += 1) {
    for (let pixelX = 0; pixelX < size; pixelX += 1) {
      if (spriteSymbolAt(sprite, spriteWidth, size, pixelX, pixelY, flipped) !== ".") blendPixel(data, gridSize, left + pixelX + 1, top + pixelY + 1, palette.shadow, 0.62 * opacity);
    }
  }
}

function paintSpriteRim(data: Uint8ClampedArray, gridSize: number, left: number, top: number, sprite: string[], spriteWidth: number, size: number, flipped: boolean, palette: LandmarkPalette, opacity: number): void {
  for (let pixelY = -1; pixelY <= size; pixelY += 1) {
    for (let pixelX = -1; pixelX <= size; pixelX += 1) {
      if (spriteSymbolAt(sprite, spriteWidth, size, pixelX, pixelY, flipped) !== ".") continue;
      if (touchesSprite(sprite, spriteWidth, size, pixelX, pixelY, flipped)) blendPixel(data, gridSize, left + pixelX, top + pixelY, palette.highlight, 0.88 * opacity);
    }
  }
}

function paintBooks(data: Uint8ClampedArray, gridSize: number, left: number, top: number, size: number, palette: LandmarkPalette, opacity: number): void {
  const bookWidth = Math.max(1, Math.floor(size * 0.1));
  const bookHeight = Math.max(2, Math.floor(size * 0.32));
  const gap = 1;
  const bookCount = 4;
  const shelfLeft = left + Math.floor((size - (bookWidth * bookCount + gap * (bookCount - 1))) / 2);
  const shelfTop = top + Math.floor(size * 0.56);
  for (let book = 0; book < bookCount; book += 1) {
    const colour = palette.accents[book % palette.accents.length];
    for (let y = 0; y < bookHeight; y += 1) {
      for (let x = 0; x < bookWidth; x += 1) blendPixel(data, gridSize, shelfLeft + book * (bookWidth + gap) + x, shelfTop + y, y === 0 ? palette.highlight : colour, 0.96 * opacity);
    }
  }
}

function paintTape(data: Uint8ClampedArray, gridSize: number, left: number, top: number, size: number, flipped: boolean, palette: LandmarkPalette, opacity: number): void {
  if (size < 12) return;
  const tapeLeft = left + Math.floor(size * (flipped ? 0.58 : 0.15));
  const tapeWidth = Math.max(2, Math.floor(size * 0.22));
  for (let pixelX = 0; pixelX < tapeWidth; pixelX += 1) blendPixel(data, gridSize, tapeLeft + pixelX, top + 1, palette.tape, 0.48 * opacity);
}

function paintDetailRect(data: Uint8ClampedArray, gridSize: number, left: number, top: number, size: number, x: number, y: number, width: number, height: number, colour: RGB, opacity: number): void {
  const startX = left + Math.floor(size * x);
  const startY = top + Math.floor(size * y);
  const detailWidth = Math.max(1, Math.round(size * width));
  const detailHeight = Math.max(1, Math.round(size * height));
  for (let pixelY = 0; pixelY < detailHeight; pixelY += 1) {
    for (let pixelX = 0; pixelX < detailWidth; pixelX += 1) blendPixel(data, gridSize, startX + pixelX, startY + pixelY, colour, opacity);
  }
}

type DetailColour = "outline" | "paper" | "highlight" | "accent0" | "accent1" | "accent2" | "accent3";
type LandmarkPatch = [x: number, y: number, width: number, height: number, colour: DetailColour];

const LANDMARK_DETAILS: Partial<Record<LandmarkKind, LandmarkPatch[]>> = {
  home: [[.24, .52, .15, .14, "accent1"], [.62, .52, .15, .14, "accent0"], [.43, .68, .16, .27, "outline"]],
  garden: [[.44, .16, .12, .14, "accent2"], [.17, .43, .15, .12, "accent0"], [.68, .43, .15, .12, "accent1"], [.35, .74, .3, .13, "accent3"]],
  studio: [[.22, .28, .18, .18, "accent0"], [.59, .28, .18, .18, "accent1"], [.46, .57, .08, .3, "outline"], [.33, .54, .34, .06, "accent2"]],
  "launch-yard": [[.43, .73, .14, .14, "accent2"], [.25, .88, .5, .06, "outline"]],
  workshop: [[.26, .32, .13, .2, "accent1"], [.61, .31, .13, .2, "accent0"], [.44, .62, .12, .28, "outline"]],
  radio: [[.46, .15, .08, .42, "accent1"], [.26, .25, .1, .09, "accent0"], [.64, .25, .1, .09, "accent2"], [.36, .4, .08, .08, "accent3"], [.56, .4, .08, .08, "accent3"]],
  station: [[.42, .24, .16, .16, "accent2"], [.22, .52, .16, .25, "accent0"], [.62, .52, .16, .25, "accent1"], [.15, .84, .7, .06, "outline"]],
  library: [[.18, .35, .64, .06, "outline"], [.18, .68, .64, .06, "outline"], [.23, .38, .1, .26, "accent0"], [.38, .4, .1, .24, "accent1"], [.54, .37, .1, .27, "accent2"], [.69, .42, .1, .22, "accent3"]],
  "post-office": [[.25, .48, .5, .16, "accent1"], [.35, .52, .3, .05, "highlight"], [.45, .69, .12, .24, "outline"]],
  observatory: [[.44, .25, .12, .34, "accent1"], [.34, .37, .31, .08, "accent0"], [.31, .69, .38, .08, "outline"]],
  school: [[.43, .2, .14, .14, "accent2"], [.25, .48, .15, .14, "accent1"], [.6, .48, .15, .14, "accent0"], [.43, .67, .15, .28, "outline"]],
  stadium: [[.25, .43, .5, .32, "accent1"], [.48, .45, .04, .28, "highlight"], [.31, .56, .1, .07, "highlight"], [.59, .56, .1, .07, "highlight"]],
  office: [[.22, .2, .13, .1, "accent0"], [.43, .2, .13, .1, "accent1"], [.64, .2, .13, .1, "accent2"], [.22, .37, .13, .1, "accent1"], [.43, .37, .13, .1, "accent2"], [.64, .37, .13, .1, "accent3"], [.22, .54, .13, .1, "accent2"], [.43, .54, .13, .1, "accent3"], [.64, .54, .13, .1, "accent0"], [.43, .84, .16, .12, "outline"]],
  hat: [[.24, .52, .52, .08, "accent2"], [.46, .26, .08, .08, "highlight"]],
  cog: [[.38, .38, .24, .24, "outline"], [.46, .46, .08, .08, "paper"]],
  penguin: [[.34, .28, .07, .07, "highlight"], [.61, .28, .07, .07, "highlight"], [.46, .4, .12, .1, "accent2"], [.26, .81, .2, .08, "accent2"], [.57, .81, .2, .08, "accent2"]],
  football: [[.44, .42, .12, .12, "outline"], [.3, .31, .08, .07, "outline"], [.63, .31, .08, .07, "outline"], [.3, .64, .08, .07, "outline"], [.63, .64, .08, .07, "outline"]],
  robot: [[.29, .34, .14, .13, "accent1"], [.58, .34, .14, .13, "accent0"], [.38, .58, .25, .07, "outline"], [.45, .73, .1, .1, "accent2"]],
  music: [[.24, .69, .18, .13, "accent0"], [.68, .58, .16, .13, "accent1"], [.41, .28, .06, .42, "outline"], [.74, .22, .06, .38, "outline"]],
  dinghy: [[.43, .48, .14, .1, "accent2"], [.2, .82, .6, .07, "outline"], [.46, .85, .1, .08, "accent1"]],
};

function getDetailPalette(palette: LandmarkPalette): Record<DetailColour, RGB> {
  return { outline: palette.outline, paper: palette.paper, highlight: palette.highlight, accent0: palette.accents[0], accent1: palette.accents[1], accent2: palette.accents[2], accent3: palette.accents[3] };
}

function paintLandmarkDetails(data: Uint8ClampedArray, gridSize: number, left: number, top: number, size: number, kind: LandmarkKind, palette: LandmarkPalette, opacity: number): void {
  const colours = getDetailPalette(palette);
  for (const [x, y, width, height, colour] of LANDMARK_DETAILS[kind] ?? []) paintDetailRect(data, gridSize, left, top, size, x, y, width, height, colours[colour], opacity);
}

function getLandmarkMetrics(gridSize: number, areaCount: number): { size: number; opacity: number } {
  const zoomProgress = Math.max(0, Math.min(1, (gridSize - 48) / 152));
  const densityScale = Math.max(0.64, 1 - Math.max(0, areaCount - 3) * 0.045);
  return { size: Math.max(4, Math.min(40, Math.round(gridSize * (0.11 + zoomProgress * 0.1) * densityScale))), opacity: 0.66 + zoomProgress * 0.34 };
}

function paintObject(data: Uint8ClampedArray, gridSize: number, area: Area, seed: number, index: number, defaultIcon: LandmarkKind, areaCount: number): void {
  const spriteKind = area.icon ?? area.landmark ?? defaultIcon;
  const sprite = SPRITES[spriteKind];
  const spriteWidth = Math.max(...sprite.map((row) => row.length));
  const { size, opacity } = getLandmarkMetrics(gridSize, areaCount);
  const left = Math.round(area.x / 100 * gridSize - size / 2);
  const top = Math.round(area.y / 100 * gridSize - size / 2);
  const flipped = hash(seed, index + 1, 31) > 0.5;
  const palette = getPalette(area, seed, index);
  paintSpriteShadow(data, gridSize, left, top, sprite, spriteWidth, size, flipped, palette, opacity);
  paintSpriteRim(data, gridSize, left, top, sprite, spriteWidth, size, flipped, palette, opacity);
  for (let pixelY = 0; pixelY < size; pixelY += 1) {
    for (let pixelX = 0; pixelX < size; pixelX += 1) {
      const symbol = spriteSymbolAt(sprite, spriteWidth, size, pixelX, pixelY, flipped);
      const colour = spriteColour(symbol, palette);
      if (colour) blendPixel(data, gridSize, left + pixelX, top + pixelY, colour, opacity * (symbol === "#" ? 1 : 0.96));
    }
  }
  if (["school", "office", "studio", "workshop", "library"].includes(spriteKind)) paintBooks(data, gridSize, left, top, size, palette, opacity);
  paintTape(data, gridSize, left, top, size, flipped, palette, opacity);
  paintLandmarkDetails(data, gridSize, left, top, size, spriteKind, palette, opacity);
  if (size > 5 && hash(seed, index + 7, 9) > 0.42) blendPixel(data, gridSize, left + (flipped ? size - 2 : 1), top + 1, palette.highlight, 0.96 * opacity);
}

export function drawPixelLandmarks(data: Uint8ClampedArray, gridSize: number, areas: Area[], seed: number, defaultIcon: LandmarkKind = "cog"): void {
  areas.forEach((area, index) => paintObject(data, gridSize, area, seed, index, defaultIcon, areas.length));
}
