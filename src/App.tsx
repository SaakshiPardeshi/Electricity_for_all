import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Billing } from './components/Billing';
import { Outages } from './components/Outages';
import { Complaints } from './components/Complaints';
import { Connections } from './components/Connections';
import { Marketplace } from './components/Marketplace';
import { Operations } from './components/Operations';
import { AIAgent } from './components/AIAgent';
import { 
  Zap, 
  LayoutDashboard, 
  CreditCard, 
  Map, 
  AlertOctagon, 
  Building2, 
  ShoppingBag, 
  Cpu, 
  LogOut, 
  MessageSquareShare, 
  X,
  Radio
} from 'lucide-react';

export const App: React.FC = () => {
  const { user, activeTab, setActiveTab, logout } = useApp();
  const [showFloatingAgent, setShowFloatingAgent] = useState(false);

  // Guard: If not logged in, show Auth
  if (!user) {
    return <Auth />;
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'billing': return <Billing />;
      case 'outages': return <Outages />;
      case 'complaints': return <Complaints />;
      case 'connections': return <Connections />;
      case 'marketplace': return <Marketplace />;
      case 'operations': return <Operations />;
      default: return <Dashboard />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'billing', label: 'Bills & Tariffs', icon: CreditCard },
    { id: 'outages', label: 'Outage Map', icon: Map },
    { id: 'complaints', label: 'SLA Complaints', icon: AlertOctagon },
    { id: 'connections', label: 'New Connections', icon: Building2 },
    { id: 'marketplace', label: 'Supply Arena', icon: ShoppingBag },
    { id: 'operations', label: 'Operations Desk', icon: Cpu },
  ];

  return (
    <div className="flex min-h-screen bg-grid-dark text-slate-100 font-sans antialiased relative">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-850 bg-grid-card shrink-0 flex flex-col justify-between hidden md:flex">
        <div className="p-6 space-y-6">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-2 px-1">
            <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center shadow-cyan-glow">
              <Zap className="w-4.5 h-4.5 text-grid-dark stroke-[2.5]" />
            </div>
            <span className="font-bold text-white tracking-wide text-sm font-mono">Electricity for All</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    isActive 
                      ? 'bg-cyan-500 text-grid-dark shadow-cyan-glow' 
                      : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer logout button */}
        <div className="p-6 border-t border-slate-850">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/30 transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out Account
          </button>
        </div>
      </aside>

      {/* Main Panel Viewport */}
      <div className="flex-1 flex flex-col overflow-y-auto max-h-screen">
        
        {/* Top Header bar */}
        <header className="h-16 border-b border-slate-850 bg-slate-950/40 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-40">
          
          {/* Left: Section Title */}
          <div className="flex items-center gap-3">
            {/* Simple mobile hamburger trigger */}
            <div className="w-6 h-6 bg-cyan-500/10 border border-cyan-500/20 rounded flex items-center justify-center md:hidden">
              <Zap className="w-4 h-4 text-cyan-400" />
            </div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider hidden sm:block">
              {navItems.find(n => n.id === activeTab)?.label || 'Portal'}
            </h2>
          </div>

          {/* Right: Grid Frequency Telemetries */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg flex items-center gap-2.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="text-[10px] text-slate-400">GRID FREQUENCY:</span>
              <span className="font-mono text-emerald-400">50.02 Hz</span>
            </div>

            {/* User widget avatar */}
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-750 flex items-center justify-center font-bold text-cyan-400 font-mono">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
          </div>
        </header>

        {/* Content Box */}
        <main className="p-6 max-w-6xl w-full mx-auto flex-1">
          {renderActiveTab()}
        </main>
      </div>

      {/* Floating conversational AI Service Agent widget (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {showFloatingAgent && (
          <div className="w-80 md:w-96 shadow-cyan-glow rounded-xl overflow-hidden mb-3 border border-cyan-500/20 bg-grid-card animate-float">
            <div className="flex justify-between items-center bg-cyan-500 text-grid-dark px-4 py-2 text-xs font-bold">
              <span>Electribot Support Drawer</span>
              <button 
                onClick={() => setShowFloatingAgent(false)}
                className="hover:bg-cyan-600 p-0.5 rounded transition-colors text-grid-dark"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="h-[460px] overflow-hidden">
              <AIAgent />
            </div>
          </div>
        )}

        <button
          onClick={() => setShowFloatingAgent(!showFloatingAgent)}
          className="bg-cyan-500 hover:bg-cyan-400 text-grid-dark p-3.5 rounded-full shadow-cyan-glow active:scale-[0.95] transition-all"
        >
          <MessageSquareShare className="w-6 h-6 stroke-[2]" />
        </button>
      </div>
      
    </div>
  );
};
