'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart3, 
  ShoppingBag, 
  Layers, 
  Receipt, 
  Users, 
  CreditCard, 
  MessageSquare, 
  Image as ImageIcon,
  ArrowLeft, 
  LogOut 
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const menuItems = [
    { label: 'Dashboard', href: '/admin', icon: BarChart3 },
    { label: 'Products', href: '/admin/products', icon: ShoppingBag },
    { label: 'Categories', href: '/admin/categories', icon: Layers },
    { label: 'Orders', href: '/admin/orders', icon: Receipt },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Payments', href: '/admin/payments', icon: CreditCard },
    { label: 'Reviews', href: '/admin/reviews', icon: MessageSquare },
    { label: 'Banners', href: '/admin/banners', icon: ImageIcon },
  ];

  const isActive = (href) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 shrink-0 bg-slate-900 border-r border-slate-800 text-slate-400 flex flex-col h-screen fixed left-0 top-0 z-30 transition-all duration-300">
      
      {/* Brand logo in admin */}
      <div className="h-20 border-b border-slate-800 flex items-center px-6">
        <span className="text-xl font-black tracking-tighter text-white flex items-center gap-2 group">
          {/* Titan Gear Logo SVG */}
          <svg className="w-7 h-7 text-primary transition-transform duration-300 group-hover:rotate-12" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="6" strokeDasharray="12 6" />
            <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="3" />
            <path d="M36 38H64M50 38V68" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
          </svg>
          <span>TITAN<span className="text-primary font-bold">ADMIN</span></span>
        </span>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-250 ${
                isActive(item.href)
                  ? 'bg-primary text-slate-950 shadow-lg shadow-primary/15'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Utilities */}
      <div className="p-4 border-t border-slate-800 space-y-1.5 bg-slate-900/50">
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" />
          Back to Store
        </Link>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          Log Out
        </button>
      </div>
    </aside>
  );
}
