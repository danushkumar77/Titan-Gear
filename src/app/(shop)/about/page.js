import React from 'react';
import { Award, Compass, Heart, Users, Target, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  const statistics = [
    { value: '50K+', label: 'Happy Athletes' },
    { value: '15+', label: 'Elite Sports Supported' },
    { value: '200+', label: 'Premium Brands' },
    { value: '24/7', label: 'Customer Support' }
  ];

  const benefits = [
    {
      icon: Award,
      title: 'Premium Quality',
      desc: 'We inspect every bat, shoe, and training accessory to guarantee they comply with professional athletic standards.'
    },
    {
      icon: Target,
      title: 'Targeted Performance',
      desc: 'Our collections are curated to support specific player levels, from amateur enthusiasts to competitive athletes.'
    },
    {
      icon: ShieldCheck,
      title: 'Certified Authenticity',
      desc: '100% genuine products directly sourced from authorized brand distributors like SG, Kookaburra, Nike, and Adidas.'
    }
  ];

  return (
    <div className="py-16 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
        
        {/* Intro Hero */}
        <div className="text-center max-w-3xl mx-auto flex flex-col gap-4">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">About Titan Gear</span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
            Empowering Athletes to Exceed Boundaries
          </h1>
          <p className="text-base sm:text-lg text-slate-655 dark:text-slate-455 leading-relaxed font-medium">
            Founded by sports enthusiasts and professional trainers, Titan Gear is a premium online hub dedicated to delivering top-tier sports equipment, training apparel, and specialized gear.
          </p>
        </div>

        {/* Vision & Mission cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col gap-4 shadow hover:shadow-lg transition-all">
            <div className="p-3.5 bg-primary/10 rounded-2xl text-primary w-fit">
              <Target className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Our Mission</h2>
            <p className="text-sm text-slate-650 dark:text-slate-450 leading-relaxed">
              To provide athletes at every stage of their journey with high-performance sports gear that instills confidence, elevates training efficiency, and prevents injuries. We aim to break down barriers to elite gear by offering competitive rates, smooth delivery, and expert consultations.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl flex flex-col gap-4 shadow hover:shadow-lg transition-all">
            <div className="p-3.5 bg-primary/10 rounded-2xl text-primary w-fit">
              <Compass className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Our Vision</h2>
            <p className="text-sm text-slate-650 dark:text-slate-450 leading-relaxed">
              To become the global gold standard for athletic gear supply. We envision a society where every sportsman has seamless access to genuine equipment, motivating them to unlock their potential, lead healthy lifestyles, and set new records in their fields.
            </p>
          </div>
        </div>

        {/* Banner with Stats */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 relative overflow-hidden text-center">
          <div 
            className="absolute inset-0 opacity-10 bg-cover bg-center"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=1200')" }}
          />
          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {statistics.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="text-4xl sm:text-5xl font-black text-primary tracking-tight">{stat.value}</span>
                <span className="text-xs sm:text-sm text-slate-450 font-bold uppercase tracking-wider">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Why Choose Titan</span>
            <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Sports Shopping Benefits</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div 
                  key={benefit.title}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl flex flex-col gap-4 hover:shadow-lg transition-all"
                >
                  <div className="p-3 bg-primary/10 rounded-xl text-primary w-fit">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">{benefit.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{benefit.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quality and trust section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row items-center gap-12">
          <div className="w-full lg:w-1/2 aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=800" 
              alt="Athletic training"
              className="w-full h-full object-cover" 
            />
          </div>
          
          <div className="w-full lg:w-1/2 flex flex-col gap-6">
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Trust and Quality Section</span>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">
              Backed by Active Players & Coaches
            </h2>
            <p className="text-sm text-slate-650 dark:text-slate-450 leading-relaxed">
              We understand that the right swing weight, shoe cushioning, or compression fit can make the difference between victory and injury. That is why we run a strict QC program and collaborate with local clubs to field-test our products before they arrive at your doorstep.
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-sm font-semibold">
                <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">✔</div>
                <span>Hassle-Free Returns on unused items</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold">
                <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">✔</div>
                <span>Fast express shipping across India</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold">
                <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">✔</div>
                <span>Secure payment and instant invoice receipt</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
