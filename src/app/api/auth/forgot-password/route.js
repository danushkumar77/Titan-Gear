import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sports_ecommerce_secret_key_12345';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { message: 'Email address is required.' },
        { status: 400 }
      );
    }

    await dbConnect();

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // For security, don't reveal that the user does not exist. Just return success.
      return NextResponse.json(
        { message: 'If this email exists in our records, a reset link has been sent.' },
        { status: 200 }
      );
    }

    // Generate reset token (expires in 15 minutes)
    const resetToken = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '15m' });

    // In local development, log the link to the console
    const origin = request.nextUrl.origin || 'http://localhost:3000';
    const resetUrl = `${origin}/forgot-password?token=${resetToken}`;
    
    console.log('\n=================================================');
    console.log('PASSWORD RESET REQUEST SIMULATOR');
    console.log(`To: ${email}`);
    console.log(`Reset URL: ${resetUrl}`);
    console.log('=================================================\n');

    return NextResponse.json(
      { 
        message: 'If this email exists in our records, a reset link has been sent.',
        resetToken: resetToken 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
