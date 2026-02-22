import React from "react";

interface BadgeProps {
  variant?: "success" | "warning" | "danger" | "info" | "default";
  label: string;
  size?: "sm" | "md";
}

const Badge: React.FC<BadgeProps> = ({ variant = "default", label, size = "md" }) => {
  const variants = {
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    warning: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    danger: "bg-red-500/10 text-red-400 border-red-500/20",
    info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    default: "bg-dark-700 text-gray-400 border-dark-500",
  };

  const sizes = {
    sm: "text-xs px-2 py-1",
    md: "text-xs px-3 py-1.5",
  };

  return (
    <span className={`inline-block border rounded-full font-mono ${variants[variant]} ${sizes[size]}`}>
      {label}
    </span>
  );
};

export default Badge;
