import { useState, useEffect } from "react";
import {
  IconX,
  IconChecklist,
  IconPlus,
  IconBuilding,
  IconCalendar,
  IconClock,
  IconUsers,
  IconCircleCheck,
  IconProgress,
  IconAlertTriangle,
  IconCalendarX,
  IconDotsVertical,
  IconPencil,
  IconSparkles,
  IconCheck,
} from "@tabler/icons-react";
import api from "../api/api";
import NewTaskModal from "./NewTaskModal";

export default function PhaseDetailDrawer({
  isOpen,
  onClose,
  phase,
  project,
  onTasksUpdated,
  isManager,
  canEditTasks,
}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [rerunLoading, setRerunLoading] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (isOpen && phase) {
      fetchTasks();
    }
  }, [isOpen, phase?.id]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/tasks/phase/${phase.id}`);
      setTasks(response.data);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskCreated = () => {
    fetchTasks();
    onTasksUpdated && onTasksUpdated();
  };

  const handleTaskUpdated = () => {
    // ← add this
    fetchTasks();
    onTasksUpdated && onTasksUpdated();
    setEditingTask(null);
  };

  const handleEditTask = (task) => {
    // ← and this
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleTaskModalClose = () => {
    // ← and this

    setIsTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleToggleTask = async (task) => {
    const isDone = task.status === "Done";
    const newStatus = isDone ? "InProgress" : "Done";
    const newProgress = isDone ? 50 : 100;

    try {
      const payload = {
        title: task.title,
        description: task.description,
        deadline: task.deadline,
        progressPercent: newProgress,
        status: newStatus,
        assignedContractor: task.assignedContractor,
        phaseId: phase.id,
      };
      await api.put(`/tasks/${task.id}`, payload);
      fetchTasks();
      onTasksUpdated && onTasksUpdated();
    } catch (err) {
      console.error("Failed to update task", err);
    }
  };

  const handleRerunRisk = async () => {
    setRerunLoading(true);
    try {
      await api.post("/risk/predict", { phaseId: phase.id });
      onTasksUpdated && onTasksUpdated();
      alert("Risk analysis updated!");
    } catch (err) {
      alert("Failed to re-run risk analysis");
    } finally {
      setRerunLoading(false);
    }
  };

  if (!isOpen || !phase) return null;

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "Done").length;
  const delayedTasks = tasks.filter((t) => t.status === "Delayed").length;

  // Helpers
  const getStatusPill = (status) => {
    const configs = {
      Done: {
        bg: "rgba(52,211,153,0.1)",
        color: "#34d399",
        icon: IconCircleCheck,
        label: "Done",
      },
      InProgress: {
        bg: "rgba(56,189,248,0.1)",
        color: "#38bdf8",
        icon: IconProgress,
        label: "In progress",
      },
      Delayed: {
        bg: "rgba(244,63,94,0.1)",
        color: "#fb7185",
        icon: IconAlertTriangle,
        label: "Delayed",
      },
      Pending: {
        bg: "rgba(148,163,184,0.1)",
        color: "#94a3b8",
        icon: IconClock,
        label: "Pending",
      },
    };
    return configs[status] || configs.Pending;
  };

  const getProgressColor = (status) => {
    if (status === "Done") return "#34d399";
    if (status === "InProgress") return "#38bdf8";
    if (status === "Delayed") return "#fb7185";
    return "#94a3b8";
  };

  const getDaysUntilDeadline = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const dl = new Date(deadline);
    const diff = Math.floor((dl - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getContractorInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const contractorColors = [
    "linear-gradient(135deg,#5e6ad2,#38bdf8)",
    "linear-gradient(135deg,#34d399,#38bdf8)",
    "linear-gradient(135deg,#fb7185,#a855f7)",
    "linear-gradient(135deg,#fbbf24,#fb7185)",
    "linear-gradient(135deg,#a78bfa,#5e6ad2)",
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed top-6 right-6 bottom-6 w-[480px] z-50 bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] overflow-hidden shadow-2xl flex flex-col">
        {/* Top glow */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(94,106,210,0.5), transparent)",
          }}
        />

        {/* Header */}
        <div className="px-5.5 py-5 border-b border-white/[0.05]">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[10.5px] text-[#3a4358] flex items-center gap-1.5">
              <IconBuilding size={11} stroke={1.75} />
              {project?.name || "Project"} · Phase details
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#4f6480] hover:text-[#8b93a8]"
            >
              <IconX size={13} stroke={1.75} />
            </button>
          </div>

          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-[30px] h-[30px] rounded-lg bg-[#5e6ad2]/[0.12] border border-[#5e6ad2]/25 text-xs text-[#c7cdf8] font-mono flex items-center justify-center">
              {String(phase.orderNumber || 1).padStart(2, "0")}
            </div>
            <div className="text-lg font-medium text-[#eef1f8] tracking-tight">
              {phase.name}
            </div>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded border"
              style={{
                background: `${getProgressColor(phase.status)}15`,
                color: getProgressColor(phase.status),
                borderColor: `${getProgressColor(phase.status)}30`,
              }}
            >
              {phase.status || "Not started"}
            </span>
          </div>

          <div className="text-[11.5px] text-[#3a4358] flex items-center gap-3 mt-1.5">
            <span className="flex items-center gap-1">
              <IconCalendar size={11} stroke={1.75} />
              {formatDate(phase.startDate)} →{" "}
              {formatDate(phase.expectedEndDate)}
            </span>
            <span className="flex items-center gap-1">
              <IconUsers size={11} stroke={1.75} />
              {
                new Set(tasks.map((t) => t.assignedContractor).filter(Boolean))
                  .size
              }{" "}
              contractors
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 px-5.5 py-4 border-b border-white/[0.04]">
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-[10px] px-3 py-2.5">
            <div className="text-[10px] text-[#3a4358] mb-1">Total tasks</div>
            <div className="text-[18px] font-medium text-[#eef1f8] tracking-tight tabular-nums">
              {totalTasks}
            </div>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-[10px] px-3 py-2.5">
            <div className="text-[10px] text-[#3a4358] mb-1">Completed</div>
            <div className="text-[18px] font-medium text-[#eef1f8] tracking-tight tabular-nums">
              {completedTasks}
            </div>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-[10px] px-3 py-2.5">
            <div className="text-[10px] text-[#3a4358] mb-1">Delayed</div>
            <div
              className="text-[18px] font-medium tracking-tight tabular-nums"
              style={{ color: delayedTasks > 0 ? "#fb7185" : "#eef1f8" }}
            >
              {delayedTasks}
            </div>
          </div>
        </div>

        {/* Tasks header */}
        <div className="px-5.5 pt-4 pb-2.5 flex items-center justify-between">
          <div className="text-[11px] text-[#8b93a8] font-medium flex items-center gap-1.5">
            <IconChecklist size={13} className="text-[#5e6ad2]" stroke={1.75} />
            Tasks
            <span className="bg-white/[0.05] text-[#6b7590] text-[10px] px-1.5 py-0.5 rounded font-mono">
              {totalTasks}
            </span>
          </div>
          {canEditTasks && (
            <button
              onClick={() => {
                setEditingTask(null);
                setIsTaskModalOpen(true);
              }}
              className="flex items-center gap-1 text-[11.5px] text-[#7c88f8] bg-[#5e6ad2]/[0.08] border border-[#5e6ad2]/20 px-2.5 py-1 rounded-lg font-medium hover:bg-[#5e6ad2]/[0.12] transition-colors"
            >
              <IconPlus size={12} stroke={2} />
              Add task
            </button>
          )}
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto px-5.5 pb-4">
          {loading ? (
            <div className="text-center py-8 text-xs text-[#3a4358]">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-xs text-[#8b93a8] font-medium mb-1">
                No tasks yet
              </div>
              <div className="text-[11px] text-[#3a4358]">
                Add tasks to enable AI risk analysis
              </div>
            </div>
          ) : (
            tasks.map((task, idx) => {
              const pill = getStatusPill(task.status);
              const StatusIcon = pill.icon;
              const isDone = task.status === "Done";
              const daysLeft = getDaysUntilDeadline(task.deadline);
              const isOverdue = daysLeft !== null && daysLeft < 0 && !isDone;
              const isDelayed = task.status === "Delayed";

              return (
                <div
                  key={task.id}
                  className="bg-[#0d1220] rounded-xl p-3.5 mb-2 border transition-colors"
                  style={{
                    borderColor: isDelayed
                      ? "rgba(244,63,94,0.2)"
                      : "rgba(255,255,255,0.06)",
                  }}
                >
                  <div className="flex items-start gap-2.5 mb-3">
                    <button
                      onClick={() => handleToggleTask(task)}
                      className="w-[18px] h-[18px] rounded-[6px] flex items-center justify-center flex-shrink-0 mt-0.5 border-[1.5px] transition-all"
                      style={{
                        background: isDone ? "#34d399" : "transparent",
                        borderColor: isDone ? "#34d399" : "#3a4358",
                      }}
                    >
                      {isDone && (
                        <IconCheck
                          size={11}
                          stroke={3}
                          className="text-white"
                        />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-[13px] font-medium"
                        style={{
                          color: isDone ? "#4f6480" : "#eef1f8",
                          textDecoration: isDone ? "line-through" : "none",
                        }}
                      >
                        {task.title}
                      </div>
                      {task.description && (
                        <div className="text-[11px] text-[#4f6480] mt-1 leading-relaxed">
                          {task.description}
                        </div>
                      )}
                    </div>
                    {canEditTasks && (
                      <button
                        onClick={() => handleEditTask(task)}
                        className="text-[#3a4358] hover:text-[#7c88f8] p-0.5 transition-colors"
                      >
                        <IconPencil size={14} stroke={1.75} />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 mb-2.5">
                    <span
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded flex items-center gap-1"
                      style={{ background: pill.bg, color: pill.color }}
                    >
                      <StatusIcon size={10} stroke={2} />
                      {pill.label}
                    </span>
                    <span
                      className="text-[10.5px] flex items-center gap-1"
                      style={{ color: isOverdue ? "#fb7185" : "#4f6480" }}
                    >
                      {isOverdue ? (
                        <IconCalendarX size={10} stroke={1.75} />
                      ) : (
                        <IconCalendar size={10} stroke={1.75} />
                      )}
                      {isOverdue
                        ? `Overdue by ${Math.abs(daysLeft)}d`
                        : formatDate(task.deadline)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="flex-1 h-1 bg-white/[0.05] rounded-sm overflow-hidden">
                      <div
                        className="h-full rounded-sm transition-all"
                        style={{
                          width: `${task.progressPercent || 0}%`,
                          background: getProgressColor(task.status),
                        }}
                      />
                    </div>
                    <span className="text-[10.5px] text-[#5a6478] font-mono min-w-[32px] text-right">
                      {task.progressPercent || 0}%
                    </span>
                  </div>

                  {task.assignedContractor && (
                    <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.04]">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-[22px] h-[22px] rounded-md text-[9px] font-medium text-white flex items-center justify-center"
                          style={{
                            background:
                              contractorColors[idx % contractorColors.length],
                          }}
                        >
                          {getContractorInitials(task.assignedContractor)}
                        </div>
                        <div className="text-[11px] text-[#8b93a8]">
                          {task.assignedContractor}
                        </div>
                      </div>
                      <span
                        className="text-[10px]"
                        style={{
                          color: isDelayed || isOverdue ? "#fb7185" : "#3a4358",
                        }}
                      >
                        {isDone
                          ? "Completed"
                          : isOverdue
                            ? "Attention needed"
                            : daysLeft !== null
                              ? `Due in ${daysLeft}d`
                              : ""}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5.5 py-3.5 border-t border-white/[0.05] bg-white/[0.01] flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-[10px] text-xs font-medium text-[#8b93a8] bg-white/[0.03] border border-white/[0.07]"
          >
            Close
          </button>
          {isManager && (
            <button
              onClick={handleRerunRisk}
              disabled={rerunLoading || tasks.length === 0}
              className="flex-1 py-2.5 rounded-[10px] text-xs font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
              }}
            >
              <IconSparkles size={13} stroke={1.75} />
              {rerunLoading ? "Analyzing..." : "Re-analyze risk"}
            </button>
          )}
        </div>
      </div>

      {/* Task modal */}
      <NewTaskModal
        isOpen={isTaskModalOpen}
        onClose={handleTaskModalClose}
        phase={phase}
        existingTask={editingTask}
        onTaskCreated={handleTaskCreated}
        onTaskUpdated={handleTaskUpdated}
      />
    </>
  );
}
