import { useState, useEffect } from "react";
import {
  IconChecklist,
  IconX,
  IconPlus,
  IconUser,
  IconCalendar,
} from "@tabler/icons-react";
import api from "../api/api";

export default function NewTaskModal({
  isOpen,
  onClose,
  phase,
  existingTask = null,
  onTaskCreated,
  onTaskUpdated,
}) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    progressPercent: 0,
    status: "Pending",
    assignedContractor: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (existingTask) {
        setFormData({
          title: existingTask.title || "",
          description: existingTask.description || "",
          deadline: existingTask.deadline || "",
          progressPercent: existingTask.progressPercent || 0,
          status: existingTask.status || "Pending",
          assignedContractor: existingTask.assignedContractor || "",
        });
      } else {
        setFormData({
          title: "",
          description: "",
          deadline: "",
          progressPercent: 0,
          status: "Pending",
          assignedContractor: "",
        });
      }
    }
  }, [isOpen, existingTask]);

  if (!isOpen) return null;

  const statusOptions = [
    { value: "Pending", label: "Pending", color: "#94a3b8" },
    { value: "InProgress", label: "In progress", color: "#38bdf8" },
    { value: "Done", label: "Done", color: "#34d399" },
    { value: "Delayed", label: "Delayed", color: "#fb7185" },
  ];

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.deadline) {
      setError("Title and deadline are required");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...formData,
        progressPercent: parseInt(formData.progressPercent) || 0,
        phaseId: phase.id,
      };

      if (existingTask) {
        const response = await api.put(`/tasks/${existingTask.id}`, payload);
        onTaskUpdated(response.data);
      } else {
        const response = await api.post("/tasks", payload);
        onTaskCreated(response.data);
      }

      handleReset();
      onClose();
    } catch (err) {
      setError(`Failed to ${existingTask ? "update" : "create"} task`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (!existingTask) {
      setFormData({
        title: "",
        description: "",
        deadline: "",
        progressPercent: 0,
        status: "Pending",
        assignedContractor: "",
      });
    }
  };

  const handleClose = () => {
    handleReset();
    setError("");
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none">
        <div className="relative w-full max-w-[480px] pointer-events-auto">
          <div className="relative bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] overflow-hidden shadow-2xl">
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(94,106,210,0.5), transparent)",
              }}
            />

            {/* Header */}
            <div className="px-6 py-5 border-b border-white/[0.04] flex items-start justify-between">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-xl bg-[#5e6ad2]/[0.12] border border-[#5e6ad2]/25 flex items-center justify-center">
                  <IconChecklist
                    size={18}
                    className="text-[#7c88f8]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-base font-medium text-[#eef1f8] tracking-tight">
                    {existingTask ? "Edit task" : "Add task"}
                  </div>
                  <div className="text-[11.5px] text-[#3a4358] mt-0.5">
                    Under phase:{" "}
                    <span className="text-[#8b93a8]">
                      {phase?.name || "Phase"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480]"
              >
                <IconX size={14} stroke={1.75} />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="px-6 py-5">
              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Task title<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="e.g. Excavation and trenching"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20"
                />
              </div>

              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="What does this task involve?"
                  rows={2}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                    Deadline<span className="text-rose-400 ml-0.5">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => handleChange("deadline", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20"
                    style={{ colorScheme: "dark" }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                    Progress %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.progressPercent}
                    onChange={(e) =>
                      handleChange("progressPercent", e.target.value)
                    }
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Contractor / Assignee
                </label>
                <div className="relative">
                  <IconUser
                    size={13}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4f6480]"
                    stroke={1.75}
                  />
                  <input
                    type="text"
                    value={formData.assignedContractor}
                    onChange={(e) =>
                      handleChange("assignedContractor", e.target.value)
                    }
                    placeholder="e.g. ABC Contractors"
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] pl-9 pr-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Status
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {statusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleChange("status", opt.value)}
                      className="px-2 py-2 rounded-[10px] text-[10.5px] font-medium border transition-all flex items-center justify-center gap-1"
                      style={
                        formData.status === opt.value
                          ? {
                              background: `${opt.color}18`,
                              borderColor: `${opt.color}55`,
                              color: opt.color,
                            }
                          : {
                              background: "rgba(255,255,255,0.02)",
                              borderColor: "rgba(255,255,255,0.07)",
                              color: "#4f6480",
                            }
                      }
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: opt.color }}
                      />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 mb-3">
                  {error}
                </div>
              )}

              <div className="flex gap-2.5 pt-4 border-t border-white/[0.04] -mx-6 px-6">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-[10px] text-[12.5px] font-medium text-[#8b93a8] bg-white/[0.03] border border-white/[0.07]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] py-2.5 rounded-[10px] text-[12.5px] font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-60"
                  style={{
                    background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                    boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
                  }}
                >
                  <IconPlus size={14} stroke={2} />
                  {loading
                    ? existingTask
                      ? "Saving..."
                      : "Adding..."
                    : existingTask
                      ? "Save changes"
                      : "Add task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
