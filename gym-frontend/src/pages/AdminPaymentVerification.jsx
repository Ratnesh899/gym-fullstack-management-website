import { useState, useEffect } from "react";
import { getPayments, verifyUpiPayment } from "../api/paymentApi";
import { ShieldCheck, ShieldX, RefreshCw, Eye } from "lucide-react";
import { STATUS_STYLES } from "../constants/status";
import { formatDateTime } from "../utils/formatDateTime";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AdminPaymentVerification() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const navigate = useNavigate();

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const { data } = await getPayments({ status: "pending_verification", limit: 50 });
      setPayments(data?.data || []);
    } catch {
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleVerify = async (id, action) => {
    setProcessing(id);
    try {
      await verifyUpiPayment(id, { action });
      toast.success(action === "approve" ? "Payment approved" : "Payment rejected");
      setPayments((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Verification failed");
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Payment Verification</h2>
        <button onClick={fetchPayments} className="btn btn-ghost btn-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {payments.length === 0 ? (
        <div className="card bg-base-200 p-8 text-center">
          <ShieldCheck className="w-12 h-12 mx-auto text-success mb-2" />
          <p className="text-lg font-medium">All caught up!</p>
          <p className="text-sm opacity-70">No payments pending verification.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Member</th>
                <th>Amount</th>
                <th>Payer Name</th>
                <th>Payer UPI</th>
                <th>TXN ID</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => {
                const ft = formatDateTime(p.submittedAt);
                const statusStyle = STATUS_STYLES[p.paymentStatus] || "badge-ghost";
                return (
                  <tr key={p.id}>
                    <td>
                      <button
                        className="link link-hover font-medium"
                        onClick={() => navigate(`/members/${p.memberId}`)}
                      >
                        {p.member?.firstName} {p.member?.lastName}
                      </button>
                    </td>
                    <td>₹{Number(p.amount).toLocaleString()}</td>
                    <td>{p.payerName || "-"}</td>
                    <td className="font-mono text-sm">{p.payerUpiId || "-"}</td>
                    <td className="font-mono text-sm max-w-[150px] truncate" title={p.upiTransactionId}>
                      {p.upiTransactionId || "-"}
                    </td>
                    <td className="text-sm">{ft?.full || "-"}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-success btn-xs"
                          onClick={() => handleVerify(p.id, "approve")}
                          disabled={processing === p.id}
                        >
                          {processing === p.id ? <span className="loading loading-spinner loading-xs" /> : <ShieldCheck className="w-3 h-3" />}
                          Approve
                        </button>
                        <button
                          className="btn btn-error btn-xs"
                          onClick={() => handleVerify(p.id, "reject")}
                          disabled={processing === p.id}
                        >
                          {processing === p.id ? <span className="loading loading-spinner loading-xs" /> : <ShieldX className="w-3 h-3" />}
                          Reject
                        </button>
                        <button
                          className="btn btn-ghost btn-xs"
                          onClick={() => navigate(`/payments/${p.id}`)}
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
