import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Cpu, RefreshCw, BarChart2, ShieldCheck, Hammer } from 'lucide-react';

export const Operations: React.FC = () => {
  const { logs, addLog } = useApp();
  const [syncing, setSyncing] = useState(false);

  // Mock inventories
  const [inventory, setInventory] = useState([
    { item: '100kVA Distribution Transformer', stock: 12, minLimit: 5, unit: 'units' },
    { item: 'Secure Single-Phase Smart Meter', stock: 85, minLimit: 20, unit: 'units' },
    { item: '11kV Feeder Circuit Breakers', stock: 4, minLimit: 2, unit: 'units' },
    { item: 'Finolex 2.5sqmm Core Copper Wire', stock: 240, minLimit: 50, unit: 'coils' },
    { item: 'Electrician Insulated Gloves 11kV', stock: 65, minLimit: 15, unit: 'pairs' }
  ]);

  const handleSyncInventory = () => {
    setSyncing(true);
    addLog('Triggering real-time inventory scan from warehouse RFID relays...');
    
    setTimeout(() => {
      setSyncing(false);
      // Randomly adjust stocks slightly to show "syncing" behavior
      setInventory(prev => prev.map(inv => ({
        ...inv,
        stock: inv.stock + Math.floor(Math.random() * 3) - 1
      })));
      addLog('Warehouse RFID synchronization completed. No discrepancies found.');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            Grid Operations & Telemetry Control
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Internal console monitoring inventory levels, field squad dispatch queues, and system audit telemetries.
          </p>
        </div>
        <button 
          onClick={handleSyncInventory}
          className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-cyan-400 font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-1.5 transition-all"
          disabled={syncing}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          Sync Hardware
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Warehouse Inventory levels */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <BarChart2 className="w-4.5 h-4.5 text-cyan-400" />
            Automatic Inventory Audit
          </h3>
          <p className="text-[10px] text-slate-400 leading-normal">
            Real-time synchronization prevents delays in dispatching parts to field engineers.
          </p>
          
          <div className="space-y-3.5 pt-2">
            {inventory.map((inv, idx) => {
              const isLow = inv.stock <= inv.minLimit;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300 truncate max-w-[200px]">{inv.item}</span>
                    <span className={`font-mono font-bold ${isLow ? 'text-rose-400' : 'text-white'}`}>
                      {inv.stock} {inv.unit}
                    </span>
                  </div>
                  {/* Progress stock limit */}
                  <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden border border-slate-850">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isLow ? 'bg-rose-500' : 'bg-cyan-500'}`}
                      style={{ width: `${Math.min(100, (inv.stock / (inv.minLimit * 3)) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Field maintenance crew tracker */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Hammer className="w-4.5 h-4.5 text-cyan-400" />
            Maintenance Crews Status
          </h3>
          
          <div className="space-y-3">
            {[
              { name: 'Squad Crew Alpha', area: 'Vijay Nagar sector 4', status: 'On-site Repair', statusStyle: 'text-rose-400 bg-rose-950/20' },
              { name: 'Squad Crew Beta', area: 'Palasia substation', status: 'Standby / Patrol', statusStyle: 'text-emerald-400 bg-emerald-950/20' },
              { name: 'Squad Crew Gamma', area: 'Rajendra Nagar sector 1', status: 'Standby / Patrol', statusStyle: 'text-emerald-400 bg-emerald-950/20' },
              { name: 'Squad Crew Delta', area: 'Annapurna sector', status: 'Substation Audit', statusStyle: 'text-cyan-400 bg-cyan-950/20' },
            ].map((crew, idx) => (
              <div key={idx} className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 flex justify-between items-center gap-2">
                <div className="text-xs">
                  <h4 className="font-bold text-white">{crew.name}</h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{crew.area}</p>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold ${crew.statusStyle}`}>
                  {crew.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Audit event streams ticker */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-cyan-400" />
              Automated Operations Log
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">Logs are updated instantly via grid telemetry feeds.</p>
          </div>

          <div className="flex-1 overflow-y-auto max-h-56 mt-4 border border-slate-850 bg-slate-950/60 rounded-lg p-3 font-mono text-[9px] text-slate-300 space-y-2">
            {logs.map((log, index) => (
              <div key={index} className="leading-relaxed border-l border-slate-850 pl-1.5">
                {log}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
