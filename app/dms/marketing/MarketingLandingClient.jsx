"use client";

import { useEffect } from "react";
import MarketingNavbar from "./MarketingNavbar";
import MarketingFooter from "./MarketingFooter";
import DealWorkflowSection from "./DealWorkflowSection";
import DealFolderClassic from "./DealFolderClassic";
import TodayNewsSection from "./TodayNewsSection";
import "./marketing.css";
import { initMosaicAndWorkspace } from "./mosaicAndWorkspace";
import { initGlobeEngine } from "./globeEngine";

const TICKER_ITEMS = [
  {
    tag: "Acquisition:",
    tone: "blue",
    text: "Apex Precision Pvt Ltd acquired by Bharat Industrial Group for ₹185 Cr",
  },
  {
    tag: "Fund Allocated:",
    tone: "teal",
    text: "₹120 Cr Growth Equity Fund allocated to NovaMed Healthcare SMEs",
  },
  {
    tag: "Project Allocated:",
    tone: "indigo",
    text: "GreenGrid Renewables awarded ₹95 Cr Solar Expansion Project Mandate",
  },
  {
    tag: "Capital Raise:",
    tone: "blue",
    text: "Vanguard Logistics India closed ₹60 Cr Hybrid Debt Facility via Secure DMS",
  },
];

