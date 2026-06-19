import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus, RefreshCw, Download, Eye, CheckCircle2, Filter, X, AlertTriangle } from "lucide-react";
import { getInvoices, generateInvoice, markInvoicePaid, deleteInvoice } from "../api/invoiceApi";
import { getMembers } from "../api/memberApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Badge from "../components/ui/Badge";
import InvoiceForm from "../components/forms/InvoiceForm";
import InvoicePreview from "../components/ui/InvoicePreview";
import { formatDate } from "../utils/helpers";
import { formatCurrency } from "../utils/formatCurrency";
import { exportCsv } from "../utils/exportCsv";
import { createColumnHelper } from "@tanstack/react-table";
import { useAuth } from "../context/AuthContext";
import { INVOICE_STATUSES } from "../constants/status";

const columnHelper = createColumnHelper();

export default function Invoices() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [data, setData] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;

      const invRes = await getInvoices(params);
      const body = invRes.data;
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
        const membersRes = await getMembers({ limit: 200 });
        const m = membersRes?.data?.data;
        setMembers(Array.isArray(m) ? m : Array.isArray(membersRes?.data) ? membersRes.data : []);
      } catch { /* members unavailable, form dropdown empty */ }
    } catch (err) {
      setError("Backend payment APIs are not connected yet.");
    } finally {
      setLoading(false);
    }
  }, [page, search, filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleMarkPaid = async (invoice) => {
    try {
      const res = await markInvoicePaid(invoice.id);
      toast.success(res.__local ? "Invoice marked paid locally. Connect backend to persist." : "Invoice marked as paid");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const handleDeleteInvoice = async () => {
    setDeleting(true);
    try {
      const res = await deleteInvoice(deleteTarget.id);
      toast.success(res.__local ? "Invoice deleted locally." : "Invoice deleted");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(() => [
    columnHelper.accessor("invoiceNumber", {
      header: "Invoice #",
      cell: ({ getValue }) => getValue() || "—",
    }),
    columnHelper.accessor("memberId", {
      header: "Member",
      cell: ({ getValue }) => {
        const m = members.find((mm) => mm.id === getValue());
        return m ? `${m.firstName} ${m.lastName}` : getValue()?.slice(0, 8) || "—";
      },
    }),
    columnHelper.accessor("totalAmount", {
      header: "Total",
      cell: ({ getValue }) => <span className="font-semibold">{formatCurrency(getValue())}</span>,
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => <Badge status={getValue()} />,
    }),
    columnHelper.accessor("invoiceDate", {
      header: "Date",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    columnHelper.accessor("dueDate", {
      header: "Due Date",
      cell: ({ getValue }) => getValue() ? formatDate(getValue()) : "—",
    }),
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setPreviewInvoice(row.original)}
            className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-primary"
            title="Preview">
            <Eye size={15} />
          </button>
          {isAdmin && row.original.status !== "paid" && (
            <button onClick={() => handleMarkPaid(row.original)}
              className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-success"
              title="Mark Paid">
              <CheckCircle2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ], [members, isAdmin]);

  const handleSearch = (val) => { setSearch(val); setPage(1); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const res = await generateInvoice({ ...formData, amount: Number(formData.amount) });
      toast.success(res.__local ? "Invoice generated locally. Connect backend to persist." : "Invoice generated");
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = () => {
    const csvData = data.map((inv) => ({
      "Invoice #": inv.invoiceNumber || "",
      Member: members.find((m) => m.id === inv.memberId)?.firstName + " " + members.find((m) => m.id === inv.memberId)?.lastName || inv.memberId,
      Amount: inv.totalAmount || inv.amount,
      Status: inv.status,
      Date: formatDate(inv.invoiceDate),
    }));
    exportCsv(csvData, "invoices.csv");
  };

  const hasFilters = !!filterStatus;

  return (
    <div>
      <PageHeader title="Invoices" description="Manage invoices and billing documents">
        <SearchInput value={search} onChange={handleSearch} placeholder="Search invoices..." />
        <button onClick={handleExport} className="btn btn-ghost btn-sm"><Download size={16} />CSV</button>
        <button onClick={fetchData} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
        <button onClick={() => setModalOpen(true)} className="btn btn-primary btn-sm"><Plus size={16} />Generate Invoice</button>
      </PageHeader>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-base-content/40" />
          <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="select select-bordered select-xs">
            <option value="">All Statuses</option>
            {INVOICE_STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <button onClick={() => { setFilterStatus(""); setPage(1); }}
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
          onDelete={isAdmin ? setDeleteTarget : undefined}
          emptyTitle="No invoices found"
          emptyDescription="Generate your first invoice."
          emptyAction={<button onClick={() => setModalOpen(true)} className="btn btn-primary btn-sm">Generate Invoice</button>}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Invoice">
        <InvoiceForm members={members} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>

      <Modal isOpen={!!previewInvoice} onClose={() => setPreviewInvoice(null)} title="Invoice Preview" size="sm">
        <InvoicePreview invoice={previewInvoice} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDeleteInvoice}
        title="Delete Invoice" message={`Delete invoice ${deleteTarget?.invoiceNumber}?`} loading={deleting} />
    </div>
  );
}
