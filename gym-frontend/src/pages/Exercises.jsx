import { useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import {
  Plus, RefreshCw, Search, X, Dumbbell, TrendingUp, Monitor, AlertTriangle,
} from "lucide-react";
import { getExercises, createExercise, updateExercise, deleteExercise } from "../api/exerciseApi";
import PageHeader from "../components/ui/PageHeader";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useAuth } from "../context/AuthContext";

const DIFFICULTIES = ["beginner", "intermediate", "advanced"];
const CATEGORIES = ["Strength", "Cardio", "Flexibility", "Mobility", "Bodyweight", "Machine", "Free Weight"];
const EQUIPMENT_OPTIONS = ["None", "Barbell", "Dumbbell", "Bench", "Cable Machine", "Pull-up Bar", "Parallel Bars", "Machine", "Treadmill", "Stationary Bike", "Rowing Machine", "Jump Rope", "Kettlebell", "Resistance Band"];

const difficultyStyle = (d) => {
  if (d === "beginner") return "badge-success";
  if (d === "intermediate") return "badge-warning";
  if (d === "advanced") return "badge-error";
  return "badge-ghost";
};

const MUSCLE_GROUP_ICONS = {
  Chest: "🏋️", Back: "🔙", Shoulders: "🔺", Biceps: "💪", Triceps: "💪",
  Legs: "🦵", Glutes: "🍑", Abs: "🫧", Core: "🎯", "Full Body": "🧘", Cardio: "🏃",
};

