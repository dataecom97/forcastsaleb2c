import React, { useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, AlertCircle, User as UserIcon, Lock, LogIn } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string, password: string) => void;
  error: string;
  isLoading?: boolean;
}

export function Login({ onLogin, error, isLoading }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    onLogin(username, password);
  };

  return (
    <div className="min-h-screen bg-[#edeff0] flex items-center justify-center p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[400px] bg-white border border-[#d9d9d9] shadow-lg rounded-sm overflow-hidden"
      >
        <div className="bg-[var(--sap-shell-color)] p-8 text-white text-center border-b border-[#d9d9d9]">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/20 shadow-inner overflow-hidden relative">
            <img 
              src="/logo.png" 
              alt="NFC Logo" 
              className="w-full h-full object-contain p-2 z-10"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (!target.src.includes('nfc-logo.png')) {
                  target.src = "/nfc-logo.png";
                } else {
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = "absolute inset-0 flex items-center justify-center bg-white text-[var(--sap-primary)] font-bold text-2xl";
                    fallback.innerText = "NFC";
                    parent.appendChild(fallback);
                  }
                }
              }}
            />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Nature Foods Co., Ltd</h2>
          <p className="text-[#d9d9d9] text-[10px] mt-1 uppercase tracking-widest font-bold">Supply Chain Dashboard</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-lg font-semibold text-[#32363a]">Hệ thống Quản lý</h3>
            <p className="text-xs text-[#6a6d70]">Vui lòng đăng nhập bằng tài khoản nội bộ.</p>
          </div>

          {error && (
            <div className="p-3 bg-[#fff8e6] border border-[#ffcc00] text-[#e6600d] text-xs rounded-sm flex items-start gap-2">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <div className="flex flex-col gap-1">
                <span className="font-bold">Lỗi đăng nhập:</span>
                <span>{error}</span>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider block">Tên đăng nhập</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6a6d70]">
                  <UserIcon size={16} />
                </div>
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập username"
                  className="w-full pl-10 pr-4 py-2 bg-[#f7f7f7] border border-[#d9d9d9] rounded-sm text-sm focus:outline-none focus:border-[#0070f2] focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#6a6d70] uppercase tracking-wider block">Mật khẩu</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6a6d70]">
                  <Lock size={16} />
                </div>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập password"
                  className="w-full pl-10 pr-4 py-2 bg-[#f7f7f7] border border-[#d9d9d9] rounded-sm text-sm focus:outline-none focus:border-[#0070f2] focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className={`w-full flex items-center justify-center gap-2 bg-[#0070f2] text-white py-2.5 rounded-sm font-bold text-sm transition-all shadow-md ${
                isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#005bbd] active:scale-[0.98]'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Đang xác thực...</span>
                </div>
              ) : (
                <>
                  <LogIn size={18} />
                  Đăng nhập
                </>
              )}
            </button>
          </form>
          
          <div className="text-center pt-2">
            <p className="text-[10px] text-[#6a6d70]">Liên hệ quản trị viên nếu bạn quên thông tin đăng nhập.</p>
          </div>
        </div>
        
        <div className="bg-[#f7f7f7] p-4 text-center border-t border-[#d9d9d9]">
          <p className="text-[10px] text-[#6a6d70] uppercase font-bold tracking-tighter">SAP Fiori Design System</p>
        </div>
      </motion.div>
    </div>
  );
}
