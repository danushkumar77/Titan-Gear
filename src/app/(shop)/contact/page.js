'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, Globe } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function ContactPage() {
  const { addToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      addToast('Please fill out all required fields.', 'warning');
      return;
    }

    setSubmitting(true);
    // Simulate sending message
    setTimeout(() => {
      addToast('Your query has been sent successfully. We will get back to you shortly!', 'success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      setSubmitting(false);
    }, 1200);
  };

  const contactInfos = [
    {
      icon: Phone,
      title: 'Phone Number',
      details: '+91 98765 43210',
      desc: 'Monday to Saturday, 9am - 7pm'
    },
    {
      icon: Mail,
      title: 'Email Address',
      details: 'support@titangear.com',
      desc: 'Quick responses within 24 hours'
    },
    {
      icon: MapPin,
      title: 'Business Address',
      details: '101 Arena Stadium Plaza, New Delhi, India',
      desc: 'Visit our retail flagship showroom'
    }
  ];

  return (
    <div className="py-16 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">Connect with Us</span>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
            We are Here to Help You
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Have questions about equipment sizing, custom orders, club sponsorships or shipping details? Write to us or call our support lines.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Contact details */}
          <div className="flex flex-col gap-6 lg:col-span-1">
            {contactInfos.map((info) => {
              const Icon = info.icon;
              return (
                <div 
                  key={info.title}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-start gap-4 shadow hover:shadow-md transition-all"
                >
                  <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm uppercase tracking-wider">{info.title}</h3>
                    <p className="text-base font-bold text-slate-900 dark:text-white">{info.details}</p>
                    <p className="text-xs text-slate-400">{info.desc}</p>
                  </div>
                </div>
              );
            })}

            {/* Additional support badge */}
            <div className="bg-slate-900 border border-slate-800 text-slate-400 p-6 rounded-2xl flex flex-col gap-3 relative overflow-hidden">
              <Clock className="w-10 h-10 text-primary mb-1" />
              <h4 className="font-bold text-white text-base">Club Partnership Queries</h4>
              <p className="text-xs leading-relaxed">
                Looking to order customized kits, club tracksuits or team bats in bulk? Email our team sales desk at <b>partners@titangear.com</b> for custom invoicing and discounts.
              </p>
            </div>
          </div>

          {/* Right Column: Contact form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-lg lg:col-span-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6">Send Us a Message</h2>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Danush"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="danush@titangear.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Phone number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Subject */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Subject *</label>
                <input
                  type="text"
                  name="subject"
                  required
                  placeholder="Sizing help, Shipping status, etc."
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Message */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Message *</label>
                <textarea
                  name="message"
                  required
                  rows="5"
                  placeholder="Describe your request in detail..."
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-slate-950 font-bold px-8 py-3.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-primary/10 disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Query'}
                  <Send className="w-4.5 h-4.5" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Map Section */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-slate-800 dark:text-slate-250 text-lg">Locate Our Flagship Store</h3>
            <p className="text-xs text-slate-400">Find directions or step inside our physical showroom for retail trials.</p>
          </div>
          <div className="w-full h-96 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3502.1382436840787!2d77.22220491508269!3d28.625619382419503!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd3131c77573%3A0xe54d31cb7fa28945!2sConnaught%20Place%2C%20New%20Delhi%2C%20Delhi%2C%20India!5e0!3m2!1sen!2sus!4v1621213456789!5m2!1sen!2sus"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              title="Titan Gear Flagship Store Map Location"
            ></iframe>
          </div>
        </div>

      </div>
    </div>
  );
}
