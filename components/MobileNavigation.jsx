"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import NotificationBell from "@/components/communication/NotificationBell";

export default function MobileNavigation({ label, variant = "section", children }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState(null);
  const [dealName, setDealName] = useState("");
  const expanded = openPath === pathname && openPath !== null;
  const id = useId();

  useEffect(() => {
    if (variant !== "rail") return;
    let active = true;

    const loadDealName = async () => {
      try {
        const raw = localStorage.getItem("vdr_session");
        const session = raw ? JSON.parse(raw) : null;
        const cachedName = session?.active_deal_name || localStorage.getItem("active_deal_name");
        if (cachedName && active) {
          setDealName(cachedName);
        }

        const wsId =
          session?.active_workspace_id ||
          session?.active_deal_id ||
          localStorage.getItem("active_deal_id") ||
          localStorage.getItem("active_workspace_id") ||
          "";

        if (wsId) {
          const res = await fetch(`/api/dms/deals/${encodeURIComponent(wsId)}`);
          if (res.ok) {
            const data = await res.json();
            if (data?.deal?.dealName && active) {
              setDealName(data.deal.dealName);
              return;
            }
          }
        }

        if (!cachedName) {
          const stageRes = await fetch("/api/deal-workflow/active-stage");
          if (stageRes.ok) {
            const stageData = await stageRes.json();
            const resolved = stageData?.dealMeta?.dealName;
            if (resolved && active) {
              setDealName(resolved);
            }
          }
        }
      } catch (_) {}
    };

    loadDealName();
    return () => {
      active = false;
    };
  }, [variant, pathname]);

  const dealInitial = dealName?.trim()?.charAt(0)?.toUpperCase() || "D";

  return (
    <div className="mobile-navigation md:contents" data-variant={variant}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          setOpenPath(null);
          event.currentTarget.querySelector("button")?.focus();
        }
      }}>
      {variant === "rail" ? (
        <div className="mobile-navigation-topbar md:hidden">
          <button type="button" className="mobile-navigation-toggle" aria-expanded={expanded}
            aria-controls={id} onClick={() => setOpenPath(expanded ? null : pathname)}>
            <Menu size={18} aria-hidden="true" />
            <span>{label}</span>
          </button>
          <div className="flex items-center gap-2 ml-auto shrink-0">
            <NotificationBell placement="dropdown" dropdownAlign="right" />
            <div
              title={dealName || "Active Deal"}
              aria-label={dealName || "Active Deal"}
              className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 select-none border border-slate-300/70"
            >
              {dealInitial}
            </div>
          </div>
        </div>
      ) : (
        <button type="button" className="mobile-navigation-toggle md:hidden" aria-expanded={expanded}
          aria-controls={id} onClick={() => setOpenPath(expanded ? null : pathname)}>
          <Menu size={18} aria-hidden="true" />
          <span>{label}</span>
        </button>
      )}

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
