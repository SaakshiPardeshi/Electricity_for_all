import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FileUp, ShieldCheck, HelpCircle, Loader2, Sparkles, Building, Home, CheckCircle2 } from 'lucide-react';

export const Connections: React.FC = () => {
  const { addLog } = useApp();
  const [appType, setAppType] = useState<'new' | 'load'>('new');
  const [category, setCategory] = useState('Domestic');
  const [loadKw, setLoadKw] = useState('8');
  
  // Document status
  const [aadhaarStatus, setAadhaarStatus] = useState<'empty' | 'scanning' | 'verified'>('empty');
  
  const [deedStatus, setDeedStatus] = useState<'empty' | 'scanning' | 'verified'>('empty');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const simulateDocScan = (docType: 'aadhaar' | 'deed') => {
    if (docType === 'aadhaar') {
      setAadhaarStatus('scanning');
      addLog('Uploading Aadhaar identity documentation. OCR Scanner active...');
      setTimeout(() => {
        setAadhaarStatus('verified');
        addLog('AI document scanner completed: Aadhaar verified. Name matches account profile.');
      }, 2000);
    } else {
      setDeedStatus('scanning');
      addLog('Uploading Ownership Deed documentation...');
      setTimeout(() => {
        setDeedStatus('verified');
        addLog('AI document scanner completed: Ownership Deed matches local indexing archives.');
      }, 2500);
    }
  };

  const handleSubmitApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (aadhaarStatus !== 'verified' || deedStatus !== 'verified') {
      alert('Please upload and verify all mandatory documents before submission.');
      return;
    }
    
    setIsSubmitting(true);
    addLog(`Submitting digitized ${appType === 'new' ? 'New Connection' : 'Load Enhancement'} request. Initializing automated verification...`);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      addLog(`Application approved. Connection setup schedule queued. Work Order generated.`);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-cyan-400" />
            Digitized Grid Connection Portal
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Apply online for new connection drops or load upgrades. Paperless verification completes in minutes.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Forms */}
        <div className="lg:col-span-2 glass-card p-6 rounded-xl border border-slate-850">
          {isSuccess ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-500/10 border-2 border-emerald-500 rounded-full flex items-center justify-center animate-pulse-glow shadow-emerald-glow">
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Application Approved Instantly!</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
                  Your digitized application and credentials have been verified by our AI document pipeline. A field crew dispatcher will visit for meter deployment within 48 hours.
                </p>
              </div>
              <button 
                onClick={() => { setIsSuccess(false); setAadhaarStatus('empty'); setDeedStatus('empty'); }}
                className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold px-5 py-2.5 rounded-lg text-xs"
              >
                Apply for another service
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitApp} className="space-y-5 text-xs">
              
              {/* Type Switcher */}
              <div>
                <label className="block text-slate-400 mb-1.5 font-medium">Application Category</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAppType('new')}
                    className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${appType === 'new' ? 'bg-cyan-950/20 border-cyan-500 glow-border-cyan' : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white'}`}
                  >
                    <Home className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-bold text-white">New Connection Drop</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Deploy meter drop at new coordinates.</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAppType('load')}
                    className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${appType === 'load' ? 'bg-cyan-950/20 border-cyan-500 glow-border-cyan' : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white'}`}
                  >
                    <Sparkles className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="font-bold text-white">Load Upgrade</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Increase active kW limit on current meter.</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Grid Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Load Classification</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Domestic">Domestic Residential (230V Single-phase)</option>
                    <option value="Commercial">Commercial Shop/Office (415V Three-phase)</option>
                    <option value="Industrial">Industrial Factory/Heavy Grid (11kV / 33kV)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Requested Capacity (kW)</label>
                  <input 
                    type="number"
                    value={loadKw}
                    onChange={(e) => setLoadKw(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-sm"
                  />
                </div>
              </div>

              {/* File upload simulations */}
              <div className="space-y-3">
                <label className="block text-slate-400 mb-1 font-medium">Mandatory Verification Paperwork</label>
                
                {/* Aadhaar Upload box */}
                <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
                      <FileUp className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Identity Proof (Aadhaar Card)</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Upload Aadhaar card front/back PDF</p>
                    </div>
                  </div>
                  
                  {aadhaarStatus === 'empty' && (
                    <button 
                      type="button" 
                      onClick={() => simulateDocScan('aadhaar')}
                      className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold px-3 py-1.5 rounded-lg text-[10px]"
                    >
                      Choose & Scan
                    </button>
                  )}

                  {aadhaarStatus === 'scanning' && (
                    <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-[10px]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Scanning API...
                    </div>
                  )}

                  {aadhaarStatus === 'verified' && (
                    <span className="flex items-center gap-1 text-emerald-400 text-[10px] bg-emerald-950/20 px-2 py-1 rounded border border-emerald-800/35 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified ✓
                    </span>
                  )}
                </div>

                {/* Deed Upload box */}
                <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-800 rounded-lg text-slate-400">
                      <FileUp className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Address Proof (Property Deed/Tax Invoice)</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Upload deed document indicating ownership registry</p>
                    </div>
                  </div>

                  {deedStatus === 'empty' && (
                    <button 
                      type="button" 
                      onClick={() => simulateDocScan('deed')}
                      className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold px-3 py-1.5 rounded-lg text-[10px]"
                    >
                      Choose & Scan
                    </button>
                  )}

                  {deedStatus === 'scanning' && (
                    <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-[10px]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      OCR Scanning...
                    </div>
                  )}

                  {deedStatus === 'verified' && (
                    <span className="flex items-center gap-1 text-emerald-400 text-[10px] bg-emerald-950/20 px-2 py-1 rounded border border-emerald-800/35 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified ✓
                    </span>
                  )}
                </div>
              </div>

              {/* Submit CTA */}
              <button 
                type="submit"
                className="w-full bg-cyan-500 text-grid-dark font-bold py-3.5 rounded-lg hover:bg-cyan-400 transition-all flex items-center justify-center gap-1.5"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-grid-dark border-t-transparent rounded-full animate-spin"></span>
                    Processing AI Verification...
                  </>
                ) : (
                  'Submit Application & Issue Work Order'
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right Info pane */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            Digitization Benefits
          </h3>
          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              In compliance with **Indore Smart Grid Regulatory Mandate 2026**, physical connection desk visits have been completely deprecated.
            </p>
            <p>
              <strong>1. Fast deployment:</strong> Automated verification eliminates manual processing times, reducing installation cycles from 15 days to under 48 hours.
            </p>
            <p>
              <strong>2. Transparency:</strong> Watch work-order status and field squad assignments in real-time right from your portal dashboard.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
