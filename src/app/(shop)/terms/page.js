import React from 'react';
import { Scale, Users, ShoppingBag, CreditCard, RefreshCw, XCircle } from 'lucide-react';

export default function TermsAndConditionsPage() {
  return (
    <div className="py-16 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Legal Document</span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-none">
            Terms & Conditions
          </h1>
          <p className="text-xs text-slate-400">Last updated: June 9, 2026</p>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow flex flex-col gap-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Scale className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">1. Website Usage Rules</h2>
            </div>
            <p>
              By accessing and purchasing from the Titan Gear website, you agree to comply with our Terms & Conditions. You agree not to copy product designs, scrape inventory details, or perform malicious attacks against our network endpoints.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Users className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">2. User Account Rules</h2>
            </div>
            <p>
              When creating an account, you represent that the information provided is accurate. You are responsible for keeping your login credentials secure. Accounts posting fake reviews, engaging in credit card fraud, or manipulating coupon codes will be blocked immediately.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <ShoppingBag className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">3. Product Purchase & Pricing Policy</h2>
            </div>
            <p>
              Product stock quantities are updated in real-time. In rare events of inventory errors, we reserve the right to cancel orders and refund the amount. Pricing displayed on the website is inclusive of GST.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">4. Payment & Shipping Policy</h2>
            </div>
            <p>
              Payments must be settled prior to order packaging. Orders are shipped through domestic cargo carriers. Estimated delivery times range from 3-7 business days depending on location.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <RefreshCw className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">5. Return & Refund Policy</h2>
            </div>
            <p>
              We provide a 7-day return policy for unused, unopened sports items returning in their original tags and brand boxes. Custom-sized cricket bats or custom-printed jerseys are exempt from returns. Once quality checks pass at our warehouse, refunds are initiated back to the original payment source.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <XCircle className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">6. Cancellation Policy</h2>
            </div>
            <p>
              Orders can be cancelled from the User Dashboard within 4 hours of payment, or before the package is shipped. Once marked as &quot;Shipped&quot;, cancellations are no longer accepted, and standard return policies apply.
            </p>
          </section>

        </div>

      </div>
    </div>
  );
}
