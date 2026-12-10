import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { ShopioLogo } from "./Navbar";

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 mt-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex mb-4">
              <ShopioLogo />
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed max-w-sm">
              Your modern destination for curated products across electronics, fashion,
              home design, accessories, and more. Quality meets everyday value.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/categories"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  All Categories
                </Link>
              </li>
              <li>
                <Link
                  to="/deals"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  Big Sale & Deals
                </Link>
              </li>
              <li>
                <Link
                  to="/new-arrivals"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  to="/support"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  24/7 Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/profile"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  My Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/orders"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  Order History
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
                >
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Shopio. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> by Shopio
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
