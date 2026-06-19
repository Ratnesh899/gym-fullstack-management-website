import { X, CheckCircle, Printer } from "lucide-react";
import { useEffect } from "react";
import { formatCurrency } from "../../utils/formatCurrency";

export default function PaymentSuccessModal({ isOpen, onClose, payment }) {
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

        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-success" />
        </div>

        <h3 className="text-lg font-bold mb-1">Payment Successful!</h3>
        <p className="text-sm text-base-content/50 mb-4">
          {payment?.memberName ? `${payment.memberName}'s ` : ""}payment has been processed.
        </p>

        <div className="bg-base-200/50 rounded-xl p-4 mb-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-base-content/50">Amount</span>
            <span className="font-bold text-lg text-primary">
              {formatCurrency(payment?.amount)}
            </span>
          </div>
          {payment?.transactionId && (
            <div className="flex justify-between">
              <span className="text-base-content/50">Transaction</span>
              <span className="font-mono text-xs">{payment.transactionId}</span>
            </div>
          )}
          {payment?.paymentMethod && (
            <div className="flex justify-between">
              <span className="text-base-content/50">Method</span>
              <span className="capitalize">{payment.paymentMethod}</span>
            </div>
          )}
        </div>

        <button onClick={onClose} className="btn btn-primary w-full">
          Done
        </button>
      </div>
    </div>
  );
}
