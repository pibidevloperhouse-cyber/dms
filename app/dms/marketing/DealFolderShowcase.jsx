"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Lock, ShieldCheck, Sparkles } from "lucide-react";

const FOLDER_STEPS = [
  {
    step: "01 / 04",
    kicker: "For Buyers",
    title: "Buy a Business in India – Verified SME Opportunities",
    desc: "Browse verified SME opportunities for sale across 40+ industries in India. Every listing is verified. Every owner is serious. No brokers, no cold calls, no wasted time.",
    image: "/images/folder-step-1-transfer.png",
    alt: "Handing over golden key in front of corporate office buildings",
  },
  {
    step: "02 / 04",
    kicker: "For Sellers",
    title: "Sell your business or company to verified buyers, confidentially",
    desc: "Most business owners leave money on the table when they sell, or never find the right buyer at all. Secure DMS, an M&A marketplace built for Indian SMEs, helps you sell your business or company to verified strategic buyers, investors and family offices across India and overseas. Your listing stays anonymous: buyers see only a summary card until you choose to share details.",
    image: "/images/folder-step-4-nda.png",
    alt: "Executing confidential NDA and seller sale mandate",
  },
  {
    step: "03 / 04",
    kicker: "For Fund Raisers",
    title: "Raise Funds for Your Business in India — Equity, Debt & Expert Guidance in One Place",
    desc: "Secure DMS is an M&A marketplace built for Indian SMEs. Businesses raising equity or debt create an anonymised fund-raiser profile and find investors including PE and VC funds, family offices, HNIs, corporate investors and lenders. Registration is free, with 3 free EOIs to start and 1 more every month.",
    image: "/images/folder-step-2-capital.png",
    alt: "Two executives exchanging gold coins representing equity and debt capital",
  },
  {
    step: "04 / 04",
    kicker: "For Investors",
    title: "Invest in a Business in India: Growth and Minority Stakes in Vetted SMEs",
    desc: "Secure DMS is an M&A marketplace built for Indian SMEs. HNIs, family offices, PE and VC funds and corporate investors use it to access pre-screened Indian businesses raising growth equity, minority stakes and debt, typically ₹1–100 Cr across 40+ sectors. Connect directly with business owners, with no cold outreach: send an Expression of Interest (EOI), and company details are shared once the business agrees to proceed. Registration is free, with 3 free EOIs on registration, then 1 free EOI every month.",
    image: "/images/folder-step-3-industry.png",
    alt: "Investing capital into an Indian manufacturing enterprise",
  },
];

const TOTAL = FOLDER_STEPS.length;
const AUTO_INTERVAL_MS = 5500;

