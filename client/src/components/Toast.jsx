import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] animate-fade-in"
    >
      <div
        className={`flex items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 shadow-elevated ${
          isError ? 'border-red-200' : 'border-[#008B74]/40'
        }`}
      >
        <div className="mt-0.5 shrink-0">
          {isError ? (
            <AlertCircle className="w-5 h-5 text-red-600" />
          ) : isInfo ? (
            <Info className="w-5 h-5 text-[#008B74]" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-[#008B74]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {toast.title && (
            <p className="font-heading text-sm font-bold text-[#12171A]">{toast.title}</p>
          )}
          <p className="text-xs sm:text-sm text-[#4A585D] leading-relaxed">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close notification"
          className="rounded-lg p-1 text-[#4A585D] hover:bg-[#EFF9F7] hover:text-[#12171A] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
