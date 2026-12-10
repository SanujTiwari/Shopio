import { Link } from "react-router-dom";
import { HiHeart } from "react-icons/hi2";

const Footer = () => {
  return (
    <footer className="border-t border-surface-800/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center">
                <span className="text-white font-black text-sm">N</span>
              </div>
              <span className="text-xl font-bold text-surface-100">NovaBuy</span>
            </Link>
            <p className="text-surface-400 text-sm leading-relaxed max-w-sm">
              Your premium destination for curated products across electronics, fashion, 
              accessories, and more. Quality meets affordability.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-surface-200 mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">All Products</Link></li>
              <li><Link to="/products?category=Electronics" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">Electronics</Link></li>
              <li><Link to="/products?category=Clothing" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">Clothing</Link></li>
              <li><Link to="/products?category=Accessories" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-surface-200 mb-4">Account</h4>
            <ul className="space-y-2">
              <li><Link to="/profile" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">My Profile</Link></li>
              <li><Link to="/orders" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">Order History</Link></li>
              <li><Link to="/cart" className="text-sm text-surface-400 hover:text-primary-400 transition-colors">Shopping Cart</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-surface-800/50 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-surface-500">
            © {new Date().getFullYear()} NovaBuy. All rights reserved.
          </p>
          <p className="text-xs text-surface-500 flex items-center gap-1">
            Made with <HiHeart className="w-3 h-3 text-accent-pink" /> using MERN Stack
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
