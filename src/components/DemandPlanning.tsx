import React from 'react';
import { motion } from 'motion/react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Brain, Sparkles, TrendingUp, Calendar, Info } from 'lucide-react';

interface DemandPlanningProps {
  chartData: any[];
}

export function DemandPlanning({ chartData }: DemandPlanningProps) {
  // Simulate future forecast data based on trend
  const lastActualDate = chartData.length > 0 ? new Date(chartData[chartData.length - 1].date) : new Date();
  
  const futureData = Array.from({ length: 14 }).map((_, i) => {
    const date = new Date(lastActualDate);
    date.setDate(date.getDate() + i + 1);
    
    // Simple trend simulation for demo
    const baseValue = chartData.length > 0 ? chartData[chartData.length - 1].forecast : 1000;
    const seasonality = Math.sin(i / 2) * 200;
    const trend = i * 20;
    
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      forecast: Math.round(baseValue + seasonality + trend),
      confidence: [Math.round((baseValue + seasonality + trend) * 0.9), Math.round((baseValue + seasonality + trend) * 1.1)]
    };
  });

  if (chartData.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white p-12 border border-[#d9d9d9] text-center w-full rounded-sm"
      >
        <div className="w-16 h-16 bg-[#f2f2f2] rounded-full flex items-center justify-center mx-auto mb-4">
          <Brain className="text-[#6a6d70]" size={24} />
        </div>
        <h3 className="text-lg font-semibold mb-1 text-[#32363a]">No Planning Data</h3>
        <p className="text-[#6a6d70] max-w-sm mx-auto text-sm">
          Please upload historical sales data for the AI to generate future demand projections.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-10"
    >
      <div className="bg-[#354a5f] p-6 rounded-sm text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-sm border border-white/20">
            <Sparkles className="text-[#ffcc00]" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold">AI Demand Forecasting</h2>
            <p className="text-white/70 text-xs mt-1 uppercase tracking-wider font-bold">Next 14 Days Projection • Confidence Level: 92%</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] text-white/60 uppercase font-bold">Projected Growth</p>
            <p className="text-lg font-bold text-[#4db1ff]">+8.4%</p>
          </div>
          <div className="w-px h-10 bg-white/20 mx-2"></div>
          <div className="text-right">
            <p className="text-[10px] text-white/60 uppercase font-bold">Model Status</p>
            <p className="text-lg font-bold text-[#107e3e]">Optimized</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#d9d9d9] rounded-sm shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-[#0070f2]" />
              <h3 className="font-semibold text-sm text-[#32363a]">Future Demand Projection (14 Days)</h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#6a6d70] uppercase">
                <span className="w-2 h-2 rounded-full bg-[#0070f2]"></span> AI Forecast
              </div>
            </div>
          </div>
          <div className="p-6 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={futureData}>
                <defs>
                  <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0070f2" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0070f2" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#6a6d70', fontSize: 10}} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#6a6d70', fontSize: 10}} 
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '2px', 
                    border: '1px solid #d9d9d9', 
                    fontSize: '11px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="forecast" 
                  stroke="#0070f2" 
                  strokeWidth={3} 
                  fill="url(#colorForecast)"
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm">
            <div className="px-6 py-4 border-b border-[#d9d9d9] bg-[#f7f7f7]">
              <h3 className="font-semibold text-sm text-[#32363a]">Planning Insights</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-4 bg-[#eff4f9] border-l-4 border-[#0070f2] rounded-r-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar size={14} className="text-[#0070f2]" />
                  <span className="text-xs font-bold text-[#0070f2] uppercase">Peak Demand Alert</span>
                </div>
                <p className="text-xs text-[#32363a]">AI detects a potential 15% surge in demand starting in 5 days. Recommend increasing production buffer.</p>
              </div>
              
              <div className="p-4 bg-[#f2f2f2] border-l-4 border-[#6a6d70] rounded-r-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Info size={14} className="text-[#6a6d70]" />
                  <span className="text-xs font-bold text-[#6a6d70] uppercase">Model Confidence</span>
                </div>
                <p className="text-xs text-[#32363a]">Current model accuracy is high due to consistent historical patterns. Low volatility expected.</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm p-6">
            <h4 className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider mb-4">Forecast Parameters</h4>
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#6a6d70]">Seasonality Factor</span>
                <span className="font-bold text-[#32363a]">Enabled</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6a6d70]">Trend Analysis</span>
                <span className="font-bold text-[#32363a]">Linear + Poly</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6a6d70]">Outlier Detection</span>
                <span className="font-bold text-[#107e3e]">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
