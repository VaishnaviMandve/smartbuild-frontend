import { useState, useEffect } from "react";
import {
  IconStack2,
  IconX,
  IconSparkles,
  IconPlus,
  IconShovel,
  IconBuilding,
  IconBolt,
  IconPaint,
  IconChartDots3,
  IconMinus,
} from "@tabler/icons-react";
import api from "../api/api";

export default function NewPhaseModal({
  isOpen,
  onClose,
  project,
  existingPhases = [],
  existingPhase = null,
  onPhaseCreated,
  onPhaseUpdated,
}) {
  const [formData, setFormData] = useState({
    name: "",
    orderNumber: 1,
    startDate: "",
    expectedEndDate: "",
    status: "NotStarted",
  });
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-set order number based on existing phases
  useEffect(() => {
    if (isOpen) {
      if (existingPhase) {
        setFormData({
          name: existingPhase.name || "",
          orderNumber: existingPhase.orderNumber || 1,
          startDate: existingPhase.startDate || "",
          expectedEndDate: existingPhase.expectedEndDate || "",
          status: existingPhase.status || "NotStarted",
        });
      } else {
        setFormData((prev) => ({
          ...prev,
          orderNumber: (existingPhases.length || 0) + 1,
        }));
      }
    }
  }, [isOpen, existingPhases.length, existingPhase]);

  if (!isOpen) return null;

  const templates = [
    {
      id: "foundation",
      name: "Foundation",
      icon: IconShovel,
      defaultName: "Foundation",
    },
    {
      id: "structure",
      name: "Structure",
      icon: IconBuilding,
      defaultName: "Structural Framework",
    },
    {
      id: "electrical",
      name: "Electrical",
      icon: IconBolt,
      defaultName: "Electrical & Plumbing",
    },
    {
      id: "finishing",
      name: "Finishing",
      icon: IconPaint,
      defaultName: "Finishing & Interior",
    },
  ];

  const statusOptions = [
    { value: "NotStarted", label: "Not started", color: "#94a3b8" },
    { value: "InProgress", label: "In progress", color: "#38bdf8" },
    { value: "Completed", label: "Completed", color: "#34d399" },
  ];

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setError("");
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template.id);
    setFormData({ ...formData, name: template.defaultName });
  };

  const handleOrderChange = (delta) => {
    const newOrder = Math.max(1, formData.orderNumber + delta);
    setFormData({ ...formData, orderNumber: newOrder });
  };

  const calculateDays = (start, end) => {
    if (!start || !end) return null;
    const diff = new Date(end) - new Date(start);
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  };

  const formatShortDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.startDate || !formData.expectedEndDate) {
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
        orderNumber: formData.orderNumber,
        startDate: formData.startDate,
        expectedEndDate: formData.expectedEndDate,
        status: formData.status,
        projectId: project.id,
      };

      if (existingPhase) {
        const response = await api.put(`/phases/${existingPhase.id}`, payload);
        onPhaseUpdated(response.data);
      } else {
        const response = await api.post("/phases", payload);
        onPhaseCreated(response.data);
      }

      handleReset();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${existingPhase ? "update" : "create"} phase`,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (!existingPhase) {
      setFormData({
        name: "",
        orderNumber: (existingPhases.length || 0) + 1,
        startDate: "",
        expectedEndDate: "",
        status: "NotStarted",
      });
    }
    setSelectedTemplate(null);
  };

  const handleClose = () => {
    handleReset();
    setError("");
    onClose();
  };

  const newPhaseDays = calculateDays(
    formData.startDate,
    formData.expectedEndDate,
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none overflow-y-auto">
        <div className="relative w-full max-w-[560px] pointer-events-auto my-6">
          {/* Ambient glows */}
          <div
            className="absolute -top-24 -left-12 w-96 h-72 pointer-events-none"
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
            <div className="px-6 py-5 border-b border-white/[0.04] flex items-start justify-between">
              <div className="flex gap-3 items-center">
                <div className="w-[42px] h-[42px] rounded-xl bg-[#5e6ad2]/[0.12] border border-[#5e6ad2]/25 flex items-center justify-center">
                  <IconStack2
                    size={20}
                    className="text-[#7c88f8]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-base font-medium text-[#eef1f8] tracking-tight">
                    {existingPhase
                      ? "Edit construction phase"
                      : "Add construction phase"}
                  </div>
                  <div className="text-[11.5px] text-[#3a4358] mt-0.5">
                    {project?.name || "Project"} · Phase {formData.orderNumber}{" "}
                    of your project timeline
                  </div>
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
              {/* Template picker */}
              <div className="mb-4.5">
                <div className="text-[11px] text-[#8b93a8] font-medium mb-2.5 flex items-center gap-1.5">
                  Start from a template
                  <span className="text-[9.5px] text-[#a78bfa] bg-[#a78bfa]/[0.09] border border-[#a78bfa]/[0.16] px-1.5 py-0.5 rounded flex items-center gap-1">
                    <IconSparkles size={10} stroke={2} />
                    Suggested
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {templates.map((tpl) => {
                    const Icon = tpl.icon;
                    const isSelected = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleTemplateSelect(tpl)}
                        className={`px-2 py-3 rounded-xl text-center transition-all ${
                          isSelected
                            ? "bg-[#5e6ad2]/[0.09] border border-[#5e6ad2]/35"
                            : "bg-white/[0.02] border border-white/[0.06] hover:border-white/15"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 mx-auto mb-1.5 rounded-[9px] flex items-center justify-center ${
                            isSelected
                              ? "bg-[#5e6ad2]/[0.14]"
                              : "bg-white/[0.03]"
                          }`}
                        >
                          <Icon
                            size={16}
                            stroke={1.75}
                            className={
                              isSelected ? "text-[#7c88f8]" : "text-[#8b93a8]"
                            }
                          />
                        </div>
                        <div
                          className={`text-[11px] font-medium ${
                            isSelected ? "text-[#c7cdf8]" : "text-[#6b7590]"
                          }`}
                        >
                          {tpl.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Order + Name */}
              <div className="grid grid-cols-[100px_1fr] gap-2.5 mb-3.5">
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                    Order
                  </label>
                  <div className="flex items-center gap-1 bg-white/[0.03] border border-white/[0.08] rounded-[10px] p-1">
                    <button
                      type="button"
                      onClick={() => handleOrderChange(-1)}
                      className="w-7 h-7 rounded-[7px] bg-white/[0.03] hover:bg-white/[0.06] text-[#6b7590] flex items-center justify-center transition-colors"
                    >
                      <IconMinus size={12} stroke={2} />
                    </button>
                    <div className="flex-1 text-center text-[15px] font-medium text-[#eef1f8] tabular-nums">
                      {String(formData.orderNumber).padStart(2, "0")}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOrderChange(1)}
                      className="w-7 h-7 rounded-[7px] bg-white/[0.03] hover:bg-white/[0.06] text-[#6b7590] flex items-center justify-center transition-colors"
                    >
                      <IconPlus size={12} stroke={2} />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                    Phase name<span className="text-rose-400 ml-0.5">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="e.g. Foundation, Structural Framework"
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3 mb-3.5">
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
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
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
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

              {/* Status */}
              <div className="mb-3.5">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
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
                          ? "text-white"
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

              {/* Timeline preview */}
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3.5 mb-3">
                <div className="text-[10px] text-[#3a4358] font-medium uppercase tracking-widest mb-2.5 flex items-center gap-1">
                  <IconChartDots3 size={11} stroke={1.75} />
                  Timeline preview
                </div>

                {/* Existing phases */}
                {existingPhases
                  .filter((p) => !existingPhase || p.id !== existingPhase.id)
                  .map((phase, idx) => (
                    <div
                      key={phase.id}
                      className="flex items-center gap-2.5 py-2 border-b border-white/[0.03] last:border-b-0"
                    >
                      <div className="w-6 h-6 rounded-md bg-white/[0.03] border border-white/[0.06] text-[10px] text-[#5a6478] font-mono flex items-center justify-center flex-shrink-0">
                        {String(phase.orderNumber || idx + 1).padStart(2, "0")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11.5px] text-[#c2c9d9] font-medium truncate">
                          {phase.name}
                        </div>
                        <div className="text-[10px] text-[#3a4358] mt-0.5">
                          {formatShortDate(phase.startDate)} →{" "}
                          {formatShortDate(phase.expectedEndDate)}
                        </div>
                      </div>
                      <div className="text-[10px] text-[#5a6478] font-mono">
                        {calculateDays(phase.startDate, phase.expectedEndDate)}d
                      </div>
                    </div>
                  ))}

                {/* New phase preview */}
                {!existingPhase && (formData.name || formData.startDate) && (
                  <div className="flex items-center gap-2.5 py-2 px-3 -mx-3 mt-2 bg-[#5e6ad2]/[0.05] border border-[#5e6ad2]/15 rounded-lg">
                    <div className="w-6 h-6 rounded-md bg-[#5e6ad2]/[0.15] border border-[#5e6ad2]/35 text-[10px] text-[#c7cdf8] font-mono flex items-center justify-center flex-shrink-0">
                      {String(formData.orderNumber).padStart(2, "0")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11.5px] text-[#c2c9d9] font-medium flex items-center gap-1.5">
                        {formData.name || "Unnamed phase"}
                        <span className="text-[8.5px] text-[#a78bfa] bg-[#a78bfa]/10 px-1.5 py-0.5 rounded font-medium">
                          NEW
                        </span>
                      </div>
                      <div className="text-[10px] text-[#3a4358] mt-0.5">
                        {formatShortDate(formData.startDate)} →{" "}
                        {formatShortDate(formData.expectedEndDate)}
                      </div>
                    </div>
                    {newPhaseDays !== null && (
                      <div className="text-[10px] text-[#5a6478] font-mono">
                        {newPhaseDays}d
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* AI hint */}
              <div className="flex gap-2.5 bg-[#a78bfa]/[0.05] border border-[#a78bfa]/[0.14] rounded-xl p-3 mb-4">
                <div className="w-6.5 h-6.5 rounded-lg bg-[#a78bfa]/10 flex items-center justify-center flex-shrink-0">
                  <IconSparkles
                    size={13}
                    className="text-[#a78bfa]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-[#c4b5fd]">
                    Add tasks after creation
                  </div>
                  <div className="text-[10.5px] text-[#3a4358] mt-0.5 leading-relaxed">
                    Once this phase is created, add tasks to enable OpenAI's
                    delay risk analysis and progress tracking.
                  </div>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 mb-3">
                  {error}
                </div>
              )}

              {/* Footer */}
              <div className="flex gap-2.5 pt-4 pb-5 border-t border-white/[0.04] -mx-6 px-6 mt-2 bg-white/[0.01]">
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
                  className="flex-[2] py-2.5 rounded-[10px] text-[12.5px] font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-60"
                  style={{
                    background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                    boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
                  }}
                >
                  <IconPlus size={14} stroke={2} />
                  {loading
                    ? existingPhase
                      ? "Saving..."
                      : "Adding phase..."
                    : existingPhase
                      ? "Save changes"
                      : "Add phase to project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
