import { NextResponse } from 'next/server';
import { uploadImage } from '@/lib/cloudinary';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

export async function POST(request) {
  try {
    // Auth Check - Only logged in users (and specifically admins) should be allowed to upload images
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    const body = await request.json();
    const { image } = body; // base64 data url string

    if (!image) {
      return NextResponse.json({ message: 'No image data provided.' }, { status: 400 });
    }

    const imageUrl = await uploadImage(image);

    return NextResponse.json({
      success: true,
      url: imageUrl
    }, { status: 200 });

  } catch (error) {
    console.error('API Image upload error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
