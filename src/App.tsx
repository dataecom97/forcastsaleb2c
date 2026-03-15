import * as React from 'react';
import { useState, useRef, useEffect, ErrorInfo, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Login } from './components/Login';
import { DashboardOverview } from './components/DashboardOverview';
import { ProductAnalysis } from './components/ProductAnalysis';
import { BOMCalculation } from './components/BOMCalculation';
import { ExcelUpload } from './components/ExcelUpload';
import { DemandPlanning } from './components/DemandPlanning';
import { MasterData } from './components/MasterData';
import { ChatAssistant } from './components/ChatAssistant';
import { useDashboard } from './hooks/useDashboard';
import { auth, loginAnonymously, logout } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { User, UserRole } from './types';
import { Filter, X, Calendar, Search, Loader2, AlertTriangle } from 'lucide-react';

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: any}> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong. Please try reloading.";
      let errorDetail = null;

      try {
        const errorObj = JSON.parse((this.state.error as any)?.message || "");
        if (errorObj.error && errorObj.operationType) {
          errorMessage = `Database ${errorObj.operationType} error occurred.`;
          errorDetail = errorObj.error;
        }
      } catch (e) {
        // Not a JSON error
      }

      return (
        <div className="min-h-screen bg-[#edeff0] flex items-center justify-center p-6">
          <div className="bg-white p-8 border border-[#d9d9d9] rounded-sm shadow-lg max-w-md w-full text-center">
            <AlertTriangle className="mx-auto text-[#bb0000] mb-4" size={48} />
            <h2 className="text-xl font-bold text-[#32363a] mb-2">Application Error</h2>
            <p className="text-sm text-[#6a6d70] mb-4">{errorMessage}</p>
            {errorDetail && (
              <div className="bg-[#f2f2f2] p-3 rounded-sm text-left mb-6 overflow-auto max-h-32">
                <p className="text-[10px] font-mono text-[#bb0000]">{errorDetail}</p>
              </div>
            )}
            <button 
              onClick={() => window.location.reload()}
              className="bg-[#0070f2] text-white px-6 py-2 rounded-sm font-bold text-sm hover:bg-[#005bbd] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'bom' | 'upload' | 'planning' | 'master-data'>('overview');
  const [uploadType, setUploadType] = useState<'inventory' | 'production' | 'sales' | 'bom' | 'forecast'>('sales');
  const [showFilters, setShowFilters] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('nfc_user');
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Firebase is authenticated
        if (savedUser && !user) {
          try {
            setUser(JSON.parse(savedUser));
          } catch (e) {
            localStorage.removeItem('nfc_user');
          }
        }
        setIsAuthReady(true);
      } else {
        // Firebase is NOT authenticated
        if (savedUser) {
          // We have a local session but no Firebase session, re-auth anonymously
          try {
            console.log("Restoring Firebase session...");
            await loginAnonymously();
            // onAuthStateChanged will fire again with firebaseUser
          } catch (e) {
            console.error("Failed to restore Firebase session:", e);
            localStorage.removeItem('nfc_user');
            setUser(null);
            setIsAuthReady(true);
          }
        } else {
          setUser(null);
          setIsAuthReady(true);
        }
      }
    });

    return () => unsubscribe();
  }, [user]);

  const {
    data,
    bomData,
    isLoading,
    filterChannel,
    setFilterChannel,
    filterLabel,
    setFilterLabel,
    filterPlant,
    setFilterPlant,
    filterPlantSearch,
    setFilterPlantSearch,
    filterSearch,
    setFilterSearch,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    avgDays,
    setAvgDays,
    bomQuantity,
    setBomQuantity,
    selectedBomProduct,
    setSelectedBomProduct,
    channels,
    labels,
    plants,
    stats,
    chartData,
    trendingProducts,
    channelDistribution,
    inventoryAlerts,
    thresholds,
    isUploading,
    uploadSuccess,
    updateThreshold,
    handleFileUpload,
    clearFilters,
    clearAllData
  } = useDashboard(user);

  const handleLogin = async (username: string, password: string) => {
    setAuthError("");
    setIsLoggingIn(true);
    try {
      if (username === 'admin' && password === 'admin123') {
        await loginAnonymously();
        const mockUser: User = {
          username: 'admin',
          displayName: 'Administrator',
          role: UserRole.ADMIN
        };
        setUser(mockUser);
        localStorage.setItem('nfc_user', JSON.stringify(mockUser));
      } else {
        setAuthError("Sai tên đăng nhập hoặc mật khẩu.");
      }
    } catch (error: any) {
      console.error("Login failed:", error);
      setAuthError("Lỗi hệ thống: " + (error.message || "Không thể kết nối."));
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      localStorage.removeItem('nfc_user');
      setActiveTab('overview');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[#edeff0] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-[#0070f2] mx-auto mb-4" size={32} />
          <p className="text-sm font-bold text-[#6a6d70] uppercase tracking-widest">Initializing SalesFlow AI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} error={authError} isLoading={isLoggingIn} />;
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#edeff0] text-[#32363a] font-sans">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="lg:ml-64 min-h-screen flex flex-col">
          <Header activeTab={activeTab} user={user} onLogout={handleLogout} />

          <div className="p-6 lg:p-8 flex-1 flex flex-col">
            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="animate-spin text-[#0070f2] mx-auto mb-4" size={24} />
                  <p className="text-xs font-bold text-[#6a6d70] uppercase tracking-widest">Synchronizing Data...</p>
                </div>
              </div>
            ) : (
              <>
                {activeTab !== 'upload' && activeTab !== 'bom' && (
                  <div className="mb-6 bg-white border border-[#d9d9d9] rounded-sm shadow-sm overflow-hidden">
                    <div className="px-6 py-3 border-b border-[#d9d9d9] flex items-center justify-between bg-[#f7f7f7]">
                      <div className="flex items-center gap-2">
                        <Filter size={14} className="text-[#6a6d70]" />
                        <h3 className="text-xs font-bold text-[#32363a] uppercase tracking-wider">Selection Screen</h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setShowFilters(!showFilters)}
                          className="text-[11px] font-bold text-[#0070f2] hover:underline"
                        >
                          {showFilters ? 'Hide Filter' : 'Show Filter'}
                        </button>
                        {showFilters && (
                          <button 
                            onClick={clearFilters}
                            className="text-[11px] font-bold text-[#bb0000] hover:underline"
                          >
                            Clear Filters
                          </button>
                        )}
                      </div>
                    </div>

                    <AnimatePresence>
                      {showFilters && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 flex flex-wrap lg:flex-nowrap gap-4 items-end">
                            <div className="flex-1 min-w-[150px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">Search Product</label>
                              <div className="relative">
                                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6a6d70]" />
                                <input 
                                  type="text"
                                  value={filterSearch}
                                  onChange={(e) => setFilterSearch(e.target.value)}
                                  placeholder="Material..."
                                  className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm pl-8 pr-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex-1 min-w-[150px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">Plant Code</label>
                              <div className="relative">
                                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6a6d70]" />
                                <input 
                                  type="text"
                                  value={filterPlantSearch}
                                  onChange={(e) => setFilterPlantSearch(e.target.value)}
                                  placeholder="Plant..."
                                  className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm pl-8 pr-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex-1 min-w-[120px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">Plant (Select)</label>
                              <select 
                                value={filterPlant}
                                onChange={(e) => setFilterPlant(e.target.value)}
                                className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none cursor-pointer"
                              >
                                {plants.map(p => <option key={p} value={p}>{p === 'all' ? 'All' : p}</option>)}
                              </select>
                            </div>
                            <div className="flex-1 min-w-[120px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">Channel</label>
                              <select 
                                value={filterChannel}
                                onChange={(e) => setFilterChannel(e.target.value)}
                                className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none cursor-pointer"
                              >
                                {channels.map(c => <option key={c} value={c}>{c === 'all' ? 'All' : c}</option>)}
                              </select>
                            </div>
                            <div className="flex-1 min-w-[120px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">Brand</label>
                              <select 
                                value={filterLabel}
                                onChange={(e) => setFilterLabel(e.target.value)}
                                className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none cursor-pointer"
                              >
                                {labels.map(l => <option key={l} value={l}>{l === 'all' ? 'All' : l}</option>)}
                              </select>
                            </div>
                            <div className="flex-1 min-w-[130px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">From</label>
                              <div className="relative">
                                <input 
                                  type="date"
                                  value={startDate}
                                  onChange={(e) => setStartDate(e.target.value)}
                                  className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex-1 min-w-[130px] space-y-1">
                              <label className="block text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">To</label>
                              <div className="relative">
                                <input 
                                  type="date"
                                  value={endDate}
                                  onChange={(e) => setEndDate(e.target.value)}
                                  className="w-full bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-2 py-1.5 text-xs focus:border-[#0070f2] focus:bg-white transition-all outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    {activeTab === 'overview' && (
                      <div className="space-y-6">
                        {user?.role === UserRole.ADMIN && data.length > 0 && (
                          <div className="bg-rose-50 border border-rose-200 p-4 rounded-sm flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <AlertTriangle className="text-rose-600" size={20} />
                              <div>
                                <p className="text-sm font-bold text-rose-900">Admin: Database Maintenance</p>
                                <p className="text-xs text-rose-700">Bạn có thể xóa toàn bộ dữ liệu đã nhập để bắt đầu lại từ đầu.</p>
                              </div>
                            </div>
                            <button 
                              onClick={clearAllData}
                              className="bg-rose-600 text-white px-4 py-2 rounded-sm text-xs font-bold hover:bg-rose-700 transition-colors shadow-sm"
                            >
                              Clear All Database
                            </button>
                          </div>
                        )}
                        <DashboardOverview 
                          stats={stats} 
                          channelDistribution={channelDistribution} 
                          chartData={chartData} 
                          inventoryAlerts={inventoryAlerts}
                        />
                      </div>
                    )}

                    {activeTab === 'planning' && (
                      <DemandPlanning 
                        chartData={chartData}
                      />
                    )}

                    {activeTab === 'products' && (
                      <ProductAnalysis 
                        trendingProducts={trendingProducts} 
                        avgDays={avgDays} 
                        setAvgDays={setAvgDays} 
                        data={data} 
                      />
                    )}

                    {activeTab === 'bom' && (
                      <BOMCalculation 
                        bomData={bomData} 
                        selectedBomProduct={selectedBomProduct} 
                        setSelectedBomProduct={setSelectedBomProduct} 
                        bomQuantity={bomQuantity} 
                        setBomQuantity={setBomQuantity} 
                      />
                    )}

                    {activeTab === 'master-data' && (
                      <MasterData 
                        data={data}
                        bomData={bomData}
                        thresholds={thresholds}
                        updateThreshold={updateThreshold}
                      />
                    )}

                    {activeTab === 'upload' && (
                      <div className="space-y-6">
                        <ExcelUpload 
                          uploadType={uploadType} 
                          setUploadType={setUploadType} 
                          onUploadClick={() => fileInputRef.current?.click()} 
                          isUploading={isUploading}
                          uploadSuccess={uploadSuccess}
                        />
                        <div className="bg-white p-6 border border-[#d9d9d9] rounded-sm shadow-sm">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-sm font-bold text-[#32363a]">Database Maintenance</h3>
                              <p className="text-xs text-[#6a6d70] mt-1">Clear all imported data to start fresh. This action cannot be undone.</p>
                            </div>
                            <button 
                              onClick={clearAllData}
                              className="bg-[#bb0000] text-white px-4 py-2 rounded-sm text-xs font-bold hover:bg-[#900000] transition-colors"
                            >
                              Clear All Database
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            <footer className="mt-auto pt-8 pb-4 border-t border-[#d9d9d9] flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[10px] font-bold text-[#6a6d70] uppercase tracking-tight">© 2026 SalesFlow AI • Enterprise Supply Chain Intelligence</p>
              <div className="flex items-center gap-6">
                <a href="#" className="text-[10px] font-bold text-[#0070f2] uppercase hover:underline">Documentation</a>
                <a href="#" className="text-[10px] font-bold text-[#0070f2] uppercase hover:underline">Support</a>
                <a href="#" className="text-[10px] font-bold text-[#0070f2] uppercase hover:underline">Privacy Policy</a>
              </div>
            </footer>
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={(e) => handleFileUpload(e, uploadType, () => setActiveTab(uploadType === 'bom' ? 'bom' : 'overview'))} 
            className="hidden" 
            accept=".xlsx, .xls"
          />

          <ChatAssistant stats={stats} />
        </main>
      </div>
    </ErrorBoundary>
  );
}
