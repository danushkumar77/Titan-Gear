import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// PUT update category (Admin only)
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
    const { name, description, image } = body;

    await dbConnect();

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json({ message: 'Category not found.' }, { status: 404 });
    }

    if (name) category.name = name;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;

    await category.save();

    return NextResponse.json({ 
      message: 'Category updated successfully.', 
      category 
    }, { status: 200 });

  } catch (error) {
    console.error('PUT category error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE category (Admin only)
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

    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return NextResponse.json({ message: 'Category not found.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Category deleted successfully.' }, { status: 200 });

  } catch (error) {
    console.error('DELETE category error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
