import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read entities
export function readData(entity) {
  const filePath = path.join(DATA_DIR, `${entity}.json`);
  if (!fs.existsSync(filePath)) {
    // Return seeded data if it's the first time
    const initialData = getSeedData(entity);
    fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading mock db file for ${entity}:`, error);
    return [];
  }
}

// Helper to write entities
export function writeData(entity, data) {
  const filePath = path.join(DATA_DIR, `${entity}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Generate unique ID
export function generateId() {
  return 'id_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
}

// Seed data defaults
function getSeedData(entity) {
  switch (entity) {
    case 'categories':
      return [
        { _id: 'cat_1', name: 'Cricket', description: 'English Willow Bats, Premium Balls & Safety Gear', image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=400' },
        { _id: 'cat_2', name: 'Football', description: 'Soccer Balls, Cleats, Guards & Training Cones', image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=400' },
        { _id: 'cat_3', name: 'Basketball', description: 'Composite Leather Basketballs & Net Accessories', image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=400' },
        { _id: 'cat_4', name: 'Running', description: 'Speed trackers, hydration packs and gear', image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=400' },
        { _id: 'cat_5', name: 'Gym Equipment', description: 'Chrome Dumbbells, Kettlebells & Resistance Bands', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=400' },
        { _id: 'cat_6', name: 'Jerseys', description: 'Dry-Fit Club Jerseys & Training Tees', image: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?q=80&w=400' },
        { _id: 'cat_7', name: 'Sports Shoes', description: 'High-Performance Cleats & Running Shoes', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400' }
      ];
    
    case 'banners':
      return [
        {
          _id: 'ban_1',
          title: 'UP TO 50% OFF ON ATHLETIC GEAR',
          subtitle: 'Premium shoes, jerseys and equipment built for high performance athletes.',
          image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1200',
          link: '/products',
          active: true
        },
        {
          _id: 'ban_2',
          title: 'UNLEASH POWER: NEW CRICKET BATS',
          subtitle: 'Traditional profile English Willow bats with supreme balance.',
          image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=1200',
          link: '/products?category=Cricket',
          active: true
        }
      ];

    case 'products':
      return [
        {
          _id: 'prod_1',
          name: 'Titan Pro English Willow Cricket Bat',
          description: 'Selected Grade English willow, traditionally shaped with thick edges and a light pickup. Built for heavy hitter batsmen.',
          price: 15999,
          discountPrice: 13499,
          category: 'Cricket',
          brand: 'Titan',
          images: ['https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=600'],
          stock: 8,
          size: ['Short Handle', 'Long Handle'],
          color: ['White Grip', 'Yellow Grip'],
          rating: 5.0,
          reviewsCount: 1,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        },
        {
          _id: 'prod_2',
          name: 'Nike Mercurial Vapor Soccer Cleats',
          description: 'Engineered synthetic upper with speed ribs for enhanced ball touch. Features multi-ground traction plates for acceleration.',
          price: 7999,
          discountPrice: 6799,
          category: 'Sports Shoes',
          brand: 'Nike',
          images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600'],
          stock: 12,
          size: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
          color: ['Neon Red', 'Cyber Yellow'],
          rating: 5.0,
          reviewsCount: 1,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          _id: 'prod_3',
          name: 'Spalding TF-1000 Composite Basketball',
          description: 'Exclusive ZK composite leather cover for advanced moisture management. Deep channels for premium grip.',
          price: 5499,
          discountPrice: 4899,
          category: 'Basketball',
          brand: 'Spalding',
          images: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=600'],
          stock: 15,
          size: ['Size 7'],
          color: ['Classic Orange'],
          rating: 0,
          reviewsCount: 0,
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          _id: 'prod_4',
          name: 'Adidas FIFA League Football',
          description: 'TSBE seamless construction for a predictable trajectory and low water uptake. Passed FIFA testing for circumference, weight, rebound.',
          price: 2499,
          category: 'Football',
          brand: 'Adidas',
          images: ['https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=600'],
          stock: 3,
          color: ['Classic White/Black'],
          rating: 0,
          reviewsCount: 0,
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          _id: 'prod_5',
          name: 'Manchester United Home Jersey 26/27',
          description: 'Recycled dry-fit polyester knit structure. Ventilated mesh inserts with heat-applied team crest and adidas logo.',
          price: 3999,
          discountPrice: 3299,
          category: 'Jerseys',
          brand: 'Adidas',
          images: ['https://images.unsplash.com/photo-1575361204480-aadea25e6e68?q=80&w=600'],
          stock: 22,
          size: ['S', 'M', 'L', 'XL'],
          color: ['Red/White'],
          rating: 0,
          reviewsCount: 0,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

    case 'users':
      // Pre-seed default admin and user accounts
      return [
        {
          _id: 'usr_admin1',
          name: 'Danush Kumar',
          email: 'danushkumar@titangear.com',
          password: '$2b$10$7r1t2gOvqv9I2o9fTeUqBOvGRpScs5q4q9nU8fVAIZK3y97V18MU2', 
          role: 'admin',
          phone: '+91 99999 99999',
          address: { street: '101 Titan Plaza', city: 'New Delhi', state: 'Delhi', zipCode: '110001', country: 'India' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'usr_admin2',
          name: 'Titan Admin',
          email: 'admin@titangear.com',
          password: '$2b$10$S8uT22Cwr.UfFpRMog5/9u45dtLe5Kbd0ghZWzDuWZOqvPj7BmXMa',
          role: 'admin',
          phone: '+91 99999 88888',
          address: { street: '102 Titan Arena', city: 'New Delhi', state: 'Delhi', zipCode: '110001', country: 'India' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'usr_user1',
          name: 'Danush',
          email: 'danush@titangear.com',
          password: '$2b$10$DUoSw5gsMUNG6ruihCIR8efu4wxdVyYZQZx8SKBokOe95i2bOALKS',
          role: 'user',
          phone: '+91 88888 88888',
          address: { street: '42 Active Fitness Lane', city: 'Mumbai', state: 'Maharashtra', zipCode: '400001', country: 'India' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'usr_user2',
          name: 'Akash',
          email: 'akash@titangear.com',
          password: '$2b$10$dQTl.SmntKIqUMBkQn2sJuZEp0UqbeeAwLO5BaBVLFwUaRfvpEGRS',
          role: 'user',
          phone: '+91 77777 77777',
          address: { street: '12 Sports Club Avenue', city: 'Chennai', state: 'Tamil Nadu', zipCode: '600001', country: 'India' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'usr_user3',
          name: 'Harani',
          email: 'harani@titangear.com',
          password: '$2b$10$ZZR5ze0V5Ucj3vWeGpndxOM7jDuDUigRgxbTlgGuQRGiQLgW9fcM.',
          role: 'user',
          phone: '+91 66666 66666',
          address: { street: '77 Fitness Court Road', city: 'Bangalore', state: 'Karnataka', zipCode: '560001', country: 'India' },
          createdAt: new Date().toISOString()
        }
      ];

    case 'reviews':
      return [
        {
          _id: 'rev_1',
          user: 'usr_user1',
          product: 'prod_1',
          rating: 5,
          comment: 'Absolutely amazing balance. Feels light in the hand but drives the ball effortlessly.',
          status: 'Approved',
          createdAt: new Date().toISOString()
        },
        {
          _id: 'rev_2',
          user: 'usr_user1',
          product: 'prod_2',
          rating: 5,
          comment: 'Fits perfectly, feels lightweight on the pitch. Superior turf traction.',
          status: 'Approved',
          createdAt: new Date().toISOString()
        }
      ];

    case 'orders':
      return [];

    default:
      return [];
  }
}
