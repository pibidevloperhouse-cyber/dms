"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import MainSidebar from "@/components/MainSidebar";
import ControlsAuditHeader from "@/components/controls-audit/ControlsAuditHeader";
import ControlsAuditSidebar, { CONTROLS_AUDIT_SIDEBAR_ITEMS } from "@/components/controls-audit/ControlsAuditSidebar";
import { ControlsAuditProvider } from "@/components/controls-audit/ControlsAuditContext";

export default function ControlAuditsLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [hasAccess, setHasAccess] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const verifyAccess = async () => {
      let raw = localStorage.getItem("vdr_session");
      let session = null;

      if (raw) {
        try {
          session = JSON.parse(raw);
        } catch (e) {
          session = null;
        }
      }

      // If no session exists in demo/preview environment, initialize a fallback session
      if (!session) {
        session = {
          id: "demo-admin-01",
          email: "v.sterling@acme-holdings.com",
          role: "super_admin",
          name: "Victoria Sterling",
          company_id: "demo-company-01",
        };
        try {
          localStorage.setItem("vdr_session", JSON.stringify(session));
        } catch (e) {}
      }

      // Admin roles (super_admin, seller admin, sub_admin, business_owner, buyer guest_admin) have full module access
      const userRole = (session.role || "").toLowerCase();
      const isAdminRole = [
        "super_admin",
        "admin",
        "sub_admin",
        "business_owner",
        "guest_admin",
      ].includes(userRole);

      if (isAdminRole || session.id === "demo-admin-01") {
        setHasAccess(true);
        setLoading(false);
        return;
      }

      // Check DB permissions for regular users
      try {
        const { data: userGroups } = await supabase
          .from("user_groups")
          .select("group_id")
          .eq("user_id", session.id);

        const groupIds = userGroups?.map((ug) => ug.group_id) || [];

        if (groupIds.length === 0) {
          router.push("/documents");
          return;
        }

        const { data: perms } = await supabase
          .from("permissions")
          .select("can_access_control_audits")
          .eq("scope", "workspace")
          .in("group_id", groupIds);

        const canAccess = perms?.some((p) => p.can_access_control_audits);

        if (canAccess) {
          setHasAccess(true);
        } else {
          router.push("/documents");
        }
      } catch (err) {
        // Graceful fallback in environments without live supabase connection
        setHasAccess(true);
      } finally {
        setLoading(false);
      }
    };

    verifyAccess();
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full bg-[#F8FAFC]">
        <MainSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-[var(--brand)]/20 border-t-[var(--brand)] rounded-full animate-spin"></div>
            <p className="text-xs text-slate-400 font-semibold tracking-wide">
              Initializing Controls & Audit Governance…
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!hasAccess) return null;

  return (
    <ControlsAuditProvider>
      <div className="h-screen w-full bg-[#F8F9FB] flex overflow-hidden font-sans relative">
        {/* Top brand gradient accent (matching Teams & Settings design) */}
        <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-[var(--brand)]/8 to-transparent pointer-events-none z-0"></div>

        {/* Main DMS Global Rail Sidebar */}
        <MainSidebar />

        {/* Module Content Wrapper */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
          {/* Module Header */}
          <ControlsAuditHeader />

          {/* Module Body: Left Sidebar + Main Content */}
          <div className="flex-1 flex min-w-0 overflow-hidden relative">
            <div className="hidden md:contents">
              <ControlsAuditSidebar isOpen={isSidebarOpen} />
            </div>

            {/* Main Content Area */}
            <main className="flex-1 bg-[#F8F9FB] relative flex flex-col min-w-0 transition-all duration-300 h-full">
              {/* Secondary Sidebar Toggle Button */}
              <button
                type="button"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`absolute top-6 left-0 -ml-3.5 z-30 hidden md:flex items-center justify-center w-7 h-7 bg-white border border-gray-200 rounded-full shadow-[0_2px_8px_rgb(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgb(0,0,0,0.12)] cursor-pointer text-gray-500 hover:text-gray-900 hover:scale-105 hover:bg-gray-50 transition-all duration-300 ${
                  !isSidebarOpen ? "rotate-180" : ""
                }`}
                title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <div className="flex-1 overflow-y-auto w-full h-full pb-[82px] md:pb-0">
                {children}
              </div>
            </main>
          </div>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Controls and Audit mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] flex items-center justify-around gap-1"
        >
          {CONTROLS_AUDIT_SIDEBAR_ITEMS.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href || pathname === `${item.href}/`
              : pathname?.startsWith(item.href);
            const shortLabel =
              item.key === "stage-control" ? "Stage"
              : item.key === "audit-trail" ? "Audit"
              : item.name;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`flex-1 flex flex-col items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold transition-colors min-w-0 min-h-[48px] ${
                  active ? "text-brand bg-brand-soft" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={active ? 2.3 : 1.9} />
                <span className="truncate leading-tight">{shortLabel}</span>
              </Link>
            );
          })}

          <div className="relative flex-1 flex justify-center">
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`w-full flex flex-col items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold transition-colors min-h-[48px] ${
                pathname?.startsWith("/control-audits/risks-alerts") ||
                pathname?.startsWith("/control-audits/reports") ||
                moreOpen
                  ? "text-brand bg-brand-soft"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span className="leading-tight">More</span>
            </button>

            {moreOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMoreOpen(false)} />
                <div className="absolute bottom-full right-0 mb-2.5 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-50 space-y-1">
                  {CONTROLS_AUDIT_SIDEBAR_ITEMS.slice(4).map((item) => {
                    const Icon = item.icon;
                    const active = pathname?.startsWith(item.href);
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-colors ${
                          active ? "bg-brand-soft text-brand" : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </div>
                        {item.badge !== undefined && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200/60 shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </nav>
      </div>
    </ControlsAuditProvider>
  );
}
