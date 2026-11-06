import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        let bg = 'bg-slate-900 border-slate-700 text-white';
        let Icon = Info;

        if (toast.type === 'success') {
          bg = 'bg-emerald-900/95 border-emerald-500/50 text-white shadow-emerald-950/50';
          Icon = CheckCircle2;
        } else if (toast.type === 'warning') {
          bg = 'bg-amber-900/95 border-amber-500/50 text-white shadow-amber-950/50';
          Icon = AlertTriangle;
        } else if (toast.type === 'error') {
          bg = 'bg-rose-900/95 border-rose-500/50 text-white shadow-rose-950/50';
          Icon = XCircle;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-2xl border backdrop-blur-md shadow-xl flex items-start space-x-3 transition-all duration-300 animate-slide-up ${bg}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5 text-current opacity-90" />
            <div className="flex-1 text-xs sm:text-sm">
              {toast.title && <div className="font-bold">{toast.title}</div>}
              <div className="font-medium opacity-90">{toast.message}</div>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-white/60 hover:text-white p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
