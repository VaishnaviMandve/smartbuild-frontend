import {
  IconActivity,
  IconAlertTriangle,
  IconFileText,
  IconCircleCheck,
  IconRadar,
  IconSparkles,
  IconArrowRight,
  IconEye,
} from "@tabler/icons-react";

export default function ActivityFeed({ activities = [] }) {
  const getIconConfig = (type) => {
    switch (type) {
      case "anomaly":
        return {
          Icon: IconAlertTriangle,
          bg: "rgba(244,63,94,0.09)",
          color: "#fb7185",
        };
      case "report":
        return {
          Icon: IconFileText,
          bg: "rgba(167,139,250,0.09)",
          color: "#a78bfa",
        };
      case "risk":
        return {
          Icon: IconRadar,
          bg: "rgba(251,191,36,0.09)",
          color: "#fbbf24",
        };
      case "task":
        return {
          Icon: IconCircleCheck,
          bg: "rgba(52,211,153,0.09)",
          color: "#34d399",
        };
      default:
        return {
          Icon: IconActivity,
          bg: "rgba(148,163,184,0.09)",
          color: "#94a3b8",
        };
    }
  };

  const getRelativeTime = (timestamp) => {
    if (!timestamp) return "just now";
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return then.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] overflow-hidden">
      {/* Header */}
      <div className="px-[18px] py-3.5 flex items-center justify-between border-b border-white/[0.04]">
        <div className="flex items-center gap-[7px]">
          <IconActivity size={14} className="text-[#5e6ad2]" stroke={1.75} />
          <span className="text-xs font-medium text-[#8b93a8]">
            Activity & AI insights
          </span>
        </div>
        <button className="text-[11px] text-[#5e6ad2] hover:text-[#7c88f8] cursor-pointer">
          View all →
        </button>
      </div>

      {/* Feed items */}
      {activities.length === 0 ? (
        <div className="px-[18px] py-8 text-center">
          <p className="text-xs text-[#3a4358]">
            No activity yet. Start using AI features to see insights here.
          </p>
        </div>
      ) : (
        activities.map((activity, i) => {
          const { Icon, bg, color } = getIconConfig(activity.type);
          const isAi = ["anomaly", "report", "risk"].includes(activity.type);

          return (
            <div
              key={i}
              className="flex gap-3 px-[18px] py-3.5 border-b border-white/[0.03] last:border-b-0 relative"
            >
              {/* Icon */}
              <div
                className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0 mt-[1px]"
                style={{ background: bg, color }}
              >
                <Icon size={14} stroke={1.75} />
              </div>

              {/* Body */}
              <div className="flex-1 min-w-0">
                <div className="text-xs text-[#c2c9d9] font-normal leading-relaxed">
                  <span className="font-medium text-[#eef1f8]">
                    {activity.title}
                  </span>
                  {activity.subtitle && ` — ${activity.subtitle}`}
                  {isAi && (
                    <span className="inline-flex items-center gap-1 text-[9.5px] text-[#a78bfa] bg-[#a78bfa]/[0.08] border border-[#a78bfa]/[0.15] px-[7px] py-[1.5px] rounded-[5px] ml-1.5 align-[1px]">
                      <IconSparkles size={9} stroke={2} />
                      OpenAI
                    </span>
                  )}
                </div>

                {activity.description && (
                  <div className="text-[11px] text-[#3a4358] mt-1 leading-relaxed">
                    {activity.description.length > 140
                      ? activity.description.substring(0, 140) + "..."
                      : activity.description}
                  </div>
                )}

                {activity.action && (
                  <button
                    onClick={activity.onAction}
                    className="inline-flex items-center gap-1 mt-2 text-[11px] text-[#7c88f8] bg-[#5e6ad2]/[0.08] border border-[#5e6ad2]/[0.18] px-[11px] py-1 rounded-[7px] hover:bg-[#5e6ad2]/[0.15] transition-colors"
                  >
                    {activity.actionIcon === "eye" ? (
                      <IconEye size={11} stroke={1.75} />
                    ) : (
                      <IconArrowRight size={11} stroke={1.75} />
                    )}
                    {activity.action}
                  </button>
                )}
              </div>

              {/* Timestamp */}
              <div className="text-[10px] text-[#2d3548] font-mono flex-shrink-0">
                {getRelativeTime(activity.timestamp)}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
