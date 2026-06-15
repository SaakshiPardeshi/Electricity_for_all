import React, { useState, useEffect } from 'react';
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
import { ServiceBookingComponent } from './components/ServiceBooking';
import { SupplierDashboard } from './components/SupplierDashboard';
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
  Radio,
  Sun,
  Moon,
  MapPin,
  Menu,
  Hammer
} from 'lucide-react';

export const App: React.FC = () => {
  const { user, activeTab, setActiveTab, logout, theme, toggleTheme, location, gpsAccess, setGpsAccess, setGpsPermission, addLog } = useApp();
  const [showFloatingAgent, setShowFloatingAgent] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLocationSettings, setShowLocationSettings] = useState(false);

  // Sync activeTab when user role changes
  useEffect(() => {
    if (user) {
      if (user.role === 'Supplier') {
        setActiveTab('supplier_dashboard');
      } else {
        setActiveTab('dashboard');
      }
    }
  }, [user?.role, setActiveTab]);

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
      case 'supplier_dashboard': return <SupplierDashboard />;
      case 'service_booking': return <ServiceBookingComponent />;
      default: 
        if (user?.role === 'Supplier') return <SupplierDashboard />;
        return <Dashboard />;
    }
  };

  const getNavItems = () => {
    const role = user?.role || 'Customer';
    if (role === 'Supplier') {
      return [
        { id: 'supplier_dashboard', label: 'Supplier Hub', icon: LayoutDashboard },
        { id: 'operations', label: 'Operations Desk', icon: Cpu },
      ];
    }
    return [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'billing', label: 'Bills & Tariffs', icon: CreditCard },
      { id: 'outages', label: 'Outage Map', icon: Map },
      { id: 'complaints', label: 'SLA Complaints', icon: AlertOctagon },
      { id: 'connections', label: 'New Connections', icon: Building2 },
      { id: 'marketplace', label: 'Supply Arena', icon: ShoppingBag },
      { id: 'service_booking', label: 'Service Booking', icon: Hammer },
    ];
  };

  const navItems = getNavItems();

  const toggleLocationGps = () => {
    if (gpsAccess) {
      setGpsAccess(false);
      setGpsPermission('denied');
      addLog('GPS coordinate telemetry disabled by user.');
    } else {
      setGpsPermission('granted');
      setGpsAccess(true);
      addLog('GPS coordinate telemetry enabled by user (Vijay Nagar East Indore locked).');
    }
  };

  return (
    <div className="flex min-h-screen bg-grid-main text-slate-100 font-sans antialiased relative">
      
      {/* Sidebar Navigation (Desktop) */}
      <aside className="w-64 border-r border-slate-850 bg-grid-card shrink-0 flex flex-col justify-between hidden lg:flex">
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
                      : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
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

      {/* Sidebar Drawer (Mobile/Tablet) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/60 backdrop-blur-sm">
          <div className="w-64 bg-grid-card border-r border-slate-850 p-6 flex flex-col justify-between animate-float-left">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center shadow-cyan-glow">
                    <Zap className="w-4.5 h-4.5 text-grid-dark stroke-[2.5]" />
                  </div>
                  <span className="font-bold text-white text-sm font-mono">Electricity</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                        isActive 
                          ? 'bg-cyan-500 text-grid-dark' 
                          : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-slate-850 pt-4">
              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-950/20 transition-all"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                Sign Out Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Panel Viewport */}
      <div className="flex-1 flex flex-col overflow-y-auto max-h-screen">
        
        {/* Top Header bar */}
        <header className="h-16 border-b border-slate-850 bg-slate-950/40 backdrop-blur-md px-4 md:px-6 flex items-center justify-between shrink-0 sticky top-0 z-40">
          
          {/* Left: Hamburger + Section Title */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="w-9 h-9 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center lg:hidden hover:bg-slate-800"
            >
              <Menu className="w-5 h-5 text-cyan-400" />
            </button>
            <h2 className="text-xs font-bold text-white uppercase tracking-wider hidden sm:block">
              {navItems.find(n => n.id === activeTab)?.label || 'Portal'}
            </h2>
          </div>

          {/* Right: GPS, Theme Switch, Profile info */}
          <div className="flex items-center gap-2 md:gap-4 text-xs font-semibold">
            {/* GPS coordinates widget */}
            <button
              onClick={() => setShowLocationSettings(!showLocationSettings)}
              className="bg-slate-900 border border-slate-850 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] hidden md:inline">LOCATION:</span>
              <span className="text-[10px] text-white truncate max-w-[80px] md:max-w-[120px]">{location.colony}</span>
            </button>

            {/* Light / Dark Mode Toggle button (4) */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 bg-slate-900 border border-slate-850 rounded-lg flex items-center justify-center text-cyan-400 hover:bg-slate-800 transition-colors"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-orange-400" />}
            </button>

            {/* Grid frequency */}
            <div className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg hidden md:flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="text-[9px] text-slate-500 font-mono">50.02 Hz</span>
            </div>

            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-750 flex items-center justify-center font-bold text-cyan-400 font-mono">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
          </div>
        </header>

        {/* Pan-India Location Dropdown Overlay panel */}
        {showLocationSettings && (
          <div className="absolute right-6 top-16 z-50 max-w-sm w-full p-4 bg-slate-950 border border-slate-800 rounded-xl shadow-cyan-glow space-y-3.5">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <h4 className="text-xs font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                GPS Coordinates Desk
              </h4>
              <button onClick={() => setShowLocationSettings(false)} className="text-slate-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5 text-[11px] text-slate-300">
              <div className="flex justify-between items-center p-2 bg-slate-900 rounded border border-slate-850">
                <span className="font-medium text-slate-400">Satellite GPS Connection</span>
                <button
                  onClick={toggleLocationGps}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors ${
                    gpsAccess ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' : 'bg-slate-950 text-slate-500 border-slate-850'
                  }`}
                >
                  {gpsAccess ? 'ACTIVE ON' : 'DISABLED OFF'}
                </button>
              </div>

              {gpsAccess ? (
                <div className="p-2.5 bg-cyan-950/20 border border-cyan-800/35 rounded text-[10px] text-cyan-200">
                  <p><strong>Region</strong>: {location.colony}, {location.city}, {location.state}</p>
                  <p className="font-mono mt-1 text-slate-400">GPS: 22.6328549, 75.7792879</p>
                </div>
              ) : (
                <div className="space-y-1 bg-slate-900/40 p-2.5 rounded border border-slate-850">
                  <p className="font-bold text-[10px] text-orange-400 mb-1">MANUAL REGION INPUT ACTIVE</p>
                  <p><strong>State</strong>: {location.state}</p>
                  <p><strong>District</strong>: {location.district}</p>
                  <p><strong>City</strong>: {location.city}</p>
                  <p><strong>Town/Colony</strong>: {location.colony}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Content Box */}
        <main className="p-4 md:p-6 max-w-6xl w-full mx-auto flex-1">
          {renderActiveTab()}
        </main>
      </div>

      {/* Floating conversational AI Service Agent widget (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {showFloatingAgent && (
          <div className="w-80 sm:w-96 shadow-cyan-glow rounded-xl overflow-hidden mb-3 border border-cyan-500/20 bg-grid-card animate-float">
            <div className="flex justify-between items-center bg-cyan-500 text-grid-dark px-4 py-2.5 text-xs font-bold">
              <span>Electribot Support Assistant</span>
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
