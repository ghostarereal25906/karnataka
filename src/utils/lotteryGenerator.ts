import { PrizeNumbers, DrawInfo } from '../types/lottery';

/**
 * Default draw information for new sessions - fields are empty as requested
 */
export const INITIAL_PDF_DRAW_INFO: DrawInfo = {
  date: new Date().toISOString().split('T')[0],
  time: '',
  drawNumber: '',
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
 * Exact initial prize numbers from user's authentic JPG ticket (Latest_page-0001_d318159d.jpg)
 */
export const INITIAL_PDF_PRIZE_NUMBERS: PrizeNumbers = {
  secondPrize: [
    '32694', '34487', '41913', '55244', '58362',
    '63533', '68048', '72095', '79045', '90445'
  ],
  thirdPrize: [
    '0147', '1349', '1703', '2113', '3526',
    '4030', '4796', '8100', '8666', '9710'
  ],
  fourthPrize: [
    '0347', '0598', '1209', '2856', '3084',
    '3172', '5317', '5551', '7791', '8459'
  ],
  fifthPrize: [
    // Column 1
    '0046', '0074', '0237', '0244', '0474', '0562', '0565', '0694', '0720', '0856',
    // Column 2
    '0975', '1028', '1118', '1143', '1294', '1530', '1575', '1675', '1705', '1781',
    // Column 3
    '1934', '1967', '2032', '2062', '2298', '2386', '2537', '2667', '2679', '2691',
    // Column 4
    '2847', '2848', '2915', '3083', '3239', '3405', '3481', '3545', '3570', '3625',
    // Column 5
    '3979', '4069', '4148', '4175', '4352', '4359', '4377', '4456', '4473', '4504',
    // Column 6
    '4514', '4649', '4760', '4792', '5030', '5052', '5139', '5179', '5268', '5511',
    // Column 7
    '5604', '5672', '5804', '5815', '5817', '5897', '6015', '6073', '6274', '6487',
    // Column 8
    '6538', '6751', '6796', '6837', '6902', '7001', '7031', '7047', '7526', '7534',
    // Column 9
    '7581', '7607', '7616', '7806', '7852', '7892', '7940', '7958', '8026', '8060',
    // Column 10
    '8072', '8085', '8373', '8499', '8554', '8747', '9504', '9709', '9821', '9826'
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
 * Generate N unique 5-digit numbers between 10000 and 99999
 */
export function generateUniqueRandom5DigitNumbers(count: number): string[] {
  const set = new Set<string>();

  while (set.size < count) {
    set.add(String(Math.floor(Math.random() * 90000) + 10000));
  }

  return Array.from(set);
}

/**
 * Generate the 100 numbers for the 5th prize.
 *
 * Mirrors the printed original: 100 distinct numbers drawn from 0000-9999 and
 * sorted ascending, so the grid reads down each column and continues in the
 * next one. Taking a plain random sample means the number of entries sharing a
 * leading digit (0xxx, 1xxx, ...) is never fixed - some get 13, some get 4.
 */
export function generate5thPrizeNumbers(): string[] {
  return generateUniqueRandomNumbers(100, 0, 9999).sort((a, b) => Number(a) - Number(b));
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
