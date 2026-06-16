import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

const isRazorpayConfigured = RAZORPAY_KEY_ID && 
                             RAZORPAY_KEY_SECRET && 
                             RAZORPAY_KEY_ID !== 'your_razorpay_key_id' && 
                             RAZORPAY_KEY_SECRET !== 'your_razorpay_key_secret';

export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const body = await request.json();
    const { amount } = body; // amount in INR (rupees)

    if (!amount) {
      return NextResponse.json({ message: 'Amount is required.' }, { status: 400 });
    }

    // Amount in Razorpay is in paise (1 INR = 100 Paise)
    const amountInPaise = Math.round(Number(amount) * 100);

    if (isRazorpayConfigured) {
      const razorpay = new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
      });

      const options = {
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_order_${Date.now()}`,
      };

      const order = await razorpay.orders.create(options);
      
      return NextResponse.json({
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: RAZORPAY_KEY_ID,
        isMock: false
      }, { status: 200 });
      
    } else {
      // Sandbox Simulation Mode
      const mockOrderId = `order_mock_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
      console.warn('Razorpay keys are missing. Running in Simulation/Sandbox mode.');
      
      return NextResponse.json({
        success: true,
        orderId: mockOrderId,
        amount: amountInPaise,
        currency: 'INR',
        key: 'rzp_test_mockkey123',
        isMock: true
      }, { status: 200 });
    }

  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
