
import React, { useState } from 'react';
import { Language, User } from '../types';

interface AuthProps {
  lang: Language;
  onLogin: (user: User) => void;
  onCancel: () => void;
}

const Auth: React.FC<AuthProps> = ({ lang, onLogin, onCancel }) => {
  const [step, setStep] = useState<'mobile' | 'otp' | 'register'>('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const t = {
    en: {
      login: "Login",
      register: "Create Account",
      mobile: "Mobile Number",
      mobilePlaceholder: "01XXXXXXXXX",
      otp: "Enter OTP",
      otpPlaceholder: "123456",
      name: "Full Name",
      address: "Delivery Address",
      sendOtp: "Send OTP",
      verify: "Verify & Login",
      complete: "Complete Registration",
      back: "Go Back",
      otpError: "Invalid OTP. Use 123456",
      welcome: "Welcome to DailyWise Mart"
    },
    bn: {
      login: "লগইন",
      register: "অ্যাকাউন্ট তৈরি করুন",
      mobile: "মোবাইল নম্বর",
      mobilePlaceholder: "০১XXXXXXXXX",
      otp: "OTP লিখুন",
      otpPlaceholder: "১২৩৪৫৬",
      name: "পুরো নাম",
      address: "ডেলিভারি ঠিকানা",
      sendOtp: "OTP পাঠান",
      verify: "যাচাই করুন",
      complete: "নিবন্ধন সম্পন্ন করুন",
      back: "ফিরে যান",
      otpError: "ভুল OTP। ১২৩৪৫৬ ব্যবহার করুন",
      welcome: "DailyWise মার্টে স্বাগতম"
    }
  }[lang];

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobile.length >= 10) {
      setStep('otp');
      setError('');
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '123456') {
      // Check if user exists in local storage
      const savedUsers = JSON.parse(localStorage.getItem('dw_users') || '[]');
      const user = savedUsers.find((u: User) => u.mobile === mobile);
      
      if (user) {
        onLogin(user);
      } else {
        setStep('register');
      }
      setError('');
    } else {
      setError(t.otpError);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      mobile,
      address
    };
    const savedUsers = JSON.parse(localStorage.getItem('dw_users') || '[]');
    localStorage.setItem('dw_users', JSON.stringify([...savedUsers, newUser]));
    onLogin(newUser);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-fade-in">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              {step === 'register' ? t.register : t.login}
            </h2>
            <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="text-slate-500 mb-8">{t.welcome}</p>

          {step === 'mobile' && (
            <form onSubmit={handleMobileSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.mobile}</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder={t.mobilePlaceholder}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all">
                {t.sendOtp}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.otp}</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder={t.otpPlaceholder}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-center text-2xl tracking-widest"
                />
              </div>
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all">
                {t.verify}
              </button>
              <button type="button" onClick={() => setStep('mobile')} className="w-full text-slate-500 text-sm hover:underline">
                {t.back}
              </button>
            </form>
          )}

          {step === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.name}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.address}</label>
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all">
                {t.complete}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
