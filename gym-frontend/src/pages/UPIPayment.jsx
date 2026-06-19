import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Copy, CheckCircle2, Smartphone, ExternalLink, IndianRupee, Send, Clock, Loader2, ShieldX } from "lucide-react";
import { createUpiPayment, submitUpiTransactionId, verifyUpiPayment, getPaymentById } from "../api/paymentApi";
import { getMembers } from "../api/memberApi";
import { getPlans } from "../api/planApi";
import PageHeader from "../components/ui/PageHeader";
import { formatCurrency } from "../utils/formatCurrency";

export default function UPIPayment() {
  const navigate = useNavigate();
  const [step, setStep] = useState("form");
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [memberId, setMemberId] = useState("");
  const [planId, setPlanId] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState(null);
  const [upiLink, setUpiLink] = useState("");
  const [upiId, setUpiId] = useState("");
  const [qrDataUri, setQrDataUri] = useState("");
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [upiTxnId, setUpiTxnId] = useState("");
  const [payerName, setPayerName] = useState("");
  const [payerUpiId, setPayerUpiId] = useState("");
  const [submittingTxn, setSubmittingTxn] = useState(false);
  const pollRef = useRef(null);

  useEffect(() => {
    Promise.all([
      getMembers({ limit: 200 }),
      getPlans({ limit: 100 }),
    ]).then(([mRes, pRes]) => {
      setMembers(mRes.data.data || mRes.data || []);
      setPlans(pRes.data.data || pRes.data || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (planId && members.length) {
      const plan = plans.find((p) => p.id === planId);
      if (plan) setAmount(String(plan.price || plan.amount || ""));
    }
  }, [planId, plans]);

  useEffect(() => {
    if (payment?.paymentStatus === "pending_verification") {
      pollRef.current = setInterval(async () => {
        try {
          const res = await getPaymentById(payment.id);
          const updated = res.data;
          if (updated.paymentStatus === "paid") {
            setPayment(updated);
            clearInterval(pollRef.current);
            toast.success("Payment has been verified!");
          } else if (updated.paymentStatus !== payment.paymentStatus) {
            setPayment(updated);
          }
        } catch {}
      }, 10000);
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [payment?.id, payment?.paymentStatus]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!memberId || !amount) {
      toast.error("Please select a member and enter amount");
      return;
    }

    setLoading(true);
    try {
      const payload = { memberId, amount: parseFloat(amount) };
      if (planId) payload.membershipPlanId = planId;
      if (notes) payload.notes = notes;

      const res = await createUpiPayment(payload);
      const data = res.data;
      setPayment(data.payment);
      setUpiLink(data.upiLink);
      setUpiId(data.upiId);
      setQrDataUri(data.qrDataUri);
      setStep("qr");
      toast.success("UPI payment created");
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleCopyUpiId() {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("UPI ID copied");
  }

  function openUpiApp() {
    window.open(upiLink, "_blank");
  }

  async function handleSubmitTransaction() {
    if (!payment) return;
    if (!upiTxnId.trim()) {
      toast.error("Please enter the UPI transaction ID");
      return;
    }
    if (!payerName.trim()) {
      toast.error("Please enter the payer's name");
      return;
    }
    setSubmittingTxn(true);
    try {
      const res = await submitUpiTransactionId(payment.id, {
        upiTransactionId: upiTxnId.trim(),
        payerName: payerName.trim(),
        payerUpiId: payerUpiId.trim() || undefined,
      });
      setPayment(res.data.payment);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally {
      setSubmittingTxn(false);
    }
  }

  async function handleVerify() {
    if (!payment) return;
    setVerifying(true);
    try {
      const res = await verifyUpiPayment(payment.id, { action: "approve" });
      const data = res.data;
      setPayment(data.payment);
      const msg = data.invoice ? `Invoice ${data.invoice.invoiceNumber} generated` : "";
      toast.success(`Payment verified successfully${msg ? ". " + msg : ""}`);
      if (pollRef.current) clearInterval(pollRef.current);
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div>
      <PageHeader title="UPI Payment" description="Accept payments via UPI QR code">
        <button onClick={() => navigate("/payments")} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to Payments
        </button>
      </PageHeader>

      {step === "form" && (
        <div className="max-w-lg mx-auto">
          <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Smartphone className="text-primary" size={20} />
              </div>
              <div>
                <h2 className="text-lg font-semibold">New UPI Payment</h2>
                <p className="text-sm text-base-content/60">Generate QR code for member payment</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Member *</span></label>
                <select value={memberId} onChange={(e) => setMemberId(e.target.value)}
                  className="select select-bordered">
                  <option value="">Select member</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Plan (optional)</span></label>
                <select value={planId} onChange={(e) => setPlanId(e.target.value)}
                  className="select select-bordered">
                  <option value="">Select plan (auto-fills amount)</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price || p.amount)}</option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Amount *</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40">
                    <IndianRupee size={16} />
                  </span>
                  <input value={amount} onChange={(e) => setAmount(e.target.value)}
                    type="number" step="0.01" min="1"
                    className="input input-bordered w-full pl-9" placeholder="1999" />
                </div>
              </div>

              <div className="form-control">
                <label className="label"><span className="label-text font-medium">Notes</span></label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="textarea textarea-bordered" rows={2} placeholder="Membership payment..." />
              </div>

              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <span className="loading loading-spinner loading-xs" /> : null}
                Generate QR Code
              </button>
            </form>
          </div>
        </div>
      )}

      {step === "qr" && (
        <div className="max-w-md mx-auto space-y-6">
          <div className="bg-base-100 rounded-2xl border border-base-200 p-8 shadow-sm text-center">
            {payment?.paymentStatus === "pending_verification" && (
              <div className="mb-4 flex items-center justify-center gap-2 text-info font-semibold">
                <Clock size={20} />
                Awaiting Admin Verification
              </div>
            )}

            {payment?.paymentStatus === "paid" && (
              <div className="mb-4 flex items-center justify-center gap-2 text-success font-semibold">
                <CheckCircle2 size={20} />
                Payment Verified
                {payment?.verifiedAt && (
                  <span className="text-xs font-normal text-base-content/60 ml-1">
                    at {new Date(payment.verifiedAt).toLocaleString()}
                  </span>
                )}
              </div>
            )}

            <h2 className="text-lg font-semibold mb-2">Scan to Pay</h2>
            <p className="text-sm text-base-content/60 mb-6">
              Ask member to scan this QR code with any UPI app
            </p>

            {qrDataUri ? (
              <div className="flex justify-center mb-6">
                <img src={qrDataUri} alt="UPI QR Code"
                  className="w-56 h-56 rounded-xl border border-base-200" />
              </div>
            ) : (
              <div className="flex justify-center mb-6">
                <QRCodeSVG value={upiLink} size={224}
                  className="rounded-xl border border-base-200 p-2" />
              </div>
            )}

            <div className="text-center mb-6">
              <p className="text-3xl font-bold">{formatCurrency(payment?.amount)}</p>
              <p className="text-sm text-base-content/60 mt-1">
                Transaction: <span className="font-mono text-xs">{payment?.transactionId}</span>
              </p>
            </div>

            <div className="flex items-center justify-between bg-base-200/50 rounded-xl px-4 py-3 mb-4">
              <div className="text-left">
                <p className="text-xs text-base-content/60">UPI ID</p>
                <p className="font-mono text-sm font-medium">{upiId}</p>
              </div>
              <button onClick={handleCopyUpiId} className="btn btn-ghost btn-sm btn-square">
                {copied ? <CheckCircle2 size={18} className="text-success" /> : <Copy size={18} />}
              </button>
            </div>

            <div className="flex gap-3">
              <button onClick={openUpiApp} className="btn btn-primary flex-1">
                <ExternalLink size={16} /> Open UPI App
              </button>
            </div>

            {payment?.paymentStatus === "pending" && (
              <>
                <div className="mt-6 pt-6 border-t border-base-200">
                  <p className="text-sm text-base-content/60 mb-3 font-medium">
                    After the member pays, submit the transaction details:
                  </p>
                  <div className="space-y-3">
                    <input
                      value={payerName} onChange={(e) => setPayerName(e.target.value)}
                      type="text" placeholder="Payer name (as shown on UPI app)"
                      className="input input-bordered w-full input-sm"
                    />
                    <input
                      value={payerUpiId} onChange={(e) => setPayerUpiId(e.target.value)}
                      type="text" placeholder="Payer UPI ID (optional)"
                      className="input input-bordered w-full input-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        value={upiTxnId} onChange={(e) => setUpiTxnId(e.target.value)}
                        type="text" placeholder="Enter UPI transaction ID"
                        className="input input-bordered flex-1 input-sm"
                      />
                      <button onClick={handleSubmitTransaction}
                        className="btn btn-primary btn-sm" disabled={submittingTxn}>
                        {submittingTxn ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                        Submit
                      </button>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-base-200/50">
                  <p className="text-xs text-base-content/40 mb-2">Admin quick-verify (skip TXN entry):</p>
                  <button onClick={handleVerify} className="btn btn-success btn-sm w-full" disabled={verifying}>
                    {verifying ? <span className="loading loading-spinner loading-xs" /> : null}
                    <CheckCircle2 size={16} /> Verify Payment (Admin)
                  </button>
                </div>
              </>
            )}

            {payment?.paymentStatus === "pending_verification" && (
              <div className="mt-6 pt-6 border-t border-base-200">
                <div className="flex items-center justify-center gap-2 text-info mb-3">
                  <Clock size={18} />
                  <span className="text-sm font-medium">Waiting for admin to verify</span>
                </div>
                {payment?.upiTransactionId && (
                  <p className="text-xs text-base-content/50 mb-1">
                    TXN ID: <span className="font-mono">{payment.upiTransactionId}</span>
                  </p>
                )}
                {payment?.payerName && (
                  <p className="text-xs text-base-content/50 mb-3">
                    Payer: {payment.payerName}{payment.payerUpiId ? ` (${payment.payerUpiId})` : ""}
                  </p>
                )}
                <div className="flex items-center justify-center gap-1 text-xs text-base-content/40">
                  <Loader2 size={12} className="animate-spin" />
                  Auto-checking every 10s...
                </div>
                <div className="mt-4 pt-4 border-t border-base-200/50">
                  <p className="text-xs text-base-content/40 mb-2">Admin:</p>
                  <button onClick={handleVerify} className="btn btn-success btn-sm w-full" disabled={verifying}>
                    {verifying ? <span className="loading loading-spinner loading-xs" /> : null}
                    <CheckCircle2 size={16} /> Verify Payment
                  </button>
                </div>
              </div>
            )}
            {payment?.paymentStatus === "rejected" && (
              <div className="mt-6 pt-6 border-t border-base-200">
                <div className="flex items-center justify-center gap-2 text-error mb-1">
                  <ShieldX size={20} />
                  <span className="text-sm font-medium">Payment Rejected</span>
                </div>
                {payment?.rejectionReason && (
                  <p className="text-xs text-base-content/60 text-center">{payment.rejectionReason}</p>
                )}
              </div>
            )}

            {payment?.paymentStatus === "paid" && (
              <div className="mt-6 pt-6 border-t border-base-200">
                <div className="flex items-center justify-center gap-2 text-success font-semibold">
                  <CheckCircle2 size={20} /> Payment Verified
                </div>
                {payment?.verifiedAt && (
                  <p className="text-xs text-base-content/60 mt-1">
                    Verified at {new Date(payment.verifiedAt).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </div>

          <button onClick={() => { setStep("form"); setPayment(null); setUpiTxnId(""); setPayerName(""); setPayerUpiId(""); if (pollRef.current) clearInterval(pollRef.current); }}
            className="btn btn-ghost w-full">
            Generate Another Payment
          </button>
        </div>
      )}
    </div>
  );
}
