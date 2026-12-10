import { useState } from "react";
import { Headphones, Mail, MessageSquare, ShieldCheck, Truck, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";

const FAQS = [
  {
    q: "How long does shipping take?",
    a: "Standard shipping takes 2–4 business days. Orders over ₹999 qualify for free shipping.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept UPI, Credit/Debit Cards, Net Banking via Razorpay, as well as Cash on Delivery.",
  },
  {
    q: "How do I track or cancel my order?",
    a: "Visit the My Orders page from your profile menu to view real-time order and payment status.",
  },
  {
    q: "What is your return policy?",
    a: "We offer a hassle-free 30-day return policy on all unused items in original packaging.",
  },
];

const Support = () => {
  const [openIdx, setOpenIdx] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("Support request sent! Our 24/7 team will reply shortly.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="rounded-[24px] bg-gradient-to-br from-[#EEF4FF] to-[#FFF1E8] p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-white text-[#F97316] flex items-center justify-center mx-auto mb-3 shadow-sm">
          <Headphones className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold text-[#1E2336]">24/7 Shopio Support</h1>
        <p className="text-sm text-gray-600 mt-2 max-w-md mx-auto">
          Need help with an order, payment, or product? Browse quick answers or message our team anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* FAQs */}
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-[#1E2336] mb-3">
            Frequently Asked Questions
          </h2>
          {FAQS.map((faq, idx) => (
            <div
              key={faq.q}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-sm text-[#1E2336]"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    openIdx === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIdx === idx && (
                <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#F97316] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#1E2336]">Fast Delivery</p>
                <p className="text-[11px] text-gray-500">2–4 business days</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#6366F1] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#1E2336]">Buyer Protection</p>
                <p className="text-[11px] text-gray-500">100% secure checkout</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4 h-fit"
        >
          <h2 className="text-xl font-bold text-[#1E2336] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#F97316]" />
            Send us a message
          </h2>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Your Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="John Doe"
              className="input-field text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-field text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              How can we help?
            </label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Describe your question or order ID..."
              className="input-field text-sm"
            />
          </div>
          <button type="submit" className="btn-primary w-full text-sm inline-flex items-center justify-center gap-2">
            <Mail className="w-4 h-4" /> Submit Request
          </button>
        </form>
      </div>
    </div>
  );
};

export default Support;
