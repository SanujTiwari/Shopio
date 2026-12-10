import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Sparkles, ArrowRight } from "lucide-react";
import { fetchProducts } from "../redux/slices/productSlice";
import ProductCard from "../components/product/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

const NewArrivals = () => {
  const dispatch = useDispatch();
  const { items: products, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts({ sort: "newest", limit: 16 }));
  }, [dispatch]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="rounded-[24px] bg-gradient-to-br from-[#F4F3FF] to-[#E6ECFF] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-lg">
          <span className="inline-flex items-center gap-1.5 bg-[#E0E7FF] text-[#4F46E5] text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> NEW ARRIVALS
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#1E2336] mt-4">
            Fresh Drops & Latest Arrivals
          </h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Discover newly added electronics, instant cameras, apparel, and lifestyle gear.
          </p>
        </div>

        <Link
          to="/products"
          className="btn-primary inline-flex items-center gap-2 text-sm shrink-0"
        >
          Explore Full Catalog <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default NewArrivals;
