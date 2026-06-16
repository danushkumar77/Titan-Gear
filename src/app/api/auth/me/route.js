import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

export async function GET(request) {
  try {
    const token = getTokenFromRequest(request);

    if (!token) {
      return NextResponse.json(
        { message: 'Not authenticated.' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { message: 'Invalid or expired token.' },
        { status: 401 }
      );
    }

    await dbConnect();

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return NextResponse.json(
        { message: 'User not found.' },
        { status: 404 }
      );
    }

    if (user.isBlocked) {
      return NextResponse.json(
        { message: 'Your account has been suspended.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ user });

  } catch (error) {
    console.error('Me Auth GET error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
