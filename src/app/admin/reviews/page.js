'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, Check, Trash2, X, Star } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function ReviewManagementPage() {
  const { addToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Status filter state
  const [filterStatus, setFilterStatus] = useState('All');

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
      }
    } catch (err) {
      console.error('Error fetching admin reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Approved' })
      });
      const data = await res.json();

      if (res.ok) {
        addToast('Review approved successfully. Rating updated.', 'success');
        setReviews((prev) => 
          prev.map((r) => r._id === id ? { ...r, status: 'Approved' } : r)
        );
      } else {
        addToast(data.message || 'Failed to approve review.', 'error');
      }
    } catch (err) {
      console.error('Error approving review:', err);
      addToast('Error approving review.', 'error');
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Rejected' })
      });
      const data = await res.json();

      if (res.ok) {
        addToast('Review set to Rejected.', 'info');
        setReviews((prev) => 
          prev.map((r) => r._id === id ? { ...r, status: 'Rejected' } : r)
        );
      } else {
        addToast(data.message || 'Failed to update review status.', 'error');
      }
    } catch (err) {
      console.error('Error rejecting review:', err);
      addToast('Error updating review status.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review permanently?')) {
      return;
    }

    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        addToast('Review deleted permanently.', 'success');
        setReviews((prev) => prev.filter((r) => r._id !== id));
      } else {
        addToast(data.message || 'Failed to delete review.', 'error');
      }
    } catch (err) {
      console.error('Error deleting review:', err);
      addToast('Error deleting review.', 'error');
    }
  };

  const filteredReviews = filterStatus === 'All'
    ? reviews
    : reviews.filter((r) => r.status === filterStatus);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Reviews</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Moderate customer reviews and product ratings feedback</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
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

      {/* Reviews Table list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : filteredReviews.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Product</th>
                  <th className="pb-3.5 font-bold">User</th>
                  <th className="pb-3.5 font-bold">Rating</th>
                  <th className="pb-3.5 font-bold max-w-sm">Comment</th>
                  <th className="pb-3.5 font-bold">Status</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.map((rev) => (
                  <tr key={rev._id} className="border-b border-slate-105 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs">
                    
                    {/* Product */}
                    <td className="py-4 pl-4 font-bold text-slate-800 dark:text-white max-w-[150px] truncate">
                      {rev.product?.name || <span className="text-slate-400 italic">Deleted Product</span>}
                    </td>

                    {/* User */}
                    <td className="py-4 font-medium text-slate-600 dark:text-slate-300">
                      {rev.user ? (
                        <div className="flex flex-col">
                          <span>{rev.user.name}</span>
                          <span className="text-[10px] text-slate-400">{rev.user.email}</span>
                        </div>
                      ) : (
                        <span>Anonymous</span>
                      )}
                    </td>

                    {/* Rating stars */}
                    <td className="py-4">
                      <div className="flex text-amber-500 gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-205 dark:text-slate-800'}`} 
                          />
                        ))}
                      </div>
                    </td>

                    {/* Comment */}
                    <td className="py-4 text-slate-500 dark:text-slate-400 max-w-sm truncate italic">
                      &ldquo;{rev.comment}&rdquo;
                    </td>

                    {/* Status badge */}
                    <td className="py-4">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        rev.status === 'Approved'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : rev.status === 'Rejected'
                          ? 'bg-rose-500/10 text-rose-500'
                          : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {rev.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 text-right pr-4">
                      <div className="flex justify-end gap-1">
                        {rev.status !== 'Approved' && (
                          <button
                            onClick={() => handleApprove(rev._id)}
                            className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-lg transition-colors cursor-pointer"
                            title="Approve Review"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {rev.status !== 'Rejected' && (
                          <button
                            onClick={() => handleReject(rev._id)}
                            className="p-2 text-slate-400 hover:text-amber-550 hover:bg-amber-50 dark:hover:bg-amber-950/20 rounded-lg transition-colors cursor-pointer"
                            title="Reject Review"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(rev._id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer"
                          title="Delete Review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No product reviews found</span>
          </div>
        )}
      </div>

    </div>
  );
}
