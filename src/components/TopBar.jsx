import {
  IconSearch,
  IconBell,
  IconPlus,
  IconLogout,
} from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";

export default function TopBar({
  projectCount = 0,
  alertCount = 0,
  onNewProject,
}) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const firstName = user.name ? user.name.split(" ")[0] : "there";
  const isManager = user.role === "MANAGER";

  return (
    <div className="px-6 pt-5 pb-0">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[17px] font-medium text-[#eef1f8] tracking-tight">
            {getGreeting()}, {firstName} 👋
          </div>
          <div className="text-xs text-[#3a4358] mt-1">
            {today} &nbsp;·&nbsp; {projectCount} active projects
            {alertCount > 0 && ` · ${alertCount} alerts need attention`}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button className="w-[34px] h-[34px] rounded-[10px] bg-[#111827] border border-white/[0.06] flex items-center justify-center text-[#4f6480] hover:text-[#8b93a8] transition-colors">
            <IconSearch size={15} stroke={1.75} />
          </button>

          <button className="w-[34px] h-[34px] rounded-[10px] bg-[#111827] border border-white/[0.06] flex items-center justify-center text-[#4f6480] hover:text-[#8b93a8] transition-colors relative">
            <IconBell size={15} stroke={1.75} />
            {alertCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500 border-[1.5px] border-[#0a0e1a]" />
            )}
          </button>

          {isManager && (
            <button
              onClick={onNewProject}
              className="flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-xs font-medium text-white"
              style={{
                background: "linear-gradient(135deg, #3b7ef0, #7c4de8)",
                boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
              }}
            >
              <IconPlus size={13} stroke={2} />
              New project
            </button>
          )}

          <button
            onClick={handleLogout}
            className="w-[34px] h-[34px] rounded-[10px] bg-[#111827] border border-white/[0.06] flex items-center justify-center text-[#4f6480] hover:text-rose-400 transition-colors"
            title="Logout"
          >
            <IconLogout size={15} stroke={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
