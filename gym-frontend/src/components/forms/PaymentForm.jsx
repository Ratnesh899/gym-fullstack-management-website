import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PAYMENT_METHODS } from "../../constants/status";

const paymentSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
  planId: z.string().min(1, "Plan is required"),
  amount: z.string().min(1, "Amount is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  paymentStatus: z.string().min(1, "Status is required"),
  notes: z.string().optional().or(z.literal("")),
});

export default function PaymentForm({ members = [], plans = [], initial, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: initial || {
      memberId: "",
      planId: "",
      amount: "",
      paymentMethod: "",
      paymentStatus: "paid",
      notes: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Member *</span></label>
        <select {...register("memberId")} className={`select select-bordered ${errors.memberId ? "select-error" : ""}`}>
          <option value="">Select member</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
          ))}
        </select>
        {errors.memberId && <label className="label"><span className="label-text-alt text-error">{errors.memberId.message}</span></label>}
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Plan *</span></label>
        <select {...register("planId")} className={`select select-bordered ${errors.planId ? "select-error" : ""}`}>
          <option value="">Select plan</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>{p.name} — {p.durationDays} days</option>
          ))}
        </select>
        {errors.planId && <label className="label"><span className="label-text-alt text-error">{errors.planId.message}</span></label>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Amount *</span></label>
          <input {...register("amount")} type="number" step="0.01" className={`input input-bordered ${errors.amount ? "input-error" : ""}`} placeholder="1999" />
          {errors.amount && <label className="label"><span className="label-text-alt text-error">{errors.amount.message}</span></label>}
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Method *</span></label>
          <select {...register("paymentMethod")} className={`select select-bordered ${errors.paymentMethod ? "select-error" : ""}`}>
            <option value="">Select</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          {errors.paymentMethod && <label className="label"><span className="label-text-alt text-error">{errors.paymentMethod.message}</span></label>}
        </div>
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Status *</span></label>
        <select {...register("paymentStatus")} className={`select select-bordered ${errors.paymentStatus ? "select-error" : ""}`}>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        {errors.paymentStatus && <label className="label"><span className="label-text-alt text-error">{errors.paymentStatus.message}</span></label>}
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Notes</span></label>
        <textarea {...register("notes")} className="textarea textarea-bordered" rows={2} placeholder="Optional notes..." />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update Payment" : "Record Payment"}
        </button>
      </div>
    </form>
  );
}
