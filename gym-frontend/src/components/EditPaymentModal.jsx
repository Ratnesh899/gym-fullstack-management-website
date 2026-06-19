import { useState, useEffect } from "react";
import { X, IndianRupee } from "lucide-react";
import { PAYMENT_STATUSES, PAYMENT_METHODS } from "../constants/status";
import toast from "react-hot-toast";

export default function EditPaymentModal({ payment, onClose, onSave }) {
  const [form, setForm] = useState({
    status: "",
    amount: "",
    paymentMethod: "",
    payerName: "",
    payerUpiId: "",
    upiTransactionId: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (payment) {
      setForm({
        status: payment.paymentStatus || "",
        amount: payment.amount || "",
        paymentMethod: payment.paymentMethod || "",
        payerName: payment.payerName || "",
        payerUpiId: payment.payerUpiId || "",
        upiTransactionId: payment.upiTransactionId || "",
        notes: payment.notes || "",
      });
    }
  }, [payment]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.status) {
      toast.error("Status is required");
      return;
    }
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error("Amount must be a positive number");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        status: form.status,
        amount: parseFloat(form.amount),
        paymentMethod: form.paymentMethod || undefined,
        payerName: form.payerName || undefined,
        payerUpiId: form.payerUpiId || undefined,
        upiTransactionId: form.upiTransactionId || undefined,
        notes: form.notes || undefined,
      });
    } catch {
      // error handled by parent
    } finally {
      setSaving(false);
    }
  };

  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-base-100 rounded-2xl w-full max-w-lg p-6 shadow-xl mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Edit Payment</h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm btn-square">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Status</span></label>
              <select value={form.status} onChange={(e) => handleChange("status", e.target.value)}
                className="select select-bordered select-sm">
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">{s}</option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Method</span></label>
              <select value={form.paymentMethod} onChange={(e) => handleChange("paymentMethod", e.target.value)}
                className="select select-bordered select-sm">
                <option value="">No change</option>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Amount</span></label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40">
                <IndianRupee size={16} />
              </span>
              <input value={form.amount} onChange={(e) => handleChange("amount", e.target.value)}
                type="number" step="0.01" min="1"
                className="input input-bordered w-full pl-9 input-sm" />
            </div>
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Payer Name</span></label>
            <input value={form.payerName} onChange={(e) => handleChange("payerName", e.target.value)}
              type="text" className="input input-bordered input-sm" placeholder="Payer name" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Payer UPI ID</span></label>
              <input value={form.payerUpiId} onChange={(e) => handleChange("payerUpiId", e.target.value)}
                type="text" className="input input-bordered input-sm" placeholder="Optional" />
            </div>

            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Transaction ID</span></label>
              <input value={form.upiTransactionId} onChange={(e) => handleChange("upiTransactionId", e.target.value)}
                type="text" className="input input-bordered input-sm" placeholder="Optional" />
            </div>
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Notes</span></label>
            <textarea value={form.notes} onChange={(e) => handleChange("notes", e.target.value)}
              className="textarea textarea-bordered textarea-sm" rows={2} placeholder="Admin notes" />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? <span className="loading loading-spinner loading-xs" /> : null}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
