import { useState, useEffect } from "react";
import {
  IconUsers,
  IconX,
  IconPlus,
  IconMail,
  IconTrash,
} from "@tabler/icons-react";
import api from "../api/api";

export default function TeamModal({ isOpen, onClose, project }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("VIEWER");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (isOpen && project) {
      fetchMembers();
    }
  }, [isOpen, project?.id]);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${project.id}/members`);
      setMembers(res.data);
    } catch (err) {
      console.error("Failed to fetch team members", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter an email");
      return;
    }
    setError("");
    setAdding(true);
    try {
      await api.post(`/projects/${project.id}/members`, { email, role });
      setEmail("");
      setRole("VIEWER");
      fetchMembers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to add team member",
      );
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm("Remove this person from the project?")) return;
    try {
      await api.delete(`/projects/${project.id}/members/${memberId}`);
      fetchMembers();
    } catch (err) {
      alert("Failed to remove member");
    }
  };

  const roleOptions = [
    { value: "MANAGER", label: "Manager", color: "#5e6ad2" },
    { value: "CONTRACTOR", label: "Contractor", color: "#34d399" },
    { value: "VIEWER", label: "Viewer", color: "#94a3b8" },
  ];

  const getRoleColor = (r) =>
    roleOptions.find((opt) => opt.value === r)?.color || "#94a3b8";

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 pointer-events-none">
        <div className="relative w-full max-w-[480px] pointer-events-auto">
          <div className="relative bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] overflow-hidden shadow-2xl">
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(94,106,210,0.5), transparent)",
              }}
            />

            {/* Header */}
            <div className="px-6 py-5 border-b border-white/[0.04] flex items-start justify-between">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-xl bg-[#5e6ad2]/[0.12] border border-[#5e6ad2]/25 flex items-center justify-center">
                  <IconUsers
                    size={18}
                    className="text-[#7c88f8]"
                    stroke={1.75}
                  />
                </div>
                <div>
                  <div className="text-base font-medium text-[#eef1f8] tracking-tight">
                    Team
                  </div>
                  <div className="text-[11.5px] text-[#3a4358] mt-0.5">
                    {project?.name || "Project"} · Manage access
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

            {/* Add member form */}
            <form
              onSubmit={handleAddMember}
              className="px-6 py-5 border-b border-white/[0.04]"
            >
              <label className="block text-[11px] text-[#8b93a8] font-medium mb-1.5">
                Add by email
              </label>
              <div className="flex gap-2 mb-3">
                <div className="relative flex-1">
                  <IconMail
                    size={13}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4f6480]"
                    stroke={1.75}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] pl-9 pr-3.5 py-2.5 text-sm text-[#eef1f8] placeholder-[#2d3548] outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                {roleOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className="px-2 py-2 rounded-[10px] text-[11px] font-medium border transition-all flex items-center justify-center gap-1.5"
                    style={
                      role === opt.value
                        ? {
                            background: `${opt.color}15`,
                            borderColor: `${opt.color}55`,
                            color: opt.color,
                          }
                        : {
                            background: "rgba(255,255,255,0.02)",
                            borderColor: "rgba(255,255,255,0.07)",
                            color: "#4f6480",
                          }
                    }
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: opt.color }}
                    />
                    {opt.label}
                  </button>
                ))}
              </div>

              {error && (
                <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 mb-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={adding}
                className="w-full py-2.5 rounded-[10px] text-[12.5px] font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
                  boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
                }}
              >
                <IconPlus size={14} stroke={2} />
                {adding ? "Adding..." : "Add to project"}
              </button>
            </form>

            {/* Member list */}
            <div className="px-6 py-4 max-h-[280px] overflow-y-auto">
              <div className="text-[11px] text-[#8b93a8] font-medium mb-3">
                Current members ({members.length})
              </div>
              {loading ? (
                <div className="text-xs text-[#3a4358] text-center py-4">
                  Loading...
                </div>
              ) : members.length === 0 ? (
                <div className="text-xs text-[#3a4358] text-center py-4">
                  No members yet
                </div>
              ) : (
                <div className="space-y-2">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-2.5 py-2 px-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]"
                    >
                      <div
                        className="w-8 h-8 rounded-lg text-[11px] font-medium text-white flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${getRoleColor(m.roleOnProject)}, #38bdf8)`,
                        }}
                      >
                        {getInitials(m.userName)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] text-[#eef1f8] font-medium truncate">
                          {m.userName}
                        </div>
                        <div className="text-[10.5px] text-[#4f6480] truncate">
                          {m.userEmail}
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-medium px-2 py-0.5 rounded flex-shrink-0"
                        style={{
                          background: `${getRoleColor(m.roleOnProject)}18`,
                          color: getRoleColor(m.roleOnProject),
                        }}
                      >
                        {m.roleOnProject}
                      </span>
                      {m.userEmail !== currentUser.email && (
                        <button
                          onClick={() => handleRemoveMember(m.id)}
                          className="w-6 h-6 rounded-md flex items-center justify-center text-[#3a4358] hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex-shrink-0"
                        >
                          <IconTrash size={13} stroke={1.75} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
