import React from 'react';
import { cn } from '../lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  color: 'blue' | 'indigo' | 'emerald' | 'amber' | 'rose';
}

export function StatCard({ title, value, icon, trend, color }: StatCardProps) {
  const isPositive = trend.startsWith('+');
  return (
    <div className="sap-tile flex flex-col justify-between h-44">
      <div>
        <div className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider mb-2">{title}</div>
        <div className="flex items-baseline gap-2">
          <h4 className="text-3xl font-light text-[#32363a]">{value}</h4>
          <span className="text-[10px] text-[#6a6d70]">{title.includes('Accuracy') ? '' : 'Units'}</span>
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#eeeeee]">
        <div className={cn(
          "text-xs font-bold",
          isPositive ? "text-[#107e3e]" : "text-[#bb0000]"
        )}>
          {trend}
        </div>
        <div className="text-[#6a6d70] opacity-50">
          {React.cloneElement(icon as React.ReactElement, { size: 18 })}
        </div>
      </div>
    </div>
  );
}
