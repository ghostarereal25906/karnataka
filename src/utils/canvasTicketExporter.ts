import { DrawInfo, PrizeNumbers } from '../types/lottery';
import { formatDateShort, formatDateDash } from './lotteryGenerator';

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
  const canvas = document.createElement('canvas');
  const width = 1240;
  const height = 1754;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Draw the authentic template image
  try {
    const bgImage = await loadImage('/assets/ticket_template_clean.png');
    ctx.drawImage(bgImage, 0, 0, width, height);
  } catch (err) {
    console.warn('Could not load ticket_template_clean.png', err);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  // Common text settings
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const dateShort = formatDateShort(drawInfo.date) || '03/11/26';
  const isDefaultDate = dateShort === '03/11/26';
  const isDefaultDrawNo = (drawInfo.drawNumber || '').trim() === '57';
  const is6PM = drawInfo.time === '6:00 PM';

  // 2. Draw Number (inside gold oval to the right of the vertical divider)
  // Only draw if changed from default '57'
  if (!isDefaultDrawNo) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px "Arial Black", Arial, sans-serif';
    ctx.fillText(drawInfo.drawNumber || '57', 612, 345);
  }

  // 3. Date Top (inside burgundy oval)
  // Only draw if changed from default '03/11/26'
  if (!isDefaultDate) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 36px Impact, "Arial Black", sans-serif';
    ctx.fillText(dateShort, 828, 345);
  }

  // 4. Time Badge (top-right wavy yellow box)
  // Only paint if time is not default 6:00 PM
  if (!is6PM) {
    const timeNum = drawInfo.time.split(':')[0] || '2';
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 88px Impact, "Arial Black", sans-serif';
    ctx.fillText(timeNum, 1125, 130);
  }

  // 5. 1st Prize Winner Number (inside white scalloped badge, natural red ink)
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 52px Impact, "Arial Black", sans-serif';
  ctx.fillText(drawInfo.firstPrizeWinner || '86B 59289', 772, 426);

  // 6. Cons. Prize Winner Suffix (cleanly placed next to 'Seller ₹ 500/-')
  const parts = (drawInfo.firstPrizeWinner || '').trim().split(' ');
  const winnerSuffix = parts.length > 1 ? parts[parts.length - 1] : parts[0] || '59289';
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  ctx.font = '900 24px Arial, sans-serif';
  ctx.fillText(winnerSuffix, 680, 554);

  // 7. 2nd Prize Numbers (10 numbers in 5 cols x 2 rows, natural black ink)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#000000';
  ctx.font = '900 30px Impact, "Arial Black", monospace';
  const startX = 524;
  const colStep = (1176 - 524) / 5;

  for (let i = 0; i < 10; i++) {
    const c = i % 5;
    const r = Math.floor(i / 5);
    const x = startX + (c + 0.5) * colStep;
    const y = r === 0 ? 620 : 658;
    const val = prizeNumbers.secondPrize[i] || '-----';
    ctx.fillText(val, x, y);
  }

  // 8. 3rd Prize Numbers (10 numbers in 5 cols x 2 rows, natural black ink)
  for (let i = 0; i < 10; i++) {
    const c = i % 5;
    const r = Math.floor(i / 5);
    const x = startX + (c + 0.5) * colStep;
    const y = r === 0 ? 725 : 763;
    const val = prizeNumbers.thirdPrize[i] || '----';
    ctx.fillText(val, x, y);
  }

  // 9. 4th Prize Numbers (10 numbers in 5 cols x 2 rows, natural black ink)
  for (let i = 0; i < 10; i++) {
    const c = i % 5;
    const r = Math.floor(i / 5);
    const x = startX + (c + 0.5) * colStep;
    const y = r === 0 ? 830 : 868;
    const val = prizeNumbers.fourthPrize[i] || '----';
    ctx.fillText(val, x, y);
  }

  // 10. 5th Prize Numbers (100 numbers in 10 cols x 10 rows, natural black ink)
  const gridX = 42;
  const gridW = 1196 - 42;
  const colW5th = gridW / 10;
  const gridY = 1350;
  const rowH5th = (1662 - 1350) / 10;

  ctx.font = '900 24px Impact, "Arial Black", monospace';
  for (let idx = 0; idx < 100; idx++) {
    const c = Math.floor(idx / 10);
    const r = idx % 10;
    const x = gridX + (c + 0.5) * colW5th;
    const y = gridY + (r + 0.68) * rowH5th;
    const val = prizeNumbers.fifthPrize[idx] || '----';
    ctx.fillText(val, x, y);
  }

  // 11. Bottom Banner (only paint if changed from default)
  if (!isDefaultDate) {
    ctx.fillStyle = '#fff000';
    ctx.font = '900 40px Impact, "Arial Black", sans-serif';
    ctx.fillText(dateShort, 142, 1690);
    ctx.fillText(dateShort, 1077, 1690);
  }

  if (!is6PM) {
    ctx.fillStyle = '#002f6c';
    const cleanTime = drawInfo.time.includes('2:00') ? '2 PM' : '9 PM';
    ctx.fillText(cleanTime, 597, 1690);
  }

  return canvas;
}

/**
 * Trigger download of the lottery ticket image as a sharp PNG file.
 */
export async function downloadTicketImage(drawInfo: DrawInfo, prizeNumbers: PrizeNumbers): Promise<void> {
  const canvas = await drawTicketToCanvas(drawInfo, prizeNumbers);
  const dataUrl = canvas.toDataURL('image/png', 1.0);

  const dateStr = formatDateDash(drawInfo.date) || 'DD-MM-YYYY';
  const cleanTimeStr = drawInfo.time.includes('6:00')
    ? '6PM'
    : drawInfo.time.includes('2:00')
    ? '2PM'
    : '9PM';
  const filename = `Official_Lottery_Ticket_${dateStr}_${cleanTimeStr}.png`;

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
