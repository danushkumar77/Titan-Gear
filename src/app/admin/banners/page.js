'use client';

import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Plus, Edit2, Trash2, X, Upload, Check, Eye } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function BannerManagementPage() {
  const { addToast } = useToast();
  
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editBanner, setEditBanner] = useState(null); // null for create mode

  // Form states
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [link, setLink] = useState('/products');
  const [active, setActive] = useState(true);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchBanners = async () => {
    try {
      const res = await fetch('/api/banners?admin=true');
      if (res.ok) {
        const data = await res.json();
        setBanners(data.banners || []);
      }
    } catch (err) {
      console.error('Error fetching admin banners list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const openCreateModal = () => {
    setEditBanner(null);
    setTitle('');
    setSubtitle('');
    setImage('');
    setLink('/products');
    setActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (banner) => {
    setEditBanner(banner);
    setTitle(banner.title);
    setSubtitle(banner.subtitle || '');
    setImage(banner.image);
    setLink(banner.link || '/products');
    setActive(banner.active);
    setIsModalOpen(true);
  };

  // Image Upload handler
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadstart = () => setUploadingImage(true);
    reader.onloadend = async () => {
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: reader.result })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setImage(data.url);
          addToast('Banner image uploaded successfully!', 'success');
        } else {
          addToast(data.message || 'Banner image upload failed.', 'error');
        }
      } catch (err) {
        console.error('Banner upload error:', err);
        addToast('Error uploading banner file.', 'error');
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !image) {
      addToast('Title and image URL are required.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = editBanner ? `/api/banners/${editBanner._id}` : '/api/banners';
      const method = editBanner ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, subtitle, image, link, active })
      });
      const data = await res.json();

      if (res.ok) {
        addToast(data.message || 'Banner saved successfully!', 'success');
        setIsModalOpen(false);
        fetchBanners();
      } else {
        addToast(data.message || 'Failed to save banner.', 'error');
      }
    } catch (err) {
      console.error('Banner submit error:', err);
      addToast('Error saving banner.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle active flag instantly
  const handleToggleActive = async (banner) => {
    try {
      const res = await fetch(`/api/banners/${banner._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !banner.active })
      });
      if (res.ok) {
        addToast('Banner visibility toggled.', 'success');
        setBanners((prev) => 
          prev.map((b) => b._id === banner._id ? { ...b, active: !banner.active } : b)
        );
      }
    } catch (err) {
      console.error('Error toggling banner status:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this promotional banner?')) {
      return;
    }

    try {
      const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        addToast('Banner deleted successfully.', 'success');
        fetchBanners();
      } else {
        addToast(data.message || 'Failed to delete banner.', 'error');
      }
    } catch (err) {
      console.error('Error deleting banner:', err);
      addToast('Error deleting banner.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Banners</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage storefront promotions and homepage slideshow banners</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
        >
          <Plus className="w-5 h-5 shrink-0" />
          Add Banner
        </button>
      </div>

      {/* Banners Grid List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : banners.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Banner Preview</th>
                  <th className="pb-3.5 font-bold">Headline Title</th>
                  <th className="pb-3.5 font-bold">Redirect Link</th>
                  <th className="pb-3.5 font-bold text-center">Status</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {banners.map((banner) => (
                  <tr key={banner._id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs">
                    
                    {/* Preview banner img */}
                    <td className="py-4 pl-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={banner.image} 
                        alt="" 
                        className="w-28 h-16 object-cover rounded-xl border border-slate-200 dark:border-slate-800" 
                      />
                    </td>

                    {/* Headline Info */}
                    <td className="py-4 font-bold text-slate-900 dark:text-white max-w-[200px] truncate">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-black line-clamp-1">{banner.title}</span>
                        <span className="text-[10px] text-slate-450 line-clamp-1">{banner.subtitle || 'No subtitle'}</span>
                      </div>
                    </td>

                    {/* Link */}
                    <td className="py-4 font-semibold text-slate-500">
                      {banner.link || '/products'}
                    </td>

                    {/* Status active toggle */}
                    <td className="py-4 text-center">
                      <button
                        onClick={() => handleToggleActive(banner)}
                        className={`inline-block text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider cursor-pointer ${
                          banner.active
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : 'bg-rose-500/10 text-rose-500'
                        }`}
                        title="Click to toggle visibility"
                      >
                        {banner.active ? 'Visible' : 'Hidden'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 text-right pr-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(banner)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(banner._id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer"
                          title="Delete"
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
            <ImageIcon className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No promotional banners defined</span>
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-909 dark:text-white mb-6 uppercase tracking-tight">
              {editBanner ? 'Edit Promo Banner' : 'Add Promo Banner'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Banner Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GET UP TO 50% OFF ON ATHLETIC GEAR"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                />
              </div>

              {/* Subtitle */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Subtitle / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Professional bats, jerseys and footwear collections"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-905 dark:text-white focus:outline-none focus:border-primary"
                />
              </div>

              {/* Link */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Redirect URL</label>
                <input
                  type="text"
                  placeholder="e.g. /products or /products?category=Cricket"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                />
              </div>

              {/* Image upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Background Banner Image *</label>
                
                <div className="flex gap-4 items-center">
                  <div className="w-24 h-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center overflow-hidden shrink-0 text-slate-400">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6" />
                    )}
                  </div>

                  <div className="flex-grow">
                    <label className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer justify-center">
                      <Upload className="w-4.5 h-4.5 shrink-0" />
                      {uploadingImage ? 'Uploading...' : 'Choose Banner Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center">
                <input
                  id="active-toggle"
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-primary focus:ring-primary focus:ring-offset-slate-900 focus:ring-2 cursor-pointer"
                />
                <label htmlFor="active-toggle" className="ml-2.5 text-xs font-bold uppercase tracking-wider text-slate-405 cursor-pointer">
                  Activate Banner immediately on Homepage
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all hover:scale-105 cursor-pointer disabled:opacity-55"
                >
                  {submitting ? 'Saving...' : 'Save Banner'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
