import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  User, Lock, ArrowRight, ShieldCheck, UserCircle, 
  ShoppingBag, Phone, Smartphone, CheckCircle2,
  Gift, ScanFace, Check, Apple, Sparkles
} from 'lucide-react';

const Login = () => {
  const [loginMode, setLoginMode] = useState('CUSTOMER'); // 'CUSTOMER' or 'STAFF'
  
  // Staff State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Customer State
  const [phone, setPhone] = useState('');
  const [otpStep, setOtpStep] = useState('PHONE'); // PHONE -> LOADING -> OTP
  const [otp, setOtp] = useState(['', '', '', '']);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const navigate = useNavigate();

  const carouselTexts = [
    { title: "Welcome to GadgetSync", subtitle: "Your premium destination for high-end electronics." },
    { title: "AI Powered Recommendations", subtitle: "Discover tech that perfectly fits your digital lifestyle." },
    { title: "Lightning Fast Delivery", subtitle: "Get your favorite gadgets delivered by tomorrow." }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % carouselTexts.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username,
        password
      });

      const user = response.data;
      
      localStorage.setItem('userRole', user.role);
      if (user.branch) {
        localStorage.setItem('branchId', user.branch.id);
        localStorage.setItem('branchName', user.branch.branchName);
      } else {
        localStorage.removeItem('branchId');
        localStorage.removeItem('branchName');
      }
      
      if (user.role === 'ADMIN') navigate('/admin-dashboard');
      else if (user.role === 'STAFF') navigate('/staff-dashboard');
      else if (user.role === 'CUSTOMER') navigate('/customer-dashboard');
      
    } catch (err) {
      setError(err.response?.data || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    if(phone.length < 10) return;
    setOtpStep('LOADING');
    setTimeout(() => {
      setOtpStep('OTP');
    }, 1500); // Simulate network request
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if(otp.join('').length === 4) {
      setLoading(true);
      setTimeout(() => {
        localStorage.setItem('userRole', 'CUSTOMER');
        navigate('/customer-dashboard');
      }, 1000);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // Auto-focus next
    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleQuickLogin = (role) => {
    const credentials = {
      ADMIN: { u: 'admin', p: 'admin123' },
      STAFF: { u: 'staff', p: 'staff123' },
      CUSTOMER: { u: 'customer', p: 'customer123' }
    };
    
    setLoginMode('STAFF');
    setUsername(credentials[role].u);
    setPassword(credentials[role].p);
    
    setTimeout(() => {
      document.getElementById('staff-login-form')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 100);
  };

  return (
    <div className="min-h-screen flex bg-white font-outfit selection:bg-brand-secondary/30">
      
      {/* Left Marketing Panel (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1200&q=80" 
            alt="GadgetSync Premium" 
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-transparent to-slate-900"></div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-2xl">
            <ShoppingBag className="w-6 h-6 text-slate-900" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white">Gadget<span className="text-brand-secondary">Sync</span></span>
        </div>

        <div className="relative z-10 animate-fade-in mt-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 mb-8 animate-bounce-slow">
            <Gift className="w-4 h-4 text-brand-secondary" />
            <span className="text-xs font-bold text-white uppercase tracking-widest">₹500 Welcome Bonus Inside</span>
          </div>
          
          <div className="h-24">
            <h1 key={carouselIndex} className="text-4xl md:text-5xl font-black text-white leading-tight mb-4 animate-slide-up">
              {carouselTexts[carouselIndex].title}
            </h1>
          </div>
          <p className="text-lg text-slate-300 font-medium max-w-md">
            {carouselTexts[carouselIndex].subtitle}
          </p>
          
          <div className="flex gap-2 mt-8">
            {carouselTexts.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === carouselIndex ? 'w-8 bg-brand-secondary' : 'w-2 bg-white/20'}`}></div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 md:p-12 xl:p-24 relative">
        <div className="w-full max-w-md animate-fade-in">
          
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-10">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/20">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-800">Gadget<span className="text-brand-secondary">Sync</span></span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900 mb-2">Sign In</h2>
            <p className="text-slate-500 font-medium">Access your enterprise inventory dashboard.</p>
          </div>

          {/* Mode Toggle */}
          <div className="flex p-1 bg-slate-100 rounded-2xl mb-8 border border-slate-200/60">
            <button 
              onClick={() => setLoginMode('CUSTOMER')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${loginMode === 'CUSTOMER' ? 'bg-white text-brand-secondary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Customer
            </button>
            <button 
              onClick={() => setLoginMode('STAFF')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${loginMode === 'STAFF' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Staff / Admin
            </button>
          </div>

          {/* CUSTOMER LOGIN FLOW (OTP) */}
          {loginMode === 'CUSTOMER' && (
            <div className="animate-fade-in space-y-6">
              
              {otpStep === 'PHONE' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Mobile Number</label>
                    <div className="relative flex items-center">
                      <div className="absolute left-4 font-bold text-slate-400 border-r border-slate-200 pr-3 pointer-events-none">+91</div>
                      <input
                        type="tel"
                        maxLength="10"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="w-full pl-16 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-white focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10 outline-none transition-all font-medium text-slate-700"
                        placeholder="9876543210"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-brand-secondary text-white font-bold text-sm shadow-xl shadow-brand-secondary/20 hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    Send OTP <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {otpStep === 'LOADING' && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-fade-in">
                  <div className="w-12 h-12 border-4 border-slate-100 border-t-brand-secondary rounded-full animate-spin"></div>
                  <p className="text-sm font-bold text-slate-500">Sending secure OTP...</p>
                </div>
              )}

              {otpStep === 'OTP' && (
                <form onSubmit={handleVerifyOtp} className="space-y-6 animate-fade-in">
                  <div className="text-center mb-6">
                    <p className="text-sm font-medium text-slate-500">Enter the 4-digit code sent to</p>
                    <p className="font-bold text-slate-800">+91 {phone}</p>
                  </div>
                  
                  <div className="flex justify-center gap-4">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        id={`otp-${i}`}
                        type="text"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        className="w-14 h-16 text-center text-2xl font-black rounded-2xl border-2 border-slate-200 bg-white focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10 outline-none transition-all text-slate-800"
                        required
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 rounded-2xl bg-brand-secondary text-white font-bold text-sm shadow-xl shadow-brand-secondary/20 hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Verify & Secure Login'}
                  </button>
                  
                  <p className="text-center text-xs font-bold text-brand-secondary cursor-pointer hover:underline" onClick={() => setOtpStep('PHONE')}>
                    Change Mobile Number
                  </p>
                </form>
              )}

              {otpStep === 'PHONE' && (
                <>
                  <div className="flex items-center gap-4 my-6 opacity-50">
                    <div className="flex-1 h-[1px] bg-slate-300"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Or continue with</span>
                    <div className="flex-1 h-[1px] bg-slate-300"></div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <button className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors font-bold text-sm text-slate-700">
                      <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                      Google
                    </button>
                    <button className="flex items-center justify-center gap-2 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors font-bold text-sm text-slate-700">
                      <Apple className="w-5 h-5" />
                      Apple
                    </button>
                  </div>
                  
                  <button className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-slate-200 bg-slate-900 text-white hover:bg-slate-800 transition-colors font-bold text-sm shadow-xl shadow-slate-900/10 group">
                    <ScanFace className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                    Use FaceID / Biometric
                  </button>
                </>
              )}
            </div>
          )}

          {/* STAFF LOGIN FLOW (CLASSIC) */}
          {loginMode === 'STAFF' && (
            <div className="animate-fade-in">
              {error && (
                <div className="bg-rose-50 border border-rose-100 text-rose-500 px-4 py-3 rounded-2xl mb-6 text-xs text-center font-bold flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> {error}
                </div>
              )}
              <form id="staff-login-form" onSubmit={handleStaffLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Username / ID</label>
                  <div className="relative flex items-center">
                    <User className="absolute left-4 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-white focus:border-slate-800 focus:ring-4 focus:ring-slate-800/10 outline-none transition-all font-medium text-slate-700"
                      placeholder="Enter staff ID"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-white focus:border-slate-800 focus:ring-4 focus:ring-slate-800/10 outline-none transition-all font-medium text-slate-700"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl bg-slate-900 text-white font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 mt-6"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Secure Access'}
                </button>
              </form>
            </div>
          )}

          {/* Developer Bypass (Hidden in real prod, kept for demo) */}
          <div className="mt-12 pt-6 border-t border-slate-100">
            <p className="text-center text-[9px] uppercase tracking-widest text-slate-400 mb-4 font-bold flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-secondary" /> Presentation Quick Access
            </p>
            <div className="flex justify-center gap-4">
              <button onClick={() => handleQuickLogin('ADMIN')} className="text-[10px] font-bold px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">Admin</button>
              <button onClick={() => handleQuickLogin('STAFF')} className="text-[10px] font-bold px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">Staff</button>
              <button onClick={() => { setLoginMode('CUSTOMER'); setOtpStep('OTP'); setOtp(['1', '2', '3', '4']); }} className="text-[10px] font-bold px-3 py-1.5 bg-brand-secondary/10 text-brand-secondary rounded-lg hover:bg-brand-secondary/20 transition-colors">Mock OTP</button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
