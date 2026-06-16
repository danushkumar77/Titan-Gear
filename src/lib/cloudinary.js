import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

// Configure Cloudinary only if environment variables exist
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Upload an image file (base64 string or buffer)
 * @param {string} fileStr - base64 string of the file
 * @returns {Promise<string>} url of the uploaded image
 */
export async function uploadImage(fileStr) {
  if (isCloudinaryConfigured) {
    try {
      const uploadResponse = await cloudinary.uploader.upload(fileStr, {
        upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET || 'sports_ecommerce',
        folder: 'sports_ecommerce',
      });
      return uploadResponse.secure_url;
    } catch (error) {
      console.error('Cloudinary upload error, trying local fallback:', error);
      // Fallback to local if cloudinary fails
    }
  }

  // Local filesystem fallback
  try {
    // If it's a base64 data URL, extract the base64 data
    let buffer;
    let extension = 'png';
    
    if (fileStr.startsWith('data:image')) {
      const matches = fileStr.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        extension = matches[1];
        buffer = Buffer.from(matches[2], 'base64');
      } else {
        throw new Error('Invalid base64 image data');
      }
    } else {
      // Treat as buffer or raw base64 string
      buffer = Buffer.from(fileStr, 'base64');
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    // Ensure uploads directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `img_${Date.now()}_${Math.floor(Math.random() * 1000)}.${extension}`;
    const filePath = path.join(uploadDir, fileName);
    
    await fs.promises.writeFile(filePath, buffer);
    return `/api/uploads/${fileName}`;

  } catch (error) {
    console.error('Local file upload fallback error:', error);
    // If local save fails, return a fallback placeholder image
    return 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=600&auto=format&fit=crop';
  }
}
