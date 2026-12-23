"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CreditCard, FolderOpen, ShieldCheck, UserCheck, X } from "lucide-react";

const FOLDER_STEPS = [
  {
    step: "01 / 04",
    kicker: "For Buyers",
    title: "Buy Verified SMEs in India",
    desc: "Explore owner-verified businesses across 40+ industries with zero brokers or cold calls.",
    image: "/images/folder-step-1-transfer.png",
    alt: "Handing over golden key in front of corporate office buildings",
    highlights: [
      { label: "40+ Industries", detail: "Verified Indian SMEs across sectors" },
      { label: "Owner-Verified", detail: "Direct evaluation with serious owners" },
      { label: "Zero Middlemen", detail: "No brokers, no wasted time" },
    ],
  },
  {
    step: "02 / 04",
    kicker: "For Sellers",
    title: "Sell Confidentially to Vetted Buyers",
    desc: "Reach strategic buyers, investors, and family offices across India and overseas while staying anonymous until you approve.",
    image: "/images/folder-step-4-nda.png",
    alt: "Executing confidential NDA and seller sale mandate",
    highlights: [
      { label: "Anonymous Listing", detail: "Details stay hidden until you approve" },
      { label: "Verified Buyers", detail: "Strategic acquirers & family offices" },
      { label: "India & Overseas", detail: "Qualified domestic & global reach" },
    ],
  },
  {
    step: "03 / 04",
    kicker: "For Fund Raisers",
    title: "Raise Equity & Debt Capital",
    desc: "Create an anonymised profile to connect with PE/VC funds, family offices, HNIs, and lenders. Free to join with 3 starter EOIs.",
    image: "/images/folder-step-2-capital.png",
    alt: "Two executives exchanging gold coins representing equity and debt capital",
    highlights: [
      { label: "Equity & Debt", detail: "Anonymised capital-raise profile" },
      { label: "Active Investors", detail: "PE, VC, family offices & lenders" },
      { label: "Free Registration", detail: "3 starter EOIs + 1 free monthly" },
    ],
  },
  {
    step: "04 / 04",
    kicker: "For Investors",
    title: "Invest in Pre-Screened SMEs",
    desc: "Access ₹1–100 Cr growth equity and debt deals across 40+ sectors. Send direct EOIs with no cold outreach.",
    image: "/images/folder-step-3-industry.png",
    alt: "Investing capital into an Indian manufacturing enterprise",
    highlights: [
      { label: "₹1–100 Cr Mandates", detail: "Screened equity, minority & debt deals" },
      { label: "Direct Owner EOI", detail: "Unlock details once owner accepts" },
      { label: "Free Registration", detail: "3 starter EOIs + 1 free monthly" },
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
  const isOpenRef = useRef(false);
  const activeIdxRef = useRef(0);
  const lastStepAtRef = useRef(0);
  const goToStepRef = useRef(null);
  const exitTimerRef = useRef(null);
  const enterTimerRef = useRef(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    activeIdxRef.current = activeIdx;
  }, [activeIdx]);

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

  goToStepRef.current = goToStep;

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
      if ((window.__dmsJumpingToNewsUntil || 0) > Date.now()) {
        prevZoneRef.current = "closing";
        manualClosedRef.current = false;
        handleCloseFolder(false);
        return;
      }
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const stickyTravel = Math.max(1, node.offsetHeight - vh);
      const progress = Math.min(1, Math.max(0, -rect.top / stickyTravel));

      const isMobile = (window.innerWidth || 1200) <= 900;
      const openThreshold = isMobile ? vh * 0.55 : 95;
      const newsEl = document.getElementById("today-news");
      const newsTop = newsEl ? newsEl.getBoundingClientRect().top : Infinity;
      const inTodayNews = newsTop <= (isMobile ? vh * 0.45 : vh * 0.65);

      let zone = "hold";
      if (rect.top > openThreshold) {
        zone = "above";
      } else if (isMobile && prevZoneRef.current === "above" && !manualClosedRef.current) {
        // Fast scroll from above: always catch and lock at Step 1 instead of skipping past
        zone = "hold";
      } else if (inTodayNews) {
        zone = "closing";
      } else if (isMobile) {
        if (rect.bottom <= 60) {
          zone = "closing";
        }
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
            lastStepAtRef.current = Date.now() + 200;
            handleOpenFolder();
            if (isMobile) {
              const nav = document.querySelector("nav");
              const marquee = document.querySelector(".news-marquee-bar");
              const offset = (nav ? nav.offsetHeight : 69) + (marquee ? marquee.offsetHeight : 36) + 8;
              const targetY = node.getBoundingClientRect().top + window.scrollY - offset;
              window.scrollTo({ top: Math.max(0, targetY), behavior: "auto" });
            }
          }
        } else if (zone === "closing") {
          manualClosedRef.current = false;
          handleCloseFolder(false);
        }
      } else if (zone === "hold" && !manualClosedRef.current && !isOpenRef.current) {
        lastStepAtRef.current = Date.now() + 200;
        handleOpenFolder();
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateScroll);
      }
    };

    const onJumpToNews = () => {
      prevZoneRef.current = "closing";
      manualClosedRef.current = false;
      handleCloseFolder(false);
    };

    evaluateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("dms-jump-to-news", onJumpToNews);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("dms-jump-to-news", onJumpToNews);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [handleOpenFolder, handleCloseFolder]);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (typeof window !== "undefined" && window.innerWidth <= 900) {
      let touchStartY = 0;
      let touchHandled = false;

      const stepByGesture = (dir) => {
        const now = Date.now();
        if (now - lastStepAtRef.current < 480) return;
        lastStepAtRef.current = now;

        if (dir > 0) {
          if (activeIdxRef.current < TOTAL - 1) {
            const nextStep = activeIdxRef.current + 1;
            activeIdxRef.current = nextStep;
            goToStepRef.current?.(nextStep);
          } else {
            window.__dmsJumpingToNewsUntil = Date.now() + 900;
            handleCloseFolder(true);
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                const newsEl = document.getElementById("today-news");
                if (newsEl) {
                  const nav = document.querySelector("nav");
                  const marquee = document.querySelector(".news-marquee-bar");
                  const offset = (nav ? nav.offsetHeight : 69) + (marquee ? marquee.offsetHeight : 36) + 12;
                  const targetTop = newsEl.getBoundingClientRect().top + window.scrollY - offset;
                  window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
                }
              });
            });
          }
        } else if (dir < 0) {
          if (activeIdxRef.current > 0) {
            const prevStep = activeIdxRef.current - 1;
            activeIdxRef.current = prevStep;
            goToStepRef.current?.(prevStep);
          } else {
            handleCloseFolder(true);
            window.scrollBy({ top: -180, behavior: "smooth" });
          }
        }
      };

      const onWheel = (e) => {
        if ((window.__dmsJumpingToNewsUntil || 0) > Date.now()) return;
        if (Math.abs(e.deltaY) < 8) return;
        e.preventDefault();
        stepByGesture(e.deltaY > 0 ? 1 : -1);
      };

      const onTouchStart = (e) => {
        if (e.touches && e.touches.length) {
          touchStartY = e.touches[0].clientY;
          touchHandled = false;
        }
      };

      const onTouchMove = (e) => {
        if ((window.__dmsJumpingToNewsUntil || 0) > Date.now()) return;
        if (!e.touches || !e.touches.length) return;
        e.preventDefault();
        if (touchHandled) return;
        const diff = touchStartY - e.touches[0].clientY;
        if (Math.abs(diff) > 26) {
          touchHandled = true;
          stepByGesture(diff > 0 ? 1 : -1);
        }
      };

      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });

      return () => {
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
      };
    }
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
                  <div className="wfc-badges-row">
                    <span className="wfc-step-badge">{current.kicker}</span>
                    <span className="wfc-step-badge wfc-step-badge-mobile">{current.step}</span>
                  </div>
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
