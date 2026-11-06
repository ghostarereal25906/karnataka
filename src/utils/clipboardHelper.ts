import { DrawInfo, PrizeNumbers } from '../types/lottery';
import { formatDateDisplay } from './lotteryGenerator';

export function formatClipboardText(drawInfo: DrawInfo, prizeNumbers: PrizeNumbers): string {
  const lines: string[] = [];

  lines.push('NORTH SIKKIM STATE LOTTERIES');
  lines.push('DRAW INFORMATION');
  lines.push(`Date: ${formatDateDisplay(drawInfo.date)}`);
  lines.push(`Time: ${drawInfo.time}`);
  lines.push(`Draw Number: ${drawInfo.drawNumber || 'N/A'}`);
  lines.push('');

  lines.push('1ST PRIZE');
  lines.push(`Winner Number: ${drawInfo.firstPrizeWinner || 'N/A'}`);
  lines.push('');

  lines.push('2ND PRIZE');
  prizeNumbers.secondPrize.forEach((num, idx) => {
    lines.push(`Number ${idx + 1}: ${num}`);
  });
  lines.push('');

  lines.push('3RD PRIZE');
  prizeNumbers.thirdPrize.forEach((num, idx) => {
    lines.push(`Number ${idx + 1}: ${num}`);
  });
  lines.push('');

  lines.push('4TH PRIZE');
  prizeNumbers.fourthPrize.forEach((num, idx) => {
    lines.push(`Number ${idx + 1}: ${num}`);
  });
  lines.push('');

  lines.push('5TH PRIZE');
  prizeNumbers.fifthPrize.forEach((num, idx) => {
    lines.push(`Number ${idx + 1}: ${num}`);
  });

  return lines.join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for non-secure context or older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (err) {
    console.error('Failed to copy to clipboard', err);
    return false;
  }
}
