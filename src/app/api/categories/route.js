import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET all categories
export async function GET() {
  try {
    await dbConnect();
    const categories = await Category.find({});
    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    console.error('GET categories error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// POST new category (Admin only)
export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, image } = body;

    if (!name) {
      return NextResponse.json({ message: 'Category name is required.' }, { status: 400 });
    }

    await dbConnect();

    // Check duplicate
    const duplicate = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (duplicate) {
      return NextResponse.json({ message: 'Category already exists.' }, { status: 400 });
    }

    const newCategory = await Category.create({
      name,
      description: description || '',
      image: image || ''
    });

    return NextResponse.json({ message: 'Category created successfully.', category: newCategory }, { status: 201 });

  } catch (error) {
    console.error('POST category error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
