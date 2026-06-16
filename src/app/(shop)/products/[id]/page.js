'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Star, Plus, Minus, ShoppingCart, CreditCard, Send, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import ProductCard from '@/components/ProductCard';
import Spinner from '@/components/Spinner';
import LoadingSkeleton from '@/components/LoadingSkeleton';

export default function ProductDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selector states
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Fetch product data
  useEffect(() => {
    if (!id) return;
    
    async function loadProductData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.product);
          setReviews(data.reviews || []);
          
          // Set initial size and color selection
          if (data.product.size?.length > 0) {
            setSelectedSize(data.product.size[0]);
          }
          if (data.product.color?.length > 0) {
            setSelectedColor(data.product.color[0]);
          }

          // Fetch related products
          const relatedRes = await fetch(`/api/products?category=${encodeURIComponent(data.product.category)}`);
          if (relatedRes.ok) {
            const relatedData = await relatedRes.json();
            // Filter out current product
            const filtered = (relatedData.products || []).filter((p) => p._id !== id).slice(0, 4);
            setRelatedProducts(filtered);
          }
        } else {
          addToast('Product not found.', 'error');
          router.push('/products');
        }
      } catch (err) {
        console.error('Error loading product details:', err);
        addToast('Something went wrong loading product details.', 'error');
      } finally {
        setLoading(false);
      }
    }
    
    loadProductData();
  }, [id, router, addToast]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    router.push('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Please login to submit a review.', 'warning');
      router.push('/login');
      return;
    }

    if (!reviewComment.trim()) {
      addToast('Please write a comment.', 'warning');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: id,
          rating: reviewRating,
          comment: reviewComment
        })
      });
      const data = await res.json();

      if (res.ok) {
        addToast('Review submitted! It will appear once approved by admin.', 'success');
        setReviewComment('');
        setReviewRating(5);
      } else {
        addToast(data.message || 'Review submission failed.', 'error');
      }
    } catch (err) {
      console.error('Error submitting review:', err);
      addToast('Error submitting review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  if (!product) return null;

  const discountPercent = product.discountPrice 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) 
    : 0;

  const displayPrice = product.discountPrice !== undefined && product.discountPrice !== null 
    ? product.discountPrice 
    : product.price;

  const rawImages = product.images?.length > 0 
    ? product.images 
    : ['https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=600'];
  const productImages = rawImages.map(img => img.startsWith('/products/') ? `${img}?v=4` : img);

  return (
    <div className="py-10 bg-slate-50 dark:bg-slate-950 transition-colors min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm mb-16">
          
          {/* Left: Gallery Images Column (Lg: col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="aspect-square bg-slate-100 dark:bg-slate-950 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={productImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover object-center transition-transform duration-300"
              />
              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 bg-red-500 text-white font-bold text-xs px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail Selectors */}
            {productImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {productImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 aspect-square rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      selectedImage === index 
                        ? 'border-primary scale-95 shadow-md shadow-primary/10' 
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info Column (Lg: col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Title & Brand */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-start gap-4">
                <span className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                  {product.brand}
                </span>
                <span className="text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                  {product.category}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Rating Summary */}
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div className="flex text-amber-500 items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.rating || 0)
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-slate-200 dark:text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {(product.rating || 0).toFixed(1)}
              </span>
              <span className="text-xs text-slate-450 dark:text-slate-500">
                ({reviews.length} Verified Reviews)
              </span>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {product.discountPrice !== undefined && product.discountPrice !== null && (
                <span className="text-base text-slate-400 line-through font-bold">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</h3>
              <p className="text-sm text-slate-655 dark:text-slate-400 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Sizes Selectors */}
            {product.size && product.size.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Size</h3>
                <div className="flex flex-wrap gap-2.5">
                  {product.size.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[48px] h-11 px-3.5 rounded-xl border text-xs font-bold uppercase transition-all flex items-center justify-center cursor-pointer ${
                        selectedSize === sz
                          ? 'border-primary bg-primary text-slate-950 scale-95 shadow-md shadow-primary/10'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors Selectors */}
            {product.color && product.color.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Color</h3>
                <div className="flex flex-wrap gap-2.5">
                  {product.color.map((cl) => (
                    <button
                      key={cl}
                      onClick={() => setSelectedColor(cl)}
                      className={`h-11 px-4 rounded-xl border text-xs font-bold uppercase transition-all flex items-center justify-center cursor-pointer ${
                        selectedColor === cl
                          ? 'border-primary bg-primary text-slate-950 scale-95 shadow-md shadow-primary/10'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Status & Quantity selector */}
            <div className="flex flex-wrap items-center gap-8 border-t border-b border-slate-100 dark:border-slate-800/80 py-4 my-2">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quantity</h3>
                <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 overflow-hidden w-fit">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="p-3 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                    disabled={product.stock === 0}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-slate-800 dark:text-white">
                    {product.stock === 0 ? 0 : quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((prev) => Math.min(product.stock, prev + 1))}
                    className="p-3 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                    disabled={product.stock === 0 || quantity >= product.stock}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Availability</span>
                {product.stock === 0 ? (
                  <span className="text-sm font-bold text-rose-500">Out of Stock</span>
                ) : product.stock <= 5 ? (
                  <span className="text-sm font-bold text-amber-500">Only {product.stock} items left!</span>
                ) : (
                  <span className="text-sm font-bold text-emerald-500">In Stock ({product.stock} items)</span>
                )}
              </div>
            </div>

            {/* CTA Buy Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  product.stock === 0
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-205 dark:border-slate-800'
                    : 'bg-primary text-slate-950 hover:bg-primary-hover shadow-lg shadow-primary/10'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  product.stock === 0
                    ? 'bg-slate-200 dark:bg-slate-850 text-slate-500 cursor-not-allowed'
                    : 'bg-slate-900 border border-slate-850 text-white hover:bg-slate-950 dark:bg-slate-950 dark:hover:bg-black'
                }`}
              >
                <CreditCard className="w-5 h-5 text-primary" />
                Buy It Now
              </button>
            </div>

          </div>
        </div>

        {/* Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          
          {/* Review form (col-span-5) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm h-fit">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Write a Review</h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">Share your performance feedback on this product to assist other athletes.</p>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Stars selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-450 block">Your Rating</label>
                  <div className="flex text-amber-500 gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setReviewRating(i + 1)}
                        className="p-1 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            i < reviewRating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-slate-200 dark:text-slate-800'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment area */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-455 block">Review Comment</label>
                  <textarea
                    required
                    rows="4"
                    placeholder="What did you think of the balance, weight, fit, or durability?"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5 shadow shadow-primary/10 cursor-pointer disabled:opacity-55"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-850 p-6 rounded-2xl text-center flex flex-col items-center gap-3">
                <span className="text-xs text-slate-405">You must be logged in to submit reviews.</span>
                <Link
                  href="/login"
                  className="bg-slate-900 dark:bg-slate-850 text-white font-bold text-xs px-5 py-2.5 rounded-xl hover:bg-primary hover:text-slate-950 transition-all cursor-pointer"
                >
                  Log In to Account
                </Link>
              </div>
            )}
          </div>

          {/* Reviews List (col-span-7) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col gap-6">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Verified Reviews</h3>
            
            {reviews.length > 0 ? (
              <div className="flex flex-col gap-6 max-h-[500px] overflow-y-auto pr-2">
                {reviews.map((rev) => (
                  <div key={rev._id} className="border-b border-slate-100 dark:border-slate-800/80 pb-6 last:border-0 last:pb-0 flex flex-col gap-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                        {rev.user?.name || 'Anonymous User'}
                      </h4>
                      <span className="text-[10px] text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    <div className="flex text-amber-500 items-center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-slate-200 dark:text-slate-800'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-xs text-slate-655 dark:text-slate-400 leading-relaxed italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400 gap-2">
                <span className="text-sm font-bold">No Reviews Yet</span>
                <span className="text-xs text-slate-500">Be the first to review this product and assist the community.</span>
              </div>
            )}
          </div>

        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="flex flex-col gap-8 mb-8">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-primary uppercase tracking-widest">More options</span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Related Gear</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
