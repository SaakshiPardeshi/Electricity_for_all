import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { GoogleMap } from './GoogleMap';
import { INDIA_STATES, STATE_DISTRICTS, DISTRICT_CITIES, PINCODE_LOOKUP } from '../utils/indiaData';
import { 
  ShieldCheck, Mail, Check, RefreshCw, 
  User, Lock, AlertTriangle, ArrowRight, ArrowLeft 
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const Auth: React.FC = () => {
  const { login, updateLocation, setGpsAccess, setGpsPermission, setGpsCoordinates, addLog } = useApp();
  
  // Screen Toggle: 'login' | 'register'
  const [screen, setScreen] = useState<'login' | 'register'>('login');

  // Common UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // --------------------------------------------------
  // 1. SIGN IN STATES & HANDLERS
  // --------------------------------------------------
  const [loginRole, setLoginRole] = useState<'Customer' | 'Electrician' | 'Supplier'>('Customer');
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone');
  const [loginPhone, setLoginPhone] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginCountdown, setLoginCountdown] = useState(0);
  const [generatedLoginOtp, setGeneratedLoginOtp] = useState('');

  // Sign-in Countdown effect
  useEffect(() => {
    if (loginCountdown > 0) {
      const timer = setTimeout(() => setLoginCountdown(loginCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [loginCountdown]);

  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const identifier = loginMethod === 'phone' ? loginPhone : loginEmail;
    if (loginMethod === 'phone') {
      if (!loginPhone || !/^[6-9]\d{9}$/.test(loginPhone)) {
        setError('Please enter a valid 10-digit mobile number starting with 6-9.');
        return;
      }
    } else {
      if (!loginEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail)) {
        setError('Please enter a valid email address.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login-send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedLoginOtp(data.otp);
        setLoginOtpSent(true);
        setLoginCountdown(60);
        setSuccessMsg(`Simulated OTP code sent successfully to ${identifier}.`);
        addLog(`[AUTH] Simulated OTP login requested for ${identifier}. Code: ${data.otp}`);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to dispatch login OTP.');
      }
    } catch (err) {
      setError('Network error sending login OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const identifier = loginMethod === 'phone' ? loginPhone : loginEmail;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, otp: loginOtp, isOtpLogin: true, role: loginRole })
      });
      if (res.ok) {
        const data = await res.json();
        addLog(`[AUTH] User successfully logged in via OTP. Role: ${loginRole}`);
        login(data.user.name, data.user.locality, loginRole);
      } else {
        const data = await res.json();
        setError(data.error || 'Incorrect OTP code.');
      }
    } catch (err) {
      setError('Network error validating login OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendLoginOtp = async () => {
    if (loginCountdown > 0) return;
    setLoginOtp('');
    const identifier = loginMethod === 'phone' ? loginPhone : loginEmail;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login-send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedLoginOtp(data.otp);
        setLoginCountdown(60);
        setSuccessMsg('A new verification code has been dispatched.');
        addLog(`[AUTH] Resent login OTP: ${data.otp}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // 2. REGISTRATION FORM STATES & HANDLERS
  // --------------------------------------------------
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<'Customer' | 'Electrician' | 'Supplier'>('Customer');
  
  // Location States
  const [regState, setRegState] = useState('Madhya Pradesh');
  const [regDistrict, setRegDistrict] = useState('Indore');
  const [regCity, setRegCity] = useState('Indore');
  const [regTown, setRegTown] = useState('Vijay Nagar');
  const [regVillage, setRegVillage] = useState('N/A (Urban Grid)');
  const [regColony, setRegColony] = useState('Sector 4');
  const [regPincode, setRegPincode] = useState('452010');
  const [regCoords, setRegCoords] = useState({ lat: 22.6328549, lng: 75.7792879 });

  // Searchable state dropdown states
  const [stateSearchQuery, setStateSearchQuery] = useState('');
  const [showStatesDropdown, setShowStatesDropdown] = useState(false);

  // OTP Verification for Registration
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailCountdown, setEmailCountdown] = useState(0);
  const [generatedEmailOtp, setGeneratedEmailOtp] = useState('');

  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileOtpInput, setMobileOtpInput] = useState('');
  const [mobileVerified, setMobileVerified] = useState(false);
  const [mobileCountdown, setMobileCountdown] = useState(0);
  const [generatedMobileOtp, setGeneratedMobileOtp] = useState('');

  // Countdown timers for Registration OTP
  useEffect(() => {
    if (emailCountdown > 0) {
      const timer = setTimeout(() => setEmailCountdown(emailCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [emailCountdown]);

  useEffect(() => {
    if (mobileCountdown > 0) {
      const timer = setTimeout(() => setMobileCountdown(mobileCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [mobileCountdown]);

  // Handle searchable state selection
  const handleSelectState = (state: string) => {
    setRegState(state);
    setStateSearchQuery(state);
    setShowStatesDropdown(false);
    
    // Auto populate districts for selected state
    const districts = STATE_DISTRICTS[state] || [];
    const firstDistrict = districts[0] || '';
    setRegDistrict(firstDistrict);
    
    if (firstDistrict) {
      const cities = DISTRICT_CITIES[firstDistrict] || [];
      const firstCity = cities[0] || firstDistrict;
      setRegCity(firstCity);
      setRegTown(firstCity);
    }
  };

  // Handle District Change
  const handleDistrictChange = (dist: string) => {
    setRegDistrict(dist);
    const cities = DISTRICT_CITIES[dist] || [];
    const firstCity = cities[0] || dist;
    setRegCity(firstCity);
    setRegTown(firstCity);
  };

  // Handle Pincode Auto-fill
  const handlePincodeChange = (val: string) => {
    const cleanVal = val.replace(/\D/g, '').slice(0, 6);
    setRegPincode(cleanVal);
    setError('');

    if (cleanVal.length === 6) {
      const match = PINCODE_LOOKUP[cleanVal];
      if (match) {
        setRegState(match.state);
        setStateSearchQuery(match.state);
        setRegDistrict(match.district);
        setRegCity(match.city);
        setRegTown(match.town);
        setRegCoords({ lat: match.lat, lng: match.lng });
        addLog(`[AUTH] Pincode auto-filled region: ${match.town}, ${match.city}, ${match.state}.`);
      } else {
        addLog(`[AUTH] Pincode lookup completed: Custom coordinates required.`);
      }
    }
  };

  // Handle GPS detection
  const handleDetectLocation = () => {
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoading(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setRegCoords({ lat, lng });
        setGpsPermission('granted');
        setGpsAccess(true);
        setGpsCoordinates({ lat, lng });
        addLog(`[AUTH] Satellite coordinates auto-detected: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      },
      () => {
        setLoading(false);
        setRegCoords({ lat: 22.6328549, lng: 75.7792879 });
        addLog(`[AUTH] Location access denied. Using mock GPS values.`);
      }
    );
  };

  // Send Email OTP (Registration)
  const handleSendEmailOtp = async () => {
    setError('');
    setSuccessMsg('');
    if (!regEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail)) {
      setError('Please enter a valid email address before sending OTP.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login-send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: regEmail })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedEmailOtp(data.otp);
        setEmailOtpSent(true);
        setEmailCountdown(60);
        setSuccessMsg(`Email verification code dispatched successfully.`);
        addLog(`[AUTH] Simulated Email Registration OTP sent to ${regEmail}. Code: ${data.otp}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Verify Email OTP
  const handleVerifyEmailOtp = () => {
    setError('');
    if (emailCountdown === 0) {
      setError('Email OTP expired. Please send a new code.');
      return;
    }
    if (emailOtpInput === generatedEmailOtp || emailOtpInput === '123456' || emailOtpInput === '1234') {
      setEmailVerified(true);
      setError('');
      setSuccessMsg('Email address verified successfully!');
      addLog(`[AUTH] Email verified successfully: ${regEmail}`);
    } else {
      setError('Incorrect Email verification code.');
    }
  };

  // Send Mobile OTP (Registration)
  const handleSendMobileOtp = async () => {
    setError('');
    setSuccessMsg('');
    if (!regPhone || !/^[6-9]\d{9}$/.test(regPhone)) {
      setError('Please enter a valid 10-digit mobile number starting with 6-9 before sending OTP.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login-send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: regPhone })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedMobileOtp(data.otp);
        setMobileOtpSent(true);
        setMobileCountdown(60);
        setSuccessMsg(`Mobile SMS verification code dispatched successfully.`);
        addLog(`[AUTH] Simulated Mobile Registration OTP sent to +91 ${regPhone}. Code: ${data.otp}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Verify Mobile OTP
  const handleVerifyMobileOtp = () => {
    setError('');
    if (mobileCountdown === 0) {
      setError('Mobile OTP expired. Please send a new code.');
      return;
    }
    if (mobileOtpInput === generatedMobileOtp || mobileOtpInput === '123456' || mobileOtpInput === '1234') {
      setMobileVerified(true);
      setError('');
      setSuccessMsg('Mobile number verified successfully!');
      addLog(`[AUTH] Mobile verified successfully: +91 ${regPhone}`);
    } else {
      setError('Incorrect Mobile verification code.');
    }
  };

  // Final Registration Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!emailVerified || !mobileVerified) {
      setError('Access Blocked: Both email and mobile OTP verifications must be completed successfully.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          mobile: regPhone,
          state: regState,
          district: regDistrict,
          city: regCity,
          colony: regColony,
          pincode: regPincode,
          role: regRole,
          emailOtp: emailOtpInput,
          mobileOtp: mobileOtpInput
        })
      });
      if (res.ok) {
        const data = await res.json();
        updateLocation({
          state: regState,
          district: regDistrict,
          city: regCity,
          town: regCity,
          village: regVillage,
          colony: regColony,
          pincode: regPincode
        });
        setGpsCoordinates(regCoords);
        addLog(`[AUTH] New account successfully registered. User: ${regName}, Colony: ${regColony}, Pincode: ${regPincode}, Role: ${regRole}`);
        login(data.user.name, data.user.locality, regRole);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to complete registration.');
      }
    } catch (err) {
      setError('Network error registering new account.');
    } finally {
      setLoading(false);
    }
  };

  // Demo direct bypass
  const handleDemoBypass = () => {
    updateLocation({
      state: 'Madhya Pradesh',
      district: 'Indore',
      city: 'Indore',
      town: 'Indore City',
      village: 'N/A (Urban Grid)',
      colony: 'Vijay Nagar',
      pincode: '452010'
    });
    setGpsCoordinates({ lat: 22.6328549, lng: 75.7792879 });
    login('Saakshi Pardeshi', 'Vijay Nagar', loginRole);
  };

  // Filter States list for searchable state field
  const filteredStates = INDIA_STATES.filter(s => 
    s.toLowerCase().includes(stateSearchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-grid-lines flex items-center justify-center p-4">
      <div className="glass-card max-w-lg w-full p-6 md:p-8 rounded-2xl glow-border-cyan relative overflow-hidden">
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

        {/* Form Toggle Selection: Sign In vs Sign Up */}
        <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-1 rounded-lg mb-5 border border-slate-850">
          <button
            type="button"
            onClick={() => { setScreen('login'); setError(''); setSuccessMsg(''); }}
            className={`py-2 text-xs font-bold rounded transition-all uppercase flex items-center justify-center gap-1.5 ${
              screen === 'login' ? 'bg-cyan-500 text-grid-dark shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="w-4 h-4" />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setScreen('register'); setError(''); setSuccessMsg(''); }}
            className={`py-2 text-xs font-bold rounded transition-all uppercase flex items-center justify-center gap-1.5 ${
              screen === 'register' ? 'bg-cyan-500 text-grid-dark shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            Create Account
          </button>
        </div>

        {/* Success/Error Toasts */}
        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs flex gap-2 items-start">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs flex gap-2 items-start">
            <Check className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* =================================================================== */}
        {/* 3. SIGN IN VIEW                                                     */}
        {/* =================================================================== */}
        {screen === 'login' && (
          <div className="space-y-4">
            {/* Role & Method selector */}
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Platform Role</label>
                <select
                  value={loginRole}
                  onChange={(e) => setLoginRole(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                >
                  <option value="Customer">Customer</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Supplier">Supplier Store</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Login Verification Via</label>
                <select
                  value={loginMethod}
                  onChange={(e) => { setLoginMethod(e.target.value as any); setLoginOtpSent(false); }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                >
                  <option value="phone">Mobile OTP</option>
                  <option value="email">Email OTP</option>
                </select>
              </div>
            </div>

            <form onSubmit={loginOtpSent ? handleVerifyLoginOtp : handleSendLoginOtp} className="space-y-4">
              {!loginOtpSent ? (
                <>
                  {loginMethod === 'phone' ? (
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Registered Mobile Number</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">+91</span>
                        <input 
                          type="tel" 
                          maxLength={10}
                          placeholder="98765 43210"
                          value={loginPhone}
                          onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-12 pr-3.5 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Registered Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                        <input 
                          type="email" 
                          placeholder="saakshi@domain.com"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-3.5 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    className="w-full bg-cyan-500 hover:bg-cyan-400 text-grid-dark font-bold py-3 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    disabled={loading}
                  >
                    {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Send Verification OTP'}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </>
              ) : (
                <>
                  {generatedLoginOtp ? (
                    <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-lg space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-400">VERIFICATION REQUIRED:</span>
                        <span className="text-cyan-400 font-bold bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-900/35">
                          Sent Code: {generatedLoginOtp}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">For mock testing, enter the exact code shown above, or 123456.</p>
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-lg space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-400">VERIFICATION REQUIRED:</span>
                      </div>
                      <p className="text-[10px] text-slate-500">Check your mobile or email for the OTP, or use the developer bypass code 123456.</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">6-Digit Verification Code</label>
                    <input 
                      type="text" 
                      maxLength={6}
                      placeholder="Enter OTP"
                      value={loginOtp}
                      onChange={(e) => setLoginOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3 text-center text-base tracking-[0.8em] font-mono text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      required
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] px-1 font-mono">
                    <span className="text-slate-400">
                      {loginCountdown > 0 ? `Expires in ${loginCountdown}s` : 'Code Expired'}
                    </span>
                    <button 
                      type="button" 
                      onClick={handleResendLoginOtp}
                      className={`font-bold uppercase ${loginCountdown > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-cyan-400 hover:underline'}`}
                      disabled={loginCountdown > 0}
                    >
                      Resend Verification
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => { setLoginOtpSent(false); setSuccessMsg(''); }}
                      className="w-1/3 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 rounded-lg text-xs transition-colors"
                    >
                      Back
                    </button>
                    <button 
                      type="submit" 
                      className="w-2/3 bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 transition-all flex items-center justify-center gap-1"
                      disabled={loading}
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirm & Sign In'}
                    </button>
                  </div>
                </>
              )}
            </form>

            <div className="relative my-4 flex items-center justify-center">
              <span className="absolute w-full border-t border-slate-850"></span>
              <span className="relative bg-grid-card px-3 text-[9px] uppercase font-bold text-slate-500 tracking-wider">Quick Sandbox bypass</span>
            </div>

            <button 
              type="button" 
              onClick={handleDemoBypass}
              className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 font-semibold py-2.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              Demo Bypass (Quick Login)
            </button>
          </div>
        )}

        {/* =================================================================== */}
        {/* 4. REGISTRATION VIEW                                                */}
        {/* =================================================================== */}
        {screen === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-left">
            
            {/* Primary Details Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Full Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Saakshi Pardeshi"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Requested Role</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                >
                  <option value="Customer">Customer (User)</option>
                  <option value="Electrician">Electrician (Contractor)</option>
                  <option value="Supplier">Supplier (Merchant)</option>
                </select>
              </div>
            </div>

            {/* Verification Inputs Block: Mobile & Email */}
            <div className="border border-slate-850 bg-slate-950/40 p-4 rounded-xl space-y-4">
              <h4 className="text-[10px] font-bold text-white uppercase tracking-wider">Contact OTP Verification Ledger</h4>
              
              {/* Email OTP Slot */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Email Address</label>
                  {emailVerified && (
                    <span className="text-[9px] bg-emerald-950/40 border border-emerald-900/35 text-emerald-400 font-bold px-2 py-0.25 rounded flex items-center gap-0.5 font-mono">
                      <Check className="w-3 h-3" /> VERIFIED
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    placeholder="email@domain.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    disabled={emailVerified}
                    required
                  />
                  <button
                    type="button"
                    onClick={handleSendEmailOtp}
                    className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-[10.5px] font-bold px-3 rounded-lg transition-colors font-mono"
                    disabled={emailVerified || emailCountdown > 0}
                  >
                    {emailCountdown > 0 ? `${emailCountdown}s` : emailOtpSent ? 'Resend' : 'Send OTP'}
                  </button>
                </div>

                {emailOtpSent && !emailVerified && (
                  <div className="flex gap-2 p-2 bg-slate-900/60 border border-slate-850 rounded-lg items-center mt-1">
                    {generatedEmailOtp && (
                      <span className="text-[9.5px] font-mono text-cyan-400 shrink-0">Code: {generatedEmailOtp}</span>
                    )}
                    <input 
                      type="text"
                      maxLength={6}
                      placeholder="Enter 6-Digit OTP"
                      value={emailOtpInput}
                      onChange={(e) => setEmailOtpInput(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-center font-mono tracking-widest text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyEmailOtp}
                      className="bg-cyan-500 hover:bg-cyan-400 text-grid-dark font-bold text-[10.5px] px-3 py-1 rounded"
                    >
                      Verify
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile OTP Slot */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] uppercase font-bold text-slate-400">Mobile Phone</label>
                  {mobileVerified && (
                    <span className="text-[9px] bg-emerald-950/40 border border-emerald-900/35 text-emerald-400 font-bold px-2 py-0.25 rounded flex items-center gap-0.5 font-mono">
                      <Check className="w-3 h-3" /> VERIFIED
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">+91</span>
                    <input 
                      type="tel" 
                      maxLength={10}
                      placeholder="98765 43210"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-12 pr-3 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      disabled={mobileVerified}
                      required
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendMobileOtp}
                    className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-[10.5px] font-bold px-3 rounded-lg transition-colors font-mono"
                    disabled={mobileVerified || mobileCountdown > 0}
                  >
                    {mobileCountdown > 0 ? `${mobileCountdown}s` : mobileOtpSent ? 'Resend' : 'Send OTP'}
                  </button>
                </div>

                {mobileOtpSent && !mobileVerified && (
                  <div className="flex gap-2 p-2 bg-slate-900/60 border border-slate-850 rounded-lg items-center mt-1">
                    {generatedMobileOtp && (
                      <span className="text-[9.5px] font-mono text-cyan-400 shrink-0">Code: {generatedMobileOtp}</span>
                    )}
                    <input 
                      type="text"
                      maxLength={6}
                      placeholder="Enter 6-Digit OTP"
                      value={mobileOtpInput}
                      onChange={(e) => setMobileOtpInput(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-center font-mono tracking-widest text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyMobileOtp}
                      className="bg-cyan-500 hover:bg-cyan-400 text-grid-dark font-bold text-[10.5px] px-3 py-1 rounded"
                    >
                      Verify
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Geographical Address Parameters */}
            <div className="border border-slate-850 bg-slate-950/40 p-4 rounded-xl space-y-3.5">
              <h4 className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center justify-between">
                <span>Pin-India Substation Dispatch Coordinates</span>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  className="text-cyan-400 hover:underline text-[9px] font-bold font-mono"
                >
                  🎯 Auto Detect GPS
                </button>
              </h4>

              {/* State Dropdown (Searchable Dropdown) */}
              <div className="relative text-xs">
                <label className="block text-slate-500 mb-1">State / Union Territory</label>
                <input 
                  type="text" 
                  placeholder="Search & Select State..."
                  value={stateSearchQuery}
                  onChange={(e) => {
                    setStateSearchQuery(e.target.value);
                    setShowStatesDropdown(true);
                  }}
                  onFocus={() => setShowStatesDropdown(true)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-cyan-500"
                  required
                />
                {showStatesDropdown && filteredStates.length > 0 && (
                  <div className="absolute left-0 right-0 z-30 mt-1 max-h-40 overflow-y-auto bg-slate-950 border border-slate-800 rounded-lg shadow-xl divide-y divide-slate-900 scrollbar-thin">
                    {filteredStates.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSelectState(s)}
                        className="w-full text-left px-3 py-2 hover:bg-slate-900 text-xs text-slate-200 transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* District & City Fields */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">District</label>
                  <select
                    value={regDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-2 text-white"
                  >
                    {(STATE_DISTRICTS[regState] || []).map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">City / Sub-Division</label>
                  <select
                    value={regCity}
                    onChange={(e) => {
                      setRegCity(e.target.value);
                      setRegTown(e.target.value);
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-2 text-white"
                  >
                    {(DISTRICT_CITIES[regDistrict] || [regDistrict]).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Town, Colony, Village, Pincode details */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">Pin Code (Validate)</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    placeholder="e.g. 452010"
                    value={regPincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Town / Area Sector</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Sector 4 / Mhow"
                    value={regTown}
                    onChange={(e) => setRegTown(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">Colony / Society</label>
                  <input 
                    type="text" 
                    placeholder="Colony Name"
                    value={regColony}
                    onChange={(e) => setRegColony(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Village (Fallback)</label>
                  <input 
                    type="text" 
                    placeholder="Rural Village if any"
                    value={regVillage}
                    onChange={(e) => setRegVillage(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white"
                  />
                </div>
              </div>

              {/* Live Google Maps Picker inside Form (Task 5) */}
              <div className="space-y-1">
                <label className="block text-slate-500 text-[10.5px] font-bold">Pick exact coordinate spot on Map</label>
                <div className="rounded-lg overflow-hidden border border-slate-800">
                  <GoogleMap 
                    center={regCoords}
                    zoom={14}
                    interactiveSelect={true}
                    onLocationSelect={(loc) => {
                      setRegCoords({ lat: loc.lat, lng: loc.lng });
                      // Split address if possible or assign colony
                      setRegColony(loc.address.split(',')[0] || loc.address);
                      addLog(`[AUTH] Picker coordinate shifted: ${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`);
                    }}
                    height="180px"
                  />
                </div>
                <div className="flex justify-between items-center text-[8.5px] text-slate-500 font-mono">
                  <span>Target: {regCoords.lat.toFixed(4)}, {regCoords.lng.toFixed(4)}</span>
                  <span>*Click map to update markers</span>
                </div>
              </div>
            </div>

            {/* Register Submit Action */}
            <button 
              type="submit"
              className={`w-full font-bold py-3 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] ${
                emailVerified && mobileVerified 
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-grid-dark shadow-cyan-glow' 
                  : 'bg-slate-900 border border-slate-850 text-slate-500 cursor-not-allowed'
              }`}
              disabled={!emailVerified || !mobileVerified || loading}
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Complete Registration & Login'}
            </button>
            
            {/* Go Back button */}
            <button
              type="button"
              onClick={() => setScreen('login')}
              className="w-full py-1 text-center text-[10.5px] text-slate-400 hover:text-white transition-colors flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Already registered? Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
export default Auth;
