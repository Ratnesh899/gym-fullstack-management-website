import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { getMembers, createMember, updateMember, deleteMember } from "../api/memberApi";
import DataTable from "../components/tables/DataTable";
import PageHeader from "../components/ui/PageHeader";
import SearchInput from "../components/ui/SearchInput";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ErrorAlert from "../components/ui/ErrorAlert";
import MemberForm from "../components/forms/MemberForm";
import { formatDate } from "../utils/helpers";
import StatusBadge from "../components/ui/StatusBadge";
import { createColumnHelper } from "@tanstack/react-table";
import { useMemo } from "react";

const columnHelper = createColumnHelper();

export default function Members() {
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
      const res = await getMembers(params);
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
    columnHelper.accessor("gender", {
      header: "Gender",
      cell: ({ getValue }) => getValue() ? getValue().charAt(0).toUpperCase() + getValue().slice(1) : "—",
    }),
    columnHelper.accessor("dateOfBirth", {
      header: "DOB",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    columnHelper.accessor("joinDate", {
      header: "Joined",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => <StatusBadge status={getValue()} />,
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
        await updateMember(editItem.id, payload);
        toast.success("Member updated");
      } else {
        await createMember(payload);
        toast.success("Member created");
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
      await deleteMember(deleteTarget.id);
      toast.success("Member deleted");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (error && !data.length) {
    return <ErrorAlert message={error} onRetry={fetchData} />;
  }

  return (
    <div>
      <PageHeader title="Members" description="Manage all gym members">
        <SearchInput value={search} onChange={handleSearch} placeholder="Search members..." />
        <button onClick={openCreate} className="btn btn-primary btn-sm">
          <Plus size={16} />
          Add Member
        </button>
      </PageHeader>

      <div className="bg-base-100 rounded-2xl border border-base-200 p-4 lg:p-6 shadow-sm">
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          error={error && data.length ? error : ""}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          emptyTitle="No members found"
          emptyDescription="Add your first member to get started."
          emptyAction={
            <button onClick={openCreate} className="btn btn-primary btn-sm">Add Member</button>
          }
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Member" : "Add Member"}
      >
        <MemberForm initial={editItem} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} loading={submitting} />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Member"
        message={`Delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
