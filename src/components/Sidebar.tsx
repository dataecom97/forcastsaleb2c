import React from 'react';
import { 
  LayoutDashboard, Package, Layers, Upload, Brain, Database
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: 'overview' | 'products' | 'bom' | 'upload' | 'planning' | 'master-data') => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'planning', label: 'Demand Planning', icon: Brain },
    { id: 'products', label: 'Product Analysis', icon: Package },
    { id: 'bom', label: 'BOM Calculation', icon: Layers },
    { id: 'master-data', label: 'Master Data', icon: Database },
    { id: 'upload', label: 'Data Management', icon: Upload },
  ];

  return (
    <aside className="fixed left-0 top-11 h-[calc(100vh-2.75rem)] w-60 bg-white border-r border-[#d9d9d9] z-50 hidden lg:flex flex-col">
      <nav className="flex-1 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 transition-all relative group",
                isActive 
                  ? "bg-[#f5faff] text-[var(--sap-primary)] font-semibold" 
                  : "text-[#32363a] hover:bg-[#f2f2f2]"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--sap-primary)]" />
              )}
              <Icon size={18} className={cn(
                isActive ? "text-[var(--sap-primary)]" : "text-[#6a6d70]"
              )} />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-[#eeeeee]">
        <div className="text-[10px] text-[#6a6d70] uppercase tracking-wider font-semibold mb-1">System</div>
        <div className="text-[11px] text-[#32363a]">Version 2.5.0</div>
      </div>
    </aside>
  );
}
