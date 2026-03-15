import React from 'react';
import { User as UserIcon, LogOut, Bell, Search, Grid, HelpCircle, RefreshCw } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  activeTab: string;
  user: User;
  onLogout: () => void;
}

export function Header({ activeTab, user, onLogout }: HeaderProps) {
  const getTitle = () => {
    switch (activeTab) {
      case 'overview': return "Dashboard";
      case 'products': return "Product Analysis";
      case 'bom': return "BOM Calculation";
      case 'upload': return "Data Management";
      default: return "";
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="sap-shell">
      <div className="flex items-center gap-4 flex-1">
        <button className="p-2 hover:bg-white/10 rounded transition-colors">
          <Grid size={18} />
        </button>
        <div className="h-6 w-px bg-white/20" />
        <div className="flex items-center gap-2">
          <img 
            src="/logo.png" 
            alt="NFC" 
            className="w-6 h-6 object-contain bg-white rounded-full p-0.5" 
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          <span className="font-bold text-sm tracking-wide">NFC Dashboard</span>
        </div>
        <div className="h-6 w-px bg-white/20" />
        <span className="text-sm opacity-90">{getTitle()}</span>
      </div>

      <div className="flex items-center gap-1">
        <button 
          onClick={handleRefresh}
          className="p-2 hover:bg-white/10 rounded transition-colors flex items-center gap-2 mr-2"
          title="Refresh Application"
        >
          <RefreshCw size={16} />
          <span className="text-[10px] font-bold uppercase tracking-wider hidden lg:block">Refresh</span>
        </button>

        <div className="hidden md:flex items-center bg-white/10 rounded px-3 py-1 mr-4 w-64 focus-within:bg-white focus-within:text-[#32363a] transition-all">
          <Search size={14} className="opacity-70 mr-2" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="bg-transparent border-none outline-none text-xs w-full placeholder:text-white/50 focus:placeholder:text-gray-400"
          />
        </div>

        <button className="p-2 hover:bg-white/10 rounded transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[var(--nfc-red)] rounded-full"></span>
        </button>
        
        <button className="p-2 hover:bg-white/10 rounded transition-colors">
          <HelpCircle size={18} />
        </button>

        <div className="relative group ml-2">
          <button className="flex items-center gap-2 p-1 hover:bg-white/10 rounded transition-colors">
            <div className="w-7 h-7 rounded-full bg-[var(--nfc-green)] flex items-center justify-center text-[10px] font-bold">
              {user.displayName.charAt(0)}
            </div>
            <span className="text-xs font-medium hidden sm:block">{user.displayName}</span>
          </button>
          
          <div className="absolute right-0 mt-1 w-56 bg-white rounded-sm shadow-xl border border-[#d9d9d9] py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 text-[#32363a]">
            <div className="px-4 py-3 border-b border-[#eeeeee]">
              <p className="text-xs font-bold text-[#6a6d70] uppercase tracking-widest mb-1">Account</p>
              <p className="text-sm font-bold">{user.displayName}</p>
              <p className="text-xs text-[#6a6d70] truncate">{user.email}</p>
            </div>
            <button className="w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-[#f2f2f2] transition-colors">
              <UserIcon size={14} />
              <span>User Profile</span>
            </button>
            <div className="border-t border-[#eeeeee] mt-1">
              <button 
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut size={14} />
                <span className="font-semibold">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
