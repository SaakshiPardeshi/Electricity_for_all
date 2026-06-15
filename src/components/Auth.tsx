import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Phone, Mail, Smartphone, HelpCircle, AlertTriangle, MapPin, Check, RefreshCw } from 'lucide-react';

const INDIA_REGIONS = {
  'Madhya Pradesh': {
    'Indore': {
      'Indore': ['Indore City', 'Mhow', 'Depalpur', 'Sanwer'],
      'Mhow': ['Mhow Town', 'Patalpani', 'Gujar Kheda']
    },
    'Bhopal': {
      'Bhopal': ['Bhopal City', 'Kolar', 'Bairagarh']
    }
  },
  'Maharashtra': {
    'Mumbai': {
      'Mumbai Central': ['Colaba', 'Byculla', 'Malabar Hill'],
      'Mumbai Suburban': ['Andheri', 'Bandra', 'Borivali']
    },
    'Pune': {
      'Pune': ['Pune City', 'Kothrud', 'Hinjawadi', 'Chinchwad']
    }
  },
  'Delhi': {
    'New Delhi': {
      'New Delhi': ['Connaught Place', 'Chanakyapuri', 'Dwarka']
    }
  }
};

export const Auth: React.FC = () => {
  const { login, updateLocation, gpsAccess, setGpsAccess, setGpsPermission, addLog } = useApp();
  
  // Login States
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Customer' | 'Electrician' | 'Supplier'>('Customer');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email' | 'totp' | 'security'>('phone');
  
  // Dropdown states for location (5)
  const [selectedState, setSelectedState] = useState<string>('Madhya Pradesh');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Indore');
  const [selectedCity, setSelectedCity] = useState<string>('Indore');
  const [selectedTown, setSelectedTown] = useState<string>('Indore City');
  const [selectedColony, setSelectedColony] = useState<string>('Vijay Nagar');
  
  // GPS simulation states
  const [showGpsPrompt, setShowGpsPrompt] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);

  // Countdown timer effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Failed Authentication: Please enter a valid 10-digit mobile number.');
      addLog('Failed authentication attempt: invalid phone length.');
      return;
    }
    setError('');
    setOtpSent(true);
    setCountdown(30);
    addLog(`Simulated SMS OTP dispatch to +91 ${phone}. Valid for 5 minutes.`);
  };

  const handleResendOtp = () => {
    if (countdown > 0) return;
    setCountdown(30);
    setError('');
    addLog(`Resent SMS OTP dispatch to +91 ${phone}.`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '1234' || otp === '4321' || otp.length === 4) {
      // Set localized colony context
      login(name || 'Saakshi Pardeshi', selectedColony, role);
    } else {
      setError('Failed Authentication: Incorrect OTP. Enter any 4-digit code (e.g. 1234).');
      addLog(`Failed OTP verification attempt on +91 ${phone}.`);
    }
  };

  const handleAutoDetectOtp = () => {
    addLog('Querying device SMS permissions for auto OTP detection...');
    setOtp('1234');
    addLog('SMS received: "Your OTP for Electricity Portal is 1234". Code auto-detected.');
  };

  // GPS Auto detection loop (5)
  const handleTriggerGpsDetection = () => {
    setShowGpsPrompt(true);
  };

  const handleAcceptGps = () => {
    setDetectingGps(true);
    setShowGpsPrompt(false);
    setTimeout(() => {
      setDetectingGps(false);
      setGpsPermission('granted');
      setGpsAccess(true);
      // Autofill Indore coordinates
      setSelectedState('Madhya Pradesh');
      setSelectedDistrict('Indore');
      setSelectedCity('Indore');
      setSelectedTown('Indore City');
      setSelectedColony('Vijay Nagar');
      
      updateLocation({
        state: 'Madhya Pradesh',
        district: 'Indore',
        city: 'Indore',
        town: 'Indore City',
        village: 'N/A (Urban Grid)',
        colony: 'Vijay Nagar'
      });
      addLog('GPS location verification approved. Coordinates locked: 22.6328549, 75.7792879 (Vijay Nagar East).');
    }, 1500);
  };

  const handleDenyGps = () => {
    setShowGpsPrompt(false);
    setGpsPermission('denied');
    setGpsAccess(false);
    addLog('GPS permission request denied. Falling back to manual district dropdowns selection.');
  };

  const handleBypass = () => {
    login(name || 'Saakshi Pardeshi', selectedColony, role);
  };

  // Helper updates for location structures
  const handleStateChange = (state: string) => {
    setSelectedState(state);
    const districts = Object.keys(INDIA_REGIONS[state as keyof typeof INDIA_REGIONS] || {});
    const firstDistrict = districts[0] || '';
    setSelectedDistrict(firstDistrict);
    
    if (firstDistrict) {
      const cities = Object.keys((INDIA_REGIONS[state as keyof typeof INDIA_REGIONS] as any)[firstDistrict] || {});
      const firstCity = cities[0] || '';
      setSelectedCity(firstCity);
      if (firstCity) {
        const towns = ((INDIA_REGIONS[state as keyof typeof INDIA_REGIONS] as any)[firstDistrict])[firstCity] || [];
        setSelectedTown(towns[0] || '');
      }
    }
  };

  return (
    <div className="min-h-screen bg-grid-lines flex items-center justify-center p-4">
      
      {/* GPS Permission Overlay Modal */}
      {showGpsPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl glow-border-cyan space-y-4 text-center">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-400 mx-auto">
              <MapPin className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Device Location Permission</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                "Electricity for All" requests permission to access your GPS coordinates to automatically detect your local substation grid and near suppliers.
              </p>
              <div className="text-[10px] text-slate-500 mt-1.5 font-mono">
                Map coordinates target: 22.6328549, 75.7792879
              </div>
            </div>
            <div className="flex gap-2 pt-2 text-xs font-semibold">
              <button 
                onClick={handleDenyGps}
                className="w-1/2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 py-2.5 rounded-lg transition-colors"
              >
                Deny access
              </button>
              <button 
                onClick={handleAcceptGps}
                className="w-1/2 bg-cyan-500 hover:bg-cyan-400 text-grid-dark py-2.5 rounded-lg transition-colors"
              >
                Allow access
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="glass-card max-w-md w-full p-6 md:p-8 rounded-2xl glow-border-cyan relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 bg-gradient-to-tr from-cyan-500 to-cyan-300 rounded-2xl flex items-center justify-center shadow-cyan-glow mb-3 animate-float">
            <ShieldCheck className="w-8 h-8 text-grid-dark stroke-[2.5]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white font-sans">
            Electricity <span className="text-cyan-400">for All</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">Smart Customer Authentication Gateway</p>
        </div>

        {/* tab selection */}
        <div className="grid grid-cols-4 gap-1 bg-slate-900/60 p-1 rounded-lg mb-5 border border-slate-850">
          {['phone', 'email', 'totp', 'security'].map((method) => (
            <button 
              key={method}
              type="button" 
              onClick={() => { setLoginMethod(method as any); setError(''); }}
              className={`py-2 text-[10px] font-bold rounded transition-all flex flex-col items-center gap-1 uppercase ${loginMethod === method ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
            >
              {method === 'phone' && <Phone className="w-3.5 h-3.5" />}
              {method === 'email' && <Mail className="w-3.5 h-3.5" />}
              {method === 'totp' && <Smartphone className="w-3.5 h-3.5" />}
              {method === 'security' && <HelpCircle className="w-3.5 h-3.5" />}
              {method}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs flex gap-2 items-start">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          
          {/* User profile details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Full Name</label>
              <input 
                type="text" 
                placeholder="e.g. Saakshi Pardeshi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Platform Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="Customer">Customer</option>
                <option value="Electrician">Electrician</option>
                <option value="Supplier">Supplier Store</option>
              </select>
            </div>
          </div>

          {/* Pan-India location dropdowns layout (5) */}
          <div className="border border-slate-850 bg-slate-950/40 p-3.5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                PAN-INDIA GRID COORDINATES
              </span>
              
              {/* GPS ON/OFF Access Toggle */}
              <button
                type="button"
                onClick={() => {
                  if (gpsAccess) {
                    setGpsAccess(false);
                    setGpsPermission('denied');
                    addLog('GPS coordinates location access turned OFF.');
                  } else {
                    handleTriggerGpsDetection();
                  }
                }}
                className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border transition-colors ${
                  gpsAccess ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}
              >
                GPS: {gpsAccess ? 'ON' : 'OFF'}
              </button>
            </div>

            {detectingGps ? (
              <div className="py-4 flex items-center justify-center gap-2 text-cyan-400 font-mono text-[10px]">
                <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                Accessing Satellite GPS...
              </div>
            ) : gpsAccess ? (
              <div className="bg-cyan-950/20 border border-cyan-800/30 p-2.5 rounded text-[10px] text-cyan-300 flex items-center justify-between">
                <span>Coordinates Locked: Indore Vijay Nagar Sector 4 (MP)</span>
                <Check className="w-4 h-4 text-emerald-400" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <label className="block text-slate-500 mb-0.5">State</label>
                  <select
                    value={selectedState}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-white"
                  >
                    {Object.keys(INDIA_REGIONS).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-0.5">District</label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => {
                      setSelectedDistrict(e.target.value);
                      const cities = Object.keys((INDIA_REGIONS[selectedState as keyof typeof INDIA_REGIONS] as any)[e.target.value] || {});
                      setSelectedCity(cities[0] || '');
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-white"
                  >
                    {Object.keys(INDIA_REGIONS[selectedState as keyof typeof INDIA_REGIONS] || {}).map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-0.5">City / Subdiv</label>
                  <select
                    value={selectedCity}
                    onChange={(e) => {
                      setSelectedCity(e.target.value);
                      const towns = ((INDIA_REGIONS[selectedState as keyof typeof INDIA_REGIONS] as any)[selectedDistrict])[e.target.value] || [];
                      setSelectedTown(towns[0] || '');
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-white"
                  >
                    {Object.keys((INDIA_REGIONS[selectedState as keyof typeof INDIA_REGIONS] as any)[selectedDistrict] || {}).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-0.5">Town / Sector</label>
                  <select
                    value={selectedTown}
                    onChange={(e) => setSelectedTown(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-white"
                  >
                    {(((INDIA_REGIONS[selectedState as keyof typeof INDIA_REGIONS] as any)[selectedDistrict])[selectedCity] || []).map((t: string) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-0.5">Village / Colony</label>
                  <input
                    type="text"
                    value={selectedColony}
                    onChange={(e) => setSelectedColony(e.target.value)}
                    placeholder="Colony / Area Name"
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-white"
                  />
                </div>
              </div>
            )}
            
            {!gpsAccess && (
              <button
                type="button"
                onClick={handleTriggerGpsDetection}
                className="w-full bg-slate-900 hover:bg-slate-850 text-slate-400 font-mono text-[9px] py-1.5 rounded border border-slate-800 hover:text-white transition-colors"
              >
                🎯 Query Satellite coordinates
              </button>
            )}
          </div>

          {loginMethod === 'phone' && (
            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-3.5">
              {!otpSent ? (
                <>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Mobile Number</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">+91</span>
                      <input 
                        type="tel" 
                        maxLength={10}
                        placeholder="98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-12 pr-3.5 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    className="w-full bg-cyan-500 text-grid-dark font-bold py-3 rounded-lg text-xs hover:bg-cyan-400 transition-all active:scale-[0.97]"
                  >
                    Request Mobile OTP
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Enter Verification Code</label>
                    <input 
                      type="text" 
                      maxLength={4}
                      placeholder="Enter 4-Digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-center text-base tracking-[0.8em] text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      required
                    />
                  </div>
                  
                  {/* OTP countdown and resend block (2) */}
                  <div className="flex justify-between items-center text-[10px] px-1 font-mono">
                    <span className="text-slate-500">
                      {countdown > 0 ? `Resend in ${countdown}s` : 'OTP Expired'}
                    </span>
                    <button 
                      type="button" 
                      onClick={handleResendOtp}
                      className={`font-bold uppercase ${countdown > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-cyan-400 hover:underline'}`}
                      disabled={countdown > 0}
                    >
                      Resend OTP code
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => setOtpSent(false)}
                      className="w-1/3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-lg text-xs"
                    >
                      Back
                    </button>
                    <button 
                      type="submit" 
                      className="w-2/3 bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 transition-all"
                    >
                      Verify Credentials
                    </button>
                  </div>
                  
                  {/* Automatic detection simulation */}
                  <button 
                    type="button"
                    onClick={handleAutoDetectOtp}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-slate-400 text-[10px] py-2 rounded-lg border border-slate-800 transition-colors font-semibold"
                  >
                    📲 Auto-detect OTP code from SMS
                  </button>
                </>
              )}
            </form>
          )}

          {loginMethod === 'email' && (
            <form onSubmit={(e) => { e.preventDefault(); login(name || 'Saakshi Pardeshi', selectedColony, role); }} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Registered Email</label>
                <input 
                  type="email" 
                  placeholder="name@domain.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 transition-all"
              >
                Send Verification Link
              </button>
            </form>
          )}

          {loginMethod === 'totp' && (
            <form onSubmit={(e) => { e.preventDefault(); login(name || 'Saakshi Pardeshi', selectedColony, role); }} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Authenticator app 6-Digit code</label>
                <input 
                  type="text" 
                  maxLength={6}
                  placeholder="XXXXXX"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-center text-xs tracking-widest text-white focus:outline-none"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 transition-all"
              >
                Verify 2FA token
              </button>
            </form>
          )}

          {loginMethod === 'security' && (
            <form onSubmit={(e) => { e.preventDefault(); login(name || 'Saakshi Pardeshi', selectedColony, role); }} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Meter Serial Prefix Security Question</label>
                <input 
                  type="text" 
                  placeholder="Your answer"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400"
              >
                Verify Answer
              </button>
            </form>
          )}

          <div className="relative my-4 flex items-center justify-center">
            <span className="absolute w-full border-t border-slate-850"></span>
            <span className="relative bg-grid-card px-3 text-[9px] uppercase font-semibold text-slate-500 tracking-wider">Quick Sandbox login</span>
          </div>

          <button 
            type="button" 
            onClick={handleBypass}
            className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-lg text-xs transition-all active:scale-[0.98]"
          >
            Demo Bypass (Quick Login)
          </button>
        </div>
      </div>
    </div>
  );
};
