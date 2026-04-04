import React from "react";
import Header from "../components/shared/Header";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import StatCard from "../components/shared/StatCard";

const Finance: React.FC = () => {
  const stats = [
    { title: "Total Revenue", value: "450K", icon: TrendingUp, change: "+12.4%", changeType: "up" as const, accent: true },
    { title: "Total Expenses", value: "180K", icon: TrendingDown, change: "-3.2%", changeType: "down" as const },
    { title: "Net Profit", value: "270K", icon: DollarSign, change: "+15.6%", changeType: "up" as const },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Finance" subtitle="Financial overview and analytics" />

      <div className="p-8 space-y-8 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat, idx) => (
            <StatCard
              key={idx}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              change={stat.change}
              changeType={stat.changeType}
              accent={stat.accent}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-semibold text-white mb-6 text-lg">Expenses by Category</h3>
            <div className="space-y-4">
              {[
                { name: "Labour", amount: "80K", percentage: 44 },
                { name: "Materials", amount: "60K", percentage: 33 },
                { name: "Equipment", amount: "25K", percentage: 14 },
                { name: "Other", amount: "15K", percentage: 9 },
              ].map((cat, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">{cat.name}</span>
                    <span className="text-sm font-semibold text-white">{cat.amount}</span>
                  </div>
                  <div className="w-full bg-dark-700 rounded-full h-2">
                    <div
                      className="bg-gold-gradient h-2 rounded-full"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-white mb-6 text-lg">Financial Summary</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-gray-400">Current Month Revenue</span>
                <span className="text-white font-semibold">AED 95,000</span>
              </div>
              <div className="flex justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-gray-400">Current Month Expenses</span>
                <span className="text-white font-semibold">AED 58,000</span>
              </div>
              <div className="flex justify-between p-3 bg-gold-500/10 border border-gold-500/20 rounded-lg">
                <span className="text-gray-400">Monthly Profit</span>
                <span className="text-gold-500 font-semibold">AED 37,000</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finance;
