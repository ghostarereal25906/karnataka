import { DrawInfo, PrizeNumbers } from '../types/lottery';
import { formatDateShort, formatTimeCapsule, extractHourNumber } from './lotteryGenerator';

/**
 * The KARNATAKA STATE LOTTERY ticket artwork is reproduced from the official
 * reference ticket. All of the printed artwork (header illustrations, emblem,
 * prize promo panel, ribbon bands, prize banners, footer frame ...) ships as a
 * single base image at its native resolution, and every dynamic value is then
 * painted on top of it. Only the pixels that carry a dynamic value are erased,
 * so the artwork stays pixel perfect while the numbers, dates and the 1st prize
 * winner remain fully editable.
 */
const TICKET_W = 2232;
const TICKET_H = 3061;

const BASE_IMAGE_URL = '/assets/karnataka_ticket_base.jpg';

/** Colours sampled directly from the reference ticket. */
const C = {
  white: '#FFFFFF',
  red: '#FF0000',
  plateYellow: '#FAFB08',
  badgeYellow: '#FAFE02',
  panelBlue: '#0046DE',
  footerRed: '#FA0002',
  footerGold: '#F8D000',
  outline: '#101010',
  consRed: '#D42A24',
  consNavy: '#1A2547',
};

const FONT_ROUNDED = '"ArialRoundedMTBold", "Arial Rounded MT Bold", "Arial Black", Arial, sans-serif';
const FONT_BLACK = '"Arial Black", "ArialBlack", Arial, sans-serif';
const FONT_TEXT = 'Arial, "Helvetica Neue", Helvetica, sans-serif';

/** Column centres of the 2nd / 3rd / 4th prize bands. */
const BAND_COLUMN_X = [967, 1237, 1498, 1757, 2013];

/** Baselines of the two number rows inside every prize band. */
const BAND_ROW_BASELINE = [
  [855, 934], // 2nd prize
  [1028, 1105], // 3rd prize
  [1207, 1283], // 4th prize
];

/**
 * Interior number areas of the prize bands (kept clear of the rounded blue
 * border lines) that are restored from the base artwork before numbers are drawn.
 */
const BAND_CLEAR_RECTS = [
  { x: 845, y: 806, w: 1270, h: 133 }, // 2nd prize
  { x: 845, y: 977, w: 1270, h: 138 }, // 3rd prize
  { x: 845, y: 1156, w: 1270, h: 136 }, // 4th prize
];

/** Clean paper column inside the bands (no printed digits) used to restore the background. */
const BAND_BACKGROUND_SOURCE_X = 1100;

/** Ink advance (px) of the band numbers, 5 digits ⇒ 167px, 4 digits ⇒ 134px. */
const BAND_DIGIT_ADVANCE = 33.5;

/** Maximum ink width of a band number so it stays inside its column slot. */
const BAND_MAX_TEXT_WIDTH = 220;

/** Vertical ruled lines of the 5th prize block. */
const GRID_COLUMN_EDGES = [24, 242, 463, 674, 889, 1111, 1335, 1552, 1767, 1984, 2206];

/** Horizontal centres of the 5th prize numbers (as printed on the reference). */
const GRID_COLUMN_X = [135, 358, 572, 782, 1000, 1226, 1446, 1658, 1874, 2096];

/** Baselines of the ten rows of the 5th prize block. */
const GRID_ROW_BASELINE = Array.from({ length: 10 }, (_, i) => 2262 + i * 65.22);

/** Ink advance (px) of the 5th prize numbers, 4 digits ⇒ 109px. */
const GRID_DIGIT_ADVANCE = 27.3;

/** Vertical interior of the 5th prize grid (inside the banner and footer rules). */
const GRID_CLEAR_TOP = 2221;
const GRID_CLEAR_BOTTOM = 2857;

/** Horizontal inset from the column rules so the restored paper never touches them. */
const GRID_COLUMN_INSET = 11;

/** Distance from a column centre to a clean paper column used to restore the background. */
const GRID_BACKGROUND_SOURCE_OFFSET = 70;

/* ------------------------------------------------------------------ */
/* Base artwork                                                        */
/* ------------------------------------------------------------------ */

let cachedBaseImage: HTMLImageElement | null = null;
let baseImageRequest: Promise<HTMLImageElement> | null = null;

