import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;
        const style =
          toast.type === 'error'
            ? 'bg-rose-950 text-white border-rose-700'
            : toast.type === 'info'
            ? 'bg-slate-900 text-white border-slate-700'
            : 'bg-brand-900 text-white border-brand-600';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium transition-all ${style}`}
          >
            <Icon className="w-4 h-4 text-gold-400 shrink-0" />
            <span>{toast.title}</span>
          </div>
        );
      })}
    </div>
  );
};
