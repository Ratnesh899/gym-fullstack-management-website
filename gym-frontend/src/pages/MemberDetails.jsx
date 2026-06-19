import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Mail, Phone, Calendar, MapPin, User, CreditCard, ClipboardCheck } from "lucide-react";
import { getMember, deleteMember } from "../api/memberApi";
import { getMemberMemberships } from "../api/memberMembershipApi";
import { toast } from "react-hot-toast";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import Badge from "../components/ui/Badge";
import { formatDate, fullName } from "../utils/helpers";
import { formatCurrency } from "../utils/formatCurrency";
import { createColumnHelper } from "@tanstack/react-table";
import { useMemo } from "react";
import DataTable from "../components/tables/DataTable";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useNavigate } from "react-router-dom";

const columnHelper = createColumnHelper();

export default function MemberDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [memberRes, msRes] = await Promise.all([
        getMember(id),
        getMemberMemberships(id),
      ]);
      setMember(memberRes.data.data || memberRes.data);
      const msData = msRes.data.data || msRes.data || [];
      setMemberships(Array.isArray(msData) ? msData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = useMemo(() => [
    columnHelper.accessor("planId", {
      header: "Plan",
      cell: ({ getValue }) => getValue()?.slice(0, 8) || "—",
    }),
    columnHelper.accessor("startDate", {
      header: "Start",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    columnHelper.accessor("endDate", {
      header: "End",
      cell: ({ getValue }) => formatDate(getValue()),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => <Badge status={getValue()} />,
    }),
  ], []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMember(id);
      toast.success("Member deleted");
      navigate("/members");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;
  if (!member) return <ErrorState message="Member not found" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/members" className="btn btn-ghost btn-sm btn-square">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{fullName(member.firstName, member.lastName)}</h1>
          <p className="text-sm text-base-content/60">Member Profile</p>
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={() => setShowDelete(true)} className="btn btn-error btn-sm">Delete</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <User size={36} className="text-primary" strokeWidth={1.5} />
              </div>
              <h2 className="text-lg font-bold">{fullName(member.firstName, member.lastName)}</h2>
              <Badge status={member.status} className="mt-1" />
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-base-content/40" />
                <span>{member.email || "—"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={16} className="text-base-content/40" />
                <span>{member.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-3">
                <User size={16} className="text-base-content/40" />
                <span className="capitalize">{member.gender || "—"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-base-content/40" />
                <span>{formatDate(member.dateOfBirth) || "—"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-base-content/40" />
                <span>Joined {formatDate(member.joinDate)}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-base-content/40 mt-0.5" />
                <span>{member.address || "—"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <CreditCard size={18} />
              Membership History
            </h3>
            <DataTable
              columns={columns}
              data={memberships}
              loading={false}
              emptyTitle="No memberships"
              emptyDescription="This member has no membership history."
            />
          </div>

          <div className="bg-base-100 rounded-2xl border border-base-200 p-6 shadow-sm">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <ClipboardCheck size={18} />
              Attendance Overview
            </h3>
            <p className="text-sm text-base-content/50 py-8 text-center">Attendance records will appear here.</p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Member"
        message={`Delete ${fullName(member.firstName, member.lastName)}? This cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
