import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: response.data.userId,
          name: response.data.name,
          email: response.data.email,
          role: response.data.role,
        }),
      );
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080f] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient glow effects */}
      <div
        className="absolute top-[-140px] right-[200px] w-[500px] h-[400px] rounded-full opacity-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(94,106,210,0.15) 0%, transparent 65%)",
        }}
      />
      <div
        className="absolute bottom-[-120px] left-[240px] w-[450px] h-[350px] rounded-full opacity-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(56,189,248,0.1) 0%, transparent 65%)",
        }}
      />

      {/* Login card */}
      <div className="relative w-full max-w-md bg-[#0a0e1a] border border-white/5 rounded-2xl p-8 shadow-2xl">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #5e6ad2 0%, #38bdf8 130%)",
              boxShadow: "0 0 24px rgba(94,106,210,0.35)",
            }}
          >
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 21h18M3 7v14M21 7v14M6 21V3h12v18"
              />
            </svg>
          </div>
          <div>
            <div className="text-white text-base font-medium tracking-tight">
              SmartBuild AI
            </div>
            <div className="text-[11px] text-slate-500">
              Construction Intelligence
            </div>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-medium text-white tracking-tight mb-1">
          Welcome back
        </h1>
        <p className="text-sm text-slate-500 mb-8">
          Sign in to your account to continue
        </p>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-2 font-medium">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#5e6ad2] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-2 font-medium">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#5e6ad2] transition-colors"
            />
          </div>

          {error && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
              boxShadow: "0 4px 16px rgba(94,106,210,0.3)",
            }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Sign up link */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-[#7c88f8] hover:text-[#a78bfa] font-medium"
            >
              Sign up
            </Link>
          </p>
        </div>

        {/* Divider */}
        <div className="mt-6 pt-6 border-t border-white/[0.05] text-center">
          <p className="text-xs text-slate-500">
            Powered by <span className="text-[#a78bfa]">Gemini AI</span> · Built
            with Spring Boot & React
          </p>
        </div>
      </div>
    </div>
  );
}
