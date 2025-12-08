"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import jsPDF from "jspdf";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface UserProfile {
  full_name: string;
  email: string;
  phone: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
}

interface AuthUser {
  id: number;
  name: string;
  email: string;
}

// Icons
const UserIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const DocumentIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" style={style}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const SparklesIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" style={style}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const UploadIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const HomeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const CopyIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const DownloadIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const CheckIcon = ({ className = "w-5 h-5", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" style={style}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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

const NotesIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const LogoutIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const ChevronUpIcon = ({ className = "w-4 h-4", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" style={style}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
);

const LoadingSpinner = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const MenuIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const XIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// Helper to get auth headers
const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Theme Toggle Component
const ThemeToggle = ({ theme, setTheme }: { theme: string; setTheme: (theme: string) => void }) => (
  <button
    onClick={() => {
      const newTheme = theme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
    }}
    className="relative flex items-center justify-center w-9 h-9 rounded-lg transition-all"
    style={{
      background: 'var(--bg-tertiary)',
      color: 'var(--text-secondary)'
    }}
    aria-label="Toggle theme"
  >
    <div className="relative w-4 h-4">
      <SunIcon className={`w-4 h-4 absolute inset-0 transition-all duration-300 ${theme === 'dark' ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'}`} />
      <MoonIcon className={`w-4 h-4 absolute inset-0 transition-all duration-300 ${theme === 'dark' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-0'}`} />
    </div>
  </button>
);

// UI Components
const NavLink = ({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all"
    style={{
      background: active ? 'var(--accent-soft)' : 'transparent',
      color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
    }}
  >
    {icon}
    {label}
  </button>
);

const Card = ({ children, className = "", title, action, icon }: { children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode; icon?: React.ReactNode }) => (
  <div 
    className={`rounded-xl overflow-hidden ${className}`}
    style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border-color)',
    }}
  >
    {title && (
      <div 
        className="px-4 py-3 flex justify-between items-center"
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-tertiary)',
        }}
      >
        <h3 className="font-medium text-sm flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          {icon && <span style={{ color: 'var(--accent-primary)' }}>{icon}</span>}
          {title}
        </h3>
        {action}
      </div>
    )}
    <div className="p-4">{children}</div>
  </div>
);

const Button = ({ 
  children, 
  onClick, 
  disabled, 
  variant = "primary", 
  className = "",
  icon
}: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  disabled?: boolean; 
  variant?: "primary" | "secondary" | "ghost"; 
  className?: string;
  icon?: React.ReactNode;
}) => {
  const baseStyles = "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed";
  
  const getStyles = () => {
    if (variant === "primary") {
      return {
        background: 'var(--accent-primary)',
        color: 'white',
      };
    }
    if (variant === "secondary") {
      return {
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        color: 'var(--text-primary)',
      };
    }
    return {
      background: 'transparent',
      color: 'var(--text-secondary)',
    };
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      className={`${baseStyles} ${className} hover:opacity-90`}
      style={getStyles()}
    >
      {icon}
      {children}
    </button>
  );
};

