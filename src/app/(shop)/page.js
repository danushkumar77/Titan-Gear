'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Star, Quote, ShoppingBag, ShieldCheck, Truck, Sparkles, Award } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import Spinner from '@/components/Spinner';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [prodRes, catRes, banRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
          fetch('/api/banners')
        ]);

        if (prodRes.ok) {
          const prodData = await prodRes.json();
          setProducts(prodData.products || []);
        }
        
        if (catRes.ok) {
          const catData = await catRes.json();
          setCategories(catData.categories || []);
        }

        if (banRes.ok) {
          const banData = await banRes.json();
          setBanners(banData.banners || []);
        }
      } catch (error) {
        console.error('Error loading homepage data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  // Mock Fallbacks if database is not yet seeded
  const fallbackCategories = [
    { name: 'Cricket', image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=400', desc: 'Premium Bats & Kits' },
    { name: 'Football', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400', desc: 'Boots & Training Balls' },
    { name: 'Basketball', image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=400', desc: 'Rims, Nets & Footwear' },
    { name: 'Running', image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=400', desc: 'Lightweight Shoes' },
    { name: 'Gym Equipment', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=400', desc: 'Weights & Workouts' },
    { name: 'Jerseys', image: 'https://images.unsplash.com/photo-1577223625856-758c127e1279?q=80&w=400', desc: 'Club & Team Wear' }
  ];

  const fallbackBanners = [
    {
      title: 'UP TO 50% OFF ON ATHLETIC GEAR',
      subtitle: 'Premium shoes, jerseys, and equipment built for high-performance athletes.',
      image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1200',
      link: '/products'
    }
  ];

  const fallbackProducts = [
    {
      _id: 'mock1',
      name: 'Titan Elite English Willow Cricket Bat',
      price: 12500,
      discountPrice: 9999,
      category: 'Cricket',
      brand: 'Titan',
      rating: 4.8,
      reviewsCount: 12,
      images: ['https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=400'],
      stock: 8
    },
    {
      _id: 'mock2',
      name: 'Velocity Gold League Soccer Ball',
      price: 2499,
      category: 'Football',
      brand: 'Velocity',
      rating: 4.5,
      reviewsCount: 24,
      images: ['https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400'],
      stock: 15
    },
    {
      _id: 'mock3',
      name: 'Carbon-Grip Pro Basketball Shoes',
      price: 8999,
      discountPrice: 7199,
      category: 'Sports Shoes',
      brand: 'Carbon',
      rating: 4.7,
      reviewsCount: 19,
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400'],
      stock: 4
    },
    {
      _id: 'mock4',
      name: 'Hyper-Flex Light Training Shoes',
      price: 5499,
      category: 'Running',
      brand: 'Flex',
      rating: 4.2,
      reviewsCount: 8,
      images: ['https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=80&w=400'],
      stock: 20
    }
  ];

  const testimonials = [
    {
      name: 'Rohan Sharma',
      role: 'State Level Cricket Coach',
      quote: 'Titan bats have the perfect balance and ping. The delivery was extremely fast, and the build quality is top-notch.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=120&auto=format&fit=crop'
    },
    {
      name: 'Nisha Pillai',
      role: 'Marathon Runner',
      quote: 'I purchased the Hyper-Flex shoes here and shaved 2 minutes off my PB. Exceptional comfort and reliable customer support.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=120&auto=format&fit=crop'
    },
    {
      name: 'Vikram Singh',
      role: 'Fitness Enthusiast',
      quote: 'Superb admin service and prompt response. The home gym equipment sets are solid. I will definitely be purchasing from here again.',
      rating: 4,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=120&auto=format&fit=crop'
    }
  ];

  const displayCategories = categories.length > 0 ? categories : fallbackCategories;
  const displayBanners = banners.length > 0 ? banners : fallbackBanners;
  const displayProducts = products.length > 0 ? products : fallbackProducts;
  
  // Filter featured & best sellers
  const dbFeatured = displayProducts.filter(p => p.isFeatured);
  const featuredProducts = dbFeatured.length > 0 ? dbFeatured.slice(0, 6) : displayProducts.slice(0, 6);
  const bestSellers = displayProducts.slice(0, 4).reverse();

  return (
    <div className="flex flex-col w-full">
      
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center bg-slate-950 text-white overflow-hidden">
        {/* Background Image with Dark Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 select-none transition-all duration-700"
          style={{ 
            backgroundImage: `url('${displayBanners[0]?.image || fallbackBanners[0].image}')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full text-left flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 px-3 py-1 rounded-full text-xs font-bold text-primary w-fit uppercase tracking-widest animate-pulse">
            <Sparkles className="w-3.5 h-3.5" /> Launch Season Offer
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight max-w-2xl leading-none">
            {displayBanners[0]?.title || fallbackBanners[0].title}
          </h1>
          <p className="text-base sm:text-xl text-slate-300 max-w-xl font-medium leading-relaxed">
            {displayBanners[0]?.subtitle || fallbackBanners[0].subtitle}
          </p>
          <div className="flex flex-wrap gap-4 mt-2">
            <Link 
              href={displayBanners[0]?.link || fallbackBanners[0].link}
              className="bg-primary hover:bg-primary-hover text-slate-950 font-black px-8 py-4 rounded-xl flex items-center gap-2 hover:scale-105 transition-all shadow-lg shadow-primary/20"
            >
              Shop Collection
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              href="/about"
              className="border border-slate-650 hover:border-slate-400 bg-white/5 backdrop-blur px-8 py-4 rounded-xl font-bold text-white hover:bg-white/10 transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Floating trust badges */}
        <div className="absolute bottom-6 left-0 right-0 z-10 hidden md:block">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-3 gap-6 bg-slate-900/60 backdrop-blur-md border border-slate-800 p-6 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Free Shipping</h4>
                  <p className="text-xs text-slate-400">On all orders above ₹1,500</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Secure Payments</h4>
                  <p className="text-xs text-slate-400">100% encryption via Razorpay</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Genuine Gear</h4>
                  <p className="text-xs text-slate-400">Directly from top global brands</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1.5">Shop by Sport</p>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Product Categories</h2>
            </div>
            <Link href="/products" className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {displayCategories.slice(0, 6).map((cat, index) => (
              <Link
                key={cat.name}
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group relative flex flex-col items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow hover:shadow-lg transition-all"
              >
                <div className="aspect-square w-full bg-slate-100 dark:bg-slate-950 overflow-hidden relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image || fallbackCategories[index % 6].image}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/40 transition-colors duration-300" />
                </div>
                <div className="p-4 text-center">
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {cat.description || fallbackCategories[index % 6].desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white dark:bg-slate-900/30 border-y border-slate-200 dark:border-slate-800/80 transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1.5">Selected For You</p>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Featured Products</h2>
            </div>
            <Link href="/products" className="flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
              View Shop <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Offer Banner Block */}
      <section className="py-12 bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-900 relative overflow-hidden transition-colors">
        <div 
          className="absolute inset-0 opacity-5 dark:opacity-20 bg-cover bg-center scale-105"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=1200')" }}
        />
        <div className="absolute inset-0 bg-slate-50/90 dark:bg-slate-950/80" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 py-12 text-center flex flex-col items-center gap-4">
          <span className="bg-primary text-slate-950 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
            Limited Time Promo Code
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
            Get 20% Discount with Coupon Code
          </h2>
          <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-3.5 my-3 shadow-xl">
            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-xs">Coupon Code:</span>
            <code className="text-xl font-black text-primary tracking-widest select-all">SPORTS20</code>
          </div>
          <p className="text-sm text-slate-650 dark:text-slate-400 max-w-md">
            Apply this code at checkout to receive 20% off your purchase. Free shipping on all orders over ₹1,500.
          </p>
          <Link
            href="/products"
            className="bg-primary hover:bg-primary-hover text-slate-950 font-bold px-6 py-3 rounded-xl mt-2 transition-all hover:scale-105"
          >
            Shop Now
          </Link>
        </div>
      </section>


      {/* Best Sellers */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1.5">Top Sellers</p>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Best-Selling Gear</h2>
            </div>
            <Link href="/products" className="flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
              View Shop <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {bestSellers.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-slate-900/30 border-t border-slate-200 dark:border-slate-800/80 transition-colors">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1.5">What They Say</p>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Customer Testimonials</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, index) => (
              <div 
                key={test.name}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 p-8 rounded-2xl flex flex-col gap-6 relative shadow hover:shadow-lg transition-all"
              >
                <div className="absolute top-8 right-8 text-primary/10">
                  <Quote className="w-12 h-12 rotate-180 fill-primary/10" />
                </div>
                
                {/* Rating stars */}
                <div className="flex text-amber-500 gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < test.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}`} />
                  ))}
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed flex-grow">
                  &ldquo;{test.quote}&rdquo;
                </p>

                <div className="flex items-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={test.avatar}
                    alt={test.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{test.name}</h4>
                    <p className="text-xs text-slate-400">{test.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter signup section */}
      <section className="py-20 bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-900 transition-colors">
        <div className="max-w-4xl mx-auto px-4 text-center flex flex-col items-center gap-6">
          <div className="p-3 bg-primary/10 rounded-2xl text-primary animate-bounce">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
            Get Access to Elite Collections
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-md">
            Join the Titan club list today to receive early alerts for new apparel drop dates, special discount codes, and athlete stories.
          </p>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              alert('Thanks for subscribing!');
            }}
            className="flex flex-col sm:flex-row gap-3 w-full max-w-md mt-4"
          >
            <input
              type="email"
              placeholder="Enter your email address"
              required
              className="flex-grow bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl px-5 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
            />
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover text-slate-950 font-black px-6 py-3 rounded-xl transition-all hover:scale-105 active:scale-95 text-sm cursor-pointer shadow-lg shadow-primary/10 shrink-0"
            >
              Join the Club
            </button>
          </form>
        </div>
      </section>


    </div>
  );
}
