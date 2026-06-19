import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { memberSchema } from "../../utils/validations";
import { GENDER_OPTIONS } from "../../constants";

export default function MemberForm({ initial, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberSchema),
    defaultValues: initial || {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      gender: "",
      address: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">First Name *</span>
          </label>
          <input
            {...register("firstName")}
            className={`input input-bordered ${errors.firstName ? "input-error" : ""}`}
            placeholder="John"
          />
          {errors.firstName && (
            <label className="label">
              <span className="label-text-alt text-error">{errors.firstName.message}</span>
            </label>
          )}
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Last Name *</span>
          </label>
          <input
            {...register("lastName")}
            className={`input input-bordered ${errors.lastName ? "input-error" : ""}`}
            placeholder="Doe"
          />
          {errors.lastName && (
            <label className="label">
              <span className="label-text-alt text-error">{errors.lastName.message}</span>
            </label>
          )}
        </div>
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text font-medium">Email *</span>
        </label>
        <input
          {...register("email")}
          type="email"
          className={`input input-bordered ${errors.email ? "input-error" : ""}`}
          placeholder="john@example.com"
        />
        {errors.email && (
          <label className="label">
            <span className="label-text-alt text-error">{errors.email.message}</span>
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Phone</span>
          </label>
          <input {...register("phone")} className="input input-bordered" placeholder="9876543210" />
        </div>
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Date of Birth</span>
          </label>
          <input {...register("dateOfBirth")} type="date" className="input input-bordered" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium">Gender</span>
          </label>
          <select {...register("gender")} className="select select-bordered">
            <option value="">Select gender</option>
            {GENDER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text font-medium">Address</span>
        </label>
        <textarea
          {...register("address")}
          className="textarea textarea-bordered"
          rows={2}
          placeholder="Enter address"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-xs" /> : null}
          {initial ? "Update Member" : "Create Member"}
        </button>
      </div>
    </form>
  );
}
