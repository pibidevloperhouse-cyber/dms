"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaFileAlt, FaShieldAlt } from "react-icons/fa";
import MainSidebar from "@/components/MainSidebar";
import RedactionSidebar from "@/components/redaction/RedactionSidebar";

export default function RedactionLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFBFD]">
      {/* 1) Main Global Sidebar */}
      <MainSidebar />

      {/* 2) Redaction Secondary Sidebar (Desktop) */}
      <div className="hidden md:contents">
        <RedactionSidebar />
      </div>

      {/* 3) Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-[62px] md:pb-0">
        {children}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Redaction mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-2px_12px_rgba(15,23,42,0.06)] px-4 py-1.5 flex items-center justify-around"
      >
        <Link
          href="/redaction/documents"
          className={`flex flex-col items-center justify-center gap-0.5 px-4 py-1 rounded-xl text-[10px] font-bold transition-colors ${
            pathname.startsWith("/redaction/documents")
              ? "text-brand bg-brand-soft"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <FaFileAlt className="w-3.5 h-3.5" />
          <span>Documents</span>
        </Link>
        <Link
          href="/redaction/redacted"
          className={`flex flex-col items-center justify-center gap-0.5 px-4 py-1 rounded-xl text-[10px] font-bold transition-colors ${
            pathname.startsWith("/redaction/redacted")
              ? "text-brand bg-brand-soft"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <FaShieldAlt className="w-3.5 h-3.5" />
          <span>Redacted Files</span>
        </Link>
      </nav>
    </div>
  );
}
