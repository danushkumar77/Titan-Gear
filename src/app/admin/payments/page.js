'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, ArrowUpRight, Search } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function PaymentManagementPage() {
  const { addToast } = useToast();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search billing state
  const [search, setSearch] = useState('');

  const fetchPaymentLogs = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        // Extract orders to represent payments
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Error loading payment logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentLogs();
  }, []);

  const handleUpdatePaymentStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: newStatus })
      });
      const data = await res.json();
      if (res.ok) {
        addToast(`Payment status updated to: ${newStatus}`, 'success');
        setOrders((prev) => 
          prev.map((o) => o._id === orderId ? { ...o, paymentStatus: newStatus } : o)
        );
      } else {
        addToast('Failed to update payment status.', 'error');
      }
    } catch (err) {
      console.error('Error updating payment status:', err);
      addToast('Error saving payment changes.', 'error');
    }
  };

  const filteredLogs = orders.filter((o) => {
    const custName = o.user?.name?.toLowerCase() || '';
    const razorpayId = o.razorpayPaymentId?.toLowerCase() || '';
    const orderId = o._id.toLowerCase();
    const cleanSearch = search.toLowerCase();

    return custName.includes(cleanSearch) || razorpayId.includes(cleanSearch) || orderId.includes(cleanSearch);
  });

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Payments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Monitor billing transaction receipts and moderate refunds</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="relative w-full">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
            <Search className="w-4.5 h-4.5" />
          </span>
          <input
            type="text"
            placeholder="Search payments by Customer, Order ID, or Razorpay Payment ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Payments Logs List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : filteredLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Order Ref</th>
                  <th className="pb-3.5 font-bold">Billing Customer</th>
                  <th className="pb-3.5 font-bold">Transaction ID (Razorpay)</th>
                  <th className="pb-3.5 font-bold">Method</th>
                  <th className="pb-3.5 font-bold">Billing Value</th>
                  <th className="pb-3.5 font-bold">Status</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Moderate Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs">
                    <td className="py-4 pl-4 font-bold text-slate-700 dark:text-slate-350">
                      #{log._id.substring(18)}
                    </td>
                    <td className="py-4 text-slate-900 dark:text-white font-semibold">
                      {log.user?.name || 'Guest User'}
                    </td>
                    <td className="py-4 font-mono text-slate-500">
                      {log.razorpayPaymentId || (log.razorpayOrderId ? 'Simulated Sandbox' : <span className="text-slate-300 italic">COD Pending</span>)}
                    </td>
                    <td className="py-4 uppercase text-slate-400 font-bold text-[10px]">
                      {log.razorpayOrderId ? 'Online (rzp)' : 'COD'}
                    </td>
                    <td className="py-4 font-black text-slate-900 dark:text-white text-sm">
                      ₹{log.totalAmount.toLocaleString('en-IN')}
                    </td>
                    
                    {/* Status badge */}
                    <td className="py-4">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        log.paymentStatus === 'Paid'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : log.paymentStatus === 'Refunded'
                          ? 'bg-purple-500/10 text-purple-500'
                          : log.paymentStatus === 'Failed'
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {log.paymentStatus}
                      </span>
                    </td>

                    {/* Change status actions */}
                    <td className="py-4 text-right pr-4">
                      <select
                        value={log.paymentStatus}
                        onChange={(e) => handleUpdatePaymentStatus(log._id, e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Failed">Failed</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <CreditCard className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No payments records found</span>
          </div>
        )}
      </div>

    </div>
  );
}