const Input = ({ 
  label, 
  type = "text", 
  value, 
  onChange, 
  placeholder, 
  required,
  prefix
}: { 
  label: string; 
  type?: string; 
  value: string; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; 
  placeholder?: string; 
  required?: boolean;
  prefix?: string;
}) => (
  <div className="space-y-1.5">
    <label 
      className="block text-xs font-medium"
      style={{ color: 'var(--text-muted)' }}
    >
      {label} {required && <span style={{ color: 'var(--accent-primary)' }}>*</span>}
    </label>
    <div className="relative flex rounded-lg overflow-hidden" style={{ border: '1px solid var(--border-color)' }}>
      {prefix && (
        <span 
          className="inline-flex items-center px-3 text-sm select-none whitespace-nowrap"
          style={{ 
            background: 'var(--bg-tertiary)',
            color: 'var(--text-muted)',
            borderRight: '1px solid var(--border-color)'
          }}
        >
          {prefix}
        </span>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="block w-full px-3 py-2.5 text-sm outline-none"
        style={{
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  </div>
);

const FileUpload = ({ 
  label, 
  onChange, 
  accept = ".pdf",
  status,
  onRemove
}: { 
  label: string; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; 
  accept?: string;
  status?: string;
  onRemove?: () => void;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      <div 
        onClick={() => !status && fileInputRef.current?.click()}
        className="group relative flex flex-col items-center justify-center w-full h-24 rounded-lg transition-all"
        style={{
          border: `2px dashed ${status ? 'var(--accent-primary)' : 'var(--border-color)'}`,
          background: status ? 'var(--accent-soft)' : 'var(--bg-tertiary)',
          cursor: status ? 'default' : 'pointer',
        }}
      >
        <input 
          ref={fileInputRef} 
          type="file" 
          className="hidden" 
          accept={accept} 
          onChange={onChange} 
        />
        <div className="flex flex-col items-center gap-1.5 transition-all group-hover:scale-105">
          {status ? (
            <>
              <div 
                className="p-1.5 rounded-full"
                style={{ background: 'var(--accent-primary)', color: 'white' }}
              >
                <CheckIcon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>{status}</span>
            </>
          ) : (
            <>
              <div 
                className="p-2 rounded-full"
                style={{ background: 'var(--bg-secondary)', color: 'var(--accent-primary)' }}
              >
                <UploadIcon className="w-4 h-4" />
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
            </>
          )}
        </div>
      </div>
      {status && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute -top-2 -right-2 p-1 rounded-full transition-colors hover:bg-red-100"
          style={{ 
            background: 'var(--error-soft)',
            color: 'var(--error)'
          }}
          title="Remove"
        >
          <XIcon className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

const ModeToggle = ({ mode, setMode, options }: { mode: string; setMode: (mode: string) => void; options: { value: string; label: string }[] }) => (
  <div 
    className="flex rounded-md p-0.5"
    style={{ background: 'var(--bg-tertiary)' }}
  >
    {options.map((option) => (
      <button
        key={option.value}
        onClick={() => setMode(option.value)}
        className="px-2.5 py-1 text-xs font-medium rounded transition-all"
        style={{
          background: mode === option.value ? 'var(--bg-secondary)' : 'transparent',
          color: mode === option.value ? 'var(--accent-primary)' : 'var(--text-muted)',
        }}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default function GeneratePage() {
  const router = useRouter();
  const [theme, setTheme] = useState('light');
  const [activeTab, setActiveTab] = useState<"create" | "profile">("create");
  const [idealCoverLetter, setIdealCoverLetter] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [extraNotes, setExtraNotes] = useState("");
  const [generatedCoverLetter, setGeneratedCoverLetter] = useState("");
  const [editableCoverLetter, setEditableCoverLetter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pdfFilename, setPdfFilename] = useState("");
  
  // Save filename to database when it changes (debounced)
  useEffect(() => {
    if (!pdfFilename) return;
    
    const timeoutId = setTimeout(async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        
        await fetch(`${API_BASE}/user-profile/pdf-filename`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ pdf_filename: pdfFilename }),
        });
      } catch (error) {
        console.error("Failed to save PDF filename:", error);
      }
    }, 1000); // Debounce: save 1 second after user stops typing
    
    return () => clearTimeout(timeoutId);
  }, [pdfFilename]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingResume, setIsSavingResume] = useState(false);
  const [message, setMessage] = useState("");
  const [inputMode, setInputMode] = useState<"text" | "pdf">("pdf");
  const [resumeInputMode, setResumeInputMode] = useState<"text" | "pdf">("pdf");
  const [resume, setResume] = useState("");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    full_name: "",
    email: "",
    phone: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
  });

  // Initialize theme and check auth
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');

    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
      return;
    }
    
    try {
      const user = JSON.parse(userStr);
      setAuthUser(user);
    } catch {
      router.push('/login');
    }
  }, [router]);

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const updateProfile = (field: keyof UserProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleUnauthorized = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const saveProfile = async () => {
    if (!profile.full_name.trim()) {
      showMessage("Please enter your full name");
      return;
    }
    setIsSavingProfile(true);
    try {
      const profileToSend = {
        ...profile,
        linkedin_url: profile.linkedin_url ? `linkedin.com/in/${profile.linkedin_url}` : "",
        github_url: profile.github_url ? `github.com/${profile.github_url}` : "",
        portfolio_url: profile.portfolio_url ? `https://${profile.portfolio_url}` : "",
      };
      const res = await fetch(`${API_BASE}/user-profile`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify(profileToSend),
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error("Failed to save profile");
      showMessage("Profile saved successfully!");
    } catch {
      showMessage("Error saving profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const saveIdealCoverLetterText = async () => {
    if (!idealCoverLetter.trim()) return;
    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE}/ideal-cover-letter/text`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify({ content: idealCoverLetter }),
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error("Failed to save");
      showMessage("Cover letter template saved!");
    } catch {
      showMessage("Error saving cover letter");
    } finally {
      setIsSaving(false);
    }
  };

  const saveResumeText = async () => {
    if (!resume.trim()) return;
    setIsSavingResume(true);
    try {
      const res = await fetch(`${API_BASE}/resume/text`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify({ content: resume }),
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error("Failed to save");
      showMessage("Resume text saved!");
    } catch {
      showMessage("Error saving resume");
    } finally {
      setIsSavingResume(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'resume' | 'cover-letter') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isResume = type === 'resume';
    const setSaving = isResume ? setIsSavingResume : setIsSaving;
    const setContent = isResume ? setResume : setIdealCoverLetter;
    const endpoint = isResume ? '/resume/pdf' : '/ideal-cover-letter/pdf';

    setSaving(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error("Failed to upload");
      const data = await res.json();
      setContent(data.content);
      showMessage(`${isResume ? 'Resume' : 'Cover letter'} uploaded successfully!`);
    } catch {
      showMessage(`Error uploading ${isResume ? 'resume' : 'PDF'}`);
    } finally {
      setSaving(false);
      e.target.value = "";
    }
  };

  const handleRemoveResume = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/resume/text`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ content: "" }),
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error("Failed to remove");
      setResume("");
      showMessage("Resume removed successfully!");
    } catch {
      showMessage("Error removing resume");
    }
  };

  const handleRemoveCoverLetter = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/ideal-cover-letter/text`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ content: "" }),
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error("Failed to remove");
      setIdealCoverLetter("");
      showMessage("Cover letter removed successfully!");
    } catch {
      showMessage("Error removing cover letter");
    }
  };

  const generateCoverLetter = async () => {
    if (!jobDescription.trim()) {
      showMessage("Please enter a job description");
      return;
    }
    setIsLoading(true);
      setGeneratedCoverLetter("");
      setEditableCoverLetter("");
    try {
      const res = await fetch(`${API_BASE}/generate-cover-letter`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify({ 
          job_description: jobDescription,
          extra_notes: extraNotes 
        }),
      });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Failed to generate");
      }
      const data = await res.json();
      setGeneratedCoverLetter(data.cover_letter);
      setEditableCoverLetter(data.cover_letter); // Initialize editable version
      
      // Set default filename when cover letter is generated (only if no filename is set)
      if (!pdfFilename) {
        const date = new Date().toISOString().split('T')[0];
        const defaultFilename = profile.full_name 
          ? `${profile.full_name.replace(/\s+/g, ' ')} Cover Letter`
          : `cover-letter-${date}`;
        setPdfFilename(defaultFilename);
      }
      
      showMessage("Cover letter generated!");
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Error generating cover letter");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadPDF = (customFilename?: string) => {
    const textToUse = editableCoverLetter || generatedCoverLetter;
    if (!textToUse) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Set margins (top margin increased, others remain 15)
    const topMargin = 20;
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - (margin * 2);
    let yPosition = topMargin;

    // Helper function to format phone number
    const formatPhone = (phone: string): string => {
      // Remove all non-digit characters
      const digits = phone.replace(/\D/g, '');
      if (digits.length === 10) {
        return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      }
      return phone; // Return original if not 10 digits
    };

    // Helper function to extract username from URL
    const extractUsername = (url: string, platform: 'linkedin' | 'github'): string => {
      if (!url) return '';
      // Remove protocol and www
      let cleanUrl = url.replace(/^https?:\/\/(www\.)?/i, '');
      // Extract username part
      if (platform === 'linkedin') {
        const match = cleanUrl.match(/linkedin\.com\/in\/([^\/\?]+)/i) || cleanUrl.match(/^([^\/\?]+)$/);
        return match ? match[1] : cleanUrl;
      } else {
        const match = cleanUrl.match(/github\.com\/([^\/\?]+)/i) || cleanUrl.match(/^([^\/\?]+)$/);
        return match ? match[1] : cleanUrl;
      }
    };

    // Add user name as title (centered)
    if (profile.full_name) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      const nameWidth = doc.getTextWidth(profile.full_name);
      doc.text(profile.full_name, (pageWidth - nameWidth) / 2, yPosition);
      yPosition += 8;
    }

    // Add contact information in one line (centered, smaller font to fit)
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10); // Reduced font size to fit in one line
    
    // Build contact parts with phone number last
    const contactParts: Array<{ text: string; url?: string }> = [];
    
    if (profile.email) {
      contactParts.push({ text: profile.email, url: `mailto:${profile.email}` });
    }
    if (profile.linkedin_url) {
      const username = extractUsername(profile.linkedin_url, 'linkedin');
      const linkedinUrl = profile.linkedin_url.startsWith('http') ? profile.linkedin_url : `https://linkedin.com/in/${username}`;
      contactParts.push({ text: `linkedin.com/in/${username}`, url: linkedinUrl });
    }
    if (profile.github_url) {
      const username = extractUsername(profile.github_url, 'github');
      const githubUrl = profile.github_url.startsWith('http') ? profile.github_url : `https://github.com/${username}`;
      contactParts.push({ text: `github.com/${username}`, url: githubUrl });
    }
    if (profile.portfolio_url) {
      // Clean portfolio URL
      let portfolio = profile.portfolio_url.replace(/^https?:\/\/(www\.)?/i, '');
      const portfolioUrl = profile.portfolio_url.startsWith('http') ? profile.portfolio_url : `https://${portfolio}`;
      contactParts.push({ text: portfolio, url: portfolioUrl });
    }
    // Phone number last
    if (profile.phone) {
      contactParts.push({ text: formatPhone(profile.phone) });
    }
    
    // Build contact line text for width calculation
    const contactLineText = contactParts.map(p => p.text).join(' • ');
    
    if (contactLineText) {
      const contactWidth = doc.getTextWidth(contactLineText);
      const startX = (pageWidth - contactWidth) / 2;
      let currentX = startX;
      
      // If contact line is still too long, try even smaller font
      if (contactWidth > maxWidth) {
        doc.setFontSize(9);
        const contactWidth2 = doc.getTextWidth(contactLineText);
        if (contactWidth2 > maxWidth) {
          // Split into two lines if still too long
          const midPoint = Math.floor(contactParts.length / 2);
          const line1Parts = contactParts.slice(0, midPoint);
          const line2Parts = contactParts.slice(midPoint);
          const line1Text = line1Parts.map(p => p.text).join(' • ');
          const line2Text = line2Parts.map(p => p.text).join(' • ');
          const line1Width = doc.getTextWidth(line1Text);
          const line2Width = doc.getTextWidth(line2Text);
          const line1StartX = (pageWidth - line1Width) / 2;
          let line1X = line1StartX;
          
          // Draw first line with links
          line1Parts.forEach((part, idx) => {
            const partWidth = doc.getTextWidth(part.text);
            if (part.url) {
              // Blue color for links
              doc.setTextColor(0, 0, 255);
              doc.text(part.text, line1X, yPosition);
              // Add underline
              doc.setDrawColor(0, 0, 255);
              doc.line(line1X, yPosition + 1, line1X + partWidth, yPosition + 1);
              // Add link
              doc.link(line1X, yPosition - 4, partWidth, 5, { url: part.url });
              // Reset color
              doc.setTextColor(0, 0, 0);
            } else {
              doc.text(part.text, line1X, yPosition);
            }
            line1X += partWidth;
            if (idx < line1Parts.length - 1) {
              const separatorWidth = doc.getTextWidth(' • ');
              doc.text(' • ', line1X, yPosition);
              line1X += separatorWidth;
            }
          });
          
          yPosition += 5;
          const line2StartX = (pageWidth - line2Width) / 2;
          let line2X = line2StartX;
          
          // Draw second line with links
          line2Parts.forEach((part, idx) => {
            const partWidth = doc.getTextWidth(part.text);
            if (part.url) {
              // Blue color for links
              doc.setTextColor(0, 0, 255);
              doc.text(part.text, line2X, yPosition);
              // Add underline
              doc.setDrawColor(0, 0, 255);
              doc.line(line2X, yPosition + 1, line2X + partWidth, yPosition + 1);
              // Add link
              doc.link(line2X, yPosition - 4, partWidth, 5, { url: part.url });
              // Reset color
              doc.setTextColor(0, 0, 0);
            } else {
              doc.text(part.text, line2X, yPosition);
            }
            line2X += partWidth;
            if (idx < line2Parts.length - 1) {
              const separatorWidth = doc.getTextWidth(' • ');
              doc.text(' • ', line2X, yPosition);
              line2X += separatorWidth;
            }
          });
          yPosition += 4;
        } else {
          // Single line with smaller font
          let currentX2 = (pageWidth - contactWidth2) / 2;
          contactParts.forEach((part, idx) => {
            const partWidth = doc.getTextWidth(part.text);
            if (part.url) {
              // Blue color for links
              doc.setTextColor(0, 0, 255);
              doc.text(part.text, currentX2, yPosition);
              // Add underline
              doc.setDrawColor(0, 0, 255);
              doc.line(currentX2, yPosition + 1, currentX2 + partWidth, yPosition + 1);
              // Add link
              doc.link(currentX2, yPosition - 4, partWidth, 5, { url: part.url });
              // Reset color
              doc.setTextColor(0, 0, 0);
            } else {
              doc.text(part.text, currentX2, yPosition);
            }
            currentX2 += partWidth;
            if (idx < contactParts.length - 1) {
              const separatorWidth = doc.getTextWidth(' • ');
              doc.text(' • ', currentX2, yPosition);
              currentX2 += separatorWidth;
            }
          });
          yPosition += 5;
        }
      } else {
        // Single line with normal font - draw each part with links
        contactParts.forEach((part, idx) => {
          const partWidth = doc.getTextWidth(part.text);
          if (part.url) {
            // Blue color for links
            doc.setTextColor(0, 0, 255);
            doc.text(part.text, currentX, yPosition);
            // Add underline
            doc.setDrawColor(0, 0, 255);
            doc.line(currentX, yPosition + 1, currentX + partWidth, yPosition + 1);
            // Add link
            doc.link(currentX, yPosition - 4, partWidth, 5, { url: part.url });
            // Reset color
            doc.setTextColor(0, 0, 0);
          } else {
            doc.text(part.text, currentX, yPosition);
          }
          currentX += partWidth;
          if (idx < contactParts.length - 1) {
            const separatorWidth = doc.getTextWidth(' • ');
            doc.text(' • ', currentX, yPosition);
            currentX += separatorWidth;
          }
        });
        yPosition += 5;
      }
    }

    // Add horizontal line after contact info
    yPosition += 2;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 8;

    // Add date (left-aligned)
    const today = new Date();
    const dateStr = today.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.setFontSize(10);
    doc.text(dateStr, margin, yPosition);
    yPosition += 10;

    // Set font for cover letter body
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lineHeight = 6;
    const paragraphSpacing = 4;

    // Process the cover letter text, preserving paragraph structure
    const paragraphs = textToUse.split(/\n\s*\n/).filter(p => p.trim());
    
    paragraphs.forEach((paragraph, index) => {
      // Add spacing before paragraph (except first)
      if (index > 0) {
        yPosition += paragraphSpacing;
      }

      // Split paragraph into lines that fit the page width
      const lines = doc.splitTextToSize(paragraph.trim(), maxWidth);

      lines.forEach((line: string) => {
        // Check if we need a new page
        if (yPosition + lineHeight > pageHeight - margin) {
          doc.addPage();
          yPosition = topMargin;
        }
        
        doc.text(line, margin, yPosition, {
          maxWidth: maxWidth,
          align: 'left'
        });
        
        yPosition += lineHeight;
      });
    });

    // Generate filename - use custom filename if provided, otherwise use default
    let filename: string;
    if (customFilename) {
      // Sanitize filename - remove invalid characters
      let sanitized = customFilename.trim()
        .replace(/[<>:"/\\|?*]/g, '') // Remove invalid filename characters
        .replace(/\s+/g, ' '); // Normalize whitespace
      
      // Ensure filename ends with .pdf
      filename = sanitized.endsWith('.pdf') ? sanitized : `${sanitized}.pdf`;
      
      // Fallback if filename is empty after sanitization
      if (!filename || filename === '.pdf') {
        const date = new Date().toISOString().split('T')[0];
        filename = `cover-letter-${date}.pdf`;
      }
    } else {
      const date = new Date().toISOString().split('T')[0];
      filename = profile.full_name 
        ? `${profile.full_name.replace(/\s+/g, ' ')} Cover Letter.pdf`
        : `cover-letter-${date}.pdf`;
    }

    // Save the PDF
    doc.save(filename);
    showMessage("PDF downloaded!");
  };


  // Load initial data - only runs after authUser is set
  useEffect(() => {
    if (!authUser) return; // Wait for auth check to complete
    
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [profileRes, letterRes, resumeRes] = await Promise.all([
          fetch(`${API_BASE}/user-profile`, { headers }),
          fetch(`${API_BASE}/ideal-cover-letter`, { headers }),
          fetch(`${API_BASE}/resume`, { headers })
        ]);
        
        // If any request returns 401, clear auth and redirect to login
        if (profileRes.status === 401 || letterRes.status === 401 || resumeRes.status === 401) {
          handleUnauthorized();
          return;
        }
        
        if (profileRes.ok) {
          const data = await profileRes.json();
          setProfile({
            ...data,
            linkedin_url: (data.linkedin_url || '').replace('linkedin.com/in/', ''),
            github_url: (data.github_url || '').replace('github.com/', ''),
            portfolio_url: (data.portfolio_url || '').replace('https://', '')
          });
          
          // Load saved PDF filename from database, or set default
          if (data.pdf_filename) {
            setPdfFilename(data.pdf_filename);
          } else if (data.full_name) {
            const defaultFilename = `${data.full_name.replace(/\s+/g, ' ')} Cover Letter`;
            setPdfFilename(defaultFilename);
          }
        }
        if (letterRes.ok) {
          const data = await letterRes.json();
          if (data.content) setIdealCoverLetter(data.content);
        }
        if (resumeRes.ok) {
          const data = await resumeRes.json();
          if (data.content) setResume(data.content);
        }
      } catch (e) {
        console.error("Failed to load initial data");
      }
    };
    fetchData();
  }, [authUser]);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClick = () => setUserMenuOpen(false);
    if (userMenuOpen) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [userMenuOpen]);

  if (!authUser) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <LoadingSpinner className="w-6 h-6" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen font-sans"
      style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Toast Notification */}
      {message && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
          <div 
            className="glass px-4 py-2 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2"
            style={{ color: 'var(--text-primary)' }}
          >
            <CheckIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            {message}
          </div>
        </div>
      )}

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`w-60 flex flex-col shrink-0 fixed left-0 top-0 bottom-0 z-50 transition-transform duration-300 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ 
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-color)'
        }}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-6">
            <Link href="/" className="flex items-center gap-2">
              <div 
                className="p-1.5 rounded-lg"
                style={{ background: 'var(--accent-primary)' }}
              >
                <SparklesIcon className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>CoverCraft</span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <XIcon className="w-5 h-5" />
            </button>
{/* Theme toggle hidden */}
          </div>

          <nav className="space-y-1">
            <NavLink 
              icon={<HomeIcon className="w-4 h-4" />} 
              label="Generate" 
              active={activeTab === "create"} 
              onClick={() => {
                setActiveTab("create");
                setMobileMenuOpen(false);
              }} 
            />
            <NavLink 
              icon={<UserIcon className="w-4 h-4" />} 
              label="My Profile" 
              active={activeTab === "profile"} 
              onClick={() => {
                setActiveTab("profile");
                setMobileMenuOpen(false);
              }} 
            />
          </nav>
        </div>

        {/* User Menu */}
        <div 
          className="mt-auto p-4 relative"
          style={{ borderTop: '1px solid var(--border-color)' }}
        >
          {/* Dropdown Menu */}
          {userMenuOpen && (
            <div 
              className="absolute bottom-full left-4 right-4 mb-2 py-1 rounded-lg shadow-lg overflow-hidden"
              style={{ 
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)'
              }}
            >
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-[var(--bg-tertiary)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <LogoutIcon className="w-4 h-4" />
                Log out
              </button>
            </div>
          )}

          <button 
            onClick={(e) => {
              e.stopPropagation();
              setUserMenuOpen(!userMenuOpen);
            }}
            className="w-full flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-[var(--bg-tertiary)]"
          >
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
              style={{ background: 'var(--accent-primary)' }}
            >
              {authUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                {authUser.name}
              </p>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {authUser.email}
              </p>
            </div>
            <ChevronUpIcon 
              className={`w-4 h-4 transition-transform ${userMenuOpen ? '' : 'rotate-180'}`}
              style={{ color: 'var(--text-muted)' }}
            />
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-30 px-4 py-3 flex items-center justify-between"
        style={{ 
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
          style={{ color: 'var(--text-primary)' }}
        >
          <MenuIcon className="w-5 h-5" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <div 
            className="p-1.5 rounded-lg"
            style={{ background: 'var(--accent-primary)' }}
          >
            <SparklesIcon className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>CoverCraft</span>
        </Link>
        <div className="w-9" /> {/* Spacer for centering */}
      </header>

      {/* Main Content */}
      <main className="flex-1 md:ml-60 overflow-y-auto min-h-screen pt-16 md:pt-0">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
          
          {activeTab === "profile" && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Profile Header */}
              <div 
                className="rounded-xl p-4 md:p-6 flex items-center gap-4 md:gap-6"
                style={{ 
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div 
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-2xl md:text-3xl font-semibold text-white shrink-0"
                  style={{ background: 'var(--accent-primary)' }}
                >
                  {profile.full_name ? profile.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl md:text-2xl font-semibold mb-1 truncate" style={{ color: 'var(--text-primary)' }}>
                    {profile.full_name || 'Your Profile'}
                  </h1>
                  <p className="text-sm truncate" style={{ color: 'var(--text-muted)' }}>
                    {profile.email || 'Add your information below'}
                  </p>
                  {/* Profile Completion */}
                  <div className="flex items-center gap-2 md:gap-3 mt-3">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ 
                          background: 'var(--accent-primary)',
                          width: `${Math.round(([profile.full_name, profile.email, profile.phone, profile.linkedin_url, profile.github_url, profile.portfolio_url].filter(Boolean).length / 6) * 100)}%`
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                      {[profile.full_name, profile.email, profile.phone, profile.linkedin_url, profile.github_url, profile.portfolio_url].filter(Boolean).length}/6 fields
                    </span>
                  </div>
                </div>
              </div>

              {/* Two Column Layout */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Personal Information */}
                <Card title="Personal Information" icon={<UserIcon className="w-4 h-4" />}>
                  <div className="grid gap-4">
                    <Input label="Full Name" value={profile.full_name} onChange={(e) => updateProfile("full_name", e.target.value)} placeholder="Jane Doe" required />
                    <Input label="Email" type="email" value={profile.email} onChange={(e) => updateProfile("email", e.target.value)} placeholder="jane@example.com" />
                    <Input label="Phone" type="tel" value={profile.phone} onChange={(e) => updateProfile("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
                  </div>
                </Card>

                {/* Professional Links */}
                <Card title="Professional Links" icon={<DocumentIcon className="w-4 h-4" />}>
                  <div className="grid gap-4">
                    <Input label="LinkedIn" value={profile.linkedin_url} onChange={(e) => updateProfile("linkedin_url", e.target.value)} placeholder="username" prefix="linkedin.com/in/" />
                    <Input label="GitHub" value={profile.github_url} onChange={(e) => updateProfile("github_url", e.target.value)} placeholder="username" prefix="github.com/" />
                    <Input label="Portfolio" value={profile.portfolio_url} onChange={(e) => updateProfile("portfolio_url", e.target.value)} placeholder="yoursite.com" prefix="https://" />
                  </div>
                </Card>
              </div>

              {/* Save Button */}
              <div 
                className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-0 p-4 rounded-xl"
                style={{ 
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <p className="text-sm flex-1" style={{ color: 'var(--text-muted)' }}>
                  This info will be included in your generated cover letters.
                </p>
                <Button onClick={saveProfile} disabled={isSavingProfile} className="w-full md:w-auto">
                  {isSavingProfile ? <LoadingSpinner className="w-4 h-4" /> : "Save Changes"}
                </Button>
              </div>
            </motion.div>
          )}

          {activeTab === "create" && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-xl md:text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Generate Cover Letter</h1>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>AI-powered, tailored to the job.</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-5">
                {/* Left Column - Inputs */}
                <div className="lg:col-span-5 space-y-4">
                  <Card 
                    title="Resume" 
                    icon={<DocumentIcon className="w-4 h-4" />}
                    action={
                      <ModeToggle
                        mode={resumeInputMode}
                        setMode={(m) => setResumeInputMode(m as "text" | "pdf")}
                        options={[
                          { value: 'pdf', label: 'PDF' },
                          { value: 'text', label: 'Text' }
                        ]}
                      />
                    }
                  >
                    {resumeInputMode === 'pdf' ? (
                      <FileUpload 
                        label="Upload Resume PDF" 
                        onChange={(e) => handleFileUpload(e, 'resume')} 
                        status={resume ? "Uploaded" : undefined}
                        onRemove={handleRemoveResume}
                      />
                    ) : (
                      <div className="space-y-2">
                        <div className="relative">
                          <textarea 
                            value={resume} 
                            onChange={(e) => setResume(e.target.value)} 
                            placeholder="Paste your resume text..." 
                            className="w-full h-28 p-3 text-sm rounded-lg resize-none outline-none pr-10"
                            style={{
                              background: 'var(--bg-tertiary)',
                              border: '1px solid var(--border-color)',
                              color: 'var(--text-primary)',
                            }}
                          />
                          {resume && (
                            <button
                              onClick={handleRemoveResume}
                              className="absolute top-2 right-2 p-1.5 rounded-full transition-colors hover:bg-red-100"
                              style={{ 
                                background: 'var(--error-soft)',
                                color: 'var(--error)'
                              }}
                              title="Remove resume"
                            >
                              <XIcon className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <Button variant="secondary" onClick={saveResumeText} disabled={isSavingResume} className="w-full">Save</Button>
                      </div>
                    )}
                  </Card>

                  <Card 
                    title="Example Cover Letter (Recommended)" 
                    icon={<SparklesIcon className="w-4 h-4" />}
                    action={
                      <ModeToggle
                        mode={inputMode}
                        setMode={(m) => setInputMode(m as "text" | "pdf")}
                        options={[
                          { value: 'pdf', label: 'PDF' },
                          { value: 'text', label: 'Text' }
                        ]}
                      />
                    }
                  >
                    {!idealCoverLetter && (
                      <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                        💡 Without an example, we'll generate experimental, varied cover letters each time until you find the one that clicks!
                      </p>
                    )}
                    {inputMode === 'pdf' ? (
                      <FileUpload 
                        label="Upload Example PDF" 
                        onChange={(e) => handleFileUpload(e, 'cover-letter')}
                        status={idealCoverLetter ? "Uploaded" : undefined}
                        onRemove={handleRemoveCoverLetter}
                      />
                    ) : (
                      <div className="space-y-2">
                        <div className="relative">
                          <textarea 
                            value={idealCoverLetter} 
                            onChange={(e) => setIdealCoverLetter(e.target.value)} 
                            placeholder="Paste an example cover letter..." 
                            className="w-full h-28 p-3 text-sm rounded-lg resize-none outline-none pr-10"
                            style={{
                              background: 'var(--bg-tertiary)',
                              border: '1px solid var(--border-color)',
                              color: 'var(--text-primary)',
                            }}
                          />
                          {idealCoverLetter && (
                            <button
                              onClick={handleRemoveCoverLetter}
                              className="absolute top-2 right-2 p-1.5 rounded-full transition-colors hover:bg-red-100"
                              style={{ 
                                background: 'var(--error-soft)',
                                color: 'var(--error)'
                              }}
                              title="Remove cover letter"
                            >
                              <XIcon className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <Button variant="secondary" onClick={saveIdealCoverLetterText} disabled={isSaving} className="w-full">Save</Button>
                      </div>
                    )}
                  </Card>

                  <Card title="Job Description" icon={<DocumentIcon className="w-4 h-4" />}>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job description..."
                      className="w-full h-32 p-3 text-sm rounded-lg resize-none outline-none"
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </Card>

                  <Card title="Extra Notes" icon={<NotesIcon className="w-4 h-4" />}>
                    <textarea
                      value={extraNotes}
                      onChange={(e) => setExtraNotes(e.target.value)}
                      placeholder="Any specific points to highlight..."
                      className="w-full h-20 p-3 text-sm rounded-lg resize-none outline-none"
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </Card>
                  
                  <Button 
                    onClick={generateCoverLetter} 
                    disabled={isLoading} 
                    className="w-full py-3"
                  >
                    {isLoading ? (
                      <>
                        <LoadingSpinner className="w-4 h-4" /> Generating...
                      </>
                    ) : (
                      <>
                        <SparklesIcon className="w-4 h-4" /> Generate
                      </>
                    )}
                  </Button>
                </div>

                {/* Right Column - Output */}
                <div className="lg:col-span-7 flex flex-col mt-6 lg:mt-0">
                  <div 
                    className="rounded-xl flex flex-col overflow-hidden flex-1 min-h-[400px] md:min-h-[500px]"
                    style={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div 
                      className="px-4 py-3"
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        background: 'var(--bg-tertiary)',
                      }}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-medium text-sm flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                          <DocumentIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                          Output
                        </h3>
                        {generatedCoverLetter && (
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              onClick={() => {
                                navigator.clipboard.writeText(editableCoverLetter || generatedCoverLetter);
                                showMessage("Copied!");
                              }}
                              className="!py-1 !px-2 !text-xs"
                              icon={<CopyIcon className="w-3.5 h-3.5" />}
                            >
                              Copy
                            </Button>
                            <Button 
                              variant="ghost" 
                              onClick={() => downloadPDF(pdfFilename)}
                              className="!py-1 !px-2 !text-xs"
                              icon={<DownloadIcon className="w-3.5 h-3.5" />}
                            >
                              Download PDF
                            </Button>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                          Filename:
                        </label>
                        <input
                          type="text"
                          value={pdfFilename}
                          onChange={(e) => setPdfFilename(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && generatedCoverLetter) {
                              downloadPDF(pdfFilename);
                            }
                          }}
                          className="flex-1 px-2 py-1 rounded text-xs outline-none"
                          style={{
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                          }}
                          placeholder="Enter filename..."
                        />
                        <span className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                          .pdf
                        </span>
                      </div>
                    </div>
                    
                    <div 
                      className="p-5 flex-1 overflow-auto"
                      style={{ background: 'var(--bg-secondary)' }}
                    >
                      {generatedCoverLetter ? (
                        <textarea
                          value={editableCoverLetter}
                          onChange={(e) => setEditableCoverLetter(e.target.value)}
                          className="w-full h-full min-h-[400px] text-sm leading-relaxed resize-none outline-none"
                          style={{ 
                            color: 'var(--text-primary)',
                            background: 'transparent',
                            fontFamily: 'inherit'
                          }}
                          placeholder="Your cover letter will appear here..."
                        />
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center py-16">
                          <div 
                            className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 animate-float"
                            style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}
                          >
                            <SparklesIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                          </div>
                          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                            Your cover letter will appear here
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </motion.div>
  );
}
