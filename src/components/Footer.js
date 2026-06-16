'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Send, ArrowUp } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { addToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    
    addToast('Thanks for subscribing! Enjoy 10% off your next purchase.', 'success');
    setEmail('');
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerLinks = [
    { label: 'Shop Catalog', href: '/products' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'User Dashboard', href: '/dashboard' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms & Conditions', href: '/terms' },
  ];

  return (
    <footer className="bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-900 transition-colors duration-300 relative overflow-hidden">
      
      {/* Top Border Accent Glow */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      {/* Main Columns */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Brand Info (col-span-5) */}
          <div className="md:col-span-5 flex flex-col gap-5">
            <Link href="/" className="w-fit flex items-center gap-2.5 group">
              {/* Titan Gear Logo SVG */}
              <svg className="w-9 h-9 text-primary transition-transform duration-300 group-hover:rotate-12" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="6" strokeDasharray="12 6" />
                <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="3" />
                <path d="M36 38H64M50 38V68" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
              </svg>
              <span className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">
                TITAN<span className="text-primary font-bold">GEAR</span>
              </span>
            </Link>
            <p className="text-sm text-slate-550 dark:text-slate-400 leading-relaxed max-w-sm">
              Your premium gear station. Elevate your performance with elite sports equipment, athletic jerseys, and high-performance footwear.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-3 mt-1">
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-450 hover:text-slate-950 dark:hover:text-white hover:bg-primary dark:hover:bg-primary transition-all duration-300 hover:scale-105" aria-label="Facebook">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-450 hover:text-slate-950 dark:hover:text-white hover:bg-primary dark:hover:bg-primary transition-all duration-300 hover:scale-105" aria-label="Twitter">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/></svg>
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-450 hover:text-slate-950 dark:hover:text-white hover:bg-primary dark:hover:bg-primary transition-all duration-300 hover:scale-105" aria-label="Instagram">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
            </div>
          </div>

          {/* Quick Links (col-span-3) */}
          <div className="md:col-span-3 flex flex-col gap-5">
            <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Useful Links</h4>
            <ul className="grid grid-cols-1 gap-2.5 text-sm">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-slate-550 dark:text-slate-400 hover:text-primary dark:hover:text-primary transition-all duration-200 flex items-center gap-1 group">
                    <span className="h-[1px] w-0 bg-primary group-hover:w-1.5 transition-all duration-200" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter (col-span-4) */}
          <div className="md:col-span-4 flex flex-col gap-5">
            <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Newsletter</h4>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-slate-400 dark:placeholder-slate-500"
              />
              <button
                type="submit"
                className="bg-primary text-slate-950 px-3.5 py-2 rounded-xl hover:bg-primary-hover active:scale-95 transition-all cursor-pointer shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            
            {/* Contact details */}
            <div className="flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-900">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>New Delhi, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>support@titangear.com</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Banner bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center mt-10 pt-6 border-t border-slate-100 dark:border-slate-900 text-xs text-slate-550 dark:text-slate-500 gap-4">
          <div className="text-center sm:text-left">
            <span>© {new Date().getFullYear()} Titan Gear Platform. All rights reserved.</span>
          </div>
          
          {/* Payment Badges & Back to Top */}
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-3 opacity-50 dark:opacity-40">
              <svg className="h-3.5 w-auto fill-current" viewBox="0 0 36 12">
                <path d="M14.6 11.6L16.2 2H19l-1.6 9.6h-2.8zM27.7 2.2c-.6-.2-1.5-.4-2.6-.4-2.9 0-4.9 1.5-4.9 3.6 0 1.6 1.4 2.5 2.5 3 .9.5 1.5.8 1.5 1.3 0 .7-.9 1.1-1.8 1.1-1.2 0-1.8-.2-2.8-.6l-.4-.2-.4 2.4c.7.3 1.9.6 3.1.6 3.1 0 5.1-1.5 5.1-3.8 0-1.3-.8-2.2-2.5-3-.9-.5-1.5-.8-1.5-1.3 0-.6.7-1 1.6-1.1 1 0 1.7.2 2.2.4l.3.1.7-2.6zM35.6 2h-2.2c-.7 0-1.2.4-1.5 1l-4.3 8.6h3L31.2 9h3.6l.3 2.6H38L35.6 2zm-3.6 4.7l1.7-4.1.9 4.1h-2.6zM8.3 2H3.7L1.2 7.7V8.1L.1 3c0-.6.5-1 1.1-1H5.8L8.3 11.6H11.5L16.2 2H11.7L8.3 2z"/>
              </svg>
              <svg className="h-4.5 w-auto fill-current" viewBox="0 0 30 20">
                <path d="M10 17A7 7 0 1110 3a7 7 0 010 14z" fillOpacity=".7"/>
                <path d="M20 17A7 7 0 1020 3a7 7 0 000 14z" fillOpacity=".7"/>
              </svg>
            </div>
            
            <button
              onClick={handleBackToTop}
              className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-primary dark:hover:bg-primary rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
              title="Back to Top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
