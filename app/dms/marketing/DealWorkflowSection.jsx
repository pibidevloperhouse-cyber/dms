"use client";

import { useEffect, useRef } from "react";

const WORKFLOW_STEPS = [
  {
    step: "STEP 01 / 06",
    aria: "Step 1: Teaser Visibility",
    title: "Teaser Visibility",
    desc: "Publish an anonymous business opportunity for relevant buyers to discover.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    ),
  },
  {
    step: "STEP 02 / 06",
    aria: "Step 2: Buyer Request to the Seller",
    title: "Buyer Request to the Seller",
    desc: "Interested buyers submit a request to the seller for further information.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 4 18 8-18 8 4-8-4-8Zm4 8h14" />
      </svg>
    ),
  },
  {
    step: "STEP 03 / 06",
    aria: "Step 3: Seller Accept",
    title: "Seller Accept",
    desc: "The seller reviews the buyer request and accepts suitable opportunities.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
    ),
  },
  {
    step: "STEP 04 / 06",
    aria: "Step 4: Deal Created",
    title: "Deal Created",
    desc: "Create a dedicated deal workspace for the accepted opportunity.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V4h8v3M3 12h18M10 12v3h4v-3" />
      </svg>
    ),
  },
  {
    step: "STEP 05 / 06",
    aria: "Step 5: NDA Sign",
    title: "NDA Sign",
    desc: "Complete the confidentiality agreement before sharing sensitive documents.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3h10l4 4v14H5zM15 3v5h4M8 12h8M8 16h4" />
        <path d="m13 18 6-6" />
      </svg>
    ),
  },
  {
    step: "STEP 06 / 06",
    aria: "Step 6: Invite Team Members",
    title: "Invite Team Members",
    desc: "Invite authorized team members to collaborate in the deal workspace.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-3a6 6 0 0 1 12 0v3M19 8v8m-4-4h8" />
      </svg>
    ),
  },
];

export default function DealWorkflowSection() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const cards = [...root.querySelectorAll(".dj-card")];
    const countEl = root.querySelector(".dj-count");
    const pauseBtn = root.querySelector("#dj-pause");
    const prevBtn = root.querySelector("#dj-prev");
    const nextBtn = root.querySelector("#dj-next");
    const total = cards.length;
    if (!total) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let busy = false;
    let playing = !reduced;
    let visible = false;
    let timer = null;
    let disposed = false;

    const layout = () => {
      cards.forEach((c, i) => {
        const pos = (i - current + total) % total;
        c.style.setProperty("--pos", String(pos));
        c.tabIndex = pos === 0 ? 0 : -1;
        c.setAttribute("aria-hidden", String(pos !== 0));
      });
      if (countEl) {
        countEl.textContent = `${String(current + 1).padStart(2, "0")} / 0${total}`;
      }
    };

    const move = async (dir) => {
      if (busy || disposed) return;
      busy = true;
      const old = cards[current];
      if (dir !== 1 || reduced || !old?.animate) {
        current = (current + dir + total) % total;
        layout();
        busy = false;
        return;
      }

      const nextCard = cards[(current + 1) % total];
      const step =
        new DOMMatrixReadOnly(getComputedStyle(nextCard).transform).m41 || 12;
      const w = old.offsetWidth;
      const h = old.offsetHeight;
      const back = step * (total - 1);
      const left = -Math.min(w * 0.65, Math.max(55, (window.innerWidth - w) * 0.46));
      const pose = (x, y, a) => `translate(${x}px,${y}px) rotate(${a}deg)`;

      old.classList.add("dj-orbit");
      old.style.zIndex = "20";
      let out;
      let settle;
      try {
        out = old.animate(
          [{ transform: pose(0, 0, 0) }, { transform: pose(left, -h * 0.12, -22) }],
          { duration: 650, easing: "cubic-bezier(.35,0,.25,1)", fill: "forwards" }
        );
        await out.finished;
        if (disposed) return;

        current = (current + 1) % total;
        layout();
        old.style.zIndex = "1";

        settle = old.animate(
          [
            { transform: pose(left, -h * 0.12, -22) },
            { transform: pose(back, back, 0) },
          ],
          { duration: 850, easing: "cubic-bezier(.25,.1,.25,1)", fill: "forwards" }
        );
        out.cancel();
        await settle.finished;
      } catch {
        // Ignore cancelled animation errors during unmount
      } finally {
        out?.cancel();
        settle?.cancel();
        old.style.removeProperty("z-index");
        old.classList.remove("dj-orbit");
        busy = false;
      }
    };

    const schedule = () => {
      clearInterval(timer);
      if (playing && visible && !disposed) {
        timer = setInterval(() => move(1), 3200);
      }
      if (pauseBtn) {
        pauseBtn.textContent = playing ? "Pause" : "Play";
        pauseBtn.setAttribute("aria-pressed", String(!playing));
      }
    };

    const onNext = () => {
      move(1);
      schedule();
    };
    const onPrev = () => {
      move(-1);
      schedule();
    };
    const onPause = () => {
      playing = !playing;
      schedule();
    };
    const onCardClick = () => {
      move(1);
      schedule();
    };

    nextBtn?.addEventListener("click", onNext);
    prevBtn?.addEventListener("click", onPrev);
    pauseBtn?.addEventListener("click", onPause);
    cards.forEach((c) => c.addEventListener("click", onCardClick));

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        schedule();
      },
      { threshold: 0.25 }
    );
    io.observe(root);

    layout();
    schedule();

    return () => {
      disposed = true;
      clearInterval(timer);
      io.disconnect();
      nextBtn?.removeEventListener("click", onNext);
      prevBtn?.removeEventListener("click", onPrev);
      pauseBtn?.removeEventListener("click", onPause);
      cards.forEach((c) => c.removeEventListener("click", onCardClick));
    };
  }, []);

  return (
    <section id="deal-journey" ref={rootRef} aria-label="Market Workflow">
      <div className="dj-head">
        <span className="dj-kicker">MARKET WORKFLOW</span>
        <h2>From teaser to transaction.</h2>
        <p>Six steps. One connected marketplace.</p>
      </div>

      <div className="dj-stage" aria-label="Deal workflow cards">
        {WORKFLOW_STEPS.map((item, idx) => (
          <button
            key={item.step}
            type="button"
            className="dj-card"
            style={{ "--pos": idx }}
            aria-label={item.aria}
          >
            <span className="dj-art">{item.icon}</span>
            <span className="dj-copy">
              <small>{item.step}</small>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </span>
            <span className="dj-brand">DMS MARKETPLACE</span>
          </button>
        ))}
      </div>

      <div className="dj-controls">
        <button type="button" id="dj-prev" aria-label="Previous card">
          ←
        </button>
        <span className="dj-count" aria-live="polite">
          01 / 06
        </span>
        <button type="button" id="dj-next" aria-label="Next card">
          →
        </button>
        <button type="button" className="dj-pause" id="dj-pause">
          Pause
        </button>
      </div>
    </section>
  );
}
