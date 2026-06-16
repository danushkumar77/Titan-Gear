import { NextResponse } from 'next/server';

// Pure JS base64url decoding to run safely in Next.js Edge Middleware
function decodeJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    
    // Convert to UTF-8
    const jsonPayload = decodeURIComponent(
      rawData
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Middleware JWT decode error:', error);
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Retrieve token cookie
  const token = request.cookies.get('token')?.value;

  // Paths requiring Admin authentication
  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    const payload = decodeJwt(token);
    if (!payload || payload.role !== 'admin') {
      // Not an admin, redirect to store home
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    // Check expiration
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Paths requiring User authentication
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/checkout')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const payload = decodeJwt(token);
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    // Check expiration
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

// Specify the paths to apply the middleware
export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/checkout/:path*'],
};
