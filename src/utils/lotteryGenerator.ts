import { PrizeNumbers, DrawInfo } from '../types/lottery';

/**
 * Default draw information for new sessions - fields are empty as requested
 */
export const INITIAL_PDF_DRAW_INFO: DrawInfo = {
  date: new Date().toISOString().split('T')[0],
  time: '',
  drawNumber: '156',
  firstPrizeWinner: '',
};

/**
 * Extract the hour number from a time string like '6:00 PM' -> '6', '1:00 PM' -> '1', etc.
 */
export function extractHourNumber(timeStr: string): string {
  if (!timeStr) return '';
  const match = timeStr.match(/^(\d{1,2})/);
  return match ? match[1] : '';
}

/**
 * Format time for display in the bottom yellow capsule like '6:00 PM' -> '6 PM'
 */
export function formatTimeCapsule(timeStr: string): string {
  if (!timeStr) return '';
  return timeStr.replace(':00', '').trim();
}

/**
 * Exact initial prize numbers from the official KARNATAKA STATE LOTTERY ticket
 */
export const INITIAL_PDF_PRIZE_NUMBERS: PrizeNumbers = {
  secondPrize: [
    '19252', '32508', '52755', '61073', '70252',
    '82835', '89053', '89960', '90613', '98088'
  ],
  thirdPrize: [
    '0725', '0878', '1302', '1735', '4337',
    '5619', '5639', '6621', '7466', '8160'
  ],
  fourthPrize: [
    '0260', '0540', '3354', '7030', '7072',
    '7120', '7326', '7366', '8209', '9701'
  ],
  fifthPrize: [
    // Column 1 (0000-0999)
    '0050', '0149', '0152', '0167', '0407', '0408', '0410', '0429', '0579', '0583',
    // Column 2 (1000-1999)
    '1002', '1132', '1208', '1244', '1299', '1461', '1589', '1850', '1861', '1869',
    // Column 3 (2000-2999)
    '2085', '2104', '2255', '2288', '2370', '2410', '2752', '2835', '2907', '2944',
    // Column 4 (3000-3999)
    '3016', '3056', '3156', '3440', '3554', '3681', '3694', '3802', '3878', '3963',
    // Column 5 (4000-4999)
    '4000', '4253', '4604', '4622', '4658', '4805', '4862', '4874', '4909', '4923',
    // Column 6 (5000-5999)
    '5033', '5077', '5138', '5154', '5244', '5558', '5571', '5613', '5822', '5928',
    // Column 7 (6000-6999)
    '6073', '6131', '6168', '6174', '6516', '6556', '6567', '6749', '6859', '6973',
    // Column 8 (7000-7999)
    '7065', '7166', '7342', '7343', '7345', '7348', '7355', '7406', '7430', '7621',
    // Column 9 (8000-8999)
    '8210', '8332', '8337', '8454', '8471', '8488', '8519', '8661', '8827', '8871',
    // Column 10 (9000-9999)
    '9033', '9243', '9267', '9445', '9639', '9667', '9766', '9836', '9930', '9986'
  ]
};

/**
 * Format a number to exactly 4 digits with leading zeros (e.g., 42 -> "0042")
 */
export function format4Digits(num: number | string): string {
  const str = String(num).replace(/\D/g, '');
  return str.padStart(4, '0').slice(-4);
}

/**
 * Format a number to 4 or 5 digits
 */
export function formatFlexibleDigits(num: number | string, minDigits = 4): string {
  const str = String(num).replace(/\D/g, '');
  return str.padStart(minDigits, '0').slice(-5);
}

/**
 * Generate N unique 4-digit numbers between 0000 and 9999
 */
export function generateUniqueRandomNumbers(count: number, min = 0, max = 9999): string[] {
  const set = new Set<string>();
  const rangeSize = max - min + 1;
  const actualCount = Math.min(count, rangeSize);

  while (set.size < actualCount) {
    const rand = Math.floor(Math.random() * rangeSize) + min;
    set.add(format4Digits(rand));
  }

  return Array.from(set);
}

/**
 * Generate N unique 5-digit numbers between 00000 and 99999 (zero-padded, e.g. 00940)
 */
export function generateUniqueRandom5DigitNumbers(count: number): string[] {
  const set = new Set<string>();

  while (set.size < count) {
    set.add(String(Math.floor(Math.random() * 100000)).padStart(5, '0'));
  }

  return Array.from(set);
}

/**
 * Generate the 100 numbers for the 5th prize matching the Karnataka State Lottery pattern:
 * - 10 columns (0..9), 10 rows per column
 * - Column c contains 10 unique 4-digit numbers in [c*1000, c*1000 + 999], sorted ascending
 * - Within each column, numbers progress across hundreds (c0xx..c9xx) with slight natural variation
 */
export function generate5thPrizeNumbers(): string[] {
  const allNumbers: string[] = [];

  for (let col = 0; col < 10; col++) {
    const colBase = col * 1000;
    const colSet = new Set<number>();

    for (let row = 0; row < 10; row++) {
      // Primarily draw from the matching hundred-bucket (col*1000 + row*100 .. +99),
      // with occasional adjacent-bucket spillover (like 3200/3222 or 8158/8199)
      let bucket = row;
      if (Math.random() < 0.12) {
        const shift = Math.random() < 0.5 ? -1 : 1;
        bucket = Math.max(0, Math.min(9, row + shift));
      }

      let candidate = colBase + bucket * 100 + Math.floor(Math.random() * 100);
      let attempts = 0;
      while (colSet.has(candidate) && attempts < 200) {
        candidate = colBase + Math.floor(Math.random() * 1000);
        attempts++;
      }
      if (colSet.has(candidate)) {
        for (let n = colBase; n < colBase + 1000; n++) {
          if (!colSet.has(n)) {
            candidate = n;
            break;
          }
        }
      }
      colSet.add(candidate);
    }

    const sortedCol = Array.from(colSet)
      .sort((a, b) => a - b)
      .map((n) => format4Digits(n));
    allNumbers.push(...sortedCol);
  }

  return allNumbers;
}

/**
 * Sort one prize row ascending. A row only reorders once every cell holds a
 * complete number, so a half-typed entry never jumps to another position.
 */
function sortOrderRow(values: string[], digits: number): string[] {
  const complete = new RegExp(`^\\d{${digits}}$`);
  if (!values.every((value) => complete.test(value))) return values;
  return [...values].sort((a, b) => Number(a) - Number(b));
}

/**
 * Normalise every prize row into ascending order.
 * The 2nd/3rd/4th grids are drawn row-major and the 5th grid column-major, so
 * sorting the arrays gives ascending order left-to-right and top-to-bottom.
 */
export function sortPrizeNumbers(numbers: PrizeNumbers): PrizeNumbers {
  return {
    ...numbers,
    secondPrize: sortOrderRow(numbers.secondPrize, 5),
    thirdPrize: sortOrderRow(numbers.thirdPrize, 4),
    fourthPrize: sortOrderRow(numbers.fourthPrize, 4),
    fifthPrize: sortOrderRow(numbers.fifthPrize, 4),
  };
}

/**
 * Generate all random numbers for 2nd, 3rd, 4th, and 5th prizes.
 * Notice: 1st Prize is NOT touched or generated here.
 */
export function generateAllPrizeNumbers(): PrizeNumbers {
  return sortPrizeNumbers({
    secondPrize: generateUniqueRandom5DigitNumbers(10),
    thirdPrize: generateUniqueRandomNumbers(10),
    fourthPrize: generateUniqueRandomNumbers(10),
    fifthPrize: generate5thPrizeNumbers(),
  });
}

/**
 * Format date string (YYYY-MM-DD) to DD/MM/YY
 */
export function formatDateShort(isoDateStr: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    const shortYear = year.slice(-2);
    return `${day}/${month}/${shortYear}`;
  }
  return isoDateStr;
}

/**
 * Format date string (YYYY-MM-DD) to DD/MM/YYYY
 */
export function formatDateDisplay(isoDateStr: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return isoDateStr;
}

/**
 * Format date string (YYYY-MM-DD) to DD-MM-YYYY
 */
export function formatDateDash(isoDateStr: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  }
  return isoDateStr;
}

/**
 * Validate a 4 or 5 digit number entry
 */
export function isValid4Digit(value: string): boolean {
  return /^\d{4,5}$/.test(value);
}

/**
 * Validate 1st prize winner number (e.g. 86B 59289 or 5896227)
 */
export function isValid1stPrize(value: string): boolean {
  return value.trim().length >= 3;
}
