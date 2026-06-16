'use client';

import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit2, Trash2, X, Upload, ImageIcon, Search, SlidersHorizontal, AlertTriangle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function ProductManagementPage() {
  const { addToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null); // null for create mode

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [stock, setStock] = useState('');
  const [sizeInput, setSizeInput] = useState(''); // comma separated S, M, L
  const [colorInput, setColorInput] = useState(''); // comma separated Red, Black
  const [images, setImages] = useState([]); // array of image urls
  
  const [uploadingImages, setUploadingImages] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch products and categories
  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      }
      
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.categories || []);
      }
    } catch (err) {
      console.error('Error fetching admin products data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setDiscountPrice('');
    setCategory(categories[0]?.name || '');
    setBrand('');
    setStock('');
    setSizeInput('');
    setColorInput('');
    setImages([]);
    setIsModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditProduct(prod);
    setName(prod.name);
    setDescription(prod.description);
    setPrice(prod.price.toString());
    setDiscountPrice(prod.discountPrice?.toString() || '');
    setCategory(prod.category);
    setBrand(prod.brand);
    setStock(prod.stock.toString());
    setSizeInput(prod.size?.join(', ') || '');
    setColorInput(prod.color?.join(', ') || '');
    setImages(prod.images || []);
    setIsModalOpen(true);
  };

  // Multiple Image Upload Handlers
  const handleMultipleImagesUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingImages(true);
    addToast(`Uploading ${files.length} image(s)...`, 'info');

    const uploadedUrls = [];

    // Helper to upload a single file using FileReader
    const uploadFile = (file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = async () => {
          try {
            const res = await fetch('/api/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: reader.result })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              resolve(data.url);
            } else {
              resolve(null);
            }
          } catch (err) {
            console.error('File upload promise error:', err);
            resolve(null);
          }
        };
        reader.readAsDataURL(file);
      });
    };

    for (const file of files) {
      const url = await uploadFile(file);
      if (url) {
        uploadedUrls.push(url);
      }
    }

    if (uploadedUrls.length > 0) {
      setImages((prev) => [...prev, ...uploadedUrls]);
      addToast(`Successfully uploaded ${uploadedUrls.length} file(s)!`, 'success');
    } else {
      addToast('Image upload failed.', 'error');
    }
    setUploadingImages(false);
  };

  const removeImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || !category || !brand || stock === '') {
      addToast('Please fill in all required fields.', 'warning');
      return;
    }

    setSubmitting(true);
    
    // Convert comma inputs to arrays
    const size = sizeInput.split(',').map((s) => s.trim()).filter((s) => s !== '');
    const color = colorInput.split(',').map((c) => c.trim()).filter((c) => c !== '');

    const payload = {
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice !== '' ? Number(discountPrice) : undefined,
      category,
      brand,
      stock: Number(stock),
      size,
      color,
      images
    };

    try {
      const endpoint = editProduct ? `/api/products/${editProduct._id}` : '/api/products';
      const method = editProduct ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        addToast(data.message || 'Product saved successfully!', 'success');
        setIsModalOpen(false);
        fetchData();
      } else {
        addToast(data.message || 'Failed to save product.', 'error');
      }
    } catch (err) {
      console.error('Product save error:', err);
      addToast('Error submitting product specifications.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? All active reviews and details will be deleted.')) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        addToast('Product deleted successfully.', 'success');
        fetchData();
      } else {
        addToast(data.message || 'Failed to delete product.', 'error');
      }
    } catch (err) {
      console.error('Product delete error:', err);
      addToast('Error deleting product.', 'error');
    }
  };

  // Filter products locally for instant UX
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = 
      prod.name.toLowerCase().includes(search.toLowerCase()) || 
      prod.brand.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = 
      filterCategory === 'All' || 
      prod.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Products</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage catalog items, details and stock quantities</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-3 rounded-xl flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
        >
          <Plus className="w-5 h-5 shrink-0" />
          Add Product
        </button>
      </div>

      {/* Top Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
        
        {/* Search */}
        <div className="relative flex-grow w-full">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
            <Search className="w-4.5 h-4.5" />
          </span>
          <input
            type="text"
            placeholder="Search products by name, brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none"
          />
        </div>

        {/* Category Selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wide shrink-0">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full sm:w-44 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Products list Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {loading ? (
          <div className="py-12 flex justify-center"><Spinner /></div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-450 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3.5 font-bold pl-4">Product</th>
                  <th className="pb-3.5 font-bold">Category</th>
                  <th className="pb-3.5 font-bold">Brand</th>
                  <th className="pb-3.5 font-bold">Price</th>
                  <th className="pb-3.5 font-bold text-center">Stock</th>
                  <th className="pb-3.5 font-bold text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((prod) => (
                  <tr key={prod._id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    
                    {/* Info */}
                    <td className="py-4 pl-4 flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={prod.images?.[0] || 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=120'} 
                        alt="" 
                        className="w-12 h-12 object-cover rounded-xl border border-slate-200 dark:border-slate-800 shrink-0" 
                      />
                      <span className="font-bold text-slate-905 dark:text-white line-clamp-1 max-w-[200px]">{prod.name}</span>
                    </td>

                    {/* Category */}
                    <td className="py-4 text-slate-500 dark:text-slate-400">
                      {prod.category}
                    </td>

                    {/* Brand */}
                    <td className="py-4 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold">
                      {prod.brand}
                    </td>

                    {/* Price */}
                    <td className="py-4 font-bold text-slate-900 dark:text-white">
                      {prod.discountPrice ? (
                        <div className="flex flex-col">
                          <span>₹{prod.discountPrice.toLocaleString('en-IN')}</span>
                          <span className="text-[10px] text-slate-400 line-through">₹{prod.price.toLocaleString('en-IN')}</span>
                        </div>
                      ) : (
                        <span>₹{prod.price.toLocaleString('en-IN')}</span>
                      )}
                    </td>

                    {/* Stock status bubble */}
                    <td className="py-4 text-center">
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        prod.stock === 0
                          ? 'bg-rose-500/10 text-rose-500'
                          : prod.stock <= 5
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {prod.stock === 0 ? 'Out' : prod.stock}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 text-right pr-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(prod._id)}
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
            <Package className="w-12 h-12 text-slate-300 dark:text-slate-700" />
            <span className="text-sm font-bold">No products found matching filters</span>
          </div>
        )}
      </div>

      {/* Edit/Create Modal (Slide Over / Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          
          {/* Modal Container */}
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 sm:p-8 w-full max-w-2xl shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-905 dark:text-white mb-6 uppercase tracking-tight">
              {editProduct ? 'Edit Product Details' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* Product Name */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Titan Pro English Willow Cricket Bat"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Brand */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Brand *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Titan, Nike, Adidas"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-905 dark:text-white focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Original Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 5000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Discount price */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Discount Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 3999 (optional)"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Stock */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 20"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Description *</label>
                  <textarea
                    required
                    rows="3"
                    placeholder="Describe product characteristics and benefits..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-905 dark:text-white focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                {/* Sizes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Available Sizes</label>
                  <input
                    type="text"
                    placeholder="e.g. S, M, L, XL or Standard (comma separated)"
                    value={sizeInput}
                    onChange={(e) => setSizeInput(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Colors */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Available Colors</label>
                  <input
                    type="text"
                    placeholder="e.g. Red, Black, Yellow (comma separated)"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

              </div>

              {/* Multiple Image Uploads */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Product Gallery Images</label>
                
                <div className="grid grid-cols-5 gap-3">
                  
                  {/* Upload box */}
                  <label className="aspect-square rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center cursor-pointer text-slate-400 relative">
                    <Upload className="w-5 h-5 mb-1 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase text-center px-1">Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultipleImagesUpload}
                      className="sr-only"
                      disabled={uploadingImages}
                    />
                  </label>

                  {/* Render thumbnails */}
                  {images.map((imgUrl, idx) => (
                    <div key={idx} className="aspect-square rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-center overflow-hidden relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer font-bold text-xs uppercase"
                      >
                        Delete
                      </button>
                    </div>
                  ))}

                </div>
              </div>

              {/* Submit triggers */}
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
                  disabled={submitting || uploadingImages}
                  className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all hover:scale-105 cursor-pointer disabled:opacity-55"
                >
                  {submitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
