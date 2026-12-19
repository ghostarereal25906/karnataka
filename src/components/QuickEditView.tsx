import React, { useState } from 'react';
import { PrizeNumbers, PrizeCategory, DrawInfo } from '../types/lottery';
import { formatClipboardText, formatClipboardHtml, copyToClipboard } from '../utils/clipboardHelper';
import { ClipboardCopy, Check, AlertCircle } from 'lucide-react';

interface QuickEditViewProps {
  drawInfo: DrawInfo;
  prizeNumbers: PrizeNumbers;
  onUpdateNumber: (category: PrizeCategory, index: number, newValue: string, commit?: boolean) => void;
  onCopySuccess: () => void;
}

export const QuickEditView: React.FC<QuickEditViewProps> = ({
  drawInfo,
  prizeNumbers,
  onUpdateNumber,
  onCopySuccess,
}) => {
  const [copying, setCopying] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // The 2nd prize carries 5-digit numbers, every other prize cell carries 4
  const digitCount = (category: PrizeCategory) => (category === 'second' ? 5 : 4);

  const handleInputChange = (
    category: PrizeCategory,
    index: number,
    value: string
  ) => {
    // Keep digits only, truncated to the category's digit count
    const cleaned = value.replace(/\D/g, '').slice(0, digitCount(category));
    onUpdateNumber(category, index, cleaned);
  };

  const handleBlur = (
    category: PrizeCategory,
    index: number,
    currentValue: string
  ) => {
    const digits = digitCount(category);
    // Empty cells stay empty; anything else is padded to a full number so the
    // row can be re-sorted into ascending order.
    const padded = currentValue.length > 0
      ? currentValue.replace(/\D/g, '').padStart(digits, '0').slice(-digits)
      : currentValue;
    onUpdateNumber(category, index, padded, true);
  };

  const handleCopyAll = async () => {
    setCopying(true);
    const text = formatClipboardText(drawInfo, prizeNumbers);
    const html = formatClipboardHtml(drawInfo, prizeNumbers);
    const success = await copyToClipboard(text, html);
    setCopying(false);

    if (success) {
      setCopyFeedback('All numbers copied to clipboard successfully!');
      onCopySuccess();
      setTimeout(() => setCopyFeedback(null), 3000);
    } else {
      setCopyFeedback('Unable to copy. Please allow clipboard permissions.');
      setTimeout(() => setCopyFeedback(null), 3000);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl p-5 sm:p-8 shadow-sm text-slate-900 border border-slate-200 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Quick Edit View
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          Changes made here instantly update the ticket preview and downloadable image.
          The 2nd, 3rd, 4th and 5th prize numbers are kept in ascending order, reading
          left to right and top to bottom.
        </p>
      </div>

      {/* 2nd Prize Numbers (5 columns x 2 rows) */}
      <div className="space-y-2">
        <h3 className="text-base sm:text-lg font-black text-red-600">
          2nd Prize Numbers (5 columns × 2 rows)
        </h3>
        <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
          {prizeNumbers.secondPrize.map((num, idx) => (
            <input
              key={`quick-2nd-${idx}`}
              type="text"
              value={num}
              maxLength={5}
              onChange={(e) => handleInputChange('second', idx, e.target.value)}
              onBlur={() => handleBlur('second', idx, num)}
              placeholder="00000"
              className="w-full py-2 px-1 text-center font-mono font-bold text-sm sm:text-base text-blue-700 bg-blue-50/50 hover:bg-blue-50/80 focus:bg-white rounded-lg border-2 border-blue-500 focus:border-blue-700 focus:ring-2 focus:ring-blue-300 outline-none transition-all shadow-xs"
              title={`2nd Prize #${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* 3rd Prize Numbers (5 columns x 2 rows) */}
      <div className="space-y-2">
        <h3 className="text-base sm:text-lg font-black text-emerald-600">
          3rd Prize Numbers (5 columns × 2 rows)
        </h3>
        <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
          {prizeNumbers.thirdPrize.map((num, idx) => (
            <input
              key={`quick-3rd-${idx}`}
              type="text"
              value={num}
              maxLength={4}
              onChange={(e) => handleInputChange('third', idx, e.target.value)}
              onBlur={() => handleBlur('third', idx, num)}
              placeholder="0000"
              className="w-full py-2 px-1 text-center font-mono font-bold text-sm sm:text-base text-blue-700 bg-blue-50/50 hover:bg-blue-50/80 focus:bg-white rounded-lg border-2 border-blue-500 focus:border-blue-700 focus:ring-2 focus:ring-blue-300 outline-none transition-all shadow-xs"
              title={`3rd Prize #${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* 4th Prize Numbers (5 columns x 2 rows) */}
      <div className="space-y-2">
        <h3 className="text-base sm:text-lg font-black text-indigo-600">
          4th Prize Numbers (5 columns × 2 rows)
        </h3>
        <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
          {prizeNumbers.fourthPrize.map((num, idx) => (
            <input
              key={`quick-4th-${idx}`}
              type="text"
              value={num}
              maxLength={4}
              onChange={(e) => handleInputChange('fourth', idx, e.target.value)}
              onBlur={() => handleBlur('fourth', idx, num)}
              placeholder="0000"
              className="w-full py-2 px-1 text-center font-mono font-bold text-sm sm:text-base text-blue-700 bg-blue-50/50 hover:bg-blue-50/80 focus:bg-white rounded-lg border-2 border-blue-500 focus:border-blue-700 focus:ring-2 focus:ring-blue-300 outline-none transition-all shadow-xs"
              title={`4th Prize #${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* 5th Prize Numbers (10 rows x 10 columns) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h3 className="text-base sm:text-lg font-black text-blue-600">
            5th Prize Numbers (10 columns × 10 rows, ascending by thousands)
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Total: 100 numbers
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          {/* Filled column-major so the grid reads exactly like the printed ticket */}
          <div
            className="grid gap-1 sm:gap-1.5 min-w-[500px]"
            style={{ gridTemplateRows: 'repeat(10, minmax(0, 1fr))', gridAutoFlow: 'column' }}
          >
            {prizeNumbers.fifthPrize.map((num, idx) => (
              <input
                key={`quick-5th-${idx}`}
                type="text"
                value={num}
                maxLength={4}
                onChange={(e) => handleInputChange('fifth', idx, e.target.value)}
                onBlur={() => handleBlur('fifth', idx, num)}
                placeholder="0000"
                className="w-full py-1.5 px-0.5 text-center font-mono font-bold text-xs sm:text-sm text-blue-800 bg-blue-50/40 hover:bg-blue-50 focus:bg-white rounded-md border border-blue-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-400 outline-none transition-all shadow-2xs"
                title={`5th Prize #${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Copy Feedback Toast */}
      {copyFeedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm font-semibold flex items-center space-x-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{copyFeedback}</span>
        </div>
      )}

      {/* COPY ALL NUMBERS BUTTON */}
      <div className="pt-2">
        <button
          onClick={handleCopyAll}
          disabled={copying}
          className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-extrabold text-base sm:text-lg rounded-2xl shadow-lg shadow-emerald-700/30 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
        >
          <ClipboardCopy className="w-5 h-5" />
          <span>{copying ? 'Copying...' : '📋 Copy All Numbers'}</span>
        </button>
      </div>
    </div>
  );
};
