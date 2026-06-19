import { useState } from "react";
import { Edit2, Trash2, Plus, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../ui/ConfirmDialog";
import Modal from "../ui/Modal";

const EMPTY_FORM = {
  name: "", address: "", city: "", area: "", pincode: "",
  rating: "", monthlyPrice: "", quarterlyPrice: "", yearlyPrice: "",
  facilities: "", notes: "", source: "manual",
};

export default function CompetitorTable({ competitors, loading, onRefresh, onDelete, onUpdate, onCreate, page, totalPages, onPageChange }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name || "",
      address: item.address || "",
      city: item.city || "",
      area: item.area || "",
      pincode: item.pincode || "",
      rating: item.rating || "",
      monthlyPrice: item.monthlyPrice || "",
      quarterlyPrice: item.quarterlyPrice || "",
      yearlyPrice: item.yearlyPrice || "",
      facilities: item.facilities || "",
      notes: item.notes || "",
      source: item.source || "manual",
    });
    setModalOpen(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required");
    setSubmitting(true);
    try {
      if (editItem) {
        await onUpdate(editItem.id, form);
        toast.success("Competitor updated");
      } else {
        await onCreate(form);
        toast.success("Competitor added");
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await onDelete(id);
      toast.success("Competitor deleted");
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
        <div className="flex items-center justify-center py-8">
          <span className="loading loading-spinner loading-md text-primary" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-base-100 rounded-2xl border border-base-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-base-200">
          <h3 className="font-semibold">Competitors ({competitors.length})</h3>
          <button onClick={openCreate} className="btn btn-primary btn-sm gap-1.5">
            <Plus size={15} /> Add
          </button>
        </div>

        {competitors.length === 0 ? (
          <div className="p-8 text-center text-base-content/50 text-sm">
            No competitors found. Add one manually or use "Nearby" to search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-xs uppercase text-base-content/50">
                  <th>Name</th>
                  <th>Location</th>
                  <th>Rating</th>
                  <th className="text-right">Monthly</th>
                  <th className="text-right">Quarterly</th>
                  <th className="text-right">Yearly</th>
                  <th>Facilities</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((c) => (
                  <tr key={c.id} className="hover">
                    <td className="font-medium">{c.name}</td>
                    <td className="text-xs text-base-content/60">
                      {[c.area, c.city].filter(Boolean).join(", ") || c.pincode || "—"}
                    </td>
                    <td>{c.rating ? <span className="badge badge-ghost badge-sm">{c.rating}</span> : "—"}</td>
                    <td className="text-right">{c.monthlyPrice ? `₹${c.monthlyPrice}` : "—"}</td>
                    <td className="text-right">{c.quarterlyPrice ? `₹${c.quarterlyPrice}` : "—"}</td>
                    <td className="text-right">{c.yearlyPrice ? `₹${c.yearlyPrice}` : "—"}</td>
                    <td className="max-w-[120px] truncate text-xs text-base-content/60">{c.facilities || "—"}</td>
                    <td className="text-right">
                      <button onClick={() => openEdit(c)} className="btn btn-ghost btn-xs btn-square"><Edit2 size={14} /></button>
                      <button onClick={() => setDeleteTarget(c)} className="btn btn-ghost btn-xs btn-square text-error"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-base-200">
            <span className="text-xs text-base-content/50">Page {page} of {totalPages}</span>
            <div className="join">
              <button className="join-item btn btn-sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>«</button>
              <button className="join-item btn btn-sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>»</button>
            </div>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Competitor" : "Add Competitor"}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Name *</span></label>
            <input name="name" value={form.name} onChange={handleChange} className="input input-bordered input-sm" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-control">
              <label className="label"><span className="label-text">City</span></label>
              <input name="city" value={form.city} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Area</span></label>
              <input name="area" value={form.area} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
          </div>
          <div className="form-control">
            <label className="label"><span className="label-text">Address</span></label>
            <input name="address" value={form.address} onChange={handleChange} className="input input-bordered input-sm" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div className="form-control">
              <label className="label"><span className="label-text">Pincode</span></label>
              <input name="pincode" value={form.pincode} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Rating</span></label>
              <input name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Monthly (₹)</span></label>
              <input name="monthlyPrice" type="number" value={form.monthlyPrice} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Quarterly (₹)</span></label>
              <input name="quarterlyPrice" type="number" value={form.quarterlyPrice} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-control">
              <label className="label"><span className="label-text">Yearly (₹)</span></label>
              <input name="yearlyPrice" type="number" value={form.yearlyPrice} onChange={handleChange} className="input input-bordered input-sm" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Facilities</span></label>
              <input name="facilities" value={form.facilities} onChange={handleChange} placeholder="comma separated" className="input input-bordered input-sm" />
            </div>
          </div>
          <div className="form-control">
            <label className="label"><span className="label-text">Notes</span></label>
            <textarea name="notes" value={form.notes} onChange={handleChange} className="textarea textarea-bordered textarea-sm" rows={2} />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? <span className="loading loading-spinner loading-xs" /> : null}
            {editItem ? "Update" : "Add"} Competitor
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Competitor"
        message={`Remove "${deleteTarget?.name}" from the list?`}
        onConfirm={() => handleDelete(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
