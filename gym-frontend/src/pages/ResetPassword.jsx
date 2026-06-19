import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Lock, Loader2, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { resetPassword } from "../api/authApi";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirm) { toast.error("Passwords do not match"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await resetPassword({ token, password });
      setSuccess(true);
      toast.success("Password reset successful");
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally { setLoading(false); }
  }

  if (!token) return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="text-center"><p className="text-error font-medium">Invalid reset link</p><Link to="/forgot-password" className="link link-primary mt-2 block">Request new link</Link></div>
    </div>
  );

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="bg-base-100 rounded-2xl p-8 shadow-sm max-w-sm w-full text-center">
        <CheckCircle2 size={48} className="mx-auto text-success mb-4" />
        <h2 className="text-xl font-bold mb-2">Password Reset!</h2>
        <p className="text-sm text-base-content/60 mb-6">Your password has been reset successfully.</p>
        <button onClick={() => navigate("/login")} className="btn btn-primary w-full">Go to Login</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="bg-base-100 rounded-2xl p-8 shadow-sm max-w-sm w-full">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3"><Lock className="text-primary" size={24} /></div>
          <h2 className="text-xl font-bold">Reset Password</h2>
          <p className="text-sm text-base-content/60 mt-1">Enter your new password</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label"><span className="label-text font-medium">New Password</span></label>
            <div className="relative">
              <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPw ? "text" : "password"} className="input input-bordered w-full pr-10" placeholder="Min 6 characters" required minLength={6} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </div>
          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Confirm Password</span></label>
            <input value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" className="input input-bordered w-full" placeholder="Re-enter password" required />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? <Loader2 size={16} className="animate-spin" /> : null}Reset Password</button>
        </form>
      </div>
    </div>
  );
}
