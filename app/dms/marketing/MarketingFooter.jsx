"use client";

import {
  FaShieldAlt,
  FaHeadset,
  FaFileAlt,
  FaCalendarAlt,
  FaBookOpen,
  FaEnvelope,
  FaPhoneAlt,
  FaLinkedinIn,
  FaTwitter,
} from "react-icons/fa";

export default function MarketingFooter() {
  return (
    <footer className="bg-gradient-to-br from-[#061835] via-[#071a3a] to-[#040f24] text-slate-300 py-8 md:py-10 px-5 md:px-16 relative overflow-hidden">
      {/* Subtle Corner Wave Accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 260"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none hidden md:block absolute inset-0 w-full h-full opacity-40"
      >
        <path
          d="M-40,70 C120,40 220,10 340,-10"
          stroke="#0ea5e9"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <path
          d="M-40,90 C130,55 240,20 380,-10"
          stroke="#0ea5e9"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <path
          d="M1160,270 C1260,240 1360,220 1480,210"
          stroke="#0ea5e9"
          strokeOpacity="0.3"
          strokeWidth="1.5"
        />
      </svg>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1.45fr_0.95fr] gap-6 md:gap-0 items-start md:items-center">
          {/* Brand */}
          <div className="border-b border-slate-800/90 pb-4 md:border-b-0 md:pb-0 md:pr-8">
            <h3 className="text-white text-xl md:text-2xl font-bold flex items-center gap-2.5">
              <FaShieldAlt className="text-[#0ea5e9]" />
              <span>SecureVDR</span>
            </h3>
            <p className="mt-2.5 text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              Enterprise Data Rooms with next-gen security.
            </p>
          </div>

          {/* Resources */}
          <div className="hidden md:block md:border-l md:border-r md:border-slate-700/60 md:px-10">
            <h4 className="text-white text-base font-bold">Resources</h4>
            <div className="w-9 h-0.5 bg-[#0ea5e9] rounded-full mt-1 mb-4" />
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-200">
              {[
                { label: "Help Center", Icon: FaHeadset },
                { label: "Compliance", Icon: FaFileAlt },
                { label: "Webinars", Icon: FaCalendarAlt },
                { label: "Blog", Icon: FaBookOpen },
              ].map(({ label, Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 hover:text-white cursor-pointer transition-colors"
                >
                  <Icon className="text-slate-300/80 text-sm shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="md:pl-10">
            <h4 className="text-white text-base font-bold">Contact</h4>
            <div className="w-9 h-0.5 bg-[#0ea5e9] rounded-full mt-1 mb-3.5" />
            <div className="space-y-2 text-xs sm:text-sm text-slate-200">
              <p className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-800/80 flex items-center justify-center text-slate-200 shrink-0">
                  <FaEnvelope className="text-[11px]" />
                </span>
                <span>hello@securevdr.com</span>
              </p>
              <p className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-slate-800/80 flex items-center justify-center text-slate-200 shrink-0">
                  <FaPhoneAlt className="text-[11px]" />
                </span>
                <span>+1 (888) 452-8637</span>
              </p>
            </div>
            <div className="flex gap-2.5 mt-3.5">
              <a
                href="#linkedin"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-[#0ea5e9] text-white flex items-center justify-center transition-colors"
              >
                <FaLinkedinIn className="text-sm" />
              </a>
              <a
                href="#twitter"
                aria-label="Twitter"
                className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-[#0ea5e9] text-white flex items-center justify-center transition-colors"
              >
                <FaTwitter className="text-sm" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/90 mt-6 md:mt-8 pt-4 md:pt-5 text-center text-xs text-slate-400">
          &copy; 2026 SecureVDR — All rights reserved. Data protection at its core.
        </div>
      </div>
    </footer>
  );
}
