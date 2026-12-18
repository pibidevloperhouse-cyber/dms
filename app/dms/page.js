"use client";

import { useEffect, useRef, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Link from "next/link";
import DocumentWorkspaceHero from "@/components/landing/DocumentWorkspaceHero";
import ForestCard from "@/components/ForestCard";
import { FaBars, FaTimes, FaUserTie, FaBuilding, FaHandshake, FaChartLine, FaShieldAlt, FaFileContract, FaKey, FaSearch, FaChevronDown, FaPlus, FaMinus, FaServer, FaBriefcase, FaEnvelope, FaPhoneAlt, FaLinkedinIn, FaTwitter, FaHeadset, FaCalendarAlt, FaFileAlt, FaBookOpen } from "react-icons/fa";

const DMS_FEATURE_TABS = [
  {
    id: "marketplace",
    label: "Marketplace",
    steps: [
      {
        title: "Companies, Startups & Investors Recommendations",
        desc: "Discover high-fit counterparties with intelligent deal matching tailored to industry, valuation range, geography, and investment criteria.",
        image: "/images/marketplace-recommendations.jpg",
        imageAlt: "Companies, Startups & Investors Recommendations",
      },
      {
        title: "Two-Way Investor & Company Connections",
        desc: "Enable seamless two-way outreach—investors can connect with companies & startups on active deals, and companies can proactively invite qualified investors.",
        image: "/images/marketplace-two-way-connections.jpg",
        imageAlt: "Two-Way Investor & Company Connections",
      },
      {
        title: "Anonymous Teaser Creation",
        desc: "Build and publish confidential deal teasers that showcase key financials and growth highlights without disclosing your company's identity.",
        image: "/images/marketplace-teaser-creation.png",
        imageAlt: "Anonymous Teaser Creation",
      },
      {
        title: "Unified Deal Inbox",
        desc: "Manage all investor and company introductions, teaser inquiries, and NDA follow-ups from one centralized, real-time communication inbox.",
        image: "/images/marketplace-unified-inbox.jpg",
        imageAlt: "Unified Deal Inbox",
      },
    ],
  },
  {
    id: "deal-room",
    label: "Deal Room",
    steps: [
      {
        title: "Real-Time Deal Tracking",
        desc: "Monitor every stage of your transaction from initial interest to closing with live progress indicators and activity insights.",
        image: "/images/deal-room-tracking.png",
        imageAlt: "Real-Time Deal Tracking",
      },
      {
        title: "Multi-Deal Room Management",
        desc: "Create, organize, and switch effortlessly between multiple active deal rooms from one unified workspace.",
        image: "/images/deal-room-multi.png",
        imageAlt: "Multi-Deal Room Management",
      },
      {
        title: "Isolated Deal Rooms",
        desc: "Keep every transaction strictly compartmentalized with dedicated permissions, investor groups, and zero cross-deal data exposure.",
        image: "/images/deal-room-isolated.png",
        imageAlt: "Isolated Deal Rooms",
      },
      {
        title: "NDA-Gated Deal Room Access",
        desc: "Enforce mandatory digital NDA signatures before granting investors access to confidential deal documents and data rooms.",
        image: "/images/deal-room-nda.png",
        imageAlt: "NDA-Gated Deal Room Access",
      },
    ],
  },
  {
    id: "vdr",
    label: "VDR",
    steps: [
      {
        title: "NDA & DSC Verification",
        desc: "Enforce legally binding digital NDAs and Digital Signature Certificate (DSC) verification before granting access to sensitive files.",
        image: "/images/vdr-nda-dsc.png",
        imageAlt: "NDA & DSC Verification",
      },
      {
        title: "Dynamic User Watermarking",
        desc: "Automatically stamp every viewed and exported document with viewer identity, timestamp, and IP watermarks to deter leaks.",
        image: "/images/vdr-watermarking.png",
        imageAlt: "Dynamic User Watermarking",
      },
      {
        title: "Secure In-Browser Viewing",
        desc: "Restrict confidential files to protected view-only mode inside an encrypted browser viewer without local caching.",
        image: "/images/vdr-secure-viewing.png",
        imageAlt: "Secure In-Browser Viewing",
      },
      {
        title: "Controlled & Secure Downloads",
        desc: "Grant granular, permission-based download access with encrypted delivery and instant revocation at any time.",
        image: "/images/vdr-secure-downloads.png",
        imageAlt: "Controlled & Secure Downloads",
      },
      {
        title: "Suspicious Activity Prevention",
        desc: "Detect and block anomalous access patterns, unauthorized sharing attempts, and unusual download spikes in real time.",
        image: "/images/vdr-suspicious-activity.png",
        imageAlt: "Suspicious Activity Prevention",
      },
    ],
  },
  {
    id: "task-workflow",
    label: "Task & Workflow",
    steps: [
      {
        title: "Role-Based Access Control",
        desc: "Assign clear roles across companies, startups, investors, advisors, and legal teams so every participant sees only what they are authorized to handle.",
        image: "/images/workflow-rbac.png",
        imageAlt: "Role-Based Access Control",
      },
      {
        title: "Permission-Based Document Access",
        desc: "Control document-level view, upload, and approval permissions across workflow stages and stakeholder groups.",
        image: "/images/workflow-permissions.png",
        imageAlt: "Permission-Based Document Access",
      },
      {
        title: "Due Diligence Records",
        desc: "Maintain a structured, verifiable record of every due diligence checklist item, review status, and sign-off throughout the deal.",
        image: "/images/workflow-dd-records.jpg",
        imageAlt: "Due Diligence Records",
      },
    ],
  },
  {
    id: "communication",
    label: "Communication",
    steps: [
      {
        title: "Task-Based Communication",
        desc: "Keep discussions anchored directly to specific due diligence tasks and document requests so context is never lost.",
        image: "/images/comm-task-based.jpg",
        imageAlt: "Task-Based Communication",
      },
      {
        title: "Group-Based Communication",
        desc: "Collaborate seamlessly within dedicated channels for legal, financial, advisory, and internal deal teams.",
        image: "/images/comm-group-based.jpg",
        imageAlt: "Group-Based Communication",
      },
      {
        title: "Isolated Company & Investor Channels",
        desc: "Maintain strict separation between internal company discussions and external investor threads to prevent accidental cross-talk.",
        image: "/images/comm-isolated-channels.jpg",
        imageAlt: "Isolated Company & Investor Channels",
      },
    ],
  },
  {
    id: "audit-logs",
    label: "Audit & Logs",
    steps: [
      {
        title: "Stage-Gated Control Tracking",
        desc: "Log every deal stage transition, approval gate, and permission unlock with full timestamped accountability.",
        image: "/images/stage-gated-control-tracking.jpg",
        imageAlt: "Stage-Gated Control Tracking",
      },
      {
        title: "Task & Assignee Audit Trail",
        desc: "Track every task assignment, status update, and completion record with full assignee details and timestamps.",
        image: "/images/task-assignee-audit-trail.jpg",
        imageAlt: "Task & Assignee Audit Trail",
      },
      {
        title: "Risk Monitoring & Instant Alerts",
        desc: "Surface compliance gaps, overdue diligence items, and unusual access alerts in real time before they impact closing.",
        image: "/images/risk-monitoring-instant-alerts.jpg",
        imageAlt: "Risk Monitoring & Instant Alerts",
      },
    ],
  },
  {
    id: "bidding-close",
    label: "Bidding & Close",
    steps: [
      {
        title: "Guided LOI & Bid Submission",
        desc: "Collect standardized Letters of Intent (LOIs) with offer price, structure, and timeline terms.",
        image: "/images/bidding-loi.png",
        imageAlt: "Guided LOI & Bid Submission",
      },
      {
        title: "Side-by-Side Offer Comparison",
        desc: "Evaluate competing investor bids in one comparison matrix to select the strongest deal partner.",
        image: "/images/bidding-comparison.png",
        imageAlt: "Side-by-Side Offer Comparison",
      },
      {
        title: "Digital SPA & Deal Closing",
        desc: "Finalize closing checklists, execute the SPA via e-Signature, and archive the complete deal room.",
        image: "/images/bidding-spa-close.jpg",
        imageAlt: "Digital SPA & Deal Closing",
      },
    ],
  },
];

export default function DMSLanding() {
  const [activeDmsFeature, setActiveDmsFeature] = useState("marketplace");
  const [activeDmsStep, setActiveDmsStep] = useState(0);
  const [expandedDmsStep, setExpandedDmsStep] = useState(null);
  const [lineDrawn, setLineDrawn] = useState(true);

  const triggerLineAnimation = () => {
    setLineDrawn(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setLineDrawn(true);
      });
    });
  };
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState({
    products: false,
    owners: false,
    acquirers: false,
    resources: false,
    company: false,
  });

  const toggleMobileSubmenu = (menu) => {
    setMobileExpanded(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  const journeyRef = useRef(null);
  const mobileJourneyRef = useRef(null);
  const [roadProgress, setRoadProgress] = useState(0);
  const buyerJourneyRef = useRef(null);
  const [buyerProgress, setBuyerProgress] = useState(0);

  useEffect(() => {
    AOS.init({
      duration: 700,
      once: false,
      mirror: false,
      offset: 30,
      easing: 'ease-out-quad'
    });
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateProgress = () => {
      const vh = window.innerHeight;

      const activeJourneyEl =
        journeyRef.current && journeyRef.current.getBoundingClientRect().height > 0
          ? journeyRef.current
          : mobileJourneyRef.current;

      if (activeJourneyEl) {
        const rect = activeJourneyEl.getBoundingClientRect();
        if (rect.height > 0) {
          const startY = vh * 0.85;
          const totalScrollable = rect.height + vh * 0.35;
          const raw = (startY - rect.top) / totalScrollable;
          setRoadProgress(Math.max(0, Math.min(1, raw)));
        }
      }

      if (buyerJourneyRef.current) {
        const rect = buyerJourneyRef.current.getBoundingClientRect();
        const startY = vh * 0.88;
        const totalScrollable = Math.max(rect.height * 0.9, vh * 0.42);
        const raw = (startY - rect.top) / totalScrollable;
        setBuyerProgress(Math.max(0, Math.min(1, raw)));
      }
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <main className="overflow-x-hidden relative w-full bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 z-50 py-3 px-4 2xl:px-7 flex justify-between items-center gap-3">
        <div className="flex items-center gap-3 2xl:gap-6">
          <div className="text-lg xl:text-[19px] 2xl:text-2xl font-bold text-gray-800 flex-shrink-0 whitespace-nowrap">
            <Link href="/" className="flex items-center">
              <i className="fas fa-shield-alt text-[var(--brand)] mr-1.5 2xl:mr-2.5"></i>
              <span>Secure DMS</span>
            </Link>
          </div>

          <div className="hidden xl:flex items-center gap-2.5 2xl:gap-6 text-[12.5px] 2xl:text-[15px]">
            {/* Products Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer group-hover:text-[#2563eb]"
              >
                <span>Products</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-0 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-72">
                <div className="bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] py-2 w-full">
                  <a href="https://project-vdr-xi.vercel.app/" className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors group/item">
                    <div className="w-10 h-10 rounded-full bg-[var(--brand)]/10 text-[var(--brand)] flex items-center justify-center mr-3 group-hover/item:scale-110 transition-transform">
                      <FaServer />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 group-hover/item:text-[var(--brand)]">Virtual Data Room</div>
                      <div className="text-xs text-gray-500">Secure document sharing</div>
                    </div>
                  </a>
                  <Link href="/dms" className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors border-t border-gray-50 group/item">
                    <div className="w-10 h-10 rounded-full bg-[var(--brand)]/10 text-[var(--brand)] flex items-center justify-center mr-3 group-hover/item:scale-110 transition-transform">
                      <FaBriefcase />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 group-hover/item:text-[var(--brand)]">Deal Management System</div>
                      <div className="text-xs text-gray-500">End-to-end deal workflow</div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Marketplace */}
            <Link
              href="/dms/marketing"
              className="font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer"
            >
              Marketplace
            </Link>

            {/* 1. Owners Dropdown (img 1) */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Business Owners</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[590px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-7 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  {/* Top Banner */}
                  <div className="text-center pb-4 mb-5 border-b border-[#eef1f6]">
                    <Link href="/dms/register?role=advisor" className="inline-block group/title">
                      <h4 className="text-[21px] font-bold text-[#1f2738] group-hover/title:text-[#2563eb] transition-colors tracking-[-0.01em]">
                        Hire an M&A Advisor
                      </h4>
                    </Link>
                    <p className="text-[14.5px] text-[#4b5568] font-normal mt-1 leading-normal">
                      Partner With an Exit Consultant to Hire a Great M&A Advisor.
                    </p>
                  </div>

                  {/* 2 Columns */}
                  <div className="grid grid-cols-2 gap-x-10 gap-y-4">
                    <Link href="/business-owner/login" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Sell Your Business
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Sharpen Your Exit Plan. Assemble Your Deal Team. Avoid Costly Mistakes.
                      </p>
                    </Link>

                    <Link href="/dms/marketplace" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Investor Demand Report
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        How Many Investors Are Interested In Your Business?
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. M&A Advisors */}
            <button
              type="button"
              className="font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer"
            >
              M&A Advisors
            </button>

            {/* 3. Acquirers Dropdown (img 2) */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Investors</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[590px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-8 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  {/* 2 Columns */}
                  <div className="grid grid-cols-2 gap-x-10">
                    <Link href="/dms/marketplace/find_deal" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Source Actionable Deals
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Source Relevant Acquisition and Minority Equity Opportunities.
                      </p>
                    </Link>

                    <Link href="/dms/register" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Sell a Portfolio Company
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Run a Competitive Advisor Search for Your Next Portfolio Company Exit.
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Valuation Calculator */}
            <button
              type="button"
              className="font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer"
            >
              Valuation Calculator
            </button>

            {/* 5. Resources Dropdown (img 4) */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Resources</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[590px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-7 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  {/* Top Banner */}
                  <div className="text-center pb-4 mb-5 border-b border-[#eef1f6]">
                    <Link href="/dms" className="inline-block group/title">
                      <h4 className="text-[21px] font-bold text-[#1f2738] group-hover/title:text-[#2563eb] transition-colors tracking-[-0.01em]">
                        Middle Market Review
                      </h4>
                    </Link>
                    <p className="text-[14.5px] text-[#4b5568] font-normal mt-1 leading-normal">
                      Weekly Articles & Reports Covering Private Capital Markets.
                    </p>
                  </div>

                  {/* Resource Link */}
                  <div className="text-center">
                    <Link href="/dms" className="inline-block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Owner Resource Center
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Articles & Resources for Owners Preparing for an Exit.
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Company Dropdown (img 3) */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Company</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[640px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-7 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  {/* Top Banner */}
                  <div className="text-center pb-4 mb-5 border-b border-[#eef1f6]">
                    <Link href="/dms" className="inline-block group/title">
                      <h4 className="text-[21px] font-bold text-[#1f2738] group-hover/title:text-[#2563eb] transition-colors tracking-[-0.01em]">
                        About Us
                      </h4>
                    </Link>
                    <p className="text-[14.5px] text-[#4b5568] font-normal mt-1 leading-normal">
                      The Story Behind Our Private Deal Platform & the Team Building It.
                    </p>
                  </div>

                  {/* 2x2 Grid */}
                  <div className="grid grid-cols-2 gap-x-10 gap-y-6">
                    <Link href="/dms/marketplace" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Closed Deals
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        A Selection of Closed Transactions, Sorted by Industry.
                      </p>
                    </Link>

                    <Link href="/dms" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Member Reviews
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Video Testimonials and Written Reviews From Current Platform Members.
                      </p>
                    </Link>

                    <Link href="/dms" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Network Overview
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Review Network Composition and Recent Deal Activity.
                      </p>
                    </Link>

                    <Link href="/dms/marketplace/tracker" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Deal Flow Dashboard
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Analyze Live Deal Flow Activity and Market Trends.
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden xl:flex gap-2 2xl:gap-3 items-center justify-end flex-shrink-0">
          <Link href="/dms/login" className="btn-bo-hover px-3 py-1.5 2xl:px-5 2xl:py-2 text-xs xl:text-[12.5px] 2xl:text-sm border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700 whitespace-nowrap">Sign In</Link>
          <Link href="/dms/register" className="btn-bo-hover px-3 py-1.5 2xl:px-5 2xl:py-2 text-xs xl:text-[12.5px] 2xl:text-sm border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700 whitespace-nowrap bg-[var(--brand)]/5">Get Started</Link>
        </div>

        <button
          aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMobileMenuOpen}
          className="min-h-11 min-w-11 grid place-items-center xl:hidden text-2xl text-[var(--brand)] focus:outline-none"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed top-[64px] left-0 w-full bg-white shadow-md z-40 flex flex-col p-6 xl:hidden gap-4 border-t border-gray-100 animate-fade-in max-h-[calc(100dvh-64px)] overflow-y-auto">
          <div className="flex flex-col gap-2">
            {/* Products Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu('products')}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Products</span>
                <FaChevronDown className={`text-xs text-blue-600 transition-transform duration-300 ${mobileExpanded.products ? 'rotate-180' : ''}`} />
              </button>
              {mobileExpanded.products && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <a href="https://project-vdr-xi.vercel.app/" className="flex items-center px-4 py-2 text-gray-600 hover:text-[var(--brand)] font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                    <FaServer className="mr-3 text-[var(--brand)]" /> Virtual Data Room
                  </a>
                  <Link href="/dms" className="flex items-center px-4 py-2 text-gray-600 hover:text-[var(--brand)] font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                    <FaBriefcase className="mr-3 text-[var(--brand)]" /> Deal Management System
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/dms/marketing"
              className="w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Marketplace
            </Link>

            {/* Owners Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu('owners')}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Business Owners</span>
                <FaChevronDown className={`text-xs text-blue-600 transition-transform duration-300 ${mobileExpanded.owners ? 'rotate-180' : ''}`} />
              </button>
              {mobileExpanded.owners && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link href="/dms/register?role=advisor" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Hire an M&A Advisor</div>
                    <div className="text-xs text-gray-500 font-normal">Partner With an Exit Consultant to Hire a Great M&A Advisor.</div>
                  </Link>
                  <Link href="/business-owner/login" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Sell Your Business</div>
                    <div className="text-xs text-gray-500 font-normal">Sharpen Your Exit Plan. Assemble Your Deal Team.</div>
                  </Link>
                  <Link href="/dms/marketplace" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Investor Demand Report</div>
                    <div className="text-xs text-gray-500 font-normal">How Many Investors Are Interested In Your Business?</div>
                  </Link>
                </div>
              )}
            </div>

            <button type="button" className="w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left">
              M&A Advisors
            </button>

            {/* Acquirers Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu('acquirers')}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Investors</span>
                <FaChevronDown className={`text-xs text-blue-600 transition-transform duration-300 ${mobileExpanded.acquirers ? 'rotate-180' : ''}`} />
              </button>
              {mobileExpanded.acquirers && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link href="/dms/marketplace/find_deal" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Source Actionable Deals</div>
                    <div className="text-xs text-gray-500 font-normal">Source Relevant Acquisition and Minority Equity Opportunities.</div>
                  </Link>
                  <Link href="/dms/register" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Sell a Portfolio Company</div>
                    <div className="text-xs text-gray-500 font-normal">Run a Competitive Advisor Search for Your Next Portfolio Company Exit.</div>
                  </Link>
                </div>
              )}
            </div>

            <button type="button" className="w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left">
              Valuation Calculator
            </button>

            {/* Resources Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu('resources')}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Resources</span>
                <FaChevronDown className={`text-xs text-blue-600 transition-transform duration-300 ${mobileExpanded.resources ? 'rotate-180' : ''}`} />
              </button>
              {mobileExpanded.resources && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link href="/dms" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Middle Market Review</div>
                    <div className="text-xs text-gray-500 font-normal">Weekly Articles & Reports Covering Private Capital Markets.</div>
                  </Link>
                  <Link href="/dms" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Owner Resource Center</div>
                    <div className="text-xs text-gray-500 font-normal">Articles & Resources for Owners Preparing for an Exit.</div>
                  </Link>
                </div>
              )}
            </div>

            {/* Company Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu('company')}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Company</span>
                <FaChevronDown className={`text-xs text-blue-600 transition-transform duration-300 ${mobileExpanded.company ? 'rotate-180' : ''}`} />
              </button>
              {mobileExpanded.company && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link href="/dms" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>About Us</div>
                    <div className="text-xs text-gray-500 font-normal">The Story Behind Our Private Deal Platform.</div>
                  </Link>
                  <Link href="/dms/marketplace" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Closed Deals</div>
                    <div className="text-xs text-gray-500 font-normal">A Selection of Closed Transactions.</div>
                  </Link>
                  <Link href="/dms" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Member Reviews</div>
                    <div className="text-xs text-gray-500 font-normal">Video Testimonials and Written Reviews.</div>
                  </Link>
                  <Link href="/dms" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Network Overview</div>
                    <div className="text-xs text-gray-500 font-normal">Review Network Composition and Deal Activity.</div>
                  </Link>
                  <Link href="/dms/marketplace/tracker" className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold" onClick={() => setIsMobileMenuOpen(false)}>
                    <div>Deal Flow Dashboard</div>
                    <div className="text-xs text-gray-500 font-normal">Analyze Live Deal Flow Activity and Market Trends.</div>
                  </Link>
                </div>
              )}
            </div>
          </div>
          <Link href="/dms/login" className="btn-bo-hover w-full text-center px-5 py-3 border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700" onClick={() => setIsMobileMenuOpen(false)}>Sign In</Link>
          <Link href="/dms/register" className="btn-bo-hover w-full text-center px-5 py-3 border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700 bg-[var(--brand)]/5" onClick={() => setIsMobileMenuOpen(false)}>Get Started</Link>
        </div>
      )}

      {/* Document Workspace Hero Section */}
      <DocumentWorkspaceHero
        headlinePrimary="Move your deal forward."
        headlineAccent="From first interest to close."
        description="Discover opportunities, manage due diligence, and share deal documents with the right people at each stage."
        primaryActionText="Sell your business"
        primaryActionHref="/business-owner/login"
        secondaryActionText="Find a deal"
        secondaryActionHref="/dms/marketplace/find_deal"
        supportsPrivateByDefault={true}
        supportsAccessControls={true}
      />

      {/* Forest of the Future Card Banner */}
      <ForestCard />

      {/* Structured Deal Transformation Section (Below DMS Modules) */}
      <section className="pt-6 md:pt-10 pb-12 md:pb-16 px-4 md:px-6 bg-white relative overflow-hidden">
        {/* Mobile Background Design: Multi-strand Curved Corner Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 600"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full lg:hidden"
        >
          {/* Top-right sweeping curved strands */}
          <g stroke="#2ec4b6" strokeOpacity="0.22" strokeWidth="1.75" strokeLinecap="round">
            <path d="M270,-10 C290,55 345,105 415,125" />
            <path d="M288,-10 C305,48 355,95 415,112" />
            <path d="M306,-10 C320,42 365,85 415,98" />
            <path d="M324,-10 C335,36 375,75 415,85" />
          </g>
          {/* Bottom-left sweeping curved strands */}
          <g stroke="#1f6fb2" strokeOpacity="0.16" strokeWidth="1.75" strokeLinecap="round">
            <path d="M-15,470 C55,485 110,535 125,610" />
            <path d="M-15,486 C48,500 98,545 110,610" />
            <path d="M-15,502 C40,515 86,555 96,610" />
            <path d="M-15,518 C32,530 74,565 82,610" />
          </g>
        </svg>

        {/* Decorative Flowing Wave Ribbon Line (Desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id="dmsWaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
              <stop offset="50%" stopColor="#06d6c8" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#1f6fb2" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          {/* Soft Thick Ribbon: Left-Mid -> Center-Dip -> Top-Right (Animates on Click) */}
          <path
            d="M0,260 C260,260 440,400 720,380 C1020,360 1240,120 1480,50"
            pathLength={1}
            stroke="url(#dmsWaveStroke)"
            strokeWidth="64"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              strokeDasharray: 1,
              strokeDashoffset: lineDrawn ? 0 : 1,
              transition: lineDrawn
                ? "stroke-dashoffset 1.8s cubic-bezier(0.16, 1, 0.3, 1)"
                : "none",
            }}
          />
        </svg>

        <div className="w-full max-w-[1440px] mx-auto relative z-10">
          {/* Mobile Layout (< lg): Clean Tabbed Accordion Matching Reference */}
          <div className="lg:hidden" data-aos="fade-up">
            <h2 className="text-3xl font-extrabold text-[#0f172a] tracking-tight">
              DMS Feature
            </h2>
            <p className="text-sm text-[#505b6f] mt-1.5 leading-relaxed">
              Explore the capabilities behind seamless deal management.
            </p>

            {/* Mobile Horizontal Underline Tabs */}
            <nav
              aria-label="DMS Feature modules mobile"
              className="flex items-center gap-5 overflow-x-auto border-b border-slate-200 mt-4"
            >
              {DMS_FEATURE_TABS.map((tab) => {
                const isActive = activeDmsFeature === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveDmsFeature(tab.id);
                      setActiveDmsStep(0);
                      setExpandedDmsStep(0);
                      triggerLineAnimation();
                    }}
                    className={`whitespace-nowrap pb-2.5 text-sm font-semibold transition-colors cursor-pointer border-b-[4px] -mb-[1px] ${
                      isActive
                        ? "text-[#1f6fb2] border-[#2ec4b6]"
                        : "text-slate-500 border-transparent hover:text-slate-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {(() => {
              const currentTab = DMS_FEATURE_TABS.find((t) => t.id === activeDmsFeature) || DMS_FEATURE_TABS[0];
              const fallbackImages = [
                { src: "/images/dms-step-1.jpg", alt: "Confidential Deal Setup and Analytics" },
                { src: "/images/dms-step-2.jpg", alt: "Digital NDA Signature and Virtual Data Room" },
                { src: "/images/dms-step-3.jpg", alt: "Bidding Comparison and Digital SPA Closing" },
              ];
              const mobileExpanded = expandedDmsStep === null ? 0 : expandedDmsStep;

              return (
                <div>
                  <div className="flex items-center justify-between mt-5 mb-2">
                    <h3 className="text-base font-bold text-[#0f172a]">
                      {currentTab.label} features
                    </h3>
                    <span className="text-xs font-medium text-slate-500">
                      {String(currentTab.steps.length).padStart(2, "0")} Features
                    </span>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {currentTab.steps.map((step, idx) => {
                      const isOpen = mobileExpanded === idx;
                      const stepImg = step.image
                        ? { src: step.image, alt: step.imageAlt || step.title }
                        : fallbackImages[idx % fallbackImages.length];

                      return (
                        <div key={step.title} className="py-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveDmsStep(idx);
                              setExpandedDmsStep(isOpen ? -1 : idx);
                            }}
                            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-xs font-mono font-semibold text-[#1f6fb2] shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <span
                                className={`text-sm font-semibold leading-snug ${
                                  isOpen ? "text-[#1f6fb2]" : "text-[#0f172a]"
                                }`}
                              >
                                {step.title}
                              </span>
                            </div>
                            <span className="text-[#1f6fb2] text-sm font-bold shrink-0">
                              {isOpen ? "−" : "+"}
                            </span>
                          </button>

                          {isOpen && (
                            <div className="mt-2.5 pl-7">
                              <p className="text-xs text-[#505b6f] leading-relaxed mb-3">
                                {step.desc}
                              </p>
                              <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-slate-50/70 p-2 shadow-xs">
                                <img
                                  src={stepImg.src}
                                  alt={stepImg.alt}
                                  className="w-full h-auto max-h-[240px] object-contain rounded-lg block mx-auto"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Desktop Layout (lg+): Preserved */}
          <div className="hidden lg:block">
          {/* Top Row: DMS Feature Title + Horizontal Module Navbar */}
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-6 md:mb-8" data-aos="fade-up">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight flex-shrink-0 md:pl-8 lg:pl-14 xl:pl-16">
              DMS Feature
            </h2>

            <nav
              aria-label="DMS Feature modules"
              className="flex items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80 overflow-x-auto max-w-full"
            >
              {DMS_FEATURE_TABS.map((tab) => {
                const isActive = activeDmsFeature === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveDmsFeature(tab.id);
                      setActiveDmsStep(0);
                      setExpandedDmsStep(null);
                      triggerLineAnimation();
                    }}
                    className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-[var(--brand)] to-[#0ea5e9] text-white shadow-sm"
                        : "text-[#4b5568] hover:text-[#0f172a] hover:bg-white/80"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {(() => {
            const currentTab = DMS_FEATURE_TABS.find((t) => t.id === activeDmsFeature) || DMS_FEATURE_TABS[0];
            const safeStepIdx = activeDmsStep < currentTab.steps.length ? activeDmsStep : 0;
            const activeStep = currentTab.steps[safeStepIdx];
            const fallbackImages = [
              { src: "/images/dms-step-1.jpg", alt: "Confidential Deal Setup and Analytics" },
              { src: "/images/dms-step-2.jpg", alt: "Digital NDA Signature and Virtual Data Room" },
              { src: "/images/dms-step-3.jpg", alt: "Bidding Comparison and Digital SPA Closing" },
            ];
            const activeImage = activeStep.image
              ? { src: activeStep.image, alt: activeStep.imageAlt || activeStep.title }
              : fallbackImages[safeStepIdx % fallbackImages.length];

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start" data-aos="fade-up">
                {/* Left Side: Vertical Feature List */}
                <div className="lg:col-span-4 flex md:pl-8 lg:pl-14 xl:pl-16">
                  <div
                    role="tablist"
                    aria-label={`${currentTab.label} features`}
                    className="w-full flex flex-col gap-2 bg-slate-100/90 p-3 rounded-2xl border border-slate-200/80 shadow-xs"
                  >
                    {currentTab.steps.map((step, idx) => {
                      const isStepActive = idx === safeStepIdx;
                      const isStepExpanded = expandedDmsStep === idx;
                      return (
                        <div
                          key={step.title}
                          role="tab"
                          tabIndex={0}
                          aria-selected={isStepActive}
                          onClick={() => {
                            setActiveDmsStep(idx);
                            triggerLineAnimation();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setActiveDmsStep(idx);
                              triggerLineAnimation();
                            }
                          }}
                          className={`w-full px-4 py-3 ${
                            isStepExpanded ? "min-h-[68px]" : "h-[68px]"
                          } rounded-xl text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer flex flex-col justify-center text-left ${
                            isStepActive
                              ? "bg-gradient-to-r from-[var(--brand)] to-[#0ea5e9] text-white shadow-sm"
                              : "bg-white/70 text-[#4b5568] hover:text-[#0f172a] hover:bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 w-full">
                            <span className="leading-snug">{step.title}</span>
                            <button
                              type="button"
                              aria-label={isStepExpanded ? `Collapse ${step.title} description` : `Expand ${step.title} description`}
                              aria-expanded={isStepExpanded}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDmsStep(idx);
                                setExpandedDmsStep(isStepExpanded ? null : idx);
                                triggerLineAnimation();
                              }}
                              className={`w-7 h-7 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors duration-200 cursor-pointer ${
                                isStepActive
                                  ? "border-white/70 text-white hover:bg-white/15"
                                  : "border-slate-300 text-slate-500 hover:border-slate-400 hover:bg-slate-100"
                              }`}
                            >
                              {isStepExpanded ? (
                                <FaMinus className="text-[11px]" />
                              ) : (
                                <FaPlus className="text-[11px]" />
                              )}
                            </button>
                          </div>

                          {isStepExpanded && (
                            <p
                              className={`mt-2 text-xs sm:text-sm font-normal leading-relaxed ${
                                isStepActive ? "text-white/90" : "text-[#505b6f]"
                              }`}
                            >
                              {step.desc}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Side: Single Active Feature Image Showcase (Fixed Size) */}
                <div className="lg:col-span-8 h-[320px] sm:h-[420px] flex items-center justify-center">
                  <img
                    src={activeImage.src}
                    alt={activeImage.alt}
                    className="w-auto max-w-full h-auto max-h-full object-contain rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.1)] border border-slate-200/70 block contrast-[1.04] brightness-[1.01]"
                  />
                </div>
              </div>
            );
          })()}
          </div>
        </div>
      </section>

      {/* The Seller's Journey */}
      <section className="pt-24 pb-0 px-4 md:px-16 bg-[#f1f5fb] relative overflow-hidden">
        {/* Decorative dot-matrix patterns in corners */}
        <div
          className="pointer-events-none absolute top-10 left-8 w-44 h-44 opacity-35"
          style={{
            backgroundImage: "radial-gradient(#94a3b8 2px, transparent 2px)",
            backgroundSize: "16px 16px",
          }}
        />
        <div
          className="pointer-events-none absolute bottom-10 right-8 w-44 h-44 opacity-35"
          style={{
            backgroundImage: "radial-gradient(#94a3b8 2px, transparent 2px)",
            backgroundSize: "16px 16px",
          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12 lg:mb-0 lg:text-left lg:absolute lg:left-[3%] lg:top-[10px] lg:max-w-xl z-20" data-aos="fade-up">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight mb-3">Companies &amp; Startups Journey</h2>
            <p className="text-lg md:text-xl text-[#4b5568]">A seamless pathway to list, market, and sell your company.</p>
          </div>

          {/* Desktop Winding Road Journey */}
          <div ref={journeyRef} className="hidden lg:block relative w-full h-[1080px]">
            <svg
              className="w-full h-full"
              viewBox="0 0 1000 1080"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="sellerRoadGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06d6c8" />
                  <stop offset="50%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
                <mask id="sellerRoadRevealMask">
                  <path
                    d="M 790 155 Q 790 200 745 200 L 250 200 A 165 165 0 0 0 250 530 L 750 530 A 165 165 0 0 1 750 860 L 220 860 A 100 100 0 0 0 120 960 L 120 1080"
                    stroke="white"
                    strokeWidth="64"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - roadProgress}
                  />
                </mask>
              </defs>

              <g mask="url(#sellerRoadRevealMask)">
                {/* Dashed lead-in from Card 1 (top-right) to road start */}
                <path
                  d="M 790 155 Q 790 200 745 200 L 360 200"
                  stroke="#06d6c8"
                  strokeWidth="3"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                />
                {/* Wide gradient road track */}
                <path
                  d="M 360 200 L 250 200 A 165 165 0 0 0 250 530 L 750 530 A 165 165 0 0 1 750 860 L 220 860 A 100 100 0 0 0 120 960 L 120 1080"
                  stroke="url(#sellerRoadGradient)"
                  strokeWidth="52"
                  strokeLinecap="butt"
                  strokeLinejoin="round"
                />
                {/* Crisp white dashed center line */}
                <path
                  d="M 360 200 L 250 200 A 165 165 0 0 0 250 530 L 750 530 A 165 165 0 0 1 750 860 L 220 860 A 100 100 0 0 0 120 960 L 120 1080"
                  stroke="#ffffff"
                  strokeOpacity="0.9"
                  strokeWidth="3"
                  strokeDasharray="10 10"
                  strokeLinecap="round"
                />
              </g>
            </svg>

            {/* Card 1 (Top-Right) with 01 badge */}
            <div className={`absolute right-[2%] top-[0px] w-[460px] overflow-visible bg-gradient-to-br from-white via-[#f5f8ff] to-[#eaf1ff] p-7 rounded-2xl shadow-[0_10px_30px_rgba(15,78,165,0.08)] border border-[#d6e4ff] hover:border-[var(--brand)]/50 hover:shadow-[0_16px_40px_rgba(15,78,165,0.14)] transition-all duration-500 group z-20 ${roadProgress >= 0.04 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-[var(--brand)] to-[#2563eb]" />
              <div className="absolute -left-5 -top-5 w-14 h-14 rounded-full bg-[var(--brand)] text-white ring-4 ring-white shadow-md flex items-center justify-center text-base font-extrabold">
                01
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--brand)] text-white flex items-center justify-center text-xl flex-shrink-0 shadow-sm">
                  <FaBriefcase />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-[#1f2738] mb-2 group-hover:text-[var(--brand)] transition-colors">Onboarding & Project Creation</h3>
                  <p className="text-[#505b6f] text-[15px] leading-relaxed">Sign up and create a confidential project with industry and revenue metrics—hidden from the public.</p>
                </div>
              </div>
            </div>

            {/* Road Dot: Stage 1 (Start of wide road) */}
            <div className={`absolute left-[36%] top-[200px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.16 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
              <div className="absolute top-12 w-60 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">1. Register &amp; Setup Project</p>
                <p className="text-sm text-[#505b6f] mt-0.5">Confidential deal profile</p>
              </div>
            </div>

            {/* Milestone 02 on Track 2 */}
            <div className={`absolute left-[25%] top-[530px] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#2563eb] text-white ring-4 ring-white shadow-md flex items-center justify-center text-base font-extrabold z-20 transition-all duration-500 ${roadProgress >= 0.34 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              02
            </div>
            {/* Road Dots: Stages 2, 3, 4 */}
            <div className={`absolute left-[42%] top-[530px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.43 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="absolute bottom-12 w-44 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">2. Create Teaser &amp; Accept Requests</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
            </div>
            <div className={`absolute left-[59%] top-[530px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.50 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="absolute bottom-12 w-44 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">3. Sign NDA &amp; Create Deal Room</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
            </div>
            <div className={`absolute left-[75%] top-[530px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.57 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="absolute bottom-12 w-44 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">4. VDR (Virtual Data Room)</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
            </div>
            {/* Card 2 */}
            <div className={`absolute left-[4%] top-[576px] w-[390px] overflow-hidden bg-gradient-to-br from-white via-[#f3f8ff] to-[#e5f0ff] p-6 rounded-2xl shadow-[0_10px_30px_rgba(37,99,235,0.08)] border border-[#cfe0ff] hover:border-[#2563eb]/50 hover:shadow-[0_16px_40px_rgba(37,99,235,0.14)] transition-all duration-500 group z-10 ${roadProgress >= 0.36 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2563eb] to-[#38bdf8]" />
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#2563eb] text-white flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                  <FaFileContract />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-[#1f2738] mb-1.5 group-hover:text-[#2563eb] transition-colors">VDR Setup & Teaser Publishing</h3>
                  <p className="text-[#505b6f] text-sm leading-relaxed">Publish an anonymous Teaser, approve investor requests, enforce NDAs, and organize your Virtual Data Room.</p>
                </div>
              </div>
            </div>

            {/* Milestone 03 on Track 3 (Right side, entering from U-turn) */}
            <div className={`absolute left-[75%] top-[860px] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[var(--brand-secondary)] text-white ring-4 ring-white shadow-md flex items-center justify-center text-base font-extrabold z-20 transition-all duration-500 ${roadProgress >= 0.68 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              03
            </div>
            {/* Road Dots: Stages 5, 6, 7 (flowing right-to-left) */}
            <div className={`absolute left-[60%] top-[860px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.74 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="absolute bottom-12 w-44 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">5. Due Diligence (Q&amp;A &amp; Review)</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
            </div>
            <div className={`absolute left-[43%] top-[860px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.80 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="absolute bottom-12 w-44 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">6. Bidding (Offer Comparison)</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
            </div>
            <div className={`absolute left-[25%] top-[860px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-500 ${roadProgress >= 0.86 ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none"}`}>
              <div className="absolute bottom-12 w-44 text-center">
                <p className="text-[15px] font-bold text-[#1f2738] leading-snug">7. Closing (SPA &amp; Deal Done!)</p>
              </div>
              <div className="w-5 h-5 rounded-full bg-[#1e293b] ring-4 ring-white shadow-sm" />
            </div>
            {/* Card 3 */}
            <div className={`absolute right-[3%] top-[906px] w-[440px] overflow-hidden bg-gradient-to-br from-white via-[#f2fbfc] to-[#e3f5f7] p-6 rounded-2xl shadow-[0_10px_30px_rgba(28,127,159,0.08)] border border-[#cbeaf0] hover:border-[var(--brand-secondary)]/55 hover:shadow-[0_16px_40px_rgba(28,127,159,0.16)] transition-all duration-500 group z-10 ${roadProgress >= 0.70 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--brand-secondary)] to-[#0ea5e9]" />
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[var(--brand-secondary)] text-white flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                  <FaHandshake />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-[#1f2738] mb-1.5 group-hover:text-[var(--brand-secondary)] transition-colors">Monitor, Q&A & Close</h3>
                  <p className="text-[#505b6f] text-sm leading-relaxed">Manage due diligence Q&amp;As, compare investor offers, and close the deal with a digitally signed SPA.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile / Tablet Winding S-Curve Road (Compact Height, Smooth Bezier Curves) */}
          <div ref={mobileJourneyRef} className="lg:hidden relative w-full h-[1060px]">
            <svg
              className="w-full h-full"
              viewBox="0 0 360 1060"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="sellerMobileRoadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#06d6c8" />
                  <stop offset="50%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
                <mask id="sellerMobileRoadMask">
                  <path
                    d="M 135 55 C 10 55, 10 265, 135 265 L 215 265 C 350 265, 350 520, 215 520 L 125 520 C 15 520, 15 685, 125 685 L 215 685 C 350 685, 350 890, 215 890 L 95 890 C 40 890, 40 930, 40 960 L 40 1060"
                    stroke="white"
                    strokeWidth="44"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - roadProgress}
                  />
                </mask>
              </defs>

              <g mask="url(#sellerMobileRoadMask)">
                {/* Wide gradient road track starting from Card 01 */}
                <path
                  d="M 135 55 C 10 55, 10 265, 135 265 L 215 265 C 350 265, 350 520, 215 520 L 125 520 C 15 520, 15 685, 125 685 L 215 685 C 350 685, 350 890, 215 890 L 95 890 C 40 890, 40 930, 40 960 L 40 1060"
                  stroke="url(#sellerMobileRoadGrad)"
                  strokeWidth="28"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Crisp white dashed center line */}
                <path
                  d="M 135 55 C 10 55, 10 265, 135 265 L 215 265 C 350 265, 350 520, 215 520 L 125 520 C 15 520, 15 685, 125 685 L 215 685 C 350 685, 350 890, 215 890 L 95 890 C 40 890, 40 930, 40 960 L 40 1060"
                  stroke="#ffffff"
                  strokeOpacity="0.92"
                  strokeWidth="2.2"
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                />
              </g>
            </svg>

            {/* Card 01 (First at Top-Right, Road Starts Here) */}
            <div className={`absolute right-0 top-0 w-[68%] bg-gradient-to-br from-white via-[#f5f8ff] to-[#eaf1ff] p-3.5 rounded-2xl shadow-md border border-[#d6e4ff] z-20 transition-all duration-500 ${roadProgress >= 0.02 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"}`}>
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-[var(--brand)] to-[#2563eb]" />
              <div className="absolute -left-5 -top-3 w-9 h-9 rounded-full bg-[var(--brand)] text-white ring-4 ring-white shadow flex items-center justify-center text-xs font-extrabold">
                01
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[var(--brand)] text-white flex items-center justify-center text-xs shrink-0 shadow-xs">
                  <FaBriefcase />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#1f2738] leading-snug">Onboarding &amp; Project Creation</h3>
                  <p className="text-[11px] text-[#505b6f] mt-1 leading-relaxed">Sign up and create a confidential project with industry and revenue metrics—hidden from the public.</p>
                </div>
              </div>
            </div>

            {/* Dot 1 on Left Curve + Step 1 Pill */}
            <div className={`absolute left-[14.5%] top-[208px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.12 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-[20%] right-2 top-[184px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.14 ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2"}`}>
              <div className="w-7 h-7 rounded-lg bg-[#eaf1ff] flex items-center justify-center text-[#1f6fb2] text-xs shrink-0">
                <FaUserTie />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1f2738] leading-tight">1. Register &amp; Setup Project</p>
                <p className="text-[11px] text-[#505b6f]">Confidential deal profile</p>
              </div>
            </div>

            {/* Dot 2 on Right Curve + Step 2 Pill */}
            <div className={`absolute left-[82%] top-[325px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.28 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-2 right-[23%] top-[304px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.30 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] shrink-0" />
              <p className="text-xs font-bold text-[#1f2738] leading-snug">2. Create Teaser &amp; Accept Requests</p>
            </div>

            {/* Dot 3 on Right Curve + Step 3 Pill */}
            <div className={`absolute left-[88%] top-[392px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.35 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-2 right-[18%] top-[371px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.37 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] shrink-0" />
              <p className="text-xs font-bold text-[#1f2738] leading-snug">3. Sign NDA &amp; Create Deal Room</p>
            </div>

            {/* Dot 4 on Right Curve + Step 4 Pill */}
            <div className={`absolute left-[82%] top-[460px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.42 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-2 right-[23%] top-[439px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.44 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
              <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9] shrink-0" />
              <p className="text-xs font-bold text-[#1f2738] leading-snug">4. VDR (Virtual Data Room)</p>
            </div>

            {/* Milestone 02 Badge (Next to Card 02 on the left curve) + Card 02 */}
            <div className={`absolute left-[11.8%] top-[600px] -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#2563eb] text-white ring-4 ring-white shadow flex items-center justify-center text-xs font-extrabold z-30 transition-all duration-500 ${roadProgress >= 0.48 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
              02
            </div>
            <div className={`absolute left-[22%] right-1 top-[550px] bg-gradient-to-br from-white via-[#f3f8ff] to-[#e5f0ff] p-3 rounded-2xl shadow-md border border-[#cfe0ff] z-20 transition-all duration-500 ${roadProgress >= 0.50 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"}`}>
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-[#2563eb] to-[#38bdf8]" />
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#2563eb] text-white flex items-center justify-center text-xs shrink-0 shadow-xs">
                  <FaFileContract />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#1f2738] leading-snug">VDR Setup &amp; Teaser Publishing</h3>
                  <p className="text-[10.5px] text-[#505b6f] mt-0.5 leading-snug">Publish an anonymous Teaser, approve investor requests, enforce NDAs, and organize your Virtual Data Room.</p>
                </div>
              </div>
            </div>

            {/* Milestone 03 Badge (Next to Card 03 on the bottom road) */}
            <div className={`absolute left-[11.1%] top-[965px] -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[var(--brand-secondary)] text-white ring-4 ring-white shadow flex items-center justify-center text-xs font-extrabold z-30 transition-all duration-500 ${roadProgress >= 0.86 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}>
              03
            </div>

            {/* Dot 5 on Right Curve + Step 5 Pill */}
            <div className={`absolute left-[82%] top-[735px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.70 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-2 right-[23%] top-[714px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.72 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-secondary)] shrink-0" />
              <p className="text-xs font-bold text-[#1f2738] leading-snug">5. Due Diligence (Q&amp;A &amp; Review)</p>
            </div>

            {/* Dot 6 on Right Curve + Step 6 Pill */}
            <div className={`absolute left-[88%] top-[788px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.76 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-2 right-[18%] top-[767px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.78 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-secondary)] shrink-0" />
              <p className="text-xs font-bold text-[#1f2738] leading-snug">6. Bidding (Offer Comparison)</p>
            </div>

            {/* Dot 7 on Right Curve + Step 7 Pill */}
            <div className={`absolute left-[82%] top-[840px] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1e293b] ring-3 ring-white shadow z-20 transition-all duration-500 ${roadProgress >= 0.82 ? "opacity-100 scale-100" : "opacity-0 scale-75"}`} />
            <div className={`absolute left-2 right-[23%] top-[819px] z-20 flex items-center gap-2.5 bg-white/95 px-3 py-2 rounded-2xl shadow-sm border border-slate-200/80 transition-all duration-500 ${roadProgress >= 0.84 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-secondary)] shrink-0" />
              <p className="text-xs font-bold text-[#1f2738] leading-snug">7. Closing (SPA &amp; Deal Done!)</p>
            </div>

            {/* Card 03 (Bottom) */}
            <div className={`absolute left-[20%] right-1 top-[920px] bg-gradient-to-br from-white via-[#f2fbfc] to-[#e3f5f7] p-3 rounded-2xl shadow-md border border-[#cbeaf0] z-20 transition-all duration-500 ${roadProgress >= 0.88 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"}`}>
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-[var(--brand-secondary)] to-[#0ea5e9]" />
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[var(--brand-secondary)] text-white flex items-center justify-center text-xs shrink-0 shadow-xs">
                  <FaHandshake />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#1f2738] leading-snug">Monitor, Q&amp;A &amp; Close</h3>
                  <p className="text-[10.5px] text-[#505b6f] mt-0.5 leading-snug">Manage due diligence Q&amp;As, compare investor offers, and close the deal with a digitally signed SPA.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Buyer's Journey */}
      <section className="py-24 px-4 md:px-16 bg-gradient-to-br from-[#0F4EA5] via-[#1d63cc] to-[#2b7fff] relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="mb-12" data-aos="fade-up">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-3">The Investors Journey</h2>
            <p className="text-lg md:text-xl text-blue-100 max-w-2xl">Discover, analyze, and acquire premium businesses with confidence.</p>
          </div>

          <div ref={buyerJourneyRef} className="relative">
            {/* Continuous Orange Wave Across All 4 Phase Cards (Desktop) */}
            <div className="hidden lg:block pointer-events-none absolute -left-[25%] -right-[25%] bottom-6 h-40 z-10">
              <svg
                className="w-full h-full"
                viewBox="-300 0 1800 160"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M -300 115 C -140 105, 10 40, 144 40 C 246 40, 346 120, 448 120 C 550 120, 650 40, 752 40 C 854 40, 954 120, 1056 120 C 1190 120, 1340 55, 1500 45"
                  stroke="#fb7c3c"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={1 - buyerProgress}
                />
              </svg>
            </div>

            {/* Solid Black Dots Layer (Always Above Orange Wave) */}
            <div className="hidden lg:grid lg:grid-cols-4 gap-5 pointer-events-none absolute left-0 right-0 bottom-6 h-40 z-20">
              <div className="relative">
                <div className={`absolute left-1/2 top-[40px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm transition-opacity duration-500 ${buyerProgress >= 0.12 ? "opacity-100" : "opacity-0"}`} />
              </div>
              <div className="relative">
                <div className={`absolute left-1/2 top-[120px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm transition-opacity duration-500 ${buyerProgress >= 0.35 ? "opacity-100" : "opacity-0"}`} />
              </div>
              <div className="relative">
                <div className={`absolute left-1/2 top-[40px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm transition-opacity duration-500 ${buyerProgress >= 0.58 ? "opacity-100" : "opacity-0"}`} />
              </div>
              <div className="relative">
                <div className={`absolute left-1/2 top-[120px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm transition-opacity duration-500 ${buyerProgress >= 0.80 ? "opacity-100" : "opacity-0"}`} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Phase 1 (Peak -> Pill Below) */}
              <div className={`bg-white rounded-3xl p-6 pb-6 shadow-[0_20px_50px_rgba(15,23,42,0.18)] flex flex-col justify-between min-h-0 lg:min-h-[380px] relative transition-all duration-500 ${buyerProgress >= 0.12 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"}`}>
                <div className="text-center relative z-10" data-aos="fade-up" data-aos-delay="0">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">Phase 1</span>
                  <h3 className="text-xl font-extrabold text-[#111827] mt-1 mb-2">Explore Marketplace</h3>
                  <p className="text-sm text-[#4b5563] leading-relaxed">Browse anonymous teasers on our Deal Marketplace to find the perfect acquisition target.</p>
                </div>

                {/* Wave Node + Insight Pill (Desktop) */}
                <div className="hidden lg:block relative h-40 z-20">
                  <div className="absolute left-1/2 top-[40px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm" />
                  <div className="absolute left-1/2 top-[50px] -translate-x-1/2 flex flex-col items-center">
                    <div className="w-0.5 h-5 bg-[#18181b]" />
                    <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2 whitespace-nowrap">
                      <FaSearch className="text-[#fb7c3c]" />
                      <span>Browse Teasers</span>
                    </div>
                  </div>
                </div>

                {/* Mobile Badge */}
                <div className="lg:hidden mt-6 pt-4 border-t-2 border-[#fb7c3c]/40 flex justify-center">
                  <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                    <FaSearch className="text-[#fb7c3c]" />
                    <span>Browse Teasers</span>
                  </div>
                </div>
              </div>

              {/* Phase 2 (Trough -> Pill Above) */}
              <div className={`bg-white rounded-3xl p-6 pb-6 shadow-[0_20px_50px_rgba(15,23,42,0.18)] flex flex-col justify-between min-h-0 lg:min-h-[380px] relative transition-all duration-500 ${buyerProgress >= 0.35 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"}`}>
                <div className="text-center relative z-10" data-aos="fade-up" data-aos-delay="100">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">Phase 2</span>
                  <h3 className="text-xl font-extrabold text-[#111827] mt-1 mb-2">Request Access &amp; Sign NDA</h3>
                  <p className="text-sm text-[#4b5563] leading-relaxed">Express interest and instantly sign a digital e-Signature NDA upon Company approval.</p>
                </div>

                {/* Wave Node + Insight Pill (Desktop) */}
                <div className="hidden lg:block relative h-40 z-20">
                  <div className="absolute left-1/2 bottom-[50px] -translate-x-1/2 flex flex-col items-center">
                    <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2 whitespace-nowrap">
                      <FaKey className="text-[#fb7c3c]" />
                      <span>e-Signature NDA</span>
                    </div>
                    <div className="w-0.5 h-5 bg-[#18181b]" />
                  </div>
                  <div className="absolute left-1/2 top-[120px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm" />
                </div>

                {/* Mobile Badge */}
                <div className="lg:hidden mt-6 pt-4 border-t-2 border-[#fb7c3c]/40 flex justify-center">
                  <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                    <FaKey className="text-[#fb7c3c]" />
                    <span>e-Signature NDA</span>
                  </div>
                </div>
              </div>

              {/* Phase 3 (Peak -> Pill Below) */}
              <div className={`bg-white rounded-3xl p-6 pb-6 shadow-[0_20px_50px_rgba(15,23,42,0.18)] flex flex-col justify-between min-h-0 lg:min-h-[380px] relative transition-all duration-500 ${buyerProgress >= 0.58 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"}`}>
                <div className="text-center relative z-10" data-aos="fade-up" data-aos-delay="200">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">Phase 3</span>
                  <h3 className="text-xl font-extrabold text-[#111827] mt-1 mb-2">Private Workspace</h3>
                  <p className="text-sm text-[#4b5563] leading-relaxed">Enter your secure VDR. Unveil the CIM, review classified documents, and ask questions via Q&amp;A.</p>
                </div>

                {/* Wave Node + Insight Pill (Desktop) */}
                <div className="hidden lg:block relative h-40 z-20">
                  <div className="absolute left-1/2 top-[40px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm" />
                  <div className="absolute left-1/2 top-[50px] -translate-x-1/2 flex flex-col items-center">
                    <div className="w-0.5 h-5 bg-[#18181b]" />
                    <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2 whitespace-nowrap">
                      <FaShieldAlt className="text-[#fb7c3c]" />
                      <span>VDR &amp; Q&amp;A Module</span>
                    </div>
                  </div>
                </div>

                {/* Mobile Badge */}
                <div className="lg:hidden mt-6 pt-4 border-t-2 border-[#fb7c3c]/40 flex justify-center">
                  <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                    <FaShieldAlt className="text-[#fb7c3c]" />
                    <span>VDR &amp; Q&amp;A Module</span>
                  </div>
                </div>
              </div>

              {/* Phase 4 (Trough -> Pill Above) */}
              <div className={`bg-white rounded-3xl p-6 pb-6 shadow-[0_20px_50px_rgba(15,23,42,0.18)] flex flex-col justify-between min-h-0 lg:min-h-[380px] relative transition-all duration-500 ${buyerProgress >= 0.80 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"}`}>
                <div className="text-center relative z-10" data-aos="fade-up" data-aos-delay="300">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">Phase 4</span>
                  <h3 className="text-xl font-extrabold text-[#111827] mt-1 mb-2">Submit Bid &amp; Sign SPA</h3>
                  <p className="text-sm text-[#4b5563] leading-relaxed">Confidently submit your Letter of Intent (LOI). If accepted, sign the final SPA digitally to close.</p>
                </div>

                {/* Wave Node + Insight Pill (Desktop) */}
                <div className="hidden lg:block relative h-40 z-20">
                  <div className="absolute left-1/2 bottom-[50px] -translate-x-1/2 flex flex-col items-center">
                    <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2 whitespace-nowrap">
                      <FaHandshake className="text-[#fb7c3c]" />
                      <span>LOI &amp; Digital SPA</span>
                    </div>
                    <div className="w-0.5 h-5 bg-[#18181b]" />
                  </div>
                  <div className="absolute left-1/2 top-[120px] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#18181b] shadow-sm" />
                </div>

                {/* Mobile Badge */}
                <div className="lg:hidden mt-6 pt-4 border-t-2 border-[#fb7c3c]/40 flex justify-center">
                  <div className="bg-[#18181b] text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                    <FaHandshake className="text-[#fb7c3c]" />
                    <span>LOI &amp; Digital SPA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative pt-20 md:pt-24 pb-0 bg-white overflow-hidden text-center">
        <div className="max-w-3xl mx-auto px-4 md:px-16 relative z-10 mb-6 md:mb-10" data-aos="zoom-in">
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight mb-5 leading-tight">
            Ready to Streamline Your Next M&amp;A Deal?
          </h2>
          <p className="text-[#4b5568] text-lg md:text-xl max-w-2xl mx-auto mb-9 leading-relaxed">
            Join thousands of companies, startups, and investors who trust our secure Deal Management System.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/register"
              className="px-9 py-4 bg-gradient-to-r from-[var(--brand)] to-[#0ea5e9] text-white font-bold rounded-full shadow-[0_12px_30px_rgba(15,78,165,0.25)] hover:shadow-[0_16px_38px_rgba(15,78,165,0.35)] hover:scale-105 transition-all duration-300"
            >
              Create Your Account Today
            </Link>
          </div>
        </div>

        {/* Building skyline sitting flush above the footer on white background */}
        <div className="relative w-full">
          <img
            src="/images/cta-buildings.jpg"
            alt="Modern glass corporate buildings"
            className="w-full h-auto block"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-[#061835] via-[#071a3a] to-[#040f24] text-slate-300 py-8 md:py-10 px-5 md:px-16 relative overflow-hidden">
        {/* Subtle Corner Wave Accents */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 260"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none hidden md:block absolute inset-0 w-full h-full opacity-40"
        >
          <path d="M-40,70 C120,40 220,10 340,-10" stroke="#0ea5e9" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M-40,90 C130,55 240,20 380,-10" stroke="#0ea5e9" strokeOpacity="0.22" strokeWidth="1.2" />
          <path d="M1160,270 C1260,240 1360,220 1480,210" stroke="#0ea5e9" strokeOpacity="0.3" strokeWidth="1.5" />
        </svg>

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1.45fr_0.95fr] gap-6 md:gap-0 items-start md:items-center">
            {/* Brand */}
            <div className="border-b border-slate-800/90 pb-4 md:border-b-0 md:pb-0 md:pr-8">
              <h3 className="text-white text-xl md:text-2xl font-bold flex items-center gap-2.5">
                <FaShieldAlt className="text-[#0ea5e9]" />
                <span>SecureVDR</span>
              </h3>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                Enterprise Data Rooms with next-gen security.
              </p>
            </div>

            {/* Resources (Desktop UI: 2x2 Grid with Vertical Dividers) */}
            <div className="hidden md:block md:border-l md:border-r md:border-slate-700/60 md:px-10">
              <h4 className="text-white text-base font-bold">Resources</h4>
              <div className="w-9 h-0.5 bg-[#0ea5e9] rounded-full mt-1 mb-4" />
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-200">
                {[
                  { label: "Help Center", Icon: FaHeadset },
                  { label: "Compliance", Icon: FaFileAlt },
                  { label: "Webinars", Icon: FaCalendarAlt },
                  { label: "Blog", Icon: FaBookOpen },
                ].map(({ label, Icon }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2.5 hover:text-white cursor-pointer transition-colors"
                  >
                    <Icon className="text-slate-300/80 text-sm shrink-0" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="md:pl-10">
              <h4 className="text-white text-base font-bold">Contact</h4>
              <div className="w-9 h-0.5 bg-[#0ea5e9] rounded-full mt-1 mb-3.5" />
              <div className="space-y-2 text-xs sm:text-sm text-slate-200">
                <p className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-slate-800/80 flex items-center justify-center text-slate-200 shrink-0">
                    <FaEnvelope className="text-[11px]" />
                  </span>
                  <span>hello@securevdr.com</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-slate-800/80 flex items-center justify-center text-slate-200 shrink-0">
                    <FaPhoneAlt className="text-[11px]" />
                  </span>
                  <span>+1 (888) 452-8637</span>
                </p>
              </div>
              <div className="flex gap-2.5 mt-3.5">
                <a
                  href="#linkedin"
                  aria-label="LinkedIn"
                  className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-[#0ea5e9] text-white flex items-center justify-center transition-colors"
                >
                  <FaLinkedinIn className="text-sm" />
                </a>
                <a
                  href="#twitter"
                  aria-label="Twitter"
                  className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-[#0ea5e9] text-white flex items-center justify-center transition-colors"
                >
                  <FaTwitter className="text-sm" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/90 mt-6 md:mt-8 pt-4 md:pt-5 text-center text-xs text-slate-400">
            &copy; 2026 SecureVDR — All rights reserved. Data protection at its core.
          </div>
        </div>
      </footer>

      {/* Custom styles */}
      <style jsx global>{`
        .deal-network-watermark {
          color: transparent !important;
          -webkit-text-fill-color: transparent !important;
          -webkit-text-stroke: 1.5px #cbd5e1 !important;
          user-select: none;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(10px); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 4.5s ease-in-out infinite;
        }
        .btn-bo-hover {
          position: relative;
          z-index: 1;
        }
        .btn-bo-hover::before {
          content: "";
          position: absolute;
          top: -2px; bottom: -2px; left: -2px; right: -2px;
          border-radius: inherit;
          background: linear-gradient(to right, var(--brand), var(--brand-secondary, #3b82f6));
          z-index: -1;
          transition: clip-path 0.8s ease-out;
          clip-path: circle(0% at 50% 100%);
        }
        .btn-bo-hover:hover::before {
          clip-path: circle(150% at 50% 100%);
        }
        .btn-bo-hover:hover {
          color: white !important;
          border-color: transparent !important;
        }
        .btn-bo-hover:hover i {
          color: white !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </main>
  );
}
