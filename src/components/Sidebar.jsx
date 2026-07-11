import {
  IconBuildingSkyscraper,
  IconLayoutDashboard,
  IconBuilding,
  IconChecklist,
  IconFileAnalytics,
  IconCoinRupee,
  IconRadar,
  IconBrain,
  IconSettings,
  IconSearch,
  IconSparkles,
} from "@tabler/icons-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar({
  projects = [],
  activeProjectId,
  onProjectSelect,
}) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const navigate = useNavigate();
  const location = useLocation();

  const railItems = [
    { icon: IconLayoutDashboard, path: "/dashboard", label: "Dashboard" },
    { icon: IconBuilding, path: "/dashboard", label: "Projects" },
    { icon: IconChecklist, path: "/dashboard", label: "Tasks" },
    {
      icon: IconFileAnalytics,
      path: "/reports",
      label: "Daily reports",
      dot: true,
    },
    { icon: IconCoinRupee, path: "/budget", label: "Budget" },
    { icon: IconRadar, path: "/dashboard", label: "Risk radar", dot: true },
    { icon: IconBrain, path: "/dashboard", label: "AI insights" },
  ];

  const projectColors = ["#5e6ad2", "#38bdf8", "#fbbf24", "#34d399", "#ec4899"];

  return (
    <>
      {/* Slim icon rail */}
      <div className="w-16 bg-[#090c16] border-r border-white/[0.04] py-4 flex flex-col items-center gap-1.5 flex-shrink-0 relative z-10">
        {/* Logo */}
        <div
          className="w-[38px] h-[38px] rounded-xl flex items-center justify-center mb-4"
          style={{
            background: "linear-gradient(135deg, #5e6ad2 0%, #38bdf8 130%)",
            boxShadow: "0 0 24px rgba(94,106,210,0.35)",
          }}
        >
          <IconBuildingSkyscraper size={18} className="text-white" />
        </div>

        {/* Nav items */}
        {railItems.map((item, i) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={i}
              onClick={() => navigate(item.path)}
              title={item.label}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors relative ${
                isActive
                  ? "text-[#c7cdf8] bg-[#5e6ad2]/[0.16]"
                  : "text-[#3a4358] hover:text-[#8b93a8] hover:bg-white/[0.03]"
              }`}
            >
              <Icon size={17} stroke={1.75} />
              {item.dot && (
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-rose-500 border-[1.5px] border-[#090c16]" />
              )}
            </button>
          );
        })}
        {/* Bottom items */}
        <div className="mt-auto flex flex-col gap-1.5">
          <button className="w-10 h-10 rounded-xl flex items-center justify-center text-[#3a4358] hover:text-[#8b93a8] hover:bg-white/[0.03]">
            <IconSettings size={17} stroke={1.75} />
          </button>
          <button
            className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center text-[11px] font-medium text-white"
            style={{ background: "linear-gradient(135deg, #5e6ad2, #ec4899)" }}
          >
            {initials}
          </button>
        </div>
      </div>

      {/* Project panel */}
      <div className="w-[218px] bg-[#0a0e1a] border-r border-white/[0.04] p-5 flex-shrink-0 flex flex-col relative z-10">
        <div className="px-2">
          <h2 className="text-[15px] font-medium text-[#e8ebf4] tracking-tight">
            SmartBuild AI
          </h2>
          <p className="text-[11px] text-[#3a4358] mt-0.5">
            Construction intelligence
          </p>
        </div>

        {/* Command bar */}
        <div className="mt-5 flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-[10px] px-2.5 py-2 cursor-text">
          <IconSearch size={13} className="text-[#3a4358]" />
          <span className="text-xs text-[#3a4358] flex-1">
            Search anything...
          </span>
          <span className="text-[10px] text-[#3a4358] bg-white/[0.04] border border-white/[0.06] rounded px-1.5 py-[1px] font-mono">
            ⌘K
          </span>
        </div>

        {/* Projects list */}
        <div className="mt-5">
          <p className="text-[10px] text-[#2d3548] font-medium tracking-widest uppercase px-2 mb-2">
            Projects
          </p>

          {projects.length === 0 ? (
            <p className="text-[11px] text-[#3a4358] px-2">No projects yet</p>
          ) : (
            projects.map((p, i) => (
              <div
                key={p.id}
                onClick={() => onProjectSelect && onProjectSelect(p)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] cursor-pointer transition-colors mb-[3px] ${
                  activeProjectId === p.id
                    ? "bg-[#5e6ad2]/[0.12]"
                    : "hover:bg-white/[0.03]"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-[3px] flex-shrink-0"
                  style={{
                    background: projectColors[i % projectColors.length],
                  }}
                />
                <span
                  className={`text-[12.5px] flex-1 truncate ${
                    activeProjectId === p.id
                      ? "text-[#dfe3f0]"
                      : "text-[#9aa3b8]"
                  }`}
                >
                  {p.name}
                </span>
                <span className="text-[10.5px] text-[#3a4358] font-mono">
                  {p.status === "Active" ? "●" : "○"}
                </span>
              </div>
            ))
          )}
        </div>

        {/* AI usage card at bottom */}
        <div className="mt-auto bg-[#5e6ad2]/[0.06] border border-[#5e6ad2]/[0.15] rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <IconSparkles size={13} className="text-[#a78bfa]" />
            <span className="text-[11.5px] font-medium text-[#c7cdf8]">
              AI usage today
            </span>
          </div>
          <div className="text-[10.5px] text-[#3a4358] leading-relaxed">
            12 reports generated
            <br />
            4 anomalies analyzed
            <br />2 risk predictions
          </div>
        </div>
      </div>
    </>
  );
}
