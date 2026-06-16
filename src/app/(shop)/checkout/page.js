'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Truck, AlertTriangle, ArrowRight, ShieldCheck, CheckCircle2, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import Spinner from '@/components/Spinner';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cartItems, getCartTotals, clearCart } = useCart();
  const { addToast } = useToast();
  const router = useRouter();

  const { subtotal, discount, shipping, tax, total } = getCartTotals();

  // Address form state
  const [addressForm, setAddressForm] = useState({
    name: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    phone: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // razorpay, cod
  const [submitting, setSubmitting] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [paymentAnimStep, setPaymentAnimStep] = useState('none'); // none, processing, success
  const [paymentAnimText, setPaymentAnimText] = useState('Contacting secure gateway...');

  // Prefill address if user has one saved
  useEffect(() => {
    if (user) {
      setAddressForm((prev) => ({
        ...prev,
        name: user.name || '',
        phone: user.phone || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        zipCode: user.address?.zipCode || '',
        country: user.address?.country || 'India',
      }));
    }
  }, [user]);

  // Load Razorpay Script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => console.error('Failed to load Razorpay SDK');
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAddressForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      addToast('Your cart is empty.', 'warning');
      router.push('/cart');
      return;
    }

    // Basic fields validation
    const { name, street, city, state, zipCode, country, phone } = addressForm;
    if (!name || !street || !city || !state || !zipCode || !country || !phone) {
      addToast('Please fill in all shipping details.', 'warning');
      return;
    }

    setSubmitting(true);

    try {
      // Step 1: Create a Pending order in our DB
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          products: cartItems,
          shippingAddress: addressForm,
          totalAmount: total,
          paymentStatus: 'Pending',
        })
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        addToast(orderData.message || 'Failed to place order.', 'error');
        setSubmitting(false);
        return;
      }

      const createdOrder = orderData.order;

      // Flow based on payment method
      if (paymentMethod === 'cod') {
        // Cash on delivery: successfully placed
        addToast('Order placed successfully (Cash on Delivery).', 'success');
        clearCart();
        router.push('/dashboard');
      } else {
        // Razorpay payment flow
        // Step 2: Request Razorpay Order ID from backend
        const payRes = await fetch('/api/payment/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: total })
        });

        const payData = await payRes.json();

        if (!payRes.ok) {
          addToast('Payment gateway initialization failed.', 'error');
          setSubmitting(false);
          return;
        }

        if (payData.isMock) {
          setPaymentAnimStep('processing');
          setPaymentAnimText('Contacting secure gateway...');
          
          setTimeout(() => {
            setPaymentAnimText('Verifying balance and details...');
          }, 1000);

          setTimeout(() => {
            setPaymentAnimText('Authorizing payment transaction...');
          }, 2000);

          setTimeout(async () => {
            try {
              const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: payData.orderId,
                  razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 11)}`,
                  razorpay_signature: 'mock_signature',
                  orderDbId: createdOrder._id
                })
              });

              if (verifyRes.ok) {
                setPaymentAnimStep('success');
                setTimeout(() => {
                  setPaymentAnimStep('none');
                  addToast('Payment success! Order confirmed.', 'success');
                  clearCart();
                  router.push('/dashboard');
                }, 2000);
              } else {
                setPaymentAnimStep('none');
                addToast('Failed to verify payment simulation.', 'error');
                setSubmitting(false);
              }
            } catch (err) {
              console.error(err);
              setPaymentAnimStep('none');
              addToast('Error verifying payment simulation.', 'error');
              setSubmitting(false);
            }
          }, 3200);
          return;
        }

        // Step 3: Open Razorpay widget
        const options = {
          key: payData.key,
          amount: payData.amount,
          currency: payData.currency,
          name: 'Titan Gear Store',
          description: `Payment for Order #${createdOrder._id.substring(18)}`,
          order_id: payData.orderId,
          handler: async function (response) {
            try {
              addToast('Verifying payment signature...', 'info');
              
              // Step 4: Verify Payment Signature in API
              const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  orderDbId: createdOrder._id
                })
              });

              const verifyData = await verifyRes.json();

              if (verifyRes.ok && verifyData.success) {
                addToast('Payment success! Order confirmed.', 'success');
                clearCart();
                router.push('/dashboard');
              } else {
                addToast('Payment verification failed. Please contact support.', 'error');
                router.push('/dashboard');
              }
            } catch (err) {
              console.error('Error verifying payment:', err);
              addToast('Error verifying payment.', 'error');
              router.push('/dashboard');
            }
          },
          prefill: {
            name: addressForm.name,
            email: user?.email || '',
            contact: addressForm.phone
          },
          notes: {
            address: `${addressForm.street}, ${addressForm.city}`
          },
          theme: {
            color: '#84cc16' // Primary Neon Green
          },
          modal: {
            ondismiss: function () {
              addToast('Payment cancelled. Order remains pending.', 'warning');
              setSubmitting(false);
              router.push('/dashboard');
            }
          }
        };

        // Open widget
        if (window.Razorpay) {
          const rzp1 = new window.Razorpay(options);
          rzp1.open();
        } else {
          // Fallback simulation in case script didn't load (or sandbox mode simulation)
          addToast('Razorpay Script not loaded. Simulating successful checkout payment.', 'warning');
          
          setTimeout(async () => {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: payData.orderId,
                razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 11)}`,
                razorpay_signature: 'mock_signature',
                orderDbId: createdOrder._id
              })
            });

            if (verifyRes.ok) {
              addToast('Payment simulation successful! Order confirmed.', 'success');
              clearCart();
              router.push('/dashboard');
            } else {
              addToast('Failed to verify simulated payment.', 'error');
              setSubmitting(false);
            }
          }, 1500);
        }
      }

    } catch (error) {
      console.error('Place order checkout error:', error);
      addToast('Internal error checking out.', 'error');
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="py-20 bg-slate-50 dark:bg-slate-950 text-center min-h-[50vh] flex items-center justify-center">
        <p className="text-slate-500 font-bold">No items in your cart to checkout.</p>
      </div>
    );
  }

  return (
    <div className="py-12 bg-slate-50 dark:bg-slate-950 transition-colors min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8">
          Checkout Process
        </h1>

        {/* Layout grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Shipping Form (Lg: col-span-7) */}
          <form onSubmit={handlePlaceOrder} className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Address Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" />
                Shipping Destination
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full name */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Recipient Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={addressForm.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Street address */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Street Address *</label>
                  <input
                    type="text"
                    name="street"
                    required
                    placeholder="House/Plot no., building, street name"
                    value={addressForm.street}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* City */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={addressForm.city}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* State */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">State *</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={addressForm.state}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* ZIP code */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Postal / ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    required
                    value={addressForm.zipCode}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Phone number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Contact Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+91 XXXXX XXXXX"
                    value={addressForm.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

            </div>

            {/* Payment Mode Selection Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
              <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Select Payment Mode
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Razorpay Toggle */}
                <label 
                  className={`flex flex-col p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-primary bg-primary/5'
                      : 'border-slate-200 dark:border-slate-800 bg-transparent'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="sr-only"
                  />
                  <span className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                    Online Payment (Razorpay)
                    {paymentMethod === 'razorpay' && <span className="text-primary text-[10px] bg-primary/20 px-2 py-0.5 rounded">Selected</span>}
                  </span>
                  <span className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Pay securely using UPI, Credit/Debit cards, Net banking or Wallets.
                  </span>
                </label>

                {/* COD Toggle */}
                <label 
                  className={`flex flex-col p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-primary bg-primary/5'
                      : 'border-slate-200 dark:border-slate-800 bg-transparent'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="sr-only"
                  />
                  <span className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
                    Cash on Delivery (COD)
                    {paymentMethod === 'cod' && <span className="text-primary text-[10px] bg-primary/20 px-2 py-0.5 rounded">Selected</span>}
                  </span>
                  <span className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Settle order amount at your doorstep when the delivery partner arrives.
                  </span>
                </label>

              </div>

              {submitting && (
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-4 rounded-xl">
                  <Spinner size="sm" />
                  <span>Processing transactions. Please do not close or refresh this tab...</span>
                </div>
              )}

              {/* Place Order Trigger */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-slate-950 font-black px-10 py-4 rounded-xl flex items-center justify-center gap-2 mt-6 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/15 text-sm cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {submitting ? 'Processing Order...' : 'Place Secure Order'}
                <ArrowRight className="w-5 h-5" />
              </button>

            </div>
          </form>

          {/* Right: Order Summary Sidebar (Lg: col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Products summary list */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800">
                Order Items ({cartItems.length})
              </h3>
              
              <div className="flex flex-col gap-4 max-h-64 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={`${item.product}-${item.size}-${item.color}`} className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt="" className="w-12 h-12 object-cover rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 shrink-0" />
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.name}</span>
                        <span className="text-[10px] text-slate-450 uppercase">Qty: {item.quantity} {item.size ? `| Size: ${item.size}` : ''}</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost breakdown */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800">
                Order Totals
              </h3>

              <div className="flex flex-col gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <div className="flex justify-between">
                  <span>Cart Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Discount Applied</span>
                    <span>- ₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  {shipping === 0 ? (
                    <span className="text-emerald-500 font-bold uppercase text-[10px]">Free Shipping</span>
                  ) : (
                    <span>₹{shipping}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (18% GST)</span>
                  <span>₹{tax.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
                <span className="text-sm font-black text-slate-900 dark:text-white">Amount to Pay</span>
                <span className="text-2xl font-black text-primary">₹{total.toLocaleString('en-IN')}</span>
              </div>
              
              <div className="flex items-center gap-2 mt-2 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-450 dark:text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>By placing an order, you agree to our Website Usage & Product Purchase Policy.</span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Google Pay-style Payment Animation Overlay */}
      {paymentAnimStep !== 'none' && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md transition-all duration-500">
          <div className="flex flex-col items-center max-w-sm px-6 text-center gap-8 animate-[scaleIn_0.3s_ease-out]">
            
            {/* Animation Box */}
            <div className="relative w-32 h-32 flex items-center justify-center">
              
              {paymentAnimStep === 'processing' && (
                <>
                  {/* Google Pay-style pulsing spinner rings */}
                  <div className="absolute inset-0 rounded-full border-4 border-slate-800 animate-pulse" />
                  <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin" />
                  <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
                    <span className="text-primary font-black text-xl animate-pulse">₹</span>
                  </div>
                </>
              )}

              {paymentAnimStep === 'success' && (
                <div className="w-32 h-32 rounded-full bg-emerald-500/10 border-4 border-emerald-500 flex items-center justify-center scale-100 transition-all duration-500 animate-[scaleIn_0.5s_cubic-bezier(0.175,0.885,0.32,1.275)]">
                  <Check className="w-16 h-16 text-emerald-500 stroke-[4] animate-[drawCheck_0.5s_ease-out]" />
                </div>
              )}
            </div>

            {/* Texts */}
            <div className="flex flex-col gap-2">
              <h2 className="text-xl font-black text-white">
                {paymentAnimStep === 'processing' ? 'Processing Payment' : 'Payment Successful'}
              </h2>
              <p className="text-sm text-slate-400 font-medium h-5">
                {paymentAnimStep === 'processing' ? paymentAnimText : `Verified and completed for ₹${total.toLocaleString('en-IN')}`}
              </p>
            </div>
            
            {/* Google Pay Brand Badge */}
            <div className="mt-8 flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl opacity-60">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secured Sandbox</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-widest">TitanPay</span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
