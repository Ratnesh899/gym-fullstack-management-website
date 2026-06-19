import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { classSchema } from "../../utils/validations";

export default function ClassForm({ initial, trainers = [], onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(classSchema),
    defaultValues: initial || {
      name: "",
      trainerId: "",
      schedule: "",
      durationMinutes: "",
      capacity: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Class Name *</span></label>
        <input {...register("name")} className={`input input-bordered ${errors.name ? "input-error" : ""}`} placeholder="Boxing 101" />
        {errors.name && <label className="label"><span className="label-text-alt text-error">{errors.name.message}</span></label>}
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Trainer *</span></label>
        <select {...register("trainerId")} className={`select select-bordered ${errors.trainerId ? "select-error" : ""}`}>
          <option value="">Select trainer</option>
          {trainers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.firstName} {t.lastName}
            </option>
          ))}
        </select>
        {errors.trainerId && <label className="label"><span className="label-text-alt text-error">{errors.trainerId.message}</span></label>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Schedule *</span></label>
          <input {...register("schedule")} type="datetime-local" className={`input input-bordered ${errors.schedule ? "input-error" : ""}`} />
          {errors.schedule && <label className="label"><span className="label-text-alt text-error">{errors.schedule.message}</span></label>}
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Duration (min) *</span></label>
          <input {...register("durationMinutes")} type="number" className={`input input-bordered ${errors.durationMinutes ? "input-error" : ""}`} placeholder="60" />
          {errors.durationMinutes && <label className="label"><span className="label-text-alt text-error">{errors.durationMinutes.message}</span></label>}
        </div>
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Capacity</span></label>
        <input {...register("capacity")} type="number" className="input input-bordered" placeholder="20" />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update Class" : "Create Class"}
        </button>
      </div>
    </form>
  );
}
