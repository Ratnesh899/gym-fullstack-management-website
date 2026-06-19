import { X, Printer, Download } from "lucide-react";
import { useEffect } from "react";
import { formatDate } from "../../utils/helpers";
import { formatCurrency } from "../../utils/formatCurrency";

export default function ReceiptModal({ isOpen, onClose, payment }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen || !payment) return null;

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-base-100 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-fade-in print:shadow-none print:rounded-none">
        <div className="flex items-center justify-between p-5 border-b border-base-200 print:hidden">
          <h2 className="text-lg font-semibold">Payment Receipt</h2>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="text-center border-b border-base-200 pb-4">
            <h3 className="font-bold text-xl">FitFlow Gym</h3>
            <p className="text-sm text-base-content/50">Payment Receipt</p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-base-content/50">Receipt No.</span>
              <span className="font-medium">{payment.transactionId || payment.id?.slice(0, 8) || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Date</span>
              <span>{formatDate(payment.paymentDate || payment.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Member</span>
              <span className="font-medium">{payment.memberName || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Plan</span>
              <span>{payment.planName || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Payment Method</span>
              <span className="capitalize">{payment.paymentMethod || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/50">Status</span>
              <span className={`badge badge-sm ${
                payment.paymentStatus === "paid" || payment.status === "paid"
                  ? "badge-success" : "badge-warning"
              }`}>
                {payment.paymentStatus || payment.status}
              </span>
            </div>
          </div>

          <div className="border-t border-base-200 pt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Amount Paid</span>
              <span className="text-primary">{formatCurrency(payment.amount)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-5 border-t border-base-200 print:hidden">
          <button onClick={handlePrint} className="btn btn-outline btn-sm flex-1">
            <Printer size={16} />
            Print
          </button>
          <button onClick={onClose} className="btn btn-primary btn-sm flex-1">
            <Download size={16} />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