function loadBaseImage(): Promise<HTMLImageElement> {
  if (cachedBaseImage) return Promise.resolve(cachedBaseImage);
  if (baseImageRequest) return baseImageRequest;

  baseImageRequest = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'sync';
    image.onload = () => {
      cachedBaseImage = image;
      resolve(image);
    };
    image.onerror = () => {
      baseImageRequest = null;
      reject(new Error('Unable to load the Karnataka lottery ticket artwork.'));
    };
    image.src = BASE_IMAGE_URL;
  });

  return baseImageRequest;
}

/**
 * Repaint a rectangle with the exact pixels of one clean column of the base
 * artwork. This keeps gradients, gloss and JPEG texture untouched, which a flat
 * colour fill could never do.
 */
function patchColumn(
  ctx: CanvasRenderingContext2D,
  base: HTMLImageElement,
  sourceX: number,
  sourceY: number,
  sourceHeight: number,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const smoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, sourceX, sourceY, 1, sourceHeight, x, y, width, height);
  ctx.imageSmoothingEnabled = smoothing;
}

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

interface FitOptions {
  /** Horizontal centre of the text. */
  centerX: number;
  /** Alphabetic baseline of the text. */
  baseline: number;
  /** Font size in pixels (chosen so the cap height matches the artwork). */
  size: number;
  family: string;
  weight?: string;
  italic?: boolean;
  color: string;
  /** Ink width the rendered text should occupy. */
  fitWidth?: number;
  /** Hard cap on the horizontal squeeze (defaults to 1.6x). */
  maxSqueeze?: number;
  /** Hard cap on the horizontal stretch (defaults to 1.12x). */
  maxStretch?: number;
  stroke?: string;
  strokeWidth?: number;
}

interface InkMetrics {
  width: number;
  /** Distance from the alignment point to the centre of the ink. */
  offset: number;
  ascent: number;
  descent: number;
}

function measureInk(ctx: CanvasRenderingContext2D, text: string): InkMetrics {
  const metrics = ctx.measureText(text);
  const left = metrics.actualBoundingBoxLeft;
  const right = metrics.actualBoundingBoxRight;
  const ascent =
    typeof metrics.actualBoundingBoxAscent === 'number'
      ? metrics.actualBoundingBoxAscent
      : metrics.fontBoundingBoxAscent ?? ctx.measureText('M').width;
  const descent =
    typeof metrics.actualBoundingBoxDescent === 'number'
      ? metrics.actualBoundingBoxDescent
      : metrics.fontBoundingBoxDescent ?? 0;

  if (typeof left === 'number' && typeof right === 'number') {
    const width = Math.max(1, left + right);
    return { width, offset: (right - left) / 2, ascent, descent };
  }

  return {
    width: Math.max(1, metrics.width || 1),
    offset: 0,
    ascent,
    descent,
  };
}

/**
 * The source artwork was enlarged 2x from a ~1116px print scan, and then
 * JPEG-compressed. Dynamic text drawn directly at native canvas resolution
 * looks noticeably sharper and cleaner than the surrounding artwork, which
 * makes the ticket look edited. Rendering text through a half-resolution
 * layer, enlarging it with nearest-neighbour pixels, softening it slightly and
 * adding subtle per-pixel grain reproduces the same print/JPEG texture.
 */
const TEXT_LOW_RES_SCALE = 0.5;
const TEXT_SOFTEN_BLUR = '0.25px';
const TEXT_GRAIN_STRENGTH = 10;

function hashTextSeed(text: string, centerX: number, baseline: number): number {
  const source = `${text}|${centerX}|${baseline}`;
  let seed = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    seed = Math.imul(seed ^ source.charCodeAt(index), 16777619);
  }
  return seed >>> 0;
}

function addPrintGrain(
  imageData: ImageData,
  text: string,
  centerX: number,
  baseline: number
) {
  const data = imageData.data;
  let seed = hashTextSeed(text, centerX, baseline);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const noise = (random() + random() + random() - 1.5) * TEXT_GRAIN_STRENGTH;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
}

/**
 * Draw one line of text so that its ink is centred on `centerX` and spans
 * exactly `fitWidth` pixels. Glyphs are only scaled on the X axis so vertical
 * alignment always matches the artwork.
 */
