import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  ComposedChart, Area, Cell, PieChart, Pie, Line
} from 'recharts';
import { StatCard } from './StatCard';
import { DashboardStats, InventoryAlert } from '../types';
import { Bell, ShoppingCart, TrendingUp, Factory, Package, Filter, Target, Clock, AlertTriangle, MoreHorizontal } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

interface DashboardOverviewProps {
  stats: DashboardStats;
  channelDistribution: any[];
  chartData: any[];
  inventoryAlerts: InventoryAlert[];
}

export function DashboardOverview({ stats, channelDistribution, chartData, inventoryAlerts }: DashboardOverviewProps) {
  if (chartData.length === 0) {
    return (
      <motion.div 
        key="overview-empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white p-12 border border-[#d9d9d9] text-center w-full rounded-sm"
      >
        <div className="w-16 h-16 bg-[#f2f2f2] rounded-full flex items-center justify-center mx-auto mb-4">
          <Filter className="text-[#6a6d70]" size={24} />
        </div>
        <h3 className="text-lg font-semibold mb-1 text-[#32363a]">No Analysis Data</h3>
        <p className="text-[#6a6d70] max-w-sm mx-auto text-sm">
          Please upload Excel data for the AI system to calculate and display business metrics.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      key="overview"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 w-full pb-10"
    >
      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard 
          title="Total Outbound" 
          value={stats.totalSales.toLocaleString()} 
          icon={<ShoppingCart size={18} />}
          trend="+12.5%"
          color="blue"
        />
        <StatCard 
          title="Total Forecast" 
          value={stats.totalForecast.toLocaleString()} 
          icon={<TrendingUp size={18} />}
          trend="+5.2%"
          color="indigo"
        />
        <StatCard 
          title="Production Plan" 
          value={stats.totalProduction.toLocaleString()} 
          icon={<Factory size={18} />}
          trend="-2.1%"
          color="emerald"
        />
        <StatCard 
          title="Actual Inventory" 
          value={stats.totalInventory.toLocaleString()} 
          icon={<Package size={18} />}
          trend="+8.4%"
          color="amber"
        />
        <StatCard 
          title="Forecast Accuracy" 
          value={`${stats.forecastAccuracy.toFixed(1)}%`} 
          icon={<Target size={18} />}
          trend="+1.2%"
          color="rose"
        />
      </div>

      {/* Inventory Alerts Section */}
      {inventoryAlerts.length > 0 && (
        <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm overflow-hidden">
          <div className="px-6 py-3 border-b border-[#d9d9d9] bg-[#fff8e6] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-[#e6600d]" />
              <h3 className="font-bold text-xs text-[#32363a] uppercase tracking-wider">Inventory Alerts ({inventoryAlerts.length})</h3>
            </div>
            <span className="text-[10px] font-bold text-[#e6600d] bg-white px-2 py-0.5 rounded-sm border border-[#ffcc00]">Action Required</span>
          </div>
          <div className="divide-y divide-[#eeeeee]">
            {inventoryAlerts.map((alert) => (
              <div key={alert.id} className="p-4 flex items-center justify-between hover:bg-[#fcfcfc] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#fff8e6] rounded-full flex items-center justify-center border border-[#ffcc00]/30">
                    <AlertTriangle size={18} className="text-[#e6600d]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#32363a]">{alert.productName}</h4>
                    <p className="text-xs text-[#6a6d70]">Warehouse: <span className="font-bold">{alert.factoryCode}</span> • Threshold: {alert.threshold.toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-[#bb0000]">{alert.currentStock.toLocaleString()}</p>
                  <p className="text-[10px] text-[#6a6d70] uppercase font-bold">{format(parseISO(alert.timestamp), 'HH:mm • dd/MM')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Metrics Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Forecast Accuracy */}
        <div className="bg-white p-5 border border-[#d9d9d9] rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider">Forecast Accuracy</span>
            <Target size={16} className="text-[#0070f2]" />
          </div>
          <div>
            <h4 className="text-2xl font-bold text-[#32363a] mb-1">{stats.forecastAccuracy.toFixed(1)}%</h4>
            <div className="mt-2 h-1 bg-[#f2f2f2] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#0070f2] transition-all duration-1000" 
                style={{ width: `${stats.forecastAccuracy}%` }}
              />
            </div>
          </div>
        </div>

        {/* Days of Cover */}
        <div className="bg-white p-5 border border-[#d9d9d9] rounded-sm shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider">Days of Cover (DOC)</span>
            <Clock size={16} className="text-[#107e3e]" />
          </div>
          <div>
            <h4 className="text-2xl font-bold text-[#32363a] mb-1">{stats.daysOfCover.toFixed(1)}</h4>
            <p className="text-[10px] text-[#6a6d70] italic">Based on sales from last 3 days</p>
          </div>
        </div>

        {/* Stock Out Risk */}
        <div className={cn(
          "p-5 border rounded-sm shadow-sm flex flex-col justify-between transition-colors duration-300",
          stats.stockOutRiskCount > 0 ? "bg-[#fff8e6] border-[#ffcc00]" : "bg-white border-[#d9d9d9]"
        )}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider">Stock Out Risk</span>
            <AlertTriangle size={16} className={stats.stockOutRiskCount > 0 ? "text-[#e6600d]" : "text-[#6a6d70]"} />
          </div>
          <div>
            <h4 className={cn(
              "text-2xl font-bold mb-1",
              stats.stockOutRiskCount > 0 ? "text-[#e6600d]" : "text-[#32363a]"
            )}>{stats.stockOutRiskCount}</h4>
            <p className="text-[10px] text-[#6a6d70] italic">Products with inventory below 3 days</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Trend Chart */}
        <div className="lg:col-span-2 bg-white border border-[#d9d9d9] rounded-sm shadow-sm">
          <div className="px-6 py-4 border-b border-[#d9d9d9] flex items-center justify-between bg-[#f7f7f7]">
            <h3 className="font-semibold text-sm text-[#32363a]">Forecast & Outbound Trends</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#6a6d70] uppercase">
                <span className="w-2 h-2 rounded-full bg-[var(--sap-primary)]"></span> Outbound
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#6a6d70] uppercase">
                <span className="w-2 h-2 rounded-full bg-[var(--sap-shell-color)]"></span> Forecast
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#6a6d70] uppercase">
                <span className="w-2 h-2 rounded-full bg-[var(--nfc-green)]"></span> Production
              </div>
            </div>
          </div>
          <div className="p-6 h-[350px] w-full min-w-0">
            <ResponsiveContainer width="99%" height="100%" minWidth={0} minHeight={0} debounce={100}>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#6a6d70', fontSize: 10}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#6a6d70', fontSize: 10}} 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '4px', 
                    border: '1px solid #d9d9d9', 
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    fontSize: '11px'
                  }}
                />
                <Area type="monotone" dataKey="forecast" fill="#eff4f9" stroke="var(--sap-shell-color)" strokeWidth={2} />
                <Bar dataKey="sales" fill="var(--sap-primary)" radius={[2, 2, 0, 0]} barSize={20} />
                <Line type="monotone" dataKey="production" stroke="var(--nfc-green)" strokeWidth={2} dot={{ r: 3, fill: 'var(--nfc-green)' }} />
                <Line type="monotone" dataKey="inventory" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3, fill: '#f59e0b' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution & Performance */}
        <div className="space-y-6">
          <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm">
            <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7]">
              <h3 className="font-semibold text-sm text-[#32363a]">Sales Channel Distribution</h3>
            </div>
            <div className="p-6 h-[200px] w-full min-w-0">
              <ResponsiveContainer width="99%" height="100%" minWidth={0} minHeight={0} debounce={100}>
                <PieChart>
                  <Pie
                    data={channelDistribution}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {channelDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-[10px] font-bold text-[#6a6d70] uppercase">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm">
            <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7]">
              <h3 className="font-semibold text-sm text-[#32363a]">Target Performance</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-bold text-[#6a6d70] uppercase">Outbound / Forecast</span>
                  <span className="text-xs font-bold text-[#0070f2]">{stats.salesVsForecast.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-[#f2f2f2] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#0070f2] transition-all duration-1000" 
                    style={{ width: `${Math.min(100, stats.salesVsForecast)}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-bold text-[#6a6d70] uppercase">Production / Forecast</span>
                  <span className="text-xs font-bold text-[#107e3e]">{stats.productionVsForecast.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 bg-[#f2f2f2] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#107e3e] transition-all duration-1000" 
                    style={{ width: `${Math.min(100, stats.productionVsForecast)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
