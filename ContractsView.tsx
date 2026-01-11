import React, { useEffect, useState } from 'react';
import { fetchDashboardData } from '../services/geminiService';
import { ContractData } from '../types';
import { FileText, Loader2, DollarSign, Calendar, PieChart as PieIcon, ExternalLink } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ReTooltip, Legend } from 'recharts';

export const ContractsView: React.FC = () => {
  const [contracts, setContracts] = useState<ContractData[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchContracts = async () => {
      setLoading(true);
      const data = await fetchDashboardData<{items: ContractData[]}>(
        "List 12 major defense contracts awarded globally in the last 30 days. Focus on high value. You MUST provide a specific source URL for each contract.",
        "{ items: [{ recipient: string, provider: string, amount: string, description: string, date: string, sourceUrl: string }] }"
      );
      if (data?.items) {
        setContracts(data.items);
        processChartData(data.items);
      }
      setLoading(false);
    };

    fetchContracts();
  }, []);

  const processChartData = (data: ContractData[]) => {
      const counts: Record<string, number> = {};
      data.forEach(c => {
          const provider = c.provider.split(' ')[0]; // Simplified name
          counts[provider] = (counts[provider] || 0) + 1;
      });
      
      const chart = Object.entries(counts).map(([name, value]) => ({ name, value }));
      setChartData(chart);
  };

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
            <h2 className="text-3xl font-bold text-white flex items-center mb-2">
                <FileText className="mr-3 text-defense-accent" />
                Global Contracts Ledger
            </h2>
            <p className="text-slate-400">Award database • Last 30 Days</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-6">
            <Loader2 className="animate-spin text-defense-accent" size={48} />
            <p className="text-slate-400 text-lg">Retrieving contract data from global sources...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Chart Section - Takes up 1 column on large screens or top on small */}
            <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col">
                <h3 className="font-bold text-white mb-6 flex items-center">
                    <PieIcon size={18} className="mr-2 text-slate-400" />
                    Provider Breakdown
                </h3>
                <div className="flex-1 min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                                ))}
                            </Pie>
                            <ReTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f1f5f9' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Grid Section - Takes up 3 columns */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {contracts.map((contract, index) => (
                <div key={index} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-defense-accent/50 transition flex flex-col justify-between h-full group shadow-lg hover:shadow-emerald-900/10 relative">
                <div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="px-3 py-1 bg-slate-800 text-blue-400 text-xs font-bold rounded-lg uppercase tracking-wide border border-slate-700">
                            {contract.recipient}
                        </span>
                        <div className="flex items-center space-x-2">
                             <span className="text-slate-500 text-xs flex items-center font-mono">
                                <Calendar size={12} className="mr-1" />
                                {contract.date}
                            </span>
                            {contract.sourceUrl && (
                                <a 
                                    href={contract.sourceUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-slate-600 hover:text-defense-accent transition"
                                    title="Verify Source"
                                >
                                    <ExternalLink size={14} />
                                </a>
                            )}
                        </div>
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-3 line-clamp-3 group-hover:text-defense-accent transition leading-relaxed" title={contract.description}>
                        {contract.description}
                    </h3>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-800 flex items-end justify-between">
                    <div className="text-xs text-slate-500">
                        <div className="uppercase tracking-wider font-bold mb-1">Provider</div>
                        <div className="text-slate-300 font-medium text-sm">{contract.provider}</div>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center text-defense-accent font-bold text-xl">
                            <DollarSign size={18} />
                            {contract.amount.replace(/[^0-9.,A-Za-z]/g, '')}
                        </div>
                    </div>
                </div>
                </div>
            ))}
            </div>
        </div>
      )}
       {!loading && contracts.length === 0 && (
          <div className="text-center text-slate-500 py-20">
              Unable to load contracts. Please try again later.
          </div>
      )}
    </div>
  );
};