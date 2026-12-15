import { PrizeNumbers, DrawInfo } from '../types/lottery';

/**
 * Default draw information for new sessions - fields are empty as requested
 */
export const INITIAL_PDF_DRAW_INFO: DrawInfo = {
  date: new Date().toISOString().split('T')[0],
  time: '',
  drawNumber: 'TRP',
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
 * Exact initial prize numbers from user's uploaded TRIPURA BUMPER LOTTERY ticket image
 */
export const INITIAL_PDF_PRIZE_NUMBERS: PrizeNumbers = {
  secondPrize: [
    '00940', '12384', '32529', '32626', '42602',
    '50946', '68074', '77544', '80404', '98594'
  ],
  thirdPrize: [
    '0747', '1405', '2727', '3832', '4411',
    '6036', '7949', '8274', '8378', '9188'
  ],
  fourthPrize: [
    '1062', '1166', '3662', '3868', '3972',
    '5487', '6325', '7668', '8464', '9207'
  ],
  fifthPrize: [
    // Column 1 (0000-0999)
    '0056', '0131', '0299', '0390', '0407', '0599', '0634', '0727', '0805', '0969',
    // Column 2 (1000-1999)
    '1004', '1142', '1253', '1394', '1466', '1564', '1635', '1705', '1855', '1982',
    // Column 3 (2000-2999)
    '2053', '2151', '2207', '2374', '2475', '2520', '2652', '2704', '2805', '2978',
    // Column 4 (3000-3999)
    '3026', '3200', '3222', '3356', '3428', '3606', '3634', '3752', '3845', '3928',
    // Column 5 (4000-4999)
    '4054', '4150', '4204', '4395', '4470', '4530', '4671', '4781', '4890', '4947',
    // Column 6 (5000-5999)
    '5069', '5200', '5294', '5339', '5412', '5554', '5659', '5728', '5832', '5919',
    // Column 7 (6000-6999)
    '6006', '6150', '6289', '6383', '6412', '6574', '6631', '6721', '6849', '6945',
    // Column 8 (7000-7999)
    '7007', '7162', '7240', '7392', '7407', '7500', '7604', '7766', '7888', '7994',
    // Column 9 (8000-8999)
    '8026', '8158', '8199', '8363', '8496', '8513', '8688', '8704', '8875', '8938',
    // Column 10 (9000-9999)
    '9015', '9158', '9212', '9335', '9441', '9551', '9629', '9782', '9872', '9965'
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
 * Generate the 100 numbers for the 5th prize matching the Tripura Bumper Lottery pattern:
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
