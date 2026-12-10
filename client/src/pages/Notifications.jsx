import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Tag, Sparkles, Truck, CheckCheck } from "lucide-react";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: "BIG SALE is Live!",
    message: "Save up to 20% OFF on wireless noise-cancelling headphones today.",
    time: "Just now",
    unread: true,
    icon: Tag,
    iconBg: "bg-[#FFF1E8] text-[#F97316]",
    to: "/deals",
    cta: "View Deals",
  },
  {
    id: 2,
    title: "New Arrival: Fujifilm Instax 11",
    message: "Capture every moment with our latest pastel instant cameras.",
    time: "2 hours ago",
    unread: true,
    icon: Sparkles,
    iconBg: "bg-[#F1EEFF] text-[#6366F1]",
    to: "/new-arrivals",
    cta: "Shop New Arrivals",
  },
  {
    id: 3,
    title: "Free Shipping Unlocked",
    message: "Enjoy free shipping on all orders over ₹999 across India.",
    time: "1 day ago",
    unread: true,
    icon: Truck,
    iconBg: "bg-[#EEF4FF] text-[#3B82F6]",
    to: "/products",
    cta: "Start Shopping",
  },
];

const Notifications = () => {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markOneRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336] flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#F97316]" />
            Notifications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {unreadCount} unread {unreadCount === 1 ? "alert" : "alerts"}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F97316] hover:text-[#EA580C]"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => markOneRead(item.id)}
              className={`bg-white rounded-2xl border p-5 flex items-start gap-4 transition-all cursor-pointer ${
                item.unread
                  ? "border-orange-200 shadow-sm"
                  : "border-gray-100 opacity-80"
              }`}
            >
              <div
                className={`w-11 h-11 rounded-full ${item.iconBg} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[#1E2336] text-sm sm:text-base">
                    {item.title}
                  </h3>
                  <span className="text-xs text-gray-400 shrink-0">
                    {item.time}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{item.message}</p>
                <Link
                  to={item.to}
                  className="inline-block mt-2.5 text-xs font-semibold text-[#F97316] hover:underline"
                >
                  {item.cta} →
                </Link>
              </div>

              {item.unread && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#F97316] mt-1.5 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Notifications;
