import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Sidebar from "../components/Sidebar";
import NewReportModal from "../components/NewReportModal";
import {
  IconFileAnalytics,
  IconSparkles,
  IconClock,
  IconBrain,
  IconDownload,
  IconPlus,
  IconList,
  IconCalendar,
  IconNotes,
  IconShare,
  IconCopy,
  IconDotsVertical,
  IconRefresh,
  IconExternalLink,
  IconFile,
  IconLoader,
  IconArrowLeft,
} from "@tabler/icons-react";

export default function DailyReports() {
   const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isManager = currentUser.role === "MANAGER";
  const canSubmitReports = isManager || currentUser.role === "CONTRACTOR";
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFullViewOpen, setIsFullViewOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
      if (res.data.length > 0) {
        setSelectedProject(res.data[0]);
        fetchReports(res.data[0].id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchReports = async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/project/${projectId}`);
      const sorted = res.data.sort(
        (a, b) => new Date(b.reportDate) - new Date(a.reportDate),
      );
      setReports(sorted);
      if (sorted.length > 0) setSelectedReport(sorted[0]);
      else setSelectedReport(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    fetchReports(project.id);
  };

  const handleReportCreated = () => {
    fetchReports(selectedProject.id);
  };

  const handleGenerateAI = async (reportId) => {
    setGenerating(true);
    try {
      const res = await api.post(`/reports/${reportId}/generate`);
      // Update the report in list
      setReports(reports.map((r) => (r.id === reportId ? res.data : r)));
      setSelectedReport(res.data);
    } catch (err) {
      alert("Failed to generate report. Try again in a minute (rate limit).");
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatShortDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getRelativeTime = (date) => {
    if (!date) return "";
    const diff = new Date() - new Date(date);
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return formatShortDate(date);
  };

  const aiReportCount = reports.filter((r) => r.aiGeneratedReport).length;
  const rawReportCount = reports.length - aiReportCount;

  // Parse OpenAI's markdown-ish response into sections
  const parseAiReport = (text) => {
    if (!text) return [];
    const sections = [];
    const lines = text.split("\n").filter((l) => l.trim());
    let current = null;

    lines.forEach((line) => {
      const trimmed = line.trim();
      // Detect headers (all caps or markdown # or bold **)
      if (
        /^(SUMMARY|WORK COMPLETED|RESOURCES USED|ISSUES\/DELAYS|NEXT STEPS|RESOURCES DEPLOYED|CHALLENGES)/i.test(
          trimmed,
        ) ||
        trimmed.startsWith("#") ||
        (trimmed.startsWith("**") && trimmed.endsWith("**"))
      ) {
        const heading = trimmed.replace(/[#*:]/g, "").trim();
        current = { heading, items: [] };
        sections.push(current);
      } else if (current) {
        current.items.push(trimmed.replace(/^[-*•]\s*/, ""));
      }
    });

    return sections.length > 0
      ? sections
      : [{ heading: "Report", items: [text] }];
  };

  return (
    <div className="min-h-screen bg-[#06080f] flex relative overflow-hidden">
      {/* Ambient glows */}
      <div
        className="absolute -top-44 right-52 w-[600px] h-[500px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(167,139,250,0.09) 0%, transparent 60%)",
        }}
      />
      <div
        className="absolute -bottom-36 left-64 w-[500px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(94,106,210,0.06) 0%, transparent 60%)",
        }}
      />

      {/* Sidebar */}
      <Sidebar
        projects={projects}
        activeProjectId={selectedProject?.id}
        onProjectSelect={handleProjectSelect}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col z-10 overflow-hidden">
        {/* Top bar */}
        <div className="px-6 pt-5 pb-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-xs text-[#8b93a8] hover:text-white transition-colors"
          >
            <IconArrowLeft size={13} stroke={1.75} />
            Back to dashboard
          </button>
        </div>

        {/* Header */}
        <div className="px-6 pb-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.2] rounded-full px-3 py-1 mb-3">
                <div
                  className="w-3.5 h-3.5 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, #c4b5fd 0%, #8b5cf6 100%)",
                    boxShadow: "0 0 8px rgba(139,92,246,0.5)",
                  }}
                />
                <span className="text-[10.5px] text-[#c4b5fd] font-medium">
                  Powered by OpenAI GPT-4o-mini
                </span>
              </div>
              <div className="text-[22px] font-medium text-[#eef1f8] tracking-tight">
                Daily reports
              </div>
              <div className="text-xs text-[#3a4358] mt-1 flex items-center gap-2.5">
                <span>{selectedProject?.name || "No project"}</span>
                <span className="text-[#232a3d]">·</span>
                <span>{reports.length} reports</span>
                <span className="text-[#232a3d]">·</span>
                <span>{aiReportCount} AI generated</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-[11.5px] text-[#8b93a8] bg-white/[0.03] border border-white/[0.07]">
                <IconDownload size={13} stroke={1.75} />
                Export
              </button>
              {canSubmitReports && (
  <button
    onClick={() => setIsModalOpen(true)}
    disabled={!selectedProject}
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-medium text-white disabled:opacity-50"
    style={{
      background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
      boxShadow: "0 4px 20px rgba(94,106,210,0.35)",
    }}
  >
    <IconPlus size={13} stroke={2} />
    New report
  </button>
)}
            </div>
          </div>

          {/* Metrics */}
          <div
            className="grid grid-cols-4 gap-px border border-white/[0.05] rounded-[14px] overflow-hidden"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <div className="bg-[#0a0e1a] p-4">
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#3a4358] mb-1.5">
                <IconFileAnalytics
                  size={12}
                  className="text-[#5e6ad2]"
                  stroke={1.75}
                />
                Total reports
              </div>
              <div className="text-[22px] font-medium text-[#eef1f8] tracking-tight tabular-nums">
                {reports.length}
              </div>
              <div className="text-[10.5px] text-[#34d399] mt-1">
                ↑ {rawReportCount} raw pending
              </div>
            </div>
            <div className="bg-[#0a0e1a] p-4">
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#3a4358] mb-1.5">
                <IconSparkles
                  size={12}
                  className="text-[#a78bfa]"
                  stroke={1.75}
                />
                AI generated
              </div>
              <div className="text-[22px] font-medium text-[#eef1f8] tracking-tight tabular-nums">
                {aiReportCount}
              </div>
              <div className="text-[10.5px] text-[#a78bfa] mt-1">
                {reports.length > 0
                  ? Math.round((aiReportCount / reports.length) * 100)
                  : 0}
                % completion rate
              </div>
            </div>
            <div className="bg-[#0a0e1a] p-4">
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#3a4358] mb-1.5">
                <IconClock size={12} className="text-[#38bdf8]" stroke={1.75} />
                Avg gen time
              </div>
              <div className="text-[22px] font-medium text-[#eef1f8] tracking-tight tabular-nums">
                3.2<span className="text-[13px] text-[#5a6478]">s</span>
              </div>
              <div className="text-[10.5px] text-[#38bdf8] mt-1">
                ↓ 0.4s faster
              </div>
            </div>
            <div className="bg-[#0a0e1a] p-4">
              <div className="flex items-center gap-1.5 text-[10.5px] text-[#3a4358] mb-1.5">
                <IconBrain size={12} className="text-[#34d399]" stroke={1.75} />
                Tokens used
              </div>
              <div className="text-[22px] font-medium text-[#eef1f8] tracking-tight tabular-nums">
                {(aiReportCount * 342).toLocaleString()}
              </div>
              <div className="text-[10.5px] text-[#3a4358] mt-1">
                of 1M free tier
              </div>
            </div>
          </div>
        </div>

        {/* Split view */}
        <div className="px-6 pb-6 flex-1 overflow-hidden">
          {loading ? (
            <div className="text-center py-20 text-sm text-[#3a4358]">
              Loading reports...
            </div>
          ) : reports.length === 0 ? (
            <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] p-20 text-center h-full flex flex-col items-center justify-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, rgba(167,139,250,0.25) 0%, rgba(94,106,210,0.15) 100%)",
                  border: "0.5px solid rgba(167,139,250,0.3)",
                }}
              >
                <IconFileAnalytics
                  size={22}
                  className="text-[#a78bfa]"
                  stroke={1.5}
                />
              </div>
              <div className="text-sm font-medium text-white mb-1">
                No reports yet
              </div>
              <div className="text-xs text-[#3a4358] max-w-xs mb-4">
                Create your first daily site report to enable OpenAI AI
                generation.
              </div>
             {canSubmitReports && (
  <button
    onClick={() => setIsModalOpen(true)}
    className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-xs font-medium text-white"
    style={{
      background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
      boxShadow: "0 4px 20px rgba(94,106,210,0.35)",
    }}
  >
    <IconPlus size={13} stroke={2} />
    Create first report
  </button>
)}
            </div>
          ) : (
            <div className="grid grid-cols-[300px_1fr] gap-3.5 h-[calc(100vh-380px)]">
              {/* Left: Reports list */}
              <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-white/[0.04] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8b93a8]">
                    <IconList
                      size={13}
                      className="text-[#5e6ad2]"
                      stroke={1.75}
                    />
                    Reports
                  </div>
                  <span className="bg-white/[0.05] text-[#6b7590] text-[10px] px-1.5 py-0.5 rounded font-mono">
                    {reports.length}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-1.5">
                  {reports.map((r) => {
                    const isActive = selectedReport?.id === r.id;
                    const isAI = !!r.aiGeneratedReport;
                    return (
                      <div
                        key={r.id}
                        onClick={() => setSelectedReport(r)}
                        className={`px-3 py-2.5 rounded-[10px] cursor-pointer mb-0.5 relative transition-colors ${
                          isActive
                            ? "bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.2]"
                            : "hover:bg-white/[0.02] border border-transparent"
                        }`}
                      >
                        {isActive && (
                          <div
                            className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r"
                            style={{
                              background:
                                "linear-gradient(180deg, #a78bfa, #5e6ad2)",
                            }}
                          />
                        )}
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-xs font-medium text-[#c2c9d9]">
                            {formatDate(r.reportDate)}
                          </div>
                          <div
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              background: isAI ? "#a78bfa" : "#3a4358",
                              boxShadow: isAI
                                ? "0 0 6px rgba(167,139,250,0.5)"
                                : "none",
                            }}
                          />
                        </div>
                        <div className="text-[10.5px] text-[#4f6480] leading-relaxed line-clamp-2">
                          {r.rawInput}
                        </div>
                        <div className="text-[9.5px] text-[#3a4358] mt-1 flex items-center gap-1">
                          {isAI ? (
                            <>
                              <IconSparkles size={9} stroke={2} />
                              AI generated · {getRelativeTime(r.reportDate)}
                            </>
                          ) : (
                            <>
                              <IconFile size={9} stroke={2} />
                              Raw · {getRelativeTime(r.reportDate)}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Detail */}
              <div className="bg-[#0a0e1a] border border-white/[0.06] rounded-[14px] overflow-hidden flex flex-col relative">
                <div
                  className="absolute top-0 left-0 right-0 h-px"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(167,139,250,0.6), transparent)",
                  }}
                />

                {selectedReport && (
                  <>
                    {/* Detail header */}
                    <div className="px-5 py-4 border-b border-white/[0.04] flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-[30px] h-[30px] rounded-[9px] bg-[#a78bfa]/10 border border-[#a78bfa]/20 flex items-center justify-center">
                          <IconCalendar
                            size={14}
                            className="text-[#a78bfa]"
                            stroke={1.75}
                          />
                        </div>
                        <div>
                          <div className="text-[15px] font-medium text-[#eef1f8] tracking-tight">
                            {formatDate(selectedReport.reportDate)}
                          </div>
                          <div className="text-[11px] text-[#3a4358]">
                            Submitted{" "}
                            {getRelativeTime(selectedReport.reportDate)} · by{" "}
                            {selectedReport.submittedByName}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480]">
                          <IconShare size={12} stroke={1.75} />
                        </button>
                        <button className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480]">
                          <IconCopy size={12} stroke={1.75} />
                        </button>
                        <button className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480]">
                          <IconDotsVertical size={12} stroke={1.75} />
                        </button>
                      </div>
                    </div>

                    {/* Content split */}
                    <div className="flex-1 grid grid-cols-2 overflow-hidden">
                      {/* Raw side */}
                      <div className="p-5 border-r border-white/[0.04] overflow-y-auto">
                        <div className="text-[9.5px] font-medium tracking-widest uppercase text-[#3a4358] mb-2.5 flex items-center gap-1.5">
                          <IconNotes size={11} stroke={1.75} />
                          Site manager's input
                        </div>
                        <div
                          className="text-xs text-[#8b93a8] leading-relaxed p-3 bg-white/[0.02] rounded-[10px]"
                          style={{
                            borderLeft: "2px solid rgba(148,163,184,0.3)",
                          }}
                        >
                          {selectedReport.rawInput}
                        </div>
                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/[0.04]">
                          <div
                            className="w-6 h-6 rounded-[7px] text-[10px] font-medium text-white flex items-center justify-center"
                            style={{
                              background:
                                "linear-gradient(135deg,#5e6ad2,#ec4899)",
                            }}
                          >
                            {selectedReport.submittedByName
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2) || "U"}
                          </div>
                          <div>
                            <div className="text-[11px] text-[#8b93a8] font-medium">
                              {selectedReport.submittedByName}
                            </div>
                            <div className="text-[10px] text-[#3a4358]">
                              Site manager
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* AI side */}
                      <div
                        className="p-5 overflow-y-auto"
                        style={{
                          background:
                            "linear-gradient(180deg, rgba(167,139,250,0.03) 0%, transparent 60%)",
                        }}
                      >
                        {generating ? (
                          <div className="h-full flex flex-col items-center justify-center py-8">
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 animate-pulse"
                              style={{
                                background:
                                  "radial-gradient(circle at 30% 30%, rgba(167,139,250,0.25) 0%, rgba(94,106,210,0.15) 100%)",
                                border: "0.5px solid rgba(167,139,250,0.3)",
                              }}
                            >
                              <IconSparkles
                                size={22}
                                className="text-[#a78bfa]"
                                stroke={1.5}
                              />
                            </div>
                            <div className="text-xs font-medium text-[#c4b5fd] mb-1">
                              OpenAI is analyzing...
                            </div>
                            <div className="text-[11px] text-[#4f6480]">
                              Building your professional report
                            </div>
                          </div>
                        ) : selectedReport.aiGeneratedReport ? (
                          <>
                            <div className="flex items-center justify-between mb-2.5">
                              <div className="text-[9.5px] font-medium tracking-widest uppercase text-[#a78bfa] flex items-center gap-1.5">
                                <IconSparkles size={11} stroke={1.75} />
                                OpenAI formatted report
                              </div>
                              <span className="text-[9px] text-[#a78bfa] bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.18] px-1.5 py-0.5 rounded font-mono">
                                GPT-4o-mini
                              </span>
                            </div>
                            {parseAiReport(
                              selectedReport.aiGeneratedReport,
                            ).map((section, i) => (
                              <div key={i} className="mb-3">
                                <div className="text-[10.5px] font-medium text-[#c4b5fd] tracking-wider uppercase mb-1.5">
                                  {section.heading}
                                </div>
                                {section.items.map((item, j) => (
                                  <div
                                    key={j}
                                    className="text-[11.5px] text-[#a5aec4] leading-relaxed mb-1"
                                  >
                                    {item}
                                  </div>
                                ))}
                              </div>
                            ))}
                          </>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center py-8 text-center">
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                              style={{
                                background:
                                  "radial-gradient(circle at 30% 30%, rgba(167,139,250,0.15) 0%, rgba(94,106,210,0.08) 100%)",
                                border: "0.5px solid rgba(167,139,250,0.2)",
                              }}
                            >
                              <IconSparkles
                                size={22}
                                className="text-[#a78bfa]"
                                stroke={1.5}
                              />
                            </div>
                            <div className="text-xs font-medium text-white mb-1">
                              Ready for AI generation
                            </div>
                            <div className="text-[11px] text-[#4f6480] max-w-[220px] mb-4 leading-relaxed">
                              Let OpenAI transform this raw input into a
                              professional formatted report.
                            </div>
                            {isManager && (
  <button
    onClick={() =>
      handleGenerateAI(selectedReport.id)
    }
    disabled={generating}
    className="flex items-center gap-1 text-[10.5px] text-[#6b7590] bg-white/[0.03] border border-white/[0.06] px-2 py-1 rounded-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
  >
    <IconRefresh
      size={11}
      stroke={1.75}
      className={generating ? "animate-spin" : ""}
    />
    {generating ? "Regenerating..." : "Regenerate"}
  </button>
)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Detail footer */}
                    {selectedReport.aiGeneratedReport && (
                      <div className="px-5 py-3 border-t border-white/[0.04] bg-white/[0.01] flex items-center justify-between">
                        <div className="text-[10.5px] text-[#3a4358] flex items-center gap-2">
                          <IconSparkles
                            size={11}
                            className="text-[#a78bfa]"
                            stroke={1.75}
                          />
                          <span>
                            Generated with{" "}
                            <span className="text-[#a5aec4]">
                              OpenAI GPT-4o-mini
                            </span>
                          </span>
                          <span className="font-mono">~342 tokens</span>
                        </div>
                        <div className="flex gap-1.5">
                         {isManager && (
  <button
    onClick={() => handleGenerateAI(selectedReport.id)}
    disabled={generating}
    className="flex items-center gap-1 text-[10.5px] text-[#6b7590] bg-white/[0.03] border border-white/[0.06] px-2 py-1 rounded-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
  >
    <IconRefresh
      size={11}
      stroke={1.75}
      className={generating ? "animate-spin" : ""}
    />
    {generating ? "Regenerating..." : "Regenerate"}
  </button>
)}
                          <button
                            onClick={() => setIsFullViewOpen(true)}
                            className="flex items-center gap-1 text-[10.5px] text-[#a78bfa] bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.18] px-2 py-1 rounded-md hover:bg-[#a78bfa]/[0.15] transition-colors"
                          >
                            <IconExternalLink size={11} stroke={1.75} />
                            Full view
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full view modal */}
      {isFullViewOpen && selectedReport && (
        <>
          <div
            className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm"
            onClick={() => setIsFullViewOpen(false)}
          />
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-6 pointer-events-none">
            <div className="relative w-full max-w-[720px] max-h-[85vh] pointer-events-auto bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] overflow-hidden shadow-2xl flex flex-col">
              <div className="px-6 py-5 border-b border-white/[0.05] flex items-start justify-between flex-shrink-0">
                <div>
                  <div className="text-base font-medium text-[#eef1f8] tracking-tight">
                    {formatDate(selectedReport.reportDate)} — Full report
                  </div>
                  <div className="text-[11px] text-[#3a4358] mt-0.5">
                    Submitted by {selectedReport.submittedByName} · Generated
                    with OpenAI GPT-4o-mini
                  </div>
                </div>
                <button
                  onClick={() => setIsFullViewOpen(false)}
                  className="w-[30px] h-[30px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480] hover:text-[#8b93a8]"
                >
                  <IconExternalLink size={14} stroke={1.75} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto">
                {parseAiReport(selectedReport.aiGeneratedReport).map(
                  (section, i) => (
                    <div key={i} className="mb-4">
                      <div className="text-[11px] font-medium text-[#c4b5fd] tracking-wider uppercase mb-2">
                        {section.heading}
                      </div>
                      {section.items.map((item, j) => (
                        <div
                          key={j}
                          className="text-[13px] text-[#c2c9d9] leading-relaxed mb-1.5"
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* New report modal */}
      <NewReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        project={selectedProject}
        onReportCreated={handleReportCreated}
      />
    </div>
  );
}
