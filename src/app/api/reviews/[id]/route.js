import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Review from '@/models/Review';
import Product from '@/models/Product';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// Helper function to update product ratings and review count
async function updateProductRating(productId) {
  const approvedReviews = await Review.find({ product: productId, status: 'Approved' });
  const reviewsCount = approvedReviews.length;
  
  let averageRating = 0;
  if (reviewsCount > 0) {
    const sum = approvedReviews.reduce((acc, curr) => acc + curr.rating, 0);
    averageRating = parseFloat((sum / reviewsCount).toFixed(1));
  }
  
  await Product.findByIdAndUpdate(productId, {
    rating: averageRating,
    reviewsCount: reviewsCount
  });
}

// PUT review status (Admin moderation)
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
    const { status } = body; // Approved, Rejected, Pending

    if (!status || !['Approved', 'Rejected', 'Pending'].includes(status)) {
      return NextResponse.json({ message: 'Invalid or missing status.' }, { status: 400 });
    }

    await dbConnect();

    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json({ message: 'Review not found.' }, { status: 404 });
    }

    review.status = status;
    await review.save();

    // Recalculate rating on the product
    await updateProductRating(review.product);

    return NextResponse.json({ 
      message: `Review has been successfully set to: ${status}.`, 
      review 
    }, { status: 200 });

  } catch (error) {
    console.error('PUT review moderation error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE review (Admin moderation)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    await dbConnect();

    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json({ message: 'Review not found.' }, { status: 404 });
    }

    const productId = review.product;
    await Review.findByIdAndDelete(id);

    // Recalculate rating on the product
    await updateProductRating(productId);

    return NextResponse.json({ message: 'Review deleted successfully.' }, { status: 200 });

  } catch (error) {
    console.error('DELETE review moderation error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
