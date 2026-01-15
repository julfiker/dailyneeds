
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import AISearchBar from './components/AISearchBar';
import CartSidebar from './components/CartSidebar';
import Auth from './components/Auth';
import CheckoutPage from './components/CheckoutPage';
import { Product, CartItem, AIRecommendation, Language, User, AppView } from './types';
import { PRODUCTS } from './constants';
import { getAIRecommendations } from './services/geminiService';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [view, setView] = useState<AppView>('shop');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [aiResult, setAiResult] = useState<{ recommendations: AIRecommendation[], explanation: string, transcription?: string } | null>(null);
  const [currentSearchQuery, setCurrentSearchQuery] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Load user from local storage
  useEffect(() => {
    const savedUser = localStorage.getItem('dw_current_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const t = {
    en: {
      heroTitle: "Smart Daily Needs",
      heroSubtitle: "Powered by AI",
      heroDesc: "Describe your situation, needs, or meal ideas, and let our AI curate the perfect grocery list for you.",
      aiInsight: "AI Recommendation Insight",
      clear: "Clear filters",
      transcribed: "Transcribed audio:"
    },
    bn: {
      heroTitle: "স্মার্ট নিত্যপ্রয়োজনীয়",
      heroSubtitle: "AI দ্বারা চালিত",
      heroDesc: "আপনার অবস্থা, প্রয়োজন বা খাবারের আইডিয়া বলুন, এবং আমাদের AI আপনার জন্য উপযুক্ত গ্রোসারি লিস্ট তৈরি করে দিবে।",
      aiInsight: "AI সুপারিশ অন্তর্দৃষ্টি",
      clear: "ফিল্টার মুছুন",
      transcribed: "অডিও থেকে টেক্সট:"
    }
  }[lang];

  const handleAddToCart = useCallback((product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const handleUpdateQuantity = useCallback((id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  }, []);

  const handleRemoveFromCart = useCallback((id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleAISearch = async (query: string) => {
    setIsSearching(true);
    setCurrentSearchQuery(query);
    const result = await getAIRecommendations(query, lang);
    setAiResult(result);
    setIsSearching(false);
  };

  const handleVoiceSearch = async (audioData: { data: string, mimeType: string }) => {
    setIsSearching(true);
    setCurrentSearchQuery("");
    const result = await getAIRecommendations(audioData, lang);
    setAiResult(result);
    if (result.transcription) setCurrentSearchQuery(result.transcription);
    setIsSearching(false);
  };

  const handleGoToCheckout = () => {
    if (!currentUser) {
      setIsAuthOpen(true);
      setIsCartOpen(false);
    } else {
      setView('checkout');
      setIsCartOpen(false);
    }
  };

  const handlePlaceOrder = () => {
    const msg = lang === 'bn' 
      ? "আপনার অর্ডারের জন্য ধন্যবাদ! আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।" 
      : "Thank you for your order! We will contact you shortly.";
    alert(msg);
    setCartItems([]);
    setView('shop');
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('dw_current_user', JSON.stringify(user));
    setIsAuthOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('dw_current_user');
    setView('shop');
  };

  const filteredProducts = useMemo(() => {
    if (!aiResult) return PRODUCTS;
    const recommendedIds = aiResult.recommendations.map(r => r.productId);
    const recommended = PRODUCTS.filter(p => recommendedIds.includes(p.id));
    const others = PRODUCTS.filter(p => !recommendedIds.includes(p.id));
    return [...recommended, ...others];
  }, [aiResult]);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar 
        cartCount={cartCount} 
        onOpenCart={() => setIsCartOpen(true)} 
        lang={lang} 
        onSetLang={setLang}
        currentUser={currentUser}
        onLogout={handleLogout}
        onLoginClick={() => setIsAuthOpen(true)}
        showCart={view === 'shop'}
      />

      <main className="flex-grow container mx-auto px-4 pt-24 pb-12">
        {view === 'shop' && (
          <>
            <div className="text-center mb-10">
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-4 tracking-tight">
                {t.heroTitle} <span className="text-emerald-600">{t.heroSubtitle}</span>
              </h1>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                {t.heroDesc}
              </p>
            </div>

            <AISearchBar 
              onSearch={handleAISearch} 
              onVoiceSearch={handleVoiceSearch}
              isLoading={isSearching} 
              lang={lang}
            />

            {aiResult && !isSearching && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 mb-8 max-w-3xl mx-auto flex gap-4 items-start animate-fade-in relative">
                <div className="bg-emerald-100 p-2 rounded-full text-emerald-600 mt-1 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-emerald-800 font-bold mb-1">{t.aiInsight}</h4>
                  {currentSearchQuery && (
                    <p className="text-slate-500 text-sm italic mb-2">
                      {aiResult.transcription ? `${t.transcribed} ` : ''}"{currentSearchQuery}"
                    </p>
                  )}
                  <p className="text-slate-700 leading-relaxed">{aiResult.explanation}</p>
                  <button 
                    onClick={() => { setAiResult(null); setCurrentSearchQuery(""); }}
                    className="mt-3 text-xs text-slate-400 hover:text-slate-600 underline"
                  >
                    {t.clear}
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(product => {
                const recommendation = aiResult?.recommendations.find(r => r.productId === product.id);
                return (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onAddToCart={handleAddToCart}
                    reason={recommendation?.reason}
                  />
                );
              })}
            </div>
          </>
        )}

        {view === 'checkout' && currentUser && (
          <CheckoutPage 
            lang={lang} 
            user={currentUser} 
            items={cartItems} 
            onPlaceOrder={handlePlaceOrder}
            onBack={() => setView('shop')}
          />
        )}
      </main>

      <CartSidebar 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemoveFromCart}
        onCheckout={handleGoToCheckout}
      />

      {isAuthOpen && (
        <Auth 
          lang={lang} 
          onLogin={handleLogin} 
          onCancel={() => setIsAuthOpen(false)} 
        />
      )}

      <style>{`
        @keyframes slide-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-in { animation: slide-in 0.3s ease-out forwards; }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;
