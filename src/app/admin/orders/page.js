'use client';

import React, { useState, useEffect } from 'react';
import { Receipt, Eye, X, Edit, Clock, Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function OrderManagementPage() {
  const { addToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Status filter state
  const [filterStatus, setFilterStatus] = useState('All');

  // Modal details state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus: newStatus })
      });
      const data = await res.json();

      if (res.ok) {
        addToast(`Order status updated to: ${newStatus}`, 'success');
        
        // Update local state
        setOrders((prev) => 
          prev.map((o) => o._id === orderId ? { ...o, orderStatus: newStatus } : o)
        );

        // Update selected order detail modal
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, orderStatus: newStatus }));
        }
      } else {
        addToast(data.message || 'Failed to update order status.', 'error');
      }
    } catch (err) {
      console.error('Order status update error:', err);
      addToast('Error updating status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePaymentStatusUpdate = async (orderId, newPayStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: newPayStatus })
      });
      const data = await res.json();

      if (res.ok) {
        addToast(`Payment status updated to: ${newPayStatus}`, 'success');
        
        // Update local state
        setOrders((prev) => 
          prev.map((o) => o._id === orderId ? { ...o, paymentStatus: newPayStatus } : o)
        );

        // Update selected order detail modal
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, paymentStatus: newPayStatus }));
        }
      } else {
        addToast(data.message || 'Failed to update payment status.', 'error');
      }
    } catch (err) {
      console.error('Payment update error:', err);
      addToast('Error updating payment.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredOrders = filterStatus === 'All' 
    ? orders 
    : orders.filter((o) => o.orderStatus === filterStatus);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Orders</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Monitor, moderate and update customer orders status</p>
        </div>

        {/* Status filters tab row */}
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterStatus === status
                  ? 'bg-primary text-slate-950 shadow-md shadow-primary/10'
                  : 'bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-500 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Order ID</th>
                  <th className="pb-3.5 font-bold">Date</th>
                  <th className="pb-3.5 font-bold">Customer</th>
                  <th className="pb-3.5 font-bold">Total Amount</th>
                  <th className="pb-3.5 font-bold">Payment</th>
                  <th className="pb-3.5 font-bold">Fulfillment</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="py-4 pl-4 font-bold text-slate-700 dark:text-slate-350">
                      #{order._id.substring(18)}
                    </td>
                    <td className="py-4 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-4 text-slate-900 dark:text-slate-200 font-semibold truncate max-w-[120px]">
                      {order.user?.name || 'Guest User'}
                    </td>
                    <td className="py-4 font-black text-slate-900 dark:text-white">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </td>
                    
                    {/* Payment status badge */}
                    <td className="py-4">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        order.paymentStatus === 'Paid'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : order.paymentStatus === 'Failed'
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </td>

                    {/* Order Status badge */}
                    <td className="py-4">
                      <span className={`inline-block text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        order.orderStatus === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                          : order.orderStatus === 'Cancelled'
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                          : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20'
                      }`}>
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="py-4 text-right pr-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-slate-450 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Receipt className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No orders found matching status</span>
          </div>
        )}
      </div>

      {/* Details Dialog */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
          
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-2xl shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-905 dark:text-white mb-1 uppercase tracking-tight">
              Order Details
            </h2>
            <p className="text-xs text-slate-400 mb-6">ID: #{selectedOrder._id} | Date: {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              
              {/* Shipping Address */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-xs space-y-1">
                <h4 className="font-bold text-slate-400 uppercase tracking-wide mb-1">Shipping Address</h4>
                <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.shippingAddress.name}</p>
                <p>{selectedOrder.shippingAddress.street}</p>
                <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.zipCode}</p>
                <p>{selectedOrder.shippingAddress.country}</p>
                <p className="pt-1 font-semibold">Contact: {selectedOrder.shippingAddress.phone}</p>
              </div>

              {/* Status Modulation panel */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-xs space-y-4">
                <h4 className="font-bold text-slate-400 uppercase tracking-wide">Fulfillment & Payment Moderation</h4>
                
                {/* Fulfillment Dropdown */}
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold">Fulfillment:</span>
                  <select
                    value={selectedOrder.orderStatus}
                    disabled={updatingStatus}
                    onChange={(e) => handleStatusUpdate(selectedOrder._id, e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Payment Dropdown */}
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold">Payment Status:</span>
                  <select
                    value={selectedOrder.paymentStatus}
                    disabled={updatingStatus}
                    onChange={(e) => handlePaymentStatusUpdate(selectedOrder._id, e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Products Table list */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden mb-6">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="p-3 font-bold">Product</th>
                    <th className="p-3 font-bold">Attributes</th>
                    <th className="p-3 font-bold text-center">Qty</th>
                    <th className="p-3 font-bold text-right">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.products.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0">
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">
                        {item.product?.name || 'Deleted Product'}
                      </td>
                      <td className="p-3 uppercase text-[10px] text-slate-400">
                        {item.size ? `Size: ${item.size}` : ''} {item.color ? `| Color: ${item.color}` : ''}
                      </td>
                      <td className="p-3 text-center">
                        {item.quantity}
                      </td>
                      <td className="p-3 text-right font-black">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals display */}
            <div className="flex justify-between items-baseline pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
              <span className="font-bold uppercase text-slate-400">Total Invoice Amount:</span>
              <span className="text-xl font-black text-primary">₹{selectedOrder.totalAmount.toLocaleString('en-IN')}</span>
            </div>

            {/* Close footer */}
            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="bg-slate-900 border border-slate-800 text-white dark:bg-slate-950 hover:bg-primary hover:text-slate-950 hover:border-primary px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
