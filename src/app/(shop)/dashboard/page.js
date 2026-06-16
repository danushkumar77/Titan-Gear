'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  ShoppingBag, 
  MapPin, 
  LogOut, 
  ChevronRight, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  XCircle 
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function UserDashboard() {
  const { user, logout, updateProfile } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // orders, profile, address
  
  // Selected Order for tracking details
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Forms state
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: ''
  });

  const [addressForm, setAddressForm] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  // Prefill profile values
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || ''
      });
      setAddressForm({
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        zipCode: user.address?.zipCode || '',
        country: user.address?.country || 'India',
      });
    }
  }, [user]);

  // Load orders history
  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders || []);
          
          // Select most recent order by default for tracking
          if (data.orders?.length > 0) {
            setSelectedOrder(data.orders[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching user orders:', err);
      } finally {
        setLoadingOrders(false);
      }
    }
    loadOrders();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name) {
      addToast('Name is required.', 'warning');
      return;
    }

    setSavingProfile(true);
    const result = await updateProfile(profileForm.name, profileForm.phone, user.address);
    setSavingProfile(false);
  };

  const handleUpdateAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    const result = await updateProfile(user.name, user.phone, addressForm);
    setSavingAddress(false);
  };

  // Helper for tracking visual stepper
  const renderTrackingStepper = (status) => {
    const steps = [
      { key: 'Pending', label: 'Order Placed', icon: Clock },
      { key: 'Processing', label: 'Processing', icon: Package },
      { key: 'Shipped', label: 'Shipped', icon: Truck },
      { key: 'Delivered', label: 'Delivered', icon: CheckCircle }
    ];

    if (status === 'Cancelled') {
      return (
        <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 p-4 rounded-2xl flex items-center gap-3 text-rose-500">
          <XCircle className="w-5 h-5 shrink-0" />
          <div className="text-xs font-bold uppercase tracking-wider">Order Status: Cancelled</div>
        </div>
      );
    }

    // Determine current index
    const currentIndex = steps.findIndex((step) => step.key === status);

    return (
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-4 w-full">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.key} className="flex-1 flex flex-row sm:flex-col items-center gap-3 sm:gap-2 w-full relative">
              
              {/* Stepper node bubble */}
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCompleted 
                    ? 'bg-primary text-slate-950 border-primary shadow-md shadow-primary/10'
                    : 'bg-transparent text-slate-400 border-slate-200 dark:border-slate-800'
                } ${isCurrent ? 'ring-4 ring-primary/20 animate-pulse' : ''}`}
              >
                <StepIcon className="w-5 h-5" />
              </div>

              {/* Step info label */}
              <div className="text-left sm:text-center">
                <span className={`text-xs font-bold block ${isCompleted ? 'text-slate-850 dark:text-white' : 'text-slate-400'}`}>
                  {step.label}
                </span>
                {isCurrent && <span className="text-[9px] font-bold text-primary uppercase tracking-wide">Current Status</span>}
              </div>

              {/* Stepper connector line (Desktop only) */}
              {index < steps.length - 1 && (
                <div 
                  className={`hidden sm:block absolute top-5 left-[calc(50%+20px)] right-[calc(-50%+20px)] h-0.5 z-0 transition-colors ${
                    index < currentIndex ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              )}

            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-slate-950 transition-colors min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8">
          User Dashboard
        </h1>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left: Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-2">
              
              {/* User profile info header */}
              <div className="flex items-center gap-3 pb-5 border-b border-slate-100 dark:border-slate-800/80 mb-3">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex flex-col">
                  <span className="font-extrabold text-slate-850 dark:text-white text-base truncate">{user?.name}</span>
                  <span className="text-xs text-slate-400 truncate">{user?.email}</span>
                </div>
              </div>

              {/* Menu items */}
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-primary text-slate-950 shadow-md shadow-primary/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag className="w-4.5 h-4.5" />
                  My Orders
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-primary text-slate-950 shadow-md shadow-primary/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <User className="w-4.5 h-4.5" />
                  Profile Details
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('address')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  activeTab === 'address'
                    ? 'bg-primary text-slate-950 shadow-md shadow-primary/10'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <MapPin className="w-4.5 h-4.5" />
                  Saved Address
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer transition-colors"
              >
                <LogOut className="w-4.5 h-4.5" />
                Log Out
              </button>

            </div>
          </div>

          {/* Right: Tab content (Lg: col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-8">
            
            {/* Tab 1: Orders History & Tracking */}
            {activeTab === 'orders' && (
              <div className="flex flex-col gap-6">
                
                {/* Visual Order Stepper (Selected Order Details) */}
                {selectedOrder && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
                    <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80 mb-6">
                      <div>
                        <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">Active Order Tracking</span>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white">Order #{selectedOrder._id.substring(18)}</h3>
                      </div>
                      <div className="flex gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                          selectedOrder.paymentStatus === 'Paid' 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' 
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30'
                        }`}>
                          Payment: {selectedOrder.paymentStatus}
                        </span>
                      </div>
                    </div>
                    {renderTrackingStepper(selectedOrder.orderStatus)}
                  </div>
                )}

                {/* Orders History Grid */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col gap-4">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                    Order History
                  </h3>

                  {loadingOrders ? (
                    <div className="py-8 text-center flex justify-center"><Spinner /></div>
                  ) : orders.length > 0 ? (
                    <div className="flex flex-col gap-4 overflow-y-auto max-h-[400px] pr-1">
                      {orders.map((order) => (
                        <div 
                          key={order._id}
                          onClick={() => setSelectedOrder(order)}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            selectedOrder?._id === order._id
                              ? 'border-primary bg-primary/5 shadow-md shadow-primary/5'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-100 dark:bg-slate-950 rounded-xl text-slate-500 shrink-0">
                              <Package className="w-6 h-6" />
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-900 dark:text-white text-sm">Order #{order._id.substring(18)}</span>
                              <span className="text-[10px] text-slate-500">
                                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                            <div className="text-right">
                              <span className="text-sm font-bold text-slate-900 dark:text-white block">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                              <span className="text-[10px] text-slate-400">{order.products.length} Products</span>
                            </div>

                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                              order.orderStatus === 'Delivered'
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                                : order.orderStatus === 'Cancelled'
                                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                                : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20'
                            }`}>
                              {order.orderStatus}
                            </span>
                          </div>

                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
                      <span className="text-sm font-bold">No orders found.</span>
                      <span className="text-xs text-slate-500">Go shop our catalog to make your first transaction!</span>
                    </div>
                  )}

                </div>

              </div>
            )}

            {/* Tab 2: Profile details */}
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
                <h3 className="text-lg font-black text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
                  Account Details
                </h3>

                <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all hover:scale-105 active:scale-95 shadow shadow-primary/10 cursor-pointer disabled:opacity-55"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </form>
              </div>
            )}

            {/* Tab 3: Saved Address */}
            {activeTab === 'address' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
                <h3 className="text-lg font-black text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
                  Saved Address
                </h3>

                <form onSubmit={handleUpdateAddress} className="space-y-4 max-w-lg">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Street Address</label>
                    <input
                      type="text"
                      placeholder="Street name, building info"
                      value={addressForm.street}
                      onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">City</label>
                      <input
                        type="text"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">State</label>
                      <input
                        type="text"
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">ZIP Code</label>
                      <input
                        type="text"
                        value={addressForm.zipCode}
                        onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Country</label>
                      <input
                        type="text"
                        value={addressForm.country}
                        onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all hover:scale-105 active:scale-95 shadow shadow-primary/10 cursor-pointer disabled:opacity-55"
                  >
                    {savingAddress ? 'Saving...' : 'Save Address'}
                  </button>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
