import { motion } from "framer-motion";

const variants = {
  card: "h-[360px] rounded-2xl",
  detail: "h-[500px] rounded-2xl",
  text: "h-4 rounded",
  textSm: "h-3 rounded",
  circle: "h-10 w-10 rounded-full",
  button: "h-12 w-32 rounded-xl",
};

const Skeleton = ({ type = "card", className = "", count = 1 }) => {
  return Array.from({ length: count }).map((_, i) => (
    <motion.div
      key={i}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`skeleton ${variants[type] || type} ${className}`}
    />
  ));
};

export const ProductCardSkeleton = () => (
  <div className="card p-0 overflow-hidden">
    <div className="skeleton h-52 rounded-none" />
    <div className="p-4 space-y-3">
      <div className="skeleton h-3 w-20" />
      <div className="skeleton h-5 w-3/4" />
      <div className="skeleton h-4 w-full" />
      <div className="flex justify-between items-center pt-2">
        <div className="skeleton h-6 w-24" />
        <div className="skeleton h-10 w-10 rounded-xl" />
      </div>
    </div>
  </div>
);

export const ProductDetailSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
    <div className="skeleton h-[500px] rounded-2xl" />
    <div className="space-y-6">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton h-8 w-3/4" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-10 w-32" />
      <div className="skeleton h-12 w-full rounded-xl" />
    </div>
  </div>
);

export default Skeleton;
