import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const memberMembershipSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
  planId: z.string().min(1, "Plan is required"),
  startDate: z.string().optional().or(z.literal("")),
  endDate: z.string().optional().or(z.literal("")),
});

export default function MemberMembershipForm({ members = [], plans = [], initial, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberMembershipSchema),
    defaultValues: initial || { memberId: "", planId: "", startDate: "", endDate: "" },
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
            <option key={p.id} value={p.id}>{p.name} ({p.durationDays} days)</option>
          ))}
        </select>
        {errors.planId && <label className="label"><span className="label-text-alt text-error">{errors.planId.message}</span></label>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Start Date</span></label>
          <input {...register("startDate")} type="date" className="input input-bordered" />
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">End Date</span></label>
          <input {...register("endDate")} type="date" className="input input-bordered" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update" : "Assign"}
        </button>
      </div>
    </form>
  );
}