function drawFittedText(
  ctx: CanvasRenderingContext2D,
  value: string,
  options: FitOptions
) {
  const text = (value ?? '').toString();
  if (!text.trim()) return;

  const font = (size: number) =>
    `${options.italic ? 'italic ' : ''}${options.weight ?? 'bold'} ${size}px ${options.family}`;

  ctx.save();
  ctx.font = font(options.size);
  const ink = measureInk(ctx, text);
  let scale = 1;

  if (options.fitWidth) {
    scale = options.fitWidth / ink.width;
    const minScale = 1 / (options.maxSqueeze ?? 1.6);
    const maxScale = options.maxStretch ?? 1.12;
    scale = Math.min(Math.max(scale, minScale), maxScale);
  }
  ctx.restore();

  const strokeWidth = options.stroke && options.strokeWidth ? options.strokeWidth : 0;
  const margin = Math.ceil(strokeWidth + 8);
  const low = TEXT_LOW_RES_SCALE;

  const lowLeft = Math.floor(
    (options.centerX - (ink.width * scale) / 2 - (strokeWidth * scale) / 2 - margin) * low
  );
  const lowTop = Math.floor(
    (options.baseline - ink.ascent - strokeWidth / 2 - margin) * low
  );
  const lowRight = Math.ceil(
    (options.centerX + (ink.width * scale) / 2 + (strokeWidth * scale) / 2 + margin) * low
  );
  const lowBottom = Math.ceil(
    (options.baseline + ink.descent + strokeWidth / 2 + margin) * low
  );
  const lowWidth = Math.max(1, lowRight - lowLeft);
  const lowHeight = Math.max(1, lowBottom - lowTop);

  const lowCanvas = document.createElement('canvas');
  lowCanvas.width = lowWidth;
  lowCanvas.height = lowHeight;
  const lowCtx = lowCanvas.getContext('2d');
  if (!lowCtx) return;

  lowCtx.font = font(options.size * low);
  lowCtx.textAlign = 'center';
  lowCtx.textBaseline = 'alphabetic';
  const lowInk = measureInk(lowCtx, text);
  lowCtx.translate(
    options.centerX * low - lowLeft - lowInk.offset * scale,
    options.baseline * low - lowTop
  );
  if (scale !== 1) lowCtx.scale(scale, 1);
  lowCtx.lineJoin = 'round';
  lowCtx.miterLimit = 2;

  if (options.stroke && options.strokeWidth) {
    lowCtx.strokeStyle = options.stroke;
    lowCtx.lineWidth = options.strokeWidth * low;
    lowCtx.strokeText(text, 0, 0);
  }

  lowCtx.fillStyle = options.color;
  lowCtx.fillText(text, 0, 0);

  const destWidth = lowWidth * 2;
  const destHeight = lowHeight * 2;
  const textCanvas = document.createElement('canvas');
  textCanvas.width = destWidth;
  textCanvas.height = destHeight;
  const textCtx = textCanvas.getContext('2d');
  if (!textCtx) return;

  textCtx.imageSmoothingEnabled = false;
  if ('filter' in textCtx) {
    textCtx.filter = `blur(${TEXT_SOFTEN_BLUR})`;
  }
  textCtx.drawImage(lowCanvas, 0, 0, destWidth, destHeight);

  const pixels = textCtx.getImageData(0, 0, destWidth, destHeight);
  addPrintGrain(pixels, text, options.centerX, options.baseline);
  textCtx.putImageData(pixels, 0, 0);

  ctx.drawImage(textCanvas, lowLeft * 2, lowTop * 2);
}

/* ------------------------------------------------------------------ */
/* Header                                                             */
/* ------------------------------------------------------------------ */

function drawHourBadge(
  ctx: CanvasRenderingContext2D,
  base: HTMLImageElement,
  drawInfo: DrawInfo
) {
  // The "PM" is artwork; only the hour digit inside the yellow blob changes.
  patchColumn(ctx, base, 2044, 30, 110, 2036, 30, 116, 110);

  const hour = extractHourNumber(drawInfo.time) || '9';
  drawFittedText(ctx, hour, {
    centerX: 2091,
    baseline: 127,
    size: 118,
    family: FONT_ROUNDED,
    color: '#F80000',
    fitWidth: 72,
    maxSqueeze: 1.6,
    maxStretch: 1.5,
    stroke: '#F80000',
    strokeWidth: 5,
  });
}