export default function DealFolderShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const switchTimerRef = useRef(null);

  const goToStep = useCallback((nextIndex) => {
    const normalized = ((nextIndex % TOTAL) + TOTAL) % TOTAL;
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    setIsSwitching(true);
    switchTimerRef.current = setTimeout(() => {
      setActiveIdx(normalized);
      setIsSwitching(false);
    }, 170);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      goToStep(activeIdx + 1);
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [activeIdx, goToStep]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  const current = FOLDER_STEPS[activeIdx];

  const handleOpenWorkspace = () => {
    const target = document.getElementById("workspaceSection");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="deal-folder-showcase"
      className="wf-folder-section"
      aria-label="Deal stages across buyers, sellers, fund raisers, and investors"
    >
      <div className="wf-folder-wrap">
        <div className="wf-promo-shell">
          <div className="wf-top-caption">
            <h2>Built for every side of the deal.</h2>
            <p>Four stages inside one confidential deal folder.</p>
          </div>

          <div className="wf-promo-card">
            <div className="wf-promo-bg" aria-hidden="true">
              <svg
                className="wf-promo-arc"
                viewBox="0 0 1220 520"
                fill="none"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="wfArcGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                    <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
                  </linearGradient>
                </defs>
                <path
                  d="M 140 -40 C 310 190, 680 280, 1240 520 L 1240 540 L -20 540 L -20 130 C 70 110, 110 40, 140 -40 Z"
                  fill="url(#wfArcGlow)"
                  opacity="0.32"
                />
                <path
                  d="M 480 -20 C 570 165, 810 325, 1220 470"
                  stroke="#ffffff"
                  strokeOpacity="0.24"
                  strokeWidth="2"
                />
                <circle cx="96" cy="285" r="2" fill="#ffffff" fillOpacity="0.45" />
                <circle cx="420" cy="402" r="1.5" fill="#ffffff" fillOpacity="0.5" />
                <circle cx="810" cy="94" r="2" fill="#ffffff" fillOpacity="0.4" />
                <circle cx="1090" cy="212" r="1.5" fill="#ffffff" fillOpacity="0.45" />
              </svg>
            </div>

            <div className="wf-promo-grid">
              <div className="wf-promo-left">
                <div className={`wf-copy-stage${isSwitching ? " is-switching" : ""}`}>
                  <span className="wf-step-badge">{current.kicker}</span>
                  <h3>{current.title}</h3>
                </div>
              </div>

              <div className="wf-promo-center">
                <svg
                  className="wf-arrow-left"
                  viewBox="0 0 150 110"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 144 26 C 108 16, 76 34, 86 58 C 96 80, 120 68, 108 50 C 92 28, 44 48, 18 92"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 14 80 L 16 94 L 29 89"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  className="wf-arrow-right"
                  viewBox="0 0 140 90"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 8 28 C 52 14, 96 32, 122 68"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 111 66 L 124 70 L 125 56"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className={`wf-3d-stage${isSwitching ? " is-switching" : ""}`}>
                  <div className="wf-3d-sculpture">
                    <div className="wf-3d-art-pop">
                      <img src={current.image} alt={current.alt} />
                    </div>
                  </div>
                  <div className="wf-3d-floor-shadow" aria-hidden="true" />
                </div>

                <div className="wf-feature-row" aria-label="Platform highlights">
                  <div className="wf-feature-item">
                    <span className="wf-feature-circle" aria-hidden="true">
                      <ShieldCheck size={18} strokeWidth={2.1} />
                    </span>
                    <span className="wf-feature-label">40+ Sectors</span>
                  </div>
                  <div className="wf-feature-item">
                    <span className="wf-feature-circle" aria-hidden="true">
                      <Lock size={18} strokeWidth={2.1} />
                    </span>
                    <span className="wf-feature-label">NDA Gated</span>
                  </div>
                  <div className="wf-feature-item">
                    <span className="wf-feature-circle" aria-hidden="true">
                      <Sparkles size={18} strokeWidth={2.1} />
                    </span>
                    <span className="wf-feature-label">3 Free EOIs</span>
                  </div>
                </div>
              </div>

              <div className="wf-promo-right">
                <div className={`wf-copy-stage wf-copy-stage-right${isSwitching ? " is-switching" : ""}`}>
                  <span className="wf-right-kicker">Deal Overview · {current.step}</span>
                  <p className="wf-step-desc">{current.desc}</p>
                </div>
              </div>
            </div>

            <div className="wf-notch-cta-wrap">
              <svg className="wf-notch-fillet wf-notch-fillet-top" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M0 0 A20 20 0 0 0 20 20 L0 20 Z" fill="#ffffff" />
              </svg>
              <svg className="wf-notch-fillet wf-notch-fillet-right" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M0 0 A20 20 0 0 0 20 20 L0 20 Z" fill="#ffffff" />
              </svg>
              <button
                type="button"
                className="wf-cta-btn"
                onClick={handleOpenWorkspace}
              >
                <span>Explore Workspace</span>
                <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>

            <div className="wf-role-bar" role="tablist" aria-label="Deal stages">
              <span className="wf-role-bar-label">Deal Stage</span>
              <div className="wf-role-pills">
                {FOLDER_STEPS.map((item, idx) => {
                  const shortLabel = item.kicker.replace(/^For\s+/i, "");
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={item.kicker}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show ${item.kicker}`}
                      className={`wf-role-pill${isActive ? " is-active" : ""}`}
                      onClick={() => goToStep(idx)}
                    >
                      <span>{shortLabel}</span>
                      {isActive && <span className="wf-pill-fill" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
