"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaBriefcase,
  FaRegBookmark,
  FaBookmark,
  FaTimes,
  FaBuilding,
  FaChartLine,
  FaCheckCircle,
  FaCheck,
  FaArrowRight,
  FaRegClock,
  FaLock,
} from "react-icons/fa";
import { Coins, BarChart3, Percent, TrendingUp, Users } from "lucide-react";

export default function MyTeaserPage() {
  const router = useRouter();
  const [myTeasers, setMyTeasers] = useState([]);
  const [savedDeals, setSavedDeals] = useState([]);
  const [activeSection, setActiveSection] = useState("teasers");
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam === "company" || tabParam === "saved") {
        setActiveSection("company");
      }
    } catch (e) {}

    const syncSavedDeals = () => {
      try {
        const uid = localStorage.getItem("userId") || "default";
        const raw = localStorage.getItem(`saved_deals_${uid}`);
        setSavedDeals(raw ? JSON.parse(raw) || [] : []);
      } catch (e) {
        setSavedDeals([]);
      }
    };
    syncSavedDeals();
    window.addEventListener("storage", syncSavedDeals);
    window.addEventListener("saved-deals-updated", syncSavedDeals);

    const buyerId = localStorage.getItem("userId");

    const fetchMyTeasers = async () => {
      if (buyerId) {
        try {
          const res = await fetch(`/api/dms/tracker?buyerId=${buyerId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.requests && data.requests.length > 0) {
              const dbTeasers = data.requests.map((r) => ({
                id: r.id,
                projectId: r.projectId,
                projectName: r.projectName || "Project",
                industry: r.industry || "Technology / SaaS",
                geography: r.geography || "Tamil Nadu",
                overview:
                  r.overview ||
                  "A comprehensive M&A and investment platform designed to connect business owners, buyers, investors, private equity firms, and...",
                dealType: r.dealType || "Majority Acquisition",
                revenue: r.revenue || "₹5 Crore annually",
                ebitda: r.ebitda || "₹1.5 Crore",
                status: r.status
                  ? r.status.charAt(0).toUpperCase() + r.status.slice(1)
                  : "Pending",
                requestedAt: r.dateSubmitted || "Just now",
                ndaStatus: r.ndaStatus,
              }));
              setMyTeasers(dbTeasers);
              try {
                localStorage.removeItem("my_requested_teasers");
              } catch (e) {}
              setLoading(false);
              return;
            }
          }
        } catch (err) {
          console.error("Failed to load my teasers from database:", err);
        }
      }

      setMyTeasers([]);
      setLoading(false);
    };

    fetchMyTeasers();
    return () => {
      window.removeEventListener("storage", syncSavedDeals);
      window.removeEventListener("saved-deals-updated", syncSavedDeals);
    };
  }, []);

  if (!isMounted) return null;

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
      case "accepted":
        return "text-green-600";
      case "rejected":
        return "text-red-600";
      default:
        return "text-orange-600";
    }
  };

  const getHighlightsList = (deal) => {
    if (Array.isArray(deal?.keyHighlights) && deal.keyHighlights.length > 0) {
      return deal.keyHighlights;
    }
    if (typeof deal?.keyHighlights === "string" && deal.keyHighlights.trim()) {
      return deal.keyHighlights
        .split(/\n|•|,/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [
      "Recurring enterprise revenue with high retention",
      "Strong YoY growth across core verticals",
      "Scalable cloud-native operating architecture",
      "Experienced leadership team committed post-close",
    ];
  };

  const handleToggleSaveDeal = (deal, e) => {
    if (e) e.stopPropagation();
    const dealKey = deal.id || deal.projectId || deal.projectName;
    const next = savedDeals.filter(
      (d) => (d.id || d.projectId || d.projectName) !== dealKey
    );
    setSavedDeals(next);
    try {
      const uid = localStorage.getItem("userId") || "default";
      localStorage.setItem(`saved_deals_${uid}`, JSON.stringify(next));
      window.dispatchEvent(new Event("saved-deals-updated"));
    } catch (err) {}
  };

  const openDealPopup = (opp) => {
    setSelectedDeal(opp);
    setIsDealModalOpen(true);
  };

  const matchingProposal = selectedDeal
    ? myTeasers.find(
        (t) =>
          (selectedDeal.projectId && t.projectId === selectedDeal.projectId) ||
          (selectedDeal.projectName && t.projectName === selectedDeal.projectName)
      )
    : null;

  return (
    <div className="pt-6 md:pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 mb-1.5">
            My Teasers
          </h1>
          <p className="text-sm md:text-base text-gray-500">
            {activeSection === "teasers"
              ? "Opportunities you have requested access to."
              : "Companies and deals you saved from Find Deal."}
          </p>
        </div>

        {/* Two Section Tabs: My Teaser & Company */}
        <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/70">
          <button
            type="button"
            onClick={() => setActiveSection("teasers")}
            className={`px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeSection === "teasers"
                ? "bg-white text-gray-900 shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>My Teaser</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                activeSection === "teasers"
                  ? "bg-[#e6fbf2] text-[#008f70]"
                  : "bg-slate-200/80 text-gray-600"
              }`}
            >
              {myTeasers.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("company")}
            className={`px-4 py-2.5 sm:py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeSection === "company"
                ? "bg-white text-gray-900 shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>Company</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                activeSection === "company"
                  ? "bg-[#e6fbf2] text-[#008f70]"
                  : "bg-slate-200/80 text-gray-600"
              }`}
            >
              {savedDeals.length}
            </span>
          </button>
        </div>
      </div>

      {activeSection === "teasers" ? (
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between h-72 shadow-sm"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-3 items-center">
                    <div className="w-10 h-10 rounded-lg bg-teal-100/60 shrink-0"></div>
                    <div className="space-y-1.5">
                      <div className="h-3 w-24 bg-slate-200/80 rounded"></div>
                      <div className="h-4 w-32 bg-slate-300/80 rounded"></div>
                    </div>
                  </div>
                  <div className="w-5 h-5 rounded bg-slate-100"></div>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded mb-2"></div>
                <div className="h-3 w-3/4 bg-slate-100 rounded mb-4"></div>
                <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-gray-100">
                  <div>
                    <div className="h-2.5 w-12 bg-slate-200/70 rounded mb-1"></div>
                    <div className="h-3.5 w-20 bg-slate-300/80 rounded"></div>
                  </div>
                  <div>
                    <div className="h-2.5 w-12 bg-slate-200/70 rounded mb-1"></div>
                    <div className="h-3.5 w-16 bg-emerald-100 rounded"></div>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <div className="h-5 w-20 bg-amber-100/80 rounded-md"></div>
                  <div className="h-4 w-16 bg-teal-100 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : myTeasers.length === 0 ? (
          <div className="p-4 sm:p-8 w-full flex flex-col items-center justify-center min-h-[380px]">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 sm:p-12 text-center w-full max-w-2xl">
              <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-10 h-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">No Teasers Found</h2>
              <p className="text-gray-500 mb-8">
                You haven&apos;t requested access to any teasers yet. Go to the marketplace to find deals.
              </p>
              <Link
                href="/dms/marketplace/find_deal"
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-[#008f70] hover:bg-[#007058]"
              >
                Explore Deals
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {myTeasers.map((opp, idx) => (
              <div
                key={idx}
                onClick={() => openDealPopup(opp)}
                className="bg-white border border-gray-200 flex flex-col group relative overflow-hidden transition-all duration-300 h-full rounded-xl hover:shadow-[0_4px_25px_rgb(0,0,0,0.04)] hover:-translate-y-1 cursor-pointer"
              >
                <div className="p-5 flex flex-col h-full">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-3 items-center">
                      <div
                        className={`w-10 h-10 rounded flex items-center justify-center text-white font-bold text-sm ${
                          idx % 3 === 0
                            ? "bg-[#00527c]"
                            : idx % 3 === 1
                            ? "bg-[#007f3f]"
                            : "bg-[#b27200]"
                        }`}
                      >
                        {opp.projectName ? opp.projectName.substring(0, 2).toUpperCase() : "JA"}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                          Access Requested
                        </p>
                        <h3 className="text-base font-bold text-gray-900 leading-tight">
                          {opp.projectName || "Project Name"}
                        </h3>
                      </div>
                    </div>
                    <span className="text-[#008f70] p-1">
                      <FaRegBookmark className="text-lg" />
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                      {opp.industry || opp.sector || "Technology / SaaS"}
                    </span>
                    <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                      {opp.geography || "Tamil Nadu"}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-[13px] text-gray-500 mb-6 line-clamp-2">
                    {opp.overview ||
                      opp.businessSummary ||
                      "A comprehensive M&A and investment platform designed to connect business owners, buyers, investors, private equity firms, and..."}
                  </p>

                  {/* Divider */}
                  <div className="h-px bg-gray-100 w-full mb-4 mt-auto"></div>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-4">
                    <div>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                        <FaBriefcase className="text-gray-300" /> Deal Type
                      </p>
                      <p className="font-semibold text-gray-900 text-[13px]">
                        {opp.dealType || "Majority Acquisition"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                        <span className="w-3 h-3 border border-gray-300 rounded-sm inline-block"></span>{" "}
                        Indicative value
                      </p>
                      <p className="font-semibold text-gray-900 text-[13px]">
                        {opp.revenue || "₹5 Crore annually"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                        <span className="w-3 h-3 border border-gray-300 rounded-full inline-block"></span>{" "}
                        EBITDA
                      </p>
                      <p className="font-semibold text-gray-900 text-[13px]">
                        {opp.ebitda || "₹1.5 Crore"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                        <span className="w-3 h-3 border border-gray-300 rounded-sm inline-block"></span>{" "}
                        Status
                      </p>
                      <p className={`font-semibold ${getStatusColor(opp.status)} text-[13px]`}>
                        {opp.status || "Pending"}
                      </p>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-gray-100 w-full mb-4"></div>

                  {/* Footer */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-[11px] text-gray-500 gap-1.5 font-medium">
                      Requested on {opp.requestedAt ? opp.requestedAt : "Recently"}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDealPopup(opp);
                      }}
                      className="text-[13px] font-bold text-[#008f70] hover:text-[#007058] cursor-pointer"
                    >
                      View Deal
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : savedDeals.length === 0 ? (
        <div className="p-4 sm:p-8 w-full flex flex-col items-center justify-center min-h-[380px]">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 sm:p-12 text-center w-full max-w-2xl">
            <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaRegBookmark className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">No Saved Companies</h2>
            <p className="text-gray-500 mb-8">
              Save companies from Find Deal using the bookmark icon to review them here anytime.
            </p>
            <Link
              href="/dms/marketplace/find_deal"
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-[#008f70] hover:bg-[#007058]"
            >
              Explore Find Deal
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {savedDeals.map((opp, idx) => (
            <div
              key={opp.id || opp.projectId || idx}
              onClick={() => openDealPopup(opp)}
              className="bg-white border border-gray-200 flex flex-col group relative overflow-hidden transition-all duration-300 h-full rounded-xl hover:shadow-[0_4px_25px_rgb(0,0,0,0.04)] hover:-translate-y-1 cursor-pointer"
            >
              <div className="p-5 flex flex-col h-full">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3 items-center">
                    <div
                      className={`w-10 h-10 rounded flex items-center justify-center text-white font-bold text-sm ${
                        idx % 3 === 0
                          ? "bg-[#00527c]"
                          : idx % 3 === 1
                          ? "bg-[#007f3f]"
                          : "bg-[#b27200]"
                      }`}
                    >
                      {opp.projectName ? opp.projectName.substring(0, 2).toUpperCase() : "NS"}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                        Confidential Opportunity
                      </p>
                      <h3 className="text-base font-bold text-gray-900 leading-tight">
                        {opp.projectName || "Project Name"}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleToggleSaveDeal(opp, e)}
                    className="text-[#008f70] hover:text-[#007058] transition-colors p-1 rounded-lg cursor-pointer"
                    title="Remove from saved"
                    aria-label="Remove from saved"
                  >
                    <FaBookmark className="text-lg" />
                  </button>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                    {opp.sector || opp.industry || "Technology"}
                  </span>
                  <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                    {opp.geography || opp.headquarters || "North America"}
                  </span>
                </div>

                {/* Description */}
                <p className="text-[13px] text-gray-500 mb-6 line-clamp-2">
                  {opp.name ||
                    opp.overview ||
                    opp.businessSummary ||
                    "Enterprise cloud infrastructure provider with recurring revenue across regulated industries."}
                </p>

                {/* Divider */}
                <div className="h-px bg-gray-100 w-full mb-4 mt-auto"></div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-4">
                  <div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                      <FaBriefcase className="text-gray-300" /> Stage
                    </p>
                    <p className="font-semibold text-gray-900 text-[13px]">
                      {opp.stage || "Due diligence"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                      <span className="w-3 h-3 border border-gray-300 rounded-sm inline-block"></span>{" "}
                      Indicative value
                    </p>
                    <p className="font-semibold text-gray-900 text-[13px]">
                      {opp.revenue || "$420M"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                      <span className="w-3 h-3 border border-gray-300 rounded-full inline-block"></span>{" "}
                      Deadline
                    </p>
                    <p className="font-semibold text-gray-900 text-[13px]">
                      {opp.deadline || "Oct 08, 2026"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                      <span className="w-3 h-3 border border-gray-300 rounded-sm inline-block"></span>{" "}
                      Participants
                    </p>
                    <p className="font-semibold text-gray-900 text-[13px]">
                      {opp.participants || "18 Invited"}
                    </p>
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-gray-100 w-full mb-4"></div>

                {/* Footer */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center text-[11px] text-gray-500 gap-1.5 font-medium">
                    <span className="w-3 h-3 border border-gray-400 rounded-full inline-block"></span>{" "}
                    12 new documents
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDealPopup(opp);
                    }}
                    className="text-[13px] font-bold text-[#008f70] hover:text-[#007058] cursor-pointer"
                  >
                    View deal
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Existing Deal Details Popup Modal */}
      {isDealModalOpen && selectedDeal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4 bg-[#0b1120]/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsDealModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[92vh] border border-gray-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 md:p-8 bg-gradient-to-r from-gray-50 via-white to-gray-50 border-b border-gray-100 flex items-start justify-between gap-3 sm:gap-4">
              <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#00527c] to-[#008f70] flex items-center justify-center text-white font-bold text-base sm:text-xl shadow-md shrink-0">
                  {selectedDeal.projectName
                    ? selectedDeal.projectName.substring(0, 2).toUpperCase()
                    : "DE"}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="px-2.5 py-0.5 bg-[#008f70]/10 text-[#008f70] text-[10px] font-bold tracking-wider rounded-md uppercase border border-[#008f70]/20">
                      Confidential Opportunity
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
                    {selectedDeal.projectName || "Confidential Deal"}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2">
                    <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold text-gray-600 bg-white px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-gray-200 shadow-xs">
                      {selectedDeal.sector || selectedDeal.industry || "Technology / SaaS"}
                    </span>
                    <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold text-gray-600 bg-white px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-gray-200 shadow-xs">
                      {selectedDeal.geography || selectedDeal.headquarters || "Tamil Nadu, India"}
                    </span>
                    <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-teal-200/60 shadow-xs">
                      {selectedDeal.businessModel ||
                        selectedDeal.dealType ||
                        selectedDeal.projectType ||
                        "Majority Acquisition"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDealModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 transition-colors p-1.5 sm:p-2 rounded-full hover:bg-gray-100 shrink-0 cursor-pointer"
                title="Close"
              >
                <FaTimes className="text-lg sm:text-xl" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 md:p-8 overflow-y-auto space-y-5 sm:space-y-8 flex-1">
              {/* Company Overview */}
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <FaBuilding className="text-[#008f70]" /> Company Overview
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-gray-50/50 p-3.5 sm:p-4 rounded-xl border border-gray-100">
                  {selectedDeal.overview ||
                    selectedDeal.businessSummary ||
                    selectedDeal.projectDescription ||
                    selectedDeal.name ||
                    "A comprehensive M&A and investment platform designed to connect business owners, buyers, investors, private equity firms, and corporate acquirers."}
                </p>
              </div>

              {/* Financial Snapshot */}
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <FaChartLine className="text-[#008f70]" /> Financial Snapshot
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
                  <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                    <div className="sm:hidden w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Coins className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">
                        Revenue
                      </p>
                      <p className="text-sm sm:text-lg font-bold text-gray-900 truncate">
                        {selectedDeal.revenue || "₹5 Cr"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                    <div className="sm:hidden w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">
                        EBITDA
                      </p>
                      <p className="text-sm sm:text-lg font-bold text-gray-900 leading-tight">
                        {selectedDeal.ebitda || selectedDeal.ebitdaBand || "₹1.2 Cr"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                    <div className="sm:hidden w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                      <Percent className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">
                        EBITDA Margin
                      </p>
                      <p className="text-sm sm:text-lg font-bold text-gray-900">
                        {selectedDeal.profitabilityEbitdaPercent
                          ? `${selectedDeal.profitabilityEbitdaPercent}%`
                          : "24%"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                    <div className="sm:hidden w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">
                        YoY Growth
                      </p>
                      <p className="text-sm sm:text-lg font-bold text-emerald-600">
                        {selectedDeal.growth
                          ? `+${selectedDeal.growth}% YoY`
                          : selectedDeal.growthRatePercent
                          ? `+${selectedDeal.growthRatePercent}% YoY`
                          : "+28% YoY"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block col-span-2 sm:col-span-1 min-w-0">
                    <div className="sm:hidden w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">
                        Employees
                      </p>
                      <p className="text-sm sm:text-lg font-bold text-gray-900">
                        {selectedDeal.employees || "50-100"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Highlights */}
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <FaCheckCircle className="text-[#008f70]" /> Key Highlights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                  {getHighlightsList(selectedDeal).map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 rounded-xl sm:rounded-lg border border-gray-200/80 sm:border-gray-100 bg-white hover:border-gray-200 transition-colors"
                    >
                      <div className="w-6 h-6 rounded-md bg-teal-50 text-[#008f70] flex items-center justify-center shrink-0">
                        <FaCheck className="text-xs" />
                      </div>
                      <span className="text-xs font-semibold text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transaction & Business Details */}
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <FaBriefcase className="text-[#008f70]" /> Transaction &amp; Business Details
                </h3>
                <div className="md:bg-gray-50/60 md:rounded-xl md:p-5 md:border md:border-gray-200 grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-y-4 md:gap-x-6 text-xs">
                  <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Deal Type</p>
                    <p className="font-semibold text-gray-900 break-words">
                      {selectedDeal.businessModel ||
                        selectedDeal.dealType ||
                        selectedDeal.projectType ||
                        "Majority Acquisition"}
                    </p>
                  </div>
                  <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Headquarters
                    </p>
                    <p className="font-semibold text-gray-900 break-words">
                      {selectedDeal.geography || selectedDeal.headquarters || "Tamil Nadu, India"}
                    </p>
                  </div>
                  <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Stage</p>
                    <p className="font-semibold text-gray-900">
                      {selectedDeal.stage || "Due diligence"}
                    </p>
                  </div>
                  <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Indicative Value
                    </p>
                    <p className="font-semibold text-gray-900">
                      {selectedDeal.revenue || selectedDeal.askingPrice || "₹5 Crore annually"}
                    </p>
                  </div>
                  <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Industry / Sector
                    </p>
                    <p className="font-semibold text-gray-900 break-words">
                      {selectedDeal.sector || selectedDeal.industry || "Technology / SaaS"}
                    </p>
                  </div>
                  <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Year Founded
                    </p>
                    <p className="font-semibold text-gray-900">
                      {selectedDeal.yearFounded || "2021"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Status Banner */}
            {matchingProposal?.status?.toLowerCase() === "approved" ||
            matchingProposal?.status?.toLowerCase() === "accepted" ? (
              <div className="w-full bg-emerald-50 border-t border-emerald-200 p-4 sm:p-5 md:px-8 flex items-center justify-between gap-3 sm:gap-4 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <FaCheckCircle className="text-lg sm:text-xl" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-emerald-900 uppercase tracking-wider">
                      Access Approved
                    </h4>
                    <p className="text-[11px] sm:text-xs text-emerald-700 mt-0.5 leading-snug">
                      You have full authorization to view confidential data room documents for this deal.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/dms/deal?projectId=${selectedDeal.projectId}&projectName=${encodeURIComponent(
                        selectedDeal.projectName || "Project"
                      )}`
                    )
                  }
                  className="px-4 sm:px-6 py-2.5 sm:py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl sm:rounded-lg transition-colors shadow-sm shrink-0 flex items-center gap-2 cursor-pointer"
                >
                  Open Data Room <FaArrowRight />
                </button>
              </div>
            ) : matchingProposal?.status?.toLowerCase() === "pending" ? (
              <div className="w-full bg-amber-50 border-t border-amber-200 p-4 sm:p-5 md:px-8 flex items-center gap-3.5 shrink-0">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <FaRegClock className="text-xl" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-amber-900 uppercase tracking-wider">
                    Access Request Pending
                  </h4>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Your access request has been sent to the deal owner. You will be notified once reviewed.
                  </p>
                </div>
              </div>
            ) : (
              <div className="w-full bg-[#0b1120] text-white px-4 py-3.5 sm:p-5 md:px-8 flex items-center justify-between gap-3 sm:gap-4 border-t border-gray-800 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gray-800 text-teal-400 flex items-center justify-center shrink-0 border border-gray-700">
                    <FaLock className="text-base sm:text-lg" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-gray-100 uppercase tracking-wider leading-tight">
                      Identity Protected Deal
                    </h4>
                    <p className="hidden md:block text-xs text-gray-400 mt-0.5 leading-snug">
                      Confidential data room access is reserved for verified and approved buyers.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsDealModalOpen(false);
                    router.push("/dms/marketplace/find_deal");
                  }}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 bg-[#00a870] hover:bg-[#008f70] text-white text-xs font-bold rounded-xl sm:rounded-lg transition-colors shrink-0 shadow-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Request Access</span>
                  <FaArrowRight className="text-[11px]" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
