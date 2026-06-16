'use client';

import React, { useState, useEffect } from 'react';
import { Users, Eye, X, Shield, ShieldAlert, Package, Calendar } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function UserManagementPage() {
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected User Profile details modal state
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserOrders, setSelectedUserOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [togglingBlock, setTogglingBlock] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Error fetching admin users list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenDetails = async (userId) => {
    setLoadingHistory(true);
    setSelectedUser(null);
    setSelectedUserOrders([]);
    
    try {
      const res = await fetch(`/api/users/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedUser(data.user);
        setSelectedUserOrders(data.orders || []);
      } else {
        addToast('Failed to load user profile details.', 'error');
      }
    } catch (err) {
      console.error('Error fetching user profile & orders:', err);
      addToast('Error loading user profile.', 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleToggleBlock = async (userRecord) => {
    const nextBlockedState = !userRecord.isBlocked;
    const actionLabel = nextBlockedState ? 'block' : 'unblock';
    
    if (!window.confirm(`Are you sure you want to ${actionLabel} ${userRecord.name}?`)) {
      return;
    }

    setTogglingBlock(true);
    try {
      const res = await fetch(`/api/users/${userRecord._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBlocked: nextBlockedState })
      });
      const data = await res.json();

      if (res.ok) {
        addToast(data.message || `User successfully ${actionLabel}ed.`, 'success');
        
        // Update local list state
        setUsers((prev) => 
          prev.map((u) => u._id === userRecord._id ? { ...u, isBlocked: nextBlockedState } : u)
        );

        // Update selected detail modal state
        if (selectedUser && selectedUser._id === userRecord._id) {
          setSelectedUser((prev) => ({ ...prev, isBlocked: nextBlockedState }));
        }
      } else {
        addToast(data.message || 'Block action failed.', 'error');
      }
    } catch (err) {
      console.error('Error toggling block state:', err);
      addToast('Error saving block changes.', 'error');
    } finally {
      setTogglingBlock(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Users</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage registered memberships and monitor order records</p>
      </div>

      {/* Users table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Name</th>
                  <th className="pb-3.5 font-bold">Email</th>
                  <th className="pb-3.5 font-bold">Phone</th>
                  <th className="pb-3.5 font-bold">Role</th>
                  <th className="pb-3.5 font-bold">Status</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item._id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/20">
                    <td className="py-4 pl-4 font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </td>
                    <td className="py-4 text-slate-500">
                      {item.email}
                    </td>
                    <td className="py-4 text-slate-500">
                      {item.phone || <span className="text-slate-300 italic">None</span>}
                    </td>
                    <td className="py-4">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        item.role === 'admin'
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-blue-500/10 text-blue-500'
                      }`}>
                        {item.role}
                      </span>
                    </td>
                    
                    {/* Status blocker */}
                    <td className="py-4">
                      <span className={`inline-block text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        item.isBlocked
                          ? 'bg-red-500/10 text-red-500'
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {item.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>

                    <td className="py-4 text-right pr-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenDetails(item._id)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="View Details & History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {item.role !== 'admin' && (
                          <button
                            onClick={() => handleToggleBlock(item)}
                            className={`p-2 rounded-lg transition-colors cursor-pointer ${
                              item.isBlocked
                                ? 'text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                                : 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-955/10'
                            }`}
                            title={item.isBlocked ? 'Unblock user' : 'Block user'}
                          >
                            <ShieldAlert className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Users className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No registered accounts found</span>
          </div>
        )}
      </div>

      {/* User details & orders history Dialog */}
      {(selectedUser || loadingHistory) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedUser(null)} />
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-2xl shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-500 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {loadingHistory ? (
              <div className="py-16 flex justify-center"><Spinner /></div>
            ) : (
              <div className="space-y-6">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight border-b border-slate-100 dark:border-slate-800 pb-3">
                  User Account Profile
                </h2>

                {/* Contact and address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2 text-xs">
                    <h4 className="font-bold text-slate-400 uppercase tracking-wide">Contact Details</h4>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{selectedUser.name}</p>
                    <p>Email: {selectedUser.email}</p>
                    <p>Phone: {selectedUser.phone || 'Not provided'}</p>
                    <p>Joined: {new Date(selectedUser.createdAt).toLocaleDateString('en-IN')}</p>
                    <div className="pt-2">
                      <span className={`inline-block font-bold px-3 py-1 rounded-full uppercase ${
                        selectedUser.isBlocked ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {selectedUser.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-xs space-y-1">
                    <h4 className="font-bold text-slate-400 uppercase tracking-wide mb-1">Saved Address</h4>
                    {selectedUser.address?.street ? (
                      <>
                        <p>{selectedUser.address.street}</p>
                        <p>{selectedUser.address.city}, {selectedUser.address.state} - {selectedUser.address.zipCode}</p>
                        <p>{selectedUser.address.country}</p>
                      </>
                    ) : (
                      <p className="text-slate-400 italic">No shipping address saved</p>
                    )}
                  </div>
                </div>

                {/* Order History */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wide">Order History ({selectedUserOrders.length})</h4>
                  
                  {selectedUserOrders.length > 0 ? (
                    <div className="flex flex-col gap-3 max-h-56 overflow-y-auto pr-1">
                      {selectedUserOrders.map((order) => (
                        <div key={order._id} className="p-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 rounded-xl flex items-center justify-between text-xs gap-3">
                          <div className="flex items-center gap-3">
                            <Package className="w-5 h-5 text-slate-400 shrink-0" />
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 dark:text-slate-200">Order #{order._id.substring(18)}</span>
                              <span className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                            </div>
                          </div>

                          <div className="text-right flex items-center gap-4">
                            <div>
                              <span className="font-black block text-slate-900 dark:text-white">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                              <span className="text-[10px] text-slate-400">{order.products.length} items</span>
                            </div>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              order.orderStatus === 'Delivered' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'
                            }`}>
                              {order.orderStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic bg-slate-50 dark:bg-slate-950 p-4 rounded-xl text-center border border-slate-200 dark:border-slate-800">
                      No order details recorded.
                    </p>
                  )}
                </div>

                {/* Controls */}
                <div className="flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
                  {selectedUser.role !== 'admin' && (
                    <button
                      onClick={() => handleToggleBlock(selectedUser)}
                      disabled={togglingBlock}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedUser.isBlocked
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-rose-500 text-white hover:bg-rose-600'
                      }`}
                    >
                      {selectedUser.isBlocked ? 'Activate Account' : 'Block Account'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="bg-slate-900 border border-slate-800 text-white dark:bg-slate-950 hover:bg-primary hover:text-slate-950 hover:border-primary px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ml-auto"
                  >
                    Close Profile
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
