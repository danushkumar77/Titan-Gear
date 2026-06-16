import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET orders (Users see their own, Admin sees all)
export async function GET(request) {
  try {
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
    }

    await dbConnect();

    let orders = [];

    if (decoded.role === 'admin') {
      orders = await Order.find({})
        .populate('user', 'name email')
        .populate('products.product', 'name price images')
        .sort({ createdAt: -1 });
    } else {
      orders = await Order.find({ user: decoded.id })
        .populate('products.product', 'name price images')
        .sort({ createdAt: -1 });
    }

    return NextResponse.json({ orders }, { status: 200 });

  } catch (error) {
    console.error('GET orders error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// POST create order (User only)
export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const body = await request.json();
    const { products, shippingAddress, totalAmount, razorpayOrderId, paymentStatus } = body;

    if (!products || products.length === 0 || !shippingAddress || !totalAmount) {
      return NextResponse.json({ message: 'Missing order details.' }, { status: 400 });
    }

    await dbConnect();

    const checkedProducts = [];

    // Verify stock and update product quantities
    for (const item of products) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        return NextResponse.json({ message: `Product not found: ${item.product}` }, { status: 404 });
      }

      if (dbProduct.stock < item.quantity) {
        return NextResponse.json({ 
          message: `Insufficient stock for ${dbProduct.name}. Only ${dbProduct.stock} items left.` 
        }, { status: 400 });
      }

      // Decrease stock
      dbProduct.stock -= item.quantity;
      await dbProduct.save();

      checkedProducts.push({
        product: item.product,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: item.price
      });
    }

    // Create the order
    const newOrder = await Order.create({
      user: decoded.id,
      products: checkedProducts,
      totalAmount,
      shippingAddress,
      paymentStatus: paymentStatus || 'Pending',
      orderStatus: 'Pending',
      razorpayOrderId: razorpayOrderId || ''
    });

    return NextResponse.json({ 
      message: 'Order placed successfully.', 
      order: newOrder 
    }, { status: 201 });

  } catch (error) {
    console.error('POST order error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
