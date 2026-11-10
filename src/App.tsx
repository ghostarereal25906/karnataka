/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { DrawAndTicketInfo } from './components/DrawAndTicketInfo';
import { TicketPreview } from './components/TicketPreview';
import { QuickEditView } from './components/QuickEditView';
import { ToastContainer, ToastMessage } from './components/Toast';
import { authService } from './services/authService';
import { DrawInfo, PrizeNumbers, PrizeCategory, AdminUser } from './types/lottery';
import {
  generateAllPrizeNumbers,
  INITIAL_PDF_DRAW_INFO,
  INITIAL_PDF_PRIZE_NUMBERS,
} from './utils/lotteryGenerator';
import { downloadTicketImage } from './utils/canvasTicketExporter';
import { Download, Dices } from 'lucide-react';

export default function App() {
  // Authentication State
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'create_ticket'>('home');

  // Draw Information State initialized from user's exact ticket image
  const [drawInfo, setDrawInfo] = useState<DrawInfo>(INITIAL_PDF_DRAW_INFO);

  // Prize Numbers State initialized with user's exact ticket image numbers
  const [prizeNumbers, setPrizeNumbers] = useState<PrizeNumbers>(INITIAL_PDF_PRIZE_NUMBERS);

  const [hasGenerated, setHasGenerated] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Validation Errors
  const [validationErrors, setValidationErrors] = useState<{
    date?: string;
    time?: string;
    drawNumber?: string;
    firstPrizeWinner?: string;
  }>({});

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: ToastMessage['type'], message: string, title?: string) => {
    const id = `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Check auth on mount
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setAuthChecked(true);
  }, []);

  const handleLoginSuccess = (authenticatedUser: AdminUser) => {
    setUser(authenticatedUser);
    setDrawInfo({
      date: new Date().toISOString().split('T')[0],
      time: '',
      drawNumber: '',
      firstPrizeWinner: '',
    });
    setHasGenerated(false);
    setValidationErrors({});
    addToast('success', `Welcome back, ${authenticatedUser.adminId}!`, 'Admin Signed In');
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setDrawInfo({
      date: new Date().toISOString().split('T')[0],
      time: '',
      drawNumber: '',
      firstPrizeWinner: '',
    });
    setHasGenerated(false);
    addToast('info', 'You have been logged out safely.', 'Signed Out');
  };

  // Synchronized state updater for numbers
  const handleUpdateNumber = (
    category: PrizeCategory,
    index: number,
    newValue: string
  ) => {
    setPrizeNumbers((prev) => {
      if (category === 'second') {
        const next = [...prev.secondPrize];
        next[index] = newValue;
        return { ...prev, secondPrize: next };
      }
      if (category === 'third') {
        const next = [...prev.thirdPrize];
        next[index] = newValue;
        return { ...prev, thirdPrize: next };
      }
      if (category === 'fourth') {
        const next = [...prev.fourthPrize];
        next[index] = newValue;
        return { ...prev, fourthPrize: next };
      }
      if (category === 'fifth') {
        const next = [...prev.fifthPrize];
        next[index] = newValue;
        return { ...prev, fifthPrize: next };
      }
      return prev;
    });
  };

  const handleUpdateFirstPrize = (newValue: string) => {
    setDrawInfo((prev) => ({
      ...prev,
      firstPrizeWinner: newValue,
    }));
  };

  const handleUpdateDrawNumber = (newValue: string) => {
    setDrawInfo((prev) => ({
      ...prev,
      drawNumber: newValue,
    }));
  };

  // Validate required inputs before actions
  const validateForm = (): boolean => {
    const errors: {
      date?: string;
      time?: string;
      drawNumber?: string;
      firstPrizeWinner?: string;
    } = {};

    if (!drawInfo.date) {
      errors.date = 'Draw date is required.';
    }
    if (!drawInfo.time) {
      errors.time = 'Draw time is required.';
    }
    if (!drawInfo.drawNumber.trim()) {
      errors.drawNumber = 'Draw number is required.';
    }
    if (!drawInfo.firstPrizeWinner.trim()) {
      errors.firstPrizeWinner = 'First prize winner number is required (manual entry).';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Generate random numbers for 2nd, 3rd, 4th, and 5th prizes ONLY
  const handleGenerateNumbers = () => {
    if (!validateForm()) {
      addToast(
        'error',
        'Please enter all required Draw and Ticket information before generating numbers.',
        'Validation Required'
      );
      return;
    }

    // Preserve the manually entered 1st prize winner number!
    const freshNumbers = generateAllPrizeNumbers();
    setPrizeNumbers(freshNumbers);
    setHasGenerated(true);

    addToast(
      'success',
      'Fresh random numbers entered for 2nd, 3rd, 4th, and 5th prizes (100 numbers across 100 hundred-ranges).',
      'Numbers Generated'
    );
  };

  // Download ticket image
  const handleDownloadTicket = async () => {
    if (!hasGenerated) {
      addToast(
        'warning',
        'Please generate random numbers first before downloading the ticket image.',
        'Ticket Incomplete'
      );
      return;
    }

    if (!validateForm()) {
      addToast(
        'error',
        'Cannot download ticket with missing draw or winner information.',
        'Missing Information'
      );
      return;
    }

    setIsDownloading(true);
    try {
      await downloadTicketImage(drawInfo, prizeNumbers);
      addToast(
        'success',
        `High-resolution official ticket image downloaded for ${drawInfo.time} draw!`,
        'Download Complete'
      );
    } catch (err) {
      console.error(err);
      addToast('error', 'Failed to generate ticket image file.', 'Export Error');
    } finally {
      setIsDownloading(false);
    }
  };

  if (!authChecked) {
    return null;
  }

  // If not authenticated, show login page
  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-purple-900 text-white font-sans selection:bg-pink-500 selection:text-white pb-16">
      {/* 1. APPLICATION HEADER */}
      <Header
        user={user}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* MAIN CONTAINER */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6 sm:space-y-7">
        {/* 2 & 3. LOTTERY NUMBER GENERATOR / DRAW & TICKET INFORMATION */}
        <section aria-label="Draw and Ticket Information">
          <DrawAndTicketInfo
            drawInfo={drawInfo}
            setDrawInfo={setDrawInfo}
            validationErrors={validationErrors}
          />
        </section>

        {/* 4 & 5. ACTION BUTTONS: GENERATE RANDOM NUMBERS & DOWNLOAD TICKET */}
        <section className="w-full max-w-xl mx-auto space-y-3.5">
          {/* Button 4: GENERATE RANDOM NUMBERS */}
          <button
            onClick={handleGenerateNumbers}
            className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 via-rose-500 to-pink-600 hover:from-orange-600 hover:to-pink-700 active:scale-[0.99] text-white font-black text-lg sm:text-xl rounded-2xl shadow-xl shadow-orange-500/30 transition-all flex items-center justify-center space-x-2.5 cursor-pointer uppercase tracking-wider"
          >
            <Dices className="w-6 h-6 animate-pulse" />
            <span>🎲 GENERATE RANDOM NUMBERS</span>
          </button>

          {/* Button 5: DOWNLOAD TICKET IMAGE */}
          <button
            onClick={handleDownloadTicket}
            disabled={isDownloading}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-600 hover:from-teal-600 hover:to-emerald-600 active:scale-[0.99] text-white font-black text-base sm:text-lg rounded-2xl shadow-lg shadow-teal-500/30 transition-all flex items-center justify-center space-x-2 cursor-pointer tracking-wide disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            <span>{isDownloading ? 'Generating High-Res Image...' : '📥 Download Ticket Image'}</span>
          </button>
        </section>

        {/* 6. GENERATED TICKET PREVIEW (ON EXACT TICKET IMAGE WITH DIRECT INLINE EDITING) */}
        <section aria-label="Generated Ticket Preview">
          {hasGenerated ? (
            <TicketPreview
              drawInfo={drawInfo}
              prizeNumbers={prizeNumbers}
              onUpdateNumber={handleUpdateNumber}
              onUpdateFirstPrize={handleUpdateFirstPrize}
              onUpdateDrawNumber={handleUpdateDrawNumber}
            />
          ) : (
            <div className="w-full max-w-2xl mx-auto bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 sm:p-12 text-center shadow-xl shadow-purple-950/40">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-pink-500/20 to-purple-600/30 border border-pink-400/30 flex items-center justify-center text-4xl mb-4">
                🎫
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white mb-2">
                Lottery Ticket Not Generated Yet
              </h3>
              <p className="text-sm sm:text-base text-purple-200 max-w-md mx-auto mb-6">
                Please enter the <strong>Draw Number</strong>, select <strong>Draw Time</strong>, enter the <strong>1st Prize Winner Number</strong>, and click <strong>🎲 GENERATE RANDOM NUMBERS</strong> above to produce and preview the official lottery ticket.
              </p>
              <div className="inline-flex items-center space-x-2 text-xs sm:text-sm font-semibold text-pink-300 bg-pink-500/10 border border-pink-500/20 px-4 py-2 rounded-full">
                <span>Waiting for required inputs</span>
              </div>
            </div>
          )}
        </section>

        {/* 7 & 8. QUICK EDIT VIEW & COPY ALL NUMBERS BUTTON */}
        {hasGenerated && (
          <section aria-label="Quick Edit View">
            <QuickEditView
              drawInfo={drawInfo}
              prizeNumbers={prizeNumbers}
              onUpdateNumber={handleUpdateNumber}
              onCopySuccess={() => {
                addToast(
                  'success',
                  'All draw and prize numbers copied in standard lottery format!',
                  'Copied to Clipboard'
                );
              }}
            />
          </section>
        )}
      </main>

      {/* Global Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
