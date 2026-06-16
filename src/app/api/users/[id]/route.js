import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Order from '@/models/Order';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET user profile and order history (Admin only)
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    await dbConnect();

    const user = await User.findById(id).select('-password');
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    // Get order history
    const orders = await Order.find({ user: id })
      .populate('products.product', 'name price images')
      .sort({ createdAt: -1 });

    return NextResponse.json({ user, orders }, { status: 200 });

  } catch (error) {
    console.error('GET single user admin error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT block/unblock user (Admin only)
export async function PUT(request, { params }) {
  try {
    const { id } = await params;

    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    const body = await request.json();
    const { isBlocked } = body;

    if (isBlocked === undefined) {
      return NextResponse.json({ message: 'isBlocked field is required.' }, { status: 400 });
    }

    // Check we aren't blocking ourselves
    if (decoded.id === id) {
      return NextResponse.json({ message: 'You cannot block/unblock your own account.' }, { status: 400 });
    }

    await dbConnect();

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    user.isBlocked = isBlocked;
    await user.save();

    const action = isBlocked ? 'blocked' : 'unblocked';
    return NextResponse.json({ 
      message: `User has been successfully ${action}.`, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        isBlocked: user.isBlocked 
      } 
    }, { status: 200 });

  } catch (error) {
    console.error('PUT block user error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
