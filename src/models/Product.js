import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please enter product name'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please enter product description'],
  },
  price: {
    type: Number,
    required: [true, 'Please enter product price'],
    min: [0, 'Price cannot be negative'],
  },
  discountPrice: {
    type: Number,
    validate: {
      validator: function(value) {
        // Only validate if discountPrice is provided
        if (value === undefined || value === null) return true;
        return value <= this.price;
      },
      message: 'Discount price must be less than or equal to original price',
    }
  },
  category: {
    type: String,
    required: [true, 'Please enter product category'],
    trim: true,
  },
  brand: {
    type: String,
    required: [true, 'Please enter product brand'],
    trim: true,
  },
  images: [{
    type: String,
  }],
  stock: {
    type: Number,
    required: [true, 'Please enter product stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 0,
  },
  size: [{
    type: String,
  }],
  color: [{
    type: String,
  }],
  rating: {
    type: Number,
    default: 0,
  },
  reviewsCount: {
    type: Number,
    default: 0,
  },
  sku: {
    type: String,
    unique: true,
    sparse: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  features: [{
    type: String,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
