import React, { useEffect, useState } from 'react';
import { fetchDashboardData } from '../services/geminiService';
import { WeaponSystem } from '../types';
import { Crosshair, Loader2, Zap, Info, ShieldAlert, Scale, Check, X, Plus, Search, Target, Gauge, Users, Weight, Activity, ExternalLink, Flame } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';

export const WeaponryView: React.FC = () => {
  const [weapons, setWeapons] = useState<WeaponSystem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponSystem | null>(null);
  const [comparisonList, setComparisonList] = useState<WeaponSystem[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchWeapons = async () => {
      setLoading(true);
      const data = await fetchDashboardData<{items: WeaponSystem[]}>(
        "List 9 significant modern weapon systems (e.g., Fighter jets, Tanks, Air Defense) currently in high demand or active use globally. Include specs and conflicts. Provide a source URL for each.",
        "{ items: [{ name: string, type: string, manufacturer: string, specs: { range: string, speed: string, crew: string, weight: string }, conflicts: string[], description: string, sourceUrl: string }] }"
      );
      if (data?.items) {
        setWeapons(data.items);
      }
      setLoading(false);
    };

    fetchWeapons();
  }, []);

  const toggleComparison = (e: React.MouseEvent, weapon: WeaponSystem) => {
    e.stopPropagation();
    const isSelected = comparisonList.some(w => w.name === weapon.name);
    
    if (isSelected) {
      setComparisonList(prev => prev.filter(w => w.name !== weapon.name));
    } else {
      if (comparisonList.length < 4) {
        setComparisonList(prev => [...prev, weapon]);
      }
    }
  };

  const removeFromComparison = (name: string) => {
    setComparisonList(prev => prev.filter(w => w.name !== name));
    if (comparisonList.length <= 1) setShowComparison(false);
  };

  const filteredWeapons = weapons.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    w.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper to normalize specs for Radar Chart
  const normalizeData = (list: WeaponSystem[]) => {
      const extractNumber = (str?: string) => {
          if (!str) return 0;
          const match = str.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
          return match ? parseFloat(match[0]) : 0;
      };

      const maxValues = { range: 1, speed: 1, weight: 1 };
      
      list.forEach(w => {
          maxValues.range = Math.max(maxValues.range, extractNumber(w.specs?.range));
          maxValues.speed = Math.max(maxValues.speed, extractNumber(w.specs?.speed));
          maxValues.weight = Math.max(maxValues.weight, extractNumber(w.specs?.weight));
      });
      
      const metrics = [
          { key: 'range', label: 'Range' }, 
          { key: 'speed', label: 'Speed' }, 
          { key: 'weight', label: 'Weight' },
          { key: 'crew', label: 'Crew' }
      ];

      return metrics.map(m => {
          const entry: any = { subject: m.label, fullMark: 100 };
          list.forEach((w, i) => {
              const raw = extractNumber(w.specs?.[m.key as keyof typeof w.specs]);
              let val = 0;
              if (m.key === 'crew') val = (raw / 5) * 100;
              else if (m.key === 'range') val = (raw / maxValues.range) * 100;
              else if (m.key === 'speed') val = (raw / maxValues.speed) * 100;
              else if (m.key === 'weight') val = (raw / maxValues.weight) * 100;
              
              entry[`item${i}`] = Math.min(val, 100);
          });
          return entry;
      });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const radarData = showComparison ? normalizeData(comparisonList) : [];
  const CHART_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  const SpecIcon = ({ type }: { type: string }) => {
      switch (type.toLowerCase()) {
          case 'range': return <Target size={14} />;
          case 'speed': return <Gauge size={14} />;
          case 'crew': return <Users size={14} />;
          case 'weight': return <Weight size={14} />;
          default: return <Activity size={14} />;
      }
  };

  const getSpecColor = (type: string) => {
      switch (type.toLowerCase()) {
          case 'range': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
          case 'speed': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
          case 'crew': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
          case 'weight': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
          default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
      }
  };

  return (
    <div className="space-y-8 pb-24 relative min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-6">
        <div>
            <h2 className="text-3xl font-bold text-white flex items-center">
                <Crosshair className="mr-3 text-red-500" />
                Global Weaponry Database
            </h2>
            <p className="text-slate-400 text-lg mt-1 ml-1">Technical specifications & operational history.</p>
        </div>

        <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
            <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find system, maker, or type..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-defense-accent focus:border-transparent placeholder:text-slate-600 transition-all shadow-inner"
            />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-6">
            <Loader2 className="animate-spin text-red-500" size={48} />
            <p className="text-slate-400 text-lg">Accessing classified technical specifications...</p>
        </div>
      ) : (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredWeapons.map((weapon, index) => {
                const isSelected = comparisonList.some(w => w.name === weapon.name);
                const isFull = comparisonList.length >= 4;
                
                return (
                <div 
                    key={index} 
                    className={`bg-slate-900 border rounded-2xl p-6 transition cursor-pointer group relative flex flex-col justify-between ${
                        isSelected ? 'border-defense-accent ring-1 ring-defense-accent bg-slate-900/80' : 'border-slate-800 hover:border-red-500/50 hover:bg-slate-900/80'
                    } shadow-lg`}
                    onClick={() => setSelectedWeapon(weapon)}
                >
                    <div>
                        <div className="absolute top-4 right-4 z-10">
                            <button
                                onClick={(e) => toggleComparison(e, weapon)}
                                disabled={!isSelected && isFull}
                                className={`p-2 rounded-lg transition shadow-md ${
                                    isSelected 
                                        ? 'bg-defense-accent text-slate-950 hover:bg-emerald-400' 
                                        : 'bg-slate-800 text-slate-500 hover:text-white hover:bg-slate-700'
                                } ${!isSelected && isFull ? 'opacity-30 cursor-not-allowed' : ''}`}
                                title={isSelected ? "Remove from comparison" : isFull ? "Comparison list full (max 4)" : "Add to compare"}
                            >
                                {isSelected ? <Check size={18} /> : <Plus size={18} />}
                            </button>
                        </div>

                        <div className="flex justify-between items-start mb-4 pr-12">
                            <span className="px-3 py-1 bg-red-900/20 text-red-400 text-xs font-bold rounded-lg uppercase tracking-wide border border-red-900/30">
                                {weapon.type}
                            </span>
                        </div>
                        
                        <div className="flex items-start mb-6">
                            <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center mr-3 shrink-0 group-hover:border-defense-accent/30 transition">
                                <span className="text-xs font-bold text-slate-500 tracking-wider group-hover:text-defense-accent transition">
                                    {getInitials(weapon.manufacturer)}
                                </span>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white leading-tight group-hover:text-red-400 transition">{weapon.name}</h3>
                                <p className="text-slate-400 text-xs mt-1 flex items-center">
                                    <Zap size={12} className="mr-1 text-slate-600" />
                                    {weapon.manufacturer}
                                </p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2.5 mb-6">
                            {['range', 'speed', 'crew', 'weight'].map(key => {
                                const value = weapon.specs?.[key as keyof typeof weapon.specs];
                                if (!value) return null;
                                const colorClass = getSpecColor(key);
                                return (
                                    <div key={key} className="flex items-center p-2 rounded-lg bg-slate-950/40 border border-slate-800/60 overflow-hidden">
                                        <div className={`p-1.5 rounded-md mr-2 shrink-0 ${colorClass}`}>
                                            <SpecIcon type={key} />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none mb-1">{key}</div>
                                            <div className="text-xs text-slate-200 font-mono truncate" title={value}>{value}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-2 pt-4 border-t border-slate-800/50">
                        <div className="flex items-center justify-between mb-2">
                             <span className="flex items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                <ShieldAlert size={12} className="mr-1.5 text-defense-alert" />
                                Active Theaters
                             </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {weapon.conflicts.length > 0 ? (
                                <>
                                    {weapon.conflicts.slice(0, 3).map((conflict, i) => (
                                        <span key={i} className="inline-flex items-center px-2 py-1 rounded-md bg-red-500/10 border border-red-500/20 text-red-300 text-[10px] font-medium shadow-sm">
                                            <Flame size={10} className="mr-1 text-red-500" />
                                            {conflict}
                                        </span>
                                    ))}
                                    {weapon.conflicts.length > 3 && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-medium" title={weapon.conflicts.slice(3).join(', ')}>
                                            +{weapon.conflicts.length - 3}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <span className="text-slate-600 text-[10px] italic">No active conflicts reported</span>
                            )}
                        </div>
                    </div>
                </div>
                );
            })}
            </div>
            {filteredWeapons.length === 0 && (
                <div className="text-center py-32 bg-slate-900/50 rounded-3xl border border-slate-800 border-dashed">
                    <Search className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                    <div className="text-slate-400 text-xl font-medium">No weapon systems found</div>
                    <p className="text-slate-600 text-sm mt-2">Try adjusting your search query for "{searchQuery}"</p>
                </div>
            )}
        </>
      )}

      {/* Comparison Floating Bar */}
      {comparisonList.length > 0 && !showComparison && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900/95 backdrop-blur-md border border-slate-600 shadow-2xl rounded-full px-8 py-4 flex items-center space-x-8 z-40 animate-slide-up">
            <div className="flex items-center space-x-3">
                <span className="flex items-center justify-center w-8 h-8 bg-defense-accent text-slate-950 font-bold text-sm rounded-full shadow-lg shadow-emerald-500/20">
                    {comparisonList.length}
                </span>
                <span className="text-white text-base font-medium">Systems Selected</span>
            </div>
            <div className="h-8 w-px bg-slate-700"></div>
            <button 
                onClick={() => setShowComparison(true)}
                className="flex items-center space-x-2 text-defense-accent hover:text-white transition font-bold text-base uppercase tracking-wide"
            >
                <Scale size={20} />
                <span>Compare Specs</span>
            </button>
            <button 
                onClick={() => setComparisonList([])}
                className="text-slate-500 hover:text-red-400 transition p-2 hover:bg-slate-800 rounded-full"
            >
                <X size={20} />
            </button>
        </div>
      )}

      {/* Comparison Modal Overlay */}
      {showComparison && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl overflow-hidden relative">
                  
                  {/* Modal Header */}
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
                      <div className="flex items-center space-x-3">
                          <Scale className="text-defense-accent" size={28} />
                          <div>
                            <h2 className="text-2xl font-bold text-white">Technical Comparison Matrix</h2>
                            <p className="text-slate-500 text-sm">Side-by-side performance evaluation</p>
                          </div>
                      </div>
                      <button onClick={() => setShowComparison(false)} className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-full transition">
                          <X size={28} />
                      </button>
                  </div>

                  {/* Comparison Content */}
                  <div className="flex-1 overflow-auto p-8">
                      {/* Comparison Chart */}
                      <div className="mb-12 h-96 w-full bg-slate-900/50 rounded-2xl border border-slate-800 p-4">
                         <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 text-center">Relative Performance Specs (Normalized)</h4>
                         <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                              <PolarGrid stroke="#334155" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 14 }} />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                              {comparisonList.map((weapon, idx) => (
                                  <Radar
                                    key={idx}
                                    name={weapon.name}
                                    dataKey={`item${idx}`}
                                    stroke={CHART_COLORS[idx]}
                                    strokeWidth={3}
                                    fill={CHART_COLORS[idx]}
                                    fillOpacity={0.1}
                                  />
                              ))}
                              <Legend wrapperStyle={{ color: '#fff' }} />
                            </RadarChart>
                         </ResponsiveContainer>
                      </div>

                      <div className="grid gap-8 min-w-[800px]" style={{ gridTemplateColumns: `repeat(${comparisonList.length}, minmax(300px, 1fr))` }}>
                          {comparisonList.map((weapon, idx) => (
                              <div key={idx} className="space-y-6">
                                  {/* Card Header */}
                                  <div className="relative bg-slate-950 p-6 rounded-2xl border border-slate-800 group h-40 flex flex-col justify-between">
                                      <div className={`absolute top-0 left-0 w-full h-1 bg-[${CHART_COLORS[idx]}] rounded-t-2xl opacity-50`}></div>
                                      <button 
                                          onClick={() => removeFromComparison(weapon.name)}
                                          className="absolute top-4 right-4 text-slate-600 hover:text-red-400 transition"
                                      >
                                          <X size={18} />
                                      </button>
                                      <div>
                                        <div className="text-xs font-bold text-defense-accent uppercase tracking-wider mb-2">{weapon.type}</div>
                                        <h3 className="text-2xl font-bold text-white mb-1 leading-tight">{weapon.name}</h3>
                                      </div>
                                      <div className="text-sm text-slate-500 font-medium">{weapon.manufacturer}</div>
                                  </div>

                                  {/* Specs Group */}
                                  <div className="space-y-3">
                                    {['range', 'speed', 'crew', 'weight'].map(key => {
                                        const value = weapon.specs?.[key as keyof typeof weapon.specs];
                                        const colorClass = getSpecColor(key);
                                        return (
                                            <div key={key} className="flex items-center p-3 rounded-xl bg-slate-900/50 border border-slate-800/50">
                                                <div className={`p-2 rounded-lg mr-3 shrink-0 ${colorClass}`}>
                                                    <SpecIcon type={key} />
                                                </div>
                                                <div>
                                                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-0.5">{key}</div>
                                                    <div className="text-sm text-slate-200 font-mono">{value || 'N/A'}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Detail Modal */}
      {selectedWeapon && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md" onClick={() => setSelectedWeapon(null)}>
              <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-3xl w-full p-8 shadow-2xl relative" onClick={e => e.stopPropagation()}>
                  <button className="absolute top-6 right-6 text-slate-400 hover:text-white transition" onClick={() => setSelectedWeapon(null)}>
                      <X size={28} />
                  </button>
                  
                  <div className="flex items-start space-x-6 mb-8">
                      <div className="p-4 bg-red-500/10 rounded-2xl border border-red-500/20">
                        <Crosshair size={40} className="text-red-500" />
                      </div>
                      <div>
                          <h2 className="text-3xl font-bold text-white mb-2">{selectedWeapon.name}</h2>
                          <div className="flex items-center space-x-3 text-slate-400">
                             <span className="font-semibold">{selectedWeapon.manufacturer}</span>
                             <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                             <span>{selectedWeapon.type}</span>
                          </div>
                          {selectedWeapon.sourceUrl && (
                                <a 
                                    href={selectedWeapon.sourceUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center mt-3 text-sm text-defense-accent hover:text-emerald-400 transition"
                                >
                                    <ExternalLink size={14} className="mr-1" />
                                    Verify Source Data
                                </a>
                            )}
                      </div>
                  </div>

                  <div className="prose prose-invert max-w-none text-slate-300 mb-8 text-base leading-relaxed bg-slate-950/50 p-6 rounded-2xl border border-slate-800">
                      {selectedWeapon.description}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                      {['range', 'speed', 'crew', 'weight'].map(key => {
                            const value = selectedWeapon.specs?.[key as keyof typeof selectedWeapon.specs];
                            const colorClass = getSpecColor(key);
                            return (
                                <div key={key} className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-slate-600 transition group">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="text-xs text-slate-500 uppercase tracking-wider font-bold">{key}</div>
                                        <div className={`p-1.5 rounded-md ${colorClass} bg-opacity-20`}>
                                            <SpecIcon type={key} />
                                        </div>
                                    </div>
                                    <div className="font-mono text-white text-sm break-words">{value || 'N/A'}</div>
                                </div>
                            );
                        })}
                  </div>

                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
                      <h4 className="text-sm font-bold text-white mb-4 flex items-center uppercase tracking-wider">
                          <ShieldAlert size={18} className="mr-2 text-defense-alert" />
                          Operational Theaters / Conflicts
                      </h4>
                      <div className="flex flex-wrap gap-3">
                          {selectedWeapon.conflicts.map((conflict, i) => (
                              <span key={i} className="inline-flex items-center px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm font-medium shadow-sm">
                                  <Flame size={14} className="mr-2 text-red-500" />
                                  {conflict}
                              </span>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};