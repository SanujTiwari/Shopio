import dotenv from "dotenv";
import connectDB, { pool } from "./config/db.js";
import User from "./models/User.js";
import Product from "./models/Product.js";

dotenv.config();

const users = [
  {
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "John Doe",
    email: "user@example.com",
    password: "user123",
    role: "user",
  },
];

const products = [
  {
    title: "Wireless Noise-Cancelling Headphones",
    description: "Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Features Bluetooth 5.2, foldable design, and plush memory foam ear cushions for all-day comfort.",
    price: 4999,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=100",
    stock: 25,
    ratings: 4.5,
    numReviews: 128,
    featured: true,
  },
  {
    title: "Smart Fitness Watch Pro",
    description: "Advanced fitness tracker with heart rate monitoring, GPS, sleep analysis, and 50+ workout modes. Water-resistant up to 50m with a vibrant AMOLED display and 7-day battery life.",
    price: 3499,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&q=100",
    stock: 40,
    ratings: 4.3,
    numReviews: 95,
    featured: true,
  },
  {
    title: "Premium Leather Backpack",
    description: "Handcrafted genuine leather backpack with padded laptop compartment, multiple organizer pockets, and adjustable straps. Perfect for work and travel with a timeless design.",
    price: 2799,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1491637639811-60e2756aa473?w=600&q=100",
    stock: 30,
    ratings: 4.7,
    numReviews: 67,
    featured: true,
  },
  {
    title: "Organic Cotton Casual Shirt",
    description: "Sustainably made organic cotton shirt with a modern slim fit. Features breathable fabric, reinforced stitching, and available in multiple colorways for everyday style.",
    price: 1299,
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1434389678240-667dae4745db?w=600&q=100",
    stock: 60,
    ratings: 4.2,
    numReviews: 43,
    featured: true,
  },
  {
    title: "Minimalist Desk Lamp",
    description: "Modern LED desk lamp with adjustable brightness, color temperature control, and a sleek aluminum body. Touch controls, USB charging port, and anti-flicker technology for eye comfort.",
    price: 1899,
    category: "Home",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&q=100",
    stock: 35,
    ratings: 4.4,
    numReviews: 52,
    featured: true,
  },
  {
    title: "Bluetooth Portable Speaker",
    description: "Compact waterproof Bluetooth speaker with 360-degree sound, 12-hour playtime, and built-in microphone. Features TWS pairing, RGB lighting, and durable shock-resistant design.",
    price: 2499,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=100",
    stock: 45,
    ratings: 4.1,
    numReviews: 78,
    featured: false,
  },
  {
    title: "Premium Biker Jacket",
    description: "Vintage-inspired biker jacket with authentic detailing, brass zippers, and adjustable waist tabs. Made from premium materials for lasting durability and style.",
    price: 3299,
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=100",
    stock: 20,
    ratings: 4.6,
    numReviews: 34,
    featured: false,
  },
  {
    title: "Thermal Water Bottle",
    description: "Double-walled vacuum insulated water bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof lid, and available in matte finish colors.",
    price: 799,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=100",
    stock: 100,
    ratings: 4.8,
    numReviews: 210,
    featured: false,
  },
  {
    title: "Premium Yoga Setup",
    description: "Extra-thick yoga mat with non-slip surface and alignment guides. Made from eco-friendly TPE material with carrying strap included. Perfect for yoga, pilates, and floor exercises.",
    price: 1499,
    category: "Sports",
    image: "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=600&q=100",
    stock: 50,
    ratings: 4.3,
    numReviews: 89,
    featured: false,
  },
  {
    title: "Ceramic Plant Pot Set",
    description: "Set of 3 handmade ceramic plant pots with drainage holes and bamboo saucers. Minimalist Scandinavian design in matte white, perfect for succulents and small plants.",
    price: 999,
    category: "Home",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=100",
    stock: 40,
    ratings: 4.5,
    numReviews: 56,
    featured: false,
  },
  {
    title: "Running Shoes Ultra Boost",
    description: "Lightweight performance running shoes with responsive cushioning, breathable knit upper, and continental rubber outsole. Engineered for comfort on long runs with energy return technology.",
    price: 5999,
    category: "Sports",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=100",
    stock: 30,
    ratings: 4.7,
    numReviews: 145,
    featured: true,
  },
  {
    title: "Bestseller Novel Collection",
    description: "Curated collection of 5 bestselling novels spanning fiction, mystery, and literary fiction. Beautifully bound hardcover editions with ribbon bookmarks, perfect for any book lover.",
    price: 1899,
    category: "Books",
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=100",
    stock: 70,
    ratings: 4.4,
    numReviews: 33,
    featured: false,
  },
  {
    title: "Wireless Charging Pad",
    description: "Sleek Qi-compatible wireless charging pad with fast-charge support up to 15W. Anti-slip surface, LED indicator, and universal compatibility with all Qi-enabled devices.",
    price: 899,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=600&q=100",
    stock: 80,
    ratings: 4.0,
    numReviews: 62,
    featured: false,
  },
  {
    title: "Linen Throw Blanket",
    description: "Luxuriously soft pure linen throw blanket with fringed edges. Pre-washed for extra softness, breathable in summer and warm in winter. Available in natural earth tones.",
    price: 1699,
    category: "Home",
    image: "https://images.unsplash.com/photo-1580227161706-5b4cfb06b99d?w=600&q=100",
    stock: 25,
    ratings: 4.6,
    numReviews: 41,
    featured: false,
  },
  {
    title: "Polarized Aviator Sunglasses",
    description: "Classic aviator sunglasses with polarized lenses, UV400 protection, and lightweight metal frame. Spring-loaded hinges for comfortable fit, includes premium carrying case.",
    price: 1599,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=100",
    stock: 55,
    ratings: 4.3,
    numReviews: 87,
    featured: true,
  },
  {
    title: "Slim Fit Chino Pants",
    description: "Modern slim-fit chino pants made from stretch cotton twill for ultimate comfort. Features a flat front, angled pockets, and versatile styling from casual to smart-casual looks.",
    price: 1799,
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1584865288642-42078afe6942?w=600&q=100",
    stock: 45,
    ratings: 4.1,
    numReviews: 29,
    featured: false,
  },
];

const seed = async () => {
  try {
    await connectDB();

    await User.deleteAll();
    await Product.deleteAll();

    const createdUsers = [];
    for (const user of users) {
      createdUsers.push(await User.create(user));
    }
    console.log(`Seeded ${createdUsers.length} users`);

    const createdProducts = [];
    for (const product of products) {
      createdProducts.push(await Product.create(product));
    }
    console.log(`Seeded ${createdProducts.length} products`);

    console.log("\nAdmin login: admin@example.com / admin123");
    console.log("User login: user@example.com / user123");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    await pool.end();
    process.exit(1);
  }
};

seed();
