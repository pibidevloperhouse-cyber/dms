"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaServer,
  FaBriefcase,
} from "react-icons/fa";

export default function MarketingNavbar() {
  const pathname = usePathname();
  const isMarketing = pathname === "/dms/marketing";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState({
    products: false,
    owners: false,
    acquirers: false,
    resources: false,
    company: false,
  });

  const toggleMobileSubmenu = (menu) => {
    setMobileExpanded((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  return (
    <>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 z-50 py-3 px-4 2xl:px-7 flex justify-between items-center gap-3">
        <div className="flex items-center gap-3 2xl:gap-6">
          <div className="text-lg xl:text-[19px] 2xl:text-2xl font-bold text-gray-800 flex-shrink-0 whitespace-nowrap">
            <Link href="/" className="flex items-center">
              <i className="fas fa-shield-alt text-[var(--brand)] mr-1.5 2xl:mr-2.5"></i>
              <span>Secure DMS</span>
            </Link>
          </div>

          <div className="hidden xl:flex items-center gap-2.5 2xl:gap-6 text-[12.5px] 2xl:text-[15px]">
            {/* Products Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer group-hover:text-[#2563eb]"
              >
                <span>Products</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-0 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-72">
                <div className="bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] py-2 w-full">
                  <a
                    href="https://project-vdr-xi.vercel.app/"
                    className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors group/item"
                  >
                    <div className="w-10 h-10 rounded-full bg-[var(--brand)]/10 text-[var(--brand)] flex items-center justify-center mr-3 group-hover/item:scale-110 transition-transform">
                      <FaServer />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 group-hover/item:text-[var(--brand)]">
                        Virtual Data Room
                      </div>
                      <div className="text-xs text-gray-500">
                        Secure document sharing
                      </div>
                    </div>
                  </a>
                  <Link
                    href="/dms"
                    className="flex items-center px-4 py-3 hover:bg-gray-50 transition-colors border-t border-gray-50 group/item"
                  >
                    <div className="w-10 h-10 rounded-full bg-[var(--brand)]/10 text-[var(--brand)] flex items-center justify-center mr-3 group-hover/item:scale-110 transition-transform">
                      <FaBriefcase />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800 group-hover/item:text-[var(--brand)]">
                        Deal Management System
                      </div>
                      <div className="text-xs text-gray-500">
                        End-to-end deal workflow
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Marketplace */}
            <Link
              href="/dms/marketing"
              className={`font-semibold transition-colors py-2 whitespace-nowrap cursor-pointer ${
                isMarketing
                  ? "text-[#2563eb]"
                  : "text-[#283244] hover:text-[#2563eb]"
              }`}
            >
              Marketplace
            </Link>

            {/* 1. Owners Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Business Owners</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[590px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-7 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  <div className="text-center pb-4 mb-5 border-b border-[#eef1f6]">
                    <Link
                      href="/dms/register?role=advisor"
                      className="inline-block group/title"
                    >
                      <h4 className="text-[21px] font-bold text-[#1f2738] group-hover/title:text-[#2563eb] transition-colors tracking-[-0.01em]">
                        Hire an M&A Advisor
                      </h4>
                    </Link>
                    <p className="text-[14.5px] text-[#4b5568] font-normal mt-1 leading-normal">
                      Partner With an Exit Consultant to Hire a Great M&A
                      Advisor.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-x-10 gap-y-4">
                    <Link
                      href="/business-owner/login"
                      className="block group/item"
                    >
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Sell Your Business
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Sharpen Your Exit Plan. Assemble Your Deal Team. Avoid
                        Costly Mistakes.
                      </p>
                    </Link>

                    <Link href="/dms/marketplace" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Investor Demand Report
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        How Many Investors Are Interested In Your Business?
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. M&A Advisors */}
            <button
              type="button"
              className="font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer"
            >
              M&A Advisors
            </button>

            {/* 3. Acquirers Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Investors</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[590px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-8 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  <div className="grid grid-cols-2 gap-x-10">
                    <Link
                      href="/dms/marketplace/find_deal"
                      className="block group/item"
                    >
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Source Actionable Deals
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Source Relevant Acquisition and Minority Equity
                        Opportunities.
                      </p>
                    </Link>

                    <Link href="/dms/register" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Sell a Portfolio Company
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Run a Competitive Advisor Search for Your Next Portfolio
                        Company Exit.
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Valuation Calculator */}
            <button
              type="button"
              className="font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap cursor-pointer"
            >
              Valuation Calculator
            </button>

            {/* 5. Resources Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Resources</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[590px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-7 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  <div className="text-center pb-4 mb-5 border-b border-[#eef1f6]">
                    <Link href="/dms" className="inline-block group/title">
                      <h4 className="text-[21px] font-bold text-[#1f2738] group-hover/title:text-[#2563eb] transition-colors tracking-[-0.01em]">
                        Middle Market Review
                      </h4>
                    </Link>
                    <p className="text-[14.5px] text-[#4b5568] font-normal mt-1 leading-normal">
                      Weekly Articles & Reports Covering Private Capital
                      Markets.
                    </p>
                  </div>

                  <div className="text-center">
                    <Link href="/dms" className="inline-block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Owner Resource Center
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Articles & Resources for Owners Preparing for an Exit.
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Company Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 font-semibold text-[#283244] hover:text-[#2563eb] transition-colors py-2 whitespace-nowrap group-hover:text-[#2563eb] cursor-pointer"
              >
                <span>Company</span>
                <FaChevronDown className="text-[11px] text-[#2563eb] transition-transform duration-300 group-hover:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 w-[640px]">
                <div className="relative bg-white rounded-2xl shadow-[0_12px_45px_rgba(0,0,0,0.12)] border border-[#e2e8f0] px-8 py-7 text-left">
                  <div className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white rotate-45 border-t border-l border-[#e2e8f0]"></div>

                  <div className="text-center pb-4 mb-5 border-b border-[#eef1f6]">
                    <Link href="/dms" className="inline-block group/title">
                      <h4 className="text-[21px] font-bold text-[#1f2738] group-hover/title:text-[#2563eb] transition-colors tracking-[-0.01em]">
                        About Us
                      </h4>
                    </Link>
                    <p className="text-[14.5px] text-[#4b5568] font-normal mt-1 leading-normal">
                      The Story Behind Our Private Deal Platform & the Team
                      Building It.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-x-10 gap-y-6">
                    <Link href="/dms/marketplace" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Closed Deals
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        A Selection of Closed Transactions, Sorted by Industry.
                      </p>
                    </Link>

                    <Link href="/dms" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Member Reviews
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Video Testimonials and Written Reviews From Current
                        Platform Members.
                      </p>
                    </Link>

                    <Link href="/dms" className="block group/item">
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Network Overview
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Review Network Composition and Recent Deal Activity.
                      </p>
                    </Link>

                    <Link
                      href="/dms/marketplace/tracker"
                      className="block group/item"
                    >
                      <h5 className="text-[19px] font-bold text-[#1f2738] group-hover/item:text-[#2563eb] transition-colors tracking-[-0.015em] leading-snug">
                        Deal Flow Dashboard
                      </h5>
                      <p className="text-[13.5px] text-[#505b6f] font-normal mt-1.5 leading-[1.45]">
                        Analyze Live Deal Flow Activity and Market Trends.
                      </p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden xl:flex gap-2 2xl:gap-3 items-center justify-end flex-shrink-0">
          <Link
            href="/dms/login"
            className="btn-bo-hover px-3 py-1.5 2xl:px-5 2xl:py-2 text-xs xl:text-[12.5px] 2xl:text-sm border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700 whitespace-nowrap"
          >
            Sign In
          </Link>
          <Link
            href="/dms/register"
            className="btn-bo-hover px-3 py-1.5 2xl:px-5 2xl:py-2 text-xs xl:text-[12.5px] 2xl:text-sm border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700 whitespace-nowrap bg-[var(--brand)]/5"
          >
            Get Started
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden flex-shrink-0">
          <Link
            href="/dms/login"
            className="btn-bo-hover px-4 py-1.5 text-xs border border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-300 whitespace-nowrap"
          >
            Sign In
          </Link>
          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isMobileMenuOpen}
            className="min-h-11 min-w-11 grid place-items-center text-2xl text-[var(--brand)] focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed top-[64px] left-0 w-full bg-white shadow-md z-40 flex flex-col p-6 xl:hidden gap-4 border-t border-gray-100 animate-fade-in max-h-[calc(100dvh-64px)] overflow-y-auto">
          <div className="flex flex-col gap-2">
            {/* Products Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu("products")}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Products</span>
                <FaChevronDown
                  className={`text-xs text-blue-600 transition-transform duration-300 ${
                    mobileExpanded.products ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded.products && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <a
                    href="https://project-vdr-xi.vercel.app/"
                    className="flex items-center px-4 py-2 text-gray-600 hover:text-[var(--brand)] font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FaServer className="mr-3 text-[var(--brand)]" /> Virtual
                    Data Room
                  </a>
                  <Link
                    href="/dms"
                    className="flex items-center px-4 py-2 text-gray-600 hover:text-[var(--brand)] font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FaBriefcase className="mr-3 text-[var(--brand)]" /> Deal
                    Management System
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/dms/marketing"
              className={`w-full px-5 py-3 font-semibold bg-gray-50 rounded-lg transition-colors text-left ${
                isMarketing
                  ? "text-[#2563eb]"
                  : "text-gray-700 hover:text-[var(--brand)]"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Marketplace
            </Link>

            {/* Owners Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu("owners")}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Business Owners</span>
                <FaChevronDown
                  className={`text-xs text-blue-600 transition-transform duration-300 ${
                    mobileExpanded.owners ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded.owners && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link
                    href="/dms/register?role=advisor"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Hire an M&A Advisor</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Partner With an Exit Consultant to Hire a Great M&A
                      Advisor.
                    </div>
                  </Link>
                  <Link
                    href="/business-owner/login"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Sell Your Business</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Sharpen Your Exit Plan. Assemble Your Deal Team.
                    </div>
                  </Link>
                  <Link
                    href="/dms/marketplace"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Investor Demand Report</div>
                    <div className="text-xs text-gray-500 font-normal">
                      How Many Investors Are Interested In Your Business?
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              className="w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
            >
              M&A Advisors
            </button>

            {/* Acquirers Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu("acquirers")}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Investors</span>
                <FaChevronDown
                  className={`text-xs text-blue-600 transition-transform duration-300 ${
                    mobileExpanded.acquirers ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded.acquirers && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link
                    href="/dms/marketplace/find_deal"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Source Actionable Deals</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Source Relevant Acquisition and Minority Equity
                      Opportunities.
                    </div>
                  </Link>
                  <Link
                    href="/dms/register"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Sell a Portfolio Company</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Run a Competitive Advisor Search for Your Next Portfolio
                      Company Exit.
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              className="w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
            >
              Valuation Calculator
            </button>

            {/* Resources Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu("resources")}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Resources</span>
                <FaChevronDown
                  className={`text-xs text-blue-600 transition-transform duration-300 ${
                    mobileExpanded.resources ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded.resources && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link
                    href="/dms"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Middle Market Review</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Weekly Articles & Reports Covering Private Capital
                      Markets.
                    </div>
                  </Link>
                  <Link
                    href="/dms"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Owner Resource Center</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Articles & Resources for Owners Preparing for an Exit.
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Company Mobile Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleMobileSubmenu("company")}
                className="flex justify-between items-center w-full px-5 py-3 font-semibold text-gray-700 bg-gray-50 rounded-lg hover:text-[var(--brand)] transition-colors text-left"
              >
                <span>Company</span>
                <FaChevronDown
                  className={`text-xs text-blue-600 transition-transform duration-300 ${
                    mobileExpanded.company ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded.company && (
                <div className="flex flex-col gap-2 pl-4 py-2 animate-fade-in border-l-2 border-blue-100 ml-3">
                  <Link
                    href="/dms"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>About Us</div>
                    <div className="text-xs text-gray-500 font-normal">
                      The Story Behind Our Private Deal Platform.
                    </div>
                  </Link>
                  <Link
                    href="/dms/marketplace"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Closed Deals</div>
                    <div className="text-xs text-gray-500 font-normal">
                      A Selection of Closed Transactions.
                    </div>
                  </Link>
                  <Link
                    href="/dms"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Member Reviews</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Video Testimonials and Written Reviews.
                    </div>
                  </Link>
                  <Link
                    href="/dms"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Network Overview</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Review Network Composition and Deal Activity.
                    </div>
                  </Link>
                  <Link
                    href="/dms/marketplace/tracker"
                    className="p-2 text-sm text-gray-700 hover:text-[var(--brand)] font-semibold"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <div>Deal Flow Dashboard</div>
                    <div className="text-xs text-gray-500 font-normal">
                      Analyze Live Deal Flow Activity and Market Trends.
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
          <Link
            href="/dms/login"
            className="btn-bo-hover w-full text-center px-5 py-3 border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Sign In
          </Link>
          <Link
            href="/dms/register"
            className="btn-bo-hover w-full text-center px-5 py-3 border-2 border-[var(--brand)] text-[var(--brand)] rounded-full font-semibold transition-all duration-700 bg-[var(--brand)]/5"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Get Started
          </Link>
        </div>
      )}
    </>
  );
}

