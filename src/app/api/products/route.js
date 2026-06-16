import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

// GET all products with searching, filtering, and sorting
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const brand = searchParams.get('brand') || '';
    const minPrice = parseFloat(searchParams.get('minPrice')) || 0;
    const maxPrice = parseFloat(searchParams.get('maxPrice')) || Infinity;
    const sort = searchParams.get('sort') || 'newest'; // newest, price-asc, price-desc

    await dbConnect();

    const allProducts = await Product.find({});

    // Filter products
    let filtered = [...allProducts];

    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(s) || 
        p.brand.toLowerCase().includes(s) || 
        p.description.toLowerCase().includes(s)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(p => p.category === category);
    }

    if (brand && brand !== 'All') {
      filtered = filtered.filter(p => p.brand === brand);
    }

    // Filter by price (use discountPrice if available)
    filtered = filtered.filter(p => {
      const priceToCompare = p.discountPrice !== undefined && p.discountPrice !== null ? p.discountPrice : p.price;
      return priceToCompare >= minPrice && priceToCompare <= maxPrice;
    });

    // Sort products
    if (sort === 'price-asc') {
      filtered.sort((a, b) => {
        const pA = a.discountPrice !== undefined && a.discountPrice !== null ? a.discountPrice : a.price;
        const pB = b.discountPrice !== undefined && b.discountPrice !== null ? b.discountPrice : b.price;
        return pA - pB;
      });
    } else if (sort === 'price-desc') {
      filtered.sort((a, b) => {
        const pA = a.discountPrice !== undefined && a.discountPrice !== null ? a.discountPrice : a.price;
        const pB = b.discountPrice !== undefined && b.discountPrice !== null ? b.discountPrice : b.price;
        return pB - pA;
      });
    } else {
      // Default: newest
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Get unique categories and brands for filters
    const categories = [...new Set(allProducts.map(p => p.category))];
    const brands = [...new Set(allProducts.map(p => p.brand))];

    return NextResponse.json({ 
      products: filtered, 
      categories, 
      brands 
    }, { status: 200 });

  } catch (error) {
    console.error('GET products error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// POST new product (Admin only)
export async function POST(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, price, discountPrice, category, brand, images, stock, size, color, sku, isFeatured, features } = body;

    if (!name || !description || price === undefined || !category || !brand) {
      return NextResponse.json({ message: 'Missing required product fields.' }, { status: 400 });
    }

    await dbConnect();

    const newProduct = await Product.create({
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice !== undefined && discountPrice !== '' && discountPrice !== null ? Number(discountPrice) : undefined,
      category,
      brand,
      images: images || [],
      stock: stock !== undefined ? Number(stock) : 0,
      size: size || [],
      color: color || [],
      sku: sku || undefined,
      isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
      features: features || [],
      rating: 0,
      reviewsCount: 0
    });

    return NextResponse.json({ message: 'Product created successfully.', product: newProduct }, { status: 201 });

  } catch (error) {
    console.error('POST product error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
