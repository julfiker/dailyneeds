
import React from 'react';
import { Language, User, CartItem } from '../types';

interface CheckoutPageProps {
  lang: Language;
  user: User;
  items: CartItem[];
  onPlaceOrder: () => void;
  onBack: () => void;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ lang, user, items, onPlaceOrder, onBack }) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = 2.00;
  const total = subtotal + deliveryFee;

  const t = {
    en: {
      title: "Complete Your Order",
      summary: "Order Summary",
      delivery: "Delivery Information",
      payment: "Payment Method",
      place: "Place Order",
      total: "Total",
      subtotal: "Subtotal",
      fee: "Delivery Fee",
      cod: "Cash on Delivery",
      back: "Back to Shop",
      address: "Address",
      phone: "Phone"
    },
    bn: {
      title: "আপনার অর্ডার সম্পন্ন করুন",
      summary: "অর্ডারের সারসংক্ষেপ",
      delivery: "ডেলিভারি তথ্য",
      payment: "পেমেন্ট পদ্ধতি",
      place: "অর্ডার দিন",
      total: "মোট",
      subtotal: "উপ-মোট",
      fee: "ডেলিভারি ফি",
      cod: "ক্যাশ অন ডেলিভারি",
      back: "দোকানে ফিরে যান",
      address: "ঠিকানা",
      phone: "ফোন"
    }
  }[lang];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 mb-8 group transition-colors">
        <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        {t.back}
      </button>

      <h1 className="text-3xl font-black text-slate-900 mb-8">{t.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 mb-4">{t.delivery}</h2>
            <div className="space-y-3 text-slate-600">
              <div className="flex gap-2">
                <span className="font-semibold w-24 shrink-0 text-slate-400">Name:</span>
                <span className="text-slate-900 font-medium">{user.name}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-semibold w-24 shrink-0 text-slate-400">{t.phone}:</span>
                <span className="text-slate-900">{user.mobile}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-semibold w-24 shrink-0 text-slate-400">{t.address}:</span>
                <span className="text-slate-900">{user.address}</span>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 mb-4">{t.payment}</h2>
            <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50">
              <div className="bg-emerald-500 text-white p-2 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-emerald-900">{t.cod}</p>
                <p className="text-xs text-emerald-700">Pay when you receive items</p>
              </div>
            </div>
          </section>
        </div>

        <div>
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 sticky top-24">
            <h2 className="text-xl font-bold text-slate-800 mb-4">{t.summary}</h2>
            <div className="divide-y divide-slate-50 mb-6 max-h-64 overflow-y-auto">
              {items.map(item => (
                <div key={item.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                  </div>
                  <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 py-4 border-t border-slate-100">
              <div className="flex justify-between text-slate-500">
                <span>{t.subtotal}</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{t.fee}</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-black text-slate-900 pt-4">
                <span>{t.total}</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={onPlaceOrder}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]"
            >
              {t.place}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
