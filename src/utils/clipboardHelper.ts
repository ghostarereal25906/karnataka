import { DrawInfo, PrizeNumbers } from '../types/lottery';

type ClipboardRow = string[];

function formatPrizeRows(numbers: string[], columnsPerRow: number): ClipboardRow[] {
  const rows: ClipboardRow[] = [];
  for (let index = 0; index < numbers.length; index += columnsPerRow) {
    rows.push(numbers.slice(index, index + columnsPerRow));
  }
  return rows;
}

function buildClipboardRows(prizeNumbers: PrizeNumbers): ClipboardRow[] {
  const sections: ClipboardRow[][] = [
    [['2nd Prize number'], ...formatPrizeRows(prizeNumbers.secondPrize, 5)],
    [['3rd Prize number'], ...formatPrizeRows(prizeNumbers.thirdPrize, 5)],
    [['4th Prize number'], ...formatPrizeRows(prizeNumbers.fourthPrize, 5)],
  ];

  // The 5th prize array is stored column-major (like the printed ticket grid),
  // so transpose it into ten spreadsheet rows of ten columns.
  const fifthRows: ClipboardRow[] = [];
  for (let row = 0; row < 10; row += 1) {
    const rowValues: string[] = [];
    for (let column = 0; column < 10; column += 1) {
      rowValues.push(prizeNumbers.fifthPrize[column * 10 + row] ?? '');
    }
    fifthRows.push(rowValues);
  }
  sections.push([['5th Prize number'], ...fifthRows]);

  const rows: ClipboardRow[] = [];
  sections.forEach((section, index) => {
    if (index > 0) rows.push([]);
    rows.push(...section);
  });
  return rows;
}

export function formatClipboardText(drawInfo: DrawInfo, prizeNumbers: PrizeNumbers): string {
  return buildClipboardRows(prizeNumbers)
    .map((row) => row.join('\t'))
    .join('\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Plain text loses leading zeros when Excel converts "0056" to a number.
 * Supplying an HTML table with text-formatted cells makes Excel keep the
 * exact string, while the plain-text fallback stays clean without formulas.
 */
export function formatClipboardHtml(drawInfo: DrawInfo, prizeNumbers: PrizeNumbers): string {
  const tableRows = buildClipboardRows(prizeNumbers)
    .map((row) => {
      if (row.length === 0) return '<tr><td></td></tr>';
      if (row.length === 1) return `<tr><td>${escapeHtml(row[0])}</td></tr>`;
      const cells = row
        .map((value) => `<td style="mso-number-format:'\\@'">${escapeHtml(value)}</td>`)
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  return (
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
    'xmlns:x="urn:schemas-microsoft-com:office:excel" ' +
    'xmlns="http://www.w3.org/TR/REC-html40">' +
    '<head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"></head>' +
    `<body><table>${tableRows}</table></body></html>`
  );
}

function copyWithExecCommand(text: string, html?: string): boolean {
  const onCopy = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData('text/plain', text);
    if (html) event.clipboardData.setData('text/html', html);
    event.preventDefault();
  };

  document.addEventListener('copy', onCopy);
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  textArea.style.top = '-999999px';
  document.body.appendChild(textArea);

  try {
    textArea.focus();
    textArea.select();
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textArea);
    document.removeEventListener('copy', onCopy);
  }
}

export async function copyToClipboard(text: string, html?: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      if (html && typeof ClipboardItem !== 'undefined') {
        try {
          const plainBlob = new Blob([text], { type: 'text/plain' });
          const htmlBlob = new Blob([html], { type: 'text/html' });
          await navigator.clipboard.write([
            new ClipboardItem({
              'text/plain': plainBlob,
              'text/html': htmlBlob,
            }),
          ]);
          return true;
        } catch (err) {
          console.warn('Rich clipboard write failed, using fallback copy', err);
        }
      } else if (!html) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    }

    return copyWithExecCommand(text, html);
  } catch (err) {
    console.error('Failed to copy to clipboard', err);
    return false;
  }
}
