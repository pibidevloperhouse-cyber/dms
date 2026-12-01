"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaEye, FaEyeSlash, FaShieldAlt, FaEnvelope, FaLock, FaUsers } from "react-icons/fa";

export default function DMSLogin() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [modal, setModal] = useState(null); // { type: 'success' | 'info' | 'error', title: string, message: string, buttonText?: string }
  const redirectTimerRef = useRef(null);
  const redirectPathRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  // Cooldown countdown to avoid multiple rapid clicks
  useEffect(() => {
    if (resetCooldown > 0) {
      const timer = setTimeout(() => setResetCooldown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resetCooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setModal(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const errText = errorData.error || 'Login failed';

        if (res.status === 403 && (errText.includes('verification') || errText.includes('approval'))) {
          setModal({
            type: 'info',
            title: 'Company Verification',
            message: errText,
            buttonText: 'OK'
          });
        } else if (res.status === 403 && errText.includes('suspended')) {
          setModal({
            type: 'error',
            title: 'Account Suspended',
            message: errText,
            buttonText: 'OK'
          });
        } else {
          setModal({
            type: 'error',
            title: 'Invalid Credentials',
            message: '',
            buttonText: 'Try again'
          });
        }
        setIsSubmitting(false);
        return;
      }

      const { data } = await res.json();

      // 1. Store VDR session so VDR pages (/workspace, /documents, etc.) recognize the user
      const vdrSession = {
        id: data.id,
        company_id: data.company_id,
        companyName: data.companyName,
        name: data.name,
        email: data.email,
        role: data.role,
        dms_role: data.dmsRole || 'buyer',
        dmsRole: data.dmsRole || 'buyer',
        nda_status: data.nda_status || 'not_required',
        request_status: data.request_status || 'approved'
      };
      localStorage.setItem('vdr_session', JSON.stringify(vdrSession));

      // 2. Store DMS session keys
      localStorage.setItem('userRole', data.dmsRole || 'buyer');
      localStorage.setItem('dmsRole', data.dmsRole || 'buyer');
      localStorage.setItem('vdrRole', data.role || 'external_user');
      localStorage.setItem('companyId', data.company_id || '');
      localStorage.setItem('companyName', data.companyName || '');
      localStorage.setItem('userId', data.id);
      localStorage.setItem('userName', data.name || 'User');
      localStorage.setItem('userEmail', data.email || email);
      localStorage.setItem('verificationStatus', data.verification_status || 'unverified');
      localStorage.setItem('loginTimestamp', Date.now().toString());

      const resolveRedirectPath = async () => {
        const isMarketplaceAccessible = data.role === 'super_admin' || data.role === 'guest_admin';
        if (!isMarketplaceAccessible) {
          return data.nda_status === 'pending' ? '/sign-nda' : '/workspace';
        }
        if (data.role === 'guest_admin') {
          try {
            const dealsRes = await fetch(`/api/dms/buyer-deals?buyerId=${data.id}`);
            const dealsData = await dealsRes.json();
            if (dealsData.deals && dealsData.deals.some(deal => !deal.proposalId)) {
              return '/dms/marketplace/workspace';
            }
          } catch (e) {
            console.error("Failed to check buyer deals", e);
          }
          return '/dms/marketplace/find_deal';
        }
        return '/dms/marketplace/overview';
      };

      const targetPathPromise = resolveRedirectPath().then((path) => {
        redirectPathRef.current = path;
        return path;
      });

      // Show real-time success modal card (mobile bottom sheet + desktop modal)
      setModal({
        type: 'success',
        title: 'Login successful',
        message: "You're all set to access your workspace.",
        onContinue: async () => {
          if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
          const path = redirectPathRef.current || await targetPathPromise;
          router.push(path);
        },
      });

      // 3. Role-based auto-redirect after brief delay
      redirectTimerRef.current = setTimeout(async () => {
        const path = redirectPathRef.current || await targetPathPromise;
        router.push(path);
      }, 2200);
    } catch (error) {
      console.error(error);
      setModal({
        type: 'error',
        title: 'Invalid Credentials',
        message: '',
        buttonText: 'Try again'
      });
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email || !email.trim()) {
      setModal({
        type: 'info',
        title: 'Work Email Required',
        message: 'Please enter your work email in the field above to receive a password reset link.',
        buttonText: 'OK',
      });
      return;
    }

    setIsResetting(true);
    setModal(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 404) {
          setModal({
            type: 'error',
            title: 'Account Not Found',
            message: data.error || 'No account was found with this work email address.',
            buttonText: 'Try again',
          });
        } else {
          setModal({
            type: 'error',
            title: 'Reset Failed',
            message: data.error || 'Failed to send password reset email. Please try again.',
            buttonText: 'Try again',
          });
        }
        setIsResetting(false);
        return;
      }

      setResetCooldown(60); // 60-second cooldown to prevent spamming
      setModal({
        type: 'info',
        title: 'Reset Link Sent',
        message: `A password reset link has been sent to ${email.trim()}. Please check your inbox.`,
        buttonText: 'OK',
      });
      setIsResetting(false);
    } catch (err) {
      console.error('Forgot password error:', err);
      setModal({
        type: 'error',
        title: 'Connection Error',
        message: 'Could not connect to the server. Please check your connection and try again.',
        buttonText: 'Try again',
      });
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-[#f5f9ff] via-[#ecf3ff] to-[#dceaff] flex flex-col font-sans overflow-x-hidden relative">
      {/* Decorative Soft Flowing Background Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <path
          d="M-100,720 C260,560 520,860 920,700 C1180,595 1340,680 1540,610 L1540,920 L-100,920 Z"
          fill="#cfe2ff"
          fillOpacity="0.4"
        />
        <path
          d="M-100,800 C320,680 620,890 1040,760 C1260,690 1390,740 1540,700 L1540,920 L-100,920 Z"
          fill="#bdd7ff"
          fillOpacity="0.35"
        />
        <circle cx="1180" cy="180" r="260" fill="#dbeafe" fillOpacity="0.45" />
      </svg>

      {/* Subtle Bottom-Left Architectural Building Accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 220"
        fill="none"
        className="pointer-events-none block absolute left-0 bottom-0 w-52 sm:w-60 md:w-64 lg:w-72 opacity-30 md:opacity-25"
      >
        <polygon points="0,220 0,85 95,45 95,220" fill="#60a5fa" />
        <polygon points="95,220 95,45 165,75 165,220" fill="#3b82f6" />
        <polygon points="150,220 150,125 225,100 225,220" fill="#93c5fd" />
        <line x1="20" y1="95" x2="20" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.6" />
        <line x1="45" y1="82" x2="45" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.6" />
        <line x1="70" y1="68" x2="70" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.6" />
        <line x1="120" y1="65" x2="120" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" />
        <line x1="145" y1="78" x2="145" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" />
      </svg>

      {/* Subtle Bottom-Right Architectural Building Accent (Mobile) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 180"
        fill="none"
        className="pointer-events-none md:hidden absolute right-0 bottom-0 w-40 sm:w-48 opacity-25"
      >
        <polygon points="80,180 80,65 155,35 155,180" fill="#60a5fa" />
        <polygon points="155,180 155,35 220,60 220,180" fill="#3b82f6" />
        <polygon points="20,180 20,105 90,85 90,180" fill="#93c5fd" />
        <line x1="105" y1="58" x2="105" y2="180" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.55" />
        <line x1="130" y1="48" x2="130" y2="180" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.55" />
        <line x1="180" y1="50" x2="180" y2="180" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" />
      </svg>

      {/* Real-time Toast/Card Notification Modal - Mobile Bottom Sheet, Centered Modal on Desktop */}
      {modal && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-900/25 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-4 transition-all duration-300 animate-in fade-in"
          onClick={() => {
            if (modal.type !== 'success') setModal(null);
          }}
        >
          <style>{`
            @keyframes swalScale {
              0% { opacity: 0; transform: scale(0.75); }
              100% { opacity: 1; transform: scale(1); }
            }
            @keyframes sheetSlideUp {
              0% { opacity: 0; transform: translateY(100%); }
              100% { opacity: 1; transform: translateY(0); }
            }
            @keyframes swalIconPop {
              0% { opacity: 0; transform: scale(0.5); }
              60% { opacity: 1; transform: scale(1.08); }
              100% { transform: scale(1); }
            }
            @keyframes tickDraw {
              0% { stroke-dashoffset: 1; opacity: 0; }
              15% { opacity: 1; }
              100% { stroke-dashoffset: 0; opacity: 1; }
            }
            @keyframes tickBounce {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.12); }
            }
            @keyframes errorShake {
              0%, 100% { transform: translateX(0); }
              20% { transform: translateX(-4px); }
              40% { transform: translateX(4px); }
              60% { transform: translateX(-3px); }
              80% { transform: translateX(3px); }
            }
            @keyframes tickPulseRing {
              0% { transform: scale(0.85); opacity: 0.7; }
              100% { transform: scale(1.4); opacity: 0; }
            }
          `}</style>
          <div
            className="bg-white shadow-2xl flex flex-col items-center text-center w-full md:w-[420px] max-w-none md:max-w-[420px] rounded-t-3xl md:rounded-3xl pt-3 pb-7 px-6 md:pt-8 md:pb-8 md:px-8 animate-[sheetSlideUp_0.28s_cubic-bezier(0.16,1,0.3,1)] md:animate-[swalScale_0.2s_cubic-bezier(0.16,1,0.3,1)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Bottom-Sheet Drag Handle */}
            <div className="md:hidden w-11 h-1 rounded-full bg-slate-300/80 mb-6" />

            {/* 1. Success Icon */}
            {modal.type === 'success' && (
              <div className="relative flex w-20 h-20 rounded-full bg-[#e3f7ef] items-center justify-center mb-5 animate-[swalIconPop_0.35s_cubic-bezier(0.16,1,0.3,1)] select-none">
                <span className="absolute inset-0 rounded-full bg-[#10b981]/25 animate-[tickPulseRing_0.9s_ease-out_0.2s_forwards]" />
                <div className="relative w-10 h-10 rounded-full border-[2.5px] border-[#10b981] flex items-center justify-center bg-[#e3f7ef] animate-[tickBounce_0.35s_ease-out_0.7s]">
                  <svg className="w-5 h-5 text-[#10b981]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <polyline
                      pathLength="1"
                      points="4 12 9 17 20 6"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: "tickDraw 0.55s cubic-bezier(0.65, 0, 0.35, 1) 0.2s forwards" }}
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* 2. Alert Icon for Company Verification / Info */}
            {modal.type === 'info' && (
              <div className="relative flex w-20 h-20 rounded-full bg-[#fef3c7] items-center justify-center mb-5 animate-[swalIconPop_0.35s_cubic-bezier(0.16,1,0.3,1)] select-none">
                <span className="absolute inset-0 rounded-full bg-[#f59e0b]/25 animate-[tickPulseRing_0.9s_ease-out_0.2s_forwards]" />
                <div className="relative w-10 h-10 rounded-full border-[2.5px] border-[#f59e0b] flex items-center justify-center bg-[#fef3c7]">
                  <span className="text-[#f59e0b] text-xl font-bold leading-none select-none">!</span>
                </div>
              </div>
            )}

            {/* 3. Error / Invalid Credentials Icon */}
            {modal.type === 'error' && (
              <div className="relative flex w-20 h-20 rounded-full bg-[#fee2e2] items-center justify-center mb-5 animate-[swalIconPop_0.35s_cubic-bezier(0.16,1,0.3,1)] select-none">
                <span className="absolute inset-0 rounded-full bg-[#ef4444]/25 animate-[tickPulseRing_0.9s_ease-out_0.2s_forwards]" />
                <div className="relative w-10 h-10 rounded-full border-[2.5px] border-[#ef4444] flex items-center justify-center bg-[#fee2e2] animate-[errorShake_0.45s_ease-in-out_0.5s]">
                  <svg className="w-5 h-5 text-[#ef4444]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <line
                      pathLength="1"
                      x1="6" y1="6" x2="18" y2="18"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: "tickDraw 0.28s cubic-bezier(0.65, 0, 0.35, 1) 0.18s forwards" }}
                    />
                    <line
                      pathLength="1"
                      x1="18" y1="6" x2="6" y2="18"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: "tickDraw 0.28s cubic-bezier(0.65, 0, 0.35, 1) 0.35s forwards" }}
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* Title */}
            <h3 className="tracking-tight text-2xl font-bold text-[#0f172a] mb-1.5">
              {modal.title}
            </h3>

            {/* Subtitle / Description */}
            <p className="text-sm text-slate-500 font-normal leading-relaxed max-w-[320px] mb-6">
              {modal.type === 'success'
                ? modal.message
                : (modal.message || "Please check your email and password and try again.")}
            </p>

            {/* Continue Button on Success */}
            {modal.type === 'success' && (
              <button
                type="button"
                onClick={modal.onContinue}
                className="w-full bg-gradient-to-r from-[#0b63e5] to-[#0077ff] hover:from-[#0953c2] hover:to-[#0066db] active:scale-[0.99] text-white font-semibold py-3.5 px-4 rounded-xl shadow-md shadow-blue-600/20 text-base transition-all cursor-pointer"
              >
                Continue
              </button>
            )}

            {/* Action Button: 'Try again' for error, 'OK' for info */}
            {modal.type !== 'success' && (
              <button
                type="button"
                onClick={() => setModal(null)}
                className={`w-full py-3.5 px-4 text-white font-semibold text-base rounded-xl transition-all cursor-pointer active:scale-[0.99] ${
                  modal.type === 'error'
                    ? 'bg-gradient-to-r from-[#ef4444] to-[#dc2626] hover:from-[#dc2626] hover:to-[#b91c1c] shadow-md shadow-red-500/20'
                    : 'bg-gradient-to-r from-[#0b63e5] to-[#0077ff] hover:from-[#0953c2] hover:to-[#0066db] shadow-md shadow-blue-600/20'
                }`}
              >
                {modal.buttonText || 'Try again'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-5 md:px-10 pt-5 md:pt-7 flex items-center justify-between">
        {/* Mobile: Back to DMS Left, Secure DMS Right */}
        <Link
          href="/dms"
          className="inline-flex md:hidden items-center gap-2 text-xs font-semibold text-slate-700 hover:text-[#0f4ea5] bg-white/95 border border-slate-200/80 shadow-xs px-3.5 py-2 rounded-full transition-all group"
        >
          <FaArrowLeft className="text-[11px] group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to DMS</span>
        </Link>

        {/* Desktop: Secure DMS Left */}
        <Link href="/dms" className="hidden md:inline-flex items-center gap-2.5 text-xl font-bold text-[#0f172a]">
          <span className="w-8 h-8 rounded-lg bg-[#0b63e5] text-white flex items-center justify-center shadow-xs">
            <FaShieldAlt className="text-sm" />
          </span>
          <span>Secure DMS</span>
        </Link>

        {/* Mobile: Secure DMS Right */}
        <Link href="/dms" className="inline-flex md:hidden items-center gap-2 text-base font-bold text-[#0f172a]">
          <span className="w-7 h-7 rounded-lg bg-[#0b63e5] text-white flex items-center justify-center shadow-xs">
            <FaShieldAlt className="text-xs" />
          </span>
          <span>
            Secure <span className="text-[#0b63e5]">DMS</span>
          </span>
        </Link>

        {/* Desktop: Back to DMS Right */}
        <Link
          href="/dms"
          className="hidden md:inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-[#0b63e5] bg-white/95 border border-slate-200/80 shadow-xs px-4 py-2 rounded-full transition-all group"
        >
          <FaArrowLeft className="text-xs group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to DMS</span>
        </Link>
      </header>

      {/* Main Content Container */}
      <div className="relative z-20 flex-1 w-full max-w-7xl mx-auto px-4 md:px-10 py-6 md:py-10 flex flex-col md:flex-row items-center justify-center md:justify-between gap-8 lg:gap-12">
        {/* Desktop Left Info Column */}
        <div className="hidden md:flex flex-col justify-center md:w-[50%] lg:w-[50%]">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-[#e6f0ff] text-[#1a66cc] w-fit mb-6 border border-blue-200/60">
            Enterprise Deal Network
          </span>

          <h1 className="text-4xl md:text-5xl lg:text-[54px] font-extrabold text-[#0f172a] leading-[1.12] tracking-tight mb-5">
            Secure, Private &amp; Compliant{" "}
            <span className="text-[#0b63e5]">Data Rooms</span>
          </h1>

          <p className="text-base md:text-lg lg:text-xl text-slate-600 leading-relaxed max-w-xl mb-9">
            Manage sensitive deal documents, collaborate securely, and accelerate your transactions.
          </p>

          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/95 border border-blue-100 shadow-xs flex items-center justify-center text-[#0b63e5] shrink-0">
                <FaLock className="text-base" />
              </div>
              <div>
                <h3 className="text-base lg:text-lg font-bold text-[#0f172a]">Enterprise Security</h3>
                <p className="text-sm text-slate-500 mt-0.5">End-to-end encryption &amp; access control.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/95 border border-blue-100 shadow-xs flex items-center justify-center text-[#0b63e5] shrink-0">
                <FaUsers className="text-base" />
              </div>
              <div>
                <h3 className="text-base lg:text-lg font-bold text-[#0f172a]">Secure Collaboration</h3>
                <p className="text-sm text-slate-500 mt-0.5">Work with your team and external partners.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/95 border border-blue-100 shadow-xs flex items-center justify-center text-[#0b63e5] shrink-0">
                <FaShieldAlt className="text-base" />
              </div>
              <div>
                <h3 className="text-base lg:text-lg font-bold text-[#0f172a]">Compliance Ready</h3>
                <p className="text-sm text-slate-500 mt-0.5">Built for regulatory and audit requirements.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right / Mobile Center Sign-In Card */}
        <div className="w-full md:w-[48%] lg:w-[46%] flex justify-center md:justify-end">
          <div className="relative w-full max-w-[440px] md:max-w-[500px] lg:max-w-[520px] bg-white rounded-3xl shadow-[0_20px_55px_-12px_rgba(15,78,165,0.18)] border border-slate-200/80 px-6 sm:px-8 md:px-10 pt-10 md:pt-12 pb-7 md:pb-9 mt-6 md:mt-0">
            {/* Floating Top Shield Icon */}
            <div className="absolute -top-7 md:-top-8 left-1/2 -translate-x-1/2 w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center">
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-[#e8f1ff] text-[#0b63e5] flex items-center justify-center">
                <FaShieldAlt className="text-lg md:text-xl" />
              </div>
            </div>

            {/* Card Heading */}
            <div className="text-center mb-6 md:mb-7">
              <h2 className="hidden md:block text-3xl font-extrabold text-[#0f172a] tracking-tight">
                Sign in to Secure DMS
              </h2>
              <p className="hidden md:block text-sm text-slate-500 mt-2">
                Access your data rooms and deal documents.
              </p>

              <h2 className="md:hidden text-2xl font-extrabold text-[#0f172a] tracking-tight">
                Sign In
              </h2>
            </div>

            <form className="space-y-4 md:space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="login-email" className="block text-xs sm:text-sm md:text-[15px] font-semibold text-slate-700 mb-1.5">
                  Work Email
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 inset-y-0 flex items-center text-slate-400">
                    <FaEnvelope className="text-sm md:text-base" />
                  </span>
                  <input
                    id="login-email"
                    autoComplete="username"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 md:pl-11 pr-4 py-3 md:py-3.5 text-sm md:text-base text-slate-900 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0b63e5] focus:ring-4 focus:ring-[#0b63e5]/10 outline-none transition-all placeholder:text-slate-400"
                    placeholder="example@company.com"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs sm:text-sm md:text-[15px] font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 inset-y-0 flex items-center text-slate-400">
                    <FaLock className="text-sm md:text-base" />
                  </span>
                  <input
                    id="login-password"
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 md:pl-11 pr-11 py-3 md:py-3.5 text-sm md:text-base text-slate-900 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0b63e5] focus:ring-4 focus:ring-[#0b63e5]/10 outline-none transition-all placeholder:text-slate-400"
                    placeholder="••••••••"
                    required
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0 inset-y-0 w-11 grid place-items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    disabled={isResetting || isSubmitting || resetCooldown > 0}
                    onClick={handleForgotPassword}
                    className="text-xs sm:text-sm font-medium text-[#0b63e5] hover:text-[#0953c2] hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                  >
                    {isResetting ? "Sending reset link..." : (resetCooldown > 0 ? `Resend in ${resetCooldown}s` : "Forgot password?")}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-[#0b63e5] to-[#0077ff] hover:from-[#0953c2] hover:to-[#0066db] active:scale-[0.99] text-white font-semibold py-3.5 px-4 rounded-xl transition-all mt-2 shadow-md shadow-blue-600/20 text-base md:text-lg flex justify-center items-center h-[48px] md:h-[54px] cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-4 md:my-5">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs md:text-sm font-medium text-slate-400">or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* Create Account Link (Both Desktop & Mobile below divider) */}
            <p className="text-center text-xs sm:text-sm md:text-[15px] text-slate-500">
              Don&apos;t have an account?{" "}
              <Link href="/dms/register" className="text-[#0b63e5] font-semibold hover:underline">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
