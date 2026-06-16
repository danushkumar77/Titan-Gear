import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Banner from '@/models/Banner';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// PUT update banner (Admin only)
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
    const { title, subtitle, image, link, active } = body;

    await dbConnect();

    const banner = await Banner.findById(id);
    if (!banner) {
      return NextResponse.json({ message: 'Banner not found.' }, { status: 404 });
    }

    if (title) banner.title = title;
    if (subtitle !== undefined) banner.subtitle = subtitle;
    if (image) banner.image = image;
    if (link) banner.link = link;
    if (active !== undefined) banner.active = active;

    await banner.save();

    return NextResponse.json({ 
      message: 'Banner updated successfully.', 
      banner 
    }, { status: 200 });

  } catch (error) {
    console.error('PUT banner error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE banner (Admin only)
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

    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) {
      return NextResponse.json({ message: 'Banner not found.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Banner deleted successfully.' }, { status: 200 });

  } catch (error) {
    console.error('DELETE banner error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
