"use client";

import { useEffect, useRef, useState } from "react";

const NEWS_POSTS = [
  {
    id: 0,
    date: "22 Dec, 2026",
    readTime: "5 min Read",
    image: "/images/hero-role-sell.jpg",
    alt: "Apex Precision Acquisition",
    title: "Apex Precision Pvt Ltd acquired by Bharat Industrial Group for ₹185 Cr",
    desc: "Confidential no-name M&A listing enabled the promoters to evaluate 14 verified strategic bids and close an all-cash buyout in 75 days.",
  },
  {
    id: 1,
    date: "20 Dec, 2026",
    readTime: "3 min Read",
    image: "/images/hero-role-fundraiser.jpg",
    alt: "NovaMed Growth Equity",
    title: "₹120 Cr Growth Equity Fund allocated to NovaMed Healthcare SMEs",
    desc: "Institutional healthcare investors and family offices deployed structured growth equity across 6 regional diagnostic and pharma networks.",
  },
  {
    id: 2,
    date: "18 Dec, 2026",
    readTime: "4 min Read",
    image: "/images/hero-role-buy.jpg",
    alt: "GreenGrid Solar Mandate",
    title: "GreenGrid Renewables awarded ₹95 Cr Solar Project Mandate",
    desc: "Industrial SMEs secured long-term green energy project financing and strategic capital partners through Secure DMS.",
  },
  {
    id: 3,
    date: "15 Dec, 2026",
    readTime: "2 min Read",
    image: "/images/cta-buildings.jpg",
    alt: "Vanguard Hybrid Debt",
    title: "Vanguard Logistics closed ₹60 Cr Hybrid Debt Facility via Secure DMS",
    desc: "Verified NBFCs and private credit funds structured a flexible working-capital and fleet expansion facility for mid-market logistics.",
  },
];

const MARQUEE_POSTS = [...NEWS_POSTS, ...NEWS_POSTS];

export default function TodayNewsSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const clickPausedRef = useRef(false);
  const clickPauseTimerRef = useRef(null);
  const offsetRef = useRef(0);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    let rafId = 0;
    const speed = 0.65;

    const tick = () => {
      const wrapEl = wrapRef.current;
      const trackEl = trackRef.current;

      if (wrapEl && trackEl && !pausedRef.current && !clickPausedRef.current) {
        const halfHeight = trackEl.scrollHeight / 2;
        if (halfHeight > 0) {
          offsetRef.current += speed;
          if (offsetRef.current >= halfHeight) {
            offsetRef.current -= halfHeight;
          }
          trackEl.style.transform = `translateY(-${offsetRef.current}px)`;

          const wrapTop = wrapEl.getBoundingClientRect().top;
          const items = Array.from(trackEl.children);
          const topVisible = items.find(
            (el) => el.getBoundingClientRect().bottom > wrapTop + 16
          );
          if (topVisible) {
            const idx = Number(topVisible.dataset.postIdx);
            if (!Number.isNaN(idx) && idx !== activeIdxRef.current) {
              activeIdxRef.current = idx;
              setActiveIdx(idx);
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (clickPauseTimerRef.current) clearTimeout(clickPauseTimerRef.current);
    };
  }, []);

  const current = NEWS_POSTS[activeIdx] || NEWS_POSTS[0];

  const handleSelectPost = (idx) => {
    activeIdxRef.current = idx;
    setActiveIdx(idx);
    pausedRef.current = false;
    clickPausedRef.current = true;
    if (clickPauseTimerRef.current) clearTimeout(clickPauseTimerRef.current);
    clickPauseTimerRef.current = setTimeout(() => {
      clickPausedRef.current = false;
    }, 5000);
  };

  return (
    <section
      id="today-news"
      className="tn-section"
      aria-label="Today News"
    >
      <div className="tn-inner">
        <div className="tn-head">
          <span className="tn-dot" aria-hidden="true" />
          <h2>Today News</h2>
        </div>

        <div className="tn-grid">
          {/* Left: Featured Post Showcase Card */}
          <div className="tn-featured-col">
            <article className="tn-featured-card">
              <img
                src={current.image}
                alt={current.alt}
                className="tn-featured-img"
              />
              <div className="tn-featured-scrim" aria-hidden="true" />
              <span className="tn-featured-badge">
                <span className="tn-live-dot" aria-hidden="true" />
                Live
              </span>
              <span className="tn-featured-meta">
                {current.date} &bull; {current.readTime}
              </span>

              <div className="tn-featured-copy">
                <h3>{current.title}</h3>
                <p>{current.desc}</p>
              </div>
            </article>
          </div>

          {/* Right: Continuous Auto-Scrolling 4-Card List */}
          <div
            ref={wrapRef}
            className="tn-list-wrap"
            onMouseEnter={() => {
              if (window.matchMedia?.("(hover: hover)").matches) {
                pausedRef.current = true;
              }
            }}
            onMouseLeave={() => {
              pausedRef.current = false;
            }}
          >
            <div ref={trackRef} className="tn-list-track">
              {MARQUEE_POSTS.map((post, copyIdx) => {
                const isActive = post.id === activeIdx;
                return (
                  <button
                    key={`${post.id}-${copyIdx}`}
                    type="button"
                    data-post-idx={post.id}
                    className={`tn-list-item ${isActive ? "is-active" : ""}`}
                    onClick={() => handleSelectPost(post.id)}
                  >
                    <img
                      src={post.image}
                      alt={post.alt}
                      className="tn-item-thumb"
                    />
                    <div className="tn-item-body">
                      <div className="tn-item-meta">
                        <span>{post.date}</span>
                        <span className="tn-meta-dot" aria-hidden="true">&bull;</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h4>{post.title}</h4>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

