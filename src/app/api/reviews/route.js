import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Review from '@/models/Review';
import Product from '@/models/Product';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET all reviews (Admin only - for moderation dashboard)
export async function GET(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    await dbConnect();

    const reviews = await Review.find({})
      .populate('user', 'name email')
      .populate('product', 'name images')
      .sort({ createdAt: -1 });

    return NextResponse.json({ reviews }, { status: 200 });

  } catch (error) {
    console.error('GET reviews error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// POST submit a review (Logged in user only)
export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const body = await request.json();
    const { product, rating, comment } = body;

    if (!product || !rating || !comment) {
      return NextResponse.json({ message: 'Product ID, rating, and comment are required.' }, { status: 400 });
    }

    await dbConnect();

    const dbProduct = await Product.findById(product);
    if (!dbProduct) {
      return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
    }

    const newReview = await Review.create({
      user: decoded.id,
      product,
      rating: Number(rating),
      comment,
      status: 'Pending'
    });

    return NextResponse.json({ 
      message: 'Review submitted successfully. It will display after admin approval.', 
      review: newReview 
    }, { status: 201 });

  } catch (error) {
    console.error('POST review error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
