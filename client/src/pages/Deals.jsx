import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Tag, ArrowRight, Flame } from "lucide-react";
import { fetchProducts } from "../redux/slices/productSlice";
import ProductCard from "../components/product/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

const Deals = () => {
  const dispatch = useDispatch();
  const { items: products, loading } = useSelector((state) => state.products);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    dispatch(fetchProducts({ sort: "price_asc", limit: 24 }));
  }, [dispatch]);

  const filtered =
    selectedCategory === "All"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Big Sale Hero Banner */}
      <div className="rounded-[24px] bg-gradient-to-br from-[#FFF0E6] via-[#F7F2FA] to-[#E6ECFF] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-lg">
          <span className="inline-flex items-center gap-1.5 bg-[#FFE2D1] text-[#F97316] text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
            <Flame className="w-3.5 h-3.5" /> BIG SALE — UP TO 30% OFF
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#1E2336] mt-4">
            Best Deals & Flash Offers
          </h1>
          <p className="text-gray-600 mt-3 text-sm sm:text-base">
            Save big on wireless headphones, household essentials, fashion, and top-rated accessories.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to="/products?category=Electronics"
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              Shop Headphones <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products"
              className="btn-secondary inline-flex items-center gap-2 text-sm"
            >
              Browse All
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-md text-center">
            <Tag className="w-6 h-6 text-[#F97316] mx-auto mb-1" />
            <p className="text-2xl font-black text-[#1E2336]">20% OFF</p>
            <p className="text-xs text-gray-500">Audio & Tech</p>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-md text-center">
            <Tag className="w-6 h-6 text-[#8B5CF6] mx-auto mb-1" />
            <p className="text-2xl font-black text-[#1E2336]">30% OFF</p>
            <p className="text-xs text-gray-500">Home Goods</p>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {["All", "Electronics", "Home", "Accessories", "Clothing", "Sports"].map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-[#F97316] text-white shadow-sm shadow-orange-500/20"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {/* Deals Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Deals;
