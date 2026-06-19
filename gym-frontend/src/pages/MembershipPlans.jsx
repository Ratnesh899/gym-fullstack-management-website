import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getPlans, createPlan, updatePlan, deletePlan } from "../api/planApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ErrorAlert from "../components/ui/ErrorAlert";
import PlanForm from "../components/forms/PlanForm";
import { createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper();

export default function MembershipPlans() {
  const [data, setData] = useState([]);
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await getPlans(params);
      const body = res.data;
      if (body.data) {
        setData(body.data);
        setTotalPages(body.pagination?.totalPages || 1);
      } else if (Array.isArray(body)) {
        setData(body);
        setTotalPages(1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = useMemo(() => [
    columnHelper.accessor("name", { header: "Plan Name" }),
    columnHelper.accessor("durationDays", {
      header: "Duration",
      cell: ({ getValue }) => `${getValue()} days`,
    }),
    columnHelper.accessor("price", {
      header: "Price",
      cell: ({ getValue }) => `₹${Number(getValue()).toLocaleString()}`,
    }),
    columnHelper.accessor("description", { header: "Description" }),
  ], []);

  const handleSearch = (val) => { setSearch(val); setPage(1); };

  const openCreate = () => { setEditItem(null); setModalOpen(true); };
  const openEdit = (row) => { setEditItem(row); setModalOpen(true); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        durationDays: Number(formData.durationDays),
        price: Number(formData.price),
        description: formData.description || undefined,
      };

      if (editItem) {
        await updatePlan(editItem.id, payload);
        toast.success("Plan updated");
      } else {
        await createPlan(payload);
        toast.success("Plan created");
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
      await deletePlan(deleteTarget.id);
      toast.success("Plan deleted");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (error && !data.length) return <ErrorAlert message={error} onRetry={fetchData} />;

  return (
    <div>
      <PageHeader title="Membership Plans" description="Manage membership plans and pricing">
        <SearchInput value={search} onChange={handleSearch} placeholder="Search plans..." />
        <button onClick={openCreate} className="btn btn-primary btn-sm"><Plus size={16} />Add Plan</button>
      </PageHeader>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable columns={columns} data={data} loading={loading} onEdit={openEdit} onDelete={setDeleteTarget}
          emptyTitle="No plans found" emptyAction={<button onClick={openCreate} className="btn btn-primary btn-sm">Add Plan</button>}
          page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Plan" : "Add Plan"}>
        <PlanForm initial={editItem} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Plan" message={`Delete "${deleteTarget?.name}"?`} loading={deleting} />
    </div>
  );
}
