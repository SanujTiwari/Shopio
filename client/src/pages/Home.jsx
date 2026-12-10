import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiArrowRight, HiSparkles, HiShieldCheck, HiTruck, HiCreditCard } from "react-icons/hi2";
import { fetchFeatured, fetchCategories } from "../redux/slices/productSlice";
import ProductCard from "../components/product/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

const features = [
  { icon: HiTruck, title: "Free Shipping", desc: "On orders over ₹999" },
  { icon: HiShieldCheck, title: "Secure Payments", desc: "100% protected" },
  { icon: HiCreditCard, title: "Easy Returns", desc: "30-day return policy" },
  { icon: HiSparkles, title: "Premium Quality", desc: "Curated products" },
];

const Home = () => {
  const dispatch = useDispatch();
  const { featured, categories, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchFeatured());
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div>
      <section className="relative min-h-[90vh] flex items-center overflow-hidden pt-20">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 180, 270, 360] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-primary-600/10 rounded-full blur-[120px]" 
          />
          <motion.div 
            animate={{ scale: [1, 1.2, 1], x: [0, 100, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[-20%] right-[-10%] w-[35rem] h-[35rem] bg-accent-cyan/10 rounded-full blur-[100px]" 
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary-500/20 bg-primary-500/10 backdrop-blur-md text-sm font-medium text-primary-300 mb-6 shadow-[0_0_15px_rgba(59,130,246,0.15)]"
              >
                <HiSparkles className="w-4 h-4 text-accent-cyan" />
               
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
                className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight tracking-tight mb-6"
              >
                <span className="text-surface-100">Elevate Your</span>
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 via-accent-cyan to-primary-300 drop-shadow-sm">
                  Lifestyle Today
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
                className="text-lg md:text-xl text-surface-400 leading-relaxed mb-8 max-w-lg"
              >
                Discover our handpicked collection of exclusive electronics and timeless fashion. Immerse yourself in uncompromising quality and unparalleled style.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
                className="flex flex-wrap gap-4"
              >
                <Link to="/products" className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-white bg-primary-600 rounded-xl overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-accent-cyan opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative z-10 flex items-center gap-2">
                    Shop Collection <HiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
                <Link to="/products?category=Electronics" className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-surface-200 bg-surface-800 rounded-xl border border-surface-700 hover:bg-surface-700 hover:text-white transition-all hover:scale-105">
                  View Electronics
                </Link>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="mt-12 flex items-center gap-6"
              >
                
                
              </motion.div>
            </div>

            {/* Right Content - 3D/Floating Images Composition */}
            <div className="hidden lg:block relative h-[600px] w-full perspective-1000">
              <motion.div
                initial={{ opacity: 0, x: 50, rotateY: 15 }}
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                transition={{ duration: 1, delay: 0.2, type: "spring", bounce: 0.4 }}
                className="absolute top-[10%] left-[10%] w-[80%] h-[75%] z-20"
              >
                <img 
                  src="https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=100&fit=crop" 
                  alt="Premium Headphones" 
                  className="w-full h-full object-cover rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] border border-surface-700/50"
                />
                
                {/* Floating Price Tag */}
                <motion.div 
                  animate={{ y: [0, -12, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -right-8 top-16 bg-surface-900/40 backdrop-blur-xl rounded-2xl p-4 border border-white/10 shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-accent-cyan/20 flex items-center justify-center">
                      <HiSparkles className="w-5 h-5 text-accent-cyan" />
                    </div>
                    <div>
                      <p className="text-xs text-surface-300 font-bold uppercase tracking-wider">Top Rated</p>
                      <p className="text-xl font-black text-white mt-0.5">₹4,999</p>
                    </div>
                  </div>
                </motion.div>

                {/* Floating Pulse Badge */}
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -left-6 bottom-16 bg-primary-600/90 backdrop-blur-sm rounded-full px-5 py-2.5 shadow-xl shadow-primary-500/30 border border-white/10"
                >
                  <p className="text-white font-bold text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping"></span> Live Sale
                  </p>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 100, rotate: -15 }}
                animate={{ opacity: 1, y: 0, rotate: -6 }}
                transition={{ duration: 0.8, delay: 0.4, type: "spring", bounce: 0.5 }}
                className="absolute -bottom-4 -left-8 w-64 h-64 z-30"
              >
                <div className="w-full h-full p-2 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 shadow-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&q=100&fit=crop" 
                    alt="Smart Watch" 
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: 20 }}
                animate={{ opacity: 1, scale: 1, rotate: 12 }}
                transition={{ duration: 0.8, delay: 0.6, type: "spring", bounce: 0.5 }}
                className="absolute -top-4 right-0 w-52 h-52 z-10"
              >
                <div className="w-full h-full p-1.5 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 shadow-2xl opacity-90">
                  <img 
                    src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=100&fit=crop" 
                    alt="Sneakers" 
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="card p-5 text-center"
            >
              <f.icon className="w-8 h-8 text-primary-400 mx-auto mb-3" />
              <h3 className="font-semibold text-surface-100 text-sm">{f.title}</h3>
              <p className="text-xs text-surface-400 mt-1">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="section-title text-center mb-12"
          >
            Shop by Category
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={`/products?category=${cat}`}
                  className="card card-hover p-6 text-center block group"
                >
                  <h3 className="font-semibold text-surface-200 group-hover:text-primary-400 transition-colors">
                    {cat}
                  </h3>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-end justify-between mb-10">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="section-title"
          >
            Featured Products
          </motion.h2>
          <Link
            to="/products"
            className="text-sm font-medium text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
          >
            View All <HiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : featured.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
        </div>
      </section>

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/40 to-primary-800/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold text-surface-100 mb-4"
          >
            Ready to Start Shopping?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-surface-400 mb-8 max-w-lg mx-auto"
          >
            Join thousands of happy customers. Sign up today and get exclusive deals.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-lg px-10 py-4">
              Create Account <HiArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
