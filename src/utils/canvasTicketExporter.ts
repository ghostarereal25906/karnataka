import { DrawInfo, PrizeNumbers } from '../types/lottery';
import { formatDateShort, formatDateDash, formatTimeCapsule, extractHourNumber } from './lotteryGenerator';

/**
 * Load image helper returning an HTMLImageElement promise
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

/**
 * Render the authentic lottery ticket image with natural typography and zero box artifacts.
 */
export async function drawTicketToCanvas(
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
): Promise<HTMLCanvasElement> {
  // Ensure custom font-faces are fully decoded and ready before rendering onto canvas
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue even if document.fonts.ready fails
    }
  }

  const canvas = document.createElement('canvas');
  const width = 2481;
  const height = 3509;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Draw the authentic North Sikkim template image (blank capsule/badge shading)
  const templateSrc = '/assets/ticket_template_north_clean.png';

  try {
    const bgImage = await loadImage(templateSrc);
    ctx.drawImage(bgImage, 0, 0, width, height);
  } catch (err) {
    console.warn(`Could not load ${templateSrc}`, err);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  // Common text settings
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const dateShort = formatDateShort(drawInfo.date);
  const timeNum = extractHourNumber(drawInfo.time);

  // 2. Draw Number (inside gold oval to the right of the vertical divider)
  if (drawInfo.drawNumber) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 78px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(drawInfo.drawNumber, 1253, 705);
  }

  // 3. Date Top (inside burgundy oval)
  if (dateShort) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 113px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(dateShort, 1672, 715);
  }

  // 4. Time Badge (top-right wavy yellow box: hour digit on top + AM/PM below)
  if (drawInfo.time) {
    const isAM = drawInfo.time.toUpperCase().includes('AM');
    const suffix = isAM ? 'AM' : 'PM';
    const hour = timeNum || (isAM ? '9' : '8');

    ctx.fillStyle = '#ff0000';
    // Hour digit (the printed original carries these glyphs slightly widened)
    ctx.save();
    ctx.translate(2265, 316);
    ctx.scale(1.12, 1);
    ctx.font = '900 181px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(hour, 0, 0);
    ctx.restore();

    // AM/PM suffix
    ctx.save();
    ctx.translate(2265, 414);
    ctx.scale(1.17, 1);
    ctx.font = '900 106px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(suffix, 0, 0);
    ctx.restore();
  }

  // 5. 1st Prize Winner Number (inside white scalloped badge, natural red ink)
  if (drawInfo.firstPrizeWinner) {
    ctx.fillStyle = '#ff0000';
    ctx.font = '900 140px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(drawInfo.firstPrizeWinner, 1548, 904);
  }

  // 6. Cons. Prize Winner Suffix (cleanly placed next to 'Seller ₹ 500/-')
  if (drawInfo.firstPrizeWinner) {
    const parts = (drawInfo.firstPrizeWinner || '').trim().split(' ');
    const winnerSuffix = parts.length > 1 ? parts[parts.length - 1] : parts[0];
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    ctx.font = 'bold 79px "ArialRoundedMTBold", "Arial Rounded MT Bold", sans-serif';
    ctx.fillText(winnerSuffix, 1347, 1137);
    ctx.textAlign = 'center';
  }

  // 7-9. Prize rows. The 2nd prize row runs on a slightly wider column grid than the
  // 3rd/4th rows, exactly as on the printed original.
  ctx.fillStyle = '#000000';
  ctx.font = '900 74px "ArialRoundedMTBold", "Arial Black", sans-serif';
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#000000';

  const secondPrizeColCenters = [1165, 1430, 1694, 1959, 2223];
  const lowerPrizeColCenters = [1187, 1447, 1708, 1968, 2229];

  const drawPrizeRows = (
    values: string[],
    colCenters: number[],
    baselines: number[],
    placeholder: string
  ) => {
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const val = values[row * 5 + col] || placeholder;
        ctx.strokeText(val, colCenters[col], baselines[row]);
        ctx.fillText(val, colCenters[col], baselines[row]);
      }
    }
  };

  // 2nd Prize Numbers (5 digits, wider column grid)
  drawPrizeRows(prizeNumbers.secondPrize, secondPrizeColCenters, [1259, 1338], '-----');

  // 3rd Prize Numbers (4 digits)
  drawPrizeRows(prizeNumbers.thirdPrize, lowerPrizeColCenters, [1466, 1547], '----');

  // 4th Prize Numbers (4 digits)
  drawPrizeRows(prizeNumbers.fourthPrize, lowerPrizeColCenters, [1661, 1742], '----');

  // 10. 5th Prize Numbers (100 numbers in 10 cols x 10 rows, authentic bold ink)
  const colCenters5th = [175.5, 412.5, 649.5, 886.5, 1123.5, 1360.5, 1597.5, 1834.5, 2071.5, 2308.5];
  const baselines5th = [2770, 2829, 2889, 2948, 3008, 3067, 3127, 3186, 3246, 3305];

  ctx.font = '900 52px "ArialRoundedMTBold", "Arial Black", sans-serif';
  for (let idx = 0; idx < 100; idx++) {
    const c = Math.floor(idx / 10);
    const r = idx % 10;
    const x = colCenters5th[c];
    const y = baselines5th[r];
    const val = prizeNumbers.fifthPrize[idx] || '----';
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(val, x, y);
    ctx.fillText(val, x, y);
  }

  // 11. Bottom Banner Dates (pure yellow #ffff00)
  if (dateShort) {
    ctx.fillStyle = '#ffff00';
    ctx.font = '900 89px "Swiss721BTBlack", "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(dateShort, 313, 3416);
    ctx.fillText(dateShort, 2156, 3416);
  }

  // 12. Bottom Banner Time (navy hour with a smaller meridiem, centred inside the yellow capsule)
  if (drawInfo.time) {
    const isAM = drawInfo.time.toUpperCase().includes('AM');
    const suffix = isAM ? 'AM' : 'PM';
    const hour = timeNum || (isAM ? '9' : '8');

    const capsuleCenterX = 1245;
    const baselineY = 3420;
    const gap = 4;

    ctx.fillStyle = '#004e99';
    ctx.font = '900 103px "ArialBlack", "Arial Black", sans-serif';
    const hourAdvance = ctx.measureText(hour).width * 1.12;
    ctx.font = '900 56px "ArialBlack", "Arial Black", sans-serif';
    const suffixAdvance = ctx.measureText(suffix).width;

    // Centre the whole "hour + meridiem" group on the capsule
    const groupLeft = capsuleCenterX - (hourAdvance + gap + suffixAdvance) / 2;

    ctx.save();
    ctx.translate(groupLeft, baselineY);
    ctx.scale(1.12, 1);
    ctx.textAlign = 'left';
    ctx.font = '900 103px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(hour, 0, 0);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.font = '900 56px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(suffix, groupLeft + hourAdvance + gap, baselineY);
    ctx.textAlign = 'center';
  }

  return canvas;
}

/**
 * Trigger download of the lottery ticket image as a razor-sharp PNG file.
 */
export async function downloadTicketImage(
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
): Promise<void> {
  const canvas = await drawTicketToCanvas(drawInfo, prizeNumbers);
  const dataUrl = canvas.toDataURL('image/png', 1.0);

  const dateStr = formatDateDash(drawInfo.date) || 'DD-MM-YYYY';
  const cleanTimeStr = formatTimeCapsule(drawInfo.time).replace(/\s+/g, '') || 'DRAW';
  const filename = `Official_Lottery_Ticket_${dateStr}_${cleanTimeStr}.png`;

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
