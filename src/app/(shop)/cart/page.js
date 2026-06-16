'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus, ArrowRight, Ticket, ShoppingCart, Percent } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    applyCoupon, 
    removeCoupon, 
    coupon, 
    getCartTotals 
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const { subtotal, discount, shipping, tax, total, totalQty } = getCartTotals();

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput) return;
    const success = applyCoupon(couponInput);
    if (success) setCouponInput('');
  };

  if (cartItems.length === 0) {
    return (
      <div className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center flex flex-col items-center gap-6">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center text-slate-400">
            <ShoppingCart className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Your Cart is Empty</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Looks like you haven&apos;t added any athletic gear to your cart yet.</p>
          </div>
          <Link
            href="/products"
            className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-8 py-3.5 rounded-xl transition-all hover:scale-105 shadow-md shadow-primary/10 text-sm cursor-pointer"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-slate-50 dark:bg-slate-950 transition-colors min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8">
          Shopping Cart ({totalQty} Items)
        </h1>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Cart Items List (Lg: col-span-8) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {cartItems.map((item) => (
              <div 
                key={`${item.product}-${item.size}-${item.color}`}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm"
              >
                
                {/* Product details */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-20 h-20 object-cover rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <Link 
                      href={`/products/${item.product}`}
                      className="font-bold text-slate-900 dark:text-slate-100 hover:text-primary transition-colors line-clamp-1 text-sm sm:text-base"
                    >
                      {item.name}
                    </Link>
                    
                    {/* Size and Color badges */}
                    <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-400 uppercase mt-0.5">
                      {item.size && (
                        <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          Size: {item.size}
                        </span>
                      )}
                      {item.color && (
                        <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          Color: {item.color}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pricing and quantities controllers */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 mt-2 sm:mt-0">
                  
                  {/* Quantity adjustment */}
                  <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950 w-fit">
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity - 1, item.size, item.color)}
                      className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-slate-800 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity + 1, item.size, item.color)}
                      className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Pricing */}
                  <div className="text-right shrink-0">
                    <span className="font-extrabold text-slate-900 dark:text-white text-base">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-slate-400">₹{item.price} each</p>
                    )}
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={() => removeFromCart(item.product, item.size, item.color)}
                    className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>

                </div>

              </div>
            ))}
          </div>

          {/* Right: Cart Summary Box (Lg: col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Promo Code Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                <Ticket className="w-4 h-4 text-primary" />
                Promo Code
              </h3>
              
              {coupon ? (
                <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 px-4 py-3 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                    <div>
                      <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 block">{coupon.code} Applied</span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">{coupon.discountPercent}% off subtotal</span>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-red-500 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Code (e.g. SPORTS20)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 border border-slate-800 text-white dark:bg-slate-950 hover:bg-primary hover:text-slate-950 hover:border-primary px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            {/* Checkout Totals Summary Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800">
                Order Summary
              </h3>

              <div className="flex flex-col gap-2.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <div className="flex justify-between">
                  <span>Cart Subtotal</span>
                  <span className="text-slate-800 dark:text-slate-200 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount</span>
                    <span>- ₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  {shipping === 0 ? (
                    <span className="text-emerald-500 font-bold uppercase text-[10px]">Free Shipping</span>
                  ) : (
                    <span className="text-slate-800 dark:text-slate-200 font-bold">₹{shipping}</span>
                  )}
                </div>

                <div className="flex justify-between">
                  <span>Estimated Tax (18% GST)</span>
                  <span className="text-slate-800 dark:text-slate-200 font-bold">₹{tax.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {shipping > 0 && (
                <div className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  💡 Add <b>₹{(1500 - subtotal).toLocaleString('en-IN')}</b> more value to your cart to unlock <b>Free Shipping</b>!
                </div>
              )}

              <div className="flex justify-between items-baseline pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                <span className="text-sm font-black text-slate-900 dark:text-white uppercase">Order Total</span>
                <span className="text-2xl font-black text-primary">₹{total.toLocaleString('en-IN')}</span>
              </div>

              {/* Checkout Button */}
              <Link
                href="/checkout"
                className="w-full bg-primary hover:bg-primary-hover text-slate-950 font-black py-4 rounded-xl flex items-center justify-center gap-2 mt-4 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/15 text-sm cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
