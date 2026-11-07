import React, { useState } from 'react';
import { DrawInfo, PrizeNumbers, PrizeCategory } from '../types/lottery';
import { formatDateShort, format4Digits } from '../utils/lotteryGenerator';
import { Lightbulb, Check } from 'lucide-react';

interface TicketPreviewProps {
  drawInfo: DrawInfo;
  prizeNumbers: PrizeNumbers;
  onUpdateNumber: (category: PrizeCategory, index: number, newValue: string) => void;
  onUpdateFirstPrize: (newValue: string) => void;
  onUpdateDrawNumber: (newValue: string) => void;
}

export const TicketPreview: React.FC<TicketPreviewProps> = ({
  drawInfo,
  prizeNumbers,
  onUpdateNumber,
  onUpdateFirstPrize,
  onUpdateDrawNumber,
}) => {
  // Editing state
  const [editingField, setEditingField] = useState<{
    category: PrizeCategory;
    index: number;
    value: string;
  } | null>(null);

  const [editingFirstPrize, setEditingFirstPrize] = useState(false);
  const [firstPrizeDraft, setFirstPrizeDraft] = useState('');

  const [editingDrawNo, setEditingDrawNo] = useState(false);
  const [drawNoDraft, setDrawNoDraft] = useState('');

  const dateShort = formatDateShort(drawInfo.date) || '03/11/26';
  const isDefaultDate = dateShort === '03/11/26';
  const isDefaultDrawNo = (drawInfo.drawNumber || '').trim() === '57';
  const is6PM = drawInfo.time === '6:00 PM';
  const timeNum = drawInfo.time.split(':')[0] || '2';
  const cleanTimeBottom = is6PM
    ? '6 PM'
    : drawInfo.time.includes('2:00')
    ? '2 PM'
    : '9 PM';

  const startEditNumber = (category: PrizeCategory, index: number, currentValue: string) => {
    setEditingField({
      category,
      index,
      value: currentValue,
    });
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingField) return;
    const clean = e.target.value.replace(/\D/g, '').slice(0, 5);
    setEditingField({ ...editingField, value: clean });
  };

  const saveEditedField = () => {
    if (!editingField) return;
    const finalValue = editingField.value.length <= 4
      ? format4Digits(editingField.value)
      : editingField.value;
    onUpdateNumber(editingField.category, editingField.index, finalValue);
    setEditingField(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEditedField();
    } else if (e.key === 'Escape') {
      setEditingField(null);
    }
  };

  const startEdit1stPrize = () => {
    setFirstPrizeDraft(drawInfo.firstPrizeWinner || '');
    setEditingFirstPrize(true);
  };

  const save1stPrize = () => {
    onUpdateFirstPrize(firstPrizeDraft);
    setEditingFirstPrize(false);
  };

  const startEditDrawNo = () => {
    setDrawNoDraft(drawInfo.drawNumber || '');
    setEditingDrawNo(true);
  };

  const saveDrawNo = () => {
    onUpdateDrawNumber(drawNoDraft);
    setEditingDrawNo(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3">
      {/* Dynamic Ticket Preview Container on EXACT Image */}
      <div className="relative w-full rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border-2 border-slate-900 bg-white select-none">
        {/* EXACT Background Template Image from user's authentic JPEG */}
        <img
          src="/assets/ticket_template_clean.png"
          alt="Official Lottery Ticket Base"
          className="w-full h-auto block"
        />

        {/* 1. Time Badge Top Right: Only active overlay if time is NOT default 6:00 PM */}
        {!is6PM && (
          <div
            style={{
              top: '4.0%',
              left: '85.5%',
              width: '11.0%',
              height: '7.0%',
            }}
            className="absolute flex items-center justify-center bg-transparent pointer-events-none text-[#dc2626] font-black leading-none"
          >
            <span className="text-2xl sm:text-5xl font-black font-serif">{timeNum}</span>
          </div>
        )}

        {/* 2. Draw Number (inside gold oval to the right of the vertical divider) */}
        <div
          onClick={() => !editingDrawNo && startEditDrawNo()}
          style={{
            top: '18.0%',
            left: '46.7%',
            width: '5.5%',
            height: '3.1%',
          }}
          className="absolute flex items-center justify-center cursor-pointer bg-transparent rounded"
          title="Click to edit Draw Number"
        >
          {editingDrawNo ? (
            <input
              type="text"
              value={drawNoDraft}
              onChange={(e) => setDrawNoDraft(e.target.value)}
              onBlur={saveDrawNo}
              onKeyDown={(e) => e.key === 'Enter' && saveDrawNo()}
              autoFocus
              className="w-full text-center bg-white/90 text-slate-950 font-bold text-xs sm:text-sm rounded outline-none shadow-xs"
            />
          ) : !isDefaultDrawNo ? (
            <span className="text-white font-black text-xs sm:text-base leading-none font-mono">
              {drawInfo.drawNumber || '57'}
            </span>
          ) : null}
        </div>

        {/* 3. Date Top (only overlays if changed from the authentic 03/11/26 on the image) */}
        {!isDefaultDate && (
          <div
            style={{
              top: '18.0%',
              left: '55.0%',
              width: '23.5%',
              height: '3.1%',
            }}
            className="absolute flex items-center justify-center pointer-events-none bg-transparent"
          >
            <span className="text-white font-black text-xs sm:text-lg tracking-wider font-mono">
              {dateShort}
            </span>
          </div>
        )}

        {/* 4. 1st Prize Winner Number (inside white scalloped badge) */}
        <div
          onClick={() => !editingFirstPrize && startEdit1stPrize()}
          style={{
            top: '22.3%',
            left: '45.5%',
            width: '33.5%',
            height: '3.8%',
          }}
          className="absolute flex items-center justify-center cursor-pointer bg-transparent rounded-lg"
          title="Click to edit 1st Prize Winner Number"
        >
          {editingFirstPrize ? (
            <div className="flex items-center space-x-1 w-full justify-center">
              <input
                type="text"
                value={firstPrizeDraft}
                onChange={(e) => setFirstPrizeDraft(e.target.value)}
                onBlur={save1stPrize}
                onKeyDown={(e) => e.key === 'Enter' && save1stPrize()}
                autoFocus
                className="w-full text-center bg-white text-[#dc2626] font-mono font-black text-sm sm:text-xl border border-red-500 rounded outline-none shadow-sm"
              />
              <button
                onClick={save1stPrize}
                className="p-1 bg-red-600 text-white rounded text-xs"
              >
                <Check className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <span
              style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}
              className="text-[#dc2626] font-black text-base sm:text-3xl tracking-wider leading-none"
            >
              {drawInfo.firstPrizeWinner || '86B 59289'}
            </span>
          )}
        </div>

        {/* 5. Cons. Prize line suffix (cleanly right next to 'Seller ₹ 500/-') */}
        <div
          style={{
            top: '30.8%',
            left: '54.8%',
            width: '8.5%',
            height: '2.4%',
            fontFamily: 'Impact, "Arial Black", Arial, sans-serif',
          }}
          className="absolute flex items-center justify-start pointer-events-none font-black text-[10px] sm:text-base text-black bg-transparent"
        >
          {(() => {
            const parts = (drawInfo.firstPrizeWinner || '').trim().split(' ');
            return parts.length > 1 ? parts[parts.length - 1] : parts[0] || '59289';
          })()}
        </div>

        {/* 6. 2nd Prize Numbers (10 numbers: 5 cols x 2 rows, authentic ink appearance) */}
        <div
          style={{
            top: '33.5%',
            left: '42.2%',
            width: '52.8%',
            height: '5.0%',
          }}
          className="absolute grid grid-cols-5 grid-rows-2 items-center text-center font-mono font-black text-[10px] sm:text-sm text-black bg-transparent"
        >
          {prizeNumbers.secondPrize.map((num, i) => {
            const isEditing =
              editingField?.category === 'second' && editingField.index === i;
            return (
              <div
                key={`2nd-${i}`}
                onClick={() => !isEditing && startEditNumber('second', i, num)}
                className="cursor-pointer bg-transparent rounded px-0.5"
                title="Click to edit 2nd prize number"
              >
                {isEditing ? (
                  <input
                    type="text"
                    value={editingField.value}
                    onChange={handleFieldChange}
                    onBlur={saveEditedField}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className="w-full text-center bg-white ring-1 ring-blue-500 outline-none font-mono font-black text-xs sm:text-sm rounded"
                  />
                ) : (
                  <span>{num}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* 7. 3rd Prize Numbers (10 numbers: 5 cols x 2 rows, authentic ink appearance) */}
        <div
          style={{
            top: '39.5%',
            left: '42.2%',
            width: '52.8%',
            height: '5.0%',
          }}
          className="absolute grid grid-cols-5 grid-rows-2 items-center text-center font-mono font-black text-[10px] sm:text-sm text-black bg-transparent"
        >
          {prizeNumbers.thirdPrize.map((num, i) => {
            const isEditing =
              editingField?.category === 'third' && editingField.index === i;
            return (
              <div
                key={`3rd-${i}`}
                onClick={() => !isEditing && startEditNumber('third', i, num)}
                className="cursor-pointer bg-transparent rounded px-0.5"
                title="Click to edit 3rd prize number"
              >
                {isEditing ? (
                  <input
                    type="text"
                    value={editingField.value}
                    onChange={handleFieldChange}
                    onBlur={saveEditedField}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className="w-full text-center bg-white ring-1 ring-blue-500 outline-none font-mono font-black text-xs sm:text-sm rounded"
                  />
                ) : (
                  <span>{num}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* 8. 4th Prize Numbers (10 numbers: 5 cols x 2 rows, authentic ink appearance) */}
        <div
          style={{
            top: '45.5%',
            left: '42.2%',
            width: '52.8%',
            height: '5.0%',
          }}
          className="absolute grid grid-cols-5 grid-rows-2 items-center text-center font-mono font-black text-[10px] sm:text-sm text-black bg-transparent"
        >
          {prizeNumbers.fourthPrize.map((num, i) => {
            const isEditing =
              editingField?.category === 'fourth' && editingField.index === i;
            return (
              <div
                key={`4th-${i}`}
                onClick={() => !isEditing && startEditNumber('fourth', i, num)}
                className="cursor-pointer bg-transparent rounded px-0.5"
                title="Click to edit 4th prize number"
              >
                {isEditing ? (
                  <input
                    type="text"
                    value={editingField.value}
                    onChange={handleFieldChange}
                    onBlur={saveEditedField}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className="w-full text-center bg-white ring-1 ring-blue-500 outline-none font-mono font-black text-xs sm:text-sm rounded"
                  />
                ) : (
                  <span>{num}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* 9. 5th Prize Numbers Table (100 numbers: 10 columns x 10 rows, authentic ink appearance) */}
        <div
          style={{
            top: '77.0%',
            left: '3.4%',
            width: '93.2%',
            height: '17.8%',
          }}
          className="absolute grid grid-flow-col grid-cols-10 grid-rows-10 items-center text-center font-mono font-black text-[8px] sm:text-[11px] leading-none text-black bg-transparent"
        >
          {prizeNumbers.fifthPrize.map((num, i) => {
            const isEditing =
              editingField?.category === 'fifth' && editingField.index === i;
            return (
              <div
                key={`5th-${i}`}
                onClick={() => !isEditing && startEditNumber('fifth', i, num)}
                className="cursor-pointer bg-transparent rounded-xs py-0.5"
                title={`5th Prize #${i + 1}. Click to edit.`}
              >
                {isEditing ? (
                  <input
                    type="text"
                    value={editingField.value}
                    onChange={handleFieldChange}
                    onBlur={saveEditedField}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className="w-full text-center bg-white ring-1 ring-blue-600 outline-none font-mono font-black text-[9px] sm:text-xs rounded"
                  />
                ) : (
                  <span>{num}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* 10. Bottom Banner Dates (only active if changed from authentic 03/11/26) */}
        {!isDefaultDate && (
          <>
            <div
              style={{
                top: '94.8%',
                left: '3.4%',
                width: '16.4%',
                height: '3.0%',
              }}
              className="absolute flex items-center justify-center font-black font-mono text-xs sm:text-base text-yellow-300 pointer-events-none bg-transparent"
            >
              {dateShort}
            </div>

            <div
              style={{
                top: '94.8%',
                left: '78.2%',
                width: '17.3%',
                height: '3.0%',
              }}
              className="absolute flex items-center justify-center font-black font-mono text-xs sm:text-base text-yellow-300 pointer-events-none bg-transparent"
            >
              {dateShort}
            </div>
          </>
        )}

        {/* Center Time (only active if changed from authentic 6 PM) */}
        {!is6PM && (
          <div
            style={{
              top: '94.8%',
              left: '41.9%',
              width: '12.5%',
              height: '3.0%',
            }}
            className="absolute flex items-center justify-center font-black text-xs sm:text-base text-blue-950 pointer-events-none bg-transparent"
          >
            {cleanTimeBottom}
          </div>
        )}
      </div>

      {/* Helpful Tip Notice under Ticket */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 text-center text-xs sm:text-sm text-purple-200 flex items-center justify-center space-x-2 shadow-md">
        <Lightbulb className="w-4 h-4 text-yellow-300 shrink-0" />
        <span>
          <strong className="text-white">Tip:</strong> Click on any number directly on the ticket image to edit it. You can type or paste.
        </span>
      </div>
    </div>
  );
};
