import React from "react";
import { Bell, Search } from "lucide-react";
import { useAppSelector } from "../../hooks/useAppRedux";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const user = useAppSelector((s) => s.auth.user);
  const today = new Date().toLocaleDateString("en-AE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="flex items-center justify-between px-8 py-4 border-b border-dark-600 bg-dark-800/50 backdrop-blur-sm sticky top-0 z-20">
      <div>
        <h1 className="font-heading text-xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        {/* Date */}
        <span className="text-xs text-gray-500 font-mono hidden md:block">{today}</span>

        {/* Search */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
          <input
            type="text"
            placeholder="Search..."
            className="input-field w-44 pl-8"
          />
        </div>

        {/* Notifications */}
        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-dark-700 border border-dark-500 hover:border-gold-500 text-gray-400 hover:text-gold-400 transition-all">
          <Bell size={15} />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-gold-500 rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center shadow-gold">
          <span className="text-dark-900 text-xs font-bold">
            {user?.name?.[0]?.toUpperCase() || "A"}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
