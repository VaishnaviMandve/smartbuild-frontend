import { useState } from "react";
import {
  IconFileAnalytics,
  IconX,
  IconSparkles,
  IconPlus,
} from "@tabler/icons-react";
import api from "../api/api";

export default function NewReportModal({
  isOpen,
  onClose,
  project,
  onReportCreated,
}) {
  const [formData, setFormData] = useState({
    rawInput: "",
    reportDate: new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.rawInput.trim() || !formData.reportDate) {
      setError("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const payload = { ...formData, projectId: project.id };
      const response = await api.post("/reports", payload);
      onReportCreated(response.data);
      setFormData({
        rawInput: "",
        reportDate: new Date().toISOString().split("T")[0],
      });
      onClose();
    } catch (err) {
      setError("Failed to create report");
    } finally {
      setLoading(false);
    }
  };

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
                  "linear-gradient(90deg, transparent, rgba(167,139,250,0.5), transparent)",
              }}
            />

            <div className="px-6 py-5 border-b border-white/[0.04] flex items-start justify-between">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-xl bg-[#a78bfa]/[0.12] border border-[#a78bfa]/25 flex items-center justify-center">
                  <IconFileAnalytics
                    size={18}
                    className="text-[#a78bfa]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-base font-medium text-[#eef1f8] tracking-tight">
                    New daily report
                  </div>
                  <div className="text-[11.5px] text-[#3a4358] mt-0.5">
                    {project?.name || "Project"} · Site update log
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
                  Report date<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <input
                  type="date"
                  value={formData.reportDate}
                  onChange={(e) =>
                    setFormData({ ...formData, reportDate: e.target.value })
                  }
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] outline-none focus:border-[#a78bfa] focus:ring-2 focus:ring-[#a78bfa]/20"
                  style={{ colorScheme: "dark" }}
                />
              </div>

              <div className="mb-4">
                <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                  Site update<span className="text-rose-400 ml-0.5">*</span>
                </label>
                <textarea
                  value={formData.rawInput}
                  onChange={(e) =>
                    setFormData({ ...formData, rawInput: e.target.value })
                  }
                  placeholder="Foundation work at 60%. Cement poured in sections A and B. 25 workers present. No delays reported."
                  rows={5}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#a78bfa] focus:ring-2 focus:ring-[#a78bfa]/20 resize-none leading-relaxed"
                />
                <div className="text-[10.5px] text-[#3a4358] mt-1.5">
                  Write casually — OpenAI will convert this into a professional
                  report.
                </div>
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
                    AI generation available
                  </div>
                  <div className="text-[10.5px] text-[#3a4358] mt-0.5 leading-relaxed">
                    After saving, click "Generate with OpenAI" to transform this
                    into a professional formatted report.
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
                  {loading ? "Saving..." : "Save report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
