import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorAlert({ message = "Something went wrong", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-error/10 flex items-center justify-center mb-4">
        <AlertCircle size={32} className="text-error" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold mb-1">Error</h3>
      <p className="text-sm text-base-content/50 max-w-xs mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-primary btn-sm">
          <RefreshCw size={16} />
          Try Again
        </button>
      )}
    </div>
  );
}
