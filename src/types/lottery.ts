export interface DrawInfo {
  date: string; // YYYY-MM-DD
  time: string; // e.g. '1:00 PM', '2:00 PM', '6:00 PM', '8:00 PM', '9:00 PM' or ''
  drawNumber: string;
  firstPrizeWinner: string;
}

export interface PrizeNumbers {
  secondPrize: string[]; // 10 numbers (5x2)
  thirdPrize: string[];  // 10 numbers (5x2)
  fourthPrize: string[]; // 10 numbers (5x2)
  fifthPrize: string[];  // 100 numbers (10x10)
}

export type PrizeCategory = 'first' | 'second' | 'third' | 'fourth' | 'fifth';

export interface AdminUser {
  adminId: string;
  name: string;
  token: string;
}
