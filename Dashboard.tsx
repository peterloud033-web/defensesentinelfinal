import React, { useEffect, useState } from 'react';
import { fetchDashboardData } from '../services/geminiService';
import { View, ContractData, ConflictZone, Alert } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { ArrowUpRight, AlertTriangle, DollarSign, Activity, RefreshCw, Radio, Globe2 } from 'lucide-react';

interface DashboardProps {
  onViewChange: (view: View) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onViewChange }) => {
  const [loading, setLoading] = useState(true);
  const [contracts, setContracts] = useState<ContractData[]>([]);
  const [conflicts, setConflicts] = useState<ConflictZone[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  
  // Dummy data for initial render or fallback
  const fallbackChartData = [
    { name: 'Aerospace', value: 45 },
    { name: 'Naval', value: 30 },
    { name: 'Land', value: 25 },
    { name: 'Cyber', value: 15 },
  ];

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch Top Contracts
    const contractsPromise = fetchDashboardData<{contracts: ContractData[]}>(
      "top 5 defense contracts awarded in the last 14 days globally",
      "{ contracts: [{ recipient: string, provider: string, amount: string, description: string, date: string }] }"
    );

    // Fetch Active Conflict Zones
    const conflictsPromise = fetchDashboardData<{zones: ConflictZone[]}>(
      "5 major active conflict zones. Rate intensity High/Medium/Low.",
      "{ zones: [{ region: string, intensity: 'High' | 'Medium' | 'Low', activeSystems: string[] }] }"
    );

    // Fetch Live Alerts
    const alertsPromise = fetchDashboardData<{alerts: Alert[]}>(
        "5 breaking defense industry or security news headlines from the last 24 hours.",
        "{ alerts: [{ headline: string, timestamp: string, type: 'contract' | 'conflict' | 'political', priority: 'High' | 'Normal' }] }"
    );

    const [contractsRes, conflictsRes, alertsRes] = await Promise.all([contractsPromise, conflictsPromise, alertsPromise]);

    if (contractsRes?.contracts) setContracts(contractsRes.contracts);
    if (conflictsRes?.zones) setConflicts(conflictsRes.zones);
    if (alertsRes?.alerts) setAlerts(alertsRes.alerts);
    
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Transform conflict data for Radar Chart
  const radarData = conflicts.map(c => ({
    subject: c.region.split(' ')[0], // Shorten name
    A: c.intensity === 'High' ? 100 : c.intensity === 'Medium' ? 65 : 30,
    fullMark: 100,
  }));

  // Fallback if no conflicts loaded yet
  const displayRadarData = radarData.length > 0 ? radarData : [
    { subject: 'Eastern Eur', A: 90, fullMark: 100 },
    { subject: 'Middle East', A: 85, fullMark: 100 },
    { subject: 'Indo-Pac', A: 60, fullMark: 100 },
    { subject: 'Africa', A: 40, fullMark: 100 },
    { subject: 'Arctic', A: 20, fullMark: 100 },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Command Center</h2>
          <p className="text-slate-400 text-lg">Global defense market intelligence & conflict monitoring.</p>
        </div>
        <button 
          onClick={fetchData}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center space-x-2 px-5 py-2.5 bg-defense-accent hover:bg-emerald-400 text-slate-950 font-bold rounded-lg transition disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          <span>Refresh Intel</span>
        </button>
      </div>

      {/* KPI Cards - Spacious Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-slate-900 to-slate-900 border border-slate-800 p-8 rounded-2xl relative overflow-hidden group hover:border-slate-600 transition shadow-lg">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition">
            <DollarSign size={120} />
          </div>
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                <Activity size={24} />
             </div>
             <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Activity</span>
          </div>
          <div className="text-4xl font-bold text-white mb-1">
            {loading ? "..." : contracts.length}
          </div>
          <div className="text-sm text-slate-400">New Contracts Detected</div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-900 border border-slate-800 p-8 rounded-2xl relative overflow-hidden group hover:border-slate-600 transition shadow-lg">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition">
            <AlertTriangle size={120} />
          </div>
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                <Globe2 size={24} />
             </div>
             <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Threat Level</span>
          </div>
          <div className="text-4xl font-bold text-white mb-1">
             {loading ? "..." : conflicts.length}
          </div>
          <div className="text-sm text-slate-400">Active Conflict Zones</div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-900 border border-slate-800 p-8 rounded-2xl relative overflow-hidden group hover:border-slate-600 transition shadow-lg">
           <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition">
            <Radio size={120} />
          </div>
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                <Radio size={24} />
             </div>
             <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">System</span>
          </div>
          <div className="text-4xl font-bold text-white mb-1">Online</div>
          <div className="text-sm text-slate-400">AI Neural Engine Active</div>
        </div>
      </div>

      {/* Main Grid: Charts & Maps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Radar Chart: Conflict Intensity */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 min-h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-xl text-white flex items-center">
              <Activity className="mr-2 text-defense-alert" size={20} />
              Conflict Intensity Matrix
            </h3>
          </div>
          <div className="flex-1 w-full h-full min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={displayRadarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Intensity"
                    dataKey="A"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    fill="#f59e0b"
                    fillOpacity={0.4}
                  />
                  <Tooltip 
                     contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                     itemStyle={{ color: '#f59e0b' }}
                  />
                </RadarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Market Focus */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 min-h-[400px] flex flex-col">
          <h3 className="font-bold text-xl text-white mb-6 flex items-center">
             <DollarSign className="mr-2 text-defense-accent" size={20} />
             Contract Sector Distribution
          </h3>
          <div className="flex-1 w-full h-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fallbackChartData} barSize={40}>
                <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    cursor={{fill: '#1e293b'}}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {fallbackChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#10b981', '#3b82f6', '#f59e0b', '#ef4444'][index % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

       {/* Live Wire Section (Moved Bottom) */}
       <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center mb-4">
             <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-3"></div>
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Global Intelligence Wire</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading ? (
                  [1,2,3].map(i => <div key={i} className="h-20 bg-slate-900 rounded-lg animate-pulse" />)
              ) : alerts.length > 0 ? (
                  alerts.slice(0, 6).map((alert, i) => (
                      <div key={i} className="bg-slate-900/80 p-4 rounded-xl border border-slate-800/50 hover:border-slate-700 transition group">
                          <div className="flex justify-between items-start mb-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                  alert.type === 'conflict' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                              }`}>
                                  {alert.type}
                              </span>
                              <span className="text-xs text-slate-600">{alert.timestamp}</span>
                          </div>
                          <p className="text-sm text-slate-300 font-medium line-clamp-2 group-hover:text-white transition">
                              {alert.headline}
                          </p>
                      </div>
                  ))
              ) : (
                  <div className="text-slate-500 text-sm">No live alerts available.</div>
              )}
          </div>
       </div>
    </div>
  );
};