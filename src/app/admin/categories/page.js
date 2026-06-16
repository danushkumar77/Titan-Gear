'use client';

import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit2, Trash2, X, Upload, ImageIcon } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function CategoryManagementPage() {
  const { addToast } = useToast();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState(null); // null for create mode

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditCategory(null);
    setName('');
    setDescription('');
    setImage('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditCategory(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setIsModalOpen(true);
  };

  // Handle image upload (base64 reader)
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Read file as base64
    const reader = new FileReader();
    reader.onloadstart = () => setUploadingImage(true);
    reader.onloadend = async () => {
      const base64Data = reader.result;
      
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64Data })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          setImage(data.url);
          addToast('Image uploaded successfully!', 'success');
        } else {
          addToast(data.message || 'Image upload failed.', 'error');
        }
      } catch (err) {
        console.error('Image upload error:', err);
        addToast('Error uploading image file.', 'error');
      } finally {
        setUploadingImage(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      addToast('Category name is required.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = editCategory 
        ? `/api/categories/${editCategory._id}` 
        : '/api/categories';
      
      const method = editCategory ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, image })
      });
      const data = await res.json();

      if (res.ok) {
        addToast(data.message || 'Category saved successfully!', 'success');
        setIsModalOpen(false);
        fetchCategories();
      } else {
        addToast(data.message || 'Failed to save category.', 'error');
      }
    } catch (err) {
      console.error('Category submit error:', err);
      addToast('Error submitting category details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category? All products under it will lose their category match.')) {
      return;
    }

    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        addToast('Category deleted successfully.', 'success');
        fetchCategories();
      } else {
        addToast(data.message || 'Failed to delete category.', 'error');
      }
    } catch (err) {
      console.error('Category delete error:', err);
      addToast('Error deleting category.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Categories</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage e-commerce shopping categories</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
        >
          <Plus className="w-5 h-5 shrink-0" />
          Add Category
        </button>
      </div>

      {/* Main Categories list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : categories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Image</th>
                  <th className="pb-3.5 font-bold">Category Name</th>
                  <th className="pb-3.5 font-bold max-w-xs">Description</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat._id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="py-4 pl-4">
                      {cat.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={cat.image} 
                          alt="" 
                          className="w-12 h-12 object-cover rounded-xl border border-slate-200 dark:border-slate-800" 
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-950 flex items-center justify-center text-slate-400">
                          <Layers className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    <td className="py-4 font-bold text-slate-900 dark:text-white">
                      {cat.name}
                    </td>
                    <td className="py-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {cat.description || <span className="text-slate-300 italic">No description</span>}
                    </td>
                    <td className="py-4 text-right pr-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(cat)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat._id)}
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
            <Layers className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No categories defined yet</span>
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          
          {/* Modal Container */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-2xl relative z-10">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight">
              {editCategory ? 'Edit Category' : 'Add Category'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Category Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cricket, Basketball"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Description</label>
                <textarea
                  rows="3"
                  placeholder="Short summary of this sports section"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary resize-none"
                />
              </div>

              {/* Image Upload Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Category Image</label>
                
                <div className="flex gap-4 items-center">
                  {/* Preview box */}
                  <div className="w-16 h-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center overflow-hidden shrink-0 text-slate-400">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6" />
                    )}
                  </div>

                  {/* Input trigger */}
                  <div className="flex-grow">
                    <label className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer justify-center">
                      <Upload className="w-4.5 h-4.5 shrink-0" />
                      {uploadingImage ? 'Uploading...' : 'Choose Category Image'}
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
                  {submitting ? 'Saving...' : 'Save Category'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
