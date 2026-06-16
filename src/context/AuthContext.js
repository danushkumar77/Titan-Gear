'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { addToast } = useToast();

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      } else {
        setUser(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user');
        }
      }
    } catch (err) {
      console.error('Error fetching current user:', err);
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch user profile on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error('Error parsing user from localStorage:', e);
        }
      }
    }
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Login handler
  const login = async (email, password, rememberMe) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        addToast(data.message || 'Login successful!', 'success');
        
        // Redirect based on role
        if (data.user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
        return { success: true };
      } else {
        addToast(data.message || 'Login failed. Please check credentials.', 'error');
        return { success: false, message: data.message };
      }
    } catch (err) {
      console.error('Login error:', err);
      addToast('Something went wrong. Please try again.', 'error');
      return { success: false, message: 'Connection error' };
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const signup = async (name, email, phone, password, confirmPassword) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        addToast(data.message || 'Account created successfully!', 'success');
        router.push('/login');
        return { success: true };
      } else {
        addToast(data.message || 'Registration failed.', 'error');
        return { success: false, message: data.message };
      }
    } catch (err) {
      console.error('Registration error:', err);
      addToast('Something went wrong. Please try again.', 'error');
      return { success: false, message: 'Connection error' };
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setUser(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user');
        }
        addToast('Logged out successfully.', 'success');
        router.push('/login');
        router.refresh();
      } else {
        addToast('Logout failed.', 'error');
      }
    } catch (err) {
      console.error('Logout error:', err);
      addToast('Something went wrong.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (name, phone, address) => {
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, address }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        addToast('Profile updated successfully.', 'success');
        return { success: true };
      } else {
        addToast(data.message || 'Profile update failed.', 'error');
        return { success: false };
      }
    } catch (error) {
      console.error('Profile update error:', error);
      addToast('Something went wrong.', 'error');
      return { success: false };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateProfile, refreshUser: fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
