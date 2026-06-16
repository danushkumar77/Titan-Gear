import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Review from '@/models/Review';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET single product with reviews
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    await dbConnect();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
    }

    // Load approved reviews for this product, populating user details
    const reviews = await Review.find({ product: id, status: 'Approved' })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    return NextResponse.json({ product, reviews }, { status: 200 });

  } catch (error) {
    console.error('GET single product error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT update product (Admin only)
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
    const { name, description, price, discountPrice, category, brand, images, stock, size, color, sku, isFeatured, features } = body;

    await dbConnect();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
    }

    if (name) product.name = name;
    if (description) product.description = description;
    if (price !== undefined) product.price = Number(price);
    
    // Allow removing or updating discountPrice
    if (discountPrice !== undefined) {
      product.discountPrice = discountPrice === '' || discountPrice === null ? undefined : Number(discountPrice);
    }
    
    if (category) product.category = category;
    if (brand) product.brand = brand;
    if (images) product.images = images;
    if (stock !== undefined) product.stock = Number(stock);
    if (size) product.size = size;
    if (color) product.color = color;
    if (sku !== undefined) product.sku = sku === '' || sku === null ? undefined : sku;
    if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);
    if (features !== undefined) product.features = features;

    await product.save();

    return NextResponse.json({ message: 'Product updated successfully.', product }, { status: 200 });

  } catch (error) {
    console.error('PUT product error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE product (Admin only)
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

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return NextResponse.json({ message: 'Product not found.' }, { status: 404 });
    }

    // Delete associated reviews as well
    await Review.deleteMany({ product: id });

    return NextResponse.json({ message: 'Product deleted successfully.' }, { status: 200 });

  } catch (error) {
    console.error('DELETE product error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