function drawDrawNumber(
  ctx: CanvasRenderingContext2D,
  base: HTMLImageElement,
  drawInfo: DrawInfo
) {
  // Clear only the digits; the yellow plate and its divider stay untouched.
  patchColumn(ctx, base, 1164, 424, 88, 1160, 424, 176, 88);

  const drawNumber = (drawInfo.drawNumber || '').trim() || '156';
  drawFittedText(ctx, drawNumber, {
    centerX: 1253,
    baseline: 499,
    size: 88,
    family: FONT_BLACK,
    color: C.red,
    fitWidth: 54 * Math.min(drawNumber.length, 4),
    maxSqueeze: 1.8,
    maxStretch: 1.15,
  });
}

function drawDrawDate(
  ctx: CanvasRenderingContext2D,
  base: HTMLImageElement,
  drawInfo: DrawInfo
) {
  // Clear only the white date; the blue rounded plate is untouched artwork.
  patchColumn(ctx, base, 1362, 418, 92, 1361, 414, 497, 100);

  const dateText = formatDateShort(drawInfo.date) || '00/00/00';
  drawFittedText(ctx, dateText, {
    centerX: 1614,
    baseline: 505,
    size: 114,
    family: FONT_BLACK,
    color: C.white,
    fitWidth: 489,
    maxSqueeze: 1.8,
    maxStretch: 1.25,
  });
}

function drawFirstPrizeWinner(ctx: CanvasRenderingContext2D, drawInfo: DrawInfo) {
  // Clear the white plate of the winner box (the blue frame stays intact).
  ctx.fillStyle = C.white;
  ctx.fillRect(949, 552, 932, 123);

  const winner = (drawInfo.firstPrizeWinner || '').trim();
  if (!winner) return;

  drawFittedText(ctx, winner, {
    centerX: 1410,
    baseline: 666,
    size: 152,
    family: FONT_BLACK,
    color: C.red,
    fitWidth: 862,
    maxSqueeze: 2.2,
    maxStretch: 1.2,
  });
}

function drawConsolationLine(ctx: CanvasRenderingContext2D, drawInfo: DrawInfo) {
  // Clear the white strip that carries the consolation note.
  ctx.fillStyle = C.white;
  ctx.fillRect(32, 711, 2168, 79);

  const consolationWinner = (drawInfo.firstPrizeWinner || '').trim() || '-----';

  // "Cons Prize Amount For Winner" (red)
  drawFittedText(ctx, 'Cons Prize Amount For Winner', {
    centerX: 382.5,
    baseline: 764,
    size: 47,
    family: FONT_TEXT,
    weight: 'bold',
    color: C.consRed,
    fitWidth: 646,
    maxSqueeze: 2,
    maxStretch: 1.5,
  });

  // "₹1000/- For Seller" (navy)
  drawFittedText(ctx, '\u20B91000/- For Seller', {
    centerX: 883.5,
    baseline: 764,
    size: 43,
    family: FONT_TEXT,
    weight: 'bold',
    color: C.consNavy,
    fitWidth: 344,
    maxSqueeze: 2,
    maxStretch: 1.5,
  });

  // "₹500/-" (red)
  drawFittedText(ctx, '\u20B9500/-', {
    centerX: 1135.5,
    baseline: 764,
    size: 47,
    family: FONT_TEXT,
    weight: 'bold',
    color: C.consRed,
    fitWidth: 148,
    maxSqueeze: 2,
    maxStretch: 1.5,
  });

  // Winner serial (red, larger). It gets its own slot before the note; longer
  // serials are condensed horizontally so they never collide with the note.
  const serialGap = 30;
  const serialStart = 1229;
  const serialMaxWidth = 1431 - serialGap - serialStart;

  ctx.save();
  ctx.font = `bold 61px ${FONT_TEXT}`;
  const serialNatural = measureInk(ctx, consolationWinner).width;
  ctx.restore();

  const serialWidth = Math.min(serialNatural, serialMaxWidth);
  drawFittedText(ctx, consolationWinner, {
    centerX: serialStart + serialWidth / 2,
    baseline: 766,
    size: 61,
    family: FONT_TEXT,
    weight: 'bold',
    color: C.consRed,
    fitWidth: serialWidth,
    maxSqueeze: 3,
    maxStretch: 1,
  });

  // "(All Remaining Serial & Series Of 1st Prize No.)" (navy)
  drawFittedText(ctx, '(All Remaining Serial & Series Of 1st Prize No.)', {
    centerX: 1800.5,
    baseline: 761,
    size: 37,
    family: FONT_TEXT,
    weight: 'bold',
    color: C.consNavy,
    fitWidth: 740,
    maxSqueeze: 2,
    maxStretch: 1.5,
  });
}

