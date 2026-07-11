import { useState } from "react";
import {
  IconCoinRupee,
  IconX,
  IconPlus,
  IconSparkles,
} from "@tabler/icons-react";
import api from "../api/api";

export default function NewBudgetModal({
  isOpen,
  onClose,
  project,
  onEntryCreated,
}) {
  const [formData, setFormData] = useState({
    category: "Material",
    description: "",
    estimatedAmount: "",
    actualAmount: "",
    entryDate: new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const categories = [
    { value: "Material", label: "Material", color: "#38bdf8" },
    { value: "Labour", label: "Labour", color: "#34d399" },
    { value: "Equipment", label: "Equipment", color: "#fbbf24" },
    { value: "Other", label: "Other", color: "#a78bfa" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.description ||
      !formData.estimatedAmount ||
      !formData.actualAmount
    ) {
      setError("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...formData,
        estimatedAmount: parseFloat(formData.estimatedAmount),
        actualAmount: parseFloat(formData.actualAmount),
        projectId: project.id,
      };
      const response = await api.post("/budget", payload);
      onEntryCreated(response.data);
      setFormData({
        category: "Material",
        description: "",
        estimatedAmount: "",
        actualAmount: "",
        entryDate: new Date().toISOString().split("T")[0],
      });
      onClose();
    } catch (err) {
      setError("Failed to create entry");
    } finally {
      setLoading(false);
    }
  };

  const variance =
    formData.estimatedAmount && formData.actualAmount
      ? (
          ((parseFloat(formData.actualAmount) -
            parseFloat(formData.estimatedAmount)) /
            parseFloat(formData.estimatedAmount)) *
          100
        ).toFixed(1)
      : null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="relative w-full max-w-[500px] pointer-events-auto">
          <div className="relative bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] overflow-hidden shadow-2xl">
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(251,191,36,0.5), transparent)",
              }}
            />

            <div className="px-6 py-5 border-b border-white/[0.04] flex items-start justify-between">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-xl bg-[#fbbf24]/[0.12] border border-[#fbbf24]/25 flex items-center justify-center">
                  <IconCoinRupee
                    size={18}
                    className="text-[#fbbf24]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-base font-medium text-[#eef1f8] tracking-tight">
                    Add budget entry
                  </div>
                  <div className="text-[11.5px] text-[#3a4358] mt-0.5">
                    {project?.name || "Project"} · Track expense
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480]"
              >
                <IconX size={14} stroke={1.75} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5">
              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Category<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, category: cat.value })
                      }
                      className="px-2 py-2 rounded-[10px] text-[11px] font-medium border transition-all flex items-center justify-center gap-1.5"
                      style={
                        formData.category === cat.value
                          ? {
                              background: `${cat.color}15`,
                              borderColor: `${cat.color}55`,
                              color: cat.color,
                            }
                          : {
                              background: "rgba(255,255,255,0.02)",
                              borderColor: "rgba(255,255,255,0.07)",
                              color: "#4f6480",
                            }
                      }
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-sm"
                        style={{ background: cat.color }}
                      />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Description<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="e.g. Cement and steel for foundation"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                    Estimated<span className="text-rose-400 ml-0.5">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4f6480] pointer-events-none">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={formData.estimatedAmount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          estimatedAmount: e.target.value,
                        })
                      }
                      placeholder="150000"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] pl-8 pr-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                    Actual<span className="text-rose-400 ml-0.5">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4f6480] pointer-events-none">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={formData.actualAmount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          actualAmount: e.target.value,
                        })
                      }
                      placeholder="162000"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] pl-8 pr-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20"
                    />
                  </div>
                </div>
              </div>

              {variance !== null && (
                <div
                  className="mb-4 flex items-center justify-between px-3 py-2 rounded-lg"
                  style={{
                    background:
                      Math.abs(variance) > 20
                        ? "rgba(244,63,94,0.06)"
                        : "rgba(52,211,153,0.06)",
                    border: `0.5px solid ${Math.abs(variance) > 20 ? "rgba(244,63,94,0.2)" : "rgba(52,211,153,0.2)"}`,
                  }}
                >
                  <span className="text-[11px] text-[#8b93a8]">Variance</span>
                  <span
                    className="text-[13px] font-medium tabular-nums"
                    style={{
                      color: Math.abs(variance) > 20 ? "#fb7185" : "#34d399",
                    }}
                  >
                    {variance > 0 ? "+" : ""}
                    {variance}%
                  </span>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Entry date
                </label>
                <input
                  type="date"
                  value={formData.entryDate}
                  onChange={(e) =>
                    setFormData({ ...formData, entryDate: e.target.value })
                  }
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fbbf24]/20"
                  style={{ colorScheme: "dark" }}
                />
              </div>

              <div className="flex gap-2.5 bg-[#a78bfa]/[0.05] border border-[#a78bfa]/[0.14] rounded-xl p-3 mb-4">
                <div className="w-6 h-6 rounded-lg bg-[#a78bfa]/10 flex items-center justify-center flex-shrink-0">
                  <IconSparkles
                    size={12}
                    className="text-[#a78bfa]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-[11.5px] font-medium text-[#c4b5fd]">
                    AI analysis available
                  </div>
                  <div className="text-[10.5px] text-[#3a4358] mt-0.5 leading-relaxed">
                    After saving, click "Analyze" to let Gemini flag anomalies
                    and explain variance.
                  </div>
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
                  onClick={onClose}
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
                  {loading ? "Saving..." : "Save entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
