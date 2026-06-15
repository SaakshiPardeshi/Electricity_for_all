import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { Outage } from '../context/AppContext';
import { ShieldAlert, RefreshCw, Layers, AlertTriangle, Clock, MapPin } from 'lucide-react';
import { GoogleMap } from './GoogleMap';

export const Outages: React.FC = () => {
  const { outages, addLog, gpsCoordinates } = useApp();
  const [selectedOutage, setSelectedOutage] = useState<Outage | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [stateFilter, setStateFilter] = useState('All');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Filter computation
  const filteredOutages = outages.filter(o => {
    if (stateFilter !== 'All' && o.state !== stateFilter) return false;
    if (districtFilter !== 'All' && o.district !== districtFilter) return false;
    if (cityFilter !== 'All' && o.city !== cityFilter) return false;
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    return true;
  });

  const uniqueStates = Array.from(new Set(outages.map(o => o.state).filter(Boolean))) as string[];
  const uniqueDistricts = Array.from(new Set(outages.map(o => o.district).filter(Boolean))) as string[];
  const uniqueCities = Array.from(new Set(outages.map(o => o.city).filter(Boolean))) as string[];

  // Auto-select or sync selected outage
  useEffect(() => {
    if (filteredOutages.length > 0) {
      if (!selectedOutage || !filteredOutages.some(o => o.id === selectedOutage.id)) {
        setSelectedOutage(filteredOutages[0]);
      }
    } else {
      setSelectedOutage(null);
    }
  }, [stateFilter, districtFilter, cityFilter, statusFilter, outages]);

  const handleRefresh = () => {
    setRefreshing(true);
    addLog('Querying substation telemetry status...');
    setTimeout(() => {
      setRefreshing(false);
      addLog('Outage telemetry data updated.');
    }, 800);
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
            Hyperlocal electricity grid telemetry. Interactive map updates automatically.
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
        
        {/* Interactive Google Map Panel */}
        <div className="lg:col-span-2 glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-850 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Interactive Outage Grid Topology</span>
            </h3>
            <div className="flex gap-4 text-[10px] font-mono">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>Normal</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>Scheduled</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>Outage</span>
            </div>
          </div>

          {/* Region & Classification Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/40 p-3 rounded-lg border border-slate-850">
            <div className="space-y-1">
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">State</label>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="All">All States</option>
                {uniqueStates.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">District</label>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="All">All Districts</option>
                {uniqueDistricts.map(dt => (
                  <option key={dt} value={dt}>{dt}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">City</label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="All">All Cities</option>
                {uniqueCities.map(ct => (
                  <option key={ct} value={ct}>{ct}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* GoogleMap Picker Container */}
          <div className="relative w-full overflow-hidden rounded-lg border border-slate-850">
            <GoogleMap
              center={
                selectedOutage && selectedOutage.lat && selectedOutage.lng
                  ? { lat: selectedOutage.lat, lng: selectedOutage.lng }
                  : (gpsCoordinates || { lat: 22.6328, lng: 75.7792 })
              }
              zoom={14}
              markers={filteredOutages.map(o => ({
                id: o.id,
                position: { lat: o.lat || 22.6328, lng: o.lng || 75.7792 },
                label: o.sectorName,
                iconType: `outage-${o.status.toLowerCase()}` as any
              }))}
              routes={
                gpsCoordinates && selectedOutage && selectedOutage.lat && selectedOutage.lng ? [
                  {
                    start: gpsCoordinates,
                    end: { lat: selectedOutage.lat, lng: selectedOutage.lng }
                  }
                ] : []
              }
              onMarkerClick={(markerId) => {
                const matched = outages.find(o => o.id === markerId);
                if (matched) {
                  setSelectedOutage(matched);
                  addLog(`Selected map sector telemetry: ${matched.sectorName}`);
                }
              }}
              height="350px"
            />
            <div className="absolute bottom-2 left-2 text-[9px] text-slate-500 font-mono pointer-events-none z-10 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-850">
              * Click on any marker pin to inspect detailed grid logs.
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
              <p className="text-xs text-slate-400">No sector selected. Click on a map region or marker to show active logs.</p>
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
              {filteredOutages.map((o) => (
                <tr 
                  key={o.id} 
                  className={`hover:bg-slate-950/20 cursor-pointer ${selectedOutage?.id === o.id ? 'bg-slate-900/35' : ''}`}
                  onClick={() => setSelectedOutage(o)}
                >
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
              {filteredOutages.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-medium">
                    No outages reported matching the specified filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
