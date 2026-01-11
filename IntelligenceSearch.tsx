import React, { useState } from 'react';
import { Search, Loader2, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { fetchIntelligence } from '../services/geminiService';
import { IntelligenceResponse } from '../types';

export const IntelligenceSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IntelligenceResponse | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);
    
    const response = await fetchIntelligence(query);
    setResult(response);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 min-h-[calc(100vh-100px)] flex flex-col">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-white">Deep Intelligence Search</h2>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Query the Gemini 2.0 Pro model with real-time Google Search grounding to uncover specific defense contracts, weapon specifications, or geopolitical moves.
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., 'What are the latest drone contracts for the US Navy?' or 'Details on the Rheinmetall tank deal'"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl py-4 pl-6 pr-14 text-lg text-white focus:outline-none focus:ring-2 focus:ring-defense-accent focus:border-transparent placeholder:text-slate-600 shadow-2xl"
        />
        <button
          type="submit"
          disabled={loading}
          className="absolute right-3 top-3 p-2 bg-defense-accent text-slate-950 rounded-lg hover:bg-emerald-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 className="animate-spin" size={24} /> : <Search size={24} />}
        </button>
      </form>

      {!result && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
              <div className="p-4 border border-slate-800 rounded-lg bg-slate-900/50 hover:bg-slate-900 cursor-pointer transition" onClick={() => setQuery("Recent F-35 deliveries and international orders")}>
                  <div className="font-medium text-defense-accent mb-1">Recent F-35 deliveries</div>
                  <div className="text-sm text-slate-500">Search for international orders and logistics updates.</div>
              </div>
              <div className="p-4 border border-slate-800 rounded-lg bg-slate-900/50 hover:bg-slate-900 cursor-pointer transition" onClick={() => setQuery("List major naval contracts awarded by South Korea in 2024")}>
                  <div className="font-medium text-defense-accent mb-1">South Korea Naval Contracts</div>
                  <div className="text-sm text-slate-500">Investigate shipbuilding expansion and export deals.</div>
              </div>
              <div className="p-4 border border-slate-800 rounded-lg bg-slate-900/50 hover:bg-slate-900 cursor-pointer transition" onClick={() => setQuery("Current operators of the Patriot Missile System in Europe")}>
                  <div className="font-medium text-defense-accent mb-1">Patriot System Operators</div>
                  <div className="text-sm text-slate-500">Map deployment of air defense systems in Europe.</div>
              </div>
              <div className="p-4 border border-slate-800 rounded-lg bg-slate-900/50 hover:bg-slate-900 cursor-pointer transition" onClick={() => setQuery("Who is supplying artillery shells to Ukraine this month?")}>
                  <div className="font-medium text-defense-accent mb-1">Artillery Supply Chain</div>
                  <div className="text-sm text-slate-500">Track ammunition flows and manufacturing ramp-ups.</div>
              </div>
          </div>
      )}

      {result && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8">
            <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center">
              <AlertCircle size={20} className="mr-2 text-defense-accent" />
              Intelligence Brief
            </h3>
            <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed whitespace-pre-line">
              {result.text}
            </div>
          </div>

          {result.sources.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                Verified Sources
              </h3>
              <div className="grid gap-3">
                {result.sources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-3 bg-slate-950 rounded-lg border border-slate-800 hover:border-slate-600 transition group"
                  >
                    <LinkIcon size={16} className="text-slate-500 group-hover:text-defense-accent mr-3 flex-shrink-0" />
                    <div className="truncate">
                      <div className="text-sm font-medium text-slate-200 truncate group-hover:text-white">
                        {source.title}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {source.uri}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};