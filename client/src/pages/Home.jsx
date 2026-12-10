import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  Smartphone,
  Monitor,
  Shirt,
  Palette,
  Gamepad2,
  Gem,
  Sparkles,
  Baby,
  Lamp,
  Dumbbell,
  PawPrint,
  ArrowRight,
  Truck,
  ShieldCheck,
  Headphones,
  Tag,
} from "lucide-react";
import { fetchFeatured } from "../redux/slices/productSlice";
import ProductCard from "../components/product/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

const SIDEBAR_CATEGORIES = [
  { name: "Electronics", icon: Smartphone, query: "/products?category=Electronics" },
  { name: "Computers", icon: Monitor, query: "/products?category=Electronics" },
  { name: "Clothes", icon: Shirt, query: "/products?category=Clothing" },
  { name: "Arts & Crafts", icon: Palette, query: "/products?category=Home" },
  { name: "Toys & Games", icon: Gamepad2, query: "/products?category=Electronics" },
  { name: "Jewelry", icon: Gem, query: "/products?category=Accessories" },
  { name: "Beauty & Care", icon: Sparkles, query: "/products?category=Accessories" },
  { name: "Mother & Kids", icon: Baby, query: "/products?category=Clothing" },
  { name: "Home Design", icon: Lamp, query: "/products?category=Home" },
  { name: "Sports", icon: Dumbbell, query: "/products?category=Sports" },
  { name: "Pet Supplies", icon: PawPrint, query: "/products?category=Accessories" },
];

const POPULAR_CATEGORIES = [
  {
    title: "Household goods",
    count: "120+ items",
    badge: "-30%",
    badgeClass: "bg-[#F97316] text-white",
    bgClass: "bg-[#F3F6FB]",
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500&q=85",
    to: "/products?category=Home",
  },
  {
    title: "Game controllers",
    count: "85+ items",
    badge: "New",
    badgeClass: "bg-[#8B5CF6] text-white",
    bgClass: "bg-[#FCF3F9]",
    image: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=500&q=85",
    to: "/products?category=Electronics",
  },
  {
    title: "Accessories",
    count: "150+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#F4F5F9]",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=85",
    to: "/products?category=Accessories",
  },
  {
    title: "Furniture",
    count: "90+ items",
    badge: null,
    badgeClass: "",
    bgClass: "bg-[#FDF4EC]",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&q=85",
    to: "/products?category=Home",
  },
];

const HERO_SLIDES = [
  {
    badge: "BIG SALE",
    title: "BIG SALE!",
    subtitle: "Wireless headphones with noise cancelling",
    cta: "Shop Headphones",
    to: "/deals",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=90",
  },
  {
    badge: "HOT DEAL",
    title: "SMART TECH",
    subtitle: "Next-gen wearables & fitness trackers",
    cta: "Explore Tech",
    to: "/products?category=Electronics",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700&q=90",
  },
  {
    badge: "SEASONAL",
    title: "HOME STYLE",
    subtitle: "Minimalist lighting & modern decor",
    cta: "Shop Home",
    to: "/products?category=Home",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=700&q=90",
  },
];

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: "Free Shipping",
    desc: "On orders over $50",
    iconBg: "bg-[#FFF1E8]",
    iconColor: "text-[#F97316]",
    to: "/products",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    desc: "100% secure payment",
    iconBg: "bg-[#F1EEFF]",
    iconColor: "text-[#6366F1]",
    to: "/support",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Online support always",
    iconBg: "bg-[#EEF4FF]",
    iconColor: "text-[#3B82F6]",
    to: "/support",
  },
  {
    icon: Tag,
    title: "Best Deals",
    desc: "Get the best prices",
    iconBg: "bg-[#FFF1E8]",
    iconColor: "text-[#F97316]",
    to: "/deals",
  },
];

