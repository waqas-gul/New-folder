import React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  change?: string;
  changeType?: "up" | "down" | "neutral";
  accent?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  change,
  changeType = "neutral",
  accent = false,
}) => {
  return (
    <div className={`stat-card animate-fade-in ${accent ? "border-gold-500/40 bg-gold-500/5" : ""}`}>
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            accent
              ? "bg-gold-gradient shadow-gold"
              : "bg-dark-700 border border-dark-500"
          }`}
        >
          <Icon
            size={18}
            className={accent ? "text-dark-900" : "text-gold-400"}
          />
        </div>
        {change && (
          <span
            className={`text-xs font-mono px-2 py-0.5 rounded-full border ${
              changeType === "up"
                ? "text-emerald-400 border-emerald-400/20 bg-emerald-400/5"
                : changeType === "down"
                  ? "text-red-400 border-red-400/20 bg-red-400/5"
                  : "text-gray-500 border-dark-500 bg-dark-700"
            }`}
          >
            {change}
          </span>
        )}
      </div>
      <p className="text-2xl font-heading font-bold text-white mb-1">{value}</p>
      <p className="text-xs text-gray-500">{title}</p>
    </div>
  );
};

export default StatCard;
