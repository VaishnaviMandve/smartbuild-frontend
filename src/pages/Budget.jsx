import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Sidebar from "../components/Sidebar";
import NewBudgetModal from "../components/NewBudgetModal";
import {
  IconCoinRupee,
  IconSparkles,
  IconAlertTriangle,
  IconChartDonut,
  IconList,
  IconPlus,
  IconArrowLeft,
  IconDownload,
  IconPackage,
  IconUsers,
  IconTools,
  IconArrowUp,
  IconArrowDown,
  IconFlag,
  IconQuote,
  IconListSearch,
  IconRefresh,
} from "@tabler/icons-react";

export default function Budget() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isManager = currentUser.role === "MANAGER";
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [entries, setEntries] = useState([]);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
      if (res.data.length > 0) {
        setSelectedProject(res.data[0]);
        fetchEntries(res.data[0].id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    }
  };

  const fetchEntries = async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get(`/budget/project/${projectId}`);
      const sorted = res.data.sort(
        (a, b) => new Date(b.entryDate) - new Date(a.entryDate),
      );
      setEntries(sorted);
      const firstAnomaly = sorted.find((e) => e.anomalyFlagged);
      setSelectedEntry(firstAnomaly || sorted[0] || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    fetchEntries(project.id);
  };

  const handleEntryCreated = () => {
    fetchEntries(selectedProject.id);
  };

  const handleAnalyze = async (entryId) => {
    setAnalyzing(true);
    try {
      const res = await api.post(`/budget/${entryId}/analyze`);
      setEntries(entries.map((e) => (e.id === entryId ? res.data : e)));
      setSelectedEntry(res.data);
    } catch (err) {
      alert("Failed to analyze. Try again in a minute (rate limit).");
    } finally {
      setAnalyzing(false);
    }
  };

  const getVariance = (entry) => {
    if (!entry.estimatedAmount || entry.estimatedAmount === 0) return 0;
    return (
      ((entry.actualAmount - entry.estimatedAmount) / entry.estimatedAmount) *
      100
    );
  };

  const getCategoryConfig = (cat) => {
    const configs = {
      Material: { color: "#38bdf8", icon: IconPackage },
      Labour: { color: "#34d399", icon: IconUsers },
      Equipment: { color: "#fbbf24", icon: IconTools },
      Other: { color: "#a78bfa", icon: IconCoinRupee },
    };
    return configs[cat] || configs.Other;
  };

  const getVarianceConfig = (variance) => {
    const abs = Math.abs(variance);
    if (abs > 20)
      return { color: "#fb7185", bg: "rgba(244,63,94,0.08)", label: "danger" };
    if (abs > 10)
      return { color: "#fbbf24", bg: "rgba(251,191,36,0.08)", label: "warn" };
    return { color: "#34d399", bg: "rgba(52,211,153,0.08)", label: "good" };
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    if (!amount) return "₹0";
    return "₹" + Number(amount).toLocaleString("en-IN");
  };

  const filteredEntries = entries.filter((e) => {
    if (filter === "All") return true;
    if (filter === "Anomalies") return e.anomalyFlagged;
    return e.category === filter;
  });

  const totalSpent = entries.reduce((sum, e) => sum + (e.actualAmount || 0), 0);
  const totalBudget = selectedProject?.totalBudget || 0;
  const budgetPercent =
    totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const anomalyCount = entries.filter((e) => e.anomalyFlagged).length;

  const categoryTotals = {
    Material: 0,
    Labour: 0,
    Equipment: 0,
    Other: 0,
  };
  entries.forEach((e) => {
    if (categoryTotals[e.category] !== undefined) {
      categoryTotals[e.category] += e.actualAmount || 0;
    } else {
      categoryTotals.Other += e.actualAmount || 0;
    }
  });

  const parseAiExplanation = (text) => {
    if (!text) return { verdict: "", causes: [] };
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const verdict = lines[0] || text;
    const causes = lines
      .slice(1)
      .filter((l) => /^[-*•\d]/.test(l) || /cause|reason|possible/i.test(l))
      .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 4);
    return { verdict, causes: causes.length > 0 ? causes : [text] };
  };

  const selectedVariance = selectedEntry ? getVariance(selectedEntry) : 0;

  return (
    <div className="min-h-screen bg-[#06080f] flex relative overflow-hidden">
      <div
        className="absolute -top-40 right-44 w-[600px] h-[500px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(251,191,36,0.06) 0%, transparent 60%)",
        }}
      />
      <div
        className="absolute -bottom-36 left-64 w-[500px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(94,106,210,0.06) 0%, transparent 60%)",
        }}
      />

      <Sidebar
        projects={projects}
        activeProjectId={selectedProject?.id}
        onProjectSelect={handleProjectSelect}
      />

      <div className="flex-1 flex flex-col z-10 overflow-hidden">
        <div className="px-6 pt-5 pb-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-xs text-[#8b93a8] hover:text-white"
          >
            <IconArrowLeft size={13} stroke={1.75} />
            Back to dashboard
          </button>
        </div>

        <div className="px-6 pb-4 flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#fbbf24]/[0.06] border border-[#fbbf24]/[0.18] rounded-full px-3 py-1 mb-3">
              <div
                className="w-3.5 h-3.5 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, #fef3c7 0%, #d97706 100%)",
                  boxShadow: "0 0 8px rgba(251,191,36,0.4)",
                }}
              />
              <span className="text-[10.5px] text-[#fcd34d] font-medium">
                AI-powered anomaly detection
              </span>
            </div>
            <div className="text-[22px] font-medium text-[#eef1f8] tracking-tight">
              Budget tracker
            </div>
            <div className="text-xs text-[#3a4358] mt-1 flex items-center gap-2.5">
              <span>{selectedProject?.name || "No project"}</span>
              <span className="text-[#232a3d]">·</span>
              <span>{formatCurrency(totalBudget)} total budget</span>
              <span className="text-[#232a3d]">·</span>
              <span>{anomalyCount} anomalies flagged</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-[11.5px] text-[#8b93a8] bg-white/[0.03] border border-white/[0.07]">
              <IconDownload size={13} stroke={1.75} />
              Export
            </button>
            {isManager && (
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
                Add entry
              </button>
            )}
          </div>
        </div>

        <div className="px-6 pb-4">
          <div className="bg-[#0a0e1a] border border-white/[0.06] rounded-[16px] p-6 mb-3.5 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(251,191,36,0.4), transparent)",
              }}
            />

            <div className="flex items-center justify-between mb-4">
              <div className="text-[10.5px] font-medium tracking-widest uppercase text-[#3a4358] flex items-center gap-1.5">
                <IconChartDonut size={11} stroke={1.75} />
                Budget utilization
              </div>
              <div className="text-xs font-medium text-[#fbbf24]">
                {budgetPercent}% used
              </div>
            </div>

            <div className="flex items-baseline gap-3 mb-3.5">
              <div className="text-[34px] font-medium text-[#eef1f8] tracking-tight">
                {formatCurrency(totalSpent)}
              </div>
              <div className="text-[22px] text-[#3a4358]">/</div>
              <div className="text-[20px] text-[#6b7590] font-medium">
                {formatCurrency(totalBudget)}
              </div>
            </div>

            <div className="relative h-2 bg-white/[0.04] rounded-md overflow-hidden mb-2">
              <div
                className="h-full rounded-md"
                style={{
                  width: `${budgetPercent}%`,
                  background:
                    "linear-gradient(90deg, #34d399, #fbbf24 70%, #fb7185)",
                }}
              />
              <div
                className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-white/15"
                style={{ left: "75%" }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#3a4358]">
              <span>Spent so far</span>
              <span className="text-[#6b7590]">75% budget checkpoint</span>
              <span>Total allocated</span>
            </div>

            <div className="grid grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-white/[0.04]">
              {Object.entries(categoryTotals).map(([cat, amt]) => {
                const config = getCategoryConfig(cat);
                const catPercent =
                  totalBudget > 0 ? (amt / totalBudget) * 100 : 0;
                return (
                  <div key={cat}>
                    <div className="flex items-center gap-1.5 mb-1">
                      <div
                        className="w-2 h-2 rounded-sm"
                        style={{ background: config.color }}
                      />
                      <div className="text-[11px] text-[#6b7590] font-medium">
                        {cat}
                      </div>
                    </div>
                    <div className="text-[15px] font-medium text-[#eef1f8] tabular-nums">
                      {formatCurrency(amt)}
                    </div>
                    <div className="h-[3px] bg-white/[0.05] rounded-sm overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-sm"
                        style={{
                          width: `${Math.min(100, catPercent * 3)}%`,
                          background: config.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 mb-3.5">
            {["All", "Anomalies", "Material", "Labour", "Equipment"].map(
              (f) => {
                const count =
                  f === "All"
                    ? entries.length
                    : f === "Anomalies"
                      ? anomalyCount
                      : entries.filter((e) => e.category === f).length;
                const isActive = filter === f;
                const isDanger = f === "Anomalies";
                return (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="px-3 py-1.5 rounded-lg text-[11.5px] border transition-colors flex items-center gap-1.5"
                    style={
                      isActive
                        ? isDanger
                          ? {
                              background: "rgba(244,63,94,0.08)",
                              borderColor: "rgba(244,63,94,0.25)",
                              color: "#fb7185",
                            }
                          : {
                              background: "rgba(251,191,36,0.08)",
                              borderColor: "rgba(251,191,36,0.25)",
                              color: "#fcd34d",
                            }
                        : {
                            background: "rgba(255,255,255,0.03)",
                            borderColor: "rgba(255,255,255,0.07)",
                            color: "#6b7590",
                          }
                    }
                  >
                    {f}
                    <span className="text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded font-mono">
                      {count}
                    </span>
                  </button>
                );
              },
            )}
          </div>
        </div>

        <div className="px-6 pb-6 flex-1 overflow-hidden">
          {loading ? (
            <div className="text-center py-20 text-sm text-[#3a4358]">
              Loading budget...
            </div>
          ) : entries.length === 0 ? (
            <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] p-20 text-center h-full flex flex-col items-center justify-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, rgba(251,191,36,0.2) 0%, rgba(94,106,210,0.1) 100%)",
                  border: "0.5px solid rgba(251,191,36,0.25)",
                }}
              >
                <IconCoinRupee
                  size={22}
                  className="text-[#fbbf24]"
                  stroke={1.5}
                />
              </div>
              <div className="text-sm font-medium text-white mb-1">
                No budget entries yet
              </div>
              <div className="text-xs text-[#3a4358] max-w-xs mb-4">
                Add your first budget entry to enable OpenAI's anomaly
                detection.
              </div>
              {isManager && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-xs font-medium text-white"
                  style={{
                    background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                    boxShadow: "0 4px 20px rgba(94,106,210,0.35)",
                  }}
                >
                  <IconPlus size={13} stroke={2} />
                  Add first entry
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-[1fr_360px] gap-3.5 h-[calc(100vh-540px)]">
              <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] overflow-hidden flex flex-col">
                <div className="px-[18px] py-3.5 border-b border-white/[0.04] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#8b93a8]">
                    <IconList
                      size={13}
                      className="text-[#5e6ad2]"
                      stroke={1.75}
                    />
                    Budget entries
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  {filteredEntries.length === 0 ? (
                    <div className="text-center py-8 text-xs text-[#3a4358]">
                      No entries in this filter
                    </div>
                  ) : (
                    filteredEntries.map((entry) => {
                      const variance = getVariance(entry);
                      const varConfig = getVarianceConfig(variance);
                      const catConfig = getCategoryConfig(entry.category);
                      const CatIcon = catConfig.icon;
                      const isSelected = selectedEntry?.id === entry.id;
                      const isAnomaly = entry.anomalyFlagged;

                      return (
                        <div
                          key={entry.id}
                          onClick={() => setSelectedEntry(entry)}
                          className="p-3.5 rounded-xl mb-1.5 cursor-pointer border transition-colors"
                          style={{
                            background: isAnomaly
                              ? "rgba(244,63,94,0.03)"
                              : isSelected
                                ? "rgba(94,106,210,0.05)"
                                : "#0d1220",
                            borderColor: isSelected
                              ? isAnomaly
                                ? "rgba(244,63,94,0.5)"
                                : "rgba(94,106,210,0.4)"
                              : isAnomaly
                                ? "rgba(244,63,94,0.25)"
                                : "rgba(255,255,255,0.06)",
                          }}
                        >
                          <div className="flex items-start justify-between gap-2.5 mb-2">
                            <div className="flex-1 min-w-0">
                              <div
                                className="inline-flex items-center gap-1.5 text-[10px] font-medium px-2 py-0.5 rounded mb-1.5"
                                style={{
                                  background: `${catConfig.color}18`,
                                  color: catConfig.color,
                                }}
                              >
                                <CatIcon size={9} stroke={2} />
                                {entry.category}
                              </div>
                              <div className="text-[12.5px] text-[#eef1f8] font-medium tracking-tight">
                                {entry.description}
                              </div>
                              <div className="text-[10.5px] text-[#3a4358] mt-0.5">
                                {formatDate(entry.entryDate)}
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <div
                                className="text-[15px] font-medium tabular-nums"
                                style={{
                                  color: isAnomaly ? "#fb7185" : "#eef1f8",
                                }}
                              >
                                {formatCurrency(entry.actualAmount)}
                              </div>
                              <div className="text-[10.5px] text-[#4f6480] mt-0.5">
                                est. {formatCurrency(entry.estimatedAmount)}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                            <div
                              className="flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded"
                              style={{
                                background: varConfig.bg,
                                color: varConfig.color,
                              }}
                            >
                              {variance >= 0 ? (
                                <IconArrowUp size={9} stroke={2} />
                              ) : (
                                <IconArrowDown size={9} stroke={2} />
                              )}
                              {variance > 0 ? "+" : ""}
                              {variance.toFixed(0)}% variance
                            </div>
                            {isAnomaly ? (
                              <div className="flex items-center gap-1 text-[10.5px] text-[#fb7185] bg-[#fb7185]/10 border border-[#fb7185]/20 px-2 py-0.5 rounded">
                                <IconFlag size={9} stroke={2} />
                                Anomaly
                              </div>
                            ) : (
                              isManager && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAnalyze(entry.id);
                                  }}
                                  className="flex items-center gap-1 text-[10.5px] text-[#a78bfa] bg-[#a78bfa]/8 border border-[#a78bfa]/20 px-2 py-0.5 rounded hover:bg-[#a78bfa]/12"
                                >
                                  <IconSparkles size={9} stroke={2} />
                                  Analyze
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="bg-[#0a0e1a] border border-[#a78bfa]/15 rounded-[14px] overflow-hidden flex flex-col relative">
                <div
                  className="absolute top-0 left-0 right-0 h-px"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(167,139,250,0.5), transparent)",
                  }}
                />

                <div className="px-4 py-3.5 border-b border-white/[0.04] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#c4b5fd]">
                    <IconSparkles size={13} stroke={1.75} />
                    OpenAI analysis
                  </div>
                  <span className="text-[9px] text-[#a78bfa] bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.18] px-1.5 py-0.5 rounded font-mono">
                    GPT-4o-mini
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {!selectedEntry ? (
                    <div className="h-full flex flex-col items-center justify-center py-8 text-center">
                      <IconSparkles size={22} className="text-[#4f6480] mb-2" />
                      <div className="text-xs text-[#8b93a8]">
                        Select an entry to see AI analysis
                      </div>
                    </div>
                  ) : (
                    <>
                      <div
                        className="rounded-[10px] p-3 mb-3.5"
                        style={{
                          background: selectedEntry.anomalyFlagged
                            ? "rgba(244,63,94,0.04)"
                            : "rgba(255,255,255,0.02)",
                          border: `0.5px solid ${selectedEntry.anomalyFlagged ? "rgba(244,63,94,0.2)" : "rgba(255,255,255,0.06)"}`,
                        }}
                      >
                        <div
                          className="text-[9px] font-medium tracking-widest uppercase mb-1"
                          style={{
                            color: selectedEntry.anomalyFlagged
                              ? "#fb7185"
                              : "#8b93a8",
                          }}
                        >
                          Analyzing entry
                        </div>
                        <div className="text-xs font-medium text-[#eef1f8]">
                          {selectedEntry.description}
                        </div>
                        <div className="text-[11px] text-[#8b93a8] mt-1 flex items-center gap-2">
                          <span>
                            est. {formatCurrency(selectedEntry.estimatedAmount)}
                          </span>
                          <span
                            style={{
                              color: selectedEntry.anomalyFlagged
                                ? "#fb7185"
                                : "#4f6480",
                            }}
                          >
                            →
                          </span>
                          <span
                            style={{
                              color: selectedEntry.anomalyFlagged
                                ? "#fb7185"
                                : "#8b93a8",
                            }}
                          >
                            actual {formatCurrency(selectedEntry.actualAmount)}
                          </span>
                        </div>
                      </div>

                      {selectedEntry.aiAnomalyExplanation ? (
                        <>
                          <div className="flex items-center gap-2 mb-3.5">
                            <div
                              className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center"
                              style={{
                                background: selectedEntry.anomalyFlagged
                                  ? "radial-gradient(circle at 30% 30%, rgba(244,63,94,0.25) 0%, rgba(139,92,246,0.15) 100%)"
                                  : "radial-gradient(circle at 30% 30%, rgba(52,211,153,0.25) 0%, rgba(94,106,210,0.15) 100%)",
                                border: `0.5px solid ${selectedEntry.anomalyFlagged ? "rgba(244,63,94,0.3)" : "rgba(52,211,153,0.3)"}`,
                              }}
                            >
                              {selectedEntry.anomalyFlagged ? (
                                <IconAlertTriangle
                                  size={16}
                                  className="text-[#fb7185]"
                                  stroke={1.75}
                                />
                              ) : (
                                <IconSparkles
                                  size={16}
                                  className="text-[#34d399]"
                                  stroke={1.75}
                                />
                              )}
                            </div>
                            <div>
                              <div
                                className="text-xs font-medium"
                                style={{
                                  color: selectedEntry.anomalyFlagged
                                    ? "#fb7185"
                                    : "#34d399",
                                }}
                              >
                                {selectedEntry.anomalyFlagged
                                  ? "Anomaly detected"
                                  : "Within normal range"}
                              </div>
                              <div className="text-[10.5px] text-[#3a4358] mt-0.5">
                                {selectedVariance.toFixed(0)}% variance
                              </div>
                            </div>
                          </div>

                          <div className="text-[9.5px] font-medium tracking-widest uppercase text-[#a78bfa] mb-1.5 flex items-center gap-1.5">
                            <IconQuote size={10} stroke={1.75} />
                            AI verdict
                          </div>
                          <div
                            className="rounded-[0_8px_8px_0] px-3 py-2.5 text-[11.5px] text-[#a5aec4] leading-relaxed mb-3.5"
                            style={{
                              background: "rgba(167,139,250,0.04)",
                              borderLeft: "2px solid #a78bfa",
                            }}
                          >
                            {
                              parseAiExplanation(
                                selectedEntry.aiAnomalyExplanation,
                              ).verdict
                            }
                          </div>

                          {parseAiExplanation(
                            selectedEntry.aiAnomalyExplanation,
                          ).causes.length > 1 && (
                            <>
                              <div className="text-[9.5px] font-medium tracking-widest uppercase text-[#a78bfa] mb-1.5 flex items-center gap-1.5">
                                <IconListSearch size={10} stroke={1.75} />
                                Possible causes
                              </div>
                              <ul className="space-y-1 mb-3.5">
                                {parseAiExplanation(
                                  selectedEntry.aiAnomalyExplanation,
                                ).causes.map((cause, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-2 text-[11px] text-[#8b93a8] leading-relaxed"
                                  >
                                    <div className="w-5 h-5 rounded-md bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.15] text-[#a78bfa] text-[10px] font-mono flex items-center justify-center flex-shrink-0 mt-0.5">
                                      {i + 1}
                                    </div>
                                    <div>{cause}</div>
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </>
                      ) : analyzing ? (
                        <div className="text-center py-6">
                          <div
                            className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center animate-pulse"
                            style={{
                              background:
                                "radial-gradient(circle at 30% 30%, rgba(167,139,250,0.25) 0%, rgba(94,106,210,0.15) 100%)",
                              border: "0.5px solid rgba(167,139,250,0.3)",
                            }}
                          >
                            <IconSparkles
                              size={18}
                              className="text-[#a78bfa]"
                              stroke={1.5}
                            />
                          </div>
                          <div className="text-xs font-medium text-[#c4b5fd]">
                            OpenAI is analyzing...
                          </div>
                          <div className="text-[11px] text-[#4f6480] mt-1">
                            Detecting anomalies
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <div
                            className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                            style={{
                              background:
                                "radial-gradient(circle at 30% 30%, rgba(167,139,250,0.15) 0%, rgba(94,106,210,0.08) 100%)",
                              border: "0.5px solid rgba(167,139,250,0.2)",
                            }}
                          >
                            <IconSparkles
                              size={18}
                              className="text-[#a78bfa]"
                              stroke={1.5}
                            />
                          </div>
                          <div className="text-xs font-medium text-white mb-1">
                            Ready for analysis
                          </div>
                          <div className="text-[11px] text-[#4f6480] max-w-[220px] mx-auto mb-3 leading-relaxed">
                            Let OpenAI detect if this entry has anomalies.
                          </div>
                          {isManager && (
                            <button
                              onClick={() => handleAnalyze(selectedEntry.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-xs font-medium text-white"
                              style={{
                                background:
                                  "linear-gradient(135deg, #8b5cf6, #a78bfa)",
                                boxShadow: "0 4px 20px rgba(139,92,246,0.35)",
                              }}
                            >
                              <IconSparkles size={12} stroke={1.75} />
                              Analyze with OpenAI
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {selectedEntry?.aiAnomalyExplanation && (
                  <div className="px-4 py-3 border-t border-white/[0.04] bg-white/[0.01] flex items-center justify-between">
                    <div className="text-[10.5px] text-[#3a4358] flex items-center gap-1.5">
                      <IconSparkles
                        size={10}
                        className="text-[#a78bfa]"
                        stroke={1.75}
                      />
                      Powered by OpenAI
                    </div>
                    {isManager && (
                      <button
                        onClick={() => handleAnalyze(selectedEntry.id)}
                        className="flex items-center gap-1 text-[10.5px] text-[#6b7590] bg-white/[0.03] border border-white/[0.06] px-2 py-1 rounded-md"
                      >
                        <IconRefresh size={11} stroke={1.75} />
                        Re-analyze
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <NewBudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        project={selectedProject}
        onEntryCreated={handleEntryCreated}
      />
    </div>
  );
}