import React from 'react';
import { View } from '../types';
import { Shield, Radar, FileText, Globe, Search, Menu, X, Crosshair } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  onViewChange: (view: View) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onViewChange }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => {
        onViewChange(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
        currentView === view
          ? 'bg-defense-accent/10 text-defense-accent border-l-2 border-defense-accent'
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <Shield className="text-defense-accent" size={28} />
          <h1 className="text-xl font-bold tracking-tight text-white">DefSentinel</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Intelligence
          </div>
          <NavItem view="dashboard" icon={Radar} label="Dashboard" />
          <NavItem view="contracts" icon={FileText} label="Contracts Feed" />
          <NavItem view="armsflow" icon={Globe} label="Arms Flows" />
          <NavItem view="weaponry" icon={Crosshair} label="Weaponry DB" />
          
          <div className="mt-8 px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Analysis
          </div>
          <NavItem view="search" icon={Search} label="Deep Search" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 px-4 py-2">
            <div className="w-2 h-2 rounded-full bg-defense-accent animate-pulse" />
            <span className="text-xs text-slate-400">System Online • Live Data</span>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full z-50 bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
            <Shield className="text-defense-accent" size={24} />
            <span className="font-bold text-lg">DefSentinel</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/95 pt-20 px-6 space-y-4 md:hidden">
            <NavItem view="dashboard" icon={Radar} label="Dashboard" />
            <NavItem view="contracts" icon={FileText} label="Contracts Feed" />
            <NavItem view="armsflow" icon={Globe} label="Arms Flows" />
            <NavItem view="weaponry" icon={Crosshair} label="Weaponry DB" />
            <NavItem view="search" icon={Search} label="Deep Search" />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative md:pt-0 pt-16">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};