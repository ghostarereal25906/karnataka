import { DrawInfo, PrizeNumbers } from '../types/lottery';

function formatPrizeRows(numbers: string[], columnsPerRow: number): string[] {
  const rows: string[] = [];
  for (let index = 0; index < numbers.length; index += columnsPerRow) {
    rows.push(numbers.slice(index, index + columnsPerRow).join('\t'));
  }
  return rows;
}

export function formatClipboardText(drawInfo: DrawInfo, prizeNumbers: PrizeNumbers): string {
  const sections: string[] = [];

  sections.push(
    ['2nd Prize number', ...formatPrizeRows(prizeNumbers.secondPrize, 5)].join('\n')
  );
  sections.push(
    ['3rd Prize number', ...formatPrizeRows(prizeNumbers.thirdPrize, 5)].join('\n')
  );
  sections.push(
    ['4th Prize number', ...formatPrizeRows(prizeNumbers.fourthPrize, 5)].join('\n')
  );

  // The 5th prize array is stored column-major (like the printed ticket grid),
  // so transpose it into ten spreadsheet rows of ten columns.
  const fifthRows: string[] = [];
  for (let row = 0; row < 10; row += 1) {
    const rowValues: string[] = [];
    for (let column = 0; column < 10; column += 1) {
      rowValues.push(prizeNumbers.fifthPrize[column * 10 + row] ?? '');
    }
    fifthRows.push(rowValues.join('\t'));
  }
  sections.push(['5th Prize number', ...fifthRows].join('\n'));

  return sections.join('\n\n');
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
