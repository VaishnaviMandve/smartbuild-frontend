import { IconRadar, IconRefresh } from "@tabler/icons-react";

export default function RiskGauge({ prediction, onRerun, isManager }) {
  const score = prediction?.delayRiskScore || 0;
  const level = prediction?.riskLevel || "Unknown";
  const recommendation =
    prediction?.aiRecommendation ||
    "No prediction yet. Run risk analysis to get AI recommendations.";

  // Circle geometry
  const radius = 54;
  const circumference = 2 * Math.PI * radius; // ≈ 339
  const offset = circumference * (1 - score); // fill from top

  // Color based on risk level
  const getColor = () => {
    if (score >= 0.7) return "#fb7185"; // red
    if (score >= 0.4) return "#fbbf24"; // amber
    return "#34d399"; // green
  };

  const color = getColor();

  return (
    <div className="bg-[#0a0e1a] border border-white/[0.05] rounded-[14px] overflow-hidden">
      {/* Header */}
      <div className="px-[18px] py-3.5 flex items-center justify-between border-b border-white/[0.04]">
        <div className="flex items-center gap-[7px]">
          <IconRadar size={14} className="text-[#5e6ad2]" stroke={1.75} />
          <span className="text-xs font-medium text-[#8b93a8]">Risk gauge</span>
        </div>
        {isManager && (
          <button
            onClick={onRerun}
            className="text-[11px] text-[#5e6ad2] hover:text-[#7c88f8] cursor-pointer flex items-center gap-1"
          >
            <IconRefresh size={11} stroke={1.75} />
            Re-run
          </button>
        )}
      </div>

      {/* Body */}
      <div className="px-[18px] py-4">
        <div className="flex flex-col items-center pt-1.5 pb-0.5">
          {/* SVG Ring */}
          <div className="relative w-[130px] h-[130px]">
            <svg viewBox="0 0 130 130" width="130" height="130">
              {/* Background ring */}
              <circle
                cx="65"
                cy="65"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="9"
              />
              {/* Filled ring */}
              <circle
                cx="65"
                cy="65"
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                transform="rotate(-90 65 65)"
                style={{ transition: "stroke-dashoffset 0.5s ease" }}
              />
            </svg>
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div
                className="text-[27px] font-medium tracking-tight"
                style={{ color }}
              >
                {score.toFixed(1)}
              </div>
              <div className="text-[10px] text-[#3a4358] mt-0.5">
                risk score
              </div>
            </div>
          </div>

          {/* Level & description */}
          <div className="mt-3 text-center">
            <div className="text-xs font-medium" style={{ color }}>
              {level} delay risk
            </div>
            <div className="text-[10.5px] text-[#3a4358] mt-1 leading-relaxed max-w-[220px]">
              {recommendation.length > 120
                ? recommendation.substring(0, 120) + "..."
                : recommendation}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
