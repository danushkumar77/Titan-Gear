import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Banner from '@/models/Banner';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET banners (Public sees active, Admin can fetch all)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const adminMode = searchParams.get('admin') === 'true';

    let filterActive = true;
    
    if (adminMode) {
      // Check auth for admin mode
      const token = getTokenFromRequest(request);
      const decoded = verifyToken(token);
      if (decoded && decoded.role === 'admin') {
        filterActive = false; // retrieve all
      }
    }

    await dbConnect();

    let query = {};
    if (filterActive) {
      query.active = true;
    }

    const banners = await Banner.find(query);

    return NextResponse.json({ banners }, { status: 200 });

  } catch (error) {
    console.error('GET banners error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// POST new banner (Admin only)
export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    const body = await request.json();
    const { title, subtitle, image, link, active } = body;

    if (!title || !image) {
      return NextResponse.json({ message: 'Title and image URL are required.' }, { status: 400 });
    }

    await dbConnect();

    const newBanner = await Banner.create({
      title,
      subtitle: subtitle || '',
      image,
      link: link || '/products',
      active: active !== undefined ? active : true
    });

    return NextResponse.json({ message: 'Banner created successfully.', banner: newBanner }, { status: 201 });

  } catch (error) {
    console.error('POST banner error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
