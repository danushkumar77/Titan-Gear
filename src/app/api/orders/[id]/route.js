import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET single order details (User own, Admin any)
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
    }

    await dbConnect();

    const order = await Order.findById(id)
      .populate('user', 'name email')
      .populate('products.product', 'name price images');

    if (!order) {
      return NextResponse.json({ message: 'Order not found.' }, { status: 404 });
    }

    // Role verification: user must own the order or be an admin
    const orderUserId = order.user && order.user._id ? order.user._id.toString() : order.user?.toString();
    if (orderUserId !== decoded.id && decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden. You do not own this order.' }, { status: 403 });
    }

    return NextResponse.json({ order }, { status: 200 });

  } catch (error) {
    console.error('GET single order error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT update order status or details (Admin only, or user for payment status update)
export async function PUT(request, { params }) {
  try {
    const { id } = await params;

    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
    }

    const body = await request.json();
    const { orderStatus, paymentStatus, razorpayPaymentId } = body;

    await dbConnect();

    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json({ message: 'Order not found.' }, { status: 404 });
    }

    // Auth verification based on operation
    if (orderStatus && decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only can change order status.' }, { status: 403 });
    }

    // If it's a payment status update, user can update if they own the order
    const orderUserId = order.user?.toString();
    if (paymentStatus && orderUserId !== decoded.id && decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized to update payment status.' }, { status: 403 });
    }

    // Apply updates
    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (razorpayPaymentId) order.razorpayPaymentId = razorpayPaymentId;

    await order.save();

    return NextResponse.json({ 
      message: 'Order updated successfully.', 
      order 
    }, { status: 200 });

  } catch (error) {
    console.error('PUT order error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
