import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = "Delete", loading }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-base-100 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fade-in">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center">
            <AlertTriangle size={24} className="text-error" />
          </div>
          <h3 className="text-lg font-semibold">{title || "Confirm"}</h3>
          <p className="text-sm text-base-content/60">{message || "Are you sure?"}</p>
          <div className="flex gap-3 mt-2 w-full">
            <button onClick={onClose} className="btn btn-ghost flex-1" disabled={loading}>
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="btn btn-error flex-1"
              disabled={loading}
            >
              {loading ? <span className="loading loading-spinner loading-xs" /> : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