/* ------------------------------------------------------------------ */
/* 2nd / 3rd / 4th prize bands                                        */
/* ------------------------------------------------------------------ */

function drawPrizeBands(ctx: CanvasRenderingContext2D, base: HTMLImageElement, prizeNumbers: PrizeNumbers) {
  const rows: string[][] = [
    prizeNumbers.secondPrize,
    prizeNumbers.thirdPrize,
    prizeNumbers.fourthPrize,
  ];

  // Restore the original paper texture from a clean column of the same band
  // instead of painting flat white rectangles over the artwork.
  BAND_CLEAR_RECTS.forEach((rect) => {
    patchColumn(
      ctx,
      base,
      BAND_BACKGROUND_SOURCE_X,
      rect.y,
      rect.h,
      rect.x,
      rect.y,
      rect.w,
      rect.h
    );
  });

  rows.forEach((values, bandIndex) => {
    for (let index = 0; index < 10; index += 1) {
      const value = (values[index] || '').trim();
      if (!value) continue;

      const column = index % 5;
      const row = Math.floor(index / 5);

      drawFittedText(ctx, value, {
        centerX: BAND_COLUMN_X[column],
        baseline: BAND_ROW_BASELINE[bandIndex][row],
        size: 64,
        family: FONT_TEXT,
        weight: 'bold',
        color: '#000000',
        fitWidth: Math.min(BAND_DIGIT_ADVANCE * value.length, BAND_MAX_TEXT_WIDTH),
        maxSqueeze: 2,
        maxStretch: 1.4,
      });
    }
  });
}

/* ------------------------------------------------------------------ */
/* 5th prize grid                                                     */
/* ------------------------------------------------------------------ */

function drawFifthPrizeGrid(ctx: CanvasRenderingContext2D, base: HTMLImageElement, prizeNumbers: PrizeNumbers) {
  // Restore the paper of each column from a clean column of the same cell,
  // keeping the blue vertical rules, banner and footer untouched.
  const clearHeight = GRID_CLEAR_BOTTOM - GRID_CLEAR_TOP;
  for (let column = 0; column < 10; column += 1) {
    const left = GRID_COLUMN_EDGES[column] + GRID_COLUMN_INSET;
    const right = GRID_COLUMN_EDGES[column + 1] - GRID_COLUMN_INSET;
    const sourceX = Math.min(
      GRID_COLUMN_X[column] + GRID_BACKGROUND_SOURCE_OFFSET,
      right - 4
    );
    patchColumn(
      ctx,
      base,
      sourceX,
      GRID_CLEAR_TOP,
      clearHeight,
      left,
      GRID_CLEAR_TOP,
      right - left,
      clearHeight
    );
  }

  for (let index = 0; index < 100; index += 1) {
    const value = (prizeNumbers.fifthPrize[index] || '').trim();
    if (!value) continue;

    const column = Math.floor(index / 10);
    const row = index % 10;
    const cellWidth =
      GRID_COLUMN_EDGES[column + 1] - GRID_COLUMN_EDGES[column] - GRID_COLUMN_INSET * 2;

    drawFittedText(ctx, value, {
      centerX: GRID_COLUMN_X[column],
      baseline: GRID_ROW_BASELINE[row],
      size: 52,
      family: FONT_TEXT,
      weight: 'bold',
      color: '#000000',
      fitWidth: Math.min(GRID_DIGIT_ADVANCE * value.length, cellWidth),
      maxSqueeze: 2,
      maxStretch: 1.4,
    });
  }
}

/* ------------------------------------------------------------------ */
/* Footer                                                             */
/* ------------------------------------------------------------------ */

