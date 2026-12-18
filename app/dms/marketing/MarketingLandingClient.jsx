"use client";

import { useEffect } from "react";
import MarketingNavbar from "./MarketingNavbar";
import MarketingFooter from "./MarketingFooter";
import DealWorkflowSection from "./DealWorkflowSection";
import "./marketing.css";
import { initMosaicAndWorkspace } from "./mosaicAndWorkspace";
import { initGlobeEngine } from "./globeEngine";

export default function MarketingLandingClient() {
  useEffect(() => {
    const cleanupMosaic = initMosaicAndWorkspace();
    const cleanupGlobe = initGlobeEngine();

    return () => {
      if (typeof cleanupGlobe === "function") cleanupGlobe();
      if (typeof cleanupMosaic === "function") cleanupMosaic();
    };
  }, []);

  return (
    <>
      <MarketingNavbar />
      <div className="dms-marketing-root">
        <main className="mosaic" id="mosaic" />

        <DealWorkflowSection />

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

