import { IconColumns, IconPencil } from "@tabler/icons-react";

export default function PhaseTimeline({
  phases = [],
  onManagePhases,
  onPhaseClick,
  onEditPhase,
  isManager,
}) {
  const getStatusTag = (status, progress) => {
    if (status === "Delayed" || progress < 25) {
      return { label: "At risk", bg: "bg-rose-500/10", text: "text-rose-300" };
    }
    if (status === "Completed" || progress >= 100) {
      return {
        label: "Done",
        bg: "bg-emerald-500/10",
        text: "text-emerald-300",
      };
    }
    if (status === "InProgress") {
      return {
        label: "In progress",
        bg: "bg-amber-500/10",
        text: "text-amber-300",
      };
    }
    return { label: "Queued", bg: "bg-sky-500/10", text: "text-sky-300" };
  };

  const getProgressColor = (status, progress) => {
    if (status === "Delayed" || progress < 25) return "#fb7185";
    if (status === "InProgress") return "#fbbf24";
    if (status === "Completed") return "#34d399";
    return "#38bdf8";
  };

  const formatDateRange = (start, end) => {
    if (!start || !end) return "Dates not set";
    const s = new Date(start).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const e = new Date(end).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    return `${s} → ${e}`;
  };

  return (
    <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] overflow-hidden">
      {/* Header */}
      <div className="px-[18px] py-3.5 flex items-center justify-between border-b border-white/[0.04]">
        <div className="flex items-center gap-[7px]">
          <IconColumns size={14} className="text-[#5e6ad2]" stroke={1.75} />
          <span className="text-xs font-medium text-[#8b93a8]">
            Phase timeline
          </span>
        </div>
        <button
          onClick={onManagePhases}
          className="text-[11px] text-[#5e6ad2] hover:text-[#7c88f8] cursor-pointer"
        >
          Manage phases →
        </button>
      </div>

      {/* Phase rows */}
      <div className="px-[18px] py-3.5">
        {phases.length === 0 ? (
          <p className="text-xs text-[#3a4358] text-center py-6">
            No phases yet. Create your first phase to get started.
          </p>
        ) : (
          phases.map((phase, index) => {
            const tag = getStatusTag(phase.status, phase.progress || 0);
            const progressColor = getProgressColor(
              phase.status,
              phase.progress || 0,
            );
            const orderStr = String(phase.orderNumber || index + 1).padStart(
              2,
              "0",
            );
            const taskCount = phase.taskCount || 0;

            return (
              <div
                key={phase.id}
                onClick={() => onPhaseClick && onPhaseClick(phase)}
                className="flex items-center gap-3 py-2.5 border-b border-white/[0.03] last:border-b-0 cursor-pointer hover:bg-white/[0.02] -mx-3 px-3 rounded-lg transition-colors"
              >
                {/* Order number */}
                <div className="w-[26px] h-[26px] rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[11px] text-[#5a6478] font-mono flex-shrink-0">
                  {orderStr}
                </div>

                {/* Phase info */}
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] text-[#c2c9d9] font-normal truncate">
                    {phase.name}
                  </div>
                  <div className="text-[10.5px] text-[#3a4358] mt-0.5">
                    {formatDateRange(phase.startDate, phase.expectedEndDate)} ·{" "}
                    {taskCount} {taskCount === 1 ? "task" : "tasks"}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-[110px] h-1 bg-white/[0.05] rounded-sm overflow-hidden flex-shrink-0">
                  <div
                    className="h-full rounded-sm transition-all"
                    style={{
                      width: `${phase.progress || 0}%`,
                      background: progressColor,
                    }}
                  />
                </div>

                {/* Percentage */}
                <div className="text-[11px] text-[#5a6478] font-mono w-[34px] text-right flex-shrink-0">
                  {phase.progress || 0}%
                </div>

                {/* Status tag */}
                <span
                  className={`px-2.5 py-[2.5px] rounded-md text-[10px] font-medium flex-shrink-0 ${tag.bg} ${tag.text}`}
                >
                  {tag.label}
                </span>

                {/* Edit icon */}
                {isManager && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditPhase && onEditPhase(phase);
                    }}
                    className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#5a6478] hover:text-[#7c88f8] hover:border-[#5e6ad2]/35 transition-colors flex-shrink-0"
                  >
                    <IconPencil size={12} stroke={1.75} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
