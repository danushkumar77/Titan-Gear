import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import User from '@/models/User';
import Order from '@/models/Order';
import { verifyToken, getTokenFromRequest } from '@/lib/jwt';

export async function GET(request) {
  try {
    // Auth Check
    const token = getTokenFromRequest(request);
    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized. Admin only.' }, { status: 403 });
    }

    await dbConnect();

    const allProducts = await Product.find({});
    const allUsers = await User.find({});
    const allOrders = await Order.find({});

    // 1. Basic Stats Counters
    const totalProducts = allProducts.length;
    const totalUsers = allUsers.filter(u => u.role === 'user').length;
    const totalOrders = allOrders.length;

    // 2. Total Revenue (from paid orders)
    const paidOrders = allOrders.filter(o => o.paymentStatus === 'Paid');
    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // 3. Low Stock Alerts (stock <= 5)
    const lowStockProducts = allProducts
      .filter(p => p.stock <= 5)
      .map(p => ({
        _id: p._id,
        name: p.name,
        stock: p.stock,
        price: p.price,
        category: p.category
      }))
      .slice(0, 10);

    // 4. Recent Orders (limit 5)
    const recentOrders = allOrders
      .map(o => {
        const u = allUsers.find(user => user._id.toString() === o.user?.toString());
        return {
          ...o.toObject(),
          user: u ? { _id: u._id, name: u.name, email: u.email } : { name: 'Unknown User', email: 'unknown@example.com' }
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    // 5. Sales Analytics (Last 7 Days) for Recharts chart
    const last7DaysData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayOrders = paidOrders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= date && d < nextDate;
      });

      const dayRevenue = dayOrders.reduce((sum, order) => sum + order.totalAmount, 0);
      const dayOrdersCount = dayOrders.length;

      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      last7DaysData.push({
        name: dayName,
        revenue: dayRevenue,
        orders: dayOrdersCount
      });
    }

    // 6. Top Selling Products (simplified aggregation)
    const productSales = {};
    for (const order of paidOrders) {
      for (const item of order.products) {
        const prodId = item.product?.toString();
        if (prodId) {
          productSales[prodId] = (productSales[prodId] || 0) + item.quantity;
        }
      }
    }

    // Fetch product details for the top sellers
    const topSellersRaw = Object.entries(productSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const topSellingProducts = [];
    for (const [prodId, qty] of topSellersRaw) {
      const product = allProducts.find(p => p._id.toString() === prodId);
      if (product) {
        topSellingProducts.push({
          product: {
            _id: product._id,
            name: product.name,
            price: product.price,
            category: product.category,
            images: product.images
          },
          salesQuantity: qty,
          totalRevenue: qty * (product.discountPrice || product.price)
        });
      }
    }

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalUsers,
      },
      lowStockProducts,
      recentOrders,
      salesChartData: last7DaysData,
      topSellingProducts
    }, { status: 200 });

  } catch (error) {
    console.error('Admin stats loading error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
