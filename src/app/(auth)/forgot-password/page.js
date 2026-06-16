'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToast } = useToast();
  
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [simulatedToken, setSimulatedToken] = useState('');

  // Extract token on mount
  useEffect(() => {
    const t = searchParams.get('token');
    if (t) {
      setToken(t);
    }
  }, [searchParams]);

  // Request Reset Link Flow
  const handleRequestLink = async (e) => {
    e.preventDefault();
    if (!email) {
      addToast('Please enter your email address.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setEmailSent(true);
        addToast(data.message || 'Reset link sent.', 'success');
        // Expose token for simulated sandbox click
        if (data.resetToken) {
          setSimulatedToken(data.resetToken);
        }
      } else {
        addToast(data.message || 'Error requesting reset link.', 'error');
      }
    } catch (err) {
      console.error('Request reset link error:', err);
      addToast('Something went wrong.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset Password Flow
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      addToast('Please fill in both password fields.', 'warning');
      return;
    }

    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    if (password.length < 6) {
      addToast('Password must be at least 6 characters.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();

      if (res.ok) {
        addToast(data.message || 'Password reset successful!', 'success');
        router.push('/login');
      } else {
        addToast(data.message || 'Failed to reset password.', 'error');
      }
    } catch (err) {
      console.error('Reset password error:', err);
      addToast('Something went wrong.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Reset Password Screen (when token is in URL)
  if (token) {
    return (
      <div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl transition-colors duration-300">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Set New Password</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">Please enter your new secure password below</p>
        
        <form onSubmit={handleResetPassword} className="space-y-4">
          {/* Password Input */}
          <div className="space-y-1">
            <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400 block">
              New Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-11 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-450 dark:placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password Input */}
          <div className="space-y-1">
            <label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-400 block">
              Confirm New Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-11 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-450 dark:placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary hover:bg-primary-hover text-slate-950 font-bold py-3.5 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg shadow-primary/10 disabled:opacity-50 mt-3"
          >
            {submitting ? 'Resetting...' : 'Update Password'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    );
  }

  // 2. Request link success confirmation screen
  if (emailSent) {
    return (
      <div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl text-center transition-colors duration-300">
        <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Check Your Inbox</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium leading-relaxed">
          If the email <b>{email}</b> matches an active account, we have sent password reset instructions.
        </p>

        {simulatedToken && (
          <div className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl mb-6 text-left">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Simulated Sandbox Link</p>
            <p className="text-xs text-slate-450 dark:text-slate-550 mb-3">Since we are in a local environment, click the button below to directly simulate clicking the reset link from the email:</p>
            <button
              onClick={() => {
                setToken(simulatedToken);
              }}
              className="text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-primary py-2 px-4 rounded-xl cursor-pointer"
            >
              Simulate Password Reset
            </button>
          </div>
        )}

        <div className="text-sm font-semibold">
          <Link href="/login" className="text-primary hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  // 3. Request Link Email Screen
  return (
    <div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl transition-colors duration-300">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Forgot Password?</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium leading-relaxed">
        Enter your email address and we will send you a secure link to reset your account password.
      </p>
      
      <form onSubmit={handleRequestLink} className="space-y-5">
        {/* Email Input */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-555 dark:text-slate-400 block">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500">
              <Mail className="w-5 h-5" />
            </span>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-primary hover:bg-primary-hover text-slate-950 font-bold py-3.5 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Sending Link...' : 'Send Reset Link'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>

      {/* Redirect back to login */}
      <div className="mt-8 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
        Remembered your credentials?{' '}
        <Link href="/login" className="text-primary hover:underline">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-black p-4 relative overflow-hidden transition-colors duration-300">
      
      {/* Background Graphic Accents */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        
        {/* Logo Header */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2.5 mb-2 group">
            {/* Titan Gear Logo SVG */}
            <svg className="w-9 h-9 text-primary transition-transform duration-300 group-hover:rotate-12" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="6" strokeDasharray="12 6" />
              <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="3" />
              <path d="M36 38H64M50 38V68" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
            </svg>
            <span className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
              TITAN<span className="text-primary font-bold">GEAR</span>
            </span>
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center font-medium">Reset your account access</p>
        </div>

        <Suspense fallback={
          <div className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-205 dark:border-slate-800 rounded-3xl p-8 shadow-2xl text-center py-16 text-slate-500 dark:text-slate-400">
            Loading security check...
          </div>
        }>
          <ForgotPasswordContent />
        </Suspense>
      </div>
    </main>
  );
}
