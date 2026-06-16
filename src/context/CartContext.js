'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [coupon, setCoupon] = useState(null); // { code: 'SPORTS20', discountPercent: 20 }
  const { addToast } = useToast();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('sports_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error parsing cart from localStorage:', error);
      }
    }
  }, []);

  // Save cart to localStorage when items change
  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem('sports_cart', JSON.stringify(items));
  };

  const addToCart = useCallback((product, quantity = 1, size = '', color = '') => {
    if (product.stock === 0) {
      addToast('Sorry, this product is out of stock.', 'error');
      return;
    }

    const price = product.discountPrice !== undefined && product.discountPrice !== null 
      ? product.discountPrice 
      : product.price;

    const cartItem = {
      product: product._id,
      name: product.name,
      image: product.images?.[0] || 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=300',
      price: price,
      originalPrice: product.price,
      size,
      color,
      quantity,
      stock: product.stock
    };

    setCartItems((prevItems) => {
      // Check if product with same id, size, and color already exists in cart
      const existingItemIndex = prevItems.findIndex(
        (item) => item.product === cartItem.product && item.size === cartItem.size && item.color === cartItem.color
      );

      let newItems;
      if (existingItemIndex > -1) {
        newItems = [...prevItems];
        const newQty = newItems[existingItemIndex].quantity + quantity;
        
        if (newQty > product.stock) {
          addToast(`Cannot add more. Only ${product.stock} items in stock.`, 'warning');
          newItems[existingItemIndex].quantity = product.stock;
        } else {
          newItems[existingItemIndex].quantity = newQty;
          addToast('Product quantity updated in cart.', 'success');
        }
      } else {
        newItems = [...prevItems, cartItem];
        addToast('Product added to cart!', 'success');
      }

      localStorage.setItem('sports_cart', JSON.stringify(newItems));
      return newItems;
    });
  }, [addToast]);

  const removeFromCart = useCallback((productId, size = '', color = '') => {
    setCartItems((prevItems) => {
      const newItems = prevItems.filter(
        (item) => !(item.product === productId && item.size === size && item.color === color)
      );
      localStorage.setItem('sports_cart', JSON.stringify(newItems));
      addToast('Item removed from cart.', 'info');
      return newItems;
    });
  }, [addToast]);

  const updateQuantity = useCallback((productId, quantity, size = '', color = '') => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }

    setCartItems((prevItems) => {
      const newItems = prevItems.map((item) => {
        if (item.product === productId && item.size === size && item.color === color) {
          if (quantity > item.stock) {
            addToast(`Only ${item.stock} items left in stock.`, 'warning');
            return { ...item, quantity: item.stock };
          }
          return { ...item, quantity };
        }
        return item;
      });
      localStorage.setItem('sports_cart', JSON.stringify(newItems));
      return newItems;
    });
  }, [removeFromCart, addToast]);

  const clearCart = useCallback(() => {
    saveCart([]);
    setCoupon(null);
  }, []);

  // Simple Promo Codes:
  // SPORTS20 -> 20% off
  // FITNESS10 -> 10% off
  const applyCoupon = useCallback((code) => {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode === 'SPORTS20') {
      setCoupon({ code: 'SPORTS20', discountPercent: 20 });
      addToast('Coupon SPORTS20 applied! 20% discount added.', 'success');
      return true;
    } else if (cleanCode === 'FITNESS10') {
      setCoupon({ code: 'FITNESS10', discountPercent: 10 });
      addToast('Coupon FITNESS10 applied! 10% discount added.', 'success');
      return true;
    } else {
      addToast('Invalid coupon code.', 'error');
      return false;
    }
  }, [addToast]);

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    addToast('Coupon removed.', 'info');
  }, [addToast]);

  // Compute Cart Totals
  const getCartTotals = useCallback(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = coupon ? (subtotal * coupon.discountPercent) / 100 : 0;
    const shipping = subtotal > 1500 || subtotal === 0 ? 0 : 150; // free shipping above ₹1500
    const tax = Math.round((subtotal - discount) * 0.18); // 18% GST
    const total = Math.max(0, subtotal - discount + shipping + tax);
    const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal,
      discount,
      shipping,
      tax,
      total,
      totalQty
    };
  }, [cartItems, coupon]);

  return (
    <CartContext.Provider value={{
      cartItems,
      coupon,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
      getCartTotals
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
