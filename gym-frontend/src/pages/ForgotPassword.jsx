import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Dumbbell, ArrowLeft, Mail, CheckCircle } from "lucide-react";
import api from "../api/axios";

const emailSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email"),
});

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(data) {
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", data);
      setSent(true);
      toast.success("Reset link sent to your email");
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200/30 px-4">
      <div className="w-full max-w-md">
        <div className="bg-base-100 rounded-2xl border border-base-200 shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto mb-4">
              <Dumbbell size={24} className="text-primary-content" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Reset password</h1>
            <p className="text-sm text-base-content/60 mt-1">
              {sent ? "Check your email for the reset link" : "Enter your email and we'll send you a reset link"}
            </p>
          </div>

          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto">
                <CheckCircle size={32} className="text-success" />
              </div>
              <p className="text-sm text-base-content/50">
                If an account exists with that email, you will receive a password reset link shortly.
              </p>
              <Link to="/login" className="btn btn-primary w-full">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Email</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                  <input
                    {...register("email")}
                    type="email"
                    className={`input input-bordered w-full pl-9 ${errors.email ? "input-error" : ""}`}
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.email.message}</span>
                  </label>
                )}
              </div>

              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <span className="loading loading-spinner loading-xs" /> : null}
                Send Reset Link
              </button>

              <Link to="/login" className="btn btn-ghost w-full">
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
