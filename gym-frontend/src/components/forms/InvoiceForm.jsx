import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";

const invoiceSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
  amount: z.string().min(1, "Amount is required"),
  dueDate: z.string().min(1, "Due date is required"),
  notes: z.string().optional().or(z.literal("")),
});

export default function InvoiceForm({ members = [], initial, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: initial || {
      memberId: "",
      amount: "",
      dueDate: format(new Date(Date.now() + 7 * 86400000), "yyyy-MM-dd"),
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

      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Amount *</span></label>
          <input {...register("amount")} type="number" step="0.01" className={`input input-bordered ${errors.amount ? "input-error" : ""}`} placeholder="1999" />
          {errors.amount && <label className="label"><span className="label-text-alt text-error">{errors.amount.message}</span></label>}
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Due Date *</span></label>
          <input {...register("dueDate")} type="date" className={`input input-bordered ${errors.dueDate ? "input-error" : ""}`} />
          {errors.dueDate && <label className="label"><span className="label-text-alt text-error">{errors.dueDate.message}</span></label>}
        </div>
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Notes</span></label>
        <textarea {...register("notes")} className="textarea textarea-bordered" rows={2} placeholder="Optional..." />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update Invoice" : "Generate Invoice"}
        </button>
      </div>
    </form>
  );
}
