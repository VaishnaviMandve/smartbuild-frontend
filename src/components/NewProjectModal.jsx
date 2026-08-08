import { useState } from "react";
import {
  IconBuildingPlus,
  IconX,
  IconSparkles,
  IconPlus,
} from "@tabler/icons-react";
import api from "../api/api";

export default function NewProjectModal({ isOpen, onClose, onProjectCreated }) {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    startDate: "",
    expectedEndDate: "",
    totalBudget: "",
    status: "Active",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    if (
      !formData.name ||
      !formData.startDate ||
      !formData.expectedEndDate ||
      !formData.totalBudget
    ) {
      setError("Please fill all required fields");
      return;
    }

    if (new Date(formData.expectedEndDate) <= new Date(formData.startDate)) {
      setError("End date must be after start date");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        location: formData.location,
        startDate: formData.startDate,
        expectedEndDate: formData.expectedEndDate,
        totalBudget: parseFloat(formData.totalBudget),
        status: formData.status,
      };

      const response = await api.post("/projects", payload);
      onProjectCreated(response.data); // notify parent
      handleReset();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      location: "",
      startDate: "",
      expectedEndDate: "",
      totalBudget: "",
      status: "Active",
    });
  };

  const handleClose = () => {
    handleReset();
    setError("");
    onClose();
  };

  const statusOptions = [
    { value: "Active", label: "Active", color: "#34d399" },
    { value: "OnHold", label: "On hold", color: "#fbbf24" },
    { value: "Planning", label: "Planning", color: "#38bdf8" },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="relative w-full max-w-[480px] pointer-events-auto">
          {/* Ambient glow */}
          <div
            className="absolute -top-24 -right-12 w-96 h-72 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse, rgba(94,106,210,0.15) 0%, transparent 65%)",
            }}
          />

          {/* Modal card */}
          <div className="relative bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] overflow-hidden shadow-2xl">
            {/* Top glow line */}
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(94,106,210,0.5), transparent)",
              }}
            />

            {/* Header */}
            <div className="px-6 pt-5.5 pb-0 flex items-start justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#5e6ad2]/[0.12] border border-[#5e6ad2]/25 flex items-center justify-center mb-3.5">
                  <IconBuildingPlus
                    size={19}
                    className="text-[#7c88f8]"
                    stroke={1.75}
                  />
                </div>
                <div className="text-[17px] font-medium text-[#eef1f8] tracking-tight">
                  Create new project
                </div>
                <div className="text-xs text-[#3a4358] mt-1">
                  Set up a construction project to start tracking phases,
                  budget, and AI insights
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480] hover:text-[#8b93a8] transition-colors"
              >
                <IconX size={14} stroke={1.75} />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="px-6 pt-5 pb-0">
              {/* Project name */}
              <div className="mb-[15px]">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-[7px]">
                  Project name<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Riverside Apartments"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                />
              </div>

              {/* Location */}
              <div className="mb-[15px]">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-[7px]">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  placeholder="e.g. Kharadi, Pune"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3 mb-[15px]">
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-[7px]">
                    Start date<span className="text-rose-400 ml-0.5">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleChange("startDate", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                    style={{ colorScheme: "dark" }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-[7px]">
                    Expected end date
                    <span className="text-rose-400 ml-0.5">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.expectedEndDate}
                    onChange={(e) =>
                      handleChange("expectedEndDate", e.target.value)
                    }
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                    style={{ colorScheme: "dark" }}
                  />
                </div>
              </div>

              {/* Budget */}
              <div className="mb-[15px]">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-[7px]">
                  Total budget<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4f6480] pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={formData.totalBudget}
                    onChange={(e) =>
                      handleChange("totalBudget", e.target.value)
                    }
                    placeholder="5000000"
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] pl-8 pr-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                  />
                </div>
                <div className="text-[10.5px] text-[#2d3548] mt-1.5">
                  Used for budget tracking and AI anomaly detection
                </div>
              </div>

              {/* Status */}
              <div className="mb-[15px]">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-[7px]">
                  Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {statusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleChange("status", opt.value)}
                      className={`px-2.5 py-2.5 rounded-[10px] text-[11.5px] font-medium border transition-all flex items-center justify-center gap-1.5 ${
                        formData.status === opt.value
                          ? "bg-emerald-500/[0.08] border-emerald-500/35 text-emerald-400"
                          : "bg-white/[0.02] border-white/[0.07] text-[#4f6480] hover:border-white/15"
                      }`}
                      style={
                        formData.status === opt.value
                          ? {
                              background: `${opt.color}15`,
                              borderColor: `${opt.color}55`,
                              color: opt.color,
                            }
                          : {}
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

              {/* AI note */}
              <div className="flex gap-2.5 bg-[#a78bfa]/[0.05] border border-[#a78bfa]/[0.14] rounded-xl p-3 mb-4">
                <div className="w-7 h-7 rounded-lg bg-[#a78bfa]/10 flex items-center justify-center flex-shrink-0">
                  <IconSparkles
                    size={14}
                    className="text-[#a78bfa]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-[#c4b5fd]">
                    AI features activate automatically
                  </div>
                  <div className="text-[10.5px] text-[#3a4358] mt-0.5 leading-relaxed">
                    Once phases and tasks are added, OpenAI will monitor budget
                    anomalies, generate daily reports, and predict delay risks.
                  </div>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 mb-3">
                  {error}
                </div>
              )}

              {/* Footer buttons */}
              <div className="flex gap-2.5 pt-4 pb-5 border-t border-white/[0.04] -mx-6 px-6 mt-1.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-[10px] text-[12.5px] font-medium text-[#8b93a8] bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.05] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] py-2.5 rounded-[10px] text-[12.5px] font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-60 transition-all"
                  style={{
                    background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                    boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
                  }}
                >
                  <IconPlus size={14} stroke={2} />
                  {loading ? "Creating..." : "Create project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
