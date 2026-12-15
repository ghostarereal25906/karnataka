import { DrawInfo, PrizeNumbers } from '../types/lottery';
import { formatDateDash, formatTimeCapsule, extractHourNumber } from './lotteryGenerator';

const BASE_W = 639;
const BASE_H = 1024;
const S = 4; // 2556 x 4096 ultra-sharp canvas

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawStarburstBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawTopHeader(ctx: CanvasRenderingContext2D, drawInfo: DrawInfo) {
  const headerH = 224 * S;

  // 1. Right bright green panel (#01BE00 -> #00AF00)
  const greenGrad = ctx.createLinearGradient(200 * S, 0, BASE_W * S, headerH);
  greenGrad.addColorStop(0, '#01BE00');
  greenGrad.addColorStop(1, '#00B200');
  ctx.fillStyle = greenGrad;
  ctx.fillRect(190 * S, 0, (BASE_W - 190) * S, headerH);

  // 2. Left bright yellow sunburst panel (#F3DF1D) with subtle curved right boundary
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(206 * S, 0);
  ctx.quadraticCurveTo(220 * S, 112 * S, 206 * S, headerH);
  ctx.lineTo(0, headerH);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = '#F3DF1D';
  ctx.fillRect(0, 0, 225 * S, headerH);

  // Subtle radial sunburst rays
  const rayCx = 105 * S;
  const rayCy = 105 * S;
  ctx.fillStyle = 'rgba(255, 253, 155, 0.42)';
  for (let i = 0; i < 14; i++) {
    const a1 = (i * 2 * Math.PI) / 14;
    const a2 = a1 + Math.PI / 14;
    ctx.beginPath();
    ctx.moveTo(rayCx, rayCy);
    ctx.lineTo(rayCx + 260 * S * Math.cos(a1), rayCy + 260 * S * Math.sin(a1));
    ctx.lineTo(rayCx + 260 * S * Math.cos(a2), rayCy + 260 * S * Math.sin(a2));
    ctx.closePath();
    ctx.fill();
  }

  // Giant serif "1" (#361DDB)
  ctx.save();
  ctx.translate(68 * S, 145 * S);
  ctx.scale(0.98, 1.12);
  ctx.font = `bold ${164 * S}px "Times New Roman", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#3319DC';
  ctx.fillText('1', 0, 0);
  ctx.restore();

  // Stacked text next to "1": ₹ / FIRST / PRIZE / WINNER / AMOUNT
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1B146E';
  ctx.font = `600 ${16 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('₹', 155 * S, 30 * S);
  ctx.font = `600 ${14.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('FIRST', 155 * S, 51 * S);
  ctx.fillText('PRIZE', 155 * S, 71 * S);
  ctx.fillText('WINNER', 155 * S, 92 * S);
  ctx.fillText('AMOUNT', 155 * S, 113 * S);

  // "CRORE" serif bold (#3319DC)
  ctx.save();
  ctx.translate(104 * S, 178 * S);
  ctx.scale(1.02, 1);
  ctx.font = `bold ${43 * S}px "Times New Roman", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3319DC';
  ctx.fillText('CRORE', 0, 0);
  ctx.restore();

  // "For Seller Amount ₹5 Lakhs" white pill
  roundedRect(ctx, 11 * S, 187 * S, 187 * S, 24.5 * S, 7 * S);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.3 * S;
  ctx.strokeStyle = '#24189E';
  ctx.stroke();

  ctx.save();
  ctx.translate(104.5 * S, 204 * S);
  ctx.scale(0.9, 1);
  ctx.font = `italic bold ${13.2 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillStyle = '#191378';
  ctx.textAlign = 'center';
  ctx.fillText('For Seller Amount ₹5 Lakhs', 0, 0);
  ctx.restore();

  ctx.restore(); // end left yellow clip

  // 3. Top Header Title: "TRIPURA BUMPER LOTTERY" (crisp condensed bold sans)
  ctx.save();
  ctx.translate(394 * S, 27 * S);
  ctx.scale(0.84, 1.05);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `bold ${25 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('TRIPURA BUMPER LOTTERY', 0, 0);
  ctx.restore();

  // 4. Tilted Dark Navy DEAR Banner (#0E105B)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(260 * S, 36 * S);
  ctx.lineTo(548 * S, 36 * S);
  ctx.quadraticCurveTo(564 * S, 36 * S, 558 * S, 52 * S);
  ctx.lineTo(540 * S, 108 * S);
  ctx.quadraticCurveTo(535 * S, 122 * S, 518 * S, 122 * S);
  ctx.lineTo(240 * S, 122 * S);
  ctx.quadraticCurveTo(222 * S, 122 * S, 228 * S, 106 * S);
  ctx.lineTo(246 * S, 50 * S);
  ctx.quadraticCurveTo(250 * S, 36 * S, 260 * S, 36 * S);
  ctx.closePath();
  ctx.fillStyle = '#0E105B';
  ctx.fill();

  // Wide yellow "DEAR" (#F5F765)
  ctx.save();
  ctx.translate(392 * S, 89 * S);
  ctx.scale(1.58, 1);
  ctx.textAlign = 'center';
  ctx.font = `900 ${50 * S}px "Arial Black", "ArialBlack", "Arial", sans-serif`;
  ctx.fillStyle = '#F5F765';
  ctx.fillText('DEAR', 0, 0);
  ctx.restore();

  // Subtitle: "TRIPURA WEEKLY LOTTERY DRAW"
  ctx.save();
  ctx.translate(388 * S, 113 * S);
  ctx.scale(0.96, 1);
  ctx.textAlign = 'center';
  ctx.font = `italic 600 ${16 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('TRIPURA WEEKLY LOTTERY DRAW', 0, 0);
  ctx.restore();
  ctx.restore();

  // 5. Top-Right Purple Time Badge (#5B31BD)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(584 * S, 0);
  ctx.lineTo(BASE_W * S, 0);
  ctx.lineTo(BASE_W * S, 80 * S);
  ctx.lineTo(605 * S, 80 * S);
  ctx.quadraticCurveTo(582 * S, 78 * S, 582 * S, 48 * S);
  ctx.lineTo(584 * S, 0);
  ctx.closePath();
  ctx.fillStyle = '#5B31BD';
  ctx.fill();
  ctx.lineWidth = 4 * S;
  ctx.strokeStyle = '#09031C';
  ctx.stroke();

  const hourStr = extractHourNumber(drawInfo.time) || '9';
  const isAM = (drawInfo.time || '').toUpperCase().includes('AM');
  const meridiemStr = isAM ? 'AM' : 'PM';

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5F572';
  ctx.save();
  ctx.translate(612 * S, 44 * S);
  ctx.scale(1.06, 1);
  ctx.font = `bold ${48 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText(hourStr, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(612 * S, 69 * S);
  ctx.scale(1.0, 1);
  ctx.font = `bold ${22 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText(meridiemStr, 0, 0);
  ctx.restore();
  ctx.restore();

  // 6. Draw No. + Date Row (y = 127..164)
  // Left white pill for DRAW NO: + Draw Number
  roundedRect(ctx, 255 * S, 128 * S, 146 * S, 35 * S, 11 * S);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.3 * S;
  ctx.strokeStyle = '#94A3B8';
  ctx.stroke();

  // Vertical divider inside DRAW NO box
  ctx.beginPath();
  ctx.moveTo(311 * S, 132 * S);
  ctx.lineTo(311 * S, 159 * S);
  ctx.lineWidth = 1 * S;
  ctx.strokeStyle = '#CBD5E1';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1E1B6E';
  ctx.font = `bold ${11 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('DRAW', 284 * S, 143 * S);
  ctx.fillText('NO:', 284 * S, 157 * S);

  // Draw Number (e.g. TRP)
  const drawNumText = (drawInfo.drawNumber || 'TRP').trim();
  ctx.save();
  ctx.translate(349 * S, 153 * S);
  const drawScale = drawNumText.length > 4 ? Math.max(0.65, 4 / drawNumText.length) : 1;
  ctx.scale(drawScale, 1);
  ctx.font = `bold ${22 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillStyle = '#111827';
  ctx.fillText(drawNumText, 0, 0);
  ctx.restore();

  // Right Pink/Magenta Date Pill (#E11747)
  roundedRect(ctx, 388 * S, 127 * S, 134 * S, 37 * S, 12 * S);
  ctx.fillStyle = '#E11747';
  ctx.fill();
  ctx.lineWidth = 1.2 * S;
  ctx.strokeStyle = '#B91038';
  ctx.stroke();

  const dateDash = formatDateDash(drawInfo.date) || '07-12-2026';
  ctx.save();
  ctx.translate(455 * S, 152 * S);
  ctx.scale(0.95, 1);
  ctx.font = `bold ${20 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(dateDash, 0, 0);
  ctx.restore();

  // 7. 1st Prize Winner White Pill (y = 176..213)
  roundedRect(ctx, 267 * S, 176 * S, 237 * S, 37 * S, 13 * S);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1.4 * S;
  ctx.strokeStyle = '#64748B';
  ctx.stroke();

  const winnerText = (drawInfo.firstPrizeWinner || '').trim();
  if (winnerText) {
    ctx.save();
    ctx.translate(385.5 * S, 204 * S);
    const wScale = winnerText.length > 10 ? Math.max(0.7, 10 / winnerText.length) : 1.03;
    ctx.scale(wScale, 1);
    ctx.font = `bold ${29 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.fillText(winnerText, 0, 0);
    ctx.restore();
  }

  // 8. PRICE ₹7 Starburst Seal (#F6D725)
  ctx.save();
  drawStarburstBadge(ctx, 591 * S, 136 * S, 32 * S, 26 * S, 12);
  ctx.fillStyle = '#F6D725';
  ctx.fill();
  ctx.lineWidth = 1.2 * S;
  ctx.strokeStyle = '#C99B06';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#A8210B';
  ctx.font = `bold ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('PRICE', 591 * S, 128 * S);
  ctx.font = `bold ${26 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('₹7', 591 * S, 154 * S);
  ctx.restore();

  // 9. • LIVE STREAMING Badge (#C3131E)
  ctx.save();
  roundedRect(ctx, 549 * S, 175 * S, 74 * S, 24 * S, 6 * S);
  ctx.fillStyle = '#C3131E';
  ctx.fill();
  ctx.lineWidth = 1.2 * S;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = `bold ${14.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('• LIVE', 586 * S, 193 * S);

  ctx.fillStyle = '#111827';
  ctx.font = `bold ${10.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('STREAMING', 586 * S, 209 * S);

  ctx.beginPath();
  ctx.moveTo(548 * S, 212 * S);
  ctx.lineTo(624 * S, 212 * S);
  ctx.lineWidth = 1.6 * S;
  ctx.strokeStyle = '#C3131E';
  ctx.stroke();
  ctx.restore();
}

function drawConsolationAndMiddlePrizes(
  ctx: CanvasRenderingContext2D,
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
) {
  // Light mint background (#E5FDEF) from y=224 to y=483
  ctx.fillStyle = '#E5FDEF';
  ctx.fillRect(0, 224 * S, BASE_W * S, (483 - 224) * S);

  // Subtle top border
  ctx.beginPath();
  ctx.moveTo(0, 224 * S);
  ctx.lineTo(BASE_W * S, 224 * S);
  ctx.lineWidth = 1 * S;
  ctx.strokeStyle = '#B7E4C7';
  ctx.stroke();

  // 1. Consolation Prize Line (y = 224..247)
  const winnerFull = (drawInfo.firstPrizeWinner || '').trim() || '18T 85462';
  const segments = [
    { text: 'Cons. Prize Amount for winner ', color: '#243196', font: `italic 600 ${13.5 * S}px "Times New Roman", Georgia, serif` },
    { text: '₹1000/- ', color: '#D91424', font: `italic bold ${13 * S}px "Arial", "Helvetica", sans-serif` },
    { text: 'For Seller ', color: '#243196', font: `italic 600 ${13.5 * S}px "Times New Roman", Georgia, serif` },
    { text: '₹500/-   ', color: '#D91424', font: `italic bold ${13 * S}px "Arial", "Helvetica", sans-serif` },
    { text: `${winnerFull}   `, color: '#111827', font: `italic bold ${14.5 * S}px "Arial", "Helvetica", sans-serif` },
    { text: '(All remaining Serial & Series of 1st (Prize No.)', color: '#243196', font: `italic 600 ${13 * S}px "Times New Roman", Georgia, serif` },
  ];

  let totalW = 0;
  for (const seg of segments) {
    ctx.font = seg.font;
    totalW += ctx.measureText(seg.text).width;
  }
  const maxW = (BASE_W - 20) * S;
  const scaleX = totalW > maxW ? maxW / totalW : 1;

  ctx.save();
  ctx.translate((BASE_W * S) / 2, 240 * S);
  ctx.scale(scaleX, 1);
  let curX = -totalW / 2;
  ctx.textAlign = 'left';
  for (const seg of segments) {
    ctx.font = seg.font;
    ctx.fillStyle = seg.color;
    ctx.fillText(seg.text, curX, 0);
    curX += ctx.measureText(seg.text).width;
  }
  ctx.restore();

  // 2. Helper for 2nd / 3rd / 4th Prize Horizontal Band
  const drawPrizeBand = (
    topY: number,
    height: number,
    rankText: string,
    rankColor: string,
    bannerColor: string,
    bannerLightColor: string,
    borderColor: string,
    winnerText: string,
    sellerText: string,
    numbers: string[],
    placeholder: string
  ) => {
    const centerY = topY + height / 2;

    // White rounded pill box covering the right side
    const boxX = 72 * S;
    const boxW = (BASE_W - 82) * S;
    roundedRect(ctx, boxX, topY * S, boxW, height * S, (height / 2) * S);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.4 * S;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    // Slanted colored trapezoid ribbon inside the left side of the box
    ctx.save();
    roundedRect(ctx, boxX, topY * S, boxW, height * S, (height / 2) * S);
    ctx.clip();

    const grad = ctx.createLinearGradient(75 * S, topY * S, 275 * S, (topY + height) * S);
    grad.addColorStop(0, bannerColor);
    grad.addColorStop(1, bannerLightColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(72 * S, topY * S);
    ctx.lineTo(240 * S, topY * S);
    ctx.lineTo(276 * S, (topY + height) * S);
    ctx.lineTo(72 * S, (topY + height) * S);
    ctx.closePath();
    ctx.fill();

    // Ribbon text
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `normal ${10.5 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('For ', 94 * S, (topY + 21) * S);
    ctx.font = `bold ${13 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(winnerText, 114 * S, (topY + 21) * S);

    ctx.font = `normal ${10.5 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('For ', 94 * S, (topY + 38) * S);
    ctx.font = `bold ${13 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(sellerText, 114 * S, (topY + 38) * S);
    ctx.restore();

    // Left White Oval Rank Badge overlapping the ribbon
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(54 * S, centerY * S, 39 * S, 29 * S, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 1.8 * S;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = rankColor;
    ctx.font = `bold ${20 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(rankText, 54 * S, (centerY - 2) * S);
    ctx.font = `bold ${11 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('PRIZE', 54 * S, (centerY + 11) * S);
    ctx.fillStyle = '#111827';
    ctx.font = `600 ${10 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('Amount', 54 * S, (centerY + 22) * S);
    ctx.restore();

    // 5 columns x 2 rows of prize numbers in crisp Arial Bold
    const colCenters = [303, 374, 445, 516, 587];
    const rowBaselines = [topY + 21, topY + 41];

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold ${17.5 * S}px "Arial", "Helvetica", sans-serif`;

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        const val = numbers[r * 5 + c] || placeholder;
        ctx.fillText(val, colCenters[c] * S, rowBaselines[r] * S);
      }
    }
  };

  drawPrizeBand(
    256,
    50,
    '2nd',
    '#B4181C',
    '#B82731',
    '#B8171F',
    '#4A5568',
    'WINNER ₹10000',
    'SELLER ₹500',
    prizeNumbers.secondPrize,
    '-----'
  );

  drawPrizeBand(
    336,
    50,
    '3rd',
    '#24AA85',
    '#1A9E79',
    '#33AF8C',
    '#334155',
    'WINNER ₹500',
    'SELLER ₹50',
    prizeNumbers.thirdPrize,
    '----'
  );

  drawPrizeBand(
    416,
    50,
    '4th',
    '#523092',
    '#3E2678',
    '#7C5FB5',
    '#334155',
    'WINNER ₹250',
    'SELLER ₹20',
    prizeNumbers.fourthPrize,
    '----'
  );
}

function drawMiddlePromoBanner(ctx: CanvasRenderingContext2D, drawInfo: DrawInfo) {
  const topY = 483 * S;
  const botY = 695 * S;
  const h = botY - topY;

  // Green background (#71C588) with subtle radial rays
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topY, BASE_W * S, h);
  ctx.clip();

  const bgGrad = ctx.createLinearGradient(0, topY, 0, botY);
  bgGrad.addColorStop(0, '#6BC285');
  bgGrad.addColorStop(1, '#75CA8D');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, topY, BASE_W * S, h);

  // Faint radial rays centered near left card
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  for (let i = 0; i < 18; i++) {
    const a1 = (i * Math.PI) / 9;
    const a2 = a1 + Math.PI / 18;
    ctx.beginPath();
    ctx.moveTo(135 * S, 580 * S);
    ctx.lineTo(135 * S + 600 * S * Math.cos(a1), 580 * S + 600 * S * Math.sin(a1));
    ctx.lineTo(135 * S + 600 * S * Math.cos(a2), 580 * S + 600 * S * Math.sin(a2));
    ctx.closePath();
    ctx.fill();
  }

  // --- LEFT: 1st Prize Cream Card (#FFFFD9) ---
  ctx.save();
  ctx.shadowColor = 'rgba(255, 255, 230, 0.85)';
  ctx.shadowBlur = 14 * S;
  roundedRect(ctx, 21 * S, 496 * S, 229 * S, 134 * S, 18 * S);
  ctx.fillStyle = '#FFFFE0';
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B761C';
  ctx.font = `italic bold ${15 * S}px "Times New Roman", Georgia, serif`;
  ctx.fillText('1st Prize Amount for winner', 135.5 * S, 515 * S);

  // ₹ 1 CRORE (#0360D9)
  ctx.fillStyle = '#0360D9';
  ctx.font = `bold ${26 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('₹', 40 * S, 583 * S);

  ctx.save();
  ctx.translate(78 * S, 586 * S);
  ctx.scale(1.06, 1);
  ctx.font = `bold ${86 * S}px "Times New Roman", Georgia, serif`;
  ctx.fillStyle = '#0360D9';
  ctx.fillText('1', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(173 * S, 585 * S);
  ctx.scale(0.88, 1.05);
  ctx.font = `bold ${38 * S}px "Times New Roman", Georgia, serif`;
  ctx.fillStyle = '#0360D9';
  ctx.fillText('CRORE', 0, 0);
  ctx.restore();

  // Horizontal lines flanking GURANTEED
  ctx.strokeStyle = '#0360D9';
  ctx.lineWidth = 1.4 * S;
  ctx.beginPath();
  ctx.moveTo(32 * S, 608 * S);
  ctx.lineTo(70 * S, 608 * S);
  ctx.moveTo(201 * S, 608 * S);
  ctx.lineTo(239 * S, 608 * S);
  ctx.stroke();

  ctx.font = `bold ${16 * S}px "Times New Roman", Georgia, serif`;
  ctx.fillStyle = '#0360D9';
  ctx.fillText('GURANTEED', 135.5 * S, 613 * S);

  // Sub-box below cream card: Seller 10Lakhs, Sub-Stockist 5 Lakhs
  roundedRect(ctx, 10 * S, 631 * S, 251 * S, 33 * S, 6 * S);
  ctx.fillStyle = '#FFFFE0';
  ctx.fill();
  ctx.fillStyle = '#756614';
  ctx.save();
  ctx.translate(135.5 * S, 645 * S);
  ctx.scale(0.84, 1);
  ctx.font = `italic bold ${10 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('Prize amount for Seller: 10Lakhs, for Sub-Stockist: 5 Lakhs', 0, 0);
  ctx.restore();
  ctx.font = `bold ${11.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('Total Prize Amount 1.15 Crores', 135.5 * S, 659 * S);

  // White bold footer text under cream card
  ctx.save();
  ctx.translate(135.5 * S, 681 * S);
  ctx.scale(0.92, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic bold ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('1ST PRIZE WILL BE DRAWN OUT OF SOLD TICKETS ONLY', 0, 0);
  ctx.restore();

  // --- CENTER COLUMN ---
  ctx.save();
  ctx.translate(334 * S, 524 * S);
  ctx.scale(0.56, 1.32);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${18 * S}px "Times New Roman", Georgia, serif`;
  ctx.fillText('TRIPURA BUMPER LOTTERY', 0, 0);
  ctx.restore();

  // Tilted small navy DEAR GOVERMENT LOTTRIES banner
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(276 * S, 535 * S);
  ctx.lineTo(398 * S, 535 * S);
  ctx.quadraticCurveTo(406 * S, 535 * S, 403 * S, 543 * S);
  ctx.lineTo(392 * S, 577 * S);
  ctx.quadraticCurveTo(390 * S, 583 * S, 382 * S, 583 * S);
  ctx.lineTo(265 * S, 583 * S);
  ctx.quadraticCurveTo(258 * S, 583 * S, 261 * S, 576 * S);
  ctx.lineTo(271 * S, 542 * S);
  ctx.quadraticCurveTo(273 * S, 535 * S, 276 * S, 535 * S);
  ctx.closePath();
  ctx.fillStyle = '#0D135A';
  ctx.fill();

  ctx.save();
  ctx.translate(334 * S, 563 * S);
  ctx.scale(1.22, 1);
  ctx.fillStyle = '#F5F066';
  ctx.font = `italic bold ${25 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('DEAR', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(332 * S, 577 * S);
  ctx.scale(0.88, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic 600 ${10 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('GOVERMENT LOTTRIES', 0, 0);
  ctx.restore();
  ctx.restore();

  // White DRAW ON card
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(276 * S, 589 * S);
  ctx.lineTo(384 * S, 589 * S);
  ctx.quadraticCurveTo(390 * S, 610 * S, 378 * S, 634 * S);
  ctx.lineTo(282 * S, 634 * S);
  ctx.quadraticCurveTo(270 * S, 610 * S, 276 * S, 589 * S);
  ctx.closePath();
  ctx.fillStyle = '#FFFCE8';
  ctx.fill();

  const dateDash = formatDateDash(drawInfo.date) || '07-12-2026';
  const timeStr = (drawInfo.time || '9:00 PM').trim();

  ctx.fillStyle = '#7C1D1D';
  ctx.font = `bold ${10.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('DRAW ON', 330 * S, 602 * S);

  ctx.fillStyle = '#B81C1C';
  ctx.font = `bold ${13 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText(dateDash, 330 * S, 616 * S);

  ctx.fillStyle = '#0B1D6B';
  ctx.font = `bold ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText(`${timeStr} onwards`, 330 * S, 628 * S);
  ctx.restore();

  // White TICKET ₹50 pill
  roundedRect(ctx, 304 * S, 641 * S, 64 * S, 36 * S, 9 * S);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2 * S;
  ctx.strokeStyle = '#38BDF8';
  ctx.stroke();

  ctx.fillStyle = '#4C1D95';
  ctx.font = `bold ${11 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('TICKET', 336 * S, 654 * S);
  ctx.fillStyle = '#C81E1E';
  ctx.font = `bold ${19 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('₹50', 336 * S, 672 * S);

  // --- RIGHT SIDE ---
  // Purple pill header: "Now on SALE! to make you CROREPATI"
  roundedRect(ctx, 417 * S, 487 * S, 211 * S, 18 * S, 9 * S);
  ctx.fillStyle = '#7E28B5';
  ctx.fill();
  ctx.save();
  ctx.translate(522.5 * S, 500 * S);
  ctx.scale(0.92, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic bold ${10.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('Now on SALE! to make you  CROREPATI', 0, 0);
  ctx.restore();

  const drawVerticalPrizeCard = (
    x: number,
    y: number,
    w: number,
    h: number,
    cardBg: string,
    title: string,
    amountText: string,
    sellerAmt: string,
    subAmt: string,
    totalAmt: string
  ) => {
    roundedRect(ctx, x * S, y * S, w * S, h * S, 12 * S);
    ctx.fillStyle = cardBg;
    ctx.fill();
    ctx.lineWidth = 1.2 * S;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    const cx = (x + w / 2) * S;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${11 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(title, cx, (y + 15) * S);
    ctx.font = `600 ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('Amount for Winner', cx, (y + 27) * S);

    // Coral/red highlight pill (#C9424B)
    roundedRect(ctx, (x + 6) * S, (y + 32) * S, (w - 12) * S, 20 * S, 6 * S);
    ctx.fillStyle = '#C9424B';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${13 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(amountText, cx, (y + 46) * S);

    ctx.font = `600 ${9 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('Prize Amount', cx, (y + 62) * S);
    ctx.fillText('for seller', cx, (y + 72) * S);
    ctx.font = `bold ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(sellerAmt, cx, (y + 83) * S);

    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 0.8 * S;
    ctx.beginPath();
    ctx.moveTo((x + 6) * S, (y + 88) * S);
    ctx.lineTo((x + w - 6) * S, (y + 88) * S);
    ctx.stroke();

    ctx.font = `600 ${9 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('Prize Amount', cx, (y + 98) * S);
    ctx.fillText('for sub-stockist', cx, (y + 108) * S);
    ctx.font = `bold ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(subAmt, cx, (y + 119) * S);

    ctx.beginPath();
    ctx.moveTo((x + 6) * S, (y + 123) * S);
    ctx.lineTo((x + w - 6) * S, (y + 123) * S);
    ctx.stroke();

    ctx.font = `600 ${9 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText('Total Prize Amount', cx, (y + 133) * S);
    ctx.font = `bold ${10 * S}px "Arial", "Helvetica", sans-serif`;
    ctx.fillText(totalAmt, cx, (y + 144) * S);
  };

  drawVerticalPrizeCard(
    418,
    507,
    102,
    150,
    '#7D38B0',
    '2nd Prize',
    '₹ 10 LAKHS',
    '₹ 100000',
    '₹ 50000',
    '₹ 11.50 LAKHS'
  );

  drawVerticalPrizeCard(
    527,
    507,
    101,
    150,
    '#807A3D',
    '3rd Prize',
    '₹ 5 LAKHS',
    '₹ 50000',
    '₹ 20000',
    '₹ 5.70 LAKHS'
  );

  // "WIN MANY OTHER ATTRACTIVE PRIZES"
  ctx.save();
  ctx.translate(522 * S, 669 * S);
  ctx.scale(0.95, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic bold ${10 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('WIN MANY OTHER ATTRACTIVE PRIZES', 0, 0);
  ctx.restore();

  // White claim notice box
  roundedRect(ctx, 405 * S, 673 * S, 224 * S, 20 * S, 5 * S);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.save();
  ctx.translate(517 * S, 681.5 * S);
  ctx.scale(0.8, 1);
  ctx.fillStyle = '#0F172A';
  ctx.font = `italic bold ${7.3 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('PRIZE AMOUNT FORSELLER AND FOR SUBSTOCKIST ABOVE', 0, 0);
  ctx.fillText('₹10000 SHOULD NE CLAIMED FROM GOVERNMENT ONLY', 0, 8.8 * S);
  ctx.restore();

  ctx.restore();
}

function drawFifthPrizeAndFooter(
  ctx: CanvasRenderingContext2D,
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
) {
  // 1. 5th Prize Blue Banner (y = 695..739, #0165CF)
  ctx.fillStyle = '#0165CF';
  ctx.fillRect(0, 695 * S, BASE_W * S, 44 * S);

  ctx.save();
  ctx.translate((BASE_W * S) / 2, 725 * S);
  ctx.scale(0.84, 1.06);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${22 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('5TH PRIZE AMOUNT FOR WINNER ₹ 120/- & FOR SELLER ₹ 10/-', 0, 0);
  ctx.restore();

  // 2. 5th Prize 10x10 White Grid (y = 739..966)
  const gridTop = 739 * S;
  const gridBot = 966 * S;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, gridTop, BASE_W * S, gridBot - gridTop);

  // Outer borders
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.4 * S;
  ctx.beginPath();
  ctx.moveTo(0, gridTop);
  ctx.lineTo(BASE_W * S, gridTop);
  ctx.moveTo(0, gridBot);
  ctx.lineTo(BASE_W * S, gridBot);
  ctx.stroke();

  // 9 vertical column dividers matching exact column boundaries
  const colEdges = [0, 62.5, 127.5, 191.5, 257, 322, 385, 450, 515, 580, 639];
  ctx.lineWidth = 1.1 * S;
  ctx.strokeStyle = '#374151';
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(colEdges[i] * S, gridTop);
    ctx.lineTo(colEdges[i] * S, gridBot);
    ctx.stroke();
  }

  // 100 4-digit numbers drawn column-major (10 cols x 10 rows) in crisp Arial Bold
  const rowBaselines = [756, 779, 802, 825, 848, 871, 894, 917, 940, 960];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F172A';
  ctx.font = `bold ${16.8 * S}px "Arial", "Helvetica", sans-serif`;

  for (let idx = 0; idx < 100; idx++) {
    const col = Math.floor(idx / 10);
    const row = idx % 10;
    const cx = ((colEdges[col] + colEdges[col + 1]) / 2) * S;
    const val = prizeNumbers.fifthPrize[idx] || '----';
    ctx.fillText(val, cx, rowBaselines[row] * S);
  }

  // 3. Bottom Lime-Green Footer Bar (y = 971..1024, #427510)
  ctx.fillStyle = '#89B863';
  ctx.fillRect(0, gridBot, BASE_W * S, 5 * S);

  ctx.fillStyle = '#427510';
  ctx.fillRect(0, 971 * S, BASE_W * S, (BASE_H - 971) * S);

  const dateDash = formatDateDash(drawInfo.date) || '07-12-2026';

  // Left & Right Date Text (#E5EA3C)
  ctx.save();
  ctx.font = `bold ${19 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillStyle = '#E5EA3C';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(60 * S, 1005 * S);
  ctx.scale(0.88, 1);
  ctx.fillText(dateDash, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(579 * S, 1005 * S);
  ctx.scale(0.88, 1);
  ctx.fillText(dateDash, 0, 0);
  ctx.restore();
  ctx.restore();

  // Left dark green rounded disclaimer box
  roundedRect(ctx, 118 * S, 981 * S, 146 * S, 34 * S, 11 * S);
  ctx.fillStyle = '#3E6F0E';
  ctx.fill();
  ctx.lineWidth = 1.3 * S;
  ctx.strokeStyle = '#CCE077';
  ctx.stroke();

  ctx.save();
  ctx.translate(191 * S, 995 * S);
  ctx.scale(0.88, 1);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic 600 ${10 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('Please check the results with', 0, 0);
  ctx.fillText('relevent official Goverment', 0, 12.5 * S);
  ctx.restore();

  // Center Maroon/Red Time Badge (9 PM)
  roundedRect(ctx, 270 * S, 982 * S, 94 * S, 33 * S, 10 * S);
  ctx.fillStyle = '#8F160E';
  ctx.fill();
  ctx.lineWidth = 1.6 * S;
  ctx.strokeStyle = '#F8EA6B';
  ctx.stroke();

  const capsuleTime = formatTimeCapsule(drawInfo.time) || '9 PM';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FEF069';
  ctx.font = `bold ${24 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText(capsuleTime, 317 * S, 1007 * S);

  // Right dark green rounded TDS box
  roundedRect(ctx, 370 * S, 981 * S, 152 * S, 34 * S, 11 * S);
  ctx.fillStyle = '#3E6F0E';
  ctx.fill();
  ctx.lineWidth = 1.3 * S;
  ctx.strokeStyle = '#CCE077';
  ctx.stroke();

  ctx.save();
  ctx.translate(446 * S, 995 * S);
  ctx.scale(0.8, 1);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic 600 ${9.5 * S}px "Arial", "Helvetica", sans-serif`;
  ctx.fillText('TDS 2%u/s 194G shall be deducated on', 0, 0);
  ctx.fillText('seller price amount w.e.f. 1st October', 0, 12.5 * S);
  ctx.restore();
}

/**
 * Render the TRIPURA BUMPER LOTTERY ticket at crisp 2556x4096 resolution.
 */
export async function drawTicketToCanvas(
  drawInfo: DrawInfo,
  prizeNumbers: PrizeNumbers
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue even if document.fonts.ready fails
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = BASE_W * S;
  canvas.height = BASE_H * S;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawTopHeader(ctx, drawInfo);
  drawConsolationAndMiddlePrizes(ctx, drawInfo, prizeNumbers);
  drawMiddlePromoBanner(ctx, drawInfo);
  drawFifthPrizeAndFooter(ctx, drawInfo, prizeNumbers);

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
  const filename = `Tripura_Bumper_Lottery_Ticket_${dateStr}_${cleanTimeStr}.png`;

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
