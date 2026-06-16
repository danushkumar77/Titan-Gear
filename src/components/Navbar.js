'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, User, Menu, X, LogOut, ShieldAlert, LayoutDashboard, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { getCartTotals } = useCart();
  const pathname = usePathname();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [theme, setTheme] = useState('light');

  const { totalQty } = getCartTotals();

  // Load and apply theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);


  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };


  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/products' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact Us', href: '/contact' },
  ];

  const isActive = (href) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2.5 group">
              {/* Titan Gear Logo SVG */}
              <svg className="w-9 h-9 text-primary transition-transform duration-300 group-hover:rotate-45" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 20C47.2 20 45 17.8 45 15C45 12.2 47.2 10 50 10C52.8 10 55 12.2 55 15C55 17.8 52.8 20 50 20Z" fill="currentColor"/>
                <path d="M50 90C47.2 90 45 87.8 45 85C45 82.2 47.2 80 50 80C52.8 80 55 82.2 55 85C55 87.8 52.8 90 50 90Z" fill="currentColor"/>
                <path d="M20 50C20 47.2 17.8 45 15 45C12.2 45 10 47.2 10 50C10 52.8 12.2 55 15 55C17.8 55 20 52.8 20 50Z" fill="currentColor"/>
                <path d="M90 50C90 47.2 87.8 45 85 45C82.2 45 80 47.2 80 50C80 52.8 82.2 55 85 55C87.8 55 90 52.8 90 50Z" fill="currentColor"/>
                <path d="M28.8 28.8C26.8 28.8 25.2 27.2 25.2 25.2C25.2 23.2 26.8 21.6 28.8 21.6C30.8 21.6 32.4 23.2 32.4 25.2C32.4 27.2 30.8 28.8 28.8 28.8Z" fill="currentColor"/>
                <path d="M71.2 71.2C69.2 71.2 67.6 69.6 67.6 67.6C67.6 65.6 69.2 64 71.2 64C73.2 64 74.8 65.6 74.8 67.6C74.8 69.6 73.2 71.2 71.2 71.2Z" fill="currentColor"/>
                <path d="M28.8 71.2C26.8 71.2 25.2 69.6 25.2 67.6C25.2 65.6 26.8 64 28.8 64C30.8 64 32.4 65.6 32.4 67.6C32.4 69.6 30.8 71.2 28.8 71.2Z" fill="currentColor"/>
                <path d="M71.2 28.8C69.2 28.8 67.6 27.2 67.6 25.2C67.6 23.2 69.2 21.6 71.2 21.6C73.2 21.6 74.8 23.2 74.8 25.2C74.8 27.2 73.2 28.8 71.2 28.8Z" fill="currentColor"/>
                <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="6" />
                <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="3" />
                <path d="M40 38H60M50 38V62" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
              </svg>
              <span className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">
                TITAN<span className="text-primary font-bold">GEAR</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`text-sm font-semibold transition-colors ${
                  isActive(link.href)
                    ? 'text-primary'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side Icons */}
          <div className="hidden md:flex items-center space-x-5">

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white bg-white dark:bg-slate-900 transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center shadow-sm cursor-pointer"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            </button>

            {/* Cart Icon with badge */}
            <Link
              href="/cart"
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalQty > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-slate-950 font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-950 animate-pulse">
                  {totalQty}
                </span>
              )}
            </Link>


            {/* User Dropdown Profile Menu */}
            <div className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white transition-all cursor-pointer"
                  >
                    <User className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold max-w-[100px] truncate">{user.name}</span>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2.5 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs text-slate-400 font-medium">Logged in as</p>
                        <p className="text-sm font-bold truncate text-slate-800 dark:text-slate-200">{user.email}</p>
                      </div>

                      {user.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                        >
                          <ShieldAlert className="w-4 h-4 text-rose-500" />
                          Admin Panel
                        </Link>
                      )}

                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                      >
                        <LayoutDashboard className="w-4 h-4 text-primary" />
                        User Dashboard
                      </Link>

                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-primary transition-colors px-3 py-1.5"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="text-sm font-bold bg-primary text-slate-950 hover:bg-primary-hover px-4 py-2 rounded-xl transition-all hover:scale-105"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-3">

            {/* Mobile Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            </button>

            {/* Cart Link */}
            <Link href="/cart" className="relative p-2 text-slate-600 dark:text-slate-300">

              <ShoppingCart className="w-5 h-5" />
              {totalQty > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-slate-950 font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {totalQty}
                </span>
              )}
            </Link>

            {/* Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 pt-2 pb-6 space-y-3 shadow-xl transition-all">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-xl text-base font-semibold ${
                isActive(link.href)
                  ? 'bg-slate-100 dark:bg-slate-900 text-primary'
                  : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900/60'
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-1 text-sm font-bold text-slate-900 dark:text-white">
                  Welcome, {user.name}
                </div>
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-semibold text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-900"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  User Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 px-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center font-semibold text-sm border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center font-bold text-sm bg-primary text-slate-950 py-2.5 rounded-xl hover:bg-primary-hover"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
