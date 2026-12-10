import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { HiShoppingBag, HiUser, HiMagnifyingGlass, HiBars3, HiXMark, HiChevronDown } from "react-icons/hi2";
import { logoutUser } from "../../redux/slices/authSlice";
import { fetchCart } from "../../redux/slices/cartSlice";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass shadow-2xl shadow-surface-950/50"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center">
              <span className="text-white font-black text-sm">N</span>
            </div>
            <span className="text-xl font-bold text-surface-100 group-hover:text-primary-400 transition-colors">
              NovaBuy
            </span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-surface-800/60 border border-surface-700/40 rounded-xl pl-10 pr-4 py-2.5 text-sm
                           text-surface-100 placeholder-surface-500 focus:outline-none focus:border-primary-500/50 
                           focus:ring-1 focus:ring-primary-500/20 transition-all"
              />
            </div>
          </form>

          <div className="hidden md:flex items-center gap-2">
            <Link to="/products" className="px-4 py-2 text-sm font-medium text-surface-300 hover:text-surface-100 rounded-lg hover:bg-surface-800/50 transition-all">
              Shop
            </Link>

            {user ? (
              <>
                <Link to="/cart" className="relative p-2.5 rounded-xl text-surface-300 hover:text-surface-100 hover:bg-surface-800/50 transition-all">
                  <HiShoppingBag className="w-5 h-5" />
                  {cartCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-accent-pink text-white text-xs font-bold rounded-full flex items-center justify-center"
                    >
                      {cartCount > 9 ? "9+" : cartCount}
                    </motion.span>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-surface-300 hover:text-surface-100 hover:bg-surface-800/50 transition-all"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{user.name?.[0]?.toUpperCase()}</span>
                    </div>
                    <HiChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-2 w-56 glass rounded-xl p-1.5 shadow-2xl"
                      >
                        <div className="px-3 py-2 border-b border-surface-700/50 mb-1">
                          <p className="text-sm font-semibold text-surface-100">{user.name}</p>
                          <p className="text-xs text-surface-500">{user.email}</p>
                        </div>
                        <Link to="/profile" className="block px-3 py-2 text-sm text-surface-300 hover:text-surface-100 hover:bg-surface-700/50 rounded-lg transition-all">
                          Profile
                        </Link>
                        <Link to="/orders" className="block px-3 py-2 text-sm text-surface-300 hover:text-surface-100 hover:bg-surface-700/50 rounded-lg transition-all">
                          My Orders
                        </Link>
                        {user.role === "admin" && (
                          <Link to="/admin" className="block px-3 py-2 text-sm text-primary-400 hover:text-primary-300 hover:bg-surface-700/50 rounded-lg transition-all">
                            Admin Dashboard
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2 text-sm text-accent-pink hover:bg-red-500/10 rounded-lg transition-all mt-1"
                        >
                          Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-5">
                Sign In
              </Link>
            )}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-xl text-surface-300 hover:text-surface-100 hover:bg-surface-800/50 transition-all"
          >
            {menuOpen ? <HiXMark className="w-6 h-6" /> : <HiBars3 className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-surface-700/50"
          >
            <div className="px-4 py-4 space-y-2">
              <form onSubmit={handleSearch} className="mb-3">
                <div className="relative">
                  <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="input-field pl-10 text-sm"
                  />
                </div>
              </form>
              <Link to="/products" className="block px-3 py-2.5 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-800/50">
                Shop
              </Link>
              {user ? (
                <>
                  <Link to="/cart" className="flex items-center justify-between px-3 py-2.5 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-800/50">
                    <span>Cart</span>
                    {cartCount > 0 && <span className="badge bg-accent-pink/20 text-accent-pink">{cartCount}</span>}
                  </Link>
                  <Link to="/profile" className="block px-3 py-2.5 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-800/50">
                    Profile
                  </Link>
                  <Link to="/orders" className="block px-3 py-2.5 rounded-lg text-surface-300 hover:text-surface-100 hover:bg-surface-800/50">
                    My Orders
                  </Link>
                  {user.role === "admin" && (
                    <Link to="/admin" className="block px-3 py-2.5 rounded-lg text-primary-400 hover:bg-surface-800/50">
                      Admin Dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 rounded-lg text-accent-pink hover:bg-red-500/10">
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
    </motion.nav>
  );
};

export default Navbar;
