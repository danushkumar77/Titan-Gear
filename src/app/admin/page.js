'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Package, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingUp, 
  Activity 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import Spinner from '@/components/Spinner';
import { useToast } from '@/context/ToastContext';

export default function AdminDashboardPage() {
  const { addToast } = useToast();
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function loadStats() {
      try {
        const res = await fetch('/api/admin/stats');
        if (res.ok) {
          const data = await res.json();
          setStatsData(data);
        } else {
          addToast('Failed to load dashboard metrics.', 'error');
        }
      } catch (err) {
        console.error('Error fetching admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[70vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  const { stats, lowStockProducts, recentOrders, salesChartData, topSellingProducts } = statsData || {
    stats: { totalRevenue: 0, totalOrders: 0, totalProducts: 0, totalUsers: 0 },
    lowStockProducts: [],
    recentOrders: [],
    salesChartData: [],
    topSellingProducts: []
  };

  const kpis = [
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20' },
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-primary bg-primary/5 dark:bg-primary/10' },
    { label: 'Registered Users', value: stats.totalUsers, icon: Users, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/20' }
  ];

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time analytical insights and management counters</p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={kpi.label} 
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{kpi.label}</span>
                <span className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{kpi.value}</span>
              </div>
              <div className={`p-3.5 rounded-xl ${kpi.color}`}>
                <Icon className="w-6 h-6 shrink-0" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Sales Analytics Chart & Low Stock Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sales Chart (col-span-8) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary animate-pulse" />
              Sales Analytics (Last 7 Days)
            </h3>
            <span className="text-xs text-slate-400 font-medium">Recharts area graph</span>
          </div>

          <div className="w-full h-80 pt-4">
            {mounted && salesChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#84cc16" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#84cc16" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#84cc16" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue (₹)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No transaction details available</div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts (col-span-4) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              Low Stock Warnings
            </h3>
            <span className="bg-amber-500/10 text-amber-500 text-[10px] font-bold px-2 py-0.5 rounded">Alerts</span>
          </div>

          <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-80 pr-1">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((p) => (
                <div key={p._id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/40">
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="font-bold text-slate-800 dark:text-slate-250 text-xs truncate">{p.name}</span>
                    <span className="text-[10px] text-slate-400">Category: {p.category}</span>
                  </div>
                  <span className="text-xs font-black text-rose-500 shrink-0 bg-rose-500/10 px-2.5 py-1 rounded-lg">
                    Qty: {p.stock}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-xs py-8">All items adequately stocked</div>
            )}
          </div>
        </div>

      </div>

      {/* Recent Orders & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recent Orders Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary shrink-0" />
              Recent Orders
            </h3>
            <Link href="/admin/orders" className="text-xs font-bold text-primary flex items-center gap-0.5 hover:underline">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentOrders.length > 0 ? (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-2.5 font-bold">Order ID</th>
                    <th className="py-2.5 font-bold">Customer</th>
                    <th className="py-2.5 font-bold">Total</th>
                    <th className="py-2.5 font-bold text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 font-semibold text-slate-700 dark:text-slate-350">
                        #{order._id.substring(18)}
                      </td>
                      <td className="py-3 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[120px]">
                        {order.user?.name || 'Guest User'}
                      </td>
                      <td className="py-3 font-black text-slate-905 dark:text-white">
                        ₹{order.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-right">
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          order.orderStatus === 'Delivered'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : order.orderStatus === 'Cancelled'
                            ? 'bg-rose-500/10 text-rose-500'
                            : 'bg-blue-500/10 text-blue-500'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-slate-400 text-xs text-center py-8">No checkouts yet</div>
            )}
          </div>
        </div>

        {/* Top Selling Products List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary shrink-0 animate-bounce" />
              Top Selling Products
            </h3>
            <Link href="/admin/products" className="text-xs font-bold text-primary flex items-center gap-0.5 hover:underline">
              Manage Items <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-80 pr-1">
            {topSellingProducts.length > 0 ? (
              topSellingProducts.map((item) => (
                <div key={item.product._id} className="flex justify-between items-center gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=120'} 
                      alt="" 
                      className="w-10 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-800 shrink-0" 
                    />
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.product.name}</span>
                      <span className="text-[10px] text-slate-450 uppercase">{item.product.category}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">₹{item.totalRevenue.toLocaleString('en-IN')}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{item.salesQuantity} Sales</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-slate-400 text-xs text-center py-8">No purchase details recorded</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
