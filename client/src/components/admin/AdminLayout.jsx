import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Boxes,
  FolderTree,
  ShoppingBag,
  Users,
} from "lucide-react";

const ADMIN_LINKS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/customers", label: "Customers", icon: Users },
];

const AdminLayout = ({ children }) => {
  const location = useLocation();

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 bg-white rounded-[20px] border border-gray-100 shadow-sm p-4">
          <div className="px-2 mb-4">
            <h2 className="text-base font-bold text-[#1E2336]">Admin Panel</h2>
            <div className="w-6 h-[2.5px] bg-[#F97316] rounded-full mt-1" />
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#FFF4ED] text-[#F97316] font-semibold"
                      : "text-gray-600 hover:text-[#F97316] hover:bg-orange-50/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9 xl:col-span-10 space-y-6">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
