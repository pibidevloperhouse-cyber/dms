"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CreditCard, FolderOpen, ShieldCheck, UserCheck, X } from "lucide-react";

const FOLDER_STEPS = [
  {
    step: "01 / 04",
    kicker: "For Buyers",
    title: "Buy a Business in India – Verified SME Opportunities",
    desc: "Browse verified SME opportunities for sale across 40+ industries in India. Every listing is verified. Every owner is serious. No brokers, no cold calls, no wasted time.",
    image: "/images/folder-step-1-transfer.png",
    alt: "Handing over golden key in front of corporate office buildings",
    highlights: [
      { label: "40+ Industries", detail: "Verified Indian SME opportunities across sectors" },
      { label: "Owner-Verified", detail: "Serious business owners with direct evaluation" },
      { label: "Zero Middlemen", detail: "No brokers, no cold calls, no wasted time" },
    ],
  },
  {
    step: "02 / 04",
    kicker: "For Sellers",
    title: "Sell your business or company to verified buyers, confidentially",
    desc: "Most business owners leave money on the table when they sell, or never find the right buyer at all. Secure DMS, an M&A marketplace built for Indian SMEs, helps you sell your business or company to verified strategic buyers, investors and family offices across India and overseas. Your listing stays anonymous: buyers see only a summary card until you choose to share details.",
    image: "/images/folder-step-4-nda.png",
    alt: "Executing confidential NDA and seller sale mandate",
    highlights: [
      { label: "Anonymous Listing", detail: "Buyers see summary card until you approve details" },
      { label: "Verified Buyers", detail: "Strategic acquirers, PE/VC investors & family offices" },
      { label: "India & Overseas", detail: "Qualified domestic and international buyer reach" },
    ],
  },
  {
    step: "03 / 04",
    kicker: "For Fund Raisers",
    title: "Raise Funds for Your Business in India — Equity, Debt & Expert Guidance in One Place",
    desc: "Secure DMS is an M&A marketplace built for Indian SMEs. Businesses raising equity or debt create an anonymised fund-raiser profile and find investors including PE and VC funds, family offices, HNIs, corporate investors and lenders. Registration is free, with 3 free EOIs to start and 1 more every month.",
    image: "/images/folder-step-2-capital.png",
    alt: "Two executives exchanging gold coins representing equity and debt capital",
    highlights: [
      { label: "Equity & Debt", detail: "Anonymised fund-raiser profile for capital raises" },
      { label: "Active Investors", detail: "PE/VC funds, family offices, HNIs & lenders" },
      { label: "Free Registration", detail: "3 free EOIs to start plus 1 free every month" },
    ],
  },
  {
    step: "04 / 04",
    kicker: "For Investors",
    title: "Invest in a Business in India: Growth and Minority Stakes in Vetted SMEs",
    desc: "Secure DMS is an M&A marketplace built for Indian SMEs. HNIs, family offices, PE and VC funds and corporate investors use it to access pre-screened Indian businesses raising growth equity, minority stakes and debt, typically ₹1–100 Cr across 40+ sectors. Connect directly with business owners, with no cold outreach: send an Expression of Interest (EOI), and company details are shared once the business agrees to proceed. Registration is free, with 3 free EOIs on registration, then 1 free EOI every month.",
    image: "/images/folder-step-3-industry.png",
    alt: "Investing capital into an Indian manufacturing enterprise",
    highlights: [
      { label: "₹1–100 Cr Mandates", detail: "Pre-screened growth equity, minority & debt deals" },
      { label: "Direct Owner EOI", detail: "No cold outreach; details unlock once business agrees" },
      { label: "Free Registration", detail: "3 free EOIs on sign-up plus 1 free EOI monthly" },
    ],
  },
];

const TOTAL = FOLDER_STEPS.length;
const AUTO_INTERVAL_MS = 5500;
const EXIT_MS = 320;
const ENTER_MS = 480;

