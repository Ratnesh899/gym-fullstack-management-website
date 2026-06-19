import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus, RefreshCw, Download, Eye, Smartphone, Filter, X, AlertTriangle, Copy, CheckCircle2, Pencil, HandCoins } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getPayments, createPayment, updatePayment, deletePayment, verifyUpiPayment, adminUpdatePayment, markAsPaid } from "../api/paymentApi";
import { getMembers } from "../api/memberApi";
import { getPlans } from "../api/planApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Badge from "../components/ui/Badge";
import PaymentForm from "../components/forms/PaymentForm";
import ReceiptModal from "../components/ui/ReceiptModal";
import EditPaymentModal from "../components/EditPaymentModal";
import MarkPaidModal from "../components/MarkPaidModal";
import { formatDate } from "../utils/helpers";
import { formatCurrency } from "../utils/formatCurrency";
import { exportCsv } from "../utils/exportCsv";
import { createColumnHelper } from "@tanstack/react-table";
import { PAYMENT_STATUSES, PAYMENT_METHODS } from "../constants/status";
import { useAuth } from "../context/AuthContext";

const columnHelper = createColumnHelper();

export default function Payments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [data, setData] = useState([]);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [markPaidTarget, setMarkPaidTarget] = useState(null);
  const [filterMethod, setFilterMethod] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (filterMethod) params.paymentMethod = filterMethod;
      if (filterStatus) params.paymentStatus = filterStatus;

      const payRes = await getPayments(params);
      const body = payRes.data;
      if (body.data) {
        setData(Array.isArray(body.data) ? body.data : []);
        setTotalPages(body.pagination?.totalPages || 1);
      } else if (Array.isArray(body)) {
        setData(body);
        setTotalPages(1);
      } else {
        setData([]);
      }

      try {
        const [membersRes, plansRes] = await Promise.all([
          getMembers({ limit: 200 }),
          getPlans({ limit: 100 }),
        ]);
        const m = membersRes?.data?.data;
        const p = plansRes?.data?.data;
        setMembers(Array.isArray(m) ? m : Array.isArray(membersRes?.data) ? membersRes.data : []);
        setPlans(Array.isArray(p) ? p : Array.isArray(plansRes?.data) ? plansRes.data : []);
      } catch { /* members/plans unavailable, form dropdowns empty */ }
    } catch (err) {
      setError("Backend payment APIs are not connected yet.");
    } finally {
      setLoading(false);
    }
  }, [page, search, filterMethod, filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = useMemo(() => [
    columnHelper.accessor("memberId", {
      header: "Member",
      cell: ({ getValue }) => {
        const m = members.find((mm) => mm.id === getValue());
        return m ? `${m.firstName} ${m.lastName}` : getValue()?.slice(0, 8) || "—";
      },
    }),
    columnHelper.accessor("amount", {
      header: "Amount",
      cell: ({ getValue }) => <span className="font-semibold">{formatCurrency(getValue())}</span>,
    }),
    columnHelper.accessor("paymentMethod", {
      header: "Method",
      cell: ({ getValue }) => <span className="capitalize">{getValue() || "—"}</span>,
    }),
    columnHelper.accessor("paymentStatus", {
      header: "Status",
      cell: ({ getValue }) => <Badge status={getValue()} />,
    }),
    columnHelper.accessor("transactionId", {
      header: "Transaction",
      cell: ({ getValue }) => getValue() ? <span className="font-mono text-xs">{getValue()}</span> : "—",
    }),
    columnHelper.accessor("paymentDate", {
      header: "Date",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    {
      id: "view",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          {isAdmin && ["pending", "pending_verification"].includes(row.original.paymentStatus) && row.original.paymentMethod === "upi" && (
            <button
              onClick={() => handleVerifyPayment(row.original)}
              className="btn btn-ghost btn-sm btn-square text-success"
              title="Verify Payment"
            >
              <CheckCircle2 size={15} />
            </button>
          )}
          {isAdmin && !["success", "paid"].includes(row.original.paymentStatus) && (
            <button
              onClick={() => setMarkPaidTarget(row.original)}
              className="btn btn-ghost btn-sm btn-square text-success"
              title="Mark as Paid"
            >
              <HandCoins size={15} />
            </button>
          )}
          {isAdmin && (
            <button
              onClick={() => { setEditTarget(row.original); setEditModalOpen(true); }}
              className="btn btn-ghost btn-sm btn-square text-info"
              title="Edit Payment"
            >
              <Pencil size={15} />
            </button>
          )}
          <button
            onClick={() => setReceiptPayment(row.original)}
            className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-primary"
            title="View Receipt"
          >
            <Eye size={15} />
          </button>
        </div>
      ),
    },
  ], [members, isAdmin]);

  const handleSearch = (val) => { setSearch(val); setPage(1); };

  const openCreate = () => { setEditItem(null); setModalOpen(true); };
  const openEdit = (row) => { setEditItem(row); setModalOpen(true); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = { ...formData, amount: Number(formData.amount) };
      Object.keys(payload).forEach((k) => { if (!payload[k]) delete payload[k]; });
      let res;
      if (editItem) {
        res = await updatePayment(editItem.id, payload);
        toast.success(res.__local ? "Payment saved locally. Connect backend to persist." : "Payment updated");
      } else {
        res = await createPayment(payload);
        toast.success(res.__local ? "Payment recorded locally. Connect backend to persist." : "Payment recorded");
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await deletePayment(deleteTarget.id);
      toast.success(res.__local ? "Payment deleted locally." : "Payment deleted");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleVerifyPayment = async (payment) => {
    try {
      const res = await verifyUpiPayment(payment.id, { action: "approve" });
      toast.success(res.__local ? "Payment verified locally." : "Payment verified successfully");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const handleAdminEdit = async (formData) => {
    try {
      const res = await adminUpdatePayment(editTarget.id, formData);
      toast.success("Payment updated successfully");
      setEditModalOpen(false);
      setEditTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
      throw err;
    }
  };

  const handleMarkAsPaid = async (formData) => {
    try {
      const res = await markAsPaid(markPaidTarget.id, formData);
      toast.success("Payment marked as paid successfully");
      setMarkPaidTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
      throw err;
    }
  };

  const handleExport = () => {
    const csvData = data.map((p) => ({
      Member: members.find((m) => m.id === p.memberId)?.firstName + " " + members.find((m) => m.id === p.memberId)?.lastName || p.memberId,
      Amount: p.amount,
      Method: p.paymentMethod,
      Status: p.paymentStatus,
      Transaction: p.transactionId || "",
      Date: formatDate(p.paymentDate),
    }));
    exportCsv(csvData, "payments.csv");
  };

  const hasFilters = filterMethod || filterStatus;

  return (
    <div>
      <PageHeader title="Payments" description="Track all payment transactions">
        <SearchInput value={search} onChange={handleSearch} placeholder="Search payments..." />
        <button onClick={handleExport} className="btn btn-ghost btn-sm"><Download size={16} />CSV</button>
        <button onClick={fetchData} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
        <button onClick={() => navigate("/payments/upi")} className="btn btn-success btn-sm"><Smartphone size={16} />UPI</button>
        <button onClick={openCreate} className="btn btn-primary btn-sm"><Plus size={16} />Record Payment</button>
      </PageHeader>

      <div className="alert alert-info mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Smartphone size={18} />
          <span className="font-medium">UPI ID:</span>
          <code className="bg-base-200 px-2 py-0.5 rounded text-sm font-mono">mishrahappy297@oksbi</code>
        </div>
        <button
          onClick={() => { navigator.clipboard.writeText("mishrahappy297@oksbi"); toast.success("UPI ID copied"); }}
          className="btn btn-ghost btn-xs gap-1"
        >
          <Copy size={14} /> Copy
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-base-content/40" />
          <select value={filterMethod} onChange={(e) => { setFilterMethod(e.target.value); setPage(1); }}
            className="select select-bordered select-xs">
            <option value="">All Methods</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="select select-bordered select-xs">
            <option value="">All Statuses</option>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <button onClick={() => { setFilterMethod(""); setFilterStatus(""); setPage(1); }}
            className="btn btn-ghost btn-xs text-error gap-1">
            <X size={12} /> Clear Filters
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="alert alert-warning mb-4">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={fetchData} className="btn btn-ghost btn-xs">Retry</button>
        </div>
      )}

      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          error={error && data.length ? error : ""}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          emptyTitle="No payments found"
          emptyDescription="Record your first payment to get started."
          emptyAction={<button onClick={openCreate} className="btn btn-primary btn-sm">Record Payment</button>}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Payment" : "Record Payment"} size="lg">
        <PaymentForm members={members} plans={plans} initial={editItem} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Payment" message={`Delete payment of ${formatCurrency(deleteTarget?.amount)}?`} loading={deleting} />

      <ReceiptModal isOpen={!!receiptPayment} onClose={() => setReceiptPayment(null)} payment={receiptPayment} />

      {editModalOpen && (
        <EditPaymentModal
          payment={editTarget}
          onClose={() => { setEditModalOpen(false); setEditTarget(null); }}
          onSave={handleAdminEdit}
        />
      )}

      {markPaidTarget && (
        <MarkPaidModal
          payment={markPaidTarget}
          onClose={() => setMarkPaidTarget(null)}
          onConfirm={handleMarkAsPaid}
        />
      )}
    </div>
  );
}