export default function MarketingLandingClient() {
  useEffect(() => {
    const syncNavHeight = () => {
      const nav = document.querySelector("nav");
      const root = document.querySelector(".dms-marketing-root");
      if (nav && root) {
        root.style.setProperty("--nav-h", `${nav.offsetHeight}px`);
      }
    };
    syncNavHeight();
    window.addEventListener("resize", syncNavHeight);

    const cleanupMosaic = initMosaicAndWorkspace();
    const cleanupGlobe = initGlobeEngine();

    return () => {
      window.removeEventListener("resize", syncNavHeight);
      if (typeof cleanupGlobe === "function") cleanupGlobe();
      if (typeof cleanupMosaic === "function") cleanupMosaic();
    };
  }, []);

  const scrollToNews = () => {
    window.__dmsJumpingToNewsUntil = Date.now() + 1200;
    window.dispatchEvent(new CustomEvent("dms-jump-to-news"));
    requestAnimationFrame(() => {
      const el = document.getElementById("today-news");
      if (!el) return;
      const nav = document.querySelector("nav");
      const marquee = document.querySelector(".news-marquee-bar");
      const headerOffset = (nav ? nav.offsetHeight : 69) + (marquee ? marquee.offsetHeight : 36) + 12;
      const targetTop = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    });
  };

  return (
    <>
      <MarketingNavbar />
      <div className="dms-marketing-root">
        {/* News Marquee Strip Directly Under Navbar */}
        <div className="news-marquee-bar">
          <div className="news-marquee-viewport">
            <div className="news-marquee-track">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="news-marquee-group"
                  aria-hidden={copy === 1 ? "true" : undefined}
                >
                  {TICKER_ITEMS.map((item) => (
                    <span key={`${copy}-${item.tag}`} className="news-marquee-item-wrap">
                      <span className="news-marquee-item">
                        <strong className={`news-tag-${item.tone}`}>{item.tag}</strong>{" "}
                        {item.text}
                      </span>
                      <span className="news-marquee-sep" aria-hidden="true" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="Scroll to Today News"
            className="news-marquee-notch-btn"
            onClick={scrollToNews}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>

        <main className="mosaic" id="mosaic" />

        <DealFolderClassic />

        <section className="global-discovery" id="global-buyers">
          <div className="gd-head">
            <span className="gd-kicker">FIND OPPORTUNITIES</span>
            <div className="gd-role-nav-wrap">
              <div id="gd-role-nav" className="ws-role-bar gd-role-bar" role="tablist" aria-label="Discovery role" />
            </div>
          </div>

          <div className="gd-grid">
            <div className="gd-globe">
              <div className="gd-stage">
                <canvas
                  aria-label="Earth globe. Select a country and company from the dropdowns."
                  height={650}
                  id="gd-earth"
                  width={650}
                />
                <div aria-live="polite" className="gd-sat-view" id="gd-sat-view">
                  <div className="gd-sat-tiles" id="gd-sat-tiles" />
                  <div className="gd-sat-pin">
                    <div className="gd-sat-badge" id="gd-sat-label" />
                    <div className="gd-sat-dot" />
                  </div>
                  <div className="gd-sat-hud">
                    <button id="gd-sat-out" title="Zoom out" type="button">
                      −
                    </button>
                    <button id="gd-sat-3d" title="Back to 3D Globe" type="button">
                      3D
                    </button>
                    <button id="gd-sat-in" title="Zoom in" type="button">
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div aria-live="polite" className="gd-details">
              <div className="enterprise-heading gd-details-head">
                <div>
                  <h3 id="gd-discovery-title">Verified buyers &amp; acquirers</h3>
                  <p id="gd-discovery-sub">Discover strategic acquirers and buyers active in your market and sector.</p>
                </div>
                <button
                  id="gd-reset"
                  className="gd-reset-btn"
                  type="button"
                >
                  ↺ Reset globe view
                </button>
              </div>
              <div className="gd-fields" style={{ marginTop: "18px" }}>
                <div className="gd-field-wrap">
                  <label htmlFor="gd-location">⌖ Country</label>
                  <div className="gd-field">
                    <select id="gd-location" />
                  </div>
                </div>
                <div className="gd-field-wrap">
                  <label htmlFor="gd-state">◎ City / location</label>
                  <div className="gd-field">
                    <select id="gd-state" />
                  </div>
                </div>
                <div className="gd-field-wrap">
                  <label htmlFor="gd-sector">▤ Sector</label>
                  <div className="gd-field">
                    <select id="gd-sector" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div id="gd-profiles-wrap" className="gd-profiles-wrap">
            <div className="gd-profiles-head">
              <div>
                <h3 id="gd-profiles-title">Company Profiles</h3>
                <p id="gd-profiles-sub">Showing profiles matching your selected location and company.</p>
              </div>
              <span id="gd-profiles-count" className="gd-profiles-count" />
            </div>
            <div id="gd-profiles" className="gd-profiles-grid" />
            <div id="gd-profiles-dots" className="gd-profiles-dots" aria-label="Profile carousel pagination" />
          </div>
        </section>

        <section
          id="workspaceSection"
          className="ws-section"
          aria-label="My Workspace"
        >
          <div className="ws-inner">
            <div id="wsWorkspaceView">
              <div className="ws-top">
                <div>
                  <div className="ws-title-row">
                    <h2 id="wsOrgTitle">Workspace</h2>
                  </div>
                  <p
                    id="wsOrgSubtitle"
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13.5px",
                      color: "#64748b",
                    }}
                  >
                    Select a project below to configure deals, permissions, and
                    proposals.
                  </p>
                </div>

                <div className="ws-actions">
                  <button
                    id="wsCreateBtn"
                    type="button"
                    onClick={() => window.openWsCreateModal?.()}
                    className="ws-create-btn"
                  >
                    <span>+ Create Project</span>
                  </button>
                </div>
              </div>

              <div id="wsFilterTabs" className="ws-tabs-bar" />
              <div id="wsCardsGrid" className="ws-cards-grid" />
            </div>

            <div
              id="wsDealSetupView"
              style={{ display: "none", marginTop: "28px" }}
            />
          </div>
        </section>

        <DealWorkflowSection />

        <TodayNewsSection />

        <dialog id="detail">
          <button aria-label="Close" className="close" type="button">
            ×
          </button>
          <small>DMS MARKETPLACE</small>
          <h2 id="dt" />
          <p id="dd" />
          <p style={{ fontSize: "13px" }}>
            Preview only · Connect this card to your marketplace route in
            production.
          </p>
          <button id="detailWsBtn" className="primary" type="button" style={{ marginRight: "10px" }}>
            Open Workspace →
          </button>
          <button className="close2" type="button" style={{ padding: "12px 18px", borderRadius: "24px", background: "#edf1f6", color: "#263b54", fontWeight: 600 }}>
            Close
          </button>
        </dialog>

        <dialog id="gd-profile-dialog" aria-labelledby="gdp-title">
          <div className="gdp-head">
            <div className="gd-monogram" id="gdp-logo" />
            <div>
              <small id="gdp-sector" />
              <h2 id="gdp-title" />
              <p id="gdp-location" />
            </div>
            <button aria-label="Close company profile" id="gdp-close" className="close" type="button">
              ×
            </button>
          </div>
          <div className="gdp-body">
            <div id="gdp-metric" className="gdp-metric" />
            <h4>Profile Overview</h4>
            <p id="gdp-desc" />
            <h4>Mandate &amp; Verification</h4>
            <p id="gdp-insight" />
            <div className="gd-pills">
              <button type="button" className="gd-pill primary-pill" id="gdp-ws-btn">
                Open in Workspace →
              </button>
              <a className="gd-pill" id="gdp-website" rel="noopener noreferrer" target="_blank">
                Website ↗
              </a>
              <a className="gd-pill" id="gdp-linkedin" rel="noopener noreferrer" target="_blank">
                LinkedIn ↗
              </a>
            </div>
          </div>
        </dialog>

        <div
          id="fbSubModalBackdrop"
          className="fb-submodal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) window.closeFindSubModal?.();
          }}
        >
          <div id="fbSubModalBody" className="fb-submodal" />
        </div>
      </div >
      <MarketingFooter />
    </>
  );
}

