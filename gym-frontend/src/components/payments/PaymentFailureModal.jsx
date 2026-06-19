import { X, AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect } from "react";

export default function PaymentFailureModal({ isOpen, onClose, error, onRetry }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-base-100 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fade-in text-center">
        <button onClick={onClose} className="absolute top-4 right-4 btn btn-ghost btn-sm btn-square">
          <X size={18} />
        </button>

        <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={32} className="text-error" />
        </div>

        <h3 className="text-lg font-bold mb-1">Payment Failed</h3>
        <p className="text-sm text-base-content/50 mb-6">
          {error || "The payment could not be processed. Please try again."}
        </p>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn btn-ghost flex-1">Cancel</button>
          {onRetry && (
            <button onClick={onRetry} className="btn btn-primary flex-1">
              <RefreshCw size={16} />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
