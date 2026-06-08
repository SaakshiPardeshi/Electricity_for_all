import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Phone, Mail, Smartphone, HelpCircle, AlertTriangle } from 'lucide-react';

export const Auth: React.FC = () => {
  const { login } = useApp();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [locality, setLocality] = useState('Vijay Nagar');
  const [otpSent, setOtpSent] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email' | 'totp' | 'security'>('phone');
  const [email, setEmail] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [secAnswer, setSecAnswer] = useState('');
  const [error, setError] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '1234' || otp === '4321' || otp.length === 4) {
      login(name || 'Saakshi Pardeshi', locality);
    } else {
      setError('Invalid OTP code. For demo purposes, enter any 4-digit code (e.g., 1234).');
    }
  };

  const handleBypass = () => {
    login(name || 'Guest User', locality);
  };

  return (
    <div className="min-h-screen bg-grid-lines flex items-center justify-center p-4">
      <div className="glass-card max-w-md w-full p-8 rounded-2xl glow-border-cyan relative overflow-hidden">
        {/* Decorative electricity glow backdrop */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-orange-500/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Brand Logo Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-tr from-cyan-500 to-cyan-300 rounded-2xl flex items-center justify-center shadow-cyan-glow mb-4 animate-float">
            <ShieldCheck className="w-9 h-9 text-grid-dark stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Electricity <span className="text-cyan-400">for All</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Smart Grid Customer Portal</p>
        </div>

        {/* Login Method tabs */}
        <div className="grid grid-cols-4 gap-1 bg-slate-900/60 p-1 rounded-lg mb-6 border border-slate-800">
          <button 
            type="button" 
            onClick={() => { setLoginMethod('phone'); setError(''); }}
            className={`py-2 text-xs font-medium rounded transition-all flex flex-col items-center gap-1 ${loginMethod === 'phone' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
          >
            <Phone className="w-3.5 h-3.5" />
            OTP
          </button>
          <button 
            type="button" 
            onClick={() => { setLoginMethod('email'); setError(''); }}
            className={`py-2 text-xs font-medium rounded transition-all flex flex-col items-center gap-1 ${loginMethod === 'email' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email
          </button>
          <button 
            type="button" 
            onClick={() => { setLoginMethod('totp'); setError(''); }}
            className={`py-2 text-xs font-medium rounded transition-all flex flex-col items-center gap-1 ${loginMethod === 'totp' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            2FA
          </button>
          <button 
            type="button" 
            onClick={() => { setLoginMethod('security'); setError(''); }}
            className={`py-2 text-xs font-medium rounded transition-all flex flex-col items-center gap-1 ${loginMethod === 'security' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Security
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs flex gap-2 items-center">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Full Name (Optional)</label>
            <input 
              type="text" 
              placeholder="e.g. Saakshi Pardeshi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Local Service Area (Locality)</label>
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
            >
              <option value="Vijay Nagar">Vijay Nagar (Indore East-1)</option>
              <option value="Palasia">Palasia (Indore East-2)</option>
              <option value="Rajendra Nagar">Rajendra Nagar (Indore West-1)</option>
              <option value="Annapurna Sector">Annapurna Sector (Indore West-2)</option>
              <option value="Bhawarkua">Bhawarkua (Indore South)</option>
            </select>
          </div>

          {loginMethod === 'phone' && (
            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
              {!otpSent ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">+91</span>
                      <input 
                        type="tel" 
                        maxLength={10}
                        placeholder="98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-12 pr-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    className="w-full bg-cyan-500 text-grid-dark font-semibold py-3 rounded-lg text-sm transition-all hover:bg-cyan-400 active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    Send Secure OTP
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Enter 4-Digit OTP Code</label>
                    <input 
                      type="text" 
                      maxLength={4}
                      placeholder="Enter OTP (e.g. 1234)"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-center text-lg tracking-[1em] text-white focus:outline-none focus:border-cyan-500 transition-colors"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <button 
                      type="button" 
                      onClick={() => setOtpSent(false)}
                      className="w-1/3 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 font-medium py-3 rounded-lg text-sm transition-all"
                    >
                      Back
                    </button>
                    <button 
                      type="submit" 
                      className="w-2/3 bg-cyan-500 text-grid-dark font-semibold py-3 rounded-lg text-sm transition-all hover:bg-cyan-400 active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                      Verify & Log In
                    </button>
                  </div>
                  <p className="text-center text-[10px] text-slate-500">
                    Having trouble? Enter any 4-digit code.
                  </p>
                </>
              )}
            </form>
          )}

          {loginMethod === 'email' && (
            <form onSubmit={(e) => { e.preventDefault(); login(name || 'Saakshi Pardeshi', locality); }} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Registered Email Address</label>
                <input 
                  type="email" 
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-cyan-500 text-grid-dark font-semibold py-3 rounded-lg text-sm transition-all hover:bg-cyan-400 active:scale-[0.98]"
              >
                Request Email Magic Link
              </button>
            </form>
          )}

          {loginMethod === 'totp' && (
            <form onSubmit={(e) => { e.preventDefault(); login(name || 'Saakshi Pardeshi', locality); }} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Authenticator App Code (Google/Microsoft)</label>
                <input 
                  type="text" 
                  maxLength={6}
                  placeholder="6-Digit Code (e.g. 984 021)"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-center text-base tracking-[0.4em] text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-cyan-500 text-grid-dark font-semibold py-3 rounded-lg text-sm transition-all hover:bg-cyan-400 active:scale-[0.98]"
              >
                Authenticate Code
              </button>
            </form>
          )}

          {loginMethod === 'security' && (
            <form onSubmit={(e) => { e.preventDefault(); login(name || 'Saakshi Pardeshi', locality); }} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Security Question: What is your meter serial prefix?</label>
                <input 
                  type="text" 
                  placeholder="Your answer"
                  value={secAnswer}
                  onChange={(e) => setSecAnswer(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-cyan-500 text-grid-dark font-semibold py-3 rounded-lg text-sm transition-all hover:bg-cyan-400 active:scale-[0.98]"
              >
                Verify Answer
              </button>
            </form>
          )}

          <div className="relative my-6 flex items-center justify-center">
            <span className="absolute w-full border-t border-slate-850"></span>
            <span className="relative bg-grid-card px-3 text-[10px] uppercase font-semibold text-slate-500 tracking-wider">or test layout</span>
          </div>

          <button 
            type="button" 
            onClick={handleBypass}
            className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium py-2.5 rounded-lg text-xs transition-all active:scale-[0.98]"
          >
            Demo Bypass (Quick Login)
          </button>
        </div>
      </div>
    </div>
  );
};
