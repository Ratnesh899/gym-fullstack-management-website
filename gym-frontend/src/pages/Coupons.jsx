import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus, RefreshCw, Tag, Percent } from "lucide-react";
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from "../api/couponApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Badge from "../components/ui/Badge";
import { formatDate } from "../utils/helpers";
import { createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper();

const defaultForm = { code: "", discountType: "percentage", discountValue: "", maxUses: 0, minAmount: "", validFrom: "", validUntil: "", isActive: true };

export default function Coupons() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try { const res = await getCoupons({ page, limit: 10 }); setData(res.data.data || []); setTotalPages(res.data.pagination?.totalPages || 1); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = useMemo(() => [
    columnHelper.accessor("code", { header: "Code", cell: ({ getValue }) => <span className="font-mono font-bold badge badge-ghost">{getValue()}</span> }),
    columnHelper.accessor("discountType", { header: "Type", cell: ({ getValue }) => getValue() === "percentage" ? <span><Percent size={12} className="inline" /> Percentage</span> : <span><Tag size={12} className="inline" /> Fixed</span> }),
    columnHelper.accessor("discountValue", { header: "Value", cell: ({ getValue, row }) => row.original.discountType === "percentage" ? `${getValue()}%` : `₹${getValue()}` }),
    columnHelper.accessor("currentUses", { header: "Uses", cell: ({ getValue, row }) => `${getValue()}/${row.original.maxUses || "∞"}` }),
    columnHelper.accessor("isActive", { header: "Status", cell: ({ getValue }) => <Badge status={getValue() ? "active" : "inactive"} /> }),
    columnHelper.accessor("validUntil", { header: "Valid Until", cell: ({ getValue }) => getValue() ? formatDate(getValue()) : "—" }),
  ], []);

  const openCreate = () => { setEditItem(null); setForm(defaultForm); setModalOpen(true); };
  const openEdit = (row) => { setEditItem(row); setForm({ ...row, validFrom: row.validFrom?.slice(0, 16) || "", validUntil: row.validUntil?.slice(0, 16) || "" }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const payload = { ...form, discountValue: parseFloat(form.discountValue), maxUses: parseInt(form.maxUses) || 0, minAmount: form.minAmount ? parseFloat(form.minAmount) : null };
      if (editItem) { await updateCoupon(editItem.id, payload); toast.success("Coupon updated"); }
      else { await createCoupon(payload); toast.success("Coupon created"); }
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.error || err.message); } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteCoupon(deleteTarget.id); toast.success("Coupon deleted"); setDeleteTarget(null); fetchData(); }
    catch (err) { toast.error(err.message); } finally { setDeleting(false); }
  };

  return (
    <div>
      <PageHeader title="Coupons" description="Create and manage discount coupons">
        <button onClick={fetchData} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
        <button onClick={openCreate} className="btn btn-primary btn-sm"><Plus size={16} />Add Coupon</button>
      </PageHeader>
      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable columns={columns} data={data} loading={loading} onEdit={openEdit} onDelete={setDeleteTarget}
          emptyTitle="No coupons" emptyDescription="Create your first coupon to offer discounts."
          page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Coupon" : "Add Coupon"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editItem && <div className="form-control"><label className="label"><span className="label-text font-medium">Code *</span></label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input input-bordered font-mono uppercase" placeholder="SUMMER50" required /></div>}
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control"><label className="label"><span className="label-text font-medium">Type</span></label><select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="select select-bordered"><option value="percentage">Percentage</option><option value="fixed">Fixed Amount</option></select></div>
            <div className="form-control"><label className="label"><span className="label-text font-medium">Value *</span></label><input value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} type="number" min="0" step="0.01" className="input input-bordered" placeholder={form.discountType === "percentage" ? "10" : "500"} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control"><label className="label"><span className="label-text font-medium">Max Uses</span></label><input value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} type="number" min="0" className="input input-bordered" placeholder="0 = unlimited" /></div>
            <div className="form-control"><label className="label"><span className="label-text font-medium">Min Amount</span></label><input value={form.minAmount} onChange={(e) => setForm({ ...form, minAmount: e.target.value })} type="number" min="0" step="0.01" className="input input-bordered" placeholder="Optional" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control"><label className="label"><span className="label-text font-medium">Valid From</span></label><input value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} type="datetime-local" className="input input-bordered" /></div>
            <div className="form-control"><label className="label"><span className="label-text font-medium">Valid Until</span></label><input value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} type="datetime-local" className="input input-bordered" /></div>
          </div>
          <div className="form-control"><label className="label cursor-pointer"><input checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} type="checkbox" className="toggle toggle-primary" /><span className="label-text font-medium">Active</span></label></div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <span className="loading loading-spinner loading-xs" /> : null}{editItem ? "Update" : "Create"}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Coupon" message={`Delete coupon ${deleteTarget?.code}?`} loading={deleting} />
    </div>
  );
}
