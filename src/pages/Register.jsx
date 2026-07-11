import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";
import {
  IconBuildingSkyscraper,
  IconEye,
  IconEyeOff,
  IconCheck,
  IconUserStar,
  IconHammer,
  IconArrowRight,
} from "@tabler/icons-react";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "MANAGER",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles = [
    {
      value: "MANAGER",
      label: "Manager",
      desc: "Full access",
      icon: IconUserStar,
    },
    {
      value: "CONTRACTOR",
      label: "Contractor",
      desc: "Task updates",
      icon: IconHammer,
    },
    { value: "VIEWER", label: "Viewer", desc: "Read only", icon: IconEye },
  ];

  // Password strength calculation
  const getPasswordStrength = () => {
    const pw = formData.password;
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) score++;
    return score;
  };

  const strength = getPasswordStrength();
  const strengthLabel = ["Too weak", "Weak", "Fair", "Good", "Strong"][
    strength
  ];
  const strengthColor =
    strength <= 1
      ? "#fb7185"
      : strength === 2
        ? "#fbbf24"
        : strength === 3
          ? "#38bdf8"
          : "#34d399";

  const passwordsMatch =
    formData.password &&
    formData.confirmPassword &&
    formData.password === formData.confirmPassword;

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validations
    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setError("Please fill all required fields");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match");
      return;
    }
    if (!termsAccepted) {
      setError("Please accept the Terms of Service");
      return;
    }

    setLoading(true);
    try {
      // Register the user
      await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      // Auto-login after registration
      const loginRes = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });

      localStorage.setItem("token", loginRes.data.token);

      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: loginRes.data.userId,
          name: loginRes.data.name,
          email: loginRes.data.email,
          role: loginRes.data.role,
        }),
      );
      console.log("Token saved:", localStorage.getItem("token"));
      console.log("About to navigate to /dashboard");
      navigate("/dashboard");
    } catch (err) {
      if (
        err.response?.status === 500 ||
        err.response?.data?.message?.includes("duplicate")
      ) {
        setError("Email already registered. Please sign in instead.");
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080f] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient glows */}
      <div
        className="absolute -top-36 right-52 w-[500px] h-[400px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(94,106,210,0.15) 0%, transparent 65%)",
        }}
      />
      <div
        className="absolute -bottom-32 left-60 w-[450px] h-[350px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(56,189,248,0.1) 0%, transparent 65%)",
        }}
      />

      {/* Register card */}
      <div className="relative w-full max-w-[460px] bg-[#0a0e1a] border border-white/[0.08] rounded-[18px] p-8 shadow-2xl">
        {/* Top glow */}
        <div
          className="absolute top-0 left-0 right-0 h-px rounded-t-[18px]"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(94,106,210,0.5), transparent)",
          }}
        />

        {/* Brand */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #5e6ad2 0%, #38bdf8 130%)",
              boxShadow: "0 0 24px rgba(94,106,210,0.35)",
            }}
          >
            <IconBuildingSkyscraper
              size={20}
              className="text-white"
              stroke={1.75}
            />
          </div>
          <div>
            <div className="text-[15px] font-medium text-[#eef1f8] tracking-tight">
              SmartBuild AI
            </div>
            <div className="text-[11px] text-slate-500">
              Construction Intelligence
            </div>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-[22px] font-medium text-white tracking-tight mb-1">
          Create your account
        </h1>
        <p className="text-[12.5px] text-slate-500 mb-6">
          Start managing construction projects with AI-powered insights
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Name */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5 font-medium">
              Full name<span className="text-rose-400 ml-0.5">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="e.g. Vaishnavi Mandve"
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5 font-medium">
              Email<span className="text-rose-400 ml-0.5">*</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
            />
          </div>

          {/* Password + Confirm */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5 font-medium">
                Password<span className="text-rose-400 ml-0.5">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 pr-9 text-sm text-white placeholder-slate-600 outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4f6480] hover:text-[#8b93a8]"
                >
                  {showPassword ? (
                    <IconEyeOff size={14} stroke={1.75} />
                  ) : (
                    <IconEye size={14} stroke={1.75} />
                  )}
                </button>
              </div>
              {formData.password && (
                <>
                  <div className="grid grid-cols-4 gap-1 mt-1.5">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="h-[3px] rounded-sm transition-colors"
                        style={{
                          background:
                            i <= strength
                              ? strengthColor
                              : "rgba(255,255,255,0.05)",
                        }}
                      />
                    ))}
                  </div>
                  <div
                    className="text-[10.5px] mt-1"
                    style={{ color: strengthColor }}
                  >
                    {strengthLabel}
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5 font-medium">
                Confirm<span className="text-rose-400 ml-0.5">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    handleChange("confirmPassword", e.target.value)
                  }
                  placeholder="••••••••"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[10px] px-3.5 py-2.5 pr-9 text-sm text-white placeholder-slate-600 outline-none focus:border-[#5e6ad2] focus:ring-2 focus:ring-[#5e6ad2]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4f6480] hover:text-[#8b93a8]"
                >
                  {showConfirm ? (
                    <IconEyeOff size={14} stroke={1.75} />
                  ) : (
                    <IconEye size={14} stroke={1.75} />
                  )}
                </button>
              </div>
              {formData.confirmPassword && (
                <div
                  className="text-[10.5px] mt-2 flex items-center gap-1"
                  style={{ color: passwordsMatch ? "#34d399" : "#fb7185" }}
                >
                  {passwordsMatch ? (
                    <>
                      <IconCheck size={11} stroke={2} />
                      Passwords match
                    </>
                  ) : (
                    <>× Passwords do not match</>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1.5 font-medium">
              I am a<span className="text-rose-400 ml-0.5">*</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {roles.map((role) => {
                const Icon = role.icon;
                const isSelected = formData.role === role.value;
                return (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => handleChange("role", role.value)}
                    className={`px-2 py-2.5 rounded-[10px] text-center transition-all border ${
                      isSelected
                        ? "bg-[#5e6ad2]/10 border-[#5e6ad2]/35"
                        : "bg-white/[0.02] border-white/[0.07] hover:border-white/15"
                    }`}
                  >
                    <div
                      className={`w-[26px] h-[26px] mx-auto mb-1.5 rounded-lg flex items-center justify-center ${
                        isSelected ? "bg-[#5e6ad2]/15" : "bg-white/[0.03]"
                      }`}
                    >
                      <Icon
                        size={14}
                        stroke={1.75}
                        className={
                          isSelected ? "text-[#7c88f8]" : "text-[#6b7590]"
                        }
                      />
                    </div>
                    <div
                      className={`text-[11px] font-medium ${isSelected ? "text-[#c7cdf8]" : "text-[#6b7590]"}`}
                    >
                      {role.label}
                    </div>
                    <div className="text-[9.5px] text-[#3a4358] mt-0.5">
                      {role.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Terms */}
          <div className="flex items-start gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTermsAccepted(!termsAccepted)}
              className={`w-[15px] h-[15px] rounded flex-shrink-0 mt-0.5 flex items-center justify-center transition-all border-[1.5px] ${
                termsAccepted
                  ? "bg-[#5e6ad2] border-[#5e6ad2]"
                  : "border-[#3a4358]"
              }`}
            >
              {termsAccepted && (
                <IconCheck size={10} stroke={3} className="text-white" />
              )}
            </button>
            <div className="text-[11px] text-slate-500 leading-relaxed">
              I agree to the{" "}
              <a className="text-[#7c88f8] hover:text-[#a78bfa] cursor-pointer">
                Terms of Service
              </a>{" "}
              and{" "}
              <a className="text-[#7c88f8] hover:text-[#a78bfa] cursor-pointer">
                Privacy Policy
              </a>
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-[10px] text-sm font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-60 transition-all mt-2"
            style={{
              background: "linear-gradient(135deg, #5e6ad2, #4f8ef7)",
              boxShadow: "0 4px 20px rgba(94,106,210,0.35)",
            }}
          >
            {loading ? "Creating account..." : "Create account"}
            <IconArrowRight size={14} stroke={2} />
          </button>
        </form>

        {/* Sign in link */}
        <div className="mt-5 pt-5 border-t border-white/[0.05] text-center">
          <p className="text-xs text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-[#7c88f8] hover:text-[#a78bfa] font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="text-center mt-3 text-[10.5px] text-slate-600">
          Powered by <span className="text-[#a78bfa]">Gemini AI</span> · Built
          with Spring Boot & React
        </div>
      </div>
    </div>
  );
}
