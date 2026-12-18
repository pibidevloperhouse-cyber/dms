"use client";

import { useEffect } from "react";
import MarketingNavbar from "./MarketingNavbar";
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

      <section className="market-features single-feature" id="market-features">
        <button type="button" className="mf-card" data-open="Find Opportunities">
          <span className="mf-icon">
            <svg
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <h3>No-Name Listing</h3>
          <p>
            Your company name stays hidden publicly — only sector, revenue range
            and deal type are shown until you approve an EOI.
          </p>
          <span className="mf-foot">
            <span>VERIFIED &amp; CONFIDENTIAL · NDA GATED</span>
            <span className="mf-arrow">↗</span>
          </span>
        </button>

        <div className="single-copy">
          <span className="mf-kicker">CONFIDENTIAL M&amp;A MARKETPLACE</span>
          <h2>
            Your business stays confidential
            <br />
            until you choose to engage.
          </h2>
          <p>
            List with a no-name profile, stay in control of every introduction
            by approving Expressions of Interest first, and connect only with
            screened, verified buyers, investors and advisors.
          </p>
          <div className="single-roles">
            <span>✓ No-name listing</span>
            <span>✓ Controlled introductions</span>
            <span>✓ Verified network</span>
          </div>
          <div className="single-roles" style={{ marginTop: "-10px" }}>
            <span>✓ Buy</span>
            <span>✓ Sell</span>
            <span>✓ Investor</span>
            <span>✓ Fund Raiser</span>
            <span>✓ Consultant</span>
          </div>
          <button
            type="button"
            className="primary"
            data-open="Find Opportunities"
          >
            Explore opportunities →
          </button>
        </div>
      </section>

      <section className="global-discovery" id="global-buyers">
        <div className="gd-head">
          <span className="gd-kicker">FIND OPPORTUNITIES</span>
          <h2>Find the right buyers. Anywhere.</h2>
          <p>
            Explore business locations and discover potential connections across
            the globe.
          </p>
        </div>

        <div className="gd-grid">
          <div className="gd-globe">
            <div className="gd-top">
              <span className="gd-label">⌖ Find Buyers</span>
            </div>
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
            <button
              id="gd-reset"
              style={{
                display: "block",
                margin: "28px auto 0",
                background: "#edf5ff",
                color: "#174d83",
                borderRadius: "24px",
                padding: "10px 18px",
              }}
              type="button"
            >
              Reset globe view
            </button>
          </div>

          <div aria-live="polite" className="gd-details">
            <div className="enterprise-heading">
              <h3>Company discovery</h3>
              <p>Filter the directory by market and company.</p>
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
                <label htmlFor="gd-name">▤ Company name</label>
                <div className="gd-field">
                  <select id="gd-name" />
                </div>
              </div>
            </div>

            <article className="buyer-card">
              <div className="bc-header">
                <div className="gd-monogram" id="gd-logo" />
                <div>
                  <small id="bc-role">BUYER PROFILE</small>
                  <h3 id="gd-title" />
                  <p id="gd-industry" />
                </div>
                <button
                  aria-label="Bookmark company"
                  aria-pressed="false"
                  id="bc-save"
                  type="button"
                >
                  ♧
                </button>
              </div>
              <div className="enterprise-overview">
                <h4>Business overview</h4>
                <p id="bc-summary" />
              </div>
              <div className="enterprise-match">
                <span>Deal compatibility</span>
                <span>Not assessed</span>
              </div>
              <div className="bc-meta">
                <div>
                  <small>SECTOR</small>
                  <b id="bc-sector" />
                </div>
                <div>
                  <small>LOCATION</small>
                  <b id="bc-city" />
                </div>
                <div>
                  <small>COUNTRY</small>
                  <b id="bc-country" />
                </div>
              </div>
              <div className="bc-footer">
                <span>Directory listing · Unverified</span>
                <button id="bc-explore" type="button">
                  Explore company ↗
                </button>
              </div>
            </article>

            <dialog aria-labelledby="bc-detail-title" id="bc-dialog">
              <div className="bc-dialog-head">
                <div className="gd-monogram" id="bc-detail-logo" />
                <div>
                  <small id="bc-detail-role" />
                  <h2 id="bc-detail-title" />
                  <p id="bc-detail-location" />
                </div>
                <button aria-label="Close profile" id="bc-close" type="button">
                  ×
                </button>
              </div>
              <div className="bc-body">
                <details open>
                  <summary>Company Overview</summary>
                  <p id="gd-description" />
                  <p id="gd-insight" />
                </details>
                <details open>
                  <summary>Financial &amp; Mandate Snapshot</summary>
                  <div className="bc-facts">
                    <div>
                      Capital value<b>Not available</b>
                    </div>
                    <div>
                      Team size<b>Not available</b>
                    </div>
                    <div>
                      Founded date<b>Not available</b>
                    </div>
                    <div>
                      Location<b id="bc-detail-city" />
                    </div>
                    <div>
                      Time to close<b>Not disclosed</b>
                    </div>
                    <div>
                      Deal stage<b>Not disclosed</b>
                    </div>
                  </div>
                </details>
                <details open>
                  <summary>Company &amp; Verification Details</summary>
                  <div className="bc-facts">
                    <div>
                      Company<b id="bc-detail-name" />
                    </div>
                    <div>
                      Sector<b id="bc-detail-sector" />
                    </div>
                    <div>
                      Verification<b>Not verified</b>
                    </div>
                    <div>
                      Country<b id="bc-detail-country" />
                    </div>
                  </div>
                  <div className="gd-pills">
                    <a
                      className="gd-pill primary-pill"
                      id="gd-website"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Website ↗
                    </a>
                    <a
                      className="gd-pill"
                      id="gd-link"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      LinkedIn ↗
                    </a>
                    <button className="gd-pill" id="gd-share" type="button">
                      Share
                    </button>
                  </div>
                </details>
                <p className="gd-note">
                  Illustrative directory profile; no verified transaction mandate
                  or match score.
                </p>
              </div>
            </dialog>

            <p className="gd-note">
              Demo directory covering 45 companies across 9 countries. Company
              locations are approximate; these are not confirmed marketplace
              buyers or active listings.
            </p>
          </div>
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
        <button className="primary close2" type="button">
          Back to marketplace
        </button>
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
      </div>
    </>
  );
}

