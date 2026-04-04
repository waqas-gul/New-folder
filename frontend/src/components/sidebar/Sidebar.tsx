import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  Briefcase,
  HardHat,
  Calendar,
  DollarSign,
  FileSpreadsheet,
  FileText,
  Receipt,
  Users,
  UserCheck,
  LogOut,
  Package,
} from "lucide-react";
import { useAppDispatch } from "../../hooks/useAppRedux";
import { logout } from "../../store/slices/authSlice";

const Sidebar: React.FC = () => {
  const location = useLocation();
  const dispatch = useAppDispatch();

  const menuItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/projects", label: "Projects", icon: Briefcase },
    { path: "/workers", label: "Workers", icon: HardHat },
    { path: "/customers", label: "Customers", icon: UserCheck },
    { path: "/materials", label: "Materials", icon: Package },
    { path: "/attendance", label: "Attendance", icon: Calendar },
    { path: "/finance", label: "Finance", icon: DollarSign },
    { path: "/invoices", label: "Invoices", icon: FileSpreadsheet },
    { path: "/quotations", label: "Quotations", icon: FileText },
    { path: "/payment-vouchers", label: "Payment Vouchers", icon: Receipt },
    { path: "/users", label: "Users", icon: Users },
  ];

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  return (
    <aside className="w-64 bg-dark-800 border-r border-dark-600 h-screen flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-dark-600">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gold-gradient flex items-center justify-center shadow-gold">
            <Building2 size={20} className="text-dark-900" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-white text-sm">Royal Builder</h1>
            <p className="text-xs text-gray-500">Management</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all ${
              isActive(path)
                ? "bg-gold-gradient text-dark-900 shadow-gold font-semibold"
                : "text-gray-400 hover:text-white hover:bg-dark-700"
            }`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-dark-600">
        <button
          onClick={() => dispatch(logout())}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm text-gray-400 hover:text-red-400 hover:bg-dark-700 transition-all"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
