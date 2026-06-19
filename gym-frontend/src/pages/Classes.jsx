import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getClasses, createClass, updateClass, deleteClass } from "../api/classApi";
import { getTrainers } from "../api/trainerApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ErrorAlert from "../components/ui/ErrorAlert";
import ClassForm from "../components/forms/ClassForm";
import { formatDateTime } from "../utils/helpers";
import { createColumnHelper } from "@tanstack/react-table";

const columnHelper = createColumnHelper();

export default function Classes() {
  const [data, setData] = useState([]);
  const [trainers, setTrainers] = useState([]);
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
      const [classesRes, trainersRes] = await Promise.all([
        getClasses(params),
        getTrainers({ limit: 100 }),
      ]);

      const body = classesRes.data;
      if (body.data) {
        setData(body.data);
        setTotalPages(body.pagination?.totalPages || 1);
      } else if (Array.isArray(body)) {
        setData(body);
        setTotalPages(1);
      }

      const tData = trainersRes.data.data || trainersRes.data || [];
      setTrainers(Array.isArray(tData) ? tData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = useMemo(() => [
    columnHelper.accessor("name", { header: "Class Name" }),
    columnHelper.accessor("trainerId", {
      header: "Trainer",
      cell: ({ getValue }) => {
        const t = trainers.find((tr) => tr.id === getValue());
        return t ? `${t.firstName} ${t.lastName}` : "—";
      },
    }),
    columnHelper.accessor("schedule", {
      header: "Schedule",
      cell: ({ getValue }) => formatDateTime(getValue()),
    }),
    columnHelper.accessor("durationMinutes", {
      header: "Duration",
      cell: ({ getValue }) => `${getValue} min`,
    }),
    columnHelper.accessor("capacity", {
      header: "Capacity",
      cell: ({ getValue }) => getValue || "—",
    }),
  ], [trainers]);

  const handleSearch = (val) => { setSearch(val); setPage(1); };

  const openCreate = () => { setEditItem(null); setModalOpen(true); };
  const openEdit = (row) => { setEditItem(row); setModalOpen(true); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        trainerId: formData.trainerId,
        schedule: new Date(formData.schedule).toISOString(),
        durationMinutes: Number(formData.durationMinutes),
        capacity: formData.capacity ? Number(formData.capacity) : 20,
      };

      if (editItem) {
        await updateClass(editItem.id, payload);
        toast.success("Class updated");
      } else {
        await createClass(payload);
        toast.success("Class created");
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
      await deleteClass(deleteTarget.id);
      toast.success("Class deleted");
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
      <PageHeader title="Classes" description="Manage gym classes and schedules">
        <SearchInput value={search} onChange={handleSearch} placeholder="Search classes..." />
        <button onClick={openCreate} className="btn btn-primary btn-sm"><Plus size={16} />Add Class</button>
      </PageHeader>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable columns={columns} data={data} loading={loading} onEdit={openEdit} onDelete={setDeleteTarget}
          emptyTitle="No classes found" emptyAction={<button onClick={openCreate} className="btn btn-primary btn-sm">Add Class</button>}
          page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Class" : "Add Class"} size="lg">
        <ClassForm initial={editItem} trainers={trainers} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Class" message={`Delete "${deleteTarget?.name}"?`} loading={deleting} />
    </div>
  );
}
