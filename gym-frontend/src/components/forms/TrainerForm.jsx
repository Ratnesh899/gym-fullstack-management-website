import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trainerSchema } from "../../utils/validations";

export default function TrainerForm({ initial, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(trainerSchema),
    defaultValues: initial || {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      specialization: "",
      salary: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">First Name *</span></label>
          <input {...register("firstName")} className={`input input-bordered ${errors.firstName ? "input-error" : ""}`} placeholder="Mike" />
          {errors.firstName && <label className="label"><span className="label-text-alt text-error">{errors.firstName.message}</span></label>}
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Last Name *</span></label>
          <input {...register("lastName")} className={`input input-bordered ${errors.lastName ? "input-error" : ""}`} placeholder="Tyson" />
          {errors.lastName && <label className="label"><span className="label-text-alt text-error">{errors.lastName.message}</span></label>}
        </div>
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Email *</span></label>
        <input {...register("email")} type="email" className={`input input-bordered ${errors.email ? "input-error" : ""}`} placeholder="mike@gym.com" />
        {errors.email && <label className="label"><span className="label-text-alt text-error">{errors.email.message}</span></label>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Phone</span></label>
          <input {...register("phone")} className="input input-bordered" placeholder="9876543210" />
        </div>
        <div className="form-control">
          <label className="label"><span className="label-text font-medium">Specialization</span></label>
          <input {...register("specialization")} className="input input-bordered" placeholder="Boxing, Yoga, etc." />
        </div>
      </div>

      <div className="form-control">
        <label className="label"><span className="label-text font-medium">Salary</span></label>
        <input {...register("salary")} type="number" className="input input-bordered" placeholder="50000" />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update Trainer" : "Create Trainer"}
        </button>
      </div>
    </form>
  );
}
