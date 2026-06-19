import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { membershipSchema } from "../../utils/validations";

export default function MembershipForm({ members = [], plans = [], onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(membershipSchema),
    defaultValues: { memberId: "", planId: "", endDate: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Member *</span></label>
        <select {...register("memberId")} className={`select select-bordered ${errors.memberId ? "select-error" : ""}`}>
          <option value="">Select member</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.firstName} {m.lastName} — {m.email}</option>
          ))}
        </select>
        {errors.memberId && <label className="label"><span className="label-text-alt text-error">{errors.memberId.message}</span></label>}
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Plan *</span></label>
        <select {...register("planId")} className={`select select-bordered ${errors.planId ? "select-error" : ""}`}>
          <option value="">Select plan</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.durationDays} days — ₹{p.price})</option>
          ))}
        </select>
        {errors.planId && <label className="label"><span className="label-text-alt text-error">{errors.planId.message}</span></label>}
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text font-medium">End Date <span className="text-base-content/40">(optional — auto-calculated)</span></span>
        </label>
        <input {...register("endDate")} type="date" className="input input-bordered" />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          Assign Membership
        </button>
      </div>
    </form>
  );
}
