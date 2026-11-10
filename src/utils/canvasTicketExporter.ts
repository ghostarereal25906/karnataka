import { DrawInfo, PrizeNumbers } from '../types/lottery';
import { formatDateShort, formatDateDash, extractHourNumber, formatTimeCapsule } from './lotteryGenerator';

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

  // 1. Draw the authentic North Sikkim template image
  const templateSrc = '/assets/ticket_template_north.png';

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
  ctx.textBaseline = 'middle';

  const dateShort = formatDateShort(drawInfo.date);
  const timeNum = extractHourNumber(drawInfo.time);
  const cleanTimeBottom = formatTimeCapsule(drawInfo.time);

  // 2. Draw Number (inside gold oval to the right of the vertical divider)
  if (drawInfo.drawNumber) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 76px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(drawInfo.drawNumber, 1242, 674);
  }

  // 3. Date Top (inside burgundy oval)
  if (dateShort) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 110px "Swiss721BTBlack", "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(dateShort, 1672, 674);
  }

  // 4. Time Badge (top-right wavy yellow box: hour digit on top + AM/PM below)
  if (drawInfo.time) {
    const isAM = drawInfo.time.toUpperCase().includes('AM');
    const suffix = isAM ? 'AM' : 'PM';
    const hour = timeNum || (isAM ? '9' : '8');

    ctx.fillStyle = '#ff0000';
    // Hour digit
    ctx.font = '900 145px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(hour, 2265, 230);

    // AM/PM suffix
    ctx.font = '900 115px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(suffix, 2265, 345);
  }

  // 5. 1st Prize Winner Number (inside white scalloped badge, natural red ink)
  if (drawInfo.firstPrizeWinner) {
    ctx.fillStyle = '#ff0000';
    ctx.font = '900 139px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(drawInfo.firstPrizeWinner, 1549, 854);
  }

  // 6. Cons. Prize Winner Suffix (cleanly placed next to 'Seller ₹ 500/-')
  if (drawInfo.firstPrizeWinner) {
    const parts = (drawInfo.firstPrizeWinner || '').trim().split(' ');
    const winnerSuffix = parts.length > 1 ? parts[parts.length - 1] : parts[0];
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    ctx.font = 'bold 76px "ArialRoundedMTBold", "Arial Rounded MT Bold", sans-serif';
    ctx.fillText(winnerSuffix, 1351, 1108);
  }

  // 7. 2nd Prize Numbers (10 numbers in 5 cols x 2 rows, authentic bold ink)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#000000';
  ctx.font = '900 72px "ArialRoundedMTBold", "Arial Black", sans-serif';
  const prizeColCenters = [1157, 1424, 1690, 1956, 2220];

  for (let i = 0; i < 10; i++) {
    const c = i % 5;
    const r = Math.floor(i / 5);
    const x = prizeColCenters[c];
    const y = r === 0 ? 1234 : 1312;
    const val = prizeNumbers.secondPrize[i] || '-----';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(val, x, y);
    ctx.fillText(val, x, y);
  }

  // 8. 3rd Prize Numbers (10 numbers in 5 cols x 2 rows, authentic bold ink)
  for (let i = 0; i < 10; i++) {
    const c = i % 5;
    const r = Math.floor(i / 5);
    const x = prizeColCenters[c];
    const y = r === 0 ? 1440 : 1521;
    const val = prizeNumbers.thirdPrize[i] || '----';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(val, x, y);
    ctx.fillText(val, x, y);
  }

  // 9. 4th Prize Numbers (10 numbers in 5 cols x 2 rows, authentic bold ink)
  for (let i = 0; i < 10; i++) {
    const c = i % 5;
    const r = Math.floor(i / 5);
    const x = prizeColCenters[c];
    const y = r === 0 ? 1636 : 1717;
    const val = prizeNumbers.fourthPrize[i] || '----';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(val, x, y);
    ctx.fillText(val, x, y);
  }

  // 10. 5th Prize Numbers (100 numbers in 10 cols x 10 rows, authentic bold ink)
  const colCenters5th = [167, 404, 641, 878, 1115, 1352, 1589, 1827, 2064, 2301];
  const rowCenters5th = [2752, 2812, 2871, 2931, 2990, 3050, 3109, 3169, 3228, 3288];

  ctx.font = '900 52px "ArialRoundedMTBold", "Arial Black", sans-serif';
  for (let idx = 0; idx < 100; idx++) {
    const c = Math.floor(idx / 10);
    const r = idx % 10;
    const x = colCenters5th[c];
    const y = rowCenters5th[r];
    const val = prizeNumbers.fifthPrize[idx] || '----';
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(val, x, y);
    ctx.fillText(val, x, y);
  }

  // 11. Bottom Banner Dates (pure yellow #ffff00)
  if (dateShort) {
    ctx.fillStyle = '#ffff00';
    ctx.font = '900 88px "Swiss721BTBlack", "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(dateShort, 305, 3387);
    ctx.fillText(dateShort, 2157, 3387);
  }

  // 12. Bottom Banner Time (pure dark navy #002f6c inside capsule)
  if (cleanTimeBottom) {
    ctx.fillStyle = '#002f6c';
    ctx.font = '900 86px "ArialBlack", "Arial Black", sans-serif';
    ctx.fillText(cleanTimeBottom, 1250, 3399);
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
