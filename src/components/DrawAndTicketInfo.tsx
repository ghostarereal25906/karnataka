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
    const val = e.target.value as '2:00 PM' | '6:00 PM' | '9:00 PM';
    setDrawInfo((prev) => ({ ...prev, time: val }));
  };

  const handleDrawNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDrawInfo((prev) => ({ ...prev, drawNumber: e.target.value }));
  };

  const handleWinnerNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDrawInfo((prev) => ({ ...prev, firstPrizeWinner: e.target.value }));
  };

  const displayFormattedDate = formatDateDash(drawInfo.date) || 'DD-MM-YYYY';

  return (
    <div className="w-full max-w-xl mx-auto space-y-5">
      {/* SECTION 1: LOTTERY NUMBER GENERATOR / DRAW INFORMATION */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 sm:p-7 shadow-xl shadow-purple-950/40 text-white">
        {/* Title */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center space-x-2 text-2xl sm:text-3xl font-black">
            <span>🎰</span>
            <span className="bg-gradient-to-r from-white via-pink-100 to-purple-200 bg-clip-text text-transparent">
              North Sikkim State Lotteries
            </span>
          </div>
          <p className="text-xs sm:text-sm text-purple-200 font-medium mt-1">
            Lottery Number Generator & Official Ticket Studio
          </p>
        </div>

        <div className="space-y-4">
          {/* Date Picker Row */}
          <div>
            <div className="bg-white/15 border border-white/20 rounded-2xl p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center space-x-2 text-sm font-bold text-purple-100">
                <span className="p-1 rounded-lg bg-pink-500/20 text-pink-300">
                  <Calendar className="w-4 h-4" />
                </span>
                <span>Date:</span>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={drawInfo.date}
                  onChange={handleDateChange}
                  className="bg-white text-gray-900 font-semibold text-sm px-3 py-1.5 rounded-xl border border-purple-200 outline-none focus:ring-2 focus:ring-pink-400 cursor-pointer shadow-sm"
                />
                <span className="text-xs font-mono font-bold px-2.5 py-1.5 rounded-xl bg-purple-900/50 text-pink-200 border border-purple-700/50 whitespace-nowrap">
                  ({displayFormattedDate})
                </span>
              </div>
            </div>
            {validationErrors.date && (
              <p className="text-xs text-rose-300 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.date}
              </p>
            )}
          </div>

          {/* Time Selection Row */}
          <div>
            <div className="bg-white/15 border border-white/20 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center space-x-2 text-sm font-bold text-purple-100">
                <span className="p-1 rounded-lg bg-indigo-500/20 text-indigo-300">
                  <Clock className="w-4 h-4" />
                </span>
                <span>Time:</span>
              </div>

              <div className="min-w-[140px]">
                <select
                  value={drawInfo.time}
                  onChange={handleTimeChange}
                  className="w-full bg-white text-gray-900 font-bold text-sm px-4 py-2 rounded-xl border border-purple-200 outline-none focus:ring-2 focus:ring-pink-400 cursor-pointer shadow-sm"
                >
                  <option value="6:00 PM">6:00 PM (Official)</option>
                  <option value="2:00 PM">2:00 PM</option>
                  <option value="9:00 PM">9:00 PM</option>
                </select>
              </div>
            </div>
            {validationErrors.time && (
              <p className="text-xs text-rose-300 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.time}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: TICKET INFORMATION */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 sm:p-7 shadow-xl shadow-purple-950/40 text-white">
        <div className="flex items-center space-x-2 mb-5">
          <TicketIcon className="w-5 h-5 text-pink-400" />
          <h2 className="text-xl font-bold tracking-tight text-white">
            Ticket Information
          </h2>
        </div>

        <div className="space-y-4">
          {/* Draw Number */}
          <div>
            <label className="block text-sm font-bold text-purple-200 mb-1.5">
              Draw Number:
            </label>
            <div className="relative">
              <input
                type="text"
                value={drawInfo.drawNumber}
                onChange={handleDrawNumberChange}
                placeholder="Enter draw number (e.g. 57)"
                className="w-full bg-white text-purple-950 font-mono text-center font-bold text-base sm:text-lg py-3 px-4 rounded-2xl outline-none border-2 border-transparent focus:border-pink-500 shadow-inner placeholder-purple-300/80 transition-all"
              />
            </div>
            {validationErrors.drawNumber && (
              <p className="text-xs text-rose-300 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.drawNumber}
              </p>
            )}
          </div>

          {/* 1st Winner */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-bold text-purple-200">
                1st Prize Winner Number:
              </label>
              <span className="text-[11px] font-semibold text-pink-300 bg-pink-500/20 px-2 py-0.5 rounded-full border border-pink-500/30">
                Manual Entry Only
              </span>
            </div>
            <div className="relative">
              <input
                type="text"
                value={drawInfo.firstPrizeWinner}
                onChange={handleWinnerNumberChange}
                placeholder="Enter winner number (e.g. 86B 59289)"
                className="w-full bg-white text-purple-950 font-mono text-center font-bold text-base sm:text-lg py-3 px-4 rounded-2xl outline-none border-2 border-transparent focus:border-pink-500 shadow-inner placeholder-purple-300/80 transition-all"
              />
            </div>
            {validationErrors.firstPrizeWinner && (
              <p className="text-xs text-rose-300 font-semibold mt-1 pl-2">
                ⚠️ {validationErrors.firstPrizeWinner}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
