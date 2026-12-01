import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import PhaseDetailDrawer from "../components/PhaseDetailDrawer";
import NewPhaseModal from "../components/NewPhaseModal";
import MetricBand from "../components/MetricBand";
import PhaseTimeline from "../components/PhaseTimeline";
import RiskGauge from "../components/RiskGauge";
import ActivityFeed from "../components/ActivityFeed";
import NewProjectModal from "../components/NewProjectModal";
import TeamModal from "../components/TeamModal";
import { IconDownload, IconSparkles, IconUsers } from "@tabler/icons-react";
import useProjectSocket from "../hooks/useProjectSocket";

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [phases, setPhases] = useState([]);
  const [riskPrediction, setRiskPrediction] = useState(null);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPhaseModalOpen, setIsPhaseModalOpen] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState(null);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isManager = currentUser.role === "MANAGER";

  useProjectSocket(selectedProject?.id, (type, data) => {
    if (
      type === "task-updated" ||
      type === "task-created" ||
      type === "phase-updated" ||
      type === "phase-created"
    ) {
      if (selectedProject) {
        handleProjectSelect(selectedProject);
      }
    }
  });

  // Fetch all initial data
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      // 1. Fetch projects
      const projectsRes = await api.get("/projects");
      const projectsData = projectsRes.data;
      setProjects(projectsData);

      if (projectsData.length === 0) {
        setLoading(false);
        return;
      }

      // 2. Auto-select first project
      const firstProject = projectsData[0];
      setSelectedProject(firstProject);

      // 3. Fetch phases for the first project
      const phasesRes = await api.get(`/phases/project/${firstProject.id}`);
      const phasesData = phasesRes.data;
      setPhases(phasesData);

      // 4. Fetch risk predictions for the first phase (if exists)
      let riskData = null;
      if (phasesData.length > 0) {
        try {
          const riskRes = await api.get(`/risk/phase/${phasesData[0].id}`);
          if (riskRes.data.length > 0) {
            riskData = riskRes.data[riskRes.data.length - 1]; // latest prediction
            setRiskPrediction(riskData);
          }
        } catch (e) {
          console.log("No risk data yet");
        }
      }

      // 5. Fetch reports for activity feed
      let reportsData = [];
      try {
        const reportsRes = await api.get(`/reports/project/${firstProject.id}`);
        reportsData = reportsRes.data;
      } catch (e) {
        console.log("No reports yet");
      }

      // 6. Fetch budget entries
      let budgetData = [];
      try {
        const budgetRes = await api.get(`/budget/project/${firstProject.id}`);
        budgetData = budgetRes.data;
      } catch (e) {
        console.log("No budget entries yet");
      }

      // 7. Compute stats
      const totalTasks = phasesData.reduce(
        (sum, p) => sum + (p.taskCount || 0),
        0,
      );
      const anomalies = budgetData.filter((b) => b.anomalyFlagged).length;
      const totalBudget = firstProject.totalBudget || 0;
      const usedBudget = budgetData.reduce(
        (sum, b) => sum + (b.actualAmount || 0),
        0,
      );
      const budgetPercent =
        totalBudget > 0 ? Math.round((usedBudget / totalBudget) * 100) : 0;

      setStats({
        totalProjects: projectsData.length,
        completedTasks: totalTasks,
        budgetUsedPercent: budgetPercent,
        highRiskCount: riskData?.riskLevel === "High" ? 1 : 0,
        projectsAddedThisMonth: 1,
        tasksThisWeek: 0,
        anomalyCount: anomalies,
      });

      // 8. Build activity feed
      const feed = [];

      // Add flagged budget anomalies
      budgetData
        .filter((b) => b.anomalyFlagged)
        .forEach((b) => {
          const variance = Math.round(
            ((b.actualAmount - b.estimatedAmount) / b.estimatedAmount) * 100,
          );
          const direction = variance >= 0 ? "over" : "under";
          feed.push({
            type: "anomaly",
            title: "Budget anomaly flagged",
            subtitle: `${b.category} ${Math.abs(variance)}% ${direction} estimate`,
            description: b.aiAnomalyExplanation,
            action: "Review anomaly",
            onAction: () => navigate("/budget"),
            timestamp: b.entryDate,
          });
        });

      // Add AI-generated reports
      reportsData
        .filter((r) => r.aiGeneratedReport)
        .forEach((r) => {
          feed.push({
            type: "report",
            title: "Daily report generated",
            subtitle: `for ${new Date(r.reportDate).toLocaleDateString("en-US", { month: "long", day: "numeric" })} site update`,
            description: r.aiGeneratedReport,
            action: "Read full report",
            actionIcon: "eye",
            onAction: () => navigate("/reports"),
            timestamp: r.reportDate,
          });
        });

      // Add risk prediction if exists
      if (riskData && riskData.riskLevel === "High") {
        feed.push({
          type: "risk",
          title: `${phasesData[0].name} phase at high delay risk`,
          subtitle: `Score ${riskData.delayRiskScore.toFixed(1)}`,
          description: riskData.aiRecommendation,
          action: "View recommendations",
          timestamp: riskData.predictedOn,
        });
      }

      setActivities(feed);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAiReport = async () => {
    alert(
      "This will trigger AI report generation for the latest daily report (coming in next feature)",
    );
  };

  const handleRerunRisk = async () => {
    if (phases.length === 0) return;
    try {
      const res = await api.post("/risk/predict", { phaseId: phases[0].id });
      setRiskPrediction(res.data);
      alert("Risk prediction updated!");
    } catch (e) {
      alert("Failed to run risk prediction");
    }
  };

  const handleProjectSelect = async (project) => {
    setSelectedProject(project);
    try {
      // Fetch phases
      const phasesRes = await api.get(`/phases/project/${project.id}`);
      const phasesData = phasesRes.data;
      setPhases(phasesData);

      // Fetch risk for first phase
      let riskData = null;
      if (phasesData.length > 0) {
        try {
          const riskRes = await api.get(`/risk/phase/${phasesData[0].id}`);
          if (riskRes.data.length > 0) {
            riskData = riskRes.data[riskRes.data.length - 1];
          }
        } catch (e) {
          console.log("No risk data");
        }
      }
      setRiskPrediction(riskData);

      // Fetch reports
      let reportsData = [];
      try {
        const reportsRes = await api.get(`/reports/project/${project.id}`);
        reportsData = reportsRes.data;
      } catch (e) {
        console.log("No reports");
      }

      // Fetch budget
      let budgetData = [];
      try {
        const budgetRes = await api.get(`/budget/project/${project.id}`);
        budgetData = budgetRes.data;
      } catch (e) {
        console.log("No budget");
      }

      // Update stats
      const anomalies = budgetData.filter((b) => b.anomalyFlagged).length;
      const totalBudget = project.totalBudget || 0;
      const usedBudget = budgetData.reduce(
        (sum, b) => sum + (b.actualAmount || 0),
        0,
      );
      const budgetPercent =
        totalBudget > 0 ? Math.round((usedBudget / totalBudget) * 100) : 0;

      setStats({
        totalProjects: projects.length,
        completedTasks: phasesData.reduce(
          (sum, p) => sum + (p.taskCount || 0),
          0,
        ),
        budgetUsedPercent: budgetPercent,
        highRiskCount: riskData?.riskLevel === "High" ? 1 : 0,
        projectsAddedThisMonth: 1,
        tasksThisWeek: 0,
        anomalyCount: anomalies,
      });

      // Rebuild activity feed
      const feed = [];
      budgetData
        .filter((b) => b.anomalyFlagged)
        .forEach((b) => {
          const variance = Math.round(
            ((b.actualAmount - b.estimatedAmount) / b.estimatedAmount) * 100,
          );
          const direction = variance >= 0 ? "over" : "under";
          feed.push({
            type: "anomaly",
            title: "Budget anomaly flagged",
            subtitle: `${b.category} ${Math.abs(variance)}% ${direction} estimate`,
            description: b.aiAnomalyExplanation,
            action: "Review anomaly",
            onAction: () => navigate("/budget"),
            timestamp: b.entryDate,
          });
        });
      reportsData
        .filter((r) => r.aiGeneratedReport)
        .forEach((r) => {
          feed.push({
            type: "report",
            title: "Daily report generated",
            subtitle: `for ${new Date(r.reportDate).toLocaleDateString("en-US", { month: "long", day: "numeric" })} site update`,
            description: r.aiGeneratedReport,
            action: "Read full report",
            actionIcon: "eye",
            onAction: () => navigate("/reports"),
            timestamp: r.reportDate,
          });
        });
      if (riskData && riskData.riskLevel === "High" && phasesData.length > 0) {
        feed.push({
          type: "risk",
          title: `${phasesData[0].name} phase at high delay risk`,
          subtitle: `Score ${riskData.delayRiskScore.toFixed(1)}`,
          description: riskData.aiRecommendation,
          action: "View recommendations",
          timestamp: riskData.predictedOn,
        });
      }
      setActivities(feed);
    } catch (err) {
      console.error("Error switching project:", err);
    }
  };

  const handleProjectCreated = (newProject) => {
    // Refresh all data after project creation
    fetchAllData();
  };

  const handlePhaseCreated = () => {
    // Refresh dashboard after phase creation
    if (selectedProject) {
      handleProjectSelect(selectedProject);
    }
  };
  const handlePhaseClick = (phase) => {
    setSelectedPhase(phase);
    setIsDrawerOpen(true);
  };

  const handleEditPhase = (phase) => {
    // ← add this whole function
    setEditingPhase(phase);
    setIsPhaseModalOpen(true);
  };

  const handlePhaseModalClose = () => {
    // ← and this one
    setIsPhaseModalOpen(false);
    setEditingPhase(null);
  };

  const handlePhaseUpdated = () => {
    // ← and this one
    setIsPhaseModalOpen(false);
    setEditingPhase(null);
    if (selectedProject) {
      handleProjectSelect(selectedProject);
    }
  };
  const handleTasksUpdated = () => {
    // Refresh dashboard when tasks change in drawer
    if (selectedProject) {
      handleProjectSelect(selectedProject);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06080f] flex items-center justify-center text-[#3a4358] text-sm">
        Loading dashboard...
      </div>
    );
  }

  const alertCount = activities.filter(
    (a) => a.type === "anomaly" || a.type === "risk",
  ).length;

  return (
    <div className="min-h-screen bg-[#06080f] flex relative overflow-hidden">
      {/* Ambient glows */}
      <div
        className="absolute top-[-140px] right-[200px] w-[500px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(94,106,210,0.09) 0%, transparent 65%)",
        }}
      />
      <div
        className="absolute bottom-[-120px] left-[240px] w-[450px] h-[350px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(56,189,248,0.05) 0%, transparent 65%)",
        }}
      />

      {/* Sidebar */}
      <Sidebar
        projects={projects}
        activeProjectId={selectedProject?.id}
        onProjectSelect={handleProjectSelect}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col z-10 overflow-hidden">
        <TopBar
          projectCount={projects.length}
          alertCount={alertCount}
          onNewProject={() => setIsModalOpen(true)}
        />

        {selectedProject && (
          <div className="px-6 pt-4 pb-3">
            <div className="text-[11px] text-[#3a4358] flex items-center gap-1.5 mb-2.5">
              <span>Projects</span>
              <span className="text-[#232a3d]">/</span>
              <span className="text-[#8b93a8]">{selectedProject.name}</span>
            </div>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[21px] font-medium text-[#eef1f8] tracking-tight flex items-center gap-2.5">
                  {selectedProject.name}
                  <span className="flex items-center gap-1.5 bg-emerald-500/[0.09] border border-emerald-500/20 rounded-full px-2.5 py-[3px] text-[10.5px] text-emerald-400 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>
                <div className="text-xs text-[#3a4358] mt-1">
                  {selectedProject.location} · ₹
                  {(selectedProject.totalBudget / 100000).toFixed(0)}L budget ·{" "}
                  {phases.length} phases
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs text-[#8b93a8] bg-white/[0.03] border border-white/[0.07]">
                  <IconDownload size={13} stroke={1.75} />
                  Export
                </button>
                {isManager && (
                  <button
                    onClick={() => setIsTeamModalOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs text-[#8b93a8] bg-white/[0.03] border border-white/[0.07]"
                  >
                    <IconUsers size={13} stroke={1.75} />
                    Team
                  </button>
                )}
                {isManager && (
                  <button
                    onClick={handleGenerateAiReport}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-xs font-medium text-white"
                    style={{
                      background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                      boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
                    }}
                  >
                    <IconSparkles size={13} stroke={1.75} />
                    Generate AI report
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <div className="text-[#8b93a8] text-base font-medium mb-2">
                No projects yet
              </div>
              <div className="text-xs text-[#3a4358] max-w-md">
                Create your first construction project to start managing phases,
                tasks, budgets, and AI-powered insights.
              </div>
            </div>
          ) : (
            <>
              <MetricBand stats={stats} />

              <div className="grid grid-cols-[1.4fr_1fr] gap-3.5 mb-3.5">
                <PhaseTimeline
                  phases={phases}
                  onManagePhases={() => setIsPhaseModalOpen(true)}
                  onPhaseClick={handlePhaseClick}
                  onEditPhase={handleEditPhase}
                  isManager={isManager}
                />
                <RiskGauge
                  prediction={riskPrediction}
                  onRerun={handleRerunRisk}
                  isManager={isManager}
                />
              </div>

              <ActivityFeed activities={activities} />
            </>
          )}
        </div>
      </div>

      <NewProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProjectCreated={handleProjectCreated}
      />

      <TeamModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        project={selectedProject}
      />

      <NewPhaseModal
        isOpen={isPhaseModalOpen}
        onClose={handlePhaseModalClose} // ← changed from inline arrow fn
        project={selectedProject}
        existingPhases={phases}
        existingPhase={editingPhase} // ← add this
        onPhaseCreated={handlePhaseCreated}
        onPhaseUpdated={handlePhaseUpdated} // ← add this
      />

      <PhaseDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        phase={selectedPhase}
        project={selectedProject}
        onTasksUpdated={handleTasksUpdated}
        isManager={isManager}
        canEditTasks={isManager || currentUser.role === "CONTRACTOR"}
      />
    </div>
  );
}
