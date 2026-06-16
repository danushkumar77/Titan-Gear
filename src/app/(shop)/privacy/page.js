import React from 'react';
import { ShieldCheck, Eye, Lock, FileText, HelpCircle } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="py-16 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Legal Document</span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-none">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-400">Last updated: June 9, 2026</p>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow flex flex-col gap-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Eye className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">1. Data Collection</h2>
            </div>
            <p>
              We collect information that you directly provide to us, including your full name, email address, phone number, shipping address, and password when you register for an account. We also log your transaction history, wishlist selections, and any review submissions or communication queries you send to our support team.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">2. User Privacy Protection</h2>
            </div>
            <p>
              Your personal information is kept strictly confidential. We do not sell, trade, or rent your database records to third-party marketing companies. Your address and phone number are only shared with our shipping carriers (such as Bluedart or Delhivery) to facilitate delivery, and your email is used to send order statuses and optional club newsletters.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Lock className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">3. Payment Security</h2>
            </div>
            <p>
              We prioritize transaction security. All credit cards, debit cards, UPI, and net-banking transactions are processed securely through our payment gateway partner, <b>Razorpay</b>. We do not write or store any card details, CVV codes, or bank account credentials on our servers. Razorpay complies with PCI-DSS guidelines to protect checkout transactions.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">4. Cookies Policy</h2>
            </div>
            <p>
              We use functional and analytical cookies to improve website operation, maintain session status (such as keeping you logged in), and persist your items in the shopping cart across visits. You can disable cookies in your browser preferences, but this will sign you out and empty your cart.
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <HelpCircle className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold">5. Contact for Privacy Queries</h2>
            </div>
            <p>
              If you have any questions regarding your account data deletion, security settings, or want to opt-out of notifications, please contact our Data Protection Officer at <b>privacy@titangear.com</b>.
            </p>
          </section>

        </div>

      </div>
    </div>
  );
}
