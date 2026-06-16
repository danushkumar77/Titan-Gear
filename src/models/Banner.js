import mongoose from 'mongoose';

const BannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please enter banner title'],
    trim: true,
  },
  subtitle: {
    type: String,
    trim: true,
  },
  image: {
    type: String,
    required: [true, 'Please provide banner image URL'],
  },
  link: {
    type: String,
    default: '/products',
  },
  active: {
    type: Boolean,
    default: true,
  },
});

export default mongoose.models.Banner || mongoose.model('Banner', BannerSchema);
