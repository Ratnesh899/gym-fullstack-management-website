import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Shield, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ROLES } from "../constants/roles";
import api from "../api/axios";

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(55),
  lastName: z.string().min(1, "Last name is required").max(55),
  email: z.string().min(1, "Email is required").email("Invalid email"),
});

export default function Profile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
    },
  });

  async function onSubmit(data) {
    setLoading(true);
    try {
      await api.put("/auth/profile", data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-base-content/60 mt-0.5">Manage your account information</p>
      </div>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-base-200">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User size={28} className="text-primary" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-lg font-bold">{user?.firstName} {user?.lastName}</h2>
            <div className="flex items-center gap-2 text-sm text-base-content/50">
              <Mail size={14} />
              {user?.email}
            </div>
            <div className="flex items-center gap-2 text-sm mt-1">
              <Shield size={14} className="text-base-content/40" />
              <span className="badge badge-primary badge-sm capitalize">{user?.role || "admin"}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">First Name</span></label>
              <input {...register("firstName")} className={`input input-bordered ${errors.firstName ? "input-error" : ""}`} />
              {errors.firstName && <label className="label"><span className="label-text-alt text-error">{errors.firstName.message}</span></label>}
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Last Name</span></label>
              <input {...register("lastName")} className={`input input-bordered ${errors.lastName ? "input-error" : ""}`} />
              {errors.lastName && <label className="label"><span className="label-text-alt text-error">{errors.lastName.message}</span></label>}
            </div>
          </div>

          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Email</span></label>
            <input {...register("email")} type="email" className={`input input-bordered ${errors.email ? "input-error" : ""}`} />
            {errors.email && <label className="label"><span className="label-text-alt text-error">{errors.email.message}</span></label>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <span className="loading loading-spinner loading-xs" /> : <Save size={16} />}
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
