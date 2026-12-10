import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Ripple,
  TechOrbitDisplay,
  AnimatedForm,
} from "@/components/ui/modern-animated-sign-in";
import { loginUser, clearError } from "../redux/slices/authSlice";
import toast from "react-hot-toast";

const ImageWrapper = ({ src, alt }) => (
  <div className="flex items-center justify-center rounded-full shadow-[0_0_15px_rgba(0,0,0,0.5)] border border-white/20 w-full h-full overflow-hidden bg-white">
    <img src={src} alt={alt} className="w-full h-full object-cover" />
  </div>
);

const iconsArray = [
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=200&h=200&fit=crop&q=100" alt="Headphones" />
    ),
    className: "size-[44px] border-none bg-transparent",
    duration: 20, delay: 20, radius: 100, path: false, reverse: false,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=200&h=200&fit=crop&q=100" alt="Watch" />
    ),
    className: "size-[44px] border-none bg-transparent",
    duration: 20, delay: 10, radius: 100, path: false, reverse: false,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1491637639811-60e2756aa473?w=200&h=200&fit=crop&q=100" alt="Backpack" />
    ),
    className: "size-[54px] border-none bg-transparent",
    radius: 210, duration: 20, path: false, reverse: false,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1434389678240-667dae4745db?w=200&h=200&fit=crop&q=100" alt="Shirt" />
    ),
    className: "size-[54px] border-none bg-transparent",
    radius: 210, duration: 20, delay: 20, path: false, reverse: false,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=200&h=200&fit=crop&q=100" alt="Lamp" />
    ),
    className: "size-[44px] border-none bg-transparent",
    duration: 20, delay: 20, radius: 150, path: false, reverse: true,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1545454675-3531b543be5d?w=200&h=200&fit=crop&q=100" alt="Speaker" />
    ),
    className: "size-[44px] border-none bg-transparent",
    duration: 20, delay: 10, radius: 150, path: false, reverse: true,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200&h=200&fit=crop&q=100" alt="Jacket" />
    ),
    className: "size-[54px] border-none bg-transparent",
    radius: 270, duration: 20, path: false, reverse: true,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=200&h=200&fit=crop&q=100" alt="Bottle" />
    ),
    className: "size-[54px] border-none bg-transparent",
    radius: 270, duration: 20, delay: 60, path: false, reverse: true,
  },
  {
    component: () => (
      <ImageWrapper src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=200&h=200&fit=crop&q=100" alt="Running Shoes" />
    ),
    className: "size-[60px] border-none bg-transparent",
    radius: 320, duration: 20, delay: 20, path: false, reverse: false,
  },
];

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate("/admin");
      else navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleInputChange = (event, name) => {
    setFormData((prev) => ({ ...prev, [name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    dispatch(loginUser(formData));
  };

  const handleQuickLogin = (role) => {
    if (role === 'admin') {
      dispatch(loginUser({ email: 'admin@example.com', password: 'admin123' }));
    } else {
      dispatch(loginUser({ email: 'user@example.com', password: 'user123' }));
    }
  };

  const goToRegister = (event) => {
    event.preventDefault();
    navigate("/register");
  };

  const formFields = {
    header: "Welcome back",
    subHeader: "Sign in to your Shopio account to continue shopping",
    fields: [
      {
        label: "Email",
        required: true,
        type: "email",
        placeholder: "you@example.com",
        onChange: (event) => handleInputChange(event, "email"),
      },
      {
        label: "Password",
        required: true,
        type: "password",
        placeholder: "••••••••",
        onChange: (event) => handleInputChange(event, "password"),
      },
    ],
    submitButton: loading ? "Signing in..." : "Sign in",
    textVariantButton: "Don't have an account? Create one",
  };

  return (
    <section className="flex max-lg:justify-center min-h-[calc(100vh-74px)]">
      {/* Left Side — Orbit Animation */}
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 relative overflow-hidden bg-gradient-to-br from-[#FFF0E6] via-[#F7F2FA] to-[#E6ECFF]">
        <div className="absolute inset-0 opacity-35">
          <Ripple mainCircleSize={100} />
        </div>
        <div className="relative z-10 w-full h-[80vh]">
          <TechOrbitDisplay iconsArray={iconsArray} text="Shopio" />
        </div>
      </div>

      {/* Right Side — Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-6 lg:px-16 bg-[#F8F9FB]">
        <div className="w-full max-w-md">
          <AnimatedForm
            {...formFields}
            fieldPerRow={1}
            onSubmit={handleSubmit}
            goTo={goToRegister}
            googleLogin="Login with Google"
          />

          <div className="mt-3 text-right">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#F97316] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          
          <div className="mt-8">
            <div className="relative flex items-center py-5">
              <div className="flex-grow border-t border-surface-700"></div>
              <span className="flex-shrink-0 mx-4 text-gray-500 text-xs">Quick Login Demo</span>
              <div className="flex-grow border-t border-surface-700"></div>
            </div>
            
            <div className="flex gap-4 w-full">
              <button 
                onClick={() => handleQuickLogin('admin')}
                className="flex-1 py-2.5 px-4 rounded-md border border-primary-500/30 bg-primary-500/10 text-[#F97316] font-medium text-sm hover:bg-orange-100 transition-all shadow-[0_0_15px_rgba(59,130,246,0.1)] hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                type="button"
                disabled={loading}
              >
                Admin Access
              </button>
              <button 
                onClick={() => handleQuickLogin('customer')}
                className="flex-1 py-2.5 px-4 rounded-md border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-medium text-sm hover:bg-cyan-500/20 transition-all shadow-[0_0_15px_rgba(6,182,212,0.1)] hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                type="button"
                disabled={loading}
              >
                Customer Access
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
