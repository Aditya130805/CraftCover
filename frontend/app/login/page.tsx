"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Icons
const SparklesIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const ArrowLeftIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const SunIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const MoonIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
  </svg>
);

const LoadingSpinner = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

export default function LoginPage() {
  const router = useRouter();
  const [theme, setTheme] = useState("light");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");

    // Redirect if already logged in (check both token and user)
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      // Validate the token by calling the API
      fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        if (res.ok) {
          router.push("/generate");
        } else {
          // Invalid token, clear it
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      }).catch(() => {
        // Network error, keep user on login page
      });
    }
  }, [router]);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Invalid credentials");
      }

      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/generate");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Side - Form */}
      <div
        className="relative flex items-center justify-center p-6 md:p-8 lg:p-16 min-h-screen"
        style={{ background: "var(--bg-primary)" }}
      >
{/* Theme toggle hidden */}

        {/* Back Button */}
        <Link
          href="/"
          className="absolute top-4 md:top-6 left-4 md:left-6 inline-flex items-center gap-2 text-sm transition-colors hover:opacity-70"
          style={{ color: "var(--text-muted)" }}
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          {/* Logo */}
          <Link href="/" className="inline-flex items-center gap-2 mb-8 md:mb-12">
            <Image
              src="/logo.png"
              alt="CraftCover Logo"
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>CraftCover</span>
          </Link>

          {/* Title */}
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-serif mb-2" style={{ color: "var(--text-primary)" }}>
              Welcome back
            </h1>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Sign in to continue
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{
                  background: "var(--error-soft)",
                  color: "var(--error)",
                }}
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-primary)",
                }}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-primary)",
                }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: "var(--accent-primary)" }}
            >
              {loading ? <LoadingSpinner className="w-4 h-4" /> : "Sign in"}
            </button>

            <p className="text-center text-sm" style={{ color: "var(--text-muted)" }}>
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-medium" style={{ color: "var(--text-primary)" }}>
                Sign up
              </Link>
            </p>
          </form>
        </motion.div>
      </div>

      {/* Right Side - Visual */}
      <div className="hidden lg:flex relative items-center justify-center p-16 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f1419 100%)" }}
      >
        {/* Animated gradient orbs */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full blur-[120px] animate-pulse" style={{ background: "rgba(37, 99, 235, 0.15)" }} />
        <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full blur-[100px] animate-pulse" style={{ background: "rgba(59, 130, 246, 0.1)", animationDelay: "1s" }} />
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "50px 50px"
        }} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 text-center max-w-md"
        >
          <h2 className="text-5xl lg:text-6xl font-semibold text-white mb-5 leading-tight">
            Your career,
            <br />
            <span className="italic" style={{ color: "var(--accent-primary)" }}>beautifully</span> written.
          </h2>
          <p className="text-base text-zinc-400 mb-10 leading-relaxed">
            AI-powered cover letters that get you noticed.
          </p>

          {/* Stats */}
          <div className="inline-flex items-center gap-6 px-7 py-5 rounded-2xl border backdrop-blur-sm"
            style={{ 
              borderColor: "rgba(255, 255, 255, 0.1)",
              background: "rgba(255, 255, 255, 0.05)"
            }}
          >
            <div className="text-center">
              <div className="text-2xl font-semibold text-white">10k+</div>
              <div className="text-sm text-zinc-500">Users</div>
            </div>
            <div className="w-px h-10" style={{ background: "rgba(255, 255, 255, 0.1)" }} />
            <div className="text-center">
              <div className="text-2xl font-semibold text-white">100%</div>
              <div className="text-sm text-zinc-500">Success</div>
            </div>
            <div className="w-px h-10" style={{ background: "rgba(255, 255, 255, 0.1)" }} />
            <div className="text-center">
              <div className="text-2xl font-semibold text-white">30s</div>
              <div className="text-sm text-zinc-500">Avg time</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
