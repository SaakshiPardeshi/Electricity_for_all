import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Zap, AlertCircle, TrendingUp, CheckCircle, FileText, 
  ShoppingBag, ShieldAlert, Cpu, Users, Phone, MapPin, Award, Star 
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    user, bills, outages, logs, setActiveTab, 
    triggerMockOutage, location, gpsCoordinates, products 
  } = useApp();

  const unpaidBillsCount = bills.filter(b => b.status === 'Pending').length;

  // Simple Euclidean distance calculator for local resources
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const dLat = lat1 - lat2;
    const dLng = lng1 - lng2;
    return Math.sqrt(dLat * dLat + dLng * dLng) * 69; // ~69 miles per degree lat
  };

  const baseLat = gpsCoordinates?.lat || 22.6328549;
  const baseLng = gpsCoordinates?.lng || 75.7792879;

  // 1. Dynamic Electricians
  const localElectricians = [
    { name: 'Sunil Yadav', rating: 4.8, phone: '+91 98271 03948', lat: baseLat + 0.003, lng: baseLng - 0.002, cert: 'Certified Wireman License' },
    { name: 'Alok Sharma', rating: 4.9, phone: '+91 91104 88761', lat: baseLat - 0.004, lng: baseLng + 0.003, cert: 'Grade-A Electrical Contractor' },
    { name: 'Vikram Singh', rating: 4.7, phone: '+91 94073 22915', lat: baseLat + 0.005, lng: baseLng + 0.004, cert: 'Solar PV Grid Specialist' }
  ].map(e => ({
    ...e,
    distance: calculateDistance(baseLat, baseLng, e.lat, e.lng).toFixed(2)
  })).sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

  // 2. Dynamic Suppliers from products catalog
  const localSuppliers = Array.from(
    new Map(
      products.map((p, idx) => {
        const s = p.supplierInfo || {
          name: p.vendorName,
          rating: 4.5 + (idx % 5) * 0.1,
          distance: p.vendorDistanceMiles,
          lat: baseLat + (idx % 3 - 1) * 0.005,
          lng: baseLng + (idx % 3 - 1) * 0.005
        };
        return [s.name, s];
      })
    ).values()
  ).map(s => {
    const dist = calculateDistance(baseLat, baseLng, s.lat, s.lng);
    return {
      ...s,
      distance: dist.toFixed(2)
    };
  }).sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/30">Hyperlocal Portal</span>
          <h1 className="text-2xl font-bold mt-2 text-white">Welcome, {user?.name}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Account: <span className="font-mono text-cyan-300">{user?.accountNo}</span> • Locality: <span className="font-medium text-white">{location.colony || user?.locality}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={triggerMockOutage}
            className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5"
          >
            <Cpu className="w-3.5 h-3.5 text-orange-400" />
            Simulate Grid Fault
          </button>
        </div>
      </div>

      {/* Grid Peak Load Alert Banner (Saves manual data alerts - D8) */}
      <div className="bg-gradient-to-r from-amber-950/20 to-orange-950/15 border border-amber-500/20 p-4 rounded-xl flex items-start gap-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-xl pointer-events-none"></div>
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-amber-200">Summer Peak-Load Alert ({location.district} Region)</h4>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            Electricity supply in <span className="font-medium text-white">{location.colony || location.city} ({location.pincode || '452010'})</span> may experience minor voltage drops between 02:00 PM and 04:30 PM due to cooling load peaks. We suggest deferring non-essential operations (water pumps, high-watt heaters) to safeguard local transformer health in <span className="font-medium text-white">{location.city}, {location.state}</span>.
          </p>
        </div>
      </div>

      {/* Real-time Grid Telemetry & Account Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Grid Frequency</span>
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse-glow shadow-emerald-glow"></div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-mono font-bold text-white">50.02 <span className="text-sm text-slate-400 font-normal">Hz</span></h3>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">Telemetry: Normal Range</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Meter Connection</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white">230.8 <span className="text-sm text-slate-400 font-normal">V</span></h3>
            <p className="text-[10px] text-slate-500 mt-1">Registered: {user?.meterNo}</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Active Load</span>
            <TrendingUp className="w-4 h-4 text-orange-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-mono font-bold text-white">2.34 <span className="text-sm text-slate-400 font-normal">kW</span></h3>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">Limit: {user?.loadLimitKw} kW max</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Pending Invoices</span>
            <FileText className={`w-4 h-4 ${unpaidBillsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white">{unpaidBillsCount} <span className="text-xs font-normal text-slate-400">Bills</span></h3>
            <p 
              onClick={() => setActiveTab('billing')}
              className="text-[10px] text-cyan-400 mt-1 hover:underline cursor-pointer flex items-center gap-0.5"
            >
              {unpaidBillsCount > 0 ? 'Pay Outstanding balance' : 'View invoices'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Telemetry Logs Ticker + Status summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Live Area Operational Status */}
        <div className="lg:col-span-2 glass-card p-6 rounded-xl space-y-4 border border-slate-850">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-cyan-400" />
            Hyperlocal Telemetry Feed
          </h2>
          <div className="border border-slate-850 rounded-lg overflow-hidden divide-y divide-slate-850 bg-slate-950/40">
            {outages.map((outage) => (
              <div key={outage.id} className="p-4 flex items-start justify-between gap-4 hover:bg-slate-900/25 transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white">{outage.sectorName}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      outage.status === 'Active' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                      outage.status === 'Scheduled' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {outage.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">{outage.reason}</p>
                  {outage.safetyNotice && (
                    <div className="mt-2 text-[10px] text-amber-300 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/30 flex gap-1 items-start">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{outage.safetyNotice}</span>
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-mono text-slate-400 block">Restoration:</span>
                  <span className="text-xs font-semibold font-mono text-cyan-400">{outage.estRestorationTime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Column: Real-time Synchronized Audit Logs */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 flex flex-col justify-between h-[340px]">
          <div>
            <h2 className="text-base font-bold text-white flex items-center justify-between">
              <span>Operations Log</span>
              <span className="text-[10px] bg-slate-900 border border-slate-800 text-cyan-400 font-mono px-2 py-0.5 rounded animate-pulse-glow">
                AUTO-SYNCED
              </span>
            </h2>
            <p className="text-[10px] text-slate-400 mt-1">Real-time audit log preventing manual data entry errors.</p>
          </div>
          
          <div className="mt-4 flex-1 overflow-y-auto border border-slate-850 bg-slate-950/60 rounded-lg p-3 font-mono text-[10px] text-slate-300 space-y-2.5">
            {logs.map((log, index) => (
              <div key={index} className="leading-relaxed border-l border-slate-800 pl-1.5">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hyperlocal Network Desk (Nearby Suppliers & Electricians) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Electricians */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <Users className="w-5 h-5 text-orange-400" />
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Nearby Certified Electricians</h2>
              <p className="text-[10px] text-slate-400">Closest grid operators to {location.colony || location.city}</p>
            </div>
          </div>
          <div className="space-y-3">
            {localElectricians.map((e, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-950/40 rounded-lg border border-slate-900 hover:border-slate-800 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-white">{e.name}</span>
                    <span className="text-[9px] text-slate-500 font-medium">({e.distance} miles away)</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-orange-400 flex items-center gap-0.5"><Star className="w-3 h-3 fill-orange-400" /> {e.rating}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400 flex items-center gap-0.5"><Award className="w-3 h-3 text-cyan-400" /> {e.cert}</span>
                  </div>
                </div>
                <a 
                  href={`tel:${e.phone}`}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-400 p-2 rounded-lg text-xs transition-all flex items-center justify-center gap-1"
                  title="Call Technician"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Call</span>
                </a>
              </div>
            ))}
          </div>
          <button
            onClick={() => setActiveTab('complaints')}
            className="w-full bg-orange-950/20 hover:bg-orange-950/40 border border-orange-800/30 text-orange-400 text-xs font-bold py-2 rounded-lg transition-all"
          >
            Request Official Dispatched Crew
          </button>
        </div>

        {/* Card 2: Suppliers */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
            <ShoppingBag className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Nearby Supply Arena Warehouses</h2>
              <p className="text-[10px] text-slate-400">Hyperlocal depots with 10-minute instant dispatch</p>
            </div>
          </div>
          <div className="space-y-3">
            {localSuppliers.map((s, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-950/40 rounded-lg border border-slate-900 hover:border-slate-800 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-white">{s.name}</span>
                    <span className="text-[9px] text-slate-500 font-medium">({s.distance} miles away)</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-orange-400 flex items-center gap-0.5"><Star className="w-3 h-3 fill-orange-400" /> {s.rating}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400 flex items-center gap-0.5"><MapPin className="w-3 h-3 text-cyan-400" /> Stock Available</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 p-2 rounded-lg text-xs transition-all flex items-center justify-center font-bold"
                >
                  Browse Catalog
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={() => setActiveTab('marketplace')}
            className="w-full bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-800/30 text-emerald-400 text-xs font-bold py-2 rounded-lg transition-all"
          >
            Negotiate Bulk Orders
          </button>
        </div>
      </div>

      {/* Navigation Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button 
          onClick={() => setActiveTab('billing')}
          className="glass-card p-5 rounded-xl border border-slate-850 hover:border-cyan-500/20 hover:shadow-cyan-glow text-left transition-all hover:scale-[1.015] group"
        >
          <Zap className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform mb-3" />
          <h3 className="text-sm font-semibold text-white">Bill Payment</h3>
          <p className="text-[10px] text-slate-400 mt-1">Instant payments & invoices</p>
        </button>

        <button 
          onClick={() => setActiveTab('outages')}
          className="glass-card p-5 rounded-xl border border-slate-850 hover:border-rose-500/20 hover:shadow-rose-glow text-left transition-all hover:scale-[1.015] group"
        >
          <ShieldAlert className="w-5 h-5 text-rose-400 group-hover:scale-110 transition-transform mb-3" />
          <h3 className="text-sm font-semibold text-white">Outage Map</h3>
          <p className="text-[10px] text-slate-400 mt-1">Live sectors telemetries</p>
        </button>

        <button 
          onClick={() => setActiveTab('complaints')}
          className="glass-card p-5 rounded-xl border border-slate-850 hover:border-orange-500/20 hover:shadow-orange-glow text-left transition-all hover:scale-[1.015] group"
        >
          <AlertCircle className="w-5 h-5 text-orange-400 group-hover:scale-110 transition-transform mb-3" />
          <h3 className="text-sm font-semibold text-white">Register Complaint</h3>
          <p className="text-[10px] text-slate-400 mt-1">Live SLA & GPS dispatched crews</p>
        </button>

        <button 
          onClick={() => setActiveTab('marketplace')}
          className="glass-card p-5 rounded-xl border border-slate-850 hover:border-emerald-500/20 hover:shadow-emerald-glow text-left transition-all hover:scale-[1.015] group"
        >
          <ShoppingBag className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform mb-3" />
          <h3 className="text-sm font-semibold text-white">Supply Arena</h3>
          <p className="text-[10px] text-slate-400 mt-1">10-minute delivery marketplace</p>
        </button>
      </div>
    </div>
  );
};
