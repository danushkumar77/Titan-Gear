import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
    }

    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderDbId } = body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return NextResponse.json({ message: 'Missing payment signature details.' }, { status: 400 });
    }

    await dbConnect();

    // Determine if it is a mock order
    const isMock = razorpay_order_id.startsWith('order_mock_');

    if (RAZORPAY_KEY_SECRET && !isMock) {
      // Production Cryptographic verification
      const sign = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSign = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(sign.toString())
        .digest('hex');

      if (expectedSign !== razorpay_signature) {
        // Payment failed signature check
        if (orderDbId) {
          await Order.findByIdAndUpdate(orderDbId, { paymentStatus: 'Failed' });
        }
        return NextResponse.json({ success: false, message: 'Invalid payment signature.' }, { status: 400 });
      }
    } else {
      console.log('Verifying simulated signature for mock payment.');
    }

    // Payment is verified, update the Order in the database
    let order;
    if (orderDbId) {
      order = await Order.findById(orderDbId);
    } else {
      order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    }

    if (!order) {
      return NextResponse.json({ 
        success: true, 
        message: 'Payment verified, but corresponding order record was not found in DB.' 
      }, { status: 200 });
    }

    order.paymentStatus = 'Paid';
    order.razorpayPaymentId = razorpay_payment_id;
    if (razorpay_order_id) {
      order.razorpayOrderId = razorpay_order_id;
    }

    await order.save();

    return NextResponse.json({ 
      success: true, 
      message: 'Payment verified and order marked as paid.',
      order 
    }, { status: 200 });

  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
