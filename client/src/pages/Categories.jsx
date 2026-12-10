import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  Smartphone,
  Shirt,
  Gem,
  Lamp,
  Dumbbell,
  BookOpen,
  ArrowRight,
  Monitor,
  Gamepad2,
  Palette,
  Baby,
  PawPrint,
} from "lucide-react";
import { fetchCategories } from "../redux/slices/productSlice";

const CATEGORY_CARDS = [
  {
    name: "Electronics",
    dbCategory: "Electronics",
    desc: "Headphones, smartwatches, speakers & wireless tech",
    items: "45+ items",
    badge: "-20%",
    badgeClass: "bg-[#F97316] text-white",
    bgClass: "bg-[#FFF5EE]",
    icon: Smartphone,
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=85",
  },
  {
    name: "Clothing",
    dbCategory: "Clothing",
    desc: "Organic shirts, jackets, chinos & everyday wear",
    items: "60+ items",
    badge: "Popular",
    badgeClass: "bg-[#1E2336] text-white",
    bgClass: "bg-[#F4F5F9]",
    icon: Shirt,
    image: "https://images.unsplash.com/photo-1434389678240-667dae4745db?w=500&q=85",
  },
  {
    name: "Accessories",
    dbCategory: "Accessories",
    desc: "Leather backpacks, sunglasses, bottles & bags",
    items: "150+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#F3F6FB]",
    icon: Gem,
    image: "https://images.unsplash.com/photo-1491637639811-60e2756aa473?w=500&q=85",
  },
  {
    name: "Home",
    dbCategory: "Home",
    desc: "Minimalist lamps, ceramics, throws & furniture",
    items: "120+ items",
    badge: "-30%",
    badgeClass: "bg-[#F97316] text-white",
    bgClass: "bg-[#FDF4EC]",
    icon: Lamp,
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=500&q=85",
  },
  {
    name: "Sports",
    dbCategory: "Sports",
    desc: "Running shoes, yoga mats & fitness essentials",
    items: "50+ items",
    badge: "New",
    badgeClass: "bg-[#8B5CF6] text-white",
    bgClass: "bg-[#FCF3F9]",
    icon: Dumbbell,
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=85",
  },
  {
    name: "Books",
    dbCategory: "Books",
    desc: "Bestselling novels, hardcover collections & more",
    items: "70+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#F4F3FF]",
    icon: BookOpen,
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500&q=85",
  },
  {
    name: "Computers",
    dbCategory: "Electronics",
    desc: "Monitors, accessories, charging pads & setups",
    items: "35+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#EEF4FF]",
    icon: Monitor,
    image: "https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=500&q=85",
  },
  {
    name: "Toys & Games",
    dbCategory: "Electronics",
    desc: "Game controllers, consoles & entertainment gear",
    items: "85+ items",
    badge: "New",
    badgeClass: "bg-[#8B5CF6] text-white",
    bgClass: "bg-[#FCF3F9]",
    icon: Gamepad2,
    image: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=500&q=85",
  },
  {
    name: "Arts & Crafts",
    dbCategory: "Home",
    desc: "Handmade ceramics, studio decor & creative kits",
    items: "40+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#FFF5EE]",
    icon: Palette,
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&q=85",
  },
  {
    name: "Mother & Kids",
    dbCategory: "Clothing",
    desc: "Soft organic cotton essentials for the family",
    items: "55+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#F3F6FB]",
    icon: Baby,
    image: "https://images.unsplash.com/photo-1580227161706-5b4cfb06b99d?w=500&q=85",
  },
  {
    name: "Pet Supplies",
    dbCategory: "Accessories",
    desc: "Durable bowls, bottles & travel accessories",
    items: "30+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#FDF4EC]",
    icon: PawPrint,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=85",
  },
];

const Categories = () => {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block bg-[#FFE2D1] text-[#F97316] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
            Browse Shopio
          </span>
          <h1 className="text-3xl font-bold text-[#1E2336]">All Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            Explore {categories.length || 6} core departments and curated collections
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#F97316] hover:text-[#EA580C]"
        >
          View all products <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {CATEGORY_CARDS.map((cat, idx) => {
          const Icon = cat.icon;
          return (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
            >
              <Link
                to={`/products?category=${encodeURIComponent(cat.dbCategory)}`}
                className={`${cat.bgClass} rounded-[22px] p-5 border border-gray-100/80 flex flex-col justify-between h-full hover:shadow-lg transition-all group relative overflow-hidden`}
              >
                {cat.badge && (
                  <span
                    className={`absolute top-4 right-4 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${cat.badgeClass}`}
                  >
                    {cat.badge}
                  </span>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#F97316]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1E2336] group-hover:text-[#F97316] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-gray-500">{cat.items}</p>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <p className="text-xs text-gray-600 leading-relaxed flex-1">
                    {cat.desc}
                  </p>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-20 h-20 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform shrink-0"
                  />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
