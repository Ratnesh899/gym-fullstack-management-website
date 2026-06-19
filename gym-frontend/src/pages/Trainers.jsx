import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getTrainers, createTrainer, updateTrainer, deleteTrainer } from "../api/trainerApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ErrorAlert from "../components/ui/ErrorAlert";
import TrainerForm from "../components/forms/TrainerForm";
import { createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper();

export default function Trainers() {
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
      const res = await getTrainers(params);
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
    columnHelper.accessor("firstName", {
      header: "Name",
      cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}`,
    }),
    columnHelper.accessor("email", { header: "Email" }),
    columnHelper.accessor("phone", { header: "Phone" }),
    columnHelper.accessor("specialization", { header: "Specialization" }),
    columnHelper.accessor("salary", {
      header: "Salary",
      cell: ({ getValue }) => getValue() ? `₹${Number(getValue()).toLocaleString()}` : "—",
    }),
  ], []);

  const handleSearch = (val) => { setSearch(val); setPage(1); };

  const openCreate = () => { setEditItem(null); setModalOpen(true); };
  const openEdit = (row) => { setEditItem(row); setModalOpen(true); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = { ...formData };
      Object.keys(payload).forEach((k) => { if (!payload[k]) delete payload[k]; });

      if (editItem) {
        await updateTrainer(editItem.id, payload);
        toast.success("Trainer updated");
      } else {
        await createTrainer(payload);
        toast.success("Trainer created");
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
      await deleteTrainer(deleteTarget.id);
      toast.success("Trainer deleted");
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
      <PageHeader title="Trainers" description="Manage gym trainers">
        <SearchInput value={search} onChange={handleSearch} placeholder="Search trainers..." />
        <button onClick={openCreate} className="btn btn-primary btn-sm"><Plus size={16} />Add Trainer</button>
      </PageHeader>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          emptyTitle="No trainers found"
          emptyAction={<button onClick={openCreate} className="btn btn-primary btn-sm">Add Trainer</button>}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Trainer" : "Add Trainer"}>
        <TrainerForm initial={editItem} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Trainer" message={`Delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}?`} loading={deleting} />
    </div>
  );
}