function drawFooter(ctx: CanvasRenderingContext2D, drawInfo: DrawInfo) {
  const dateText = formatDateShort(drawInfo.date) || '00/00/00';
  const timeText = formatTimeCapsule(drawInfo.time) || '0 PM';

  // Erase the three dynamic areas of the footer bar (the TDS box, the
  // disclaimer box and the frame are static artwork and must not be touched).
  ctx.fillStyle = C.footerRed;
  ctx.fillRect(45, 2878, 450, 97); // left date
  ctx.fillRect(944, 2876, 342, 116); // draw time
  ctx.fillRect(1748, 2878, 444, 94); // right date

  drawFittedText(ctx, dateText, {
    centerX: 273,
    baseline: 2965,
    size: 102,
    family: FONT_BLACK,
    color: C.white,
    fitWidth: 427,
    maxSqueeze: 1.8,
    maxStretch: 1.25,
  });

  drawFittedText(ctx, dateText, {
    centerX: 1969,
    baseline: 2963,
    size: 102,
    family: FONT_BLACK,
    color: C.white,
    fitWidth: 427,
    maxSqueeze: 1.8,
    maxStretch: 1.25,
  });

  // The time capsule is printed as two tight blocks: the hour and "PM".
  const hourText = timeText.replace(/\s*[AP]M$/i, '') || '9';
  const meridiem = (timeText.match(/[AP]M$/i)?.[0] ?? 'PM').toUpperCase();

  drawFittedText(ctx, hourText, {
    centerX: 995,
    baseline: 2986,
    size: 134,
    family: FONT_BLACK,
    color: C.footerGold,
    fitWidth: 82,
    maxSqueeze: 1.8,
    maxStretch: 1.5,
    stroke: C.outline,
    strokeWidth: 10,
  });

  drawFittedText(ctx, meridiem, {
    centerX: 1167,
    baseline: 2986,
    size: 134,
    family: FONT_BLACK,
    color: C.footerGold,
    fitWidth: 218,
    maxSqueeze: 1.8,
    maxStretch: 1.5,
    stroke: C.outline,
    strokeWidth: 10,
  });
}

/* ------------------------------------------------------------------ */
/* Public API                                                         */
/* ------------------------------------------------------------------ */

async function ensureFonts() {
  if (typeof document === 'undefined' || !document.fonts) return;

  const loads = [
    document.fonts.load('bold 126px ArialRoundedMTBold'),
    document.fonts.load('bold 152px "Arial Black"'),
    document.fonts.load('italic bold 152px "Arial Black"'),
    document.fonts.load('bold 64px Arial'),
  ];

  try {
    await Promise.all(loads);
    await document.fonts.ready;
  } catch {
    // Rendering can continue with the available fonts.
  }
}

/**
 * Render the KARNATAKA STATE LOTTERY ticket at its native 2232 x 3061
 * resolution.
 */
export async function drawTicketToCanvas(
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
): Promise<HTMLCanvasElement> {
  await ensureFonts();

  const canvas = document.createElement('canvas');
  canvas.width = TICKET_W;
  canvas.height = TICKET_H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = C.white;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let base: HTMLImageElement | null = null;
  try {
    base = await loadBaseImage();
    ctx.drawImage(base, 0, 0, TICKET_W, TICKET_H);
  } catch (error) {
    console.error(error);
  }

  if (!base) return canvas;

  drawHourBadge(ctx, base, drawInfo);
  drawDrawNumber(ctx, base, drawInfo);
  drawDrawDate(ctx, base, drawInfo);
  drawFirstPrizeWinner(ctx, drawInfo);
  drawConsolationLine(ctx, drawInfo);
  drawPrizeBands(ctx, base, prizeNumbers);
  drawFifthPrizeGrid(ctx, base, prizeNumbers);
  drawFooter(ctx, drawInfo);

  return canvas;
}

/**
 * Download the rendered ticket as a razor-sharp PNG file.
 */
export async function downloadTicketImage(
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
): Promise<void> {
  const canvas = await drawTicketToCanvas(drawInfo, prizeNumbers);
  const dataUrl = canvas.toDataURL('image/png', 1.0);

  const dateStr = (formatDateShort(drawInfo.date) || 'DD-MM-YY').replace(/\//g, '-');
  const cleanTimeStr = formatTimeCapsule(drawInfo.time).replace(/\s+/g, '') || 'DRAW';
  const filename = `Karnataka_State_Lottery_Ticket_${dateStr}_${cleanTimeStr}.png`;

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
