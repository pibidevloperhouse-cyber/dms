"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getBestBuyerMatch } from "@/lib/signalScore";
import { Calendar, History, TrendingUp, TrendingDown, ArrowDownAZ, ArrowUpAZ, Coins, BarChart3, Percent, Users } from "lucide-react";
import { FaArrowLeft, FaSearch, FaCheck, FaShieldAlt, FaLink, FaArrowRight, FaLock, FaBriefcase, FaPowerOff, FaEllipsisV, FaMapMarkerAlt, FaRegBookmark, FaBookmark, FaFilter, FaChevronDown, FaChevronLeft, FaChevronRight, FaRedoAlt, FaThLarge, FaUser, FaUserCircle, FaSignOutAlt, FaRegBell, FaBell, FaHandshake, FaEnvelope, FaBuilding, FaPhone, FaGlobe, FaEdit, FaCheckCircle, FaTimes, FaChartLine, FaFolderOpen, FaRegClock, FaPlus, FaDatabase, FaCog, FaCalendarAlt, FaDollarSign, FaUsers } from "react-icons/fa";

export default function MarketplacePage() {
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');
  const [activeTab, setActiveTab] = useState('marketplace');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    companyName: 'PiBi Tech Solutions',
    industry: 'Technology / SaaS',
    website: 'www.pibi.tech',
    size: '50-200 Employees',
    mandate: 'We are actively seeking strategic acquisitions in the B2B SaaS space, particularly focusing on workflow automation, AI-driven analytics, and secure document management. We prefer majority buyouts but are open to significant minority stakes for the right technology.'
  });
  const [opportunities, setOpportunities] = useState([]);
  const [buyerProfiles, setBuyerProfiles] = useState([]);
  const [sentInterests, setSentInterests] = useState([]);
  const [savedBuyers, setSavedBuyers] = useState([]);
  const [savePopupBuyer, setSavePopupBuyer] = useState(null);
  const [savedDeals, setSavedDeals] = useState([]);
  const [savePopupDeal, setSavePopupDeal] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [vdrRole, setVdrRole] = useState('external_user');
  const [verificationStatus, setVerificationStatus] = useState('unverified');
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [isViewMoreModalOpen, setIsViewMoreModalOpen] = useState(false);
  const [buyerModalSections, setBuyerModalSections] = useState({
    overview: true,
    snapshot: true,
    details: false,
  });
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false);
  const [buyerProposals, setBuyerProposals] = useState([]);
  const [isSubmittingProposal, setIsSubmittingProposal] = useState(false);
  const [dealRequestForm, setDealRequestForm] = useState({
    fullName: '',
    email: '',
    company: '',
    investmentRange: '$5M - $20M',
    timeToClose: '30',
    companyDescription: '',
    foundedDate: '',
    headquarters: '',
    teamSize: '',
    dealBreakers: '',
    message: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [companyTypeFilter, setCompanyTypeFilter] = useState('All Company Types');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [dealTypeFilter, setDealTypeFilter] = useState('All Deal Types');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showMobileSort, setShowMobileSort] = useState(false);
  const [sortBy, setSortBy] = useState('Newest First');
  const [pendingSortBy, setPendingSortBy] = useState('Newest First');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;
  const router = useRouter();

  const loadUserProfile = async () => {
    if (typeof window === 'undefined') return;
    const uId = localStorage.getItem('userId');
    const uEmail = localStorage.getItem('userEmail');
    const cId = localStorage.getItem('companyId');
    const params = new URLSearchParams();
    if (uId) params.set('userId', uId);
    if (uEmail) params.set('email', uEmail);
    if (cId) params.set('companyId', cId);

    if (!uId && !uEmail && !cId) return;

    try {
      const res = await fetch(`/api/user/profile?${params.toString()}`);
      if (res.ok) {
        const resData = await res.json();
        const profile = resData?.data;
        if (profile) {
          if (profile.companyName) {
            localStorage.setItem('companyName', profile.companyName);
          }
          setDealRequestForm(prev => ({
            ...prev,
            company: profile.companyName || prev.company || localStorage.getItem('companyName') || '',
            investmentRange: profile.investmentRange || prev.investmentRange || '$5M - $20M',
            companyDescription: profile.companyDescription || prev.companyDescription || '',
            foundedDate: profile.foundedYear || profile.foundedDate || prev.foundedDate || '',
            headquarters: profile.headquarters || prev.headquarters || '',
            teamSize: profile.teamSize || prev.teamSize || '',
            dealBreakers: profile.dealBreakers || prev.dealBreakers || '',
            timeToClose: (profile.timelineToCloseDays !== null && profile.timelineToCloseDays !== undefined) ? String(profile.timelineToCloseDays) : (prev.timeToClose || '30')
          }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch user profile", err);
    }
  };

  useEffect(() => {
    setIsMounted(true);

    const syncFromStorage = () => {
      try {
        const uid = localStorage.getItem('userId') || 'default';
        const rawSaved = localStorage.getItem(`saved_buyers_${uid}`);
        if (rawSaved) setSavedBuyers(JSON.parse(rawSaved));
        const rawSavedDeals = localStorage.getItem(`saved_deals_${uid}`);
        if (rawSavedDeals) setSavedDeals(JSON.parse(rawSavedDeals));
        const rawSent = localStorage.getItem(`sent_interests_${uid}`);
        setSentInterests(rawSent ? (JSON.parse(rawSent) || []) : []);
      } catch (e) {}
    };
    syncFromStorage();
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('sent-interests-updated', syncFromStorage);
    window.addEventListener('saved-deals-updated', syncFromStorage);

    // Ignore sessionStorage for find_deal to force it to render the marketplace view
    // const savedTab = sessionStorage.getItem('marketplaceTab');
    // if (savedTab) {
    //   setActiveTab(savedTab);
    //   sessionStorage.removeItem('marketplaceTab');
    // }

    // Check 12 hours timeout
    const loginTime = localStorage.getItem('loginTimestamp');
    const role = localStorage.getItem('userRole');

    if (role && loginTime) {
      const TWELVE_HOURS = 12 * 60 * 60 * 1000;
      if (Date.now() - parseInt(loginTime, 10) > TWELVE_HOURS) {
        // Session expired
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        localStorage.removeItem('companyId');
        localStorage.removeItem('userName');
        localStorage.removeItem('loginTimestamp');
        router.push('/dms/login');
        return;
      }
    } else if (!role) {
      // Not logged in
      router.push('/dms/login');
      return;
    }

    const lowerRole = role.toLowerCase();
    setUserRole(lowerRole);
    const curUserName = localStorage.getItem('userName') || 'bala kumar';
    const curUserEmail = localStorage.getItem('userEmail') || '';
    const curCompanyName = localStorage.getItem('companyName') || profileData.companyName || '';
    setUserName(curUserName);
    setVerificationStatus(localStorage.getItem('verificationStatus') || 'unverified');
    setDealRequestForm(prev => ({
      ...prev,
      fullName: curUserName,
      email: curUserEmail,
      company: curCompanyName
    }));

    loadUserProfile();

    // Fetch active data from the database
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/dms/marketplace', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setOpportunities(data.teasers || []);
          setBuyerProfiles(data.buyers || []);
        }
      } catch (err) {
        console.error("Failed to fetch marketplace deals:", err);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchWorkspaces = async () => {
      if (lowerRole === 'buyer') {
        const userId = localStorage.getItem('userId');
        if (!userId) return;
        try {
          const res = await fetch(`/api/dms/buyer-deals?buyerId=${userId}`);
          if (res.ok) {
            const data = await res.json();
            setWorkspaces(data.deals || []);
          }
          const propRes = await fetch(`/api/dms/tracker?buyerId=${userId}`);
          if (propRes.ok) {
            const propData = await propRes.json();
            setBuyerProposals(propData.requests || []);
          }
        } catch (error) {
          console.error("Failed to fetch buyer deals", error);
        }
      } else {
        const companyId = localStorage.getItem('companyId');
        const userId = localStorage.getItem('userId');
        const vdrRoleItem = localStorage.getItem('vdrRole') || 'external_user';
        setVdrRole(vdrRoleItem);

        if (!companyId) return;

        try {
          const res = await fetch(`/api/dms/projects?companyId=${companyId}&userId=${userId}&role=${vdrRoleItem}`);
          if (res.ok) {
            const data = await res.json();
            setWorkspaces(data.projects || []);
          }
        } catch (error) {
          console.error("Failed to fetch projects", error);
        }
      }
    };

    fetchData();
    fetchWorkspaces();
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('sent-interests-updated', syncFromStorage);
    };
  }, [router]);

  const [openDropdownId, setOpenDropdownId] = useState(null);

  const handleDeleteProject = async (id, name) => {
    try {
      const res = await fetch(`/api/dms/projects?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        const updatedWorkspaces = workspaces.filter(ws => ws.id !== id);
        setWorkspaces(updatedWorkspaces);
      } else {
        alert("Failed to delete project");
      }
    } catch (error) {
      console.error("Error deleting project", error);
      alert("Error deleting project");
    }
    setOpenDropdownId(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('companyId');
    localStorage.removeItem('userName');
    localStorage.removeItem('loginTimestamp');
    router.push('/dms/login');
  };


  const currentCompanyId = isMounted && typeof window !== 'undefined' ? localStorage.getItem('companyId') : null;
  const sellerActiveTeasers = opportunities.filter(
    (t) =>
      (currentCompanyId && t.companyId === currentCompanyId) ||
      workspaces.some((ws) => ws.id === t.projectId)
  );

  const uniqueCountries = Array.from(new Set(buyerProfiles.map(b => b.country).filter(Boolean))).sort();

  const filteredBuyers = buyerProfiles
    .filter(buyer => {
      const matchesSearch = buyer.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCompanyType = companyTypeFilter === 'All Company Types' || buyer.companyType === companyTypeFilter;
      const matchesLocation = locationFilter === 'All Locations' || buyer.country === locationFilter;
      const matchesDealType = dealTypeFilter === 'All Deal Types' || buyer.investorType === dealTypeFilter;

      return matchesSearch && matchesCompanyType && matchesLocation && matchesDealType;
    })
    .map(buyer => ({
      ...buyer,
      signalMatch: getBestBuyerMatch(sellerActiveTeasers, buyer)
    }))
    .sort((a, b) => {
      if (sortBy === 'Oldest First') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === 'Lowest Signal Score') {
        const diff = (a.signalMatch?.numericScore || 0) - (b.signalMatch?.numericScore || 0);
        if (diff !== 0) return diff;
      }
      if (sortBy === 'Company Name (A–Z)') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (sortBy === 'Company Name (Z–A)') {
        return (b.name || '').localeCompare(a.name || '');
      }
      if (sortBy === 'Newest First') {
        const timeDiff = new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        if (timeDiff !== 0) return timeDiff;
      }
      const scoreDiff = (b.signalMatch?.numericScore || 0) - (a.signalMatch?.numericScore || 0);
      if (scoreDiff !== 0) return scoreDiff;
      return (a.name || '').localeCompare(b.name || '');
    });

  const filteredOpportunities = opportunities.filter(opp => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      opp.projectName?.toLowerCase().includes(q) ||
      opp.name?.toLowerCase().includes(q) ||
      opp.industry?.toLowerCase().includes(q) ||
      opp.sector?.toLowerCase().includes(q) ||
      opp.businessModel?.toLowerCase().includes(q);
    return matchesSearch;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setCompanyTypeFilter('All Company Types');
    setLocationFilter('All Locations');
    setDealTypeFilter('All Deal Types');
    setCurrentPage(1);
  };

  const activeItems = userRole === 'seller' ? filteredBuyers : filteredOpportunities;
  const totalPages = Math.max(1, Math.ceil(activeItems.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedBuyers = filteredBuyers.slice(pageStartIndex, pageStartIndex + ITEMS_PER_PAGE);
  const paginatedOpportunities = filteredOpportunities.slice(pageStartIndex, pageStartIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page) => {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderPagination = (totalItems) => {
    if (totalItems <= ITEMS_PER_PAGE) return null;
    const startItem = pageStartIndex + 1;
    const endItem = Math.min(pageStartIndex + ITEMS_PER_PAGE, totalItems);
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - safeCurrentPage) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }

    return (
      <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-gray-200 rounded-xl px-5 py-3.5 shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
        <p className="text-xs font-medium text-gray-500">
          Showing <span className="font-bold text-gray-900">{startItem}–{endItem}</span> of{' '}
          <span className="font-bold text-gray-900">{totalItems}</span> results
        </p>
        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          <button
            type="button"
            onClick={() => handlePageChange(safeCurrentPage - 1)}
            disabled={safeCurrentPage === 1}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <FaChevronLeft className="w-2.5 h-2.5" /> Prev
          </button>
          {pages.map((page, i) =>
            page === '...' ? (
              <span key={`ellipsis-${i}`} className="px-2 text-xs font-bold text-gray-400">
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => handlePageChange(page)}
                className={`min-w-[32px] h-8 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  page === safeCurrentPage
                    ? 'bg-[#008f70] text-white shadow-sm'
                    : 'border border-gray-200 text-gray-700 bg-white hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            )
          )}
          <button
            type="button"
            onClick={() => handlePageChange(safeCurrentPage + 1)}
            disabled={safeCurrentPage === totalPages}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Next <FaChevronRight className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    );
  };

  const getHighlightsList = (deal) => {
    if (!deal) return [];
    if (Array.isArray(deal.keyHighlights) && deal.keyHighlights.length > 0) {
      return deal.keyHighlights;
    }
    if (typeof deal.keyHighlights === 'string' && deal.keyHighlights.trim()) {
      try {
        const parsed = JSON.parse(deal.keyHighlights);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        const lines = deal.keyHighlights.split('\n').map(s => s.trim().replace(/^[-•*]\s*/, '')).filter(Boolean);
        if (lines.length > 0) return lines;
      }
    }
    return [
      "10+ years operating history with sustained profitability",
      "Strong recurring revenue & established client contracts",
      "90%+ customer retention across enterprise clients",
      "High margin business model with scalable infrastructure",
      "Experienced leadership team with deep industry expertise",
      "Attractive expansion opportunity in domestic & overseas markets"
    ];
  };

  const handleDealRequestSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!dealRequestForm.fullName || !dealRequestForm.company) {
      alert("Please provide at least your Full Name and Company.");
      return;
    }

    const userId = localStorage.getItem('userId');
    if (!userId || !selectedDeal?.projectId) {
      alert("Missing user ID or deal ID. Please login as buyer.");
      return;
    }

    setIsSubmittingProposal(true);
    try {
      const res = await fetch('/api/dms/proposals/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: selectedDeal.projectId,
          buyerId: userId,
          message: dealRequestForm.message,
          company: dealRequestForm.company,
          investmentRange: dealRequestForm.investmentRange,
          fullName: dealRequestForm.fullName,
          timeToClose: dealRequestForm.timeToClose,
          timelineToCloseDays: dealRequestForm.timeToClose ? parseInt(dealRequestForm.timeToClose, 10) : null,
          companyDescription: dealRequestForm.companyDescription,
          foundedDate: dealRequestForm.foundedDate,
          headquarters: dealRequestForm.headquarters,
          teamSize: dealRequestForm.teamSize,
          dealBreakers: dealRequestForm.dealBreakers
        })
      });

      if (res.ok) {
        try {
          localStorage.removeItem('my_requested_teasers');
        } catch (e) {}

        try {
          window.dispatchEvent(new Event('deal-proposal-submitted'));
        } catch (e) {}

        setBuyerProposals(prev => [
          ...prev,
          {
            projectId: selectedDeal.projectId,
            status: 'pending',
            projectName: selectedDeal.projectName
          }
        ]);
        setIsRequestFormOpen(false);
        setIsDealModalOpen(false);
        router.push('/dms/marketplace/tracker');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Failed to submit request. Please try again.");
      }
    } catch (err) {
      console.error("Error submitting deal request:", err);
      alert("An error occurred while submitting the request.");
    } finally {
      setIsSubmittingProposal(false);
    }
  };

  return (
    <div className="w-full">



      {/* Main Content Area */}
      <div className="w-full">
        {userRole && verificationStatus !== 'verified' && (
          <div className="bg-amber-50 border-b border-amber-200 px-8 py-3 flex items-center justify-center gap-3">
            <FaShieldAlt className="text-amber-500 text-lg" />
            <p className="text-amber-800 text-sm font-medium">
              Your account is currently <strong>{verificationStatus}</strong>. You must be verified by a Business Owner to submit proposals or list deals.
            </p>
          </div>
        )}        {/* Hero Section */}
        {!userRole && (
          <section className="pt-40 pb-20 px-8 md:px-24">
            <div className="max-w-4xl">
              <p className="text-teal-500 text-xs font-bold tracking-[0.2em] uppercase mb-6">
                Private Markets &middot; Live
              </p>
              <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight text-white">
                Deal Marketplace
              </h1>
              <p className="text-[#9ca3af] text-lg md:text-xl leading-relaxed max-w-2xl">
                A focused view of anonymous acquisition opportunities for qualified buyers, corporate development teams, and investment professionals.
              </p>
            </div>
          </section>
        )}

        {/* Logged-in Overview View (Now in its own route, hidden here) */}
        {false && userRole && activeTab === 'overview' && (
          <div className="pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  Welcome back, {userName ? userName.split(' ')[0] : 'Vairajothi'}
                </h1>
                <p className="text-gray-500 text-sm md:text-base">Here is a snapshot of your deal pipeline and new opportunities.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => router.push('/dms/marketplace/find_deal')} className="flex items-center gap-2 bg-[#008f70] hover:bg-[#007058] text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors shadow-sm">
                  <FaSearch /> Find New Deals
                </button>
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-[0_2px_15px_rgb(0,0,0,0.02)] flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center text-lg">
                    <FaBriefcase />
                  </div>
                  <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full">+2 this week</span>
                </div>
                <div>
                  <h3 className="text-3xl font-black text-gray-900 mb-1">{opportunities.length}</h3>
                  <p className="text-sm font-bold text-gray-500">Matching Opportunities</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-[0_2px_15px_rgb(0,0,0,0.02)] flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                    <FaFolderOpen />
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-black text-gray-900 mb-1">3</h3>
                  <p className="text-sm font-bold text-gray-500">Active Pipelines</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-[0_2px_15px_rgb(0,0,0,0.02)] flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-lg">
                    <FaRegClock />
                  </div>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">Action Needed</span>
                </div>
                <div>
                  <h3 className="text-3xl font-black text-gray-900 mb-1">1</h3>
                  <p className="text-sm font-bold text-gray-500">Pending NDA</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-[0_2px_15px_rgb(0,0,0,0.02)] flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-lg">
                    <FaCheckCircle />
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-black text-gray-900 mb-1">5</h3>
                  <p className="text-sm font-bold text-gray-500">Completed NDAs</p>
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Recent Activity */}
              <div className="lg:col-span-2 h-full">
                <div className="bg-white rounded-xl shadow-[0_2px_15px_rgb(0,0,0,0.02)] border border-gray-200 p-6 md:p-8 h-full flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-900">Your Active Pipeline</h2>
                    <button onClick={() => router.push('/dms/marketplace/tracker')} className="text-sm font-bold text-teal-600 hover:text-teal-700">View Tracker</button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-xl border border-gray-300 bg-gray-100/50 hover:bg-gray-100 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-lg bg-[#00527c] text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
                          PR
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 mb-0.5">Project Phoenix</p>
                          <p className="text-xs font-semibold text-gray-500">Technology &bull; North America</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold bg-green-100 text-green-700 border border-green-200 uppercase tracking-wider">
                          Due Diligence
                        </span>
                        <span className="text-[11px] font-medium text-gray-400">Updated 2h ago</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl border border-gray-300 bg-gray-100/50 hover:bg-gray-100 transition-all cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-lg bg-[#b27200] text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
                          AL
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 mb-0.5">Project Alpha</p>
                          <p className="text-xs font-semibold text-gray-500">Healthcare &bull; Europe</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold bg-yellow-100 text-yellow-700 border border-yellow-200 uppercase tracking-wider">
                          NDA Pending
                        </span>
                        <span className="text-[11px] font-bold text-orange-500">Action Required</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Recommendations */}
              <div className="h-full">
                <div className="bg-white rounded-xl shadow-[0_2px_15px_rgb(0,0,0,0.02)] border border-gray-200 p-6 md:p-8 text-gray-900 relative overflow-hidden group h-full flex flex-col">
                  <div className="relative z-10 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-2">
                      <FaBriefcase className="text-[#008f70]" />
                      <h2 className="text-lg font-bold text-gray-900">Recommended for You</h2>
                    </div>
                    <p className="text-xs font-medium text-gray-500 mb-6 leading-relaxed">Based on your investment mandate, we found a highly relevant new teaser.</p>

                    <div className="bg-gray-100/50 rounded-xl p-5 border border-gray-300 hover:border-[#008f70] hover:shadow-md transition-all cursor-pointer flex-1 flex flex-col" onClick={() => router.push('/dms/marketplace/find_deal')}>
                      <div className="flex justify-between items-start mb-3">
                        <span className="px-2.5 py-1 bg-teal-50 text-teal-700 text-[10px] font-bold uppercase tracking-wider rounded-md border border-teal-200">98% Match</span>
                      </div>
                      <h3 className="font-bold text-base mb-1.5 text-gray-900">Project Horizon</h3>
                      <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed">SaaS workflow automation platform with $12M ARR. High retention and proven enterprise scalability.</p>

                      <div className="mt-auto pt-4">
                        <button className="w-full py-2.5 bg-gray-800 border border-transparent text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
                          View Teaser
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Logged-in Marketplace View */}
        {userRole && (
          <div className="pt-5 md:pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 md:mb-8 gap-3 md:gap-6">
              <div className="space-y-1.5 md:space-y-2">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">
                  {userRole === 'seller' ? (
                    <>Find <span className="text-transparent bg-clip-text bg-teal-600">Buyers</span></>
                  ) : (
                    <>Explore <span className="text-transparent bg-clip-text bg-teal-600">Opportunities</span></>
                  )}
                </h1>
                <p className="text-gray-500 text-sm md:text-base">Discover premium, vetted acquisition targets. Filter by your exact mandate and request access to anonymous teasers.</p>
              </div>
              <div className="flex items-center gap-2.5 md:gap-3 text-sm font-semibold text-gray-900 md:text-gray-700 bg-transparent md:bg-white px-0 py-0 md:px-5 md:py-2.5 rounded-full md:shadow-sm md:border md:border-gray-200/60">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </span>
                {isLoading ? (
                  <span className="text-[#008f70] font-medium">
                    {userRole === 'seller' ? 'Loading buyers...' : 'Loading deals...'}
                  </span>
                ) : (
                  <span>
                    {userRole === 'seller'
                      ? `${filteredBuyers.length} active matching buyers`
                      : `${filteredOpportunities.length} active matching deals`}
                  </span>
                )}
              </div>
            </div>

            {/* Mobile Search + Filters Pill + Sort Pill */}
            <div className="md:hidden mb-6 space-y-3">
              <div className="relative bg-white rounded-2xl border border-gray-200 shadow-2xs flex items-center px-4 py-3">
                <FaSearch className="text-gray-400 w-4 h-4 shrink-0 mr-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder={userRole === 'seller' ? "Search buyers, industry..." : "Search deals, industry..."}
                  className="w-full bg-transparent border-none text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowMobileFilters((v) => !v)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-semibold transition-colors cursor-pointer ${
                    showMobileFilters
                      ? 'bg-[#008f70] text-white border-[#008f70]'
                      : 'bg-white text-gray-800 border-gray-200 shadow-2xs'
                  }`}
                >
                  <FaFilter className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPendingSortBy(sortBy);
                    setShowMobileSort(true);
                  }}
                  className="flex-1 min-w-0 flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-full py-2.5 px-4 text-sm font-semibold text-gray-800 shadow-2xs cursor-pointer"
                >
                  <span className="truncate">{sortBy}</span>
                  <FaChevronDown className="text-gray-500 text-[11px] shrink-0" />
                </button>
              </div>
            </div>

            {/* Sort By Bottom Sheet (Mobile) / Modal (Desktop) */}
            {showMobileSort && (
              <div
                className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-end md:items-center justify-center p-0 md:p-4"
                onClick={() => setShowMobileSort(false)}
              >
                <div
                  className="w-full md:max-w-[440px] bg-white rounded-t-3xl md:rounded-3xl pt-3 md:pt-6 pb-6 px-5 md:px-6 shadow-2xl max-h-[85dvh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Drag Handle */}
                  <div className="md:hidden w-10 h-1 rounded-full bg-slate-300 mx-auto mb-4" />

                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-gray-900">Sort By</h2>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {userRole === 'seller'
                          ? 'Choose how you want to view buyers.'
                          : 'Choose how you want to view deals.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close sort options"
                      onClick={() => setShowMobileSort(false)}
                      className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg cursor-pointer"
                    >
                      <FaTimes className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="border-b border-gray-100 my-4" />

                  {/* Sort Options */}
                  <div className="space-y-1.5">
                    {[
                      { label: 'Newest First', icon: Calendar },
                      { label: 'Oldest First', icon: History },
                      { label: 'Highest Signal Score', icon: TrendingUp },
                      { label: 'Lowest Signal Score', icon: TrendingDown },
                      { label: 'Company Name (A–Z)', icon: ArrowDownAZ },
                      { label: 'Company Name (Z–A)', icon: ArrowUpAZ },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const selected = pendingSortBy === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setPendingSortBy(opt.label)}
                          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#e6fbf2] text-[#008f70]'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon size={18} className={selected ? 'text-[#008f70]' : 'text-slate-500'} />
                            <span>{opt.label}</span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              selected ? 'border-[#008f70]' : 'border-slate-300'
                            }`}
                          >
                            {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#008f70]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Actions: Reset + Apply Sorting */}
                  <div className="pt-4 mt-5 border-t border-gray-100 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingSortBy('Newest First');
                        setSortBy('Newest First');
                        setCurrentPage(1);
                        setShowMobileSort(false);
                      }}
                      className="px-5 py-3 rounded-full border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2 shrink-0 cursor-pointer"
                    >
                      <FaRedoAlt className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy(pendingSortBy);
                        setCurrentPage(1);
                        setShowMobileSort(false);
                      }}
                      className="flex-1 py-3.5 rounded-2xl bg-[#008f70] hover:bg-[#007058] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      Apply Sorting
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Save Company Success Popup (Mobile Bottom Sheet + Desktop Centered Modal) */}
            {savePopupBuyer && (
              <div
                className="fixed inset-0 z-[9999] bg-slate-900/25 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in"
                onClick={() => setSavePopupBuyer(null)}
              >
                <style>{`
                  @keyframes saveModalScale {
                    0% { opacity: 0; transform: scale(0.8); }
                    100% { opacity: 1; transform: scale(1); }
                  }
                  @keyframes saveSheetUp {
                    0% { opacity: 0; transform: translateY(100%); }
                    100% { opacity: 1; transform: translateY(0); }
                  }
                  @keyframes saveIconPop {
                    0% { opacity: 0; transform: scale(0.5); }
                    60% { opacity: 1; transform: scale(1.08); }
                    100% { transform: scale(1); }
                  }
                  @keyframes saveTickDraw {
                    0% { stroke-dashoffset: 1; opacity: 0; }
                    15% { opacity: 1; }
                    100% { stroke-dashoffset: 0; opacity: 1; }
                  }
                  @keyframes saveTickBounce {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.12); }
                  }
                  @keyframes savePulseRing {
                    0% { transform: scale(0.85); opacity: 0.7; }
                    100% { transform: scale(1.4); opacity: 0; }
                  }
                `}</style>
                <div
                  className="bg-white shadow-2xl flex flex-col items-center text-center w-full md:w-[430px] max-w-none md:max-w-[430px] rounded-t-3xl md:rounded-3xl pt-3 pb-7 px-6 md:pt-8 md:pb-8 md:px-8 animate-[saveSheetUp_0.28s_cubic-bezier(0.16,1,0.3,1)] md:animate-[saveModalScale_0.2s_cubic-bezier(0.16,1,0.3,1)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Mobile Drag Handle */}
                  <div className="md:hidden w-11 h-1 rounded-full bg-slate-300/80 mb-6" />

                  {/* Animated Mint-Green Check Circle */}
                  <div className="relative flex w-20 h-20 rounded-full bg-[#e3f7ef] items-center justify-center mb-5 animate-[saveIconPop_0.35s_cubic-bezier(0.16,1,0.3,1)] select-none">
                    <span className="absolute inset-0 rounded-full bg-[#10b981]/25 animate-[savePulseRing_0.9s_ease-out_0.2s_forwards]" />
                    <div className="relative w-10 h-10 rounded-full border-[2.5px] border-[#10b981] flex items-center justify-center bg-[#e3f7ef] animate-[saveTickBounce_0.35s_ease-out_0.7s]">
                      <svg className="w-5 h-5 text-[#10b981]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                        <polyline
                          pathLength="1"
                          points="4 12 9 17 20 6"
                          style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: "saveTickDraw 0.55s cubic-bezier(0.65, 0, 0.35, 1) 0.2s forwards" }}
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Title & Message */}
                  <h3 className="tracking-tight text-2xl font-bold text-[#0f172a] mb-1.5">
                    Company Saved
                  </h3>
                  <p className="text-sm text-slate-500 font-normal leading-relaxed max-w-[330px] mb-6">
                    <span className="font-semibold text-slate-700">{savePopupBuyer.name || 'This company'}</span> has been saved. You can view it anytime in the Saved tab under Teasers.
                  </p>

                  {/* Action Buttons: OK + View in Teasers */}
                  <div className="w-full flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSavePopupBuyer(null)}
                      className="w-full sm:w-1/3 py-3.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSavePopupBuyer(null);
                        router.push('/dms/marketplace/teaser?tab=saved');
                      }}
                      className="w-full sm:w-2/3 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0b63e5] via-[#0e8aa3] to-[#00a884] hover:opacity-95 active:scale-[0.99] text-white font-semibold text-sm shadow-md shadow-teal-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>View in Saved Company</span>
                      <FaArrowRight className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Save Deal Confirmation Popup */}
            {savePopupDeal && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] px-4"
                onClick={() => setSavePopupDeal(null)}
              >
                <div
                  className="bg-white rounded-[24px] w-full max-w-[400px] p-7 shadow-2xl border border-slate-100 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative w-16 h-16 mb-5 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full bg-[#e6fbf2] animate-pulse"></div>
                    <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#00b894] to-[#008f70] text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
                      <FaBookmark className="text-lg" />
                    </div>
                  </div>
                  <h3 className="tracking-tight text-2xl font-bold text-[#0f172a] mb-1.5">
                    Saved to My Teasers
                  </h3>
                  <p className="text-sm text-slate-500 font-normal leading-relaxed max-w-[330px] mb-6">
                    <span className="font-semibold text-slate-700">{savePopupDeal.projectName || 'This company'}</span> has been saved. You can view it anytime in the Company tab under My Teasers.
                  </p>
                  <div className="w-full flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSavePopupDeal(null)}
                      className="w-full sm:w-1/3 py-3.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSavePopupDeal(null);
                        router.push('/dms/marketplace/my_teaser?tab=company');
                      }}
                      className="w-full sm:w-2/3 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0b63e5] via-[#0e8aa3] to-[#00a884] hover:opacity-95 active:scale-[0.99] text-white font-semibold text-sm shadow-md shadow-teal-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>View in My Teasers</span>
                      <FaArrowRight className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Filter Bottom Sheet */}
            {showMobileFilters && (
              <div
                className="fixed inset-0 z-50 md:hidden bg-slate-900/40 backdrop-blur-[1px] flex items-end"
                onClick={() => setShowMobileFilters(false)}
              >
                <div
                  className="w-full bg-white rounded-t-3xl pt-3 pb-6 px-5 shadow-2xl max-h-[85dvh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Drag Handle */}
                  <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-4" />

                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-gray-900">
                        {userRole === 'seller' ? 'Filter Buyers' : 'Filter Deals'}
                      </h2>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {userRole === 'seller'
                          ? 'Refine your search to find the right buyers.'
                          : 'Refine your search to find the right deals.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close filters"
                      onClick={() => setShowMobileFilters(false)}
                      className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg cursor-pointer"
                    >
                      <FaTimes className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="border-b border-gray-100 my-4" />

                  {/* Filter Fields */}
                  <div className="space-y-4">
                    {/* Field 1: Company Type / Industry */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                        <FaBuilding className="text-[#008f70] text-sm" />
                        <span>{userRole === 'seller' ? 'Company Type' : 'Industry'}</span>
                      </label>
                      <div className="relative">
                        {userRole === 'seller' ? (
                          <select
                            className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3.5 pl-4 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#008f70] cursor-pointer"
                            value={companyTypeFilter}
                            onChange={(e) => { setCompanyTypeFilter(e.target.value); setCurrentPage(1); }}
                          >
                            <option>All Company Types</option>
                            <option>Technology</option>
                            <option>IT Services</option>
                            <option>Software Product</option>
                            <option>SaaS (Software as a Service)</option>
                            <option>AI / Machine Learning</option>
                            <option>Cloud Computing</option>
                            <option>Cybersecurity</option>
                            <option>FinTech</option>
                            <option>Banking & Financial Services</option>
                            <option>Insurance</option>
                            <option>Healthcare</option>
                            <option>Pharmaceuticals</option>
                            <option>Biotechnology</option>
                            <option>Manufacturing</option>
                            <option>Automotive</option>
                            <option>E-commerce</option>
                            <option>Retail</option>
                            <option>Telecommunications</option>
                            <option>Media & Entertainment</option>
                            <option>Education / EdTech</option>
                            <option>Real Estate</option>
                            <option>Construction</option>
                            <option>Energy & Utilities</option>
                            <option>Logistics & Transportation</option>
                            <option>Agriculture / AgriTech</option>
                            <option>Food & Beverage</option>
                            <option>Consulting</option>
                            <option>Aerospace & Defense</option>
                            <option>Travel & Hospitality</option>
                            <option>Other</option>
                          </select>
                        ) : (
                          <select className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3.5 pl-4 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#008f70] cursor-pointer">
                            <option>All Industries</option>
                            <option>Technology</option>
                            <option>Healthcare</option>
                            <option>Industrials</option>
                          </select>
                        )}
                        <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none" />
                      </div>
                    </div>

                    {/* Field 2: Location */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                        <FaMapMarkerAlt className="text-[#008f70] text-sm" />
                        <span>Location</span>
                      </label>
                      <div className="relative">
                        {userRole === 'seller' ? (
                          <select
                            className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3.5 pl-4 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#008f70] cursor-pointer"
                            value={locationFilter}
                            onChange={(e) => { setLocationFilter(e.target.value); setCurrentPage(1); }}
                          >
                            <option>All Locations</option>
                            {uniqueCountries.map((country, idx) => (
                              <option key={idx} value={country}>{country}</option>
                            ))}
                          </select>
                        ) : (
                          <select className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3.5 pl-4 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#008f70] cursor-pointer">
                            <option>All Locations</option>
                            <option>North America</option>
                            <option>Europe</option>
                            <option>Asia</option>
                          </select>
                        )}
                        <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none" />
                      </div>
                    </div>

                    {/* Field 3: Deal Type */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
                        <FaBriefcase className="text-[#008f70] text-sm" />
                        <span>Deal Type</span>
                      </label>
                      <div className="relative">
                        {userRole === 'seller' ? (
                          <select
                            className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3.5 pl-4 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#008f70] cursor-pointer"
                            value={dealTypeFilter}
                            onChange={(e) => { setDealTypeFilter(e.target.value); setCurrentPage(1); }}
                          >
                            <option>All Deal Types</option>
                            <option>M&A</option>
                          </select>
                        ) : (
                          <select className="w-full appearance-none bg-white border border-gray-200 rounded-full py-3.5 pl-4 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:border-[#008f70] cursor-pointer">
                            <option>All Deal Types</option>
                            <option>Majority Acquisition</option>
                            <option>Minority Investment</option>
                          </select>
                        )}
                        <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Actions: Reset + Apply Filters */}
                  <div className="pt-4 mt-6 border-t border-gray-100 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-5 py-3 rounded-full border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2 shrink-0 cursor-pointer"
                    >
                      <FaRedoAlt className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMobileFilters(false)}
                      className="flex-1 py-3.5 rounded-2xl bg-[#008f70] hover:bg-[#007058] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Filters Area Box 1 (Desktop) */}
            <div className="hidden md:flex bg-white rounded-xl p-5 shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-gray-200 mb-4 flex-col md:flex-row gap-4 w-full items-end">
              <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Dynamic Filter 1: Company Type (for sellers) or Industry (for buyers) */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">
                    {userRole === 'seller' ? 'Company Type' : 'Industry'}
                  </label>
                  <div className="relative">
                    {userRole === 'seller' ? (
                      <select
                        className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer"
                        value={companyTypeFilter}
                        onChange={(e) => { setCompanyTypeFilter(e.target.value); setCurrentPage(1); }}
                      >
                        <option>All Company Types</option>
                        <option>Technology</option>
                        <option>IT Services</option>
                        <option>Software Product</option>
                        <option>SaaS (Software as a Service)</option>
                        <option>AI / Machine Learning</option>
                        <option>Cloud Computing</option>
                        <option>Cybersecurity</option>
                        <option>FinTech</option>
                        <option>Banking & Financial Services</option>
                        <option>Insurance</option>
                        <option>Healthcare</option>
                        <option>Pharmaceuticals</option>
                        <option>Biotechnology</option>
                        <option>Manufacturing</option>
                        <option>Automotive</option>
                        <option>E-commerce</option>
                        <option>Retail</option>
                        <option>Telecommunications</option>
                        <option>Media & Entertainment</option>
                        <option>Education / EdTech</option>
                        <option>Real Estate</option>
                        <option>Construction</option>
                        <option>Energy & Utilities</option>
                        <option>Logistics & Transportation</option>
                        <option>Agriculture / AgriTech</option>
                        <option>Food & Beverage</option>
                        <option>Consulting</option>
                        <option>Aerospace & Defense</option>
                        <option>Travel & Hospitality</option>
                        <option>Other</option>
                      </select>
                    ) : (
                      <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                        <option>All Industries</option>
                        <option>Technology</option>
                        <option>Healthcare</option>
                        <option>Industrials</option>
                      </select>
                    )}
                    <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Location</label>
                  <div className="relative">
                    {userRole === 'seller' ? (
                      <select
                        className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer"
                        value={locationFilter}
                        onChange={(e) => { setLocationFilter(e.target.value); setCurrentPage(1); }}
                      >
                        <option>All Locations</option>
                        {uniqueCountries.map((country, idx) => (
                          <option key={idx} value={country}>{country}</option>
                        ))}
                      </select>
                    ) : (
                      <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                        <option>All Locations</option>
                        <option>North America</option>
                        <option>Europe</option>
                        <option>Asia</option>
                      </select>
                    )}
                    <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
                  </div>
                </div>

                {/* Deal Type */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Deal Type</label>
                  <div className="relative">
                    {userRole === 'seller' ? (
                      <select
                        className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer"
                        value={dealTypeFilter}
                        onChange={(e) => { setDealTypeFilter(e.target.value); setCurrentPage(1); }}
                      >
                        <option>All Deal Types</option>
                        <option>M&A</option>
                      </select>
                    ) : (
                      <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                        <option>All Deal Types</option>
                        <option>Majority Acquisition</option>
                        <option>Minority Investment</option>
                      </select>
                    )}
                    <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
                  </div>
                </div>
              </div>

              <button
                className="flex-shrink-0 flex items-center justify-center gap-2 px-6 py-3.5 bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-bold text-gray-500 uppercase tracking-widest transition-colors h-[48px]"
                onClick={handleResetFilters}
              >
                <FaRedoAlt className="w-[10px] h-[10px]" /> Reset
              </button>
            </div>

            {/* Search Area Box 2 (Desktop) */}
            <div className="hidden md:flex bg-white rounded-xl p-2.5 shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-gray-200 mb-10 flex-col md:flex-row items-center gap-2">
              <div className="relative flex-1 w-full pl-2">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="Search by industry, keyword, or business model..."
                  className="w-full pl-10 pr-4 py-3 bg-transparent border-none text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
                />
              </div>

              <div className="hidden md:block w-[1px] h-8 bg-gray-200 mx-1"></div>

              <button
                type="button"
                onClick={() => {
                  setPendingSortBy(sortBy);
                  setShowMobileSort(true);
                }}
                className="w-full md:w-[240px] shrink-0 flex items-center justify-between gap-2 bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3 px-4 text-[13px] font-bold text-gray-800 transition-colors cursor-pointer"
              >
                <span className="truncate">Sort by: {sortBy}</span>
                <FaChevronDown className="text-gray-400 text-[10px] shrink-0" />
              </button>
            </div>

            {/* Main Content Grid (Full width) */}
            <div className="w-full">
              {userRole === 'seller' ? (
                /* Buyer Profiles Area */
                <div className="w-full">
                  {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-pulse">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded-2xl shadow-[0_2px_15px_rgb(0,0,0,0.04)] border border-gray-100 p-6 flex flex-col justify-between h-full min-h-[400px]"
                        >
                          <div>
                            {/* Header Section */}
                            <div className="flex justify-between items-start mb-5">
                              <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gradient-to-br from-slate-200 to-slate-300 rounded-xl shrink-0"></div>
                                <div className="space-y-2">
                                  <div className="h-2.5 w-24 bg-slate-200 rounded"></div>
                                  <div className="h-6 w-36 bg-slate-300 rounded"></div>
                                </div>
                              </div>
                              <div className="w-5 h-5 bg-slate-200 rounded"></div>
                            </div>

                            {/* Tags */}
                            <div className="flex gap-2 mb-6">
                              <div className="h-7 w-36 bg-teal-50/80 border border-teal-100/80 rounded-lg"></div>
                            </div>

                            {/* Description lines */}
                            <div className="space-y-2.5 mb-6">
                              <div className="h-3.5 w-full bg-slate-200 rounded"></div>
                              <div className="h-3.5 w-5/6 bg-slate-200 rounded"></div>
                              <div className="h-3.5 w-2/3 bg-slate-100 rounded"></div>
                            </div>
                          </div>

                          <div>
                            {/* Metrics 3 Columns */}
                            <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 border-t border-gray-100 pt-5 mb-5 bg-[#fafbfc] -mx-6 px-6 py-4">
                              <div className="space-y-2">
                                <div className="h-2.5 w-14 bg-slate-200 rounded"></div>
                                <div className="h-3.5 w-16 bg-slate-300 rounded"></div>
                              </div>
                              <div className="space-y-2">
                                <div className="h-2.5 w-16 bg-slate-200 rounded"></div>
                                <div className="h-3.5 w-14 bg-slate-300 rounded"></div>
                              </div>
                              <div className="space-y-2">
                                <div className="h-2.5 w-12 bg-slate-200 rounded"></div>
                                <div className="h-3.5 w-16 bg-slate-300 rounded"></div>
                              </div>
                            </div>

                            {/* Footer Button */}
                            <div className="border-t border-gray-100 pt-6 mt-2 flex justify-end items-center bg-white">
                              <div className="h-11 w-40 bg-gradient-to-r from-slate-200 to-slate-300 rounded-[8px]"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : filteredBuyers.length === 0 ? (
                    <div className="w-full min-h-[400px] flex flex-col items-center justify-center text-gray-400 bg-white border border-gray-100 rounded-3xl shadow-sm p-8">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <FaUser className="text-3xl text-gray-300" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">No buyers found</h3>
                      <p className="text-gray-500 text-sm max-w-md text-center">Try adjusting your filters or search terms to find more buyers matching your criteria.</p>
                      <button
                        className="mt-6 px-6 py-2.5 bg-[#008f70] hover:bg-[#00755d] text-white text-sm font-bold rounded-full transition-colors shadow-sm"
                        onClick={() => setSearchQuery('')}
                      >
                        Clear search
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                      {paginatedBuyers.map((buyer, idx) => {
                        const match = buyer.signalMatch || {};
                        return (
                        <div key={buyer.id || idx} className="bg-white rounded-2xl shadow-[0_2px_15px_rgb(0,0,0,0.04)] border border-gray-100 p-6 flex flex-col hover:shadow-lg transition-shadow h-full">
                          {/* Header Section */}
                          <div className="flex justify-between items-start mb-5">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 bg-gradient-to-br from-[#1f6fb2] to-[#2ec4b6] rounded-xl flex items-center justify-center text-white font-bold text-2xl shrink-0">
                                {buyer.name ? buyer.name.substring(0, 2).toUpperCase() : 'GO'}
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                                  {buyer.investorType || 'M&A OPPORTUNITY'}
                                </p>
                                <h3 className="text-2xl font-bold text-gray-900 tracking-tight leading-none">
                                  {buyer.name || 'Google tech'}
                                </h3>
                              </div>
                            </div>
                            {(() => {
                              const buyerKey = buyer.id || buyer.name;
                              const isSaved = savedBuyers.some((b) => (b.id || b.name) === buyerKey);
                              return (
                                <button
                                  type="button"
                                  aria-label={isSaved ? "Remove from saved" : "Save company"}
                                  onClick={() => {
                                    const uid = localStorage.getItem('userId') || 'default';
                                    const next = isSaved
                                      ? savedBuyers.filter((b) => (b.id || b.name) !== buyerKey)
                                      : [...savedBuyers, buyer];
                                    setSavedBuyers(next);
                                    try {
                                      localStorage.setItem(`saved_buyers_${uid}`, JSON.stringify(next));
                                      window.dispatchEvent(new Event('saved-buyers-updated'));
                                    } catch (e) {}
                                    if (!isSaved) {
                                      setSavePopupBuyer(buyer);
                                    }
                                  }}
                                  className={`transition-colors cursor-pointer p-1 rounded-lg ${isSaved ? 'text-[#008f70]' : 'text-gray-400 hover:text-gray-600'}`}
                                  title={isSaved ? "Saved" : "Save company"}
                                >
                                  {isSaved ? <FaBookmark className="text-xl" /> : <FaRegBookmark className="text-xl" />}
                                </button>
                              );
                            })()}
                          </div>

                          {/* Signal Score Box */}
                          <div className="bg-white rounded-2xl p-4 mb-6 border border-gray-200/90 shadow-2xs">
                            {match.hasTeaser ? (
                              <>
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                      SIGNAL SCORE
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                      <span className="text-[#0e8aa3] text-[34px] leading-none font-bold">{match.score}</span>
                                      <span className="text-gray-500 text-sm font-semibold">/10</span>
                                    </div>
                                  </div>
                                  <span
                                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                      (match.numericScore || 0) >= 7.5
                                        ? 'bg-[#e6fbf2] text-[#007058]'
                                        : (match.numericScore || 0) >= 4
                                          ? 'bg-[#fdf2ea] text-[#9a4d22]'
                                          : 'bg-gray-100 text-gray-600'
                                    }`}
                                  >
                                    {match.label}
                                  </span>
                                </div>

                                {/* 10-Segment Signal Bar */}
                                <div className="grid grid-cols-10 gap-1.5 my-3">
                                  {Array.from({ length: 10 }).map((_, segIdx) => {
                                    const scoreVal = match.numericScore || 0;
                                    const fillPct = Math.max(0, Math.min(1, scoreVal - segIdx)) * 100;
                                    return (
                                      <div key={segIdx} className="h-2 rounded-full bg-[#dcebef] overflow-hidden">
                                        <div
                                          className="h-full bg-[#0e8aa3] rounded-full transition-all duration-300"
                                          style={{ width: `${fillPct}%` }}
                                        />
                                      </div>
                                    );
                                  })}
                                </div>

                                <div className="flex items-center justify-between text-[11px] font-medium text-gray-500">
                                  <span>Low fit</span>
                                  <span>High fit</span>
                                </div>

                                <div className="border-t border-gray-100 my-3" />

                                <p className="text-xs text-gray-500 leading-relaxed">{match.subtext}</p>

                                {match.matchedTags?.length > 0 && (
                                  <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-2.5">
                                    {match.matchedTags.map((tag) => (
                                      <span key={tag} className="inline-flex items-center gap-1 text-xs font-medium text-[#008f70]">
                                        <FaCheck className="text-[10px]" /> {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {match.dealBreakerWarning && (
                                  <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1 mt-2.5">
                                    ⚠ {match.dealBreakerWarning}
                                  </p>
                                )}
                              </>
                            ) : (
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                  SIGNAL SCORE
                                </div>
                                <div className="flex items-baseline gap-1 mb-2">
                                  <span className="text-gray-400 text-[30px] leading-none font-bold">—</span>
                                  <span className="text-gray-400 text-sm font-semibold">/10</span>
                                </div>
                                <p className="text-xs font-bold text-gray-900">No active teaser yet</p>
                                <p className="text-xs text-gray-500 mt-0.5">Publish a teaser to see Signal Score.</p>
                              </div>
                            )}
                          </div>

                          {/* Spacer */}
                          <div className="flex-grow"></div>

                          {/* Stats: Mobile Key-Value Rows, Desktop 3-Column Grid */}
                          <div className="md:hidden divide-y divide-gray-100 mb-5 border-t border-gray-100">
                            <div className="flex items-center justify-between py-2.5 gap-3">
                              <span className="text-xs font-medium text-gray-500">Sector</span>
                              <span className="text-xs font-bold text-gray-900 text-right">{buyer.companyType || 'Corporate Development'}</span>
                            </div>
                            <div className="flex items-center justify-between py-2.5 gap-3">
                              <span className="text-xs font-medium text-gray-500">Headquarters</span>
                              <span className="text-xs font-bold text-gray-900 inline-flex items-center gap-1">
                                <FaMapMarkerAlt className="text-gray-400 text-[10px]" />
                                {buyer.country || 'India'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between py-2.5 gap-3">
                              <span className="text-xs font-medium text-gray-500">Stage</span>
                              <span className="text-xs font-bold text-gray-900 text-right">{buyer.investmentRange || 'Series C'}</span>
                            </div>
                          </div>

                          <div className="hidden md:grid grid-cols-3 gap-4 mb-6 pt-6 border-t border-gray-100">
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">SECTOR</p>
                              <p className="text-[13px] font-bold text-gray-900">{buyer.companyType || 'Corporate Development'}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">HEADQUARTERS</p>
                              <p className="text-[13px] font-bold text-gray-900">{buyer.country || 'India'}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">STAGE</p>
                              <p className="text-[13px] font-bold text-gray-900">{buyer.investmentRange || 'Series C'}</p>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="md:border-t md:border-gray-100 pt-1 md:pt-6 md:mt-2 flex justify-end items-center bg-white">
                            {sentInterests.includes(buyer.id || buyer.name) ? (
                              <button
                                onClick={() => {
                                  setSelectedBuyer(buyer);
                                  setIsViewMoreModalOpen(true);
                                }}
                                className="w-full md:w-auto justify-center text-[14px] font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 px-6 py-3 rounded-xl md:rounded-[8px] flex items-center gap-2 transition-colors duration-200 shadow-sm cursor-pointer"
                              >
                                <FaCheckCircle className="text-green-500" /> Interest Sent
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedBuyer(buyer);
                                  setIsViewMoreModalOpen(true);
                                }}
                                className="w-full md:w-auto justify-center text-[14px] font-bold text-white bg-[#008f70] hover:bg-[#007058] md:bg-gradient-to-br md:from-[#1f6fb2] md:to-[#2ec4b6] md:hover:opacity-90 shadow-sm px-6 py-3 rounded-xl md:rounded-[8px] transition-all duration-200 flex items-center gap-2 cursor-pointer"
                              >
                                Explore company ↗
                              </button>
                            )}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  )}
                  {!isLoading && renderPagination(filteredBuyers.length)}
                </div>
              ) : (
                /* Projects Area (For Buyers) */
                <div className="w-full">
                  {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="bg-white border border-gray-200 flex flex-col justify-between h-full rounded-xl p-5 shadow-[0_4px_25px_rgb(0,0,0,0.02)] min-h-[360px]"
                        >
                          <div>
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex gap-3 items-center">
                                <div className="w-10 h-10 rounded bg-slate-200 shrink-0"></div>
                                <div className="space-y-1.5">
                                  <div className="h-2.5 w-28 bg-slate-200 rounded"></div>
                                  <div className="h-4 w-32 bg-slate-300 rounded"></div>
                                </div>
                              </div>
                              <div className="w-5 h-5 bg-slate-200 rounded"></div>
                            </div>

                            {/* Tags */}
                            <div className="flex gap-2 mb-4">
                              <div className="h-6 w-20 bg-slate-100 rounded-full border border-gray-200"></div>
                              <div className="h-6 w-24 bg-slate-100 rounded-full border border-gray-200"></div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2 mb-6">
                              <div className="h-3 w-full bg-slate-200 rounded"></div>
                              <div className="h-3 w-4/5 bg-slate-200 rounded"></div>
                            </div>
                          </div>

                          <div>
                            {/* Divider */}
                            <div className="h-px bg-gray-100 w-full mb-4"></div>

                            {/* Metrics Grid */}
                            <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-4">
                              <div className="space-y-1.5">
                                <div className="h-2.5 w-12 bg-slate-200 rounded"></div>
                                <div className="h-3.5 w-20 bg-slate-300 rounded"></div>
                              </div>
                              <div className="space-y-1.5">
                                <div className="h-2.5 w-16 bg-slate-200 rounded"></div>
                                <div className="h-3.5 w-16 bg-slate-300 rounded"></div>
                              </div>
                            </div>

                            {/* Footer Buttons */}
                            <div className="border-t border-gray-100 pt-4 flex gap-2">
                              <div className="h-9 flex-1 bg-slate-200 rounded-lg"></div>
                              <div className="h-9 w-24 bg-slate-100 rounded-lg"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : filteredOpportunities.length === 0 ? (
                    <div className="w-full min-h-[400px] flex flex-col items-center justify-center text-gray-400 bg-white border border-gray-100 rounded-3xl shadow-sm p-8">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <FaSearch className="text-3xl text-gray-300" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">No opportunities found</h3>
                      <p className="text-gray-500 text-sm max-w-md text-center">Try adjusting your filters or search terms to find more deals matching your criteria.</p>
                      <button 
                        onClick={handleResetFilters}
                        className="mt-6 px-6 py-2.5 bg-[#008f70] hover:bg-[#00755d] text-white text-sm font-bold rounded-full transition-colors shadow-sm"
                      >
                        Clear all filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {paginatedOpportunities.map((opp, idx) => (
                        <div key={idx} className="bg-white border border-gray-200 flex flex-col group relative overflow-hidden transition-all duration-300 h-full rounded-xl hover:shadow-[0_4px_25px_rgb(0,0,0,0.04)] hover:-translate-y-1">
                          <div className="p-5 flex flex-col h-full">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex gap-3 items-center">
                                {/* Color Box */}
                                <div className={`w-10 h-10 rounded flex items-center justify-center text-white font-bold text-sm ${idx % 3 === 0 ? 'bg-[#00527c]' : idx % 3 === 1 ? 'bg-[#007f3f]' : 'bg-[#b27200]'}`}>
                                  {opp.projectName ? opp.projectName.substring(0, 2).toUpperCase() : 'NS'}
                                </div>
                                <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Confidential Opportunity</p>
                                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                                    {opp.projectName || 'Project Name'}
                                  </h3>
                                </div>
                              </div>
                              {(() => {
                                const dealKey = opp.id || opp.projectId || opp.projectName;
                                const isDealSaved = savedDeals.some((d) => (d.id || d.projectId || d.projectName) === dealKey);
                                return (
                                  <button
                                    type="button"
                                    aria-label={isDealSaved ? "Remove from saved" : "Save company"}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const next = isDealSaved
                                        ? savedDeals.filter((d) => (d.id || d.projectId || d.projectName) !== dealKey)
                                        : [...savedDeals, opp];
                                      setSavedDeals(next);
                                      try {
                                        const uid = localStorage.getItem('userId') || 'default';
                                        localStorage.setItem(`saved_deals_${uid}`, JSON.stringify(next));
                                        window.dispatchEvent(new Event('saved-deals-updated'));
                                      } catch (err) {}
                                      if (!isDealSaved) {
                                        setSavePopupDeal(opp);
                                      }
                                    }}
                                    className={`transition-colors cursor-pointer p-1 rounded-lg ${isDealSaved ? 'text-[#008f70]' : 'text-gray-400 hover:text-gray-600'}`}
                                    title={isDealSaved ? "Saved" : "Save"}
                                  >
                                    {isDealSaved ? <FaBookmark className="text-lg" /> : <FaRegBookmark className="text-lg" />}
                                  </button>
                                );
                              })()}
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                                {opp.sector || 'Technology'}
                              </span>
                              <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                                {opp.geography || 'North America'}
                              </span>
                            </div>

                            {/* Description */}
                            <p className="text-[13px] text-gray-500 mb-6 line-clamp-2">
                              {opp.name || 'Enterprise cloud infrastructure provider with recurring revenue across regulated industries.'}
                            </p>

                            {/* Divider */}
                            <div className="h-px bg-gray-100 w-full mb-4 mt-auto"></div>

                            {/* Metrics Grid */}
                            <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-4">
                              <div>
                                <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                                  <FaBriefcase className="text-gray-300" /> Stage
                                </p>
                                <p className="font-semibold text-gray-900 text-[13px]">{opp.stage || 'Due diligence'}</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                                  <span className="w-3 h-3 border border-gray-300 rounded-sm inline-block"></span> Indicative value
                                </p>
                                <p className="font-semibold text-gray-900 text-[13px]">{opp.revenue || '$420M'}</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                                  <span className="w-3 h-3 border border-gray-300 rounded-full inline-block"></span> Deadline
                                </p>
                                <p className="font-semibold text-gray-900 text-[13px]">{opp.deadline || 'Oct 08, 2026'}</p>
                              </div>
                              <div>
                                <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mb-1 font-medium">
                                  <span className="w-3 h-3 border border-gray-300 rounded-sm inline-block"></span> Participants
                                </p>
                                <p className="font-semibold text-gray-900 text-[13px]">{opp.participants || '18 Invited'}</p>
                              </div>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-gray-100 w-full mb-4"></div>

                            {/* Footer */}
                            <div className="flex justify-between items-center">
                              <div className="flex items-center text-[11px] text-gray-500 gap-1.5 font-medium">
                                <span className="w-3 h-3 border border-gray-400 rounded-full inline-block"></span> 12 new documents
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDeal(opp);
                                  setIsDealModalOpen(true);
                                  setIsRequestFormOpen(false);
                                }}
                                className="text-[13px] font-bold text-[#008f70] hover:text-[#007058] transition-colors cursor-pointer"
                              >
                                View deal
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {!isLoading && renderPagination(filteredOpportunities.length)}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Logged-in Profile View */}
        {userRole && activeTab === 'profile' && (
          <div className="pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20">
            {/* Profile Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  Your Profile
                </h1>
                <p className="text-gray-500 text-sm md:text-base">Manage your personal information, company details, and preferences.</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setIsEditingProfile(true)} className="flex items-center gap-2 bg-[#008f70] hover:bg-[#007058] text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors shadow-sm">
                  <FaEdit /> Edit Profile
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Left Column: User Summary Card */}
              <div className="lg:w-1/3">
                <div className="bg-white rounded-xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-200 overflow-hidden sticky top-[96px]">
                  {/* Cover Photo Area */}
                  <div className="h-24 bg-gradient-to-r from-teal-500 to-teal-700 w-full relative"></div>

                  {/* Profile Info */}
                  <div className="px-6 pb-6 pt-0 relative flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-white rounded-full p-1 -mt-10 mb-3 shadow-md relative z-10 flex items-center justify-center">
                      <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center text-teal-700 font-bold text-2xl">
                        {userName ? userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'VP'}
                      </div>
                      <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>

                    <h2 className="text-xl font-bold text-gray-900">{userName || 'Vairajothi P.'}</h2>
                    <p className="text-sm font-medium text-teal-600 mb-4">{userRole === 'admin' ? 'Super Admin' : (userRole || 'Buyer')} at PiBi Tech</p>

                    <div className="w-full flex flex-col gap-3 text-sm text-gray-600 text-left mt-2 border-t border-gray-100 pt-5">
                      <div className="flex items-center gap-3">
                        <FaEnvelope className="text-gray-400 w-4 h-4" />
                        <span className="truncate">vairajothi@pibi.tech</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <FaPhone className="text-gray-400 w-4 h-4" />
                        <span>+1 (555) 123-4567</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <FaMapMarkerAlt className="text-gray-400 w-4 h-4" />
                        <span>San Francisco, CA</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 border-t border-gray-200 flex justify-between items-center text-xs text-gray-500 font-medium">
                    <span>Member since</span>
                    <span>Sep 2026</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Detailed Sections */}
              <div className="lg:w-2/3 flex flex-col gap-6">

                {/* Company Details */}
                <div className="bg-white rounded-xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-200 p-6 md:p-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <FaBuilding className="text-teal-600" /> Company Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Company Name</p>
                      <p className="font-semibold text-gray-800 text-sm">{profileData.companyName}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Industry</p>
                      <p className="font-semibold text-gray-800 text-sm">{profileData.industry}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Website</p>
                      <a href="#" className="font-medium text-teal-600 hover:text-teal-700 text-sm flex items-center gap-1.5">
                        <FaGlobe /> {profileData.website}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Company Size</p>
                      <p className="font-semibold text-gray-800 text-sm">{profileData.size}</p>
                    </div>
                  </div>
                </div>

                {/* Investment / Acquisition Mandate */}
                <div className="bg-white rounded-xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-200 p-6 md:p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <FaBriefcase className="text-teal-600" /> Investment Mandate
                    </h3>
                    <span className="bg-teal-50 text-teal-700 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Active</span>
                  </div>

                  <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                    {profileData.mandate}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Target Sectors</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium">SaaS</span>
                        <span className="bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium">FinTech</span>
                        <span className="bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium">AI/ML</span>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Revenue Range</p>
                      <p className="font-semibold text-gray-800 text-sm">$5M - $50M ARR</p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Geographies</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium">North America</span>
                        <span className="bg-white border border-gray-200 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium">Europe (UK/DACH)</span>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Deal Types</p>
                      <p className="font-semibold text-gray-800 text-sm">Majority Buyout, Growth Equity</p>
                    </div>
                  </div>
                </div>

                {/* Security & Verification */}
                <div className="bg-white rounded-xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-200 p-6 md:p-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <FaShieldAlt className="text-teal-600" /> Trust & Verification
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-start gap-4 p-4 rounded-lg border border-green-100 bg-green-50/50">
                      <FaCheckCircle className="text-green-500 w-5 h-5 mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Identity Verified</p>
                        <p className="text-xs text-gray-500 mt-1">Your corporate identity and email address have been successfully verified by our team.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 rounded-lg border border-gray-100 bg-gray-50">
                      <FaCheckCircle className="text-green-500 w-5 h-5 mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">NDA Signed</p>
                        <p className="text-xs text-gray-500 mt-1">Standard Platform NDA is active and valid until Dec 2026.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditingProfile && (
              <div className="fixed inset-0 bg-[#0b1120]/40 backdrop-blur-[2px] flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
                <div className="bg-white w-full max-w-[600px] rounded-2xl shadow-[0_4px_30px_rgb(0,0,0,0.15)] relative flex flex-col max-h-[90vh]">
                  <button
                    onClick={() => setIsEditingProfile(false)}
                    className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 transition-colors p-1"
                  >
                    <FaTimes className="text-lg" />
                  </button>

                  <div className="p-6 md:p-8 border-b border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center text-lg">
                        <FaEdit />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Edit Profile Details</h2>
                        <p className="text-sm text-gray-500">Update your company information and mandate.</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-8 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Company Name</label>
                        <input type="text" value={profileData.companyName} onChange={(e) => setProfileData({ ...profileData, companyName: e.target.value })} className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:border-teal-600 bg-gray-50/50 transition-all" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Industry</label>
                        <input type="text" value={profileData.industry} onChange={(e) => setProfileData({ ...profileData, industry: e.target.value })} className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:border-teal-600 bg-gray-50/50 transition-all" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Website</label>
                        <input type="text" value={profileData.website} onChange={(e) => setProfileData({ ...profileData, website: e.target.value })} className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:border-teal-600 bg-gray-50/50 transition-all" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Company Size</label>
                        <select value={profileData.size} onChange={(e) => setProfileData({ ...profileData, size: e.target.value })} className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:border-teal-600 bg-gray-50/50 transition-all">
                          <option>1-10 Employees</option>
                          <option>11-50 Employees</option>
                          <option>50-200 Employees</option>
                          <option>201-500 Employees</option>
                          <option>500+ Employees</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Investment Mandate</label>
                      <textarea rows="4" value={profileData.mandate} onChange={(e) => setProfileData({ ...profileData, mandate: e.target.value })} className="w-full border border-gray-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:border-teal-600 bg-gray-50/50 transition-all resize-none"></textarea>
                    </div>
                  </div>

                  <div className="p-6 flex justify-end gap-3 bg-gray-50 rounded-b-2xl border-t border-gray-100">
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="py-2.5 px-6 bg-white hover:bg-gray-100 text-gray-700 text-sm font-bold rounded-xl border border-gray-200 transition-colors shadow-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="py-2.5 px-6 bg-[#008f70] hover:bg-[#007058] text-white text-sm font-bold rounded-xl transition-colors shadow-sm shadow-teal-600/20"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Logged-in Workspace View */}
        {userRole && activeTab === 'workspace' && (
          <div className="pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20">
            {/* Header Row */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  {userRole.toLowerCase() === 'buyer' ? 'Buyer Workspace' : profileData.companyName || 'My Workspace'}
                </h1>
                <span className="px-3 py-1 bg-[#e6fbf2] text-[#00c875] text-xs font-bold rounded-full tracking-wide capitalize">{userRole}</span>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">

              {userRole !== 'buyer' && !userRole.includes('guest') && vdrRole === 'super_admin' && (
                <button
                  onClick={() => router.push('/onboarding')}
                  className="h-44 rounded-xl border border-dashed border-gray-300 flex flex-col items-center justify-center gap-3 hover:border-gray-400 hover:bg-gray-50 transition-all group bg-white"
                >
                  <div className="w-12 h-12 bg-[#0b1120] text-white rounded-xl flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform">
                    <FaPlus />
                  </div>
                  <span className="text-[13px] text-gray-500 font-medium">Add New Project</span>
                </button>
              )}

              {/* Existing Workspaces */}
              {workspaces.map((workspace, index) => {
                const isActive = workspace.status?.toLowerCase() === 'active';
                const isRejected = workspace.status?.toLowerCase() === 'rejected';
                const pid = workspace.projectId || workspace.id;
                const hasPendingProposal = userRole === 'seller' && (workspace.pendingProposalsCount || 0) > 0;

                return (
                  <div
                    onClick={() => {
                      sessionStorage.removeItem(`deal_activeTab_${pid}`);
                      router.push(`/dms/deal?projectId=${pid}&projectName=${encodeURIComponent(workspace.name)}`);
                    }}
                    key={index}
                    className={`block h-56 bg-white rounded-2xl border p-5 relative flex flex-col justify-between transition-all duration-300 group cursor-pointer ${
                      hasPendingProposal
                        ? 'border-[#00c875] ring-2 ring-[#008f70]/20 shadow-[0_4px_20px_-4px_rgba(0,143,112,0.18)] hover:-translate-y-1'
                        : isActive
                        ? 'border-gray-200 hover:border-teal-400/80 hover:shadow-[0_8px_24px_-4px_rgba(0,143,112,0.12)] hover:-translate-y-1 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]'
                        : 'border-gray-200 hover:shadow-md'
                    }`}
                  >
                    {/* Top Row: Left Top (Shield Icon & Workspace Name below it) | Right Top (Proposal Notification & Menu) */}
                    <div className="flex items-start justify-between gap-3">
                      {/* Left Top: Shield Icon from First Image and down Workspace Name */}
                      <div className="flex flex-col items-start min-w-0 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-100/60 flex items-center justify-center text-teal-600 shadow-sm group-hover:bg-teal-100/50 group-hover:scale-105 transition-all duration-300 relative">
                          <FaShieldAlt className="text-[26px] text-teal-600 drop-shadow-sm" />
                        </div>
                        <h3 
                          className="font-bold text-slate-800 text-[16px] tracking-tight leading-snug line-clamp-2 mt-2.5 group-hover:text-teal-700 transition-colors"
                          title={workspace.name}
                        >
                          {workspace.name}
                        </h3>
                      </div>

                      {/* Right Top: Proposal Notification & Options */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {hasPendingProposal && (
                          <div 
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold shadow-2xs animate-pulse"
                            title={`${workspace.pendingProposalsCount} deal proposal${workspace.pendingProposalsCount > 1 ? 's' : ''} awaiting review`}
                          >
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
                            </span>
                            <FaBell className="text-[10px]" />
                            <span>{workspace.pendingProposalsCount}</span>
                          </div>
                        )}

                        {userRole !== 'buyer' && !userRole.includes('guest') && vdrRole === 'super_admin' && (
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenDropdownId(openDropdownId === workspace.id ? null : workspace.id);
                              }}
                              className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
                              title="Options"
                            >
                              <FaEllipsisV className="text-[12px]" />
                            </button>

                            {openDropdownId === workspace.id && (
                              <div className="absolute right-0 mt-1 w-24 bg-white rounded-md shadow-lg border border-gray-100 z-20 overflow-hidden py-0.5">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteProject(workspace.id, workspace.name);
                                  }}
                                  className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 transition-colors font-medium flex items-center gap-1.5"
                                >
                                  <FaTimes className="text-[10px]" /> Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Left Bottom (Current Deal Number & Created At) | Right Bottom (Deal : status of project) */}
                    <div className="pt-3 border-t border-slate-100 mt-auto flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        {/* Left: Current Deals count */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                          <span>Current Deals:</span>
                          <span className="font-bold text-slate-900">
                            {workspace.approvedDealsCount ?? 0}
                          </span>
                        </div>

                        {/* Right: Deal : status of project (only status word highlighted in badge) */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                          <span>Deal :</span>
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded-md border ${
                            isActive
                              ? 'bg-[#e6fbf2] text-[#00c875] border-[#00c875]/30'
                              : isRejected
                              ? 'bg-red-50 text-red-600 border-red-200/50'
                              : 'bg-orange-50 text-orange-600 border-orange-200/50'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-[#00c875]' : isRejected ? 'bg-red-500' : 'bg-orange-500'
                            }`}></span>
                            {workspace.status ? (workspace.status.charAt(0).toUpperCase() + workspace.status.slice(1).toLowerCase()) : 'Active'}
                          </span>
                        </div>
                      </div>

                      {/* Created at field below Current Deals */}
                      {workspace.createdAt && (
                        <div className="flex items-center gap-1.5 text-xs font-medium">
                          <span className="text-slate-400">Created at :</span>
                          <span className="text-slate-600">
                            {new Date(workspace.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Logged-in Inbox View */}
        {userRole && activeTab === 'inbox' && (
          <div className="pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20 flex-1 flex flex-col h-full min-h-[80vh]">
            {/* Header Row */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  Inbox
                </h1>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex-1 flex flex-col md:flex-row overflow-hidden min-h-[600px]">
              {/* Left Panel - Messages */}
              <div className="w-full md:w-1/4 border-r border-gray-200 bg-gray-50 flex flex-col">
                <div className="p-4 border-b border-gray-200 flex gap-4">
                  <button className="text-sm font-bold text-gray-900 border-b-2 border-teal-600 pb-2">Messages</button>
                  <button className="text-sm font-bold text-gray-400 pb-2 hover:text-gray-600 transition-colors">Notifications</button>
                </div>
                <div className="flex-1 flex items-center justify-center p-6 text-center text-sm text-gray-500">
                  Your conversations will appear here
                </div>
              </div>

              {/* Middle Panel - Empty State */}
              <div className="w-full md:w-2/4 border-r border-gray-200 bg-white flex flex-col items-center justify-center p-8 text-center">
                <div className="w-48 h-48 mb-6 relative">
                  {/* Abstract mailbox illustration placeholder */}
                  <div className="w-full h-full bg-blue-50/50 rounded-full flex items-center justify-center border border-blue-100">
                    <FaEnvelope className="text-6xl text-blue-200" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Your inbox is empty</h2>
                <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
                  {userRole === 'seller' ? "Buyers have to make the first move - and once they do, you'll chat with them here." : "Start a conversation with sellers from the marketplace to see your messages here."}
                </p>
              </div>

              {/* Right Panel - Details */}
              <div className="w-full md:w-1/4 bg-gray-50 flex items-center justify-center p-6 text-center text-sm text-gray-500">
                Chat details will appear here
              </div>
            </div>
          </div>
        )}

        {!userRole && (
          <>
            {/* How It Works Section */}
            <section id="how-it-works" className="py-24 px-4 md:px-12 lg:px-24 bg-gray-50 text-gray-900 scroll-mt-24">
              <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                  {/* Card 1 */}
                  <div className="bg-white p-8 border border-gray-200 flex flex-col justify-between group hover:shadow-lg transition-shadow">
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <span className="text-4xl font-bold text-teal-600">01</span>
                        <FaSearch className="text-gray-600 text-xl" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Discover</h3>
                      <p className="text-gray-500 leading-relaxed mb-8 text-sm md:text-base">
                        Browse confidential acquisition opportunities across a focused set of industries, geographies, and deal types.
                      </p>
                    </div>
                    <FaArrowRight className="text-teal-600" />
                  </div>

                  {/* Card 2 */}
                  <div className="bg-white p-8 border border-gray-200 flex flex-col justify-between group hover:shadow-lg transition-shadow">
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <span className="text-4xl font-bold text-teal-600">02</span>
                        <FaCheck className="text-gray-600 text-xl" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Review</h3>
                      <p className="text-gray-500 leading-relaxed mb-8 text-sm md:text-base">
                        Explore anonymous company teasers, financial highlights, and the opportunity's stated transaction context.
                      </p>
                    </div>
                    <FaArrowRight className="text-teal-600" />
                  </div>

                  {/* Card 3 */}
                  <div className="bg-white p-8 border border-gray-200 flex flex-col justify-between group hover:shadow-lg transition-shadow">
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <span className="text-4xl font-bold text-teal-600">03</span>
                        <FaShieldAlt className="text-gray-600 text-xl" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Request Access</h3>
                      <p className="text-gray-500 leading-relaxed mb-8 text-sm md:text-base">
                        Share your credentials and investment mandate so the seller can evaluate a thoughtful access request.
                      </p>
                    </div>
                    <FaArrowRight className="text-teal-600" />
                  </div>

                  {/* Card 4 */}
                  <div className="bg-white p-8 border border-gray-200 flex flex-col justify-between group hover:shadow-lg transition-shadow">
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <span className="text-4xl font-bold text-teal-600">04</span>
                        <FaLink className="text-gray-600 text-xl" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4">Connect</h3>
                      <p className="text-gray-500 leading-relaxed mb-8 text-sm md:text-base">
                        Once approved, continue into a secure transaction process with the right information at the right time.
                      </p>
                    </div>
                    <FaArrowRight className="text-teal-600" />
                  </div>
                </div>

                {/* Callout */}
                <div className="bg-white p-6 border-l-4 border-l-teal-600 shadow-sm">
                  <p className="text-gray-800 font-medium text-sm md:text-base">
                    More advanced transaction workflows will be introduced in future versions, including secure VDR, NDA, Q&A, and transaction workflows.
                  </p>
                </div>
              </div>
            </section>

            {/* For Buyers Section */}
            <section id="for-buyers" className="py-24 px-4 md:px-12 lg:px-24 bg-[#f8fafc] text-gray-900 scroll-mt-24 border-t border-gray-200">
              <div className="max-w-6xl mx-auto">
                {/* 2x2 Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 bg-white border border-gray-200 shadow-sm mb-20">
                  {/* Card 1 */}
                  <div className="p-10 border-b md:border-r border-gray-200">
                    <div className="w-12 h-12 bg-[#0b1120] rounded mb-6 flex items-center justify-center border border-gray-700 shadow-sm">
                      <FaSearch className="text-teal-500 text-xl" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">Browse efficiently</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Use clear financial, industry, geography, and transaction filters to focus your search.
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="p-10 border-b border-gray-200">
                    <div className="w-12 h-12 bg-[#0b1120] rounded mb-6 flex items-center justify-center border border-gray-700 shadow-sm">
                      <FaLock className="text-teal-500 text-xl" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">Stay confidential</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Company identities remain protected while you assess fit and submit your credentials.
                    </p>
                  </div>

                  {/* Card 3 */}
                  <div className="p-10 border-b md:border-b-0 md:border-r border-gray-200">
                    <div className="w-12 h-12 bg-[#0b1120] rounded mb-6 flex items-center justify-center border border-gray-700 shadow-sm">
                      <FaShieldAlt className="text-teal-500 text-xl" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">Request thoughtfully</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Give sellers the context they need to make an informed access decision.
                    </p>
                  </div>

                  {/* Card 4 */}
                  <div className="p-10">
                    <div className="w-12 h-12 bg-[#0b1120] rounded mb-6 flex items-center justify-center border border-gray-700 shadow-sm">
                      <FaBriefcase className="text-teal-500 text-xl" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">Move with intent</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Keep your early-stage deal sourcing focused on opportunities aligned with your mandate.
                    </p>
                  </div>
                </div>

                {/* Your buyer journey */}
                <div>
                  <h2 className="text-3xl font-bold mb-10 text-gray-900">Your buyer journey</h2>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="border-t-[3px] border-teal-500 pt-4">
                      <p className="text-teal-600 font-bold text-sm mb-2">01</p>
                      <p className="font-bold text-sm">Browse deals</p>
                    </div>
                    <div className="border-t-[3px] border-teal-500 pt-4">
                      <p className="text-teal-600 font-bold text-sm mb-2">02</p>
                      <p className="font-bold text-sm">Open a teaser</p>
                    </div>
                    <div className="border-t-[3px] border-teal-500 pt-4">
                      <p className="text-teal-600 font-bold text-sm mb-2">03</p>
                      <p className="font-bold text-sm">Request access</p>
                    </div>
                    <div className="border-t-[3px] border-teal-500 pt-4">
                      <p className="text-teal-600 font-bold text-sm mb-2">04</p>
                      <p className="font-bold text-sm">Access pending</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
        {/* View More Buyer Modal */}
        {isViewMoreModalOpen && selectedBuyer && (
          <div
            className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 bg-[#0b1120]/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsViewMoreModalOpen(false)}
          >
            <div
              className="bg-[#f8fafc] md:bg-white rounded-t-3xl md:rounded-2xl shadow-2xl w-full md:max-w-3xl overflow-hidden flex flex-col max-h-[92dvh] md:max-h-[90vh] border border-gray-100 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Mobile Drag Handle */}
              <div className="md:hidden pt-3 pb-1 bg-white flex justify-center shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-300" />
              </div>

              {/* Modal Header */}
              <div className="px-5 pt-3 pb-4 md:p-6 bg-white border-b border-gray-100 flex items-start justify-between gap-3 shrink-0">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-13 h-13 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-[#0b63e5] to-[#00a884] flex items-center justify-center text-white font-bold text-xl md:text-2xl shadow-sm shrink-0">
                    {selectedBuyer.name ? selectedBuyer.name.substring(0, 2).toUpperCase() : 'B'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="px-2.5 py-0.5 bg-[#e0f2fe] text-[#0369a1] text-[10px] font-bold tracking-wider rounded-md uppercase">
                        BUYER PROFILE
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight leading-snug break-words">
                      {selectedBuyer.name || 'Anonymous Buyer'}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                      {selectedBuyer.companyType && (
                        <span className="inline-flex items-center text-xs font-semibold text-gray-700 bg-white px-3 py-1 rounded-full border border-gray-200">
                          {selectedBuyer.companyType}
                        </span>
                      )}
                      {(selectedBuyer.headquarters || selectedBuyer.location || selectedBuyer.country) && (
                        <span className="inline-flex items-center text-xs font-semibold text-gray-700 bg-white px-3 py-1 rounded-full border border-gray-200">
                          {selectedBuyer.headquarters || selectedBuyer.location || selectedBuyer.country}
                        </span>
                      )}
                      {selectedBuyer.investorType && (
                        <span className="inline-flex items-center text-xs font-semibold text-[#0284c7] bg-[#e0f2fe] px-3 py-1 rounded-full">
                          {selectedBuyer.investorType}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsViewMoreModalOpen(false)}
                  className="text-gray-400 hover:text-gray-700 transition-colors p-1.5 rounded-full hover:bg-gray-100 shrink-0 cursor-pointer"
                  title="Close"
                >
                  <FaTimes className="text-lg" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 md:p-6 overflow-y-auto space-y-3.5 flex-1 custom-scrollbar bg-[#f8fafc]">
                {/* 1. Company Overview (Collapsible Card) */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setBuyerModalSections((prev) => ({ ...prev, overview: !prev.overview }))}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-sm md:text-base font-bold text-gray-900 flex items-center gap-2.5">
                      <FaBuilding className="text-[#0284c7]" />
                      <span>Company Overview</span>
                    </span>
                    <FaChevronDown
                      className={`text-gray-400 text-xs transition-transform duration-200 ${buyerModalSections.overview ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {buyerModalSections.overview && (
                    <div className="px-4 pb-4">
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-[#f8fafc] p-3.5 rounded-xl border border-gray-100">
                        {selectedBuyer.companyDescription || 'No company description provided.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. Financial & Mandate Snapshot (Collapsible Card) */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setBuyerModalSections((prev) => ({ ...prev, snapshot: !prev.snapshot }))}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-sm md:text-base font-bold text-gray-900 flex items-center gap-2.5">
                      <FaChartLine className="text-[#0284c7]" />
                      <span>Financial &amp; Mandate Snapshot</span>
                    </span>
                    <FaChevronDown
                      className={`text-gray-400 text-xs transition-transform duration-200 ${buyerModalSections.snapshot ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {buyerModalSections.snapshot && (
                    <div className="px-4 pb-4 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2.5">
                        {/* Capital Value */}
                        <div className="bg-[#f8fafc] border border-gray-200/70 rounded-xl p-3 flex items-center gap-2.5">
                          <FaDollarSign className="text-gray-400 text-sm shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-gray-500">Capital Value</p>
                            <p className="text-sm md:text-base font-extrabold text-gray-900 truncate">
                              {selectedBuyer.capitalValue
                                ? (!isNaN(Number(selectedBuyer.capitalValue))
                                    ? `$${Number(selectedBuyer.capitalValue).toLocaleString()}`
                                    : (String(selectedBuyer.capitalValue).startsWith('$') ? selectedBuyer.capitalValue : `$${selectedBuyer.capitalValue}`))
                                : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Team Size */}
                        <div className="bg-[#f8fafc] border border-gray-200/70 rounded-xl p-3 flex items-center gap-2.5">
                          <FaUsers className="text-gray-400 text-sm shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-gray-500">Team Size</p>
                            <p className="text-sm md:text-base font-extrabold text-gray-900 truncate">
                              {selectedBuyer.teamSize
                                ? `${selectedBuyer.teamSize} ${/^\d+$/.test(String(selectedBuyer.teamSize).trim()) ? 'Members' : ''}`
                                : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Founded Date */}
                        <div className="bg-[#f8fafc] border border-gray-200/70 rounded-xl p-3 flex items-center gap-2.5">
                          <FaCalendarAlt className="text-gray-400 text-sm shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-gray-500">Founded Date</p>
                            <p className="text-sm md:text-base font-extrabold text-gray-900 truncate">
                              {(() => {
                                if (!selectedBuyer.foundedYear) return 'N/A';
                                if (/^\d{4}$/.test(String(selectedBuyer.foundedYear).trim())) return String(selectedBuyer.foundedYear);
                                try {
                                  const d = new Date(selectedBuyer.foundedYear);
                                  return isNaN(d.getTime())
                                    ? String(selectedBuyer.foundedYear)
                                    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
                                } catch (e) {
                                  return String(selectedBuyer.foundedYear);
                                }
                              })()}
                            </p>
                          </div>
                        </div>

                        {/* Headquarters */}
                        <div className="bg-[#f8fafc] border border-gray-200/70 rounded-xl p-3 flex items-center gap-2.5">
                          <FaMapMarkerAlt className="text-gray-400 text-sm shrink-0" />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-gray-500">Headquarters</p>
                            <p className="text-sm md:text-base font-extrabold text-gray-900 truncate" title={selectedBuyer.headquarters || 'N/A'}>
                              {selectedBuyer.headquarters || selectedBuyer.country || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Time to Close (Full-width Mint Row) */}
                      <div className="bg-[#e6fbf2]/70 border border-emerald-200/70 rounded-xl p-3 flex items-center gap-3">
                        <FaRegClock className="text-[#008f70] text-base shrink-0" />
                        <div>
                          <p className="text-[11px] font-medium text-gray-600">Time to Close</p>
                          <p className="text-sm md:text-base font-extrabold text-[#008f70]">
                            {selectedBuyer.timelineToCloseDays ? `${selectedBuyer.timelineToCloseDays} Days` : '30 Days'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Company & Verification Details (Collapsible Card) */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setBuyerModalSections((prev) => ({ ...prev, details: !prev.details }))}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-sm md:text-base font-bold text-gray-900 flex items-center gap-2.5">
                      <FaBriefcase className="text-[#0284c7]" />
                      <span>Company &amp; Verification Details</span>
                    </span>
                    <FaChevronDown
                      className={`text-gray-400 text-xs transition-transform duration-200 ${buyerModalSections.details ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {buyerModalSections.details && (
                    <div className="px-4 pb-4 space-y-3">
                      <div className="bg-[#f8fafc] rounded-xl p-4 border border-gray-200/70 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-5 text-xs">
                        {selectedBuyer.companyName && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaBuilding /> Company</p>
                            <p className="font-semibold text-gray-900 text-sm">{selectedBuyer.companyName}</p>
                          </div>
                        )}
                        {selectedBuyer.jobTitle && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaBriefcase /> Job Title</p>
                            <p className="font-semibold text-gray-900 text-sm">{selectedBuyer.jobTitle}</p>
                          </div>
                        )}
                        {selectedBuyer.companyType && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1">Company Type</p>
                            <p className="font-semibold text-gray-900 text-sm">{selectedBuyer.companyType}</p>
                          </div>
                        )}
                        {selectedBuyer.createdAt && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaCalendarAlt /> Profile Create Date</p>
                            <p className="font-semibold text-gray-900 text-sm">
                              {(() => {
                                try {
                                  const d = new Date(selectedBuyer.createdAt);
                                  return isNaN(d.getTime())
                                    ? String(selectedBuyer.createdAt)
                                    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
                                } catch (e) {
                                  return String(selectedBuyer.createdAt);
                                }
                              })()}
                            </p>
                          </div>
                        )}
                        {selectedBuyer.location && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaMapMarkerAlt /> Location</p>
                            <p className="font-semibold text-gray-900 text-sm">{selectedBuyer.location}</p>
                          </div>
                        )}
                        {selectedBuyer.licenseNumber && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaShieldAlt /> License Number</p>
                            <p className="font-semibold text-gray-900 text-sm">{selectedBuyer.licenseNumber}</p>
                          </div>
                        )}
                        {selectedBuyer.websiteUrl && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaGlobe /> Website</p>
                            <a href={selectedBuyer.websiteUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#1f6fb2] hover:text-[#2ec4b6] hover:underline text-sm break-all">{selectedBuyer.websiteUrl}</a>
                          </div>
                        )}
                        {selectedBuyer.linkedinUrl && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaLink /> LinkedIn</p>
                            <a href={selectedBuyer.linkedinUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#1f6fb2] hover:text-[#2ec4b6] hover:underline text-sm break-all">{selectedBuyer.linkedinUrl}</a>
                          </div>
                        )}
                        {selectedBuyer.proofOfAuthorityUrl && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaLink /> Proof of Authority</p>
                            <a href={selectedBuyer.proofOfAuthorityUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#1f6fb2] hover:text-[#2ec4b6] hover:underline text-sm break-all">View Document</a>
                          </div>
                        )}
                        {selectedBuyer.additionalDocumentUrl && (
                          <div>
                            <p className="font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1.5"><FaLink /> Additional Document</p>
                            <a href={selectedBuyer.additionalDocumentUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#1f6fb2] hover:text-[#2ec4b6] hover:underline text-sm break-all">View Document</a>
                          </div>
                        )}
                      </div>

                      {selectedBuyer.dealBreakers && (
                        <div>
                          <h4 className="text-xs font-bold text-gray-900 mb-1.5 flex items-center gap-1.5">
                            <FaShieldAlt className="text-[#1f6fb2]" /> Deal Breakers
                          </h4>
                          <p className="text-xs text-gray-700 leading-relaxed bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 font-medium">
                            {selectedBuyer.dealBreakers}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 4. Connect with Buyer Card + Send Interest CTA */}
                <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs p-4 space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#e6fbf2] text-[#008f70] flex items-center justify-center shrink-0">
                      <FaCheckCircle className="text-xl text-[#008f70]" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-gray-900">
                        {sentInterests.includes(selectedBuyer.id || selectedBuyer.name)
                          ? 'Interest Already Sent'
                          : 'Connect with Buyer'}
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                        {sentInterests.includes(selectedBuyer.id || selectedBuyer.name)
                          ? 'You have already expressed interest in this buyer. Check your inbox for responses.'
                          : 'Share your opportunity teaser directly with this verified buyer.'}
                      </p>
                    </div>
                  </div>

                  {sentInterests.includes(selectedBuyer.id || selectedBuyer.name) ? (
                    <button disabled className="w-full text-sm font-bold text-gray-400 cursor-not-allowed flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-100 rounded-xl border border-gray-200">
                      <FaCheckCircle className="text-green-500 text-base" /> Interest Sent
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={verificationStatus !== 'verified'}
                      onClick={() => {
                        const buyerId = selectedBuyer.id || selectedBuyer.name;
                        const nextInterests = sentInterests.includes(buyerId) ? sentInterests : [...sentInterests, buyerId];
                        setSentInterests(nextInterests);

                        try {
                          const uid = localStorage.getItem('userId') || 'default';
                          localStorage.setItem(`sent_interests_${uid}`, JSON.stringify(nextInterests));
                          const prevBuyers = JSON.parse(localStorage.getItem(`sent_interest_buyers_${uid}`) || '[]');
                          const exists = Array.isArray(prevBuyers) && prevBuyers.some((b) => (b.id || b.name) === buyerId);
                          const nextBuyers = exists
                            ? prevBuyers
                            : [...(Array.isArray(prevBuyers) ? prevBuyers : []), { ...selectedBuyer, sentAt: new Date().toISOString() }];
                          localStorage.setItem(`sent_interest_buyers_${uid}`, JSON.stringify(nextBuyers));
                          window.dispatchEvent(new Event('sent-interests-updated'));
                        } catch (e) {}

                        const sellerId = localStorage.getItem('userId') || '11111111-1111-1111-1111-111111111111';
                        const sellerName = localStorage.getItem('userName') || 'bala kumar';

                        const messagePayload = {
                          type: 'teaser_shared',
                          text: `${sellerName} has shared a Teaser with you. Are you interested in exploring this opportunity?`,
                          teaserDetails: {
                            industry: "Technology / SaaS",
                            revenue: "$1M - $5M ARR",
                            ebitda: "15% Margin",
                            description: "A fast-growing B2B SaaS platform specializing in workflow automation. Seeking strategic investment or buyout."
                          }
                        };

                        fetch('/api/dms/messages', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            senderId: sellerId,
                            senderName: sellerName,
                            senderRole: 'seller',
                            recipientId: buyerId,
                            recipientName: selectedBuyer.name || 'Anonymous Buyer',
                            text: JSON.stringify(messagePayload)
                          })
                        }).catch(err => console.error('Failed to send message:', err));

                        setIsViewMoreModalOpen(false);
                      }}
                      className={`w-full text-sm font-bold text-white px-6 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${verificationStatus !== 'verified'
                        ? 'bg-gray-400 cursor-not-allowed opacity-50'
                        : 'bg-gradient-to-r from-[#0b63e5] via-[#0e8aa3] to-[#00a884] hover:opacity-95 active:scale-[0.99]'
                        }`}
                    >
                      <span>{verificationStatus !== 'verified' ? 'Verification Required' : 'Send Interest'}</span>
                      <FaArrowRight className="text-xs" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Deal Details Modal Card */}
        {isDealModalOpen && selectedDeal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-4 bg-[#0b1120]/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[92vh] border border-gray-100 animate-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="p-4 sm:p-6 md:p-8 bg-gradient-to-r from-gray-50 via-white to-gray-50 border-b border-gray-100 flex items-start justify-between gap-3 sm:gap-4">
                <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#00527c] to-[#008f70] flex items-center justify-center text-white font-bold text-base sm:text-xl shadow-md shrink-0">
                    {selectedDeal.projectName ? selectedDeal.projectName.substring(0, 2).toUpperCase() : 'DE'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="px-2.5 py-0.5 bg-[#008f70]/10 text-[#008f70] text-[10px] font-bold tracking-wider rounded-md uppercase border border-[#008f70]/20">
                        Confidential Opportunity
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
                      {selectedDeal.projectName || 'Confidential Deal'}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2">
                      <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold text-gray-600 bg-white px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-gray-200 shadow-xs">
                        {selectedDeal.sector || selectedDeal.industry || 'Technology / SaaS'}
                      </span>
                      <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold text-gray-600 bg-white px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-gray-200 shadow-xs">
                        {selectedDeal.geography || selectedDeal.headquarters || 'Tamil Nadu, India'}
                      </span>
                      <span className="inline-flex items-center text-[11px] sm:text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-teal-200/60 shadow-xs">
                        {selectedDeal.businessModel || selectedDeal.projectType || 'Majority Acquisition'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsDealModalOpen(false);
                    setIsRequestFormOpen(false);
                  }}
                  className="text-gray-400 hover:text-gray-700 transition-colors p-1.5 sm:p-2 rounded-full hover:bg-gray-100 shrink-0 cursor-pointer"
                  title="Close"
                >
                  <FaTimes className="text-lg sm:text-xl" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-6 md:p-8 overflow-y-auto space-y-5 sm:space-y-8 flex-1">
                {/* If in Request Form View */}
                {isRequestFormOpen ? (
                  <div className="bg-gray-50/70 border border-gray-200 rounded-2xl p-6 md:p-8 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Request Access to {selectedDeal.projectName}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Provide your information to request access to confidential deal documents.</p>
                      </div>
                      <button
                        onClick={() => setIsRequestFormOpen(false)}
                        className="text-xs font-bold text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                      >
                        ← Back to Overview
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Full Name *</label>
                        <input
                          type="text"
                          value={dealRequestForm.fullName}
                          onChange={(e) => setDealRequestForm({ ...dealRequestForm, fullName: e.target.value })}
                          placeholder="e.g. Jana Nayagan"
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#008f70] bg-white text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Work Email *</label>
                        <input
                          type="email"
                          value={dealRequestForm.email}
                          onChange={(e) => setDealRequestForm({ ...dealRequestForm, email: e.target.value })}
                          placeholder="e.g. buyer@example.com"
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#008f70] bg-white text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Company *</label>
                        <input
                          type="text"
                          value={dealRequestForm.company}
                          onChange={(e) => setDealRequestForm({ ...dealRequestForm, company: e.target.value })}
                          placeholder="e.g. Apex Strategic Acquisitions"
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#008f70] bg-white text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Investment Range</label>
                        <select
                          value={dealRequestForm.investmentRange}
                          onChange={(e) => setDealRequestForm({ ...dealRequestForm, investmentRange: e.target.value })}
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#008f70] bg-white text-gray-900 cursor-pointer"
                        >
                          <option>$1M - $5M</option>
                          <option>$5M - $20M</option>
                          <option>$20M - $50M</option>
                          <option>$50M+</option>
                        </select>
                      </div>

                      {/* Headquarters (from buyer_profile) */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Headquarters</label>
                          <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/50">Buyer Profile</span>
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={dealRequestForm.headquarters || 'Not specified'}
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm bg-gray-50 text-gray-700 cursor-not-allowed select-none font-medium"
                        />
                      </div>

                      {/* Founded Date (from buyer_profile) */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Founded Date</label>
                          <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/50">Buyer Profile</span>
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={dealRequestForm.foundedDate || 'Not specified'}
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm bg-gray-50 text-gray-700 cursor-not-allowed select-none font-medium"
                        />
                      </div>

                      {/* Team Size (from buyer_profile) */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Team Size</label>
                          <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/50">Buyer Profile</span>
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={dealRequestForm.teamSize || 'Not specified'}
                          className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm bg-gray-50 text-gray-700 cursor-not-allowed select-none font-medium"
                        />
                      </div>

                      {/* Time to Close (Number input with default 'Days' beside it) */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Time to Close *
                        </label>
                        <div className="flex rounded-lg border border-gray-200 overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#008f70] focus-within:border-[#008f70]">
                          <input
                            type="number"
                            min="1"
                            value={dealRequestForm.timeToClose}
                            onChange={(e) => setDealRequestForm({ ...dealRequestForm, timeToClose: e.target.value })}
                            placeholder="30"
                            className="flex-1 px-3.5 py-2.5 text-sm outline-none text-gray-900 bg-transparent"
                          />
                          <span className="bg-gray-100 text-gray-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-l border-gray-200 flex items-center select-none">
                            Days
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Company Description (from buyer_profile) */}
                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Company Description</label>
                        <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/50">Buyer Profile</span>
                      </div>
                      <div className="w-full border border-gray-200 rounded-lg p-3.5 text-sm bg-gray-50 text-gray-700 leading-relaxed min-h-[50px] font-medium">
                        {dealRequestForm.companyDescription || 'No description provided in buyer profile.'}
                      </div>
                    </div>

                    {/* Deal Breakers (from buyer_profile) */}
                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Deal Breakers</label>
                        <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/50">Buyer Profile</span>
                      </div>
                      <div className="w-full border border-gray-200 rounded-lg p-3.5 text-sm bg-gray-50 text-gray-700 leading-relaxed min-h-[50px] font-medium">
                        {dealRequestForm.dealBreakers || 'None specified in buyer profile.'}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Message / Mandate</label>
                      <textarea
                        rows="3"
                        value={dealRequestForm.message}
                        onChange={(e) => setDealRequestForm({ ...dealRequestForm, message: e.target.value })}
                        placeholder="Briefly state your strategic fit, interest, and timeline..."
                        className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#008f70] bg-white text-gray-900 resize-none"
                      ></textarea>
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsRequestFormOpen(false)}
                        className="px-5 py-2.5 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isSubmittingProposal}
                        onClick={handleDealRequestSubmit}
                        className="px-6 py-2.5 bg-[#008f70] hover:bg-[#007058] text-white text-xs font-bold rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                      >
                        {isSubmittingProposal ? "Submitting..." : "Submit Access Request"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Company Overview */}
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <FaBuilding className="text-[#008f70]" /> Company Overview
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                        {selectedDeal.overview || selectedDeal.businessSummary || selectedDeal.projectDescription || selectedDeal.name || 'A comprehensive M&A and investment platform designed to connect business owners, buyers, investors, private equity firms, and corporate acquirers.'}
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
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">Revenue</p>
                            <p className="text-sm sm:text-lg font-bold text-gray-900 truncate">{selectedDeal.revenue || '₹5 Cr'}</p>
                          </div>
                        </div>
                        <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                          <div className="sm:hidden w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                            <BarChart3 className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">EBITDA</p>
                            <p className="text-sm sm:text-lg font-bold text-gray-900 leading-tight">{selectedDeal.ebitda || selectedDeal.ebitdaBand || '₹1.2 Cr'}</p>
                          </div>
                        </div>
                        <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                          <div className="sm:hidden w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                            <Percent className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">EBITDA Margin</p>
                            <p className="text-sm sm:text-lg font-bold text-gray-900">{selectedDeal.profitabilityEbitdaPercent ? `${selectedDeal.profitabilityEbitdaPercent}%` : '24%'}</p>
                          </div>
                        </div>
                        <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block min-w-0">
                          <div className="sm:hidden w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <TrendingUp className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">YoY Growth</p>
                            <p className="text-sm sm:text-lg font-bold text-emerald-600">
                              {selectedDeal.growth ? `+${selectedDeal.growth}% YoY` : (selectedDeal.growthRatePercent ? `+${selectedDeal.growthRatePercent}% YoY` : '+28% YoY')}
                            </p>
                          </div>
                        </div>
                        <div className="bg-[#fcfdfe] sm:bg-gray-50/80 border border-gray-200/80 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:block col-span-2 sm:col-span-1 min-w-0">
                          <div className="sm:hidden w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">Employees</p>
                            <p className="text-sm sm:text-lg font-bold text-gray-900">{selectedDeal.employees || '50-100'}</p>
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
                          <div key={i} className="flex items-center gap-3 p-3 rounded-xl sm:rounded-lg border border-gray-200/80 sm:border-gray-100 bg-white hover:border-gray-200 transition-colors">
                            <div className="w-6 h-6 rounded-md bg-teal-50 text-[#008f70] flex items-center justify-center shrink-0">
                              <FaCheck className="text-xs" />
                            </div>
                            <span className="text-xs font-semibold text-gray-700">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Transaction Overview & Core Details */}
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <FaBriefcase className="text-[#008f70]" /> Transaction & Business Details
                      </h3>
                      <div className="md:bg-gray-50/60 md:rounded-xl md:p-5 md:border md:border-gray-200 grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-y-4 md:gap-x-6 text-xs">
                        <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                          <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Deal Type</p>
                          <p className="font-semibold text-gray-900 break-words">{selectedDeal.businessModel || selectedDeal.projectType || 'Majority Acquisition'}</p>
                        </div>
                        <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                          <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Headquarters</p>
                          <p className="font-semibold text-gray-900 break-words">{selectedDeal.geography || selectedDeal.headquarters || 'Tamil Nadu, India'}</p>
                        </div>
                        <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                          <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Stage</p>
                          <p className="font-semibold text-gray-900">{selectedDeal.stage || 'Due diligence'}</p>
                        </div>
                        <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                          <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Indicative Value</p>
                          <p className="font-semibold text-gray-900">{selectedDeal.revenue || selectedDeal.askingPrice || '₹5 Crore annually'}</p>
                        </div>
                        <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                          <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Industry / Sector</p>
                          <p className="font-semibold text-gray-900 break-words">{selectedDeal.sector || selectedDeal.industry || 'Technology / SaaS'}</p>
                        </div>
                        <div className="bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                          <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Year Founded</p>
                          <p className="font-semibold text-gray-900">{selectedDeal.yearFounded || '2021'}</p>
                        </div>
                        {selectedDeal.legalStructure && (
                          <div className="col-span-2 md:col-span-1 bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                            <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Legal Structure</p>
                            <p className="font-semibold text-gray-900 break-words">{selectedDeal.legalStructure}</p>
                          </div>
                        )}
                        {selectedDeal.reasonForSale && (
                          <div className="col-span-2 bg-[#fcfdfe] md:bg-transparent border border-gray-200/80 md:border-0 rounded-xl p-3 md:p-0 min-w-0">
                            <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Reason for Sale</p>
                            <p className="font-semibold text-gray-900 leading-relaxed">{selectedDeal.reasonForSale}</p>
                          </div>
                        )}
                      </div>
                    </div>

                  </>
                )}
              </div>

              {/* Full-Width Access Status Banner at Modal Bottom */}
              {(() => {
                const proposal = buyerProposals.find(p => p.projectId === selectedDeal.projectId);
                if (proposal?.status === 'approved') {
                  return (
                    <div className="w-full bg-emerald-50 border-t border-emerald-200 p-5 md:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shrink-0">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                          <FaCheckCircle className="text-xl" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-emerald-900 uppercase tracking-wider">Access Approved</h4>
                          <p className="text-xs text-emerald-700 mt-0.5">You have full authorization to view confidential data room documents for this deal.</p>
                        </div>
                      </div>
                      <button
                        onClick={() => router.push(`/dms/deal?projectId=${selectedDeal.projectId}&projectName=${encodeURIComponent(selectedDeal.projectName)}`)}
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm shrink-0 flex items-center gap-2 cursor-pointer"
                      >
                        Open Data Room <FaArrowRight />
                      </button>
                    </div>
                  );
                } else if (proposal?.status === 'pending') {
                  return (
                    <div className="w-full bg-amber-50 border-t border-amber-200 p-5 md:px-8 flex items-center gap-3.5 shrink-0">
                      <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <FaRegClock className="text-xl" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-amber-900 uppercase tracking-wider">Access Request Pending</h4>
                        <p className="text-xs text-amber-700 mt-0.5">Your access request has been sent to the deal owner. You will be notified once reviewed.</p>
                      </div>
                    </div>
                  );
                } else {
                  return (
                    <div className="w-full bg-[#0b1120] text-white px-4 py-3.5 sm:p-5 md:px-8 flex items-center justify-between gap-3 sm:gap-4 border-t border-gray-800 shrink-0">
                      <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gray-800 text-teal-400 flex items-center justify-center shrink-0 border border-gray-700">
                          <FaLock className="text-base sm:text-lg" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-gray-100 uppercase tracking-wider leading-tight">Identity Protected Deal</h4>
                          <p className="hidden md:block text-xs text-gray-400 mt-0.5 leading-snug">Confidential data room access is reserved for verified and approved buyers.</p>
                        </div>
                      </div>
                      {!isRequestFormOpen && (
                        <button
                          disabled={verificationStatus !== 'verified'}
                          onClick={() => {
                            loadUserProfile();
                            const currentCompany = localStorage.getItem('companyName') || profileData.companyName || '';
                            if (currentCompany) {
                              setDealRequestForm(prev => ({ ...prev, company: prev.company || currentCompany }));
                            }
                            setIsRequestFormOpen(true);
                          }}
                          className={`px-4 sm:px-6 py-2.5 sm:py-3 text-xs font-bold rounded-xl sm:rounded-lg transition-colors shrink-0 shadow-sm whitespace-nowrap cursor-pointer ${
                            verificationStatus !== 'verified'
                              ? 'bg-gray-700 text-gray-400 cursor-not-allowed opacity-60'
                              : 'bg-[#00a870] hover:bg-[#008f70] text-white'
                          }`}
                        >
                          {verificationStatus !== 'verified' ? 'Verification Required' : 'Request Access'}
                        </button>
                      )}
                    </div>
                  );
                }
              })()}

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