const Home = () => {
  const dispatch = useDispatch();
  const { featured, loading } = useSelector((state) => state.products);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    dispatch(fetchFeatured());
  }, [dispatch]);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
      {/* Main Shopio Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Categories Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-white rounded-[20px] border border-gray-100 shadow-sm p-5">
          <div className="mb-4">
            <h2 className="text-[17px] font-bold text-[#1E2336]">Categories</h2>
            <div className="w-6 h-[2.5px] bg-[#F97316] rounded-full mt-1.5" />
          </div>

          <nav className="space-y-1">
            {SIDEBAR_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={cat.query}
                  className="flex items-center gap-3 px-2.5 py-2 rounded-xl text-[13.5px] font-medium text-gray-600 hover:text-[#F97316] hover:bg-orange-50/70 transition-colors group"
                >
                  <Icon className="w-4 h-4 text-gray-400 group-hover:text-[#F97316] transition-colors shrink-0" />
                  <span className="truncate">{cat.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Right Content Area */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-8">
          {/* Top Hero + Promo Bento */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Main Hero Banner */}
            <motion.div
              key={activeSlide}
              initial={{ opacity: 0.85, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="xl:col-span-8 relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#FFF0E6] via-[#F7F2FA] to-[#E6ECFF] p-7 sm:p-10 min-h-[340px] flex flex-col justify-between"
            >
              <div className="relative z-10 max-w-xs sm:max-w-sm">
                <span className="inline-block bg-[#FFE2D1] text-[#F97316] text-[11px] font-bold tracking-wider uppercase px-3.5 py-1.5 rounded-full">
                  {slide.badge}
                </span>

                <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#1E2336] mt-4 leading-none">
                  {slide.title}
                </h1>

                <p className="text-gray-600 text-sm sm:text-base mt-3 leading-relaxed max-w-[240px]">
                  {slide.subtitle}
                </p>

                <Link
                  to={slide.to}
                  className="mt-6 inline-flex items-center gap-2 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold px-6 py-3 rounded-full shadow-md shadow-orange-500/25 transition-all hover:-translate-y-0.5"
                >
                  <span>{slide.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Carousel Dots */}
              <div className="relative z-10 flex items-center gap-2 mt-6">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      activeSlide === idx
                        ? "w-5 bg-[#F97316]"
                        : "w-2 bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>

              {/* Hero Product Image + Pedestal */}
              <div className="hidden sm:flex items-center justify-center absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-56 md:w-72 h-64 pointer-events-none">
                <div className="absolute bottom-3 w-52 h-8 bg-white/80 rounded-full blur-[2px] shadow-md" />
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="relative z-10 w-52 md:w-64 h-52 md:h-64 object-cover rounded-3xl shadow-xl rotate-[-6deg]"
                />
              </div>
            </motion.div>

            {/* Stacked Right Promo Cards */}
            <div className="xl:col-span-4 flex flex-col gap-5">
              {/* Top Promo Card */}
              <Link
                to="/deals"
                className="flex-1 rounded-[24px] bg-gradient-to-br from-[#FFF5EE] to-[#FFEFE5] p-6 flex items-center justify-between gap-4 hover:shadow-md transition-all group overflow-hidden relative min-h-[160px]"
              >
                <div className="z-10">
                  <p className="text-[17px] font-bold text-[#1E2336] leading-snug">
                    Get up to{" "}
                    <span className="text-[#F97316]">20% OFF</span>
                  </p>
                  <p className="text-sm text-gray-600 mt-0.5">Headphones</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E2336] group-hover:text-[#F97316] mt-4 transition-colors">
                    Shop now <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&q=85"
                  alt="Headphones"
                  className="w-24 h-24 object-cover rounded-2xl shadow-md group-hover:scale-105 transition-transform shrink-0"
                />
              </Link>

              {/* Bottom Promo Card */}
              <Link
                to="/new-arrivals"
                className="flex-1 rounded-[24px] bg-gradient-to-br from-[#F4F3FF] to-[#EAE8FF] p-6 flex items-center justify-between gap-4 hover:shadow-md transition-all group overflow-hidden relative min-h-[160px]"
              >
                <div className="z-10">
                  <span className="inline-block bg-[#E0E7FF] text-[#4F46E5] text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full">
                    NEW ARRIVAL
                  </span>
                  <p className="text-[17px] font-bold text-[#1E2336] mt-2 leading-snug">
                    Fujifilm Instax 11
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Instant Camera</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E2336] group-hover:text-[#4F46E5] mt-3 transition-colors">
                    Shop now <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&q=85"
                  alt="Fujifilm Instax 11"
                  className="w-24 h-24 object-cover rounded-2xl shadow-md group-hover:scale-105 transition-transform shrink-0"
                />
              </Link>
            </div>
          </div>

          {/* Explore Popular Categories */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#1E2336]">
                Explore popular categories
              </h2>
              <Link
                to="/categories"
                className="text-sm font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1 transition-colors"
              >
                <span>See all categories</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {POPULAR_CATEGORIES.map((cat) => (
                <Link
                  key={cat.title}
                  to={cat.to}
                  className={`${cat.bgClass} rounded-[20px] p-5 relative flex flex-col items-center text-center hover:shadow-md transition-all group`}
                >
                  {cat.badge && (
                    <span
                      className={`absolute top-3.5 left-3.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${cat.badgeClass}`}
                    >
                      {cat.badge}
                    </span>
                  )}

                  <div className="w-32 h-28 my-2 flex items-center justify-center">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-28 h-24 object-cover rounded-2xl shadow-sm group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <h3 className="text-[15px] font-bold text-[#1E2336] mt-1">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">{cat.count}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Bottom Trust Features Bar */}
          <section className="bg-white rounded-[20px] border border-gray-100 shadow-sm px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.title}
                  to={feat.to}
                  className="flex items-center gap-3.5 group"
                >
                  <div
                    className={`w-11 h-11 rounded-full ${feat.iconBg} ${feat.iconColor} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1E2336] group-hover:text-[#F97316] transition-colors">
                      {feat.title}
                    </h4>
                    <p className="text-xs text-gray-500">{feat.desc}</p>
                  </div>
                </Link>
              );
            })}
          </section>
        </div>
      </div>

      {/* Featured Products from PostgreSQL */}
      <section className="pt-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#1E2336]">
              Featured Products
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Handpicked bestsellers and trending items
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.slice(0, 8).map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
