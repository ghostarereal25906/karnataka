import React, { useRef, useEffect, useState } from 'react';
import { DrawInfo, PrizeNumbers, PrizeCategory } from '../types/lottery';
import { drawTicketToCanvas } from '../utils/canvasTicketExporter';
import { Lightbulb, Loader2 } from 'lucide-react';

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
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendering, setIsRendering] = useState(true);

  // Re-draw canvas whenever drawInfo or prizeNumbers change
  useEffect(() => {
    let isMounted = true;
    setIsRendering(true);

    drawTicketToCanvas(drawInfo, prizeNumbers)
      .then((renderedCanvas) => {
        if (!isMounted || !canvasRef.current) return;
        const targetCanvas = canvasRef.current;
        targetCanvas.width = renderedCanvas.width;
        targetCanvas.height = renderedCanvas.height;

        const ctx = targetCanvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
          ctx.drawImage(renderedCanvas, 0, 0);
        }
        setIsRendering(false);
      })
      .catch((err) => {
        console.error('Failed to render preview canvas:', err);
        if (isMounted) setIsRendering(false);
      });

    return () => {
      isMounted = false;
    };
  }, [drawInfo, prizeNumbers]);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3">
      {/* Dynamic Ticket Canvas Container */}
      <div className="relative w-full rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border-2 border-slate-900 bg-white select-none">
        {/* Loading Spinner Overlay during font decoding or first render */}
        {isRendering && (
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-10">
            <div className="bg-purple-900/90 text-white px-4 py-2.5 rounded-2xl flex items-center space-x-2 text-sm font-bold shadow-lg border border-purple-500/30">
              <Loader2 className="w-5 h-5 animate-spin text-pink-400" />
              <span>Rendering Official Ticket...</span>
            </div>
          </div>
        )}

        {/* Real 2232x3061 Canvas: 100% proportional vector-quality scaling */}
        <canvas
          ref={canvasRef}
          width={2232}
          height={3061}
          className="w-full h-auto block select-none"
        />
      </div>

      {/* Helpful Tip Notice under Ticket */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 text-center text-xs sm:text-sm text-purple-200 flex items-center justify-center space-x-2 shadow-md">
        <Lightbulb className="w-4 h-4 text-yellow-300 shrink-0" />
        <span>
          <strong className="text-white">Tip:</strong> Use the <strong>Quick Edit</strong> section below to customize or adjust any individual prize number instantly.
        </span>
      </div>
    </div>
  );
};
