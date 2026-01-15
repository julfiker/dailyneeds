
import React from 'react';
import { Language, User } from '../types';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  lang: Language;
  onSetLang: (lang: Language) => void;
  currentUser: User | null;
  onLogout: () => void;
  onLoginClick: () => void;
  showCart?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ 
  cartCount, onOpenCart, lang, onSetLang, currentUser, onLogout, onLoginClick, showCart = true 
}) => {
  const t = {
    en: { home: "Home", categories: "Categories", mart: "Mart", login: "Login", logout: "Logout" },
    bn: { home: "হোম", categories: "বিভাগ", mart: "মার্ট", login: "লগইন", logout: "লগআউট" }
  }[lang];

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-40 border-b border-slate-100">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
          <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <span className="text-xl font-black text-slate-800 tracking-tight">DailyWise <span className="text-emerald-600">{t.mart}</span></span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl mr-2">
            <button 
              onClick={() => onSetLang('en')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${lang === 'en' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              EN
            </button>
            <button 
              onClick={() => onSetLang('bn')}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${lang === 'bn' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              বাংলা
            </button>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2 mr-2">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-slate-800 leading-tight">{currentUser.name}</p>
                <button onClick={onLogout} className="text-[10px] text-red-500 hover:underline">{t.logout}</button>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                {currentUser.name[0].toUpperCase()}
              </div>
            </div>
          ) : (
            <button 
              onClick={onLoginClick}
              className="text-sm font-bold text-emerald-600 hover:bg-emerald-50 px-4 py-2 rounded-xl transition-colors"
            >
              {t.login}
            </button>
          )}
          
          {showCart && (
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-slate-600 hover:text-emerald-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
