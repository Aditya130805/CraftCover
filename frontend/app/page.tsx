"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

// Icons
const SparklesIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const ArrowRightIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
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

export default function LandingPage() {
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.documentElement.setAttribute("data-theme", "dark");
    
    // Check if user is logged in
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  if (!mounted) return null;

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden noise"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* Subtle gradient orbs */}
      <div 
        className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-3xl opacity-30"
        style={{ background: "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)" }}
      />
      <div 
        className="absolute bottom-[-30%] left-[-10%] w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)" }}
      />

      {/* Minimal Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="relative z-10 px-4 md:px-6 py-4 md:py-5"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 md:gap-2.5">
            <Image
              src="/logo.png"
              alt="CraftCover Logo"
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span className="font-semibold text-base md:text-lg" style={{ color: "var(--text-primary)" }}>
              CraftCover
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-1.5 md:gap-2">
{/* Theme toggle hidden */}
            
            {isLoggedIn ? (
              <Link
                href="/generate"
                className="px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded-full transition-all hover:opacity-90"
                style={{
                  background: "var(--text-primary)",
                  color: "var(--bg-primary)",
                }}
              >
                Go to app
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 md:px-4 py-2 text-xs md:text-sm font-medium transition-colors"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Log in
                </Link>
                
                <Link
                  href="/signup"
                  className="px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded-full transition-all hover:opacity-90"
                  style={{
                    background: "var(--text-primary)",
                    color: "var(--bg-primary)",
                  }}
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Hero Content - Centered */}
      <main className="flex-1 flex items-center justify-center px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Small badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8"
            style={{
              background: "var(--accent-soft)",
              color: "var(--accent-primary)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--accent-primary)" }} />
            AI-powered writing
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold leading-[1.1] tracking-tight mb-4 md:mb-6"
            style={{ color: "var(--text-primary)", fontWeight: 600 }}
          >
            Cover letters that <span className="italic" style={{ color: "var(--accent-primary)" }}>actually</span> get read
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-base sm:text-lg md:text-xl mb-8 md:mb-10 max-w-xl mx-auto px-4"
            style={{ color: "var(--text-secondary)" }}
          >
            Stop spending hours writing. Generate tailored, professional cover letters in seconds with AI.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link
              href="/generate"
              className="group inline-flex items-center gap-2 px-6 py-3.5 text-base font-medium text-white rounded-full transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: "var(--accent-primary)",
              }}
            >
              Start writing for free
              <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            
            <span className="text-sm" style={{ color: "var(--text-muted)" }}>
              Free forever!
            </span>
          </motion.div>

          {/* Social proof - minimal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-12 md:mt-16 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8"
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {["#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8"].map((color, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-[10px] font-semibold text-white"
                    style={{ background: color, borderColor: "var(--bg-primary)" }}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>10,000+</span> happy users
              </p>
            </div>

            <div className="hidden sm:block w-px h-6" style={{ background: "var(--border-color)" }} />

            <div className="hidden sm:flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i} className="w-4 h-4" fill="#facc15" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="text-sm ml-1" style={{ color: "var(--text-muted)" }}>4.9/5</span>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Minimal footer line */}
      <footer className="relative z-10 px-4 md:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            © 2025 CraftCover
          </p>
          <span className="hidden sm:inline" style={{ color: "var(--border-color)" }}>·</span>
          <a 
            href="https://www.linkedin.com/in/aditya130805" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs flex items-center gap-1.5 transition-colors hover:opacity-80"
            style={{ color: "var(--text-muted)" }}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            Built by Aditya
          </a>
          <span className="hidden sm:inline" style={{ color: "var(--border-color)" }}>·</span>
          <a 
            href="mailto:aditya130805@gmail.com"
            className="text-xs flex items-center gap-1.5 transition-colors hover:opacity-80"
            style={{ color: "var(--text-muted)" }}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            aditya130805@gmail.com
          </a>
        </div>
      </footer>
    </div>
  );
}
