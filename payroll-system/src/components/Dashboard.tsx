import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  TrendingUp,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Loader2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Bell,
  LogOut
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard = ({ token, user, onLogout }: { token: string, user: any, onLogout: () => void }) => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [stats, setStats] = useState({
    total_employees: 0,
    forecast: {
      predicted_payout: 0,
      trend_percent: 0,
      bonus_pool: 0,
      historical: [] as any[]
    },
    recent_payslips: [] as any[]
  });

  const [employees, setEmployees] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Payroll Batch State
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);
  const [batchSuccess, setBatchSuccess] = useState(false);

  // Pagination State for Employee Directory
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 10;

  // Chart Filter State
  const [chartFilter, setChartFilter] = useState('Last 6 Months');

  useEffect(() => {
    const fetchOptions = { headers: { 'Authorization': `Bearer ${token}` } };
    
    fetch('http://127.0.0.1:8000/api/stats', fetchOptions)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Failed to fetch stats:", err));

    fetch('http://127.0.0.1:8000/api/employees', fetchOptions)
      .then(res => res.json())
      .then(data => setEmployees(data))
      .catch(err => console.error("Failed to fetch employees:", err));

    fetch('http://127.0.0.1:8000/api/notifications', fetchOptions)
      .then(res => res.json())
      .then(data => setNotifications(data))
      .catch(err => console.error("Failed to fetch notifications:", err));
  }, [token]);

  // Format currency
  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  // Stats derivations
  const historicalFull = stats.forecast.historical || [];
  const historicalFiltered = chartFilter === 'Last 6 Months' ? historicalFull.slice(-6) : historicalFull;
  
  const currentMonthPayout = historicalFull.length > 0 ? historicalFull[historicalFull.length - 1].payout : 0;
  
  const filteredPayslips = stats.recent_payslips.filter((slip: any) => 
    slip.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    slip.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    slip.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredEmployees = employees.filter((emp: any) => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination logic
  const indexOfLastEmployee = currentPage * employeesPerPage;
  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);
  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);

  const handleProcessBatch = async () => {
    setIsProcessingBatch(true);
    setBatchSuccess(false);
    
    try {
      await fetch('http://127.0.0.1:8000/api/payroll/process', { 
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setIsProcessingBatch(false);
      setBatchSuccess(true);
      setTimeout(() => setBatchSuccess(false), 4000);
    } catch (e) {
      setIsProcessingBatch(false);
      console.error(e);
    }
  };

  const handleDownloadPDF = async (slipId: number) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/payslips/${slipId}/pdf`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error("Failed to download PDF");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip_${slipId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Error downloading payslip PDF.");
    }
  };

  const renderContent = () => {
    if (activeTab === 'Employee Directory') {
      return (
        <div className="glass-panel p-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Employee Directory</h2>
              <p className="text-slate-400">Total {filteredEmployees.length} employees found.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {currentEmployees.map((emp: any) => (
                <div key={`emp-${emp.id}`} className="flex items-center gap-4 p-4 rounded-lg bg-white/5 border border-white/10 hover:border-primary/50 transition-colors cursor-pointer group">
                   <div className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold text-xl border border-white/10 group-hover:text-primary transition-colors">
                      {emp.name.split(' ').map((n: string) => n[0]).join('')}
                   </div>
                   <div>
                     <h3 className="text-lg font-medium text-white group-hover:text-primary transition-colors">{emp.name}</h3>
                     <p className="text-sm text-slate-400">{emp.role} &bull; {emp.department}</p>
                   </div>
                </div>
             ))}
             {filteredEmployees.length === 0 && (
               <div className="col-span-2 text-center text-slate-500 py-10">No employees match your search.</div>
             )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-8 border-t border-white/10 pt-4">
              <span className="text-sm text-slate-400">
                Showing {indexOfFirstEmployee + 1} to {Math.min(indexOfLastEmployee, filteredEmployees.length)} of {filteredEmployees.length} entries
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-50 transition-all"
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="text-sm font-medium text-slate-300 px-4">
                  Page {currentPage} of {totalPages}
                </span>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-50 transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'Payroll Processing') {
      return (
        <div className="glass-panel p-6 animate-in fade-in zoom-in-95 duration-200">
          <h2 className="text-2xl font-bold text-white mb-4">Payroll Processing</h2>
          <p className="text-slate-400">Payroll processing pipeline is ready. Execute the latest batch for the upcoming cycle.</p>
          <div className="mt-8 flex items-center justify-center h-64 border-2 border-dashed border-white/10 rounded-xl bg-black/10 relative overflow-hidden">
             
             {batchSuccess && (
               <div className="absolute inset-0 bg-success/10 flex flex-col items-center justify-center animate-in fade-in duration-300 z-10 backdrop-blur-sm">
                  <CheckCircle2 size={64} className="text-success mb-4" />
                  <h3 className="text-xl font-bold text-white">Batch Processed Successfully!</h3>
                  <p className="text-slate-300 mt-2">All payslips generated and ready for distribution.</p>
               </div>
             )}

             <div className="text-center">
               {isProcessingBatch ? (
                 <Loader2 size={48} className="mx-auto text-primary mb-4 animate-spin" />
               ) : (
                 <Wallet size={48} className="mx-auto text-primary mb-4 opacity-80" />
               )}
               <h3 className="text-xl font-medium text-white mb-2">
                 {isProcessingBatch ? 'Processing 20 Employees...' : 'Ready for Processing'}
               </h3>
               <p className="text-sm text-slate-500 mb-6">Start the pipeline to encrypt and save records.</p>
               
               {user.is_admin ? (
                 <button 
                    onClick={handleProcessBatch}
                    disabled={isProcessingBatch}
                    className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all font-medium shadow-lg shadow-primary/20 disabled:opacity-50"
                  >
                   {isProcessingBatch ? 'Calculating...' : 'Start New Batch'}
                 </button>
               ) : (
                 <p className="text-danger text-sm font-medium">Administrator privileges required to process batches.</p>
               )}
             </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'AI Trend Forecasting') {
      return (
        <div className="glass-panel p-6 min-h-[600px] flex flex-col animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">AI Trend Forecasting</h2>
              <p className="text-slate-400 flex items-center gap-2">
                <TrendingUp size={16} className="text-primary"/> 
                Deep dive into predicted salary trends using our integrated Scikit-Learn models.
              </p>
            </div>
            <select 
                value={chartFilter}
                onChange={(e) => setChartFilter(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-md px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-primary/50 cursor-pointer"
              >
                <option>Last 6 Months</option>
                <option>This Year</option>
                <option>All Time</option>
            </select>
          </div>
          
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-black/20 rounded-lg p-4 border border-white/5">
              <p className="text-sm text-slate-400 mb-1">Model Accuracy</p>
              <p className="text-2xl font-bold text-white">94.2%</p>
            </div>
            <div className="bg-black/20 rounded-lg p-4 border border-white/5">
              <p className="text-sm text-slate-400 mb-1">Projected Base Trend</p>
              <p className="text-2xl font-bold text-danger">{stats.forecast.trend_percent}%</p>
            </div>
            <div className="bg-black/20 rounded-lg p-4 border border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 text-primary opacity-20"><TrendingUp size={32}/></div>
              <p className="text-sm text-primary font-medium mb-1 relative z-10">AI Rec. Bonus Pool</p>
              <p className="text-2xl font-bold text-white relative z-10">{formatCurrency(stats.forecast.bonus_pool)}</p>
            </div>
            <div className="bg-black/20 rounded-lg p-4 border border-white/5">
              <p className="text-sm text-slate-400 mb-1">Data Points</p>
              <p className="text-2xl font-bold text-white">{historicalFull.length} Months</p>
            </div>
          </div>

          <div className="flex-1 w-full relative">
            {historicalFiltered.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historicalFiltered}>
                  <defs>
                    <linearGradient id="colorPayoutMain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b'}} />
                  <YAxis stroke="#64748b" tick={{fill: '#64748b'}} domain={['auto', 'auto']} tickFormatter={(value) => `$${value/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    formatter={(value: any) => formatCurrency(Number(value))}
                  />
                  <Area type="monotone" dataKey="payout" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPayoutMain)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-500">Loading AI Forecast...</div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'Payslips') {
       return (
        <div className="glass-panel p-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">All Recent Payslips</h2>
              <p className="text-slate-400">Viewing all generated payslips and payment statuses.</p>
            </div>
            <button 
              onClick={() => setActiveTab('Overview')}
              className="text-sm px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 transition-colors"
            >
              Back to Overview
            </button>
          </div>
          
          <div className="space-y-3">
             {filteredPayslips.map((slip: any) => (
                <div key={`slip-${slip.id}`} className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 transition-all group">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-medium">
                         {slip.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-white">{slip.name}</h3>
                        <p className="text-sm text-slate-400">{slip.role}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-8">
                      <div className="text-right">
                         <p className="text-lg font-bold text-white">{slip.amount}</p>
                         <p className={`text-sm font-medium ${
                           slip.status === 'Paid' ? 'text-success' : 
                           slip.status === 'Pending' ? 'text-amber-400' : 'text-primary'
                         }`}>
                           {slip.status}
                         </p>
                      </div>
                      <button 
                        onClick={() => handleDownloadPDF(slip.id)}
                        title="Download PDF"
                        className="p-3 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-all shadow-sm"
                      >
                         <FileText size={20} />
                      </button>
                   </div>
                </div>
             ))}
             {filteredPayslips.length === 0 && (
               <div className="text-center text-slate-500 py-10">No payslips match your search.</div>
             )}
          </div>
        </div>
       );
    }

    // Default Overview
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6">
            <p className="text-slate-400 text-sm font-medium mb-1">Total Monthly Payout</p>
            <h2 className="text-3xl font-bold tracking-tight text-white">{formatCurrency(currentMonthPayout)}</h2>
            <div className="mt-4 flex items-center text-sm text-success">
              <ArrowUpRight size={16} className="mr-1" />
              <span>+1.2% from last month</span>
            </div>
          </div>
          
          <div className="glass-panel p-6">
            <p className="text-slate-400 text-sm font-medium mb-1">Total Employees</p>
            <h2 className="text-3xl font-bold tracking-tight text-white">{stats.total_employees}</h2>
            <div className="mt-4 flex items-center text-sm text-slate-400">
              <Users size={16} className="mr-1" />
              <span>Active Roster</span>
            </div>
          </div>

          <div className="glass-panel p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-primary">
              <TrendingUp size={64} />
            </div>
            <p className="text-slate-400 text-sm font-medium mb-1">Predicted Next Month Payout</p>
            <h2 className="text-3xl font-bold tracking-tight text-white">{formatCurrency(stats.forecast.predicted_payout)}</h2>
            <div className={`mt-4 flex items-center text-sm ${stats.forecast.trend_percent >= 0 ? 'text-danger' : 'text-success'}`}>
              {stats.forecast.trend_percent >= 0 ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
              <span>{stats.forecast.trend_percent > 0 ? '+' : ''}{stats.forecast.trend_percent}% projected</span>
            </div>
          </div>
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 glass-panel p-6 hover:border-primary/30 transition-colors cursor-pointer" onClick={() => setActiveTab('AI Trend Forecasting')}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                Salary Trend <span className="text-primary text-xs px-2 py-1 bg-primary/10 rounded-full font-medium">AI Forecast</span>
              </h3>
              <select 
                value={chartFilter}
                onChange={(e) => setChartFilter(e.target.value)}
                className="bg-black/20 border border-white/10 rounded-md px-3 py-1 text-sm text-slate-300 focus:outline-none focus:border-primary/50 cursor-pointer"
                onClick={(e) => e.stopPropagation()}
              >
                <option>Last 6 Months</option>
                <option>This Year</option>
                <option>All Time</option>
              </select>
            </div>
            <div className="h-72 w-full">
              {historicalFiltered.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historicalFiltered}>
                    <defs>
                      <linearGradient id="colorPayout" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b'}} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" tick={{fill: '#64748b'}} domain={['auto', 'auto']} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value/1000}k`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: '#e2e8f0' }}
                      formatter={(value: any) => formatCurrency(Number(value))}
                    />
                    <Area type="monotone" dataKey="payout" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorPayout)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-slate-500">Loading AI Forecast...</div>
              )}
            </div>
          </div>

          <div className="glass-panel p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Recent Payslips</h3>
              <button 
                onClick={() => setActiveTab('Payslips')}
                className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                View All
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="space-y-4">
                {filteredPayslips.map((slip: any) => (
                  <div key={slip.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors group cursor-pointer border border-transparent hover:border-white/5" onClick={() => handleDownloadPDF(slip.id)}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-medium border border-white/10 group-hover:border-primary/50 transition-colors">
                        {slip.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">{slip.name}</p>
                        <p className="text-xs text-slate-500">{slip.role}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-200">{slip.amount}</p>
                      <p className={`text-xs font-medium ${
                        slip.status === 'Paid' ? 'text-success' : 
                        slip.status === 'Pending' ? 'text-amber-400' : 'text-primary'
                      }`}>
                        {slip.status}
                      </p>
                    </div>
                  </div>
                ))}
                {filteredPayslips.length === 0 && (
                  <div className="text-center text-slate-500 text-sm mt-10">No payslips found.</div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f172a]">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-white/10 bg-slate-900/50 backdrop-blur-xl flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 cursor-pointer hover:text-primary transition-colors" onClick={() => setActiveTab('Overview')}>
            <Wallet className="text-primary" />
            Payroll System
          </h1>
        </div>
        
        <nav className="mt-6 px-4 space-y-2 flex-1">
          <button 
            onClick={() => setActiveTab('Overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'Overview' 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Overview</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('Employee Directory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'Employee Directory' 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Users size={20} />
            <span className="font-medium">Employee Directory</span>
          </button>

          <button 
            onClick={() => setActiveTab('Payroll Processing')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'Payroll Processing' 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
            }`}
          >
            <Wallet size={20} />
            <span className="font-medium">Payroll Processing</span>
          </button>

          <button 
            onClick={() => setActiveTab('AI Trend Forecasting')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'AI Trend Forecasting' 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
            }`}
          >
            <TrendingUp size={20} />
            <span className="font-medium">AI Trend Forecasting</span>
          </button>
        </nav>

        {/* User Badge Footer */}
        <div className="p-4 mt-auto border-t border-white/10">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold border border-white/10">
                {user.name.charAt(0)}
             </div>
             <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{user.role}</p>
             </div>
             <button onClick={onLogout} title="Sign Out" className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <LogOut size={16} />
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-20 flex-shrink-0 flex items-center justify-between px-8 border-b border-white/10 bg-slate-900/30 backdrop-blur-md sticky top-0 z-10">
          <div className="relative w-96">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${searchQuery ? 'text-primary' : 'text-slate-400'}`} size={20} />
            <input 
              type="text" 
              placeholder="Search employees, payslips, statuses..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
          
          <div className="flex items-center gap-4 relative">
            <button 
              className="relative p-2 text-slate-400 hover:text-white transition-colors"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={24} />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-danger rounded-full ring-2 ring-slate-900"></span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute top-12 right-0 w-80 bg-[#1e293b] border border-white/10 rounded-xl shadow-xl shadow-black/50 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                 <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">System Notifications</h3>
                    <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">{notifications.length} New</span>
                 </div>
                 <div className="max-h-80 overflow-y-auto">
                    {notifications.map(notif => (
                       <div key={notif.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer">
                          <p className={`text-xs font-medium mb-1 ${notif.type === 'success' ? 'text-success' : 'text-primary'}`}>{notif.title}</p>
                          <p className="text-sm text-slate-300">{notif.message}</p>
                          <p className="text-xs text-slate-500 mt-2">{notif.time}</p>
                       </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full flex-1 overflow-y-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};
