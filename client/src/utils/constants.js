export const CATEGORIES = [
  "Electronics",
  "Clothing",
  "Accessories",
  "Home",
  "Sports",
  "Books",
];

export const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Top Rated", value: "rating" },
];

export const ORDER_STATUS_COLORS = {
  processing: "bg-amber-500/20 text-amber-400",
  shipped: "bg-blue-500/20 text-blue-400",
  delivered: "bg-emerald-500/20 text-emerald-400",
  cancelled: "bg-red-500/20 text-red-400",
};

export const PAYMENT_STATUS_COLORS = {
  pending: "bg-amber-500/20 text-amber-400",
  paid: "bg-emerald-500/20 text-emerald-400",
  failed: "bg-red-500/20 text-red-400",
};
