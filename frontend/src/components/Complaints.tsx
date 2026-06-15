import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Complaint } from '../context/AppContext';
import { AlertOctagon, Send, ShieldAlert, CheckCircle2, Phone, MapPin, Navigation } from 'lucide-react';

export const Complaints: React.FC = () => {
  const { complaints, addComplaint, triggerEmergency, addLog } = useApp();
  
  // Form States
  const [category, setCategory] = useState<Complaint['category']>('Outage');
  const [description, setDescription] = useState('');
  const [customCategoryText, setCustomCategoryText] = useState('');
  
  // Emergency Form States
  const [hazardType, setHazardType] = useState('Fallen Electric Wire');
  const [emgDesc, setEmgDesc] = useState('');
  const [customHazardText, setCustomHazardText] = useState('');
  
  const [showEmgBanner, setShowEmgBanner] = useState(false);
  const [activeTab, setActiveTab] = useState<'normal' | 'emergency'>('normal');

  const handleSubmitComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    
    const finalDetails = category === 'Others' ? customCategoryText : undefined;
    addComplaint(category, description, finalDetails);
    
    setDescription('');
    setCustomCategoryText('');
    addLog(`Standard ticket logged under category: ${category}.`);
  };

  const handleSubmitEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emgDesc.trim()) return;
    
    const finalHazard = hazardType === 'Others' ? `Others: ${customHazardText}` : hazardType;
    triggerEmergency(finalHazard, emgDesc);
    
    setEmgDesc('');
    setCustomHazardText('');
    setShowEmgBanner(true);
  };

  // Helper to draw status step styles
  const getStepStatusStyle = (currentStatus: string, step: string) => {
    const statuses = ['Acknowledged', 'Callback', 'Dispatched', 'Arrived', 'Resolved'];
    const currentIndex = statuses.indexOf(currentStatus);
    const stepIndex = statuses.indexOf(step);

    if (currentIndex >= stepIndex) {
      if (currentStatus === 'Resolved') return 'text-emerald-400 border-emerald-500 bg-emerald-950/40';
      return 'text-cyan-400 border-cyan-500 bg-cyan-950/40';
    }
    return 'text-slate-500 border-slate-800 bg-slate-900/60';
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-orange-400" />
            SLA Complaint Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Log grid defects or report electrical hazards. Live ticket timelines monitor service level targets.
          </p>
        </div>
      </div>

      {showEmgBanner && (
        <div className="bg-rose-950/40 border-2 border-rose-500 text-rose-200 p-5 rounded-xl space-y-3 relative overflow-hidden animate-pulse-glow-rose shadow-rose-glow">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base text-rose-300">CRITICAL SAFETY INSTRUCTIONS ACTIVE</h3>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                Emergency crews have been dispatched to your locality. 
              </p>
              <ul className="text-xs list-disc list-inside text-rose-300 font-semibold mt-2.5 space-y-1">
                <li>STAY AT LEAST 10 METERS (30 FEET) AWAY FROM FALLEN WIRES.</li>
                <li>Do not attempt to touch or move any poles, wires, or sparking transformers.</li>
                <li>Keep children and pets safely indoors until squad confirms grid isolations.</li>
                <li>In case of fires, do NOT spray water. Maintain safe distance.</li>
              </ul>
            </div>
          </div>
          <button 
            onClick={() => setShowEmgBanner(false)}
            className="text-[10px] bg-rose-900 border border-rose-700 text-white px-2.5 py-1 rounded hover:bg-rose-800 transition-all font-bold"
          >
            Acknowledge Hazard Warning
          </button>
        </div>
      )}

      {/* Main Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Forms */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-5">
          {/* Form switchers */}
          <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setActiveTab('normal')}
              className={`py-2 text-xs font-semibold rounded transition-all ${activeTab === 'normal' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
            >
              Standard Ticket
            </button>
            <button
              onClick={() => setActiveTab('emergency')}
              className={`py-2 text-xs font-semibold rounded transition-all ${activeTab === 'emergency' ? 'bg-rose-500 text-grid-dark font-bold' : 'text-slate-400 hover:text-white'}`}
            >
              ⚠️ Emergency (Critical)
            </button>
          </div>

          {activeTab === 'normal' ? (
            <form onSubmit={handleSubmitComplaint} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Issue Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Complaint['category'])}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Outage">Power Outage / Blackout</option>
                  <option value="Voltage">Voltage Fluctuations (High/Low)</option>
                  <option value="Meter">Smart Meter Failure / Display Fault</option>
                  <option value="Billing">Billing Calculation Discrepancy</option>
                  <option value="Others">Others (Write Category details below)</option>
                </select>
              </div>

              {category === 'Others' && (
                <div className="animate-float">
                  <label className="block text-cyan-400 mb-1">Specify Custom Category</label>
                  <input 
                    type="text" 
                    value={customCategoryText}
                    onChange={(e) => setCustomCategoryText(e.target.value)}
                    placeholder="e.g. Phase line sparking, Cable cut by trees..."
                    className="w-full bg-slate-900 border border-cyan-500/30 rounded-lg p-2 text-white focus:outline-none focus:border-cyan-500 font-sans"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1">Detail Description</label>
                <textarea 
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the grid fault, meter reading, or billing issue in detail..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850 space-y-1.5 text-[10px] text-slate-500">
                <p className="font-semibold text-slate-400">SLA Service Targets:</p>
                <p>• Callback Validation: Within 10 minutes</p>
                <p>• Crew Dispatch: Immediate upon confirmation</p>
                <p>• Field Service Arrival: Within 60 minutes</p>
              </div>

              <button 
                type="submit"
                className="w-full bg-cyan-500 text-grid-dark font-semibold py-3 rounded-lg hover:bg-cyan-400 transition-all flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                Submit Complaint
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmitEmergency} className="space-y-4 text-xs">
              <div>
                <label className="block text-rose-400 mb-1 font-bold">Critical Hazard Type</label>
                <select 
                  value={hazardType}
                  onChange={(e) => setHazardType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="Fallen Electric Wire">Fallen High-Voltage Wire</option>
                  <option value="Transformer Fire">Transformer Explosion / Fire</option>
                  <option value="Electric Sparks">Heavy Sparking on Pole</option>
                  <option value="Electrical Accident">Public Shock Hazard / Substation Intrusion</option>
                  <option value="Others">Others (Specify Custom Hazard below)</option>
                </select>
              </div>

              {hazardType === 'Others' && (
                <div className="animate-float">
                  <label className="block text-rose-400 mb-1">Specify Custom Hazard</label>
                  <input 
                    type="text" 
                    value={customHazardText}
                    onChange={(e) => setCustomHazardText(e.target.value)}
                    placeholder="e.g. Waterlogging near distribution panel..."
                    className="w-full bg-slate-900 border border-rose-500/30 rounded-lg p-2 text-white focus:outline-none focus:border-rose-500"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1">Incident Landmark / Details</label>
                <textarea 
                  rows={4}
                  value={emgDesc}
                  onChange={(e) => setEmgDesc(e.target.value)}
                  placeholder="Provide exact coordinates or nearby landmarks for fast emergency dispatch..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="bg-rose-500/5 p-3 rounded-lg border border-rose-500/10 space-y-1 text-[10px] text-rose-300/80">
                <p className="font-bold text-rose-400 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  EMERGENCY DISPATCH PROTOCOL:
                </p>
                <p>• Immediately signals regional isolator relays to trip affected grid sector.</p>
                <p>• Emergency Response Squad dispatched with high priority.</p>
              </div>

              <button 
                type="submit"
                className="w-full bg-rose-500 text-white font-bold py-3 rounded-lg hover:bg-rose-400 transition-all flex items-center justify-center gap-1.5 shadow-rose-glow"
              >
                <ShieldAlert className="w-4 h-4" />
                Dispatch Emergency Squad
              </button>
            </form>
          )}
        </div>

        {/* Right Side: Active Tickets Timeline & GPS Trackers */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Registered Complaint SLA Tracking</h2>
          
          {complaints.length === 0 ? (
            <div className="glass-card p-8 rounded-xl border border-slate-850 text-center flex flex-col items-center justify-center min-h-[300px]">
              <CheckCircle2 className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-xs text-slate-400">No open complaints logged.</p>
              <p className="text-[10px] text-slate-500 mt-1">Standard complaints will appear with real-time technicians mapping.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map((c) => (
                <div key={c.id} className="glass-card p-5 rounded-xl border border-slate-850 space-y-5">
                  {/* Title Area */}
                  <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white font-mono text-sm">{c.id}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                          c.priority === 'Critical' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse' :
                          c.priority === 'High' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                          'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        }`}>
                          {c.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">{c.description}</p>
                      {c.customDetails && (
                        <p className="text-[10px] text-cyan-400 font-mono mt-1">Category Details: {c.customDetails}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-slate-500 block font-mono">Created at {c.createdAt}</span>
                      <span className="text-xs font-semibold text-white">{c.status}</span>
                    </div>
                  </div>

                  {/* Dynamic Steps Timeline */}
                  <div className="grid grid-cols-5 gap-1.5 text-center relative pt-1">
                    <span className="absolute left-[10%] right-[10%] top-4 h-0.5 bg-slate-850 pointer-events-none -z-10"></span>
                    
                    {['Acknowledged', 'Callback', 'Dispatched', 'Arrived', 'Resolved'].map((step, idx) => (
                      <div key={idx} className="flex flex-col items-center space-y-1">
                        <div className={`w-6 h-6 rounded-full border-2 text-[10px] flex items-center justify-center font-bold z-10 ${getStepStatusStyle(c.status, step)}`}>
                          {idx + 1}
                        </div>
                        <span className="text-[9px] font-medium text-slate-400 hidden md:block">{step}</span>
                      </div>
                    ))}
                  </div>

                  {/* Technician Profile + GPS Mini Map Grid */}
                  {c.status !== 'Resolved' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-850">
                      
                      {/* Crew Profile card */}
                      <div className="space-y-3.5 text-xs flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-mono block">Assigned Crew:</span>
                          <div className="flex items-center gap-2.5 mt-1">
                            <div className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center text-slate-300 font-semibold border border-slate-750">
                              {c.technicianName?.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-sm">{c.technicianName}</h4>
                              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Phone className="w-3 h-3 text-cyan-400" />
                                {c.technicianPhone}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px] border-t border-slate-900 pt-2.5">
                          <div>
                            <span className="text-slate-500 font-mono block">CALLBACK SLA:</span>
                            <span className="font-bold text-white font-mono">
                              {c.slaCallbackMinutesRemaining > 0 ? `${c.slaCallbackMinutesRemaining} mins` : 'Completed ✓'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 font-mono block">ARRIVAL SLA:</span>
                            <span className="font-bold text-white font-mono">
                              {c.slaArrivalMinutesRemaining > 0 ? `~${c.slaArrivalMinutesRemaining} mins` : 'Arrived ✓'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* GPS tracker Map simulation */}
                      <div className="relative w-full h-32 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden">
                        {/* Grid line grid */}
                        <div className="absolute inset-0 bg-grid-lines opacity-10"></div>
                        
                        {/* Target Landmark customer */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                          <MapPin className="w-4 h-4 text-cyan-400 animate-pulse" />
                          <span className="text-[8px] text-cyan-400 bg-cyan-950/80 px-1 rounded border border-cyan-800/30 font-bold mt-0.5">SITE</span>
                        </div>

                        {/* Dispatch Worker GPS coordinate */}
                        {c.technicianLocation && (
                          <div 
                            className="absolute flex flex-col items-center transition-all duration-1000"
                            style={{
                              top: `${40 + (c.technicianLocation.lat - 22.63) * 500}%`,
                              left: `${45 + (c.technicianLocation.lng - 75.78) * 500}%`
                            }}
                          >
                            <Navigation className="w-4.5 h-4.5 text-orange-400 fill-orange-400/25 rotate-45" />
                            <span className="text-[7px] text-orange-400 bg-orange-950/80 px-1 rounded border border-orange-850 font-bold mt-0.5 font-mono">CREW</span>
                          </div>
                        )}
                        <div className="absolute bottom-1 right-1.5 text-[8px] font-mono text-slate-500 uppercase">
                          GPS Live Feed
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
