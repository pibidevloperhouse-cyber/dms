"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowLeft, FaEye, FaEyeSlash, FaShieldAlt, FaLock, FaUsers, FaCheck } from "react-icons/fa";
import { Country, State, City } from 'country-state-city';

export default function DMSRegister() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Starting...");
  const [dealType, setDealType] = useState("");
  const [participantType, setParticipantType] = useState("");
  const [inviteToken, setInviteToken] = useState("");
  const [projectId, setProjectId] = useState("");
  
  // Form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [companyType, setCompanyType] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [buyerType, setBuyerType] = useState("");
  const [buyerSubRole, setBuyerSubRole] = useState("");
  
  // Extra fields for Seller
  const [phoneNumber, setPhoneNumber] = useState("");
  const [sellerRole, setSellerRole] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [country, setCountry] = useState("");
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [selectedStateCode, setSelectedStateCode] = useState("");
  const [city, setCity] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [proofOfAuthority, setProofOfAuthority] = useState(null);
  const [additionalDocument, setAdditionalDocument] = useState(null);
  const [secIdNumber, setSecIdNumber] = useState("");
  const [aumDocument, setAumDocument] = useState(null);
  const [secRegistrationDocument, setSecRegistrationDocument] = useState(null);
  const [backersListDocument, setBackersListDocument] = useState(null);
  const [companyFinancialsDocument, setCompanyFinancialsDocument] = useState(null);
  const [networthCertificate, setNetworthCertificate] = useState(null);
  const [proofOfFundsDocument, setProofOfFundsDocument] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [companyDescription, setCompanyDescription] = useState("");
  const [foundedYear, setFoundedYear] = useState("");
  const [headquarters, setHeadquarters] = useState("");
  const [companyCapitalValue, setCompanyCapitalValue] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [keyPartners, setKeyPartners] = useState([]);
  const [partnerName, setPartnerName] = useState("");
  const [partnerLinkedIn, setPartnerLinkedIn] = useState("");
  const [fundingSource, setFundingSource] = useState("");
  const [targetIndustries, setTargetIndustries] = useState([]);
  const [revenueRange, setRevenueRange] = useState("");
  const [ebitdaRange, setEbitdaRange] = useState("");
  const [equityRange, setEquityRange] = useState("");
  const [geography, setGeography] = useState("");
  const [ownershipStake, setOwnershipStake] = useState([]);
  const [businessTraits, setBusinessTraits] = useState("");
  const [managementPreference, setManagementPreference] = useState([]);
  const [financingMethods, setFinancingMethods] = useState([]);
  const [timelineToClose, setTimelineToClose] = useState("");
  const [dealBreakers, setDealBreakers] = useState("");
  const [isTargetIndustriesOpen, setIsTargetIndustriesOpen] = useState(false);
  const [isFinancingMethodsOpen, setIsFinancingMethodsOpen] = useState(false);

  const allIndustries = [
    "Technology", "IT Services", "Software Product", "SaaS (Software as a Service)",
    "AI / Machine Learning", "Cloud Computing", "Cybersecurity", "FinTech",
    "Banking & Financial Services", "Insurance", "Healthcare", "Pharmaceuticals",
    "Biotechnology", "Manufacturing", "Automotive", "E-commerce", "Retail",
    "Telecommunications", "Media & Entertainment", "Education / EdTech",
    "Real Estate", "Construction", "Energy & Utilities", "Logistics & Transportation",
    "Agriculture / AgriTech", "Food & Beverage", "Consulting", "Aerospace & Defense",
    "Travel & Hospitality", "Other"
  ];

  const allFinancingMethods = [
    "Cash", "Bank Loan / Debt", "Seller Financing", "SBA Loan", "Venture Capital", 
    "Private Equity", "Equity Financing", "Mezzanine Financing", "Asset-Based Lending", 
    "Earn-out", "Other"
  ];

  const countries = [
    { code: "+91", iso: "in", length: 10 },
    { code: "+1", iso: "us", length: 10 },
    { code: "+44", iso: "gb", length: 10 },
    { code: "+61", iso: "au", length: 9 },
    { code: "+81", iso: "jp", length: 10 },
    { code: "+49", iso: "de", length: 11 },
    { code: "+33", iso: "fr", length: 9 },
    { code: "+971", iso: "ae", length: 9 }
  ];
  
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const token = searchParams.get('inviteToken');
      const proj = searchParams.get('projectId');
      if (token) {
        setInviteToken(token);
        setProjectId(proj);
        setDealType("M&A");
        setParticipantType("Buyer");
      }
    }
  }, []);

  useEffect(() => {
    if (!isSubmitting) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [isSubmitting]);

  useEffect(() => {
    if (progress >= 0 && progress < 30) {
      setLoadingText("Initializing setup...");
    } else if (progress >= 30 && progress < 50) {
      setLoadingText("Creating your account...");
    } else if (progress >= 50 && progress < 90) {
      setLoadingText("Almost ready your account...");
    } else if (progress >= 90 && progress < 100) {
      setLoadingText("Ready your account...");
    } else if (progress === 100) {
      setLoadingText("Your company is under verification. Redirecting to login...");

      const timeout = setTimeout(() => {
        router.push('/dms/login');
      }, 4000);

      return () => clearTimeout(timeout);
    }
  }, [progress, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (participantType === "Buyer" && currentStep === 1) {
      setCurrentStep(2);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('firstName', firstName);
      formData.append('lastName', lastName);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('dealType', dealType);
      formData.append('participantType', participantType);
      formData.append('companyType', companyType);
      formData.append('companyName', companyName);
      formData.append('inviteToken', inviteToken);
      formData.append('projectId', projectId);
      formData.append('buyerType', buyerType);
      formData.append('buyerSubRole', buyerSubRole);
      formData.append('phoneNumber', `${selectedCountry.code} ${phoneNumber}`);
      formData.append('sellerRole', sellerRole);
      formData.append('websiteUrl', websiteUrl);
      formData.append('country', country);
      formData.append('stateRegion', stateRegion);
      formData.append('city', city);
      formData.append('linkedinUrl', linkedinUrl);
      formData.append('licenseNumber', licenseNumber);
      
      if (proofOfAuthority) {
        formData.append('proofOfAuthority', proofOfAuthority);
      }
      if (additionalDocument) {
        formData.append('additionalDocument', additionalDocument);
      }
      formData.append('secIdNumber', secIdNumber);
      if (aumDocument) formData.append('aumDocument', aumDocument);
      if (secRegistrationDocument) formData.append('secRegistrationDocument', secRegistrationDocument);
      if (backersListDocument) formData.append('backersListDocument', backersListDocument);
      if (companyFinancialsDocument) formData.append('companyFinancialsDocument', companyFinancialsDocument);
      if (networthCertificate) formData.append('networthCertificate', networthCertificate);
      if (proofOfFundsDocument) formData.append('proofOfFundsDocument', proofOfFundsDocument);
      formData.append('companyDescription', companyDescription);
      formData.append('foundedYear', foundedYear);
      formData.append('headquarters', headquarters);
      formData.append('companyCapitalValue', companyCapitalValue);
      formData.append('teamSize', teamSize);
      formData.append('keyPartners', JSON.stringify(keyPartners));
      formData.append('fundingSource', fundingSource);
      formData.append('targetIndustries', JSON.stringify(targetIndustries));
      formData.append('revenueRange', revenueRange);
      formData.append('ebitdaRange', ebitdaRange);
      formData.append('equityRange', equityRange);
      formData.append('geography', geography);
      formData.append('ownershipStake', JSON.stringify(ownershipStake));
      formData.append('businessTraits', businessTraits);
      formData.append('managementPreference', JSON.stringify(managementPreference));
      formData.append('financingMethods', JSON.stringify(financingMethods));
      formData.append('timelineToClose', timelineToClose);
      formData.append('dealBreakers', dealBreakers);

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Registration failed');
      }
      
      const data = await res.json();
      // Do not store session variables since they are under verification
      
      // The progress effect will handle the loading bar and redirect
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      alert(error.message);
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
        <div className="hidden md:flex flex-col justify-center md:w-[46%] lg:w-[46%]">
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

        {/* Right / Mobile Center Registration Card */}
        <div className="w-full md:w-[52%] lg:w-[52%] flex justify-center md:justify-end">
          <div className="relative w-full max-w-[540px] md:max-w-[580px] bg-white rounded-3xl shadow-[0_20px_55px_-12px_rgba(15,78,165,0.18)] border border-slate-200/80 px-5 sm:px-8 md:px-10 pt-10 md:pt-12 pb-7 md:pb-8 mt-6 md:mt-0">
            {/* Floating Top Shield Icon (hidden while provisioning view shows its own animated shield) */}
            {!isSubmitting && (
              <div className="absolute -top-7 md:-top-8 left-1/2 -translate-x-1/2 w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center">
                <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-[#e8f1ff] text-[#0b63e5] flex items-center justify-center">
                  <FaShieldAlt className="text-lg md:text-xl" />
                </div>
              </div>
            )}

            <div className="w-full md:max-h-[calc(100dvh-210px)] md:overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {!isSubmitting && (
                <div className="mb-6 md:mb-7 text-center">
                  <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f172a] tracking-tight">
                    {currentStep === 2 ? "Company Profile" : (inviteToken ? "Accept Deal Invitation" : "Create an account")}
                  </h2>
                  {currentStep === 1 && (
                    inviteToken ? (
                      <div className="mt-3 bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-xl flex items-start gap-3 text-sm text-left">
                        <i className="fas fa-info-circle mt-0.5"></i>
                        <p>You have been invited to securely access a confidential deal. Please create your buyer account to proceed.</p>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 mt-2">
                        Access your data rooms and deal documents.
                      </p>
                    )
                  )}
                </div>
              )}

          {isSubmitting ? (
            <div className="py-3 md:py-4 flex flex-col items-center text-center animate-fade-in">
              {/* Top Animated Concentric Shield Emblem */}
              <div className="relative w-28 h-28 md:w-32 md:h-32 flex items-center justify-center mb-5">
                <div className="absolute inset-1 rounded-full bg-blue-100/70 blur-md" />
                {/* Outer Orbiting Ring */}
                <div className="absolute inset-0 rounded-full border border-blue-200/80 animate-[spin_10s_linear_infinite]">
                  <span className="absolute top-2.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                  <span className="absolute bottom-3 right-1 w-2 h-2 rounded-full bg-[#60a5fa]" />
                </div>
                {/* Middle Ring */}
                <div className="absolute inset-3 rounded-full border border-blue-100 bg-white/70 shadow-inner" />
                {/* Inner White Badge + Blue Shield */}
                <div className="relative w-18 h-18 md:w-20 md:h-20 rounded-full bg-white shadow-[0_8px_24px_rgba(11,99,229,0.16)] border border-blue-50 flex items-center justify-center">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-[#0b63e5] to-[#2563eb] text-white flex items-center justify-center shadow-md shadow-blue-500/25">
                    <FaShieldAlt className="text-2xl md:text-[26px]" />
                  </div>
                </div>
              </div>

              {/* Dynamic Provisioning Heading */}
              <h3 className="text-2xl md:text-[28px] font-extrabold text-[#0f172a] tracking-tight leading-snug transition-all duration-300">
                {progress < 30 ? (
                  <>
                    Initializing <span className="text-[#0b63e5]">Setup...</span>
                  </>
                ) : (
                  <span className="text-[#0b63e5]">{loadingText}</span>
                )}
              </h3>
              <p className="text-slate-500 text-sm md:text-base mt-2 max-w-[300px] md:max-w-sm leading-relaxed">
                Please wait while we provision your secure environment.
              </p>

              {/* Progress Bar + Percentage */}
              <div className="w-full flex items-center gap-3 my-6 md:my-7">
                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0b63e5] to-[#3b82f6] transition-all duration-300 ease-out relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-white/25 animate-pulse" />
                  </div>
                </div>
                <span className="text-sm md:text-base font-bold text-[#0b63e5] tabular-nums min-w-[42px] text-right">
                  {progress}%
                </span>
              </div>

              {/* 3-Step Provisioning Timeline */}
              <div className="w-full relative text-left space-y-2.5">
                {/* Vertical Connector Line */}
                <div className="absolute left-[27px] top-6 bottom-6 w-[2px] bg-slate-200/80 pointer-events-none" />

                {/* Step 1: Preparing Instance */}
                {(() => {
                  const done = progress >= 15;
                  return (
                    <div className={`relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl transition-all ${!done ? 'bg-[#eff6ff] border border-blue-100/80 shadow-xs' : ''}`}>
                      <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        done ? 'bg-[#22c55e] text-white ring-4 ring-[#dcfce7]' : 'bg-white border-2 border-[#0b63e5] border-t-transparent animate-spin'
                      }`}>
                        {done && <FaCheck className="text-[11px]" />}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold ${done ? 'text-[#0f172a]' : 'text-[#0b63e5]'}`}>
                          Preparing Instance
                        </p>
                        <p className="text-xs text-slate-500">Resources allocated</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Step 2: Configuring Security */}
                {(() => {
                  const done = progress >= 65;
                  const active = progress >= 15 && progress < 65;
                  return (
                    <div className={`relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl transition-all ${active ? 'bg-[#eff6ff] border border-blue-100/80 shadow-xs' : ''}`}>
                      <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-[#22c55e] text-white ring-4 ring-[#dcfce7]'
                          : active
                            ? 'bg-white ring-4 ring-blue-100'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}>
                        {done ? (
                          <FaCheck className="text-[11px]" />
                        ) : active ? (
                          <span className="w-4 h-4 rounded-full border-2 border-[#0b63e5] border-t-transparent animate-spin" />
                        ) : (
                          <FaLock className="text-[11px]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold ${active ? 'text-[#0b63e5]' : 'text-[#0f172a]'}`}>
                          Configuring Security
                        </p>
                        <p className="text-xs text-slate-500">Applying security policies...</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Step 3: Finalizing Setup */}
                {(() => {
                  const done = progress >= 100;
                  const active = progress >= 65 && progress < 100;
                  return (
                    <div className={`relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl transition-all ${active ? 'bg-[#eff6ff] border border-blue-100/80 shadow-xs' : ''}`}>
                      <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-[#22c55e] text-white ring-4 ring-[#dcfce7]'
                          : active
                            ? 'bg-white ring-4 ring-blue-100'
                            : 'bg-slate-100 text-slate-500 border border-slate-200 ring-4 ring-slate-100/70'
                      }`}>
                        {done ? (
                          <FaCheck className="text-[11px]" />
                        ) : active ? (
                          <span className="w-4 h-4 rounded-full border-2 border-[#0b63e5] border-t-transparent animate-spin" />
                        ) : (
                          <FaLock className="text-[11px]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold ${active ? 'text-[#0b63e5]' : 'text-[#0f172a]'}`}>
                          Finalizing Setup
                        </p>
                        <p className="text-xs text-slate-500">Setting up your secure workspace</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className={currentStep === 1 ? "space-y-6" : "hidden"}>
              {/* 1. First Name & Last Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                  <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                  <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="Doe" />
                </div>
              </div>

              {/* 2. Operational Type */}
              {!inviteToken && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Operational Type</label>
                  <select
                    value={dealType}
                    onChange={(e) => setDealType(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none"
                  >
                    <option value="" disabled>Select type...</option>
                    <option value="M&A">M&A</option>
                  </select>
                </div>
              )}

              {/* 3. Type (Buyer/Seller) */}
              {dealType === "M&A" && !inviteToken && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                  <select
                    value={participantType}
                    onChange={(e) => {
                      setParticipantType(e.target.value);
                    }} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none"
                  >
                    <option value="" disabled>Select participant type...</option>
                    <option value="Buyer">Investor</option>
                    <option value="Seller">Company &amp; Startup</option>
                  </select>
                </div>
              )}

              {/* 3.1. Buyer Role (Buyer) */}
              {participantType === "Buyer" && !inviteToken && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Buyer Role</label>
                  <select
                    value={buyerSubRole}
                    onChange={(e) => setBuyerSubRole(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none"
                  >
                    <option value="" disabled>Select buyer role...</option>
                    <option value="Private Equity (PE)">Private Equity (PE)</option>
                    <option value="Venture Capital (VC)">Venture Capital (VC)</option>
                    <option value="Family Office">Family Office</option>
                    <option value="Search Fund">Search Fund</option>
                    <option value="Independent Sponsor">Independent Sponsor</option>
                    <option value="Holding Company">Holding Company</option>
                    <option value="Corporate M&A">Corporate M&A</option>
                    <option value="Individual Investor">Individual Investor</option>
                    <option value="Lender">Lender</option>
                  </select>
                </div>
              )}

              {/* 3.5. Buyer Type */}
              {participantType === "Buyer" && !inviteToken && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Registering as</label>
                  <select
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none"
                  >
                    <option value="" disabled>Select Individual or Company...</option>
                    <option value="Individual">Individual</option>
                    <option value="Company">Company</option>
                  </select>
                </div>
              )}

              {/* 4. Conditional Fields */}
              {(participantType === "Seller" || (participantType === "Buyer" && buyerType === "Company")) && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
                  <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="Company Name" />
                </div>
              )}

              {(participantType === "Seller" || (participantType === "Buyer" && buyerType === "Company")) && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Type</label>
                  <select value={companyType} onChange={(e) => setCompanyType(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none">
                    <option value="" disabled>Select your company type...</option>
                    <option>Technology</option>
                    <option>IT Services</option>
                    <option>Software Product</option>
                    <option>SaaS (Software as a Service)</option>
                    <option>AI / Machine Learning</option>
                    <option>Cloud Computing</option>
                    <option>Cybersecurity</option>
                    <option>FinTech</option>
                    <option>Banking & Financial Services</option>
                    <option>Insurance</option>
                    <option>Healthcare</option>
                    <option>Pharmaceuticals</option>
                    <option>Biotechnology</option>
                    <option>Manufacturing</option>
                    <option>Automotive</option>
                    <option>E-commerce</option>
                    <option>Retail</option>
                    <option>Telecommunications</option>
                    <option>Media & Entertainment</option>
                    <option>Education / EdTech</option>
                    <option>Real Estate</option>
                    <option>Construction</option>
                    <option>Energy & Utilities</option>
                    <option>Logistics & Transportation</option>
                    <option>Agriculture / AgriTech</option>
                    <option>Food & Beverage</option>
                    <option>Consulting</option>
                    <option>Aerospace & Defense</option>
                    <option>Travel & Hospitality</option>
                    <option>Other</option>
                  </select>
                </div>
              )}

              {/* Shared Fields */}
              {participantType && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                    <div className="flex rounded-lg border border-gray-300 focus-within:ring-2 focus-within:ring-[#3b82f6] focus-within:border-[#3b82f6] bg-gray-50 focus-within:bg-white transition-all">
                      <div className="relative border-r border-gray-300 flex items-center">
                        <button 
                          type="button"
                          onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)} 
                          className="flex items-center gap-2 bg-transparent py-3 pl-3 pr-2 outline-none text-gray-700 h-full rounded-l-lg cursor-pointer hover:bg-gray-100 transition-colors"
                        >
                          <img src={`https://flagcdn.com/w20/${selectedCountry.iso}.png`} alt={selectedCountry.iso} className="w-5 h-auto shadow-sm" />
                          <span className="text-sm font-medium">{selectedCountry.code}</span>
                          <svg className={`w-4 h-4 text-gray-500 transition-transform ${isCountryDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        
                        {isCountryDropdownOpen && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setIsCountryDropdownOpen(false)}></div>
                            <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-gray-200 shadow-xl rounded-lg z-50 max-h-60 overflow-y-auto">
                              {countries.map(c => (
                                <button
                                  key={c.code}
                                  type="button"
                                  className="w-full text-left px-3 py-2.5 hover:bg-gray-50 flex items-center gap-3 text-sm transition-colors border-b border-gray-100 last:border-0"
                                  onClick={() => {
                                    setSelectedCountry(c);
                                    setIsCountryDropdownOpen(false);
                                    setPhoneNumber(phoneNumber.slice(0, c.length));
                                  }}
                                >
                                  <img src={`https://flagcdn.com/w20/${c.iso}.png`} alt={c.iso} className="w-5 h-auto shadow-sm" />
                                  <span className="font-medium text-gray-700">{c.code}</span>
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                      <input 
                        type="tel" 
                        value={phoneNumber} 
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          if (val.length <= selectedCountry.length) {
                            setPhoneNumber(val);
                          }
                        }}
                        className="w-full px-3 py-3 outline-none bg-transparent rounded-r-lg" 
                        placeholder={selectedCountry.iso === 'in' ? "00000 00000" : "0000 000 000"} 
                        maxLength={selectedCountry.length} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Company Website URL</label>
                      <input type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="https://www.example.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">LinkedIn Company URL (Optional)</label>
                      <input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="https://linkedin.com/company/..." />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                      <select 
                        value={selectedCountryCode} 
                        onChange={(e) => {
                          const code = e.target.value;
                          setSelectedCountryCode(code);
                          setCountry(Country.getCountryByCode(code)?.name || "");
                          setSelectedStateCode("");
                          setStateRegion("");
                          setCity("");
                        }} 
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none" >
                        <option value="" disabled>Select Country...</option>
                        {Country.getAllCountries().map(c => (
                          <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">State / Province</label>
                      <select 
                        value={selectedStateCode} 
                        onChange={(e) => {
                          const code = e.target.value;
                          setSelectedStateCode(code);
                          setStateRegion(State.getStateByCodeAndCountry(code, selectedCountryCode)?.name || "");
                          setCity("");
                        }} 
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none" disabled={!selectedCountryCode || State.getStatesOfCountry(selectedCountryCode).length === 0}
                      >
                        <option value="" disabled>Select State...</option>
                        {selectedCountryCode && State.getStatesOfCountry(selectedCountryCode).map((s, i) => (
                          <option key={`${s.isoCode}-${i}`} value={s.isoCode}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                      <select 
                        value={city} 
                        onChange={(e) => setCity(e.target.value)} 
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none" disabled={!selectedCountryCode}
                      >
                        <option value="" disabled>Select City...</option>
                        {(selectedStateCode 
                            ? City.getCitiesOfState(selectedCountryCode, selectedStateCode) 
                            : selectedCountryCode 
                              ? City.getCitiesOfCountry(selectedCountryCode) 
                              : []
                        ).map((c, i) => (
                          <option key={`${c.name}-${i}`} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Extra Seller Fields */}
              {participantType === "Seller" && (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Seller Role</label>
                    <select value={sellerRole} onChange={(e) => setSellerRole(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none">
                      <option value="" disabled>Select role...</option>
                      <option value="owner">Owner</option>
                      <option value="advisor">Advisor</option>
                      <option value="broker">Broker</option>
                    </select>
                  </div>

                  {sellerRole === 'owner' ? (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Business Registration Certificate <span className="text-red-500">*</span></label>
                      <input type="file" onChange={(e) => setProofOfAuthority(e.target.files[0])} required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>
                  ) : sellerRole === 'advisor' || sellerRole === 'broker' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">License Number</label>
                        <input type="text" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="License Number" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Client Representation Letter <span className="text-red-500">*</span></label>
                        <input type="file" onChange={(e) => setProofOfAuthority(e.target.files[0])} required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Proof of Authority <span className="text-red-500">*</span></label>
                        <input type="file" onChange={(e) => setProofOfAuthority(e.target.files[0])} required className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Document</label>
                        <input type="file" onChange={(e) => setAdditionalDocument(e.target.files[0])} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Proof of Document (Buyer) */}
              {participantType === "Buyer" && (
                (buyerSubRole === "Private Equity (PE)" || buyerSubRole === "Venture Capital (VC)" || buyerSubRole === "Family Office") ? (
                  <div className="grid grid-cols-1 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Securities Exchange Commission ID Number</label>
                      <input type="text" value={secIdNumber} onChange={(e) => setSecIdNumber(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="Enter SEC ID Number" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col h-full">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">AUM (Assets Under Management) Statement <span className="text-red-500">*</span></label>
                        <input type="file" onChange={(e) => setAumDocument(e.target.files[0])} required className="mt-auto w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      </div>
                      <div className="flex flex-col h-full">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">SEC Registration Document <span className="text-red-500">*</span></label>
                        <input type="file" onChange={(e) => setSecRegistrationDocument(e.target.files[0])} required className="mt-auto w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                      </div>
                    </div>
                  </div>
                ) : (buyerSubRole === "Search Fund" || buyerSubRole === "Independent Sponsor") ? (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Backers List Document <span className="text-red-500">*</span></label>
                    <input 
                      type="file" 
                      onChange={(e) => setBackersListDocument(e.target.files[0])} required 
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                  </div>
                ) : (buyerSubRole === "Holding Company" || buyerSubRole === "Corporate M&A") ? (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Company Financials Document <span className="text-red-500">*</span></label>
                    <input 
                      type="file" 
                      onChange={(e) => setCompanyFinancialsDocument(e.target.files[0])} required 
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                  </div>
                ) : (buyerSubRole === "Individual Investor") ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col h-full">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Networth Certificate <span className="text-red-500">*</span></label>
                      <input type="file" onChange={(e) => setNetworthCertificate(e.target.files[0])} required className="mt-auto w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>
                    <div className="flex flex-col h-full">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Proof of Funds Document <span className="text-red-500">*</span></label>
                      <input type="file" onChange={(e) => setProofOfFundsDocument(e.target.files[0])} required className="mt-auto w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>
                  </div>
                ) : buyerSubRole !== "Lender" ? (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Proof of Document</label>
                    <input 
                      type="file" 
                      onChange={(e) => setProofOfAuthority(e.target.files[0])} 
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
                    />
                  </div>
                ) : null
              )}

              {/* 5. Work Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Work Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white" placeholder="john@company.com" />
              </div>
              
              {/* 6. Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white pr-10" 
                    placeholder="••••••••" minLength={8} 
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Must be at least 8 characters long.</p>
              </div>

              <div className="flex items-start gap-3 pt-2">
                <input type="checkbox" id="terms" className="mt-1 w-5 h-5 text-[#3b82f6] border-gray-300 rounded focus:ring-[#3b82f6] cursor-pointer" />
                <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed cursor-pointer">
                  I agree to the <a href="#" className="text-[#3b82f6] font-medium hover:underline">Terms of Service</a> and <a href="#" className="text-[#3b82f6] font-medium hover:underline">Privacy Policy</a>.
                </label>
              </div>

              <button type="submit" className="w-full bg-gradient-to-r from-[#0b63e5] to-[#0077ff] hover:from-[#0953c2] hover:to-[#0066db] active:scale-[0.99] text-white font-semibold py-3.5 px-4 rounded-xl transition-all mt-6 shadow-md shadow-blue-600/20 text-base md:text-lg cursor-pointer">
                {participantType === "Buyer" ? "Next" : "Create Account"}
              </button>
              </div>

              <div className={currentStep === 2 ? "space-y-6 animate-fade-in" : "hidden"}>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Description</label>
                  <textarea 
                    value={companyDescription} 
                    onChange={(e) => setCompanyDescription(e.target.value)} 
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white min-h-[150px] resize-y" 
                    placeholder="Briefly describe your company's operations, focus, and strategic goals..."  required={currentStep === 2} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Founded Date</label>
                  <input 
                    type="date"
                    value={foundedYear}
                    onChange={(e) => setFoundedYear(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Headquarters</label>
                  <select 
                    value={headquarters} 
                    onChange={(e) => setHeadquarters(e.target.value)} 
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none" 
                  >
                    <option value="" disabled>Select Headquarters...</option>
                    {Country.getAllCountries().map(c => (
                      <option key={c.isoCode} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Capital Value (in USD)</label>
                  <input 
                    type="number"
                    value={companyCapitalValue}
                    onChange={(e) => setCompanyCapitalValue(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. 5000000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Team Size</label>
                  <input 
                    type="number"
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. 150"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Key Partners</label>
                  
                  {/* Main Input Display Area */}
                  <div className="w-full min-h-[60px] px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 flex flex-wrap gap-2 mb-3">
                    {keyPartners.length === 0 && <span className="text-gray-400">No partners added yet...</span>}
                    {keyPartners.map((partner, index) => (
                      <div key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                        <span className="font-semibold">{partner.name}</span>
                        <span className="text-blue-400">|</span>
                        <span className="text-xs truncate max-w-[150px]">{partner.linkedin}</span>
                        <button type="button" onClick={() => setKeyPartners(keyPartners.filter((_, i) => i !== index))} className="text-blue-500 hover:text-blue-800 ml-1 focus:outline-none">
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Sub Inputs for Entry */}
                  <div className="flex flex-col md:flex-row gap-3">
                    <input 
                      type="text"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="Partner Name"
                      className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-white text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if(partnerName && partnerLinkedIn) {
                            setKeyPartners([...keyPartners, { name: partnerName, linkedin: partnerLinkedIn }]);
                            setPartnerName("");
                            setPartnerLinkedIn("");
                          }
                        }
                      }}
                    />
                    <input 
                      type="url"
                      value={partnerLinkedIn}
                      onChange={(e) => setPartnerLinkedIn(e.target.value)}
                      placeholder="LinkedIn URL"
                      className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-white text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if(partnerName && partnerLinkedIn) {
                            setKeyPartners([...keyPartners, { name: partnerName, linkedin: partnerLinkedIn }]);
                            setPartnerName("");
                            setPartnerLinkedIn("");
                          }
                        }
                      }}
                    />
                    <button 
                      type="button" 
                      onClick={(e) => {
                        e.preventDefault();
                        if(partnerName && partnerLinkedIn) {
                          setKeyPartners([...keyPartners, { name: partnerName, linkedin: partnerLinkedIn }]);
                          setPartnerName("");
                          setPartnerLinkedIn("");
                        }
                      }}
                      className="bg-[#3b82f6] hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors whitespace-nowrap text-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Primary Funding Source <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <select 
                    value={fundingSource} 
                    onChange={(e) => setFundingSource(e.target.value)} 
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none" 
                  >
                    <option value="" disabled>Select Funding Source...</option>
                    <option value="Bootstrapped / Self-Funded">Bootstrapped / Self-Funded</option>
                    <option value="Angel Investors">Angel Investors</option>
                    <option value="Venture Capital">Venture Capital</option>
                    <option value="Private Equity">Private Equity</option>
                    <option value="Debt Financing / Bank Loan">Debt Financing / Bank Loan</option>
                    <option value="Public Markets">Public Markets</option>
                    <option value="Corporate Backed / Strategic Investor">Corporate Backed / Strategic Investor</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Target Industries</label>
                  
                  {/* Custom Dropdown Trigger / Display area */}
                  <div 
                    onClick={() => setIsTargetIndustriesOpen(!isTargetIndustriesOpen)}
                    className="w-full min-h-[50px] px-4 py-2 rounded-lg border border-gray-300 bg-gray-50 flex flex-wrap gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-[#3b82f6] transition-all"
                  >
                    {targetIndustries.length === 0 && <span className="text-gray-400 my-auto">Select Target Industries...</span>}
                    {targetIndustries.map(industry => (
                      <span key={industry} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1 z-10" onClick={(e) => e.stopPropagation()}>
                        {industry}
                        <button type="button" onClick={() => setTargetIndustries(targetIndustries.filter(i => i !== industry))} className="text-blue-500 hover:text-blue-800 ml-1 font-bold focus:outline-none">&times;</button>
                      </span>
                    ))}
                  </div>

                  {/* Dropdown Options */}
                  {isTargetIndustriesOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsTargetIndustriesOpen(false)}></div>
                      <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 shadow-xl rounded-lg z-50 max-h-64 overflow-y-auto p-2">
                        {allIndustries.map(industry => (
                          <label key={industry} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors">
                            <input 
                              type="checkbox" 
                              checked={targetIndustries.includes(industry)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setTargetIndustries([...targetIndustries, industry]);
                                } else {
                                  setTargetIndustries(targetIndustries.filter(i => i !== industry));
                                }
                              }}
                              className="w-4 h-4 text-[#3b82f6] border-gray-300 rounded focus:ring-[#3b82f6] cursor-pointer"
                            />
                            <span className="text-sm text-gray-700 font-medium">{industry}</span>
                          </label>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Revenue Range</label>
                  <input 
                    type="text"
                    value={revenueRange}
                    onChange={(e) => setRevenueRange(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. $1M - $5M"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">EBITDA Range</label>
                  <input 
                    type="text"
                    value={ebitdaRange}
                    onChange={(e) => setEbitdaRange(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. $500K - $2M"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Equity Range</label>
                  <input 
                    type="text"
                    value={equityRange}
                    onChange={(e) => setEquityRange(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. 10% - 25%"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Geography</label>
                  <select 
                    value={geography} 
                    onChange={(e) => setGeography(e.target.value)} 
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white appearance-none" 
                  >
                    <option value="" disabled>Select Target Geography...</option>
                    {Country.getAllCountries().map(c => (
                      <option key={c.isoCode} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Ownership Stake Sought</label>
                  <div className="flex flex-wrap gap-6">
                    {['100%', 'Majority', 'Minority'].map(stake => (
                      <label key={stake} className="flex items-center gap-2 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={ownershipStake.includes(stake)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setOwnershipStake([...ownershipStake, stake]);
                            } else {
                              setOwnershipStake(ownershipStake.filter(s => s !== stake));
                            }
                          }}
                          className="w-5 h-5 text-[#3b82f6] border-gray-300 rounded focus:ring-[#3b82f6] cursor-pointer"
                        />
                        <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">{stake}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Business Traits Wanted <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <input 
                    type="text"
                    value={businessTraits}
                    onChange={(e) => setBusinessTraits(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. High recurring revenue, strong management team..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Management</label>
                  <div className="flex flex-wrap gap-6">
                    {['Owner Stay', 'Owner Exits'].map(pref => (
                      <label key={pref} className="flex items-center gap-2 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={managementPreference.includes(pref)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setManagementPreference([...managementPreference, pref]);
                            } else {
                              setManagementPreference(managementPreference.filter(p => p !== pref));
                            }
                          }}
                          className="w-5 h-5 text-[#3b82f6] border-gray-300 rounded focus:ring-[#3b82f6] cursor-pointer"
                        />
                        <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">{pref}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Financing Method</label>
                  
                  <div 
                    onClick={() => setIsFinancingMethodsOpen(!isFinancingMethodsOpen)}
                    className="w-full min-h-[50px] px-4 py-2 rounded-lg border border-gray-300 bg-gray-50 flex flex-wrap gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-[#3b82f6] transition-all"
                  >
                    {financingMethods.length === 0 && <span className="text-gray-400 my-auto">Select Financing Methods...</span>}
                    {financingMethods.map(method => (
                      <span key={method} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1 z-10" onClick={(e) => e.stopPropagation()}>
                        {method}
                        <button type="button" onClick={() => setFinancingMethods(financingMethods.filter(i => i !== method))} className="text-blue-500 hover:text-blue-800 ml-1 font-bold focus:outline-none">&times;</button>
                      </span>
                    ))}
                  </div>

                  {isFinancingMethodsOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsFinancingMethodsOpen(false)}></div>
                      <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 shadow-xl rounded-lg z-50 max-h-64 overflow-y-auto p-2">
                        {allFinancingMethods.map(method => (
                          <label key={method} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors">
                            <input 
                              type="checkbox" 
                              checked={financingMethods.includes(method)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setFinancingMethods([...financingMethods, method]);
                                } else {
                                  setFinancingMethods(financingMethods.filter(i => i !== method));
                                }
                              }}
                              className="w-4 h-4 text-[#3b82f6] border-gray-300 rounded focus:ring-[#3b82f6] cursor-pointer"
                            />
                            <span className="text-sm text-gray-700 font-medium">{method}</span>
                          </label>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Timeline to Close (in Days)</label>
                  <input 
                    type="number"
                    value={timelineToClose}
                    onChange={(e) => setTimelineToClose(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="e.g. 90"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Deal Breakers <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <textarea 
                    value={dealBreakers}
                    onChange={(e) => setDealBreakers(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#3b82f6] focus:border-[#3b82f6] outline-none transition-all bg-gray-50 focus:bg-white resize-y min-h-[100px]"
                    placeholder="List any strict deal breakers here..."
                  ></textarea>
                </div>
                <div className="flex gap-4 mt-8">
                  <button type="button" onClick={() => setCurrentStep(1)} className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-3.5 px-4 rounded-xl transition-colors shadow-xs text-base md:text-lg cursor-pointer">
                    Back
                  </button>
                  <button type="submit" className="w-2/3 bg-gradient-to-r from-[#0b63e5] to-[#0077ff] hover:from-[#0953c2] hover:to-[#0066db] active:scale-[0.99] text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-md shadow-blue-600/20 text-base md:text-lg cursor-pointer">
                    Create Account
                  </button>
                </div>
              </div>
            </form>
          )}

              {!isSubmitting && currentStep === 1 && !inviteToken && (
                <>
                  {/* Divider */}
                  <div className="flex items-center gap-3 my-4 md:my-5">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-xs md:text-sm font-medium text-slate-400">or</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  {/* Sign In Link */}
                  <p className="text-center text-xs sm:text-sm md:text-[15px] text-slate-500">
                    Already have an account?{" "}
                    <Link href="/dms/login" className="text-[#0b63e5] font-semibold hover:underline">
                      Sign in
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
