import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Save, RefreshCw, Smartphone, Building2 } from "lucide-react";
import { getPaymentSettings, updatePaymentSettings } from "../api/paymentSettingsApi";
import { getGym, updateGym } from "../api/gymApi";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import Loader from "../components/ui/Loader";

export default function GymSettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [gym, setGym] = useState(null);
  const [upiId, setUpiId] = useState("");
  const [upiDisplayName, setUpiDisplayName] = useState("");
  const [gymName, setGymName] = useState("");
  const [gymEmail, setGymEmail] = useState("");
  const [gymPhone, setGymPhone] = useState("");
  const [gymAddress, setGymAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    try {
      const [pRes, gRes] = await Promise.all([
        getPaymentSettings().catch(() => ({ data: {} })),
        getGym(user?.gymId || "").catch(() => ({ data: null })),
      ]);
      const ps = pRes.data || {};
      setUpiId(ps.upiId || "");
      setUpiDisplayName(ps.upiDisplayName || "");
      const g = gRes.data;
      if (g) {
        setGym(g);
        setGymName(g.name || "");
        setGymEmail(g.email || "");
        setGymPhone(g.phone || "");
        setGymAddress(g.address || "");
        setGstNumber(g.gstNumber || "");
      }
    } catch (err) {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePaymentSettings({ upiId, upiDisplayName });
      if (gym) {
        await updateGym(gym.id, { name: gymName, email: gymEmail, phone: gymPhone, address: gymAddress, gstNumber });
      }
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div>
      <PageHeader title="Gym Settings" description="Manage your gym profile and payment configuration">
        <button onClick={fetchSettings} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
      </PageHeader>

      <form onSubmit={handleSave} className="max-w-2xl space-y-6">
        <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="text-primary" size={20} />
            </div>
            <div><h2 className="text-lg font-semibold">Gym Profile</h2><p className="text-sm text-base-content/60">Basic information about your gym</p></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control sm:col-span-2">
              <label className="label"><span className="label-text font-medium">Gym Name</span></label>
              <input value={gymName} onChange={(e) => setGymName(e.target.value)} className="input input-bordered" placeholder="FitFlow Gym" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Email</span></label>
              <input value={gymEmail} onChange={(e) => setGymEmail(e.target.value)} type="email" className="input input-bordered" placeholder="info@gym.com" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Phone</span></label>
              <input value={gymPhone} onChange={(e) => setGymPhone(e.target.value)} className="input input-bordered" placeholder="+91 9876543210" />
            </div>
            <div className="form-control sm:col-span-2">
              <label className="label"><span className="label-text font-medium">Address</span></label>
              <textarea value={gymAddress} onChange={(e) => setGymAddress(e.target.value)} className="textarea textarea-bordered" rows={2} placeholder="Gym address..." />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">GST Number</span></label>
              <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} className="input input-bordered" placeholder="22AAAAA0000A1Z5" />
            </div>
          </div>
        </div>

        <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <Smartphone className="text-success" size={20} />
            </div>
            <div><h2 className="text-lg font-semibold">UPI Payment Settings</h2><p className="text-sm text-base-content/60">All generated QR codes will use these details</p></div>
          </div>
          <div className="space-y-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">UPI ID *</span></label>
              <input value={upiId} onChange={(e) => setUpiId(e.target.value)} className="input input-bordered font-mono" placeholder="gym@upi" />
              <label className="label"><span className="label-text-alt text-base-content/50">Format: yourname@upi (e.g., mishrahappy297@oksbi)</span></label>
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">UPI Display Name</span></label>
              <input value={upiDisplayName} onChange={(e) => setUpiDisplayName(e.target.value)} className="input input-bordered" placeholder="Gym Name" />
              <label className="label"><span className="label-text-alt text-base-content/50">Name shown to customers when they scan the QR</span></label>
            </div>
            <div className="bg-base-200/50 rounded-xl p-4">
              <p className="text-sm font-medium mb-2">QR Code Preview</p>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-base-100 rounded-lg border border-base-300 flex items-center justify-center text-sm text-base-content/40">
                  QR Preview
                </div>
                <div className="text-sm text-base-content/60 space-y-1">
                  <p>upi://pay?pa=<span className="text-success font-mono">{upiId || "your@upi"}</span></p>
                  <p>pn=<span className="font-medium">{upiDisplayName || "Your Gym"}</span></p>
                  <p>am=₹1999&cu=INR</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <span className="loading loading-spinner loading-xs" /> : <Save size={16} />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
