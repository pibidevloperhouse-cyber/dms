"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaSearch, FaCheck, FaShieldAlt, FaLink, FaArrowRight, FaLock, FaBriefcase, FaPowerOff, FaEllipsisV, FaMapMarkerAlt, FaRegBookmark, FaFilter, FaChevronDown, FaRedoAlt, FaThLarge, FaUser, FaUserCircle, FaSignOutAlt, FaRegBell, FaBell, FaHandshake, FaEnvelope, FaBuilding, FaPhone, FaGlobe, FaEdit, FaCheckCircle, FaTimes, FaChartLine, FaFolderOpen, FaRegClock, FaPlus, FaDatabase, FaCog, FaCalendarAlt } from "react-icons/fa";

export default function ProfilePage() {
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [showCompanyDetails, setShowCompanyDetails] = useState(true);
  const [userCompanyName, setUserCompanyName] = useState('');
  const [userIndustry, setUserIndustry] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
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
  const [workspaces, setWorkspaces] = useState([]);
  const [vdrRole, setVdrRole] = useState('external_user');
  const [verificationStatus, setVerificationStatus] = useState('unverified');
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);

    // Check for incoming tab navigation
    const savedTab = sessionStorage.getItem('marketplaceTab');
    if (savedTab) {
      setActiveTab(savedTab);
      sessionStorage.removeItem('marketplaceTab');
    }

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
    setUserName(localStorage.getItem('userName') || 'bala kumar');
    setUserEmail(localStorage.getItem('userEmail') || 'Not provided');
    setVerificationStatus(localStorage.getItem('verificationStatus') || 'unverified');

    // Fetch active data from the database
    const fetchData = async () => {
      try {
        const res = await fetch('/api/dms/marketplace');
        if (res.ok) {
          const data = await res.json();
          setOpportunities(data.teasers || []);
          setBuyerProfiles(data.buyers || []);
        }
        
        // Fetch specific user profile for email
        const userId = localStorage.getItem('userId');
        if (userId) {
          const userRes = await fetch(`/api/user/profile?userId=${userId}`);
          if (userRes.ok) {
            const userData = await userRes.json();
            if (userData.data) {
              if (userData.data.email) setUserEmail(userData.data.email);
              if (userData.data.phoneNumber) setUserPhone(userData.data.phoneNumber);
              if (userData.data.companyName) setUserCompanyName(userData.data.companyName);
              if (userData.data.companyType) setUserIndustry(userData.data.companyType);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch marketplace deals:", err);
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



  return (
    <div className="w-full">



      {/* Main Content Area */}
      <div className="w-full">





        {/* Hero Section */}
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

        {/* Logged-in Overview View */}
        {userRole && activeTab === 'overview' && (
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
        {userRole && activeTab === 'marketplace' && (
          <div className="pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  Explore <span className="text-transparent bg-clip-text bg-teal-600">Opportunities</span>
                </h1>
                <p className="text-gray-500 text-sm md:text-base">Discover premium, vetted acquisition targets. Filter by your exact mandate and request access to anonymous teasers.</p>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold text-gray-700 bg-white px-5 py-2.5 rounded-full shadow-sm border border-gray-200/60">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </span>
                {opportunities.length} active matching deals
              </div>
            </div>

            {/* Filters Area Box 1 */}
            <div className="bg-white rounded-xl p-5 shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-gray-200 mb-4 flex flex-col md:flex-row gap-4 w-full items-end">
              <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Industry */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Industry</label>
                  <div className="relative">
                    <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                      <option>All Industries</option>
                      <option>Technology</option>
                      <option>Healthcare</option>
                      <option>Industrials</option>
                    </select>
                    <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Location</label>
                  <div className="relative">
                    <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                      <option>All Locations</option>
                      <option>North America</option>
                      <option>Europe</option>
                      <option>Asia</option>
                    </select>
                    <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
                  </div>
                </div>

                {/* Deal Type */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Deal Type</label>
                  <div className="relative">
                    <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3.5 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                      <option>All Deal Types</option>
                      <option>Majority Acquisition</option>
                      <option>Minority Investment</option>
                    </select>
                    <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
                  </div>
                </div>
              </div>

              <button className="flex-shrink-0 flex items-center justify-center gap-2 px-6 py-3.5 bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-bold text-gray-500 uppercase tracking-widest transition-colors h-[48px]">
                <FaRedoAlt className="w-[10px] h-[10px]" /> Reset
              </button>
            </div>

            {/* Search Area Box 2 */}
            <div className="bg-white rounded-xl p-2.5 shadow-[0_4px_20px_rgb(0,0,0,0.02)] border border-gray-200 mb-10 flex flex-col md:flex-row items-center gap-2">
              <div className="relative flex-1 w-full pl-2">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by industry, keyword, or business model..."
                  className="w-full pl-10 pr-4 py-3 bg-transparent border-none text-[14px] text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
                />
              </div>

              <div className="hidden md:block w-[1px] h-8 bg-gray-200 mx-1"></div>

              <div className="relative w-full md:w-[240px] shrink-0">
                <select className="w-full appearance-none bg-[#f8fafc] hover:bg-gray-50 border border-gray-200 rounded-lg py-3 pl-5 pr-10 text-[13px] font-bold text-gray-800 focus:outline-none transition-colors cursor-pointer">
                  <option>Sort by: Newest First</option>
                  <option>Sort by: Revenue (High to Low)</option>
                  <option>Sort by: EBITDA (High to Low)</option>
                </select>
                <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-[10px] pointer-events-none" />
              </div>
            </div>

            {/* Main Content Grid (Full width) */}
            <div className="w-full">
              {userRole === 'seller' ? (
                /* Buyer Profiles Area */
                <div className="w-full">
                  {buyerProfiles.length === 0 ? (
                    <div className="w-full min-h-[400px] flex flex-col items-center justify-center text-gray-400 bg-white border border-gray-100 rounded-3xl shadow-sm p-8">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <FaUser className="text-3xl text-gray-300" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">No buyers found</h3>
                      <p className="text-gray-500 text-sm max-w-md text-center">Try adjusting your filters or search terms to find more buyers matching your criteria.</p>
                      <button className="mt-6 px-6 py-2.5 bg-[#008f70] hover:bg-[#00755d] text-white text-sm font-bold rounded-full transition-colors shadow-sm">
                        Clear all filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {buyerProfiles.map((buyer, idx) => (
                        <div key={idx} className="bg-white border border-gray-200 flex flex-col group relative overflow-hidden transition-all duration-300 h-full rounded-xl hover:shadow-[0_4px_25px_rgb(0,0,0,0.04)] hover:-translate-y-1">
                          <div className="p-5 flex flex-col h-full">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex gap-3 items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm bg-[#008f70]`}>
                                  {buyer.name ? buyer.name.substring(0, 2).toUpperCase() : 'B'}
                                </div>
                                <div>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{buyer.investorType || 'Investor'}</p>
                                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                                    {buyer.name || 'Anonymous Buyer'}
                                  </h3>
                                </div>
                              </div>
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              <span className="inline-flex items-center text-[11px] text-gray-600 bg-white px-2.5 py-1 rounded-full font-medium border border-gray-200">
                                {buyer.companyType || 'Corporate'}
                              </span>
                            </div>

                            {/* Description */}
                            <p className="text-[13px] text-gray-500 mb-6 line-clamp-2">
                              {buyer.jobTitle ? `${buyer.jobTitle} at ${buyer.companyName || 'a leading firm'}.` : 'Seeking strategic acquisitions.'}
                            </p>

                            {/* Divider */}
                            <div className="h-px bg-gray-100 w-full mb-4 mt-auto"></div>

                            {/* Footer */}
                            <div className="flex justify-between items-center">
                              <div className="flex items-center text-[11px] text-gray-500 gap-1.5 font-medium">
                                <span className="w-3 h-3 border border-gray-400 rounded-full inline-block"></span> Active Mandate
                              </div>
                              {sentInterests.includes(buyer.id || idx) ? (
                                <button disabled className="text-[13px] font-bold text-gray-400 cursor-not-allowed flex items-center gap-1.5">
                                  <FaCheckCircle className="text-green-500" /> Interest Sent
                                </button>
                              ) : (
                                <button
                                  onClick={() => setSentInterests([...sentInterests, buyer.id || idx])}
                                  className="text-[13px] font-bold text-white bg-[#008f70] hover:bg-[#007058] px-4 py-2 rounded-full transition-colors flex items-center gap-1.5 shadow-sm shadow-teal-900/10"
                                >
                                  Send Interest
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Projects Area (For Buyers) */
                <div className="w-full">
                  {opportunities.length === 0 ? (
                    <div className="w-full min-h-[400px] flex flex-col items-center justify-center text-gray-400 bg-white border border-gray-100 rounded-3xl shadow-sm p-8">
                      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <FaSearch className="text-3xl text-gray-300" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">No opportunities found</h3>
                      <p className="text-gray-500 text-sm max-w-md text-center">Try adjusting your filters or search terms to find more deals matching your criteria.</p>
                      <button className="mt-6 px-6 py-2.5 bg-[#008f70] hover:bg-[#00755d] text-white text-sm font-bold rounded-full transition-colors shadow-sm">
                        Clear all filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {opportunities.map((opp, idx) => (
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
                              <button className="text-gray-400 hover:text-gray-600 transition-colors">
                                <FaRegBookmark className="text-lg" />
                              </button>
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
                              <Link href={`/dms/teaser?project=${encodeURIComponent(opp.projectName || 'Teaser')}&projectId=${opp.projectId || '1'}`} className="text-[13px] font-bold text-[#008f70] hover:text-[#007058]">
                                View deal
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Logged-in Profile View */}
        {userRole && activeTab === 'profile' && (
          <div className="relative pt-5 md:pt-8 px-4 md:px-8 lg:px-12 max-w-[1500px] w-full mx-auto pb-20 overflow-hidden">
            {/* Subtle top mint wave backdrop */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#eaf7f4]/80 via-[#f3fbf9]/50 to-transparent -z-10" />

            {/* Profile Header */}
            <div className="flex items-start justify-between gap-3 mb-5 md:mb-8">
              <div className="space-y-1 min-w-0">
                <h1 className="text-[22px] md:text-3xl font-extrabold tracking-tight text-gray-900">
                  Your Profile
                </h1>
                {/* <p className="text-gray-500 text-[11px] sm:text-sm md:text-base leading-snug md:leading-relaxed">
                  Manage your personal information, company details, and preferences.
                </p> */}
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="shrink-0 flex items-center gap-1.5 sm:gap-2 bg-[#008f70] hover:bg-[#007058] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors shadow-sm cursor-pointer mt-0.5"
              >
                <FaEdit />
                <span>Edit Profile</span>
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 md:gap-8">
              {/* Left Column: User Summary Card */}
              <div className="lg:w-1/3">
                <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-gray-200/80 overflow-hidden lg:sticky lg:top-[96px]">
                  {/* Cover Photo Area */}
                  <div className="h-[72px] md:h-24 bg-gradient-to-r from-[#00c49a] via-[#009677] to-[#00634e] w-full relative"></div>

                  {/* Profile Info */}
                  <div className="px-4 sm:px-6 pb-5 pt-0 relative flex flex-col items-center text-center">
                    <div className="w-[88px] h-[88px] md:w-32 md:h-32 bg-white rounded-full p-1.5 -mt-11 md:-mt-16 mb-2.5 md:mb-4 shadow-md relative z-10 flex items-center justify-center">
                      <div className="w-full h-full bg-[#f1f5f7] rounded-full flex items-center justify-center text-[#006e58] font-extrabold text-3xl md:text-5xl tracking-tight">
                        {userName ? userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'VP'}
                      </div>
                      {verificationStatus === 'verified' ? (
                        <div className="absolute -bottom-0.5 -right-0.5 w-8 h-8 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center shadow-sm overflow-hidden border border-gray-100">
                          <img src="/verified-badge-green.png" alt="Verified" className="w-[115%] h-[115%] object-cover mix-blend-multiply" />
                        </div>
                      ) : (
                        <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                      )}
                    </div>

                    <h2 className="text-lg md:text-xl font-extrabold text-gray-900">{userName || 'Vairajothi P.'}</h2>
                    <p className="text-xs sm:text-sm font-semibold text-[#008f70] mb-4 capitalize">
                      {userRole === 'admin' ? 'Super Admin' : (userRole || 'Buyer')} at {userCompanyName || 'PiBi Tech'}
                    </p>

                    {/* Contact Info: stacked one by one */}
                    <div className="w-full flex flex-col items-start gap-2.5 md:gap-3 text-xs sm:text-sm text-gray-600 text-left border-t border-gray-100 pt-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FaEnvelope className="text-gray-400 w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                        <span className="break-all">{userEmail}</span>
                      </div>
                      <div className="flex items-center gap-3 min-w-0">
                        <FaPhone className="text-gray-400 w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                        <span>{userPhone || 'Null'}</span>
                      </div>
                      <div className="flex items-center gap-3 min-w-0">
                        <FaMapMarkerAlt className="text-gray-400 w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
                        <span>Null</span>
                      </div>
                    </div>

                    {/* Member Since Pill Row */}
                    <div className="w-full mt-4 bg-[#f4f7f9] px-3.5 py-2.5 rounded-xl border border-gray-200/60 flex justify-between items-center text-xs text-gray-600 font-semibold">
                      <span className="flex items-center gap-2 text-gray-500">
                        <FaCalendarAlt className="text-gray-400" />
                        <span>Member since</span>
                      </span>
                      <span className="text-gray-800">Sep 2026</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Detailed Sections */}
              <div className="lg:w-2/3 flex flex-col gap-4 md:gap-6">

                {/* Company Details */}
                <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-gray-200/80 p-4 sm:p-5 md:p-8">
                  <button
                    type="button"
                    onClick={() => setShowCompanyDetails((v) => !v)}
                    className="w-full flex items-center justify-between text-left cursor-pointer md:cursor-default"
                  >
                    <h3 className="text-[15px] md:text-lg font-bold text-gray-900 flex items-center gap-2">
                      <FaBuilding className="text-[#008f70]" /> Company Details
                    </h3>
                    <FaChevronDown className={`md:hidden text-gray-500 text-xs transition-transform ${showCompanyDetails ? 'rotate-180' : ''}`} />
                  </button>

                  {showCompanyDetails && (
                    <div className="mt-4 md:mt-6 rounded-xl border border-gray-100 bg-[#f8fafc]/80 overflow-hidden grid grid-cols-2">
                      <div className="p-3.5 md:p-5 border-b border-r border-gray-100 min-w-0">
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Company Name</p>
                        <p className="font-bold text-gray-900 text-xs sm:text-sm break-words">{userCompanyName || profileData.companyName}</p>
                      </div>
                      <div className="p-3.5 md:p-5 border-b border-gray-100 min-w-0">
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Industry</p>
                        <p className="font-bold text-gray-900 text-xs sm:text-sm break-words">{userIndustry || profileData.industry}</p>
                      </div>
                      <div className="p-3.5 md:p-5 border-r border-gray-100 min-w-0">
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Website</p>
                        <a href="#" className="font-semibold text-[#008f70] hover:text-[#007058] text-xs sm:text-sm flex items-center gap-1.5 break-all">
                          <FaGlobe className="shrink-0" /> <span>{profileData.website}</span>
                        </a>
                      </div>
                      <div className="p-3.5 md:p-5 min-w-0">
                        <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Company Size</p>
                        <p className="font-bold text-gray-900 text-xs sm:text-sm break-words">{profileData.size}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Investment / Acquisition Mandate */}
                <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-gray-200/80 p-4 sm:p-5 md:p-8">
                  <div className="flex justify-between items-center mb-3.5 md:mb-6">
                    <h3 className="text-[15px] md:text-lg font-bold text-gray-900 flex items-center gap-2">
                      <FaBriefcase className="text-[#008f70]" /> Investment Mandate
                    </h3>
                    <span className="bg-[#e6fbf2] text-[#008f70] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">Active</span>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-600 mb-4 md:mb-6 leading-relaxed">
                    {profileData.mandate}
                  </p>

                  <div className="grid grid-cols-2 gap-3 md:gap-5">
                    <div className="bg-[#f8fafc] p-3.5 md:p-4 rounded-xl border border-gray-100 min-w-0">
                      <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Target Sectors</p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-white border border-gray-200 text-gray-700 text-[11px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-medium">SaaS</span>
                        <span className="bg-white border border-gray-200 text-gray-700 text-[11px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-medium">FinTech</span>
                        <span className="bg-white border border-gray-200 text-gray-700 text-[11px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-medium">AI/ML</span>
                      </div>
                    </div>

                    <div className="bg-[#f8fafc] p-3.5 md:p-4 rounded-xl border border-gray-100 min-w-0">
                      <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Revenue Range</p>
                      <p className="font-extrabold text-gray-900 text-xs sm:text-sm">$5M &ndash; $50M ARR</p>
                    </div>

                    <div className="bg-[#f8fafc] p-3.5 md:p-4 rounded-xl border border-gray-100 min-w-0">
                      <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Geographies</p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-white border border-gray-200 text-gray-700 text-[11px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-medium">North America</span>
                        <span className="bg-white border border-gray-200 text-gray-700 text-[11px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-medium">Europe (UK/DACH)</span>
                      </div>
                    </div>

                    <div className="bg-[#f8fafc] p-3.5 md:p-4 rounded-xl border border-gray-100 min-w-0">
                      <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Deal Types</p>
                      <p className="font-bold text-gray-900 text-xs sm:text-sm">Majority Buyout, Growth Equity</p>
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
      </div>
    </div>
  );
}
