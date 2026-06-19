import { useState } from "react";
import { X, IndianRupee, CheckCircle2, User, Hash, FileText } from "lucide-react";
import { PAYMENT_METHODS } from "../constants/status";
import toast from "react-hot-toast";

export default function MarkPaidModal({ payment, onClose, onConfirm }) {
  const [form, setForm] = useState({
    paymentMethod: "cash",
    amount: payment?.amount || "",
    payerName: payment?.payerName || "",
    transactionId: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.paymentMethod) {
      toast.error("Payment method is required");
      return;
    }
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error("Amount must be a positive number");
      return;
    }
    setSaving(true);
    try {
      await onConfirm({
        paymentMethod: form.paymentMethod,
        amount: parseFloat(form.amount),
        payerName: form.payerName || undefined,
        transactionId: form.transactionId || undefined,
        notes: form.notes || undefined,
      });
    } catch {
      // handled by parent
    } finally {
      setSaving(false);
    }
  };

  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-base-100 rounded-2xl w-full max-w-lg p-6 shadow-xl mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="text-success" size={22} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Mark as Paid</h3>
              <p className="text-sm text-base-content/60">
                Confirm that this payment has been received
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Payment Method</span></label>
              <select value={form.paymentMethod} onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                className="select select-bordered select-sm">
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Amount</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40">
                  <IndianRupee size={16} />
                </span>
                <input value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  type="number" step="0.01" min="1"
                  className="input input-bordered w-full pl-9 input-sm" />
              </div>
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium flex items-center gap-1">
                <User size={14} /> Payer Name
              </span>
            </label>
            <input value={form.payerName} onChange={(e) => setForm((p) => ({ ...p, payerName: e.target.value }))}
              type="text" className="input input-bordered input-sm" placeholder="e.g. Rahul Sharma" />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium flex items-center gap-1">
                <Hash size={14} /> Transaction ID <span className="text-xs text-base-content/40 font-normal">(optional)</span>
              </span>
            </label>
            <input value={form.transactionId} onChange={(e) => setForm((p) => ({ ...p, transactionId: e.target.value }))}
              type="text" className="input input-bordered input-sm" placeholder="TXN ID / Reference" />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium flex items-center gap-1">
                <FileText size={14} /> Notes <span className="text-xs text-base-content/40 font-normal">(optional)</span>
              </span>
            </label>
            <textarea value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              className="textarea textarea-bordered textarea-sm" rows={2} placeholder="e.g. Paid at reception" />
          </div>

          <div className="bg-base-200 rounded-xl p-3 text-sm">
            <p className="font-medium">Summary</p>
            <p className="text-base-content/60 mt-1">
              Marking payment of <strong>₹{Number(form.amount || payment.amount).toLocaleString()}</strong> as paid via <strong className="capitalize">{form.paymentMethod}</strong>.
              {form.payerName ? <span> Payer: <strong>{form.payerName}</strong></span> : ""}
            </p>
            <p className="text-xs text-base-content/40 mt-1">
              This will create an invoice and activate membership if a plan is linked.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Cancel</button>
            <button type="submit" className="btn btn-success btn-sm" disabled={saving}>
              {saving ? <span className="loading loading-spinner loading-xs" /> : <CheckCircle2 size={16} />}
              Confirm Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
