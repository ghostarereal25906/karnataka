import { PrizeNumbers, DrawInfo } from '../types/lottery';

/**
 * Exact draw information extracted from user's provided PDF ticket (DN031126_bf68405c.pdf)
 */
export const INITIAL_PDF_DRAW_INFO: DrawInfo = {
  date: '2026-11-03',
  time: '6:00 PM',
  drawNumber: '57',
  firstPrizeWinner: '86B 59289',
};

/**
 * Exact initial prize numbers from user's provided PDF ticket (DN031126_bf68405c.pdf)
 */
export const INITIAL_PDF_PRIZE_NUMBERS: PrizeNumbers = {
  secondPrize: [
    '03909', '10765', '13964', '16203', '42717',
    '57504', '67457', '77551', '81954', '96903'
  ],
  thirdPrize: [
    '1016', '2224', '2489', '4832', '4906',
    '5979', '7415', '7535', '8681', '9797'
  ],
  fourthPrize: [
    '0820', '1177', '3426', '3436', '6200',
    '6941', '7129', '7184', '7508', '8194'
  ],
  fifthPrize: [
    // Column 1
    '0014', '0088', '0181', '0221', '0391', '0423', '0565', '0608', '0614', '0741',
    // Column 2
    '0757', '0848', '0890', '0959', '1054', '1272', '1536', '1636', '1687', '1784',
    // Column 3
    '1803', '1894', '2010', '2153', '2245', '2359', '2366', '2415', '2772', '2801',
    // Column 4
    '2907', '2994', '3111', '3322', '3529', '3579', '3696', '3858', '3944', '4370',
    // Column 5
    '4446', '4500', '4592', '4651', '4759', '5001', '5014', '5117', '5200', '5409',
    // Column 6
    '5564', '5651', '5868', '5914', '5961', '6035', '6042', '6130', '6190', '6373',
    // Column 7
    '6420', '6474', '6639', '6701', '6733', '6795', '6821', '6844', '6870', '6888',
    // Column 8
    '6977', '6991', '7053', '7179', '7213', '7509', '7678', '7715', '7744', '7762',
    // Column 9
    '7851', '7946', '7955', '7967', '7973', '8001', '8086', '8291', '8339', '8384',
    // Column 10
    '8418', '9208', '9229', '9250', '9279', '9291', '9350', '9518', '9667', '9871'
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
 * Generate 100 numbers for 5th prize according to the exact rule:
 * Group 1: 0000 - 0099
 * Group 2: 0100 - 0199
 * ...
 * Group 100: 9900 - 9999
 * Exactly ONE random number from each hundred-number range.
 */
export function generate5thPrizeNumbers(): string[] {
  const numbers: string[] = [];
  for (let group = 0; group < 100; group++) {
    const min = group * 100;
    const offset = Math.floor(Math.random() * 100);
    const val = min + offset;
    numbers.push(format4Digits(val));
  }
  return numbers;
}

/**
 * Generate all random numbers for 2nd, 3rd, 4th, and 5th prizes.
 * Notice: 1st Prize is NOT touched or generated here.
 */
export function generateAllPrizeNumbers(): PrizeNumbers {
  return {
    secondPrize: generateUniqueRandomNumbers(10),
    thirdPrize: generateUniqueRandomNumbers(10),
    fourthPrize: generateUniqueRandomNumbers(10),
    fifthPrize: generate5thPrizeNumbers(),
  };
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
