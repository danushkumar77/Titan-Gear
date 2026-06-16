'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, ArrowUpDown, RefreshCw, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import LoadingSkeleton from '@/components/LoadingSkeleton';

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // State filters
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter UI States
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [maxPrice, setMaxPrice] = useState(25000);
  const [sort, setSort] = useState('newest'); // newest, price-asc, price-desc

  // Fetch URL query params on mount
  useEffect(() => {
    const searchVal = searchParams.get('search') || '';
    const catVal = searchParams.get('category') || 'All';
    const brandVal = searchParams.get('brand') || 'All';
    const sortVal = searchParams.get('sort') || 'newest';

    setSearch(searchVal);
    setSelectedCategory(catVal);
    setSelectedBrand(brandVal);
    setSort(sortVal);
  }, [searchParams]);

  // Fetch filtered products from API
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.append('search', search);
        if (selectedCategory && selectedCategory !== 'All') queryParams.append('category', selectedCategory);
        if (selectedBrand && selectedBrand !== 'All') queryParams.append('brand', selectedBrand);
        if (maxPrice) queryParams.append('maxPrice', maxPrice.toString());
        if (sort) queryParams.append('sort', sort);

        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setCategories(['All', ...(data.categories || [])]);
          setBrands(['All', ...(data.brands || [])]);
        }
      } catch (error) {
        console.error('Error fetching catalog products:', error);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchProducts();
    }, 300); // debounce search input

    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedBrand, maxPrice, sort]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPrice(25000);
    setSort('newest');
    router.push('/products');
  };

  return (
    <div className="py-10 bg-slate-50 dark:bg-slate-950 transition-colors min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Titan Gear Catalog</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Equip yourself with professional grade sports products</p>
        </div>

        {/* Filters and Search Bar Container */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters (Desktop) */}
          <div className="space-y-6 lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-6 sticky top-24">
              
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-black text-slate-800 dark:text-white text-base flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-primary" />
                  Filters
                </h3>
                <button 
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-slate-400 hover:text-primary transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              {/* Search Bar */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Keyword Search</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search name, brand..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                >
                  {categories.length > 0 ? (
                    categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))
                  ) : (
                    <>
                      <option value="All">All Categories</option>
                      <option value="Cricket">Cricket</option>
                      <option value="Football">Football</option>
                      <option value="Basketball">Basketball</option>
                      <option value="Running">Running</option>
                      <option value="Sports Shoes">Sports Shoes</option>
                      <option value="Jerseys">Jerseys</option>
                    </>
                  )}
                </select>
              </div>

              {/* Brand Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Brand</label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                >
                  {brands.length > 0 ? (
                    brands.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))
                  ) : (
                    <>
                       <option value="All">All Brands</option>
                       <option value="Titan">Titan</option>
                      <option value="Velocity">Velocity</option>
                      <option value="Carbon">Carbon</option>
                      <option value="Flex">Flex</option>
                    </>
                  )}
                </select>
              </div>

              {/* Price Cap Filter */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <span>Max Price</span>
                  <span className="text-primary font-black">₹{maxPrice.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="50000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="price-slider"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹500</span>
                  <span>₹50,000</span>
                </div>
              </div>

            </div>
          </div>

          {/* Catalog Listing */}
          <div className="space-y-6 lg:col-span-3">
            
            {/* Sorting & Stats Top Bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-450">
                Found <span className="text-slate-900 dark:text-white font-bold">{products.length}</span> Products
              </span>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                <LoadingSkeleton variant="card" count={8} />
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 animate-fade-in">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 py-20 shadow-sm">
                <SlidersHorizontal className="w-16 h-16 text-slate-300 dark:text-slate-700" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-200">No Products Found</h3>
                <p className="text-sm text-slate-400 max-w-sm">
                  We couldn&apos;t find any gear matching your current filters. Try resetting the filters or typing a different keyword.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all hover:scale-105 cursor-pointer mt-2"
                >
                  Reset All Filters
                </button>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}

export default function ProductsCatalogPage() {
  return (
    <Suspense fallback={
      <div className="py-20 bg-slate-50 dark:bg-slate-950 min-h-screen flex items-center justify-center text-slate-400">
        Loading sports catalog...
      </div>
    }>
      <ProductsCatalogContent />
    </Suspense>
  );
}
