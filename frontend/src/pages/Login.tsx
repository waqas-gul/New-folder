import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { loginUser } from "../store/slices/authSlice";
import toast from "react-hot-toast";

const Login: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, isAuthenticated, token } = useAppSelector((s) => s.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  // Monitor authentication state changes
  useEffect(() => {
    console.log("👀 [Login Page] Auth state changed:", {
      isAuthenticated,
      hasToken: !!token,
      loading,
    });

    if (isAuthenticated && token) {
      console.log("✅ [Login Page] Authenticated successfully, should navigate to /");
    }
  }, [isAuthenticated, token, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log("🔘 [Login Page] Submit button clicked");
      console.log("📝 [Login Page] Form data:", { email: form.email, passwordLength: form.password.length });
      
      const result = await dispatch(
        loginUser({ username: form.email, password: form.password })
      ).unwrap();
      
      console.log("✅ [Login Page] Login unwrapped successfully");
      console.log("📊 [Login Page] Result:", result);
      
      toast.success("Welcome back!");
      console.log("🚀 [Login Page] Navigating to dashboard...");
      navigate("/");
      console.log("✅ [Login Page] Navigation complete");
    } catch (err: any) {
      console.error("❌ [Login Page] Login failed:", err);
      toast.error(err || "Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(#C9A84C 1px, transparent 1px), linear-gradient(90deg, #C9A84C 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Card */}
      <div className="relative w-full max-w-sm mx-4 animate-fade-in">
        <div className="card p-8">
          {/* Gold top line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gold-gradient rounded-t-xl" />

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gold-gradient flex items-center justify-center shadow-gold mb-4">
              <Building2 size={26} className="text-dark-900" />
            </div>
            <h1 className="font-heading font-bold text-2xl gold-text">
              Royal Builder
            </h1>
            <p className="text-xs text-gray-500 mt-1 tracking-widest uppercase">
              Management System
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
                />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="input-field pl-9"
                  placeholder="admin@royalbuilder.ae"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
                />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  className="input-field pl-9 pr-9"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 transition-colors"
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-2.5 mt-2 text-sm font-semibold shadow-gold transition-all hover:shadow-gold-lg disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs text-gray-600 mt-6">
            © {new Date().getFullYear()} The Royal Builder General Contracting L.L.C
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
