import type { Area, LandmarkKind } from "../types/Planet";

type RGB = [number, number, number];
type LandmarkPalette = { outline: RGB; paper: RGB; accents: RGB[]; shadow: RGB; tape: RGB; highlight: RGB };

const SPRITES: Record<LandmarkKind, string[]> = {
  home: ["......###......", ".....#aaa#.....", "....#aaaaa#....", "...#bbbbbbb#...", "..#bbbbbbbbb#..", ".#bbbbbbbbbbb#.", "#aaaaaaaaaaaaa#", "#aa#aaaaaaa#aa#", "#aa#aaaaaaa#aa#", "#aaaaa###aaaaa#", ".#############.", "..#a#######a#.."],
  garden: [".......#.......", "......#b#......", ".....#bbb#.....", "....#bbabb#....", "...#bbbbbbb#...", "..#bbbbbbbbb#..", "...#bbbbbbb#...", "......#a#......", "...b..#a#..b...", "..bb..#a#..bb..", "......#a#......", ".....#aaa#.....", "....#aaaaa#....", "...#########..."],
  studio: [".......#.......", ".......#.......", "....#########..", "...#aaaaaaaaa#.", "...#aabaaaaaa#.", "...#aaaaaaaaa#.", "....#########..", "......#a#......", ".....#a#a#.....", "....#a#.#a#....", "...#a#...#a#...", "..#a#.....#a#..", ".#a#.......#a#."],
  "launch-yard": [".......#.......", "......#a#......", ".....#aaa#.....", "....#aaaaa#....", "...#aaabbbaa#...", "..#a#aaaaa#a#..", "..#a#aaaaa#a#..", "...#aaaaaaa#...", "....#aaaaa#....", ".....#aaa#.....", ".....#b#b#.....", "....#bb#bb#....", "......#b#......", "...#########...", "..#############.."],
  workshop: [".....#####.....", ".....#aaa#.....", "..#############..", ".#aaaaaaaaaaaaa#.", "#aaaaaaaaaaaaaaa#", "#a#aaaaaaaaaaa#a#", "#a#aaaaaaaaaaa#a#", "#aaaaaaaaaaaaaaa#", ".#aaaaaaaaaaaaa#.", "..#############..", "....#a#####a#....", "....#a#...#a#...."],
  radio: ["........#........", "........#........", "....#########....", "...#aaaaaaaaa#...", "..#aaaaaaaaaaa#..", ".#aaaaaaaaaaaaa#.", "#aaa#aaaaaaaaa#aa#", "#aaa#aaaaaaaaa#aa#", "#aaaaaaaaaaaaaaa#", ".#aaaaaaaaaaaaa#.", "..#aaaaaaaaaaa#..", "...###########..."],
  station: [".......#d.......", "......#a#......", ".....#aaa#.....", "..#############..", ".#aaaaaaaaaaaaa#.", "#aaaaaa#aaaaaa#", "#aaaaaaaaaaaaaaa#", "#aaaaaaaaaaaaaaa#", "#a#aaaaaaaaaa#a#", ".#aaaaaaaaaaaaa#.", "..#############..", "...#a#.....#a#...", "..###.......###.."],
  library: [".......#.......", "......#a#......", ".....#aaa#.....", "....#aaaaa#....", "...#aaaaaaa#...", "..#aaaaaaaaa#..", ".#aaaaaaaaaaa#.", "#aaaaaa#aaaaaa#", "#aaa#aa#aa#aaa#", ".#aaa#a#a#aaa#.", "..#aaa#a#aaa#..", "...#########..."],
  "post-office": [".......#####.......", "......#aaaaa#......", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aa###aa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", "......#######......", "........#a#........", "........#a#........", ".......#####......."],
  school: [".......d.......", "......#a#......", ".....#aaa#.....", "....#######....", "...#aaaaaaaaa#...", "..#aaaaaaaaaaa#..", ".#aa#aaaaa#aa#.", "#aaa#aaaaa#aaa#", "#aaaaaaaaaaaaa#", "#aaaaa###aaaaa#", ".#############.", "..#a#######a#.."],
  stadium: ["..#d#.........#d#..", "...#a#.......#a#...", "...#aaaaaaaaaaa#...", "..#aaaaaaaaaaaaa#..", ".#aaabbbbbbbbbaa#.", "#aaabbcccccccbbbaa#", "#aaabcccccccccbaa#", "#aaabbcccccccbbbaa#", ".#aaabbbbbbbbbaa#.", "..#aaaaaaaaaaaaa#..", "...#############..."],
  office: [".....#########.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", ".....#aaaaaaa#.....", "...#############...", "....#a#...#a#...."],
  hat: [".......#####.......", "......#bbbbb#......", ".....#bbbbbbb#.....", "....#aaaaaaaaa#....", "..###############.."],
  cog: ["....###...###....", "...#aaa#.#aaa#...", "..#aaaaa#aaaaa#..", ".##aaaaaaaaaaa##.", "#aaaaa#####aaaaa#", "#aaaa#bbbbb#aaaa#", "#aaa#bbbbb#aaa#", "#aaaa#bbbbb#aaaa#", "#aaaaa#####aaaaa#", ".##aaaaaaaaaaa##.", "..#aaaaa#aaaaa#..", "...#aaa#.#aaa#...", "....###...###...."],
  penguin: [".......#####.......", "......#bbbbb#......", ".....#bbbbbbb#.....", "....#bbbbbbbbb#....", "...#bb#bbbbb#bb#...", "..#bbbbbbbbb#..", ".#bbbbbbbbbbb#.", "#bbbbbaaaaabbbbb#", "#bbbbbaaaaabbbbb#", "#bbbbbaaaaabbbbb#", ".#bbbbbaaaaabbb#.", "..#bbbbbbbbb#..", "...#bbbbbbb#...", "..##bb###bb##..", ".###.......###."],
  football: [".......#####.......", ".....##aaaaa##.....", "....#aaa#b#aaa#....", "...#aaaa###aaaa#...", "..#aaabbbbbbbaa#..", ".#aaabbb#bbbbaaa#.", "#aaaabb#####bbaaa#", "#aaaabbb#bbbbbaa#", "#aaaabb#####bbaaa#", ".#aaabbb#bbbbaaa#.", "..#aaabbbbbbbaa#..", "...#aaaa###aaaa#...", "....#aaa#b#aaa#....", ".....##aaaaa##.....", ".......#####......."],
  robot: ["........#........", "........#........", ".....#########...", "....#aaaaaaaaa#...", "...#a#aaaaaaa#a#..", "...#a#aaaaaaa#a#..", "...#aaaaaaaaaaa#..", "....#aaabaaa#....", "...############...", "..##aaaaaaaaa##..", ".#aaaaaaaaaaaaa#.", ".#aa#aaaaaaa#aa#.", "..#a#.......#a#..", "..###.......###.."],
  music: ["......#########...", "......#aaaaaaa#...", "......#aaaaaaa#...", ".......#aaaaaa#...", ".........#aaaa#...", "..........#aaa#...", "..........#aa#....", "..........#a#.....", "..........#a#.....", "..........#a#.....", "....######a#......", "...#bbbbbb#a#......", "..#bbbbbbbb#a#.....", "...#bbbbbb#a#......", "....######a#......."],
  dinghy: [".........#.........", "........a#.........", ".......#a##........", "......#aa#c#.......", ".....#aaa#cc#......", "....#aaaa#ccc#.....", "...#aaaaa#cccc#....", "..#aaaaaa#ccccc#...", ".#aaaaaaa#cccccc#..", ".#################.", ".#aaaaaaaaaaaaaaa#.", "..#bbbbbbbbbbbbb#..", "....###########....", "...................", "..................."],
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
  const bookHeight = Math.max(2, Math.floor(size * 0.2));
  const gap = 1;
  const bookCount = 4;
  const shelfLeft = left + Math.floor((size - (bookWidth * bookCount + gap * (bookCount - 1))) / 2);
  const shelfTop = top + Math.floor(size * 0.66);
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
  home: [[.2, .58, .15, .14, "accent1"], [.65, .58, .15, .14, "accent0"], [.42, .72, .16, .24, "outline"]],
  garden: [[.43, .22, .14, .14, "accent2"], [.19, .59, .18, .1, "accent0"], [.63, .59, .18, .1, "accent1"], [.35, .8, .3, .12, "accent3"]],
  studio: [[.45, .34, .1, .1, "accent2"], [.34, .49, .32, .06, "accent1"], [.4, .69, .2, .06, "accent0"]],
  "launch-yard": [[.42, .42, .16, .16, "accent1"], [.32, .7, .36, .1, "accent2"], [.25, .88, .5, .06, "outline"]],
  workshop: [[.38, .22, .24, .08, "accent2"], [.28, .47, .14, .1, "accent0"], [.58, .47, .14, .1, "accent1"], [.44, .68, .12, .1, "outline"]],
  radio: [[.2, .47, .28, .08, "accent0"], [.2, .59, .28, .08, "accent1"], [.56, .44, .24, .08, "accent2"], [.59, .61, .09, .1, "accent3"], [.73, .61, .09, .1, "accent2"]],
  station: [[.36, .32, .28, .16, "accent2"], [.2, .55, .16, .14, "accent0"], [.64, .55, .16, .14, "accent1"], [.19, .81, .14, .11, "outline"], [.67, .81, .14, .11, "outline"]],
  library: [[.47, .17, .06, .68, "outline"], [.18, .4, .24, .05, "accent0"], [.2, .57, .22, .05, "accent1"], [.58, .4, .22, .05, "accent2"], [.59, .57, .22, .05, "accent3"]],
  "post-office": [[.42, .38, .16, .07, "accent2"], [.29, .55, .42, .08, "outline"], [.47, .82, .08, .1, "outline"]],
  school: [[.43, .18, .14, .12, "accent2"], [.17, .53, .18, .14, "accent0"], [.65, .53, .18, .14, "accent1"], [.43, .72, .15, .24, "outline"]],
  stadium: [[.31, .43, .38, .28, "accent1"], [.48, .43, .04, .28, "highlight"], [.36, .56, .28, .04, "highlight"]],
  office: [[.45, .12, .1, .06, "accent3"], [.31, .22, .08, .07, "accent0"], [.46, .22, .08, .07, "accent1"], [.61, .22, .08, .07, "accent2"], [.31, .34, .08, .07, "accent1"], [.46, .34, .08, .07, "accent2"], [.61, .34, .08, .07, "accent3"], [.31, .46, .08, .07, "accent2"], [.46, .46, .08, .07, "accent3"], [.61, .46, .08, .07, "accent0"], [.31, .58, .08, .07, "accent3"], [.46, .58, .08, .07, "accent0"], [.61, .58, .08, .07, "accent1"], [.43, .82, .14, .14, "outline"]],
  hat: [[.25, .59, .5, .08, "accent2"], [.42, .3, .16, .1, "highlight"]],
  cog: [[.4, .4, .2, .2, "outline"], [.46, .46, .08, .08, "paper"]],
  penguin: [[.36, .25, .07, .07, "outline"], [.58, .25, .07, .07, "outline"], [.45, .34, .12, .09, "accent2"], [.34, .51, .32, .25, "paper"], [.27, .84, .2, .07, "accent2"], [.56, .84, .2, .07, "accent2"]],
  football: [[.42, .4, .16, .16, "outline"], [.28, .28, .12, .08, "outline"], [.61, .28, .12, .08, "outline"], [.23, .51, .12, .08, "outline"], [.65, .51, .12, .08, "outline"], [.28, .68, .12, .08, "outline"], [.61, .68, .12, .08, "outline"]],
  robot: [[.27, .35, .16, .14, "accent1"], [.57, .35, .16, .14, "accent0"], [.38, .59, .24, .07, "outline"], [.45, .76, .1, .1, "accent2"]],
  music: [[.2, .75, .28, .16, "accent0"], [.64, .12, .06, .6, "outline"]],
  dinghy: [[.47, .06, .06, .83, "outline"], [.2, .2, .25, .5, "accent0"], [.52, .28, .29, .4, "accent1"], [.16, .82, .68, .08, "outline"], [.28, .88, .44, .06, "accent2"]],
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
  if (["school", "office"].includes(spriteKind)) paintBooks(data, gridSize, left, top, size, palette, opacity);
  paintTape(data, gridSize, left, top, size, flipped, palette, opacity);
  paintLandmarkDetails(data, gridSize, left, top, size, spriteKind, palette, opacity);
  if (size > 5 && hash(seed, index + 7, 9) > 0.42) blendPixel(data, gridSize, left + (flipped ? size - 2 : 1), top + 1, palette.highlight, 0.96 * opacity);
}

export function drawPixelLandmarks(data: Uint8ClampedArray, gridSize: number, areas: Area[], seed: number, defaultIcon: LandmarkKind = "cog"): void {
  areas.forEach((area, index) => paintObject(data, gridSize, area, seed, index, defaultIcon, areas.length));
}
