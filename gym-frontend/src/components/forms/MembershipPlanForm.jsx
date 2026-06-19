import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const membershipPlanSchema = z.object({
  name: z.string().min(1, "Plan name is required"),
  durationDays: z.string().min(1, "Duration is required"),
  price: z.string().min(1, "Price is required"),
  description: z.string().optional().or(z.literal("")),
});

export default function MembershipPlanForm({ initial, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(membershipPlanSchema),
    defaultValues: initial || { name: "", durationDays: "", price: "", description: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Plan Name *</span></label>
        <input {...register("name")} className={`input input-bordered ${errors.name ? "input-error" : ""}`} placeholder="Monthly Gold" />
        {errors.name && <label className="label"><span className="label-text-alt text-error">{errors.name.message}</span></label>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Duration (days) *</span></label>
          <input {...register("durationDays")} type="number" className={`input input-bordered ${errors.durationDays ? "input-error" : ""}`} placeholder="30" />
          {errors.durationDays && <label className="label"><span className="label-text-alt text-error">{errors.durationDays.message}</span></label>}
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Price *</span></label>
          <input {...register("price")} type="number" step="0.01" className={`input input-bordered ${errors.price ? "input-error" : ""}`} placeholder="49.99" />
          {errors.price && <label className="label"><span className="label-text-alt text-error">{errors.price.message}</span></label>}
        </div>
      </div>
      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Description</span></label>
        <textarea {...register("description")} className="textarea textarea-bordered" rows={2} placeholder="Plan details..." />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update Plan" : "Create Plan"}
        </button>
      </div>
    </form>
  );
}
