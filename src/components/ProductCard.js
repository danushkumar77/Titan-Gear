'use client';

import React from 'react';
import Link from 'next/link';
import { Star, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const discountPercent = product.discountPrice 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) 
    : 0;

  const displayPrice = product.discountPrice !== undefined && product.discountPrice !== null 
    ? product.discountPrice 
    : product.price;

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent navigating to details page when clicking button
    addToCart(product, 1, product.size?.[0] || '', product.color?.[0] || '');
  };

  const rawImage = product.images?.[0] || 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=600';
  const mainImage = rawImage.startsWith('/products/') ? `${rawImage}?v=4` : rawImage;

  return (
    <Link 
      href={`/products/${product._id}`}
      className="group relative flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700"
    >
      {/* Discount Badge */}
      {discountPercent > 0 && (
        <span className="absolute top-3 left-3 z-10 bg-red-500 text-white font-bold text-xs px-2.5 py-1 rounded-full uppercase tracking-wider">
          {discountPercent}% OFF
        </span>
      )}

      {/* Stock Out Badge */}
      {product.stock === 0 && (
        <span className="absolute top-3 right-3 z-10 bg-slate-800/90 text-white font-semibold text-xs px-2.5 py-1 rounded-full uppercase tracking-wider">
          Out of Stock
        </span>
      )}

      {/* Product Image Container */}
      <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={mainImage} 
          alt={product.name}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/5 dark:bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 p-4">
        {/* Category & Brand */}
        <div className="flex justify-between items-center text-xs text-slate-400 dark:text-slate-500 font-medium mb-1">
          <span className="uppercase tracking-wider">{product.brand}</span>
          <span className="bg-slate-100 dark:bg-slate-800/60 px-2 py-0.5 rounded text-[10px] text-slate-500 dark:text-slate-400">
            {product.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-primary transition-colors text-base mb-1.5">
          {product.name}
        </h3>

        {/* Rating Stars */}
        <div className="flex items-center gap-1 mb-3">
          <div className="flex items-center text-amber-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star 
                key={i} 
                className={`w-3.5 h-3.5 ${
                  i < Math.round(product.rating || 0)
                    ? 'fill-amber-500 text-amber-500' 
                    : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium ml-1">
            ({product.reviewsCount || 0})
          </span>
        </div>

        {/* Price & Buy Button */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-col">
            {product.discountPrice !== undefined && product.discountPrice !== null && (
              <span className="text-xs text-slate-400 dark:text-slate-500 line-through font-medium">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            )}
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              ₹{displayPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`flex items-center justify-center p-2.5 rounded-xl transition-all duration-300 cursor-pointer ${
              product.stock === 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-primary text-slate-950 hover:bg-primary-hover hover:scale-105 active:scale-95 shadow-md shadow-primary/10'
            }`}
            title="Add to Cart"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Link>
  );
}
