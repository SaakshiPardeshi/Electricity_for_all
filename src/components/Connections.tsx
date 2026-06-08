import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FileUp, ShieldCheck, HelpCircle, Loader2, Sparkles, Building, Home, CheckCircle2, Camera, Trash2, X } from 'lucide-react';

export const Connections: React.FC = () => {
  const { addLog } = useApp();
  const [appType, setAppType] = useState<'new' | 'load'>('new');
  const [category, setCategory] = useState('Domestic');
  const [loadKw, setLoadKw] = useState('8');
  
  // Document states (8)
  const [aadhaarStatus, setAadhaarStatus] = useState<'empty' | 'scanning' | 'verified'>('empty');
  const [aadhaarPreview, setAadhaarPreview] = useState<string | null>(null);
  const [aadhaarFileName, setAadhaarFileName] = useState('');
  
  const [deedStatus, setDeedStatus] = useState<'empty' | 'scanning' | 'verified'>('empty');
  const [deedPreview, setDeedPreview] = useState<string | null>(null);
  const [deedFileName, setDeedFileName] = useState('');

  // Camera simulation
  const [cameraTarget, setCameraTarget] = useState<'aadhaar' | 'deed' | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // File picker handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'aadhaar' | 'deed') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (target === 'aadhaar') {
      setAadhaarStatus('scanning');
      setAadhaarFileName(file.name);
      addLog(`Uploading identity file: ${file.name}. Initializing OCR scanner...`);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAadhaarPreview(reader.result as string);
        setTimeout(() => {
          setAadhaarStatus('verified');
          addLog(`AI verification success for ${file.name}. Identity card matches.`);
        }, 1500);
      };
      reader.readAsDataURL(file);
    } else {
      setDeedStatus('scanning');
      setDeedFileName(file.name);
      addLog(`Uploading property file: ${file.name}. Running AI deed checks...`);

      const reader = new FileReader();
      reader.onloadend = () => {
        setDeedPreview(reader.result as string);
        setTimeout(() => {
          setDeedStatus('verified');
          addLog(`AI verification success for ${file.name}. Land registry registry matches user.`);
        }, 1800);
      };
      reader.readAsDataURL(file);
    }
  };

  // Camera scanner trigger
  const handleOpenCamera = (target: 'aadhaar' | 'deed') => {
    setCameraTarget(target);
    setCameraActive(true);
  };

  const handleCaptureSnapshot = () => {
    if (!cameraTarget) return;
    setCameraActive(false);

    // Mock captures
    const mockImage = cameraTarget === 'aadhaar'
      ? 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="90" height="60" x="5" y="20" rx="4" fill="%231e293b" stroke="%23cbd5e1" stroke-width="2"/%3E%3Ccircle cx="25" cy="50" r="12" fill="%23475569"/%3E%3Crect width="40" height="6" x="45" y="40" fill="%2364748b"/%3E%3Crect width="30" height="6" x="45" y="52" fill="%2364748b"/%3E%3C/svg%3E'
      : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="80" height="80" x="10" y="10" rx="3" fill="%23ffffff" stroke="%23475569" stroke-width="2"/%3E%3Cline x1="20" y1="30" x2="80" y2="30" stroke="%23cbd5e1" stroke-width="2"/%3E%3Cline x1="20" y1="50" x2="80" y2="50" stroke="%23cbd5e1" stroke-width="2"/%3E%3Cline x1="20" y1="70" x2="60" y2="70" stroke="%23cbd5e1" stroke-width="2"/%3E%3C/svg%3E';

    if (cameraTarget === 'aadhaar') {
      setAadhaarStatus('scanning');
      setAadhaarFileName('Camera_Snapshot_Aadhaar.jpg');
      setAadhaarPreview(mockImage);
      addLog('Camera photo snapshot acquired. Running OCR verification...');
      setTimeout(() => {
        setAadhaarStatus('verified');
        addLog('AI verification completed for camera snapshot: Aadhaar verified.');
      }, 1500);
    } else {
      setDeedStatus('scanning');
      setDeedFileName('Camera_Snapshot_Deed.jpg');
      setDeedPreview(mockImage);
      addLog('Camera photo snapshot acquired. Running property registry verification...');
      setTimeout(() => {
        setDeedStatus('verified');
        addLog('AI verification completed for camera snapshot: Property deed verified.');
      }, 1800);
    }
    setCameraTarget(null);
  };

  const handleRemoveFile = (target: 'aadhaar' | 'deed') => {
    if (target === 'aadhaar') {
      setAadhaarStatus('empty');
      setAadhaarPreview(null);
      setAadhaarFileName('');
      addLog('Aadhaar document removed.');
    } else {
      setDeedStatus('empty');
      setDeedPreview(null);
      setDeedFileName('');
      addLog('Deed document removed.');
    }
  };

  const handleSubmitApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (aadhaarStatus !== 'verified' || deedStatus !== 'verified') {
      alert('Please upload/scan and verify all mandatory documents before submission.');
      return;
    }
    
    setIsSubmitting(true);
    addLog(`Submitting digitized connection request. Load: ${loadKw} kW. Category: ${category}`);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      addLog(`Application connection work order registered successfully. Details: ${loadKw} kW.`);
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
            Apply online for new connection drops or load upgrades. Choose files, drag-and-drop, or capture snaps.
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
                  Your digitized connection paperwork has been verified by our AI scan pipelines. A field engineer team will deploy your smart meter drop within 48 hours.
                </p>
              </div>
              <button 
                onClick={() => { setIsSuccess(false); setAadhaarStatus('empty'); setDeedStatus('empty'); setAadhaarPreview(null); setDeedPreview(null); }}
                className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold px-5 py-2.5 rounded-lg text-xs"
              >
                Apply for another connection drop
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

              {/* Uploader files previews triggers (8) */}
              <div className="space-y-4">
                <label className="block text-slate-400 mb-1 font-medium">Mandatory Verification Paperwork</label>
                
                {/* Aadhaar card uploader */}
                <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-800 rounded-lg text-slate-400 shrink-0">
                        <FileUp className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-white">Identity Proof (Aadhaar Card)</h4>
                        <p className="text-[10px] text-slate-500">Support PDF, JPG, PNG, JPEG formats.</p>
                      </div>
                    </div>
                    
                    {aadhaarStatus === 'empty' && (
                      <div className="flex gap-1.5">
                        <label className="bg-slate-800 hover:bg-slate-755 text-slate-300 font-bold px-3 py-1.5 rounded text-[10px] cursor-pointer">
                          Upload File
                          <input 
                            type="file" 
                            accept="image/*,application/pdf" 
                            className="hidden"
                            onChange={(e) => handleFileChange(e, 'aadhaar')}
                          />
                        </label>
                        <button 
                          type="button" 
                          onClick={() => handleOpenCamera('aadhaar')}
                          className="bg-slate-800 hover:bg-slate-755 text-slate-300 font-bold px-2 py-1.5 rounded text-[10px] flex items-center gap-1"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Snap
                        </button>
                      </div>
                    )}

                    {aadhaarStatus === 'scanning' && (
                      <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-[10px]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        AI OCR Scanning...
                      </div>
                    )}

                    {aadhaarStatus === 'verified' && (
                      <span className="flex items-center gap-1 text-emerald-400 text-[10px] bg-emerald-950/20 px-2 py-1 rounded border border-emerald-800/35 font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified ✓
                      </span>
                    )}
                  </div>

                  {/* Document preview panel */}
                  {aadhaarPreview && (
                    <div className="flex items-center justify-between p-2.5 bg-slate-950/80 rounded border border-slate-850 animate-float">
                      <div className="flex items-center gap-2">
                        {aadhaarPreview.startsWith('data:image') ? (
                          <img src={aadhaarPreview} alt="Aadhaar Preview" className="w-12 h-10 object-cover rounded border border-slate-800" />
                        ) : (
                          <div className="w-12 h-10 bg-slate-900 border border-slate-800 flex items-center justify-center text-[8px] font-bold text-slate-400">PDF Doc</div>
                        )}
                        <span className="text-[10px] text-slate-400 font-mono truncate max-w-[150px]">{aadhaarFileName}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveFile('aadhaar')}
                        className="text-slate-500 hover:text-rose-400 p-1.5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Deed Property uploader */}
                <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-800 rounded-lg text-slate-400 shrink-0">
                        <FileUp className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-white">Address Proof (Property Deed)</h4>
                        <p className="text-[10px] text-slate-500">Support PDF, JPG, PNG, JPEG formats.</p>
                      </div>
                    </div>

                    {deedStatus === 'empty' && (
                      <div className="flex gap-1.5">
                        <label className="bg-slate-800 hover:bg-slate-755 text-slate-300 font-bold px-3 py-1.5 rounded text-[10px] cursor-pointer">
                          Upload File
                          <input 
                            type="file" 
                            accept="image/*,application/pdf" 
                            className="hidden"
                            onChange={(e) => handleFileChange(e, 'deed')}
                          />
                        </label>
                        <button 
                          type="button" 
                          onClick={() => handleOpenCamera('deed')}
                          className="bg-slate-800 hover:bg-slate-755 text-slate-300 font-bold px-2 py-1.5 rounded text-[10px] flex items-center gap-1"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Snap
                        </button>
                      </div>
                    )}

                    {deedStatus === 'scanning' && (
                      <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-[10px]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        AI OCR Scanning...
                      </div>
                    )}

                    {deedStatus === 'verified' && (
                      <span className="flex items-center gap-1 text-emerald-400 text-[10px] bg-emerald-950/20 px-2 py-1 rounded border border-emerald-800/35 font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified ✓
                      </span>
                    )}
                  </div>

                  {/* Document preview panel */}
                  {deedPreview && (
                    <div className="flex items-center justify-between p-2.5 bg-slate-950/80 rounded border border-slate-850 animate-float">
                      <div className="flex items-center gap-2">
                        {deedPreview.startsWith('data:image') ? (
                          <img src={deedPreview} alt="Deed Preview" className="w-12 h-10 object-cover rounded border border-slate-800" />
                        ) : (
                          <div className="w-12 h-10 bg-slate-900 border border-slate-800 flex items-center justify-center text-[8px] font-bold text-slate-400">PDF Doc</div>
                        )}
                        <span className="text-[10px] text-slate-400 font-mono truncate max-w-[150px]">{deedFileName}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveFile('deed')}
                        className="text-slate-500 hover:text-rose-400 p-1.5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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

      {/* Simulated camera capture overlay (8) */}
      {cameraActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl glow-border-cyan space-y-4 relative">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <h3 className="font-bold text-white text-xs uppercase">Device Camera Scan Simulator</h3>
              <button onClick={() => setCameraActive(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Camera View box */}
            <div className="relative w-full h-48 bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex flex-col items-center justify-center p-4">
              <div className="absolute inset-0 bg-grid-lines opacity-10"></div>
              
              {/* Scan target indicator box */}
              <div className="w-56 h-36 border-2 border-dashed border-cyan-500/60 rounded flex flex-col items-center justify-center relative bg-slate-900/40">
                <span className="text-[10px] text-cyan-400 font-bold tracking-wider font-mono">POSITION DOCUMENT HERE</span>
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-400"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-400"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-400"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-400"></div>
                <div className="absolute inset-x-0 top-1/2 h-0.5 bg-cyan-400/50 shadow-cyan-glow animate-pulse"></div>
              </div>
            </div>

            <button 
              type="button" 
              onClick={handleCaptureSnapshot}
              className="w-full bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 flex items-center justify-center gap-1.5"
            >
              <Camera className="w-4 h-4" />
              Take Snapshot Scan
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