export default function Exercises() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterMuscle, setFilterMuscle] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [filterEquipment, setFilterEquipment] = useState("");

  const [detailExercise, setDetailExercise] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", muscleGroup: "", category: "", equipment: "", difficulty: "beginner", instructions: "", commonMistakes: "", safetyTips: "", caloriesBurnedPerMinute: "", videoUrl: "", videoEmbedUrl: "", youtubeUrl: "" });

  const fetchData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = { page, limit: 20, search };
      if (filterMuscle) params.muscleGroup = filterMuscle;
      if (filterDifficulty) params.difficulty = filterDifficulty;
      if (filterEquipment) params.equipment = filterEquipment;
      const res = await getExercises(params);
      setExercises(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [page, search, filterMuscle, filterDifficulty, filterEquipment]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const muscleGroups = useMemo(() =>
    [...new Set(exercises.map((e) => e.muscleGroup).filter(Boolean))],
    [exercises]
  );

  const openDetail = (ex) => setDetailExercise(ex);

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: "", muscleGroup: "", category: "", equipment: "", difficulty: "beginner", instructions: "", commonMistakes: "", safetyTips: "", caloriesBurnedPerMinute: "", videoUrl: "", videoEmbedUrl: "", youtubeUrl: "" });
    setModalOpen(true);
  };

  const openEdit = (ex) => {
    setEditItem(ex);
    setForm({
      name: ex.name || "",
      muscleGroup: ex.muscleGroup || "",
      category: ex.category || "",
      equipment: ex.equipment || "",
      difficulty: ex.difficulty || "beginner",
      instructions: ex.instructions || "",
      commonMistakes: ex.commonMistakes || "",
      safetyTips: ex.safetyTips || "",
      caloriesBurnedPerMinute: ex.caloriesBurnedPerMinute || "",
      videoUrl: ex.videoUrl || "",
      videoEmbedUrl: ex.videoEmbedUrl || "",
      youtubeUrl: ex.youtubeUrl || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      if (editItem) { await updateExercise(editItem.id, form); toast.success("Exercise updated"); }
      else { await createExercise(form); toast.success("Exercise created"); }
      setModalOpen(false); fetchData();
    } catch (err) { toast.error(err.message); } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteExercise(deleteTarget.id); toast.success("Exercise deleted"); setDeleteTarget(null); fetchData(); }
    catch (err) { toast.error(err.message); } finally { setDeleting(false); }
  };

  const hasFilters = filterMuscle || filterDifficulty || filterEquipment;

  return (
    <div>
      <PageHeader title="Exercise Library" description="Browse, search, and manage exercises">
        <div className="join flex-1 max-w-md">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input input-bordered input-sm join-item w-full" placeholder="Search exercises..." />
          <button onClick={() => setSearch("")} className="btn btn-ghost btn-sm join-item"><Search size={14} /></button>
        </div>
        <button onClick={fetchData} className="btn btn-ghost btn-sm"><RefreshCw size={16} /></button>
        {isAdmin && <button onClick={openCreate} className="btn btn-primary btn-sm"><Plus size={16} />Add Exercise</button>}
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select value={filterMuscle} onChange={(e) => { setFilterMuscle(e.target.value); setPage(1); }}
          className="select select-bordered select-xs">
          <option value="">All Muscles</option>
          {muscleGroups.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={filterDifficulty} onChange={(e) => { setFilterDifficulty(e.target.value); setPage(1); }}
          className="select select-bordered select-xs">
          <option value="">All Levels</option>
          {DIFFICULTIES.map((d) => <option key={d} value={d} className="capitalize">{d}</option>)}
        </select>
        <select value={filterEquipment} onChange={(e) => { setFilterEquipment(e.target.value); setPage(1); }}
          className="select select-bordered select-xs">
          <option value="">All Equipment</option>
          {EQUIPMENT_OPTIONS.map((eq) => <option key={eq} value={eq}>{eq}</option>)}
        </select>
        {hasFilters && (
          <button onClick={() => { setFilterMuscle(""); setFilterDifficulty(""); setFilterEquipment(""); setPage(1); }}
            className="btn btn-ghost btn-xs text-error gap-1">
            <X size={12} /> Clear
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

      {loading ? (
        <div className="flex justify-center py-20"><span className="loading loading-spinner loading-lg" /></div>
      ) : exercises.length === 0 ? (
        <div className="text-center py-20 text-base-content/50">
          <Dumbbell size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No exercises found</p>
          <p className="text-sm mt-1">Try adjusting your filters or add a new exercise.</p>
          {isAdmin && <button onClick={openCreate} className="btn btn-primary btn-sm mt-4"><Plus size={16} />Add Exercise</button>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {exercises.map((ex) => (
              <div key={ex.id}
                className="bg-base-100 rounded-2xl border border-base-200 p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                onClick={() => openDetail(ex)}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold group-hover:text-primary transition-colors">{ex.name}</h3>
                    {ex.muscleGroup && (
                      <p className="text-xs text-base-content/50 mt-0.5">
                        {MUSCLE_GROUP_ICONS[ex.muscleGroup] || ""} {ex.muscleGroup}
                        {ex.equipment && ` \u00B7 ${ex.equipment}`}
                      </p>
                    )}
                  </div>
                  {ex.difficulty && (
                    <span className={`badge badge-sm ${difficultyStyle(ex.difficulty)} capitalize`}>{ex.difficulty}</span>
                  )}
                </div>

                {ex.caloriesBurnedPerMinute && (
                  <div className="flex items-center gap-1 text-xs text-base-content/50 mt-2">
                    <TrendingUp size={12} />
                    <span>~{ex.caloriesBurnedPerMinute} cal/min</span>
                  </div>
                )}

                {ex.instructions && (
                  <p className="text-xs text-base-content/60 mt-2 line-clamp-2">{ex.instructions}</p>
                )}

                {ex.videoEmbedUrl && (
                  <div className="mt-3 flex items-center gap-1 text-xs text-primary">
                    <Monitor size={12} />
                    <span>Watch Demo</span>
                  </div>
                )}

                {isAdmin && (
                  <div className="flex gap-1 mt-3 pt-2 border-t border-base-200 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); openEdit(ex); }}
                      className="btn btn-ghost btn-xs">Edit</button>
                    <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(ex); }}
                      className="btn btn-ghost btn-xs text-error">Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="btn btn-ghost btn-sm">Prev</button>
              <span className="flex items-center text-sm text-base-content/50">Page {page} of {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="btn btn-ghost btn-sm">Next</button>
            </div>
          )}
        </>
      )}

      <Modal isOpen={!!detailExercise} onClose={() => setDetailExercise(null)} title={detailExercise?.name || ""} size="lg">
        {detailExercise && (
          <div className="space-y-5">
            {detailExercise.videoEmbedUrl && (
              <div className="aspect-video rounded-xl overflow-hidden bg-black">
                <iframe src={detailExercise.videoEmbedUrl} title={detailExercise.name}
                  className="w-full h-full" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {detailExercise.muscleGroup && <span className="badge badge-outline">{MUSCLE_GROUP_ICONS[detailExercise.muscleGroup] || ""} {detailExercise.muscleGroup}</span>}
              {detailExercise.category && <span className="badge badge-outline">{detailExercise.category}</span>}
              {detailExercise.difficulty && <span className={`badge ${difficultyStyle(detailExercise.difficulty)} capitalize`}>{detailExercise.difficulty}</span>}
              {detailExercise.equipment && <span className="badge badge-outline">{detailExercise.equipment}</span>}
              {detailExercise.caloriesBurnedPerMinute && <span className="badge badge-outline">~{detailExercise.caloriesBurnedPerMinute} cal/min</span>}
            </div>

            {detailExercise.instructions && (
              <div>
                <h4 className="font-semibold mb-1">Instructions</h4>
                <p className="text-sm text-base-content/70 leading-relaxed">{detailExercise.instructions}</p>
              </div>
            )}

            {detailExercise.commonMistakes && (
              <div>
                <h4 className="font-semibold text-warning mb-1">Common Mistakes</h4>
                <p className="text-sm text-base-content/70">{detailExercise.commonMistakes}</p>
              </div>
            )}

            {detailExercise.safetyTips && (
              <div>
                <h4 className="font-semibold text-error mb-1">Safety Tips</h4>
                <p className="text-sm text-base-content/70">{detailExercise.safetyTips}</p>
              </div>
            )}

            {detailExercise.youtubeUrl && (
              <div className="pt-2">
                <a href={detailExercise.youtubeUrl} target="_blank" rel="noopener noreferrer"
                  className="btn btn-outline btn-sm gap-2">
                  <Monitor size={16} /> Watch on YouTube
                </a>
              </div>
            )}

            {isAdmin && (
              <div className="flex gap-2 pt-3 border-t border-base-200">
                <button onClick={() => { setDetailExercise(null); openEdit(detailExercise); }}
                  className="btn btn-primary btn-sm">Edit Exercise</button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? "Edit Exercise" : "Add Exercise"} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control col-span-2">
              <label className="label"><span className="label-text font-medium">Name *</span></label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input input-bordered" required />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Muscle Group</span></label>
              <input value={form.muscleGroup} onChange={(e) => setForm({ ...form, muscleGroup: e.target.value })} className="input input-bordered" placeholder="Chest, Back, Legs..." />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Category</span></label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="select select-bordered">
                <option value="">Select</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Equipment</span></label>
              <select value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} className="select select-bordered">
                <option value="">Select</option>
                {EQUIPMENT_OPTIONS.map((eq) => <option key={eq} value={eq}>{eq}</option>)}
              </select>
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Difficulty</span></label>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="select select-bordered">
                {DIFFICULTIES.map((d) => <option key={d} value={d} className="capitalize">{d}</option>)}
              </select>
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Cal/min</span></label>
              <input value={form.caloriesBurnedPerMinute} onChange={(e) => setForm({ ...form, caloriesBurnedPerMinute: e.target.value })}
                type="number" step="0.1" className="input input-bordered" placeholder="7.5" />
            </div>
          </div>
          <div className="form-control">
            <label className="label"><span className="label-text font-medium">Instructions</span></label>
            <textarea value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="textarea textarea-bordered" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Common Mistakes</span></label>
              <textarea value={form.commonMistakes} onChange={(e) => setForm({ ...form, commonMistakes: e.target.value })} className="textarea textarea-bordered" rows={2} />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Safety Tips</span></label>
              <textarea value={form.safetyTips} onChange={(e) => setForm({ ...form, safetyTips: e.target.value })} className="textarea textarea-bordered" rows={2} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Video URL</span></label>
              <input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} className="input input-bordered" placeholder="https://youtube.com/watch?v=..." />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">Embed URL</span></label>
              <input value={form.videoEmbedUrl} onChange={(e) => setForm({ ...form, videoEmbedUrl: e.target.value })} className="input input-bordered" placeholder="https://youtube.com/embed/..." />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text font-medium">YouTube Short</span></label>
              <input value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} className="input input-bordered" placeholder="https://youtu.be/..." />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-ghost">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <span className="loading loading-spinner loading-xs" /> : null}{editItem ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Exercise" message={`Delete ${deleteTarget?.name}?`} loading={deleting} />
    </div>
  );
}