export default function DealFolderClassic() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [animPhase, setAnimPhase] = useState("idle");
  const sectionRef = useRef(null);
  const manualClosedRef = useRef(false);
  const prevZoneRef = useRef("above");
  const exitTimerRef = useRef(null);
  const enterTimerRef = useRef(null);

  const goToStep = useCallback(
    (nextIndex) => {
      const normalized = ((nextIndex % TOTAL) + TOTAL) % TOTAL;
      if (normalized === activeIdx && animPhase === "idle") return;

      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);

      setAnimPhase("exiting");
      exitTimerRef.current = setTimeout(() => {
        setActiveIdx(normalized);
        setAnimPhase("entering");
        enterTimerRef.current = setTimeout(() => {
          setAnimPhase("idle");
        }, ENTER_MS);
      }, EXIT_MS);
    },
    [activeIdx, animPhase]
  );

  const handleOpenFolder = useCallback(() => {
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    manualClosedRef.current = false;
    setActiveIdx(0);
    setAnimPhase("idle");
    setIsOpen(true);
  }, []);

  const handleCloseFolder = useCallback((isManual = false) => {
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    if (isManual) manualClosedRef.current = true;
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    let rafId = 0;

    const evaluateScroll = () => {
      rafId = 0;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const stickyTravel = Math.max(1, node.offsetHeight - vh);
      const progress = Math.min(1, Math.max(0, -rect.top / stickyTravel));

      const openThreshold = (window.innerWidth || 1200) <= 900 ? vh * 0.42 : 95;

      let zone = "hold";
      if (rect.top > openThreshold) {
        zone = "above";
      } else if (progress >= 0.72) {
        zone = "closing";
      }

      if (zone !== prevZoneRef.current) {
        prevZoneRef.current = zone;
        if (zone === "above") {
          manualClosedRef.current = false;
          handleCloseFolder(false);
        } else if (zone === "hold") {
          if (!manualClosedRef.current) {
            handleOpenFolder();
          }
        } else if (zone === "closing") {
          manualClosedRef.current = false;
          handleCloseFolder(false);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateScroll);
      }
    };

    evaluateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [handleOpenFolder, handleCloseFolder]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = setInterval(() => {
      if (activeIdx >= TOTAL - 1) {
        setIsOpen(false);
      } else {
        goToStep(activeIdx + 1);
      }
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isOpen, activeIdx, goToStep]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    };
  }, []);

  const current = FOLDER_STEPS[activeIdx];
  const isCopyHidden = animPhase === "exiting";

  return (
    <section
      ref={sectionRef}
      id="deal-folder-classic"
      className="wfc-folder-section"
      aria-label="Confidential deal folder stages"
    >
      <div className="wfc-sticky-stage">
        <div className="wfc-section-intro">
          <h2>Built for every side of the deal.</h2>
          <p>Four stages inside one confidential deal folder.</p>
        </div>

        <div className="wfc-folder-wrap">
        <div className={`wfc-folder-card ${isOpen ? "is-open" : "is-closed"}`}>
          <svg
            className="wfc-folder-svg"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 1.5 24 Q 1.5 1.5 24 1.5 L 258 1.5 C 312 1.5 330 34 388 34 L 976 34 Q 998.5 34 998.5 56 L 998.5 476 Q 998.5 498.5 976 498.5 L 24 498.5 Q 1.5 498.5 1.5 476 Z"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className={`wfc-folder-inner${isOpen ? " is-open" : ""}`}>
            <div className="wfc-folder-grid">
              <div className="wfc-folder-left">
                <div className={`wfc-copy-stage${isCopyHidden ? " is-switching" : ""}`}>
                  <span className="wfc-step-badge">{current.kicker}</span>
                  <h3>{current.title}</h3>
                </div>
              </div>

              <div className="wfc-folder-center">
                <svg
                  className="wfc-arrow-left"
                  viewBox="0 0 150 110"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 144 26 C 108 16, 76 34, 86 58 C 96 80, 120 68, 108 50 C 92 28, 44 48, 18 92"
                    stroke="#0f172a"
                    strokeOpacity="0.78"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 14 80 L 16 94 L 29 89"
                    stroke="#0f172a"
                    strokeOpacity="0.78"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  className="wfc-arrow-right"
                  viewBox="0 0 140 90"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 8 28 C 52 14, 96 32, 122 68"
                    stroke="#0f172a"
                    strokeOpacity="0.78"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 111 66 L 124 70 L 125 56"
                    stroke="#0f172a"
                    strokeOpacity="0.78"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="wfc-art-viewport">
                  <div className={`wfc-art-frame is-${animPhase}`}>
                    <img src={current.image} alt={current.alt} />
                  </div>
                </div>

                <ul className="wfc-trust-list" aria-label="Platform guarantees">
                  <li className="wfc-trust-item">
                    <span className="wfc-trust-icon" aria-hidden="true">
                      <UserCheck size={18} strokeWidth={2.1} />
                    </span>
                    <span className="wfc-trust-label">Free to register</span>
                  </li>
                  <li className="wfc-trust-item">
                    <span className="wfc-trust-icon" aria-hidden="true">
                      <CreditCard size={18} strokeWidth={2.1} />
                    </span>
                    <span className="wfc-trust-label">No credit card required</span>
                  </li>
                  <li className="wfc-trust-item">
                    <span className="wfc-trust-icon" aria-hidden="true">
                      <ShieldCheck size={18} strokeWidth={2.1} />
                    </span>
                    <span className="wfc-trust-label">Complete confidentiality guaranteed</span>
                  </li>
                </ul>
              </div>

              <div className="wfc-folder-right">
                <div className={`wfc-copy-stage${isCopyHidden ? " is-switching" : ""}`}>
                  <span className="wfc-step-badge">{current.step}</span>
                  <p className="wfc-step-desc">{current.desc}</p>
                </div>
              </div>
            </div>

            <div className={`wfc-stage-highlights${isCopyHidden ? " is-switching" : ""}`}>
              {current.highlights.map((item) => (
                <div key={item.label} className="wfc-highlight-card">
                  <strong className="wfc-highlight-title">{item.label}</strong>
                  <p className="wfc-highlight-detail">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="wfc-dots" role="tablist" aria-label="Folder deal stages">
              {FOLDER_STEPS.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.kicker}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${item.kicker}`}
                    className={`wfc-dot${isActive ? " is-active" : ""}`}
                    onClick={() => goToStep(idx)}
                  >
                    {isActive && isOpen && <span className="wfc-dot-fill" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className={`wfc-close-folder-btn${isOpen ? " is-visible" : ""}`}
              onClick={() => handleCloseFolder(true)}
              aria-label="Close deal folder"
            >
              <span>Close Folder</span>
              <X size={14} strokeWidth={2.3} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className={`wfc-front-cover${isOpen ? " is-open" : ""}`}
            onClick={handleOpenFolder}
            aria-expanded={isOpen}
            aria-label="Open confidential deal folder"
          >
            <svg
              className="wfc-cover-svg"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wfcCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#63b5ff" />
                  <stop offset="48%" stopColor="#3d8bfd" />
                  <stop offset="100%" stopColor="#2563eb" />
                </linearGradient>
                <clipPath id="wfcCoverClip">
                  <path d="M 2 96 Q 2 70 30 70 L 235 70 C 290 70 324 44 380 44 L 976 44 Q 998 44 998 66 L 998 476 Q 998 498 976 498 L 24 498 Q 2 498 2 476 Z" />
                </clipPath>
              </defs>
              <path
                d="M 2 96 Q 2 70 30 70 L 235 70 C 290 70 324 44 380 44 L 976 44 Q 998 44 998 66 L 998 476 Q 998 498 976 498 L 24 498 Q 2 498 2 476 Z"
                fill="url(#wfcCoverGrad)"
                stroke="#0f172a"
                strokeWidth="1.6"
                vectorEffect="non-scaling-stroke"
              />
              <g clipPath="url(#wfcCoverClip)">
                <path
                  d="M 390 -10 C 465 165, 665 320, 1005 462"
                  stroke="#ffffff"
                  strokeOpacity="0.26"
                  strokeWidth="2"
                  fill="none"
                />
              </g>
            </svg>

            <span className="wfc-cover-peek" aria-hidden="true" />

            <div className="wfc-cover-content">
              <div className="wfc-cover-icon">
                <FolderOpen size={30} strokeWidth={2} aria-hidden="true" />
              </div>
              <span className="wfc-cover-kicker">Confidential SME Deal Dossier</span>
              <strong className="wfc-cover-title">
                Buyers · Sellers · Fund Raisers · Investors
              </strong>
              <span className="wfc-cover-btn">
                <span>Click to Open Folder</span>
              </span>
            </div>
          </button>
        </div>
      </div>
      </div>
    </section>
  );
}
