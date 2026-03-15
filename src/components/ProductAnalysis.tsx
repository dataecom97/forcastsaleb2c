import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowUpRight, ArrowDownRight, AlertCircle, CheckCircle2, Info, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import { ProductTrend, SalesData } from '../types';

interface ProductAnalysisProps {
  trendingProducts: ProductTrend[];
  avgDays: number;
  setAvgDays: (days: number) => void;
  data: SalesData[];
}

export function ProductAnalysis({ trendingProducts, avgDays, setAvgDays, data }: ProductAnalysisProps) {
  if (trendingProducts.length === 0) {
    return (
      <motion.div 
        key="products-empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white p-20 border border-[#d9d9d9] text-center w-full rounded-sm"
      >
        <div className="w-20 h-20 bg-[#f2f2f2] rounded-full flex items-center justify-center mx-auto mb-6">
          <TrendingUp className="text-[#6a6d70]" size={32} />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-[#32363a]">No Analysis Data</h3>
        <p className="text-[#6a6d70] max-w-md mx-auto text-sm">
          Please upload sales data for the system to perform trend and product performance analysis.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      key="products"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 w-full"
    >
      <div className="bg-white border border-[#d9d9d9] rounded-sm shadow-sm">
        <div className="px-6 py-4 border-b border-[#d9d9d9] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-base text-[#32363a]">Product List & Performance</h3>
            <span className="bg-[#eff4f9] text-[#0070f2] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#0070f2]/20">
              {trendingProducts.length} Items
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#6a6d70]">Analysis Cycle:</span>
              <div className="flex items-center border border-[#d9d9d9] rounded-sm px-2 py-1 bg-[#f2f2f2]">
                <input 
                  type="number" 
                  min="1" 
                  max="30"
                  value={avgDays}
                  onChange={(e) => setAvgDays(Number(e.target.value))}
                  className="w-8 bg-transparent border-none text-xs font-bold text-[#0070f2] focus:ring-0 outline-none p-0 text-center"
                />
                <span className="text-[10px] text-[#6a6d70] ml-1">Days</span>
              </div>
            </div>
            <button className="p-2 hover:bg-[#f2f2f2] rounded-sm transition-colors text-[#6a6d70]">
              <Settings size={16} />
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="sap-table">
            <thead>
              <tr>
                <th>Material Name</th>
                <th>Plant Code</th>
                <th>Distribution Channel</th>
                <th>Brand Label</th>
                <th className="text-right">Current Outbound</th>
                <th className="text-right">Average ({avgDays}d)</th>
                <th className="text-center">Growth</th>
                <th className="text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {trendingProducts.map((p, i) => {
                return (
                  <tr key={i}>
                    <td className="font-semibold">{p.productName}</td>
                    <td className="text-[#6a6d70] text-xs font-bold">{p.factoryCode}</td>
                    <td>{p.channel}</td>
                    <td>
                      <span className="bg-[#f2f2f2] px-2 py-0.5 rounded-sm text-[10px] font-bold text-[#6a6d70]">
                        {p.label || '-'}
                      </span>
                    </td>
                    <td className="text-right font-medium">{p.currentSales.toLocaleString()}</td>
                    <td className="text-right text-[#6a6d70]">{p.avgSales.toFixed(1)}</td>
                    <td className="text-center">
                      <div className={cn(
                        "flex items-center justify-center gap-1 font-bold text-xs",
                        p.growth >= 0 ? "text-[#107e3e]" : "text-[#bb0000]"
                      )}>
                        {p.growth >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {Math.abs(p.growth).toFixed(1)}%
                      </div>
                    </td>
                    <td className="text-right">
                      {p.isTrending ? (
                        <span className="text-[#e6600d] text-[11px] font-bold uppercase tracking-wider">
                          Hot Trend
                        </span>
                      ) : (
                        <span className="text-[#6a6d70] text-[11px]">
                          Stable
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 border border-[#d9d9d9] rounded-sm shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="text-[#bb0000]" size={18} />
            <h4 className="font-semibold text-[#32363a]">Risk Alerts</h4>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-rose-50 border-l-4 border-[#bb0000] text-sm">
              <p className="font-bold text-[#bb0000]">Low Stock Alert</p>
              <p className="text-[#32363a] mt-1">Detected 3 items with sudden sales surge, expected out of stock within 48h.</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 border border-[#d9d9d9] rounded-sm shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="text-[#107e3e]" size={18} />
            <h4 className="font-semibold text-[#32363a]">Optimization Insights</h4>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-emerald-50 border-l-4 border-[#107e3e] text-sm">
              <p className="font-bold text-[#107e3e]">Optimal Production</p>
              <p className="text-[#32363a] mt-1">Week 12 production plan has been optimized based on the latest AI forecast.</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
