import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET all users (Admin only)
export async function GET(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    await dbConnect();

    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 });

    return NextResponse.json({ users }, { status: 200 });

  } catch (error) {
    console.error('GET users error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT update self profile (Logged in user)
export async function PUT(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
    }

    const body = await request.json();
    const { name, phone, address } = body;

    await dbConnect();

    const user = await User.findById(decoded.id);
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address) {
      const origAddress = user.address || {};
      user.address = {
        street: address.street !== undefined ? address.street : origAddress.street,
        city: address.city !== undefined ? address.city : origAddress.city,
        state: address.state !== undefined ? address.state : origAddress.state,
        zipCode: address.zipCode !== undefined ? address.zipCode : origAddress.zipCode,
        country: address.country !== undefined ? address.country : origAddress.country,
      };
    }

    await user.save();
    
    // Exclude password
    const safeUser = user.toObject();
    delete safeUser.password;

    return NextResponse.json({ 
      message: 'Profile updated successfully.', 
      user: safeUser 
    }, { status: 200 });

  } catch (error) {
    console.error('PUT self user error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
