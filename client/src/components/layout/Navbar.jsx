import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Heart,
  ShoppingCart,
  Search,
  ChevronDown,
  Menu,
  X,
  User as UserIcon,
} from "lucide-react";
import { logoutUser } from "../../redux/slices/authSlice";
import { fetchCart } from "../../redux/slices/cartSlice";
import { useCartAnimation } from "../../context/CartAnimationContext";

import { SIDEBAR_CATEGORIES } from "../../utils/categoriesData";

export const ShopioLogo = () => (
  <div className="flex items-center gap-2.5">
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M6 10C6 6.68629 8.68629 4 12 4H16C18.2091 4 20 5.79086 20 8V14C20 17.3137 17.3137 20 14 20H10C7.79086 20 6 18.2091 6 16V10Z"
        fill="#1E2336"
      />
      <circle cx="24" cy="11" r="4" fill="#1E2336" />
      <circle cx="9.5" cy="26.5" r="3.5" fill="#1E2336" />
      <path
        d="M15 24C15 19.5817 18.5817 16 23 16H24C27.3137 16 30 18.6863 30 22V24C30 28.4183 26.4183 32 22 32H21C17.6863 32 15 29.3137 15 26V24Z"
        fill="#F97316"
      />
    </svg>
    <span className="text-[22px] font-bold tracking-tight text-[#1E2336]">
      Shopio
    </span>
  </div>
);

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const catRef = useRef(null);
  const userRef = useRef(null);

  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { cartIconRef, cartBump } = useCartAnimation() || {};
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setCatOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/products");
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[74px] gap-4">
          {/* Brand Logo */}
          <Link to="/" className="shrink-0">
            <ShopioLogo />
          </Link>

          {/* Search Bar + Categories Dropdown */}
          <div className="hidden md:flex items-center flex-1 max-w-2xl mx-4 gap-3">
            <form onSubmit={handleSearch} className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products, categories..."
                className="w-full bg-[#F4F5F7] hover:bg-[#EEF0F3] focus:bg-white border border-transparent focus:border-orange-300 rounded-full pl-11 pr-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/15 transition-all"
              />
            </form>

            <div className="relative" ref={catRef}>
              <button
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                className="flex items-center gap-2 bg-[#F4F5F7] hover:bg-[#EAECEF] text-gray-700 text-sm font-medium px-4 py-2.5 rounded-full transition-colors whitespace-nowrap"
              >
                <span>Categories</span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-500 transition-transform ${
                    catOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {catOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-2xl p-1.5 shadow-xl shadow-gray-900/10"
                  >
                    <Link
                      to="/categories"
                      className="block px-3 py-2 text-sm font-semibold text-[#F97316] hover:bg-orange-50 rounded-xl transition-colors"
                    >
                      All Categories
                    </Link>
                    <Link
                      to="/products"
                      className="block px-3 py-2 text-sm font-medium text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
                    >
                      All Products
                    </Link>
                    {SIDEBAR_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        className="block px-3 py-2 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="hidden md:flex items-center gap-2.5">
            {user?.role === "admin" && (
              <Link
                to="/admin/products"
                className="bg-[#FFF4ED] hover:bg-[#FFE4D4] text-[#F97316] text-xs font-bold px-3.5 py-2 rounded-full border border-orange-200 transition-colors whitespace-nowrap"
              >
                Admin Panel
              </Link>
            )}

            <Link
              to="/notifications"
              title="Notifications"
              className="relative w-10 h-10 rounded-full bg-[#F4F5F7] hover:bg-[#EAECEF] flex items-center justify-center text-gray-700 transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#F97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                3
              </span>
            </Link>

            <Link
              to="/wishlist"
              title="Wishlist"
              className="relative w-10 h-10 rounded-full bg-[#F4F5F7] hover:bg-[#EAECEF] flex items-center justify-center text-gray-700 transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#F97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                  {wishlistItems.length > 9 ? "9+" : wishlistItems.length}
                </span>
              )}
            </Link>

            <motion.div
              ref={cartIconRef}
              animate={cartBump ? { scale: [1, 1.3, 0.92, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
            >
              <Link
                to="/cart"
                title="Shopping Cart"
                className="relative w-10 h-10 rounded-full bg-[#F4F5F7] hover:bg-[#EAECEF] flex items-center justify-center text-gray-700 transition-colors"
              >
                <ShoppingCart className="w-[18px] h-[18px]" />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#F97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white"
                  >
                    {cartCount > 9 ? "9+" : cartCount}
                  </motion.span>
                )}
              </Link>
            </motion.div>

            {user ? (
              <div className="relative pl-1" ref={userRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-0.5 rounded-full hover:ring-2 hover:ring-orange-200 transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FDBA74] to-[#F97316] flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {user.name?.[0]?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                  </div>
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 rounded-2xl p-1.5 shadow-xl shadow-gray-900/10"
                    >
                      <div className="px-3 py-2 border-b border-gray-100 mb-1">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="block px-3 py-2 text-sm text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
                      >
                        Profile
                      </Link>
                      <Link
                        to="/orders"
                        className="block px-3 py-2 text-sm text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
                      >
                        My Orders
                      </Link>
                      {user.role === "admin" && (
                        <>
                          <Link
                            to="/admin"
                            className="block px-3 py-2 text-sm font-medium text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
                          >
                            Admin Dashboard
                          </Link>
                          <Link
                            to="/admin/products"
                            className="block px-3 py-2 text-sm font-medium text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
                          >
                            Manage Items
                          </Link>
                        </>
                      )}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-1"
                      >
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="ml-1 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm shadow-orange-500/20 transition-all"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100"
          >
            <div className="px-4 py-4 space-y-2">
              <form onSubmit={handleSearch} className="mb-3">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products, categories..."
                    className="input-field pl-10 text-sm rounded-full"
                  />
                </div>
              </form>
              <Link
                to="/products"
                className="block px-3 py-2.5 rounded-xl text-gray-700 hover:bg-orange-50 hover:text-orange-600 font-medium"
              >
                All Products
              </Link>
              {user ? (
                <>
                  <Link
                    to="/cart"
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-gray-700 hover:bg-orange-50"
                  >
                    <span>Cart</span>
                    {cartCount > 0 && (
                      <span className="badge bg-orange-100 text-orange-600">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-3 py-2.5 rounded-xl text-gray-700 hover:bg-orange-50"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/orders"
                    className="block px-3 py-2.5 rounded-xl text-gray-700 hover:bg-orange-50"
                  >
                    My Orders
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      className="block px-3 py-2.5 rounded-xl text-orange-600 font-medium hover:bg-orange-50"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="block text-center btn-primary text-sm">
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
