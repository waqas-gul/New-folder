import React, { useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  FolderOpen,
  HardHat,
  TrendingUp,
  FileText,
  CalendarCheck,
  DollarSign,
} from "lucide-react";
import Header from "../components/shared/Header";
import StatCard from "../components/shared/StatCard";
import Badge from "../components/shared/Badge";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchProjects } from "../store/slices/projectSlice";
import { fetchWorkers } from "../store/slices/workerSlice";
import { fetchInvoices } from "../store/slices/invoiceSlice";

const revenueData = [
  { month: "Sep", revenue: 45000, expense: 32000 },
  { month: "Oct", revenue: 62000, expense: 41000 },
  { month: "Nov", revenue: 58000, expense: 38000 },
  { month: "Dec", revenue: 71000, expense: 52000 },
  { month: "Jan", revenue: 89000, expense: 61000 },
  { month: "Feb", revenue: 95000, expense: 58000 },
];

const expenseCategoryData = [
  { name: "Labour", value: 40, color: "#C9A84C" },
  { name: "Materials", value: 30, color: "#3A7BD5" },
  { name: "Equipment", value: 18, color: "#22C55E" },
  { name: "Other", value: 12, color: "#6B7280" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-700 border border-dark-500 rounded-xl px-4 py-3 shadow-card text-xs">
      <p className="text-gray-400 mb-2 font-mono">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: AED {p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { projects } = useAppSelector((s) => s.projects);
  const { workers } = useAppSelector((s) => s.workers);
  const { invoices } = useAppSelector((s) => s.invoice);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchWorkers());
    dispatch(fetchInvoices());
  }, [dispatch]);

  const activeProjects = projects.filter((p) => p.status === "active").length;
  const activeWorkers = workers.filter((w) => w.is_active).length;
  const totalRevenue = invoices.reduce((s, inv) => s + inv.total_incl_vat, 0);

  const recentProjects = projects.slice(0, 5);
  const recentInvoices = invoices.slice(0, 5);

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Dashboard" subtitle="Royal Builder General Contracting" />

      <div className="p-8 space-y-8 animate-fade-in">
        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Projects"
            value={projects.length}
            icon={FolderOpen}
            change={`${activeProjects} active`}
            changeType="up"
            accent
          />
          <StatCard
            title="Total Workers"
            value={workers.length}
            icon={HardHat}
            change={`${activeWorkers} active`}
            changeType="up"
          />
          <StatCard
            title="Revenue (AED)"
            value={`${(totalRevenue / 1000).toFixed(0)}K`}
            icon={TrendingUp}
            change="+12.4%"
            changeType="up"
          />
          <StatCard
            title="Invoices"
            value={invoices.length}
            icon={FileText}
            change="This month"
            changeType="neutral"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-heading font-bold text-white text-base">
                  Revenue vs Expenses
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Last 6 months · AED</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gold-500" />
                  Revenue
                </span>
                <span className="flex items-center gap-1.5 text-gray-500">
                  <span className="w-2 h-2 rounded-full bg-dark-400" />
                  Expense
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C9A84C" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#3A3A42" />
                <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#C9A84C"
                  fill="url(#goldGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#6B7280"
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Expense Breakdown */}
          <div className="card p-6">
            <h3 className="font-heading font-bold text-white text-base mb-6">
              Expenses Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={expenseCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {expenseCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-6 space-y-2">
              {expenseCategoryData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-gray-400">{item.name}</span>
                  </div>
                  <span className="text-white font-semibold">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Projects & Documents */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Projects */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-bold text-white text-base">
                Recent Projects
              </h3>
              <a href="/projects" className="text-gold-500 hover:text-gold-400 text-xs font-semibold">
                View All →
              </a>
            </div>
            <div className="space-y-4">
              {recentProjects.slice(0, 3).map((project) => (
                <div key={project.id} className="flex items-center justify-between pb-4 border-b border-dark-600 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-white">{project.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{project.location}</p>
                  </div>
                  <Badge variant={project.status === "active" ? "success" : "warning"} label={project.status} />
                </div>
              ))}
            </div>
          </div>

          {/* Recent Invoices */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-bold text-white text-base">
                Recent Invoices
              </h3>
              <a href="/invoices" className="text-gold-500 hover:text-gold-400 text-xs font-semibold">
                View All →
              </a>
            </div>
            <div className="space-y-4">
              {recentInvoices.slice(0, 3).map((inv) => (
                <div key={inv.id} className="flex items-center justify-between pb-4 border-b border-dark-600 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-white">{inv.invoice_no}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{inv.customer_name}</p>
                  </div>
                  <span className="text-gold-500 font-semibold text-sm">{inv.currency} {inv.total_incl_vat.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
