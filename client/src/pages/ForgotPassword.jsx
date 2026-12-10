import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      toast.success(data.message);
      if (data.resetToken) {
        setResetToken(data.resetToken);
      }
    } catch (err) {
      toast.error(err.message || "Failed to generate reset token");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2336]">Forgot Password</h1>
          <p className="text-sm text-gray-500 mt-1">
            Enter your account email to generate a password reset token.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full text-sm"
          >
            {loading ? "Sending..." : "Request Reset Token"}
          </button>
        </form>

        {resetToken && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-xs space-y-2">
            <p className="font-semibold text-[#1E2336]">
              Development Reset Token:
            </p>
            <code className="block bg-white p-2 rounded border border-orange-100 break-all text-[#F97316]">
              {resetToken}
            </code>
            <Link
              to={`/reset-password?token=${encodeURIComponent(resetToken)}`}
              className="inline-block font-semibold text-[#F97316] hover:underline"
            >
              Proceed to Reset Password →
            </Link>
          </div>
        )}

        <div className="text-center">
          <Link
            to="/login"
            className="text-sm text-gray-500 hover:text-[#F97316]"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
