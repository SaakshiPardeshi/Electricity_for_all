import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Outage } from '../context/AppContext';
import { ShieldAlert, RefreshCw, Layers, AlertTriangle, Clock } from 'lucide-react';

export const Outages: React.FC = () => {
  const { outages, addLog } = useApp();
  const [selectedOutage, setSelectedOutage] = useState<Outage | null>(outages[0] || null);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    addLog('Querying substation telemetry status...');
    setTimeout(() => {
      setRefreshing(false);
      addLog('Outage telemetry data updated.');
    }, 800);
  };

  // Find status of a specific mock sector to color-code SVG maps
  const getSectorStatus = (keyword: string) => {
    const matched = outages.find(o => o.sectorName.toLowerCase().includes(keyword.toLowerCase()));
    return matched ? matched.status : 'Resolved';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'fill-rose-500/25 stroke-rose-500';
      case 'Scheduled': return 'fill-amber-500/25 stroke-amber-500';
      default: return 'fill-emerald-500/25 stroke-emerald-500';
    }
  };

  const handleSectorClick = (keyword: string) => {
    const matched = outages.find(o => o.sectorName.toLowerCase().includes(keyword.toLowerCase()));
    if (matched) {
      setSelectedOutage(matched);
      addLog(`Selected map sector telemetry: ${matched.sectorName}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Title bar */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-rose-500" />
            Live Sector Outage Map
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Hyperlocal electricity grid telemetry. Interactive map updates every 6 seconds.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleRefresh}
            className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 p-2.5 rounded-lg text-xs transition-all flex items-center gap-1.5"
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Feed
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Interactive Map Panel */}
        <div className="lg:col-span-2 glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Grid Area Topology (Indore East Zone)</span>
            </h3>
            <div className="flex gap-4 text-[10px] font-mono">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>Normal</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>Scheduled</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>Outage</span>
            </div>
          </div>

          {/* Simulated SVG topology */}
          <div className="relative w-full h-80 bg-slate-950/80 rounded-lg border border-slate-850 overflow-hidden flex items-center justify-center p-4">
            <svg viewBox="0 0 400 300" className="w-full h-full max-h-72">
              <g className="cursor-pointer">
                {/* Sector 4 (Vijay Nagar) */}
                <polygon 
                  points="20,20 180,20 140,140 20,100" 
                  onClick={() => handleSectorClick('Sector 4')}
                  className={`transition-all duration-300 stroke-2 hover:fill-opacity-50 ${getStatusColor(getSectorStatus('Sector 4'))}`}
                />
                <text x="50" y="70" className="fill-white text-[10px] font-bold font-sans pointer-events-none">Sector 4 (East-1)</text>

                {/* Sector 7 (Scheme 54) */}
                <polygon 
                  points="180,20 380,20 380,120 140,140" 
                  onClick={() => handleSectorClick('Sector 7')}
                  className={`transition-all duration-300 stroke-2 hover:fill-opacity-50 ${getStatusColor(getSectorStatus('Sector 7'))}`}
                />
                <text x="230" y="70" className="fill-white text-[10px] font-bold font-sans pointer-events-none">Sector 7 (East-2)</text>

                {/* Sector 2 (Palasia) */}
                <polygon 
                  points="20,100 140,140 160,280 20,280" 
                  onClick={() => handleSectorClick('Sector 2')}
                  className={`transition-all duration-300 stroke-2 hover:fill-opacity-50 ${getStatusColor(getSectorStatus('Sector 2'))}`}
                />
                <text x="50" y="200" className="fill-white text-[10px] font-bold font-sans pointer-events-none">Sector 2 (South)</text>

                {/* Sector 5 (Indore West) */}
                <polygon 
                  points="140,140 380,120 380,280 160,280" 
                  onClick={() => handleSectorClick('OUT-')} // matches simulated mock outage sector
                  className={`transition-all duration-300 stroke-2 hover:fill-opacity-50 ${getStatusColor(getSectorStatus('OUT-'))}`}
                />
                <text x="240" y="200" className="fill-white text-[10px] font-bold font-sans pointer-events-none">Sector 5 (Central)</text>
              </g>
            </svg>
            <div className="absolute bottom-2 left-2 text-[9px] text-slate-500 font-mono">
              *Click on any zone sector to inspect grid status.
            </div>
          </div>
        </div>

        {/* Selected Sector Telemetry Metrics Panel */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 flex flex-col justify-between">
          {selectedOutage ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                <h3 className="font-bold text-white text-base">{selectedOutage.sectorName}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                  selectedOutage.status === 'Active' ? 'bg-rose-500/10 text-rose-400' :
                  selectedOutage.status === 'Scheduled' ? 'bg-amber-500/10 text-amber-400' :
                  'bg-emerald-500/10 text-emerald-400'
                }`}>
                  {selectedOutage.status}
                </span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono block">DIAGNOSTIC FAULT:</span>
                  <span className="text-white font-medium">{selectedOutage.reason}</span>
                </div>

                <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded border border-slate-850">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>Restoration ETA:</span>
                  </div>
                  <span className="font-mono font-bold text-white">{selectedOutage.estRestorationTime}</span>
                </div>

                <div className="flex justify-between items-center text-slate-400">
                  <span>Affected Customers:</span>
                  <span className="font-mono text-white font-semibold">{selectedOutage.affectedCustomers} lines</span>
                </div>

                {selectedOutage.safetyNotice && (
                  <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10 space-y-1">
                    <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      SAFETY MANDATE
                    </span>
                    <p className="text-[10px] text-slate-300 leading-relaxed">{selectedOutage.safetyNotice}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <ShieldAlert className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-xs text-slate-400">No sector selected. Click on a map region to show active logs.</p>
            </div>
          )}

          <div className="border-t border-slate-850 pt-4 mt-6">
            <h4 className="text-[11px] font-bold text-white uppercase tracking-wider mb-2">Automated SMS Alert Service</h4>
            <p className="text-[10px] text-slate-400 leading-normal mb-3">
              Receive instant SMS/WhatsApp alerts 30 minutes before any scheduled maintenance in your area.
            </p>
            <button 
              onClick={() => addLog('Registered current user mobile for automated outage SMS alerts.')}
              className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-cyan-400 text-[11px] font-bold py-2 rounded-lg transition-all"
            >
              Subscribe for SMS & WhatsApp Alerts
            </button>
          </div>
        </div>

      </div>

      {/* Grid Fault Table details */}
      <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Outage Log Archives</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 text-slate-400">
                <th className="py-2.5 font-semibold">Sector Location</th>
                <th className="py-2.5 font-semibold">Classification</th>
                <th className="py-2.5 font-semibold">Root Cause</th>
                <th className="py-2.5 font-semibold">Impact Scale</th>
                <th className="py-2.5 font-semibold text-right">Resolution ETA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {outages.map((o) => (
                <tr key={o.id} className="hover:bg-slate-950/20">
                  <td className="py-3 font-semibold text-white">{o.sectorName}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                      o.status === 'Active' ? 'text-rose-400 bg-rose-950/20' :
                      o.status === 'Scheduled' ? 'text-amber-400 bg-amber-950/20' :
                      'text-emerald-400 bg-emerald-950/20'
                    }`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300 font-mono text-[11px]">{o.reason}</td>
                  <td className="py-3 text-slate-400">{o.affectedCustomers} Households</td>
                  <td className="py-3 text-right font-mono font-bold text-cyan-400">{o.estRestorationTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
