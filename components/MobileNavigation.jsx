"use client";

import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

export default function MobileNavigation({ label, variant = "section", children }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState(null);
  const expanded = openPath === pathname && openPath !== null;
  const id = useId();

  return (
    <div className="mobile-navigation md:contents" data-variant={variant}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          setOpenPath(null);
          event.currentTarget.querySelector("button")?.focus();
        }
      }}>
      <button type="button" className="mobile-navigation-toggle md:hidden" aria-expanded={expanded}
        aria-controls={id} onClick={() => setOpenPath(expanded ? null : pathname)}>
        <Menu size={18} aria-hidden="true" />
        <span>{label}</span>
      </button>

      {expanded && (
        <div
          className="mobile-navigation-backdrop md:hidden"
          aria-hidden="true"
          onClick={() => setOpenPath(null)}
        />
      )}

      <div id={id} className="mobile-navigation-panel md:contents" data-expanded={expanded}
        onClick={(event) => {
          if (event.target.closest("a[href]")) setOpenPath(null);
        }}>
        <div className="mobile-navigation-drawer-header md:hidden">
          <div className="mobile-navigation-drawer-title">
            <span className="mobile-navigation-drawer-badge">
              {label?.charAt(0)?.toUpperCase() || "W"}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">{label}</div>
              <div className="text-[11px] font-medium text-slate-500 truncate">Navigation</div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-navigation-drawer-close"
            aria-label={`Close ${label}`}
            onClick={() => setOpenPath(null)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
