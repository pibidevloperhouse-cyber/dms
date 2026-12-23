"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const WORKFLOW_STEPS = [
  {
    title: "Teaser Published",
    desc: "Anonymous mandate goes live across 40+ sectors.",
    image: "/images/wf-step-1-teaser.jpg",
    alt: "Anonymous teaser published across verified SME sectors",
  },
  {
    title: "Buyer Requests Access",
    desc: "Qualified buyers send a structured EOI from the marketplace.",
    image: "/images/wf-step-2-buyer-request.jpg",
    alt: "Buyer sending a structured Expression of Interest",
  },
  {
    title: "Seller Accepts",
    desc: "Mandate owner reviews the buyer profile and approves access.",
    image: "/images/wf-step-3-seller-accept.jpg",
    alt: "Seller reviewing and accepting a qualified buyer request",
  },
  {
    title: "Deal Created",
    desc: "Create a dedicated deal workspace for the accepted opportunity.",
    image: "/images/wf-step-4-deal-created.jpg",
    alt: "Dedicated virtual deal room workspace created",
  },
  {
    title: "NDA Signed",
    desc: "Automated NDA signing unlocks confidential company records.",
    image: "/images/wf-step-5-nda-sign.jpg",
    alt: "Automated NDA execution unlocking confidential documents",
  },
  {
    title: "Team Members Added",
    desc: "Onboard advisors, legal counsel, and stakeholders to collaborate.",
    image: "/images/wf-step-6-team-members.jpg",
    alt: "Adding deal team members, advisors, and stakeholders",
  },
];

const TOTAL = WORKFLOW_STEPS.length;

function wrap(index) {
  return ((index % TOTAL) + TOTAL) % TOTAL;
}

export default function DealWorkflowSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const switchTimerRef = useRef(null);

  const navigate = useCallback(
    (nextIdx) => {
      const target = wrap(nextIdx);
      if (target === activeIndex) return;
      setActiveIndex(target);
      setIsSwitching(true);
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
      switchTimerRef.current = setTimeout(() => {
        setDisplayedIndex(target);
        setIsSwitching(false);
      }, 200);
    },
    [activeIndex]
  );

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      navigate(activeIndex + 1);
    }, 4200);
    return () => clearInterval(id);
  }, [activeIndex, navigate]);

  const prevIdx = wrap(activeIndex - 1);
  const nextIdx = wrap(activeIndex + 1);
  const current = WORKFLOW_STEPS[displayedIndex];

  const getSlot = (idx) => {
    if (idx === activeIndex) return "middle";
    if (idx === prevIdx) return "left";
    if (idx === nextIdx) return "right";
    const forwardDist = (idx - activeIndex + TOTAL) % TOTAL;
    return forwardDist <= TOTAL / 2 ? "off-right" : "off-left";
  };

  return (
    <section
      id="deal-journey"
      className="pl-workflow-section"
      aria-label="Deal workflow steps"
    >
      <div className="pl-workflow-grid">
        {/* Top Center: Intro + Copy + Prev/Next Buttons + 6 Dots */}
        <aside className="pl-showcase-pane" aria-label="Active Step Details">
          <div className="pl-section-intro">
            <h2>From teaser to transaction.</h2>
            <p>Six steps. One connected marketplace.</p>
          </div>

          <div className="pl-showcase-nav-row">
            <button
              type="button"
              className="pl-nav-btn pl-nav-prev"
              aria-label="Previous step"
              onClick={() => navigate(activeIndex - 1)}
            >
              <ArrowLeft size={20} strokeWidth={2.2} />
            </button>

            <div className={`pl-step-copy ${isSwitching ? "is-switching" : ""}`}>
              <h3>{current.title}</h3>
              <p>{current.desc}</p>
            </div>

            <button
              type="button"
              className="pl-nav-btn pl-nav-next"
              aria-label="Next step"
              onClick={() => navigate(activeIndex + 1)}
            >
              <ArrowRight size={20} strokeWidth={2.2} />
            </button>
          </div>

          <div className="pl-step-dots" role="tablist" aria-label="Workflow steps">
            {WORKFLOW_STEPS.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Step ${idx + 1}: ${item.title}`}
                className={`pl-step-dot ${idx === activeIndex ? "is-active" : ""}`}
                onClick={() => navigate(idx)}
              />
            ))}
          </div>
        </aside>

        {/* Bottom Center: Horizontal 3-Card Image Stack */}
        <div className="pl-stack-stage" aria-label="Workflow cards">
          {WORKFLOW_STEPS.map((item, idx) => {
            const slot = getSlot(idx);
            const isVisible = slot === "left" || slot === "middle" || slot === "right";
            return (
              <button
                key={item.title}
                type="button"
                data-slot={slot}
                className="stack-card"
                aria-label={`View step: ${item.title}`}
                aria-hidden={!isVisible}
                tabIndex={isVisible ? 0 : -1}
                onClick={() => {
                  if (slot === "left") navigate(prevIdx);
                  else if (slot === "right") navigate(nextIdx);
                  else navigate(activeIndex + 1);
                }}
              >
                <img src={item.image} alt={item.alt} />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
