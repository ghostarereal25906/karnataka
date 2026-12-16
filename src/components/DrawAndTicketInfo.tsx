import React from 'react';
import { Calendar, Clock, Ticket as TicketIcon } from 'lucide-react';
import { DrawInfo } from '../types/lottery';
import { formatDateDash } from '../utils/lotteryGenerator';

interface DrawAndTicketInfoProps {
  drawInfo: DrawInfo;
  setDrawInfo: React.Dispatch<React.SetStateAction<DrawInfo>>;
  validationErrors: {
    date?: string;
    time?: string;
    drawNumber?: string;
    firstPrizeWinner?: string;
  };
}

export const DrawAndTicketInfo: React.FC<DrawAndTicketInfoProps> = ({
  drawInfo,
  setDrawInfo,
  validationErrors,
}) => {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDrawInfo((prev) => ({ ...prev, date: e.target.value }));
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDrawInfo((prev) => ({ ...prev, time: e.target.value }));
  };

  const handleDrawNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 3);
    setDrawInfo((prev) => ({ ...prev, drawNumber: cleaned }));
  };

  const handleWinnerNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDrawInfo((prev) => ({ ...prev, firstPrizeWinner: e.target.value }));
  };

  const displayFormattedDate = formatDateDash(drawInfo.date) || 'DD-MM-YYYY';

  return (
    <div className="w-full max-w-xl mx-auto space-y-5">
      {/* SECTION 1: LOTTERY NUMBER GENERATOR / DRAW INFORMATION */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm text-slate-900">
        {/* Title */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center space-x-2 text-2xl sm:text-3xl font-black">
            <span>🎰</span>
            <span className="text-slate-900">
              KARNATAKA STATE LOTTERY
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Lottery Number Generator & Official Ticket Studio
          </p>
        </div>

        <div className="space-y-4">
          {/* Date Picker Row */}
          <div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center space-x-2 text-sm font-bold text-slate-700">
                <span className="p-1 rounded-lg bg-slate-200/80 text-slate-700">
                  <Calendar className="w-4 h-4" />
                </span>
                <span>Date:</span>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={drawInfo.date}
                  onChange={handleDateChange}
                  className="bg-white text-slate-900 font-semibold text-sm px-3 py-1.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-slate-400 cursor-pointer shadow-2xs"
                />
                <span className="text-xs font-mono font-bold px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
                  ({displayFormattedDate})
                </span>
              </div>
            </div>
            {validationErrors.date && (
              <p className="text-xs text-rose-600 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.date}
              </p>
            )}
          </div>

          {/* Time Selection Row */}
          <div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center space-x-2 text-sm font-bold text-slate-700">
                <span className="p-1 rounded-lg bg-slate-200/80 text-slate-700">
                  <Clock className="w-4 h-4" />
                </span>
                <span>Time:</span>
              </div>

              <div className="min-w-[160px]">
                <select
                  value={drawInfo.time}
                  onChange={handleTimeChange}
                  className="w-full bg-white text-slate-900 font-bold text-sm px-4 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-slate-400 cursor-pointer shadow-2xs"
                >
                  <option value="">-- Select Time --</option>
                  <option value="2:00 PM">2:00 PM (2 PM)</option>
                  <option value="9:00 PM">9:00 PM (9 PM)</option>
                </select>
              </div>
            </div>
            {validationErrors.time && (
              <p className="text-xs text-rose-600 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.time}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: TICKET INFORMATION */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm text-slate-900">
        <div className="flex items-center space-x-2 mb-5">
          <TicketIcon className="w-5 h-5 text-slate-700" />
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Ticket Information
          </h2>
        </div>

        <div className="space-y-4">
          {/* Draw Number (0-999) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-bold text-slate-700">
                Draw Number:
              </label>
              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                0–999
              </span>
            </div>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={drawInfo.drawNumber}
                onChange={handleDrawNumberChange}
                placeholder="Enter draw number (0-999)"
                className="w-full bg-slate-50 text-slate-900 font-mono text-center font-bold text-base sm:text-lg py-3 px-4 rounded-2xl outline-none border-2 border-slate-200 focus:bg-white focus:border-slate-500 shadow-inner placeholder-slate-400 transition-all"
              />
            </div>
            {validationErrors.drawNumber && (
              <p className="text-xs text-rose-600 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.drawNumber}
              </p>
            )}
          </div>

          {/* 1st Winner */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-bold text-slate-700">
                1st Prize Winner Number:
              </label>
              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                Manual Entry Only
              </span>
            </div>
            <div className="relative">
              <input
                type="text"
                value={drawInfo.firstPrizeWinner}
                onChange={handleWinnerNumberChange}
                placeholder="Enter winner number (e.g. 82A 44357)"
                className="w-full bg-slate-50 text-slate-900 font-mono text-center font-bold text-base sm:text-lg py-3 px-4 rounded-2xl outline-none border-2 border-slate-200 focus:bg-white focus:border-slate-500 shadow-inner placeholder-slate-400 transition-all"
              />
            </div>
            {validationErrors.firstPrizeWinner && (
              <p className="text-xs text-rose-600 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.firstPrizeWinner}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
