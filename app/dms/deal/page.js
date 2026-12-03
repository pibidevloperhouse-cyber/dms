"use client";

import MobileNavigation from "@/components/MobileNavigation";
import { useState, useEffect, Suspense } from "react";
import { FaPowerOff, FaCog, FaDatabase, FaPlus, FaEllipsisV, FaShieldAlt, FaTimes, FaSave, FaArrowLeft, FaBell, FaCheck, FaFolder, FaFileInvoiceDollar, FaTrash, FaBuilding, FaMapMarkerAlt, FaUser, FaEnvelope, FaFileAlt, FaSlidersH, FaCommentDots, FaLock, FaClock, FaSpinner, FaExternalLinkAlt, FaCheckCircle, FaExclamationTriangle, FaSearch, FaChevronRight } from "react-icons/fa";
import { HelpCircle, Gavel, ClipboardCheck, Users, MessagesSquare, FileText, Building2, Layers, Filter, Database, XCircle, Lock } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import NDAModal from "../../../components/NDAModal";
import DealBiddingDetails from "@/components/deal/DealBiddingDetails";

function DealDashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get('projectId');
  const projectName = searchParams.get('projectName') || searchParams.get('project') || "Project";

  const [deals, setDeals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isAddDealModalOpen, setIsAddDealModalOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [openProposalDropdownId, setOpenProposalDropdownId] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [newDealName, setNewDealName] = useState("");
  const [newDealDesc, setNewDealDesc] = useState("");
  const [buyersList, setBuyersList] = useState([]);
  const [selectedBuyerId, setSelectedBuyerId] = useState("");
  const [permissionsSearch, setPermissionsSearch] = useState("");
  const [proposalsSearch, setProposalsSearch] = useState("");
  const [proposalsStatusFilter, setProposalsStatusFilter] = useState("all");
  const [showProposalFilter, setShowProposalFilter] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestModalTab, setRequestModalTab] = useState('overview');
  const [activeTab, setActiveTab] = useState('deals');
  const [userRole, setUserRole] = useState('seller');
  const [vdrRole, setVdrRole] = useState('external_user');
  const [viewedProposalTime, setViewedProposalTime] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && projectId) {
      const storedTime = parseInt(localStorage.getItem(`viewed_proposals_timestamp_${projectId}`) || '0', 10);
      setViewedProposalTime(storedTime);
    }
  }, [projectId]);

  const markProposalsAsViewed = () => {
    const now = Date.now();
    setViewedProposalTime(now);
    if (typeof window !== 'undefined' && projectId) {
      try {
        localStorage.setItem(`viewed_proposals_timestamp_${projectId}`, now.toString());
        localStorage.setItem(`viewed_deal_${projectId}`, now.toString());
        window.dispatchEvent(new Event('deal-proposal-submitted'));
      } catch (e) {}
    }
  };

  useEffect(() => {
    if (activeTab === 'proposals') {
      markProposalsAsViewed();
    }
  }, [activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (projectId) {
      sessionStorage.setItem(`deal_activeTab_${projectId}`, tab);
      if (tab === 'proposals') {
        markProposalsAsViewed();
      }
    }
  };

  const handleSelectRequest = (req) => {
    setSelectedRequest(req);
    markProposalsAsViewed();
  };

  const pendingProposalsCount = requests.filter(r => (r.status || '').toLowerCase() === 'pending').length;
  const unviewedCount = pendingProposalsCount;

  const formatFoundedDate = (val) => {
    if (!val) return 'Not provided';
    if (/^\d{4}$/.test(String(val).trim())) return String(val);
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return String(val);
      const day = String(d.getDate()).padStart(2, '0');
      const month = d.toLocaleDateString('en-GB', { month: 'short' });
      const year = d.getFullYear();
      return `${day} ${month} ${year}`;
    } catch (e) {
      return String(val);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'BK';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // NDA Modal State
  const [showNDAModal, setShowNDAModal] = useState(false);
  const [ndaTarget, setNdaTarget] = useState(null);

  // Stage Block Modal State
  const [stageBlockModal, setStageBlockModal] = useState({ isOpen: false, dealName: '' });

  // Storage & Vault Modals
  const VAULT_STORAGE_PLANS = [
    {
      id: 'free',
      name: 'Free Trial Vault',
      storageLimitMb: 1024,
      storageDisplay: '1 GB',
      price: '$0',
      period: '/trial',
      maxUsers: 5,
      description: 'Trial data room for initial evaluation',
      features: ['1 GB Secure Encrypted Storage', 'Up to 5 Users', 'Standard NDA Tracking', 'Standard Support'],
      tag: 'Trial'
    },
    {
      id: 'pro',
      name: 'Pro Deal Vault',
      storageLimitMb: 51200,
      storageDisplay: '50 GB',
      price: '$299',
      period: '/month',
      maxUsers: 25,
      description: 'For active M&A deal rooms with multiple bidders',
      features: ['50 GB High-Speed Vault', 'Up to 25 Users', 'Dynamic Watermark & NDA Tracking', 'Priority Support', 'Full Compliance Audit'],
      isPopular: true,
      tag: 'Recommended'
    },
    {
      id: 'enterprise',
      name: 'Enterprise VDR Vault',
      storageLimitMb: 1048576,
      storageDisplay: '1 TB',
      price: '$999',
      period: '/month',
      maxUsers: 'Unlimited',
      description: 'Institutional control and maximum security',
      features: ['1 TB Encrypted Storage', 'Unlimited Users', 'Granular Permissions & Redaction', '24/7 Dedicated Account Manager'],
      tag: 'Enterprise'
    }
  ];

  const [storageModal, setStorageModal] = useState({ isOpen: false, proposal: null });
  const [selectedPlanId, setSelectedPlanId] = useState('pro');
  const [isSubmittingVaultRequest, setIsSubmittingVaultRequest] = useState(false);
  const [pendingVaultModal, setPendingVaultModal] = useState({ isOpen: false, deal: null, isBuyer: false });
  const [vaultSuccessModal, setVaultSuccessModal] = useState({
    isOpen: false,
    planName: '',
    storageDisplay: '',
    dealName: '',
    buyerCompany: '',
    error: ''
  });

  // Features Modal State
  const [isManageFeaturesModalOpen, setIsManageFeaturesModalOpen] = useState(false);
  const [featureDeal, setFeatureDeal] = useState(null);
  const [featuresForm, setFeaturesForm] = useState({
    featureQa: false,
    featureBidding: false,
    featureTasks: false,
  });

  const [selectedDealForPermissions, setSelectedDealForPermissions] = useState(null);

  // Deal form state
  const [formData, setFormData] = useState({
    name: "",
    dealType: "Majority Acquisition",
    geography: "North America",
    sector: "B2B SaaS",
    revenue: "TBD",
    ebitda: "TBD",
    growth: "--",
    employees: "--",
    overview: "A profitable mid-market company...",
    overview: "A profitable mid-market company...",
    askingPrice: "Available upon qualified access",
  });
  const [isTeaserPublished, setIsTeaserPublished] = useState(false);

  useEffect(() => {
    const roleItem = localStorage.getItem('userRole');
    const vdrRoleItem = localStorage.getItem('vdrRole') || 'external_user';
    if (!roleItem) {
      router.push('/dms/login');
      return;
    }
    const role = roleItem.toLowerCase();
    setUserRole(role);
    setVdrRole(vdrRoleItem);

    if (!projectId) return;

    const savedTab = sessionStorage.getItem(`deal_activeTab_${projectId}`);
    if (savedTab && savedTab !== 'teaser') {
      setActiveTab(savedTab);
    } else {
      setActiveTab('deals');
    }

    const userId = localStorage.getItem('userId');
    let url = `/api/dms/deals?projectId=${projectId}&userId=${userId}&role=${vdrRoleItem}`;
    if ((role === 'buyer' || role.includes('guest')) && userId) {
      url += `&buyerId=${userId}`;
    }

    // Fetch Deals
    fetch(url)
      .then(res => res.json())
      .then(data => {
        const dealList = data.deals || [];
        setDeals(dealList);
        if (role === 'buyer') {
          const buyerDeal = dealList[0];
          if (buyerDeal) {
            try {
              localStorage.setItem('active_deal_id', buyerDeal.id);
              localStorage.setItem('active_deal_name', buyerDeal.name || projectName || 'Deal');
              localStorage.setItem('active_workspace_id', buyerDeal.id);
              const raw = localStorage.getItem('vdr_session');
              if (raw) {
                const s = JSON.parse(raw);
                s.active_workspace_id = buyerDeal.id;
                s.active_deal_id = buyerDeal.id;
                s.active_deal_name = buyerDeal.name || projectName || 'Deal';
                localStorage.setItem('vdr_session', JSON.stringify(s));
              }
            } catch (e) {}

            if (buyerDeal.ndaStatus !== 'signed') {
              setNdaTarget({
                proposalId: buyerDeal.proposalId,
                dealId: buyerDeal.id,
                projectId: projectId,
                projectName: projectName,
                dealName: buyerDeal.name || projectName
              });
              setShowNDAModal(true);
            }
          }
        }
      })
      .catch(console.error);

    // Fetch Buyers for Deal Creation dropdown (not needed for buyers)
    if (role !== 'buyer' && !role.includes('guest')) {
      fetch('/api/dms/buyers')
        .then(res => res.json())
        .then(data => setBuyersList(data.buyers || []))
        .catch(console.error);
    }

    // Fetch Proposals
    const fetchProposals = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      fetch(`/api/dms/proposals?projectId=${projectId}`)
        .then(res => res.json())
        .then(data => {
          setRequests(data.proposals || []);
        })
        .catch(console.error);
    };

    fetchProposals();
    const proposalInterval = setInterval(fetchProposals, 15000);
    window.addEventListener('deal-proposal-submitted', fetchProposals);

    // Fetch Teaser
    fetch(`/api/dms/teasers?projectId=${projectId}`)
      .then(res => res.json())
      .then(data => {
        if (data.teaser) {
          setFormData({
            name: data.teaser.dealName || "",
            sector: data.teaser.sector || "",
            geography: data.teaser.geography || "",
            overview: data.teaser.companyOverview || "",
            revenue: data.teaser.revenue || "",
            ebitda: data.teaser.ebitda || "",
            growth: data.teaser.yoyGrowth || "",
            employees: data.teaser.employees || "",
            dealType: "Majority Acquisition",
            askingPrice: "Available upon qualified access"
          });
          setIsTeaserPublished(true);
        } else {
          setIsTeaserPublished(false);
        }
      })
      .catch(console.error);

    return () => {
      clearInterval(proposalInterval);
      window.removeEventListener('deal-proposal-submitted', fetchProposals);
    };
  }, [projectId]);

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    if (!newDealName.trim() || !selectedBuyerId) {
      alert("Please enter a deal name and select a buyer");
      return;
    }

    try {
      const res = await fetch('/api/dms/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          buyerId: selectedBuyerId,
          dealName: newDealName
        })
      });

      if (res.ok) {
        // Refresh Deals
        const dealsRes = await fetch(`/api/dms/deals?projectId=${projectId}`);
        const dealsData = await dealsRes.json();
        setDeals(dealsData.deals || []);

        setIsAddDealModalOpen(false);
        setNewDealName("");
        setNewDealDesc("");
        setSelectedBuyerId("");
      } else {
        alert("Failed to create deal");
      }
    } catch (err) {
      console.error(err);
      alert("Error creating deal");
    }
  };

  const handleAcceptProposalWithStorage = async (proposal, plan) => {
    if (!proposal || !plan) return;
    setIsSubmittingVaultRequest(true);
    try {
      const sellerName = localStorage.getItem('userName') || 'Seller Admin';
      const sellerEmail = localStorage.getItem('userEmail') || 'seller@vdr.com';

      const res = await fetch('/api/dms/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalId: proposal.id,
          action: 'accept',
          projectId,
          projectName,
          storagePlan: plan.name,
          storageLimitMb: plan.storageLimitMb,
          sellerName,
          sellerEmail
        })
      });

      if (res.ok) {
        setRequests(requests.map(r => r.id === proposal.id ? { ...r, status: 'approved' } : r));
        try { window.dispatchEvent(new Event('deal-proposal-submitted')); } catch(e){}

        // Refresh deals
        const dealsRes = await fetch(`/api/dms/deals?projectId=${projectId}`);
        const dealsData = await dealsRes.json();
        setDeals(dealsData.deals || []);

        setStorageModal({ isOpen: false, proposal: null });
        setSelectedRequest(null);
        setVaultSuccessModal({
          isOpen: true,
          planName: plan.name,
          storageDisplay: plan.storageDisplay,
          dealName: `${proposal.company || 'Buyer'} Deal`,
          buyerCompany: proposal.company || proposal.fullName || 'Buyer Organization',
          error: ''
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        setStorageModal({ isOpen: false, proposal: null });
        setVaultSuccessModal({
          isOpen: true,
          planName: plan.name,
          storageDisplay: plan.storageDisplay,
          dealName: `${proposal.company || 'Buyer'} Deal`,
          buyerCompany: proposal.company || proposal.fullName || 'Buyer Organization',
          error: errData.error || "Failed to submit storage vault request"
        });
      }
    } catch (err) {
      console.error(err);
      setStorageModal({ isOpen: false, proposal: null });
      setVaultSuccessModal({
        isOpen: true,
        planName: plan.name,
        storageDisplay: plan.storageDisplay,
        dealName: `${proposal.company || 'Buyer'} Deal`,
        buyerCompany: proposal.company || proposal.fullName || 'Buyer Organization',
        error: err.message || "Error submitting storage vault request"
      });
    } finally {
      setIsSubmittingVaultRequest(false);
    }
  };

  const handleDeleteDeal = async (id) => {
    try {
      const res = await fetch(`/api/dms/deals?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        const updatedDeals = deals.map(deal => deal.id === id ? { ...deal, status: 'trashed' } : deal);
        setDeals(updatedDeals);
        localStorage.setItem(`dms_deals_${projectName}`, JSON.stringify(updatedDeals));
        setOpenDropdownId(null);
      } else {
        alert("Failed to delete deal from server");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting deal");
    }
  };

  const handleSaveDeal = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/dms/teasers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          dealName: formData.name,
          sector: formData.sector,
          geography: formData.geography,
          companyOverview: formData.overview,
          revenue: formData.revenue,
          ebitda: formData.ebitda,
          yoyGrowth: formData.growth,
          employees: formData.employees,
          status: 'Active'
        })
      });
      if (res.ok) {
        alert("Teaser saved successfully and published to marketplace!");
        setIsTeaserPublished(true);
      } else {
        alert("Failed to save teaser");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save teaser");
    }
  };

  const handleInviteBuyer = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setIsInviting(true);
    try {
      const res = await fetch('/api/dms/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, projectId })
      });
      const data = await res.json();
      if (res.ok) {
        setInviteLink(data.inviteLink);
      } else {
        alert(data.error || "Failed to invite buyer");
      }
    } catch (err) {
      console.error(err);
      alert("Error sending invite");
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveTeaser = async () => {
    if (confirm("Are you sure you want to remove this teaser from the marketplace?")) {
      try {
        const res = await fetch(`/api/dms/teasers?projectId=${projectId}`, { method: 'DELETE' });
        if (res.ok) {
          alert("Teaser removed from marketplace");
          setIsTeaserPublished(false);
          // Don't wipe the form data so they can edit and republish if they want
          setFormData({
            ...formData,
            status: 'draft'
          });
        } else {
          alert("Failed to remove teaser from marketplace");
        }
      } catch (err) {
        console.error(err);
        alert("Error removing teaser");
      }
    }
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('companyId');
    localStorage.removeItem('userName');
    router.push('/dms/login');
  };

  const handleSavePermissions = async () => {
    setIsSavingPermissions(true);
    try {
      await Promise.all(
        deals.filter(d => d.status !== 'trashed').map(deal =>
          fetch('/api/dms/deals/features', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              dealId: deal.id,
              featureQa: deal.featureQa,
              featureBidding: deal.featureBidding,
              featureTasks: deal.featureTasks,
              featureGroups: deal.featureGroups,
              featureCommunication: deal.featureCommunication
            })
          })
        )
      );
      alert("Permissions saved successfully! Changes will reflect when the Buyer logs in.");
    } catch (e) {
      console.error(e);
      alert("Failed to save permissions.");
    } finally {
      setIsSavingPermissions(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8F9FA] font-sans overflow-hidden">

      {/* Sidebar */}
      <MobileNavigation label={userRole === 'buyer' || userRole.includes('guest') ? 'Deal View' : 'Deal Setup'}>
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between py-6 z-40 shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        <div>
          <div className="px-6 mb-8 flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">{userRole === 'buyer' || userRole.includes('guest') ? 'Deal View' : 'Deal Setup'}</h2>
          </div>

          <nav className="flex flex-col gap-2 px-4">
            <button
              onClick={() => handleTabChange('deals')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'deals' ? 'bg-[#00c875]/10 text-[#00c875]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <FaDatabase className="text-lg" />
              <span>Deals</span>
            </button>

            {userRole !== 'buyer' && !userRole.includes('guest') && (vdrRole === 'super_admin' || userRole === 'seller') && (
              <button
                onClick={() => handleTabChange('permissions')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'permissions' ? 'bg-[#00c875]/10 text-[#00c875]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                <FaCog className="text-lg" />
                <span>Deal Permissions</span>
              </button>
            )}

            {userRole !== 'buyer' && !userRole.includes('guest') && (vdrRole === 'super_admin' || userRole === 'seller') && (
              <>
                <button
                  onClick={() => handleTabChange('proposals')}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-colors w-full ${activeTab === 'proposals' ? 'bg-[#00c875]/10 text-[#00c875]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
                >
                  <div className="flex items-center gap-3">
                    <FaBell className="text-lg" />
                    <span>Deal Proposal</span>
                  </div>
                  {unviewedCount > 0 && (
                    <span className="w-5 h-5 bg-[#008f70] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-xs">
                      {unviewedCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleTabChange('bidding')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'bidding' ? 'bg-[#00c875]/10 text-[#00c875]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
                >
                  <FaFileInvoiceDollar className="text-lg" />
                  <span>Bidding Details</span>
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="px-4 flex flex-col gap-2 relative">
          {userRole !== 'buyer' && !userRole.includes('guest') && (vdrRole === 'super_admin' || userRole === 'seller') && (
            <button
              onClick={() => handleTabChange('trash')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'trash' ? 'bg-[#00c875]/10 text-[#00c875]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <FaTrash className="text-lg" />
              <span>Trash</span>
            </button>
          )}

          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 font-medium transition-colors">
            <FaPowerOff className="text-lg" />
            <span>Logout</span>
          </button>
        </div>
        </aside>
      </MobileNavigation>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto p-4 md:p-8 relative">

        {/* Top Header outside card */}
        <div className={`w-full mx-auto flex items-center justify-between mb-3.5 md:mb-4 mt-1 md:mt-2 ${activeTab === "bidding" ? "max-w-[1600px]" : "max-w-5xl"}`}>
          <Link href="/dms/marketplace/workspace" className="flex items-center gap-2 text-sm md:text-base text-gray-500 hover:text-gray-900 transition-colors font-medium group">
            <div className="w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm group-hover:-translate-x-1 transition-transform">
              <FaArrowLeft className="text-sm" />
            </div>
            Back to Workspace
          </Link>
        </div>

        {/* Main Container */}
        <div className={`w-full mx-auto min-h-[60vh] bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col ${activeTab === "bidding" ? "max-w-[1600px]" : "max-w-5xl"}`}>
          {/* Header Row */}
          {activeTab === 'deals' && (
            <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 md:gap-4">
              <div className="flex items-center gap-3 md:gap-4">
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">{projectName}</h1>
                <span className="px-3 py-1 bg-[#e6fbf2] text-[#00c875] text-xs font-bold rounded-full tracking-wide">{userRole === 'buyer' ? 'Deal View' : 'Deal Setup'}</span>
              </div>

              <div className="flex flex-col md:flex-row md:items-center md:justify-end gap-2.5 md:gap-8">
                {/* Mobile Row 1: Active dropdown + Settings button (Desktop: inline items) */}
                <div className="flex items-center gap-2.5 md:contents">
                  <div className="relative flex-1 md:flex-initial">
                    <select className="w-full md:w-auto appearance-none bg-white border border-gray-200 text-gray-800 md:text-gray-700 text-xs sm:text-sm md:text-xs font-semibold md:font-medium rounded-xl md:rounded pl-3.5 md:pl-3 pr-9 md:pr-8 py-2.5 md:py-1.5 outline-none hover:border-gray-300 transition-colors cursor-pointer shadow-2xs md:shadow-sm">
                      <option>Active</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 md:px-2 text-gray-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                    </div>
                  </div>

                  <button className="md:order-3 w-10 h-10 md:w-auto md:h-auto border border-gray-200 md:border-0 rounded-xl md:rounded-none flex items-center justify-center text-gray-600 md:text-gray-400 hover:text-gray-800 md:hover:text-gray-600 transition-colors shrink-0 shadow-2xs md:shadow-none cursor-pointer">
                    <FaCog className="text-base md:text-lg" />
                  </button>
                </div>

                {/* Mobile Row 2: Full-width Storage usage card (Desktop: compact inline) */}
                <div className="md:order-2 flex items-center gap-3 w-full md:w-auto border border-gray-200 md:border-0 rounded-xl md:rounded-none p-3 md:p-0 bg-white md:bg-transparent shadow-2xs md:shadow-none">
                  <div className="w-10 h-10 md:w-8 md:h-8 rounded-xl md:rounded-full bg-[#edf6f7] md:bg-[#f0f7f8] text-[#2c7a84] md:text-[#337a85] flex items-center justify-center shrink-0">
                    <FaDatabase className="text-base md:text-sm" />
                  </div>
                  <div className="flex flex-col flex-1 md:w-32 min-w-0">
                    <div className="flex justify-between items-center text-xs md:text-[10px] mb-1.5 md:mb-1 gap-2">
                      <span className="md:hidden font-semibold text-gray-900">Storage usage</span>
                      <span className="hidden md:inline text-gray-400 font-semibold">0 KB / 50 GB</span>
                      <span className="text-gray-500 md:text-gray-400 font-medium md:font-semibold shrink-0">0%</span>
                    </div>
                    <div className="w-full h-1.5 md:h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#337a85] w-0"></div>
                    </div>
                    <span className="md:hidden text-xs text-gray-500 mt-1.5">0 KB used / 50 GB</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content Grid */}
          <div className="p-4 sm:p-6 md:p-8 pb-10 md:pb-12 flex-1">
            {activeTab === 'teaser' && (
              <div className="w-full max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Teaser Setup</h2>
                    <p className="text-sm text-gray-500 mt-1">Configure the teaser details for the marketplace.</p>
                  </div>
                  {isTeaserPublished && (
                    <button
                      type="button"
                      onClick={handleRemoveTeaser}
                      className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 font-bold text-sm rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                    >
                      <FaTimes /> Remove from Marketplace
                    </button>
                  )}
                </div>

                <form id="deal-form" onSubmit={handleSaveDeal} className="space-y-6">
                  {/* Deal Name */}
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Deal Information</h3>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Deal Name / Internal Code Name</label>
                      <input type="text" name="name" required placeholder="e.g. Project Apollo" value={formData.name} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                    </div>
                  </div>

                  {/* Basic Info Section */}
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Teaser Overview</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Sector</label>
                        <input type="text" name="sector" value={formData.sector} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Geography</label>
                        <input type="text" name="geography" value={formData.geography} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Company Overview</label>
                        <textarea name="overview" value={formData.overview} onChange={handleFormChange} rows="4" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875] resize-none"></textarea>
                      </div>
                    </div>
                  </div>

                  {/* Financials Section */}
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Financial Snapshot</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Revenue</label>
                        <input type="text" name="revenue" value={formData.revenue} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">EBITDA</label>
                        <input type="text" name="ebitda" value={formData.ebitda} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">YoY Growth</label>
                        <input type="text" name="growth" value={formData.growth} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Employees</label>
                        <input type="text" name="employees" value={formData.employees} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                    </div>
                  </div>

                  {/* Transaction Details */}
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Transaction Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Deal Type</label>
                        <select name="dealType" value={formData.dealType} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875] bg-white">
                          <option>Majority Acquisition</option>
                          <option>Minority Investment</option>
                          <option>Asset Sale</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Asking Price</label>
                        <input type="text" name="askingPrice" value={formData.askingPrice} onChange={handleFormChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]" />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-8 py-3 bg-[#0b1120] hover:bg-gray-800 text-white font-bold rounded-lg shadow-md transition-colors"
                    >
                      <FaSave />
                      Save & Publish Teaser
                    </button>
                  </div>
                </form>
              </div>
            )}

            {(activeTab === 'deals' || activeTab === 'trash') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-6">
                {/* Empty State */}
                {deals.filter(d => activeTab === 'trash' ? d.status === 'trashed' : d.status !== 'trashed').length === 0 ? (
                  <div className="col-span-full py-16 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 mb-4 border border-gray-100 shadow-2xs">
                      <FaDatabase className="text-2xl text-gray-300" />
                    </div>
                    <h3 className="text-base font-bold text-gray-800 mb-1">
                      {activeTab === 'trash' ? 'No Trashed Deals' : 'No Deals Found'}
                    </h3>
                    <p className="text-xs text-gray-400 max-w-sm">
                      {activeTab === 'trash'
                        ? 'No deals are currently in the trash.'
                        : (userRole === 'buyer' || userRole.includes('guest')
                          ? 'No active deals are available for your account in this project yet.'
                          : 'No deals have been created for this project yet. Click "+ Create Deal" above to get started.')}
                    </p>
                  </div>
                ) : (
                  /* Existing Deals */
                  deals.filter(d => activeTab === 'trash' ? d.status === 'trashed' : d.status !== 'trashed').map((deal) => (
                    <div
                      key={deal.id}
                      onClick={() => {
                        const dmsRole = localStorage.getItem('userRole');
                        const actualVdrRole = localStorage.getItem('vdrRole') || (dmsRole === 'seller' ? 'super_admin' : 'guest_admin');
                        const isBuyerRole = userRole === 'buyer' || dmsRole === 'buyer' || ['guest_admin', 'guest_lead', 'external_user', 'buyer'].includes(actualVdrRole) || ['guest_admin', 'guest_lead', 'external_user', 'buyer'].includes(vdrRole);

                        // Block entering if deal is pending Business Owner approval
                        if (deal.status === 'pending_approval') {
                          setPendingVaultModal({
                            isOpen: true,
                            deal: deal,
                            isBuyer: isBuyerRole
                          });
                          return;
                        }

                        if (deal.status === 'rejected') {
                          alert('This deal vault request was rejected by the Business Owner. Please contact platform administration.');
                          return;
                        }

                        // If deal is in Preparation stage, block buyer & buyer team from entering
                        if (isBuyerRole) {
                          const stage = (deal.currentStage || 'Preparation').toString().trim().toLowerCase();
                          if (stage === 'preparation') {
                            setStageBlockModal({
                              isOpen: true,
                              dealName: deal.name || projectName || 'Deal'
                            });
                            return;
                          }
                        }

                        if (userRole === 'buyer' && deal.ndaStatus !== 'signed') {
                          setNdaTarget({
                            proposalId: deal.proposalId,
                            dealId: deal.id,
                            projectId: projectId,
                            projectName: projectName,
                            dealName: deal.name || projectName
                          });
                          setShowNDAModal(true);
                          return;
                        }

                        const vdrSession = {
                          id: localStorage.getItem('userId'),
                          role: actualVdrRole,
                          dms_role: dmsRole,
                          name: localStorage.getItem('userName') || 'User',
                          company_id: localStorage.getItem('companyId') || '',
                          active_workspace_id: deal.id,
                          active_deal_id: deal.id,
                          active_deal_name: deal.name || projectName || 'Deal',
                        };
                        localStorage.setItem('vdr_session', JSON.stringify(vdrSession));
                        localStorage.setItem('active_deal_id', deal.id);
                        localStorage.setItem('active_deal_name', deal.name || projectName || 'Deal');
                        localStorage.setItem('active_workspace_id', deal.id);
                        router.push('/documents');
                      }}
                      className="h-auto md:h-44 bg-white rounded-2xl md:rounded-xl border border-gray-200/80 md:border-gray-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] p-4 relative flex flex-col gap-2.5 md:gap-0 hover:shadow-[0_4px_12px_-2px_rgba(0,0,0,0.08)] transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start md:mb-auto">
                        <span className={`px-2.5 py-0.5 text-[10px] md:text-[9px] font-bold rounded-md md:rounded flex items-center gap-1.5 ${
                          deal.status === 'pending_approval'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : deal.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-[#fff8e6] text-[#b48629]'
                        }`}>
                          {deal.status === 'pending_approval' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                          {deal.status === 'pending_approval' ? 'Pending BO Approval' : deal.status === 'rejected' ? 'Vault Rejected' : deal.status}
                        </span>

                        <div className="relative">
                          {userRole !== 'buyer' && activeTab !== 'trash' && vdrRole === 'super_admin' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenDropdownId(openDropdownId === deal.id ? null : deal.id);
                              }}
                              className="text-gray-400 hover:text-gray-600 p-1 opacity-75 md:opacity-60 hover:opacity-100"
                            >
                              <FaEllipsisV className="text-xs md:text-[11px]" />
                            </button>
                          )}

                          {openDropdownId === deal.id && activeTab !== 'trash' && (
                            <div className="absolute right-0 mt-1 w-24 bg-white rounded-md shadow-lg border border-gray-100 z-10 overflow-hidden">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteDeal(deal.id);
                                }}
                                className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col items-center md:justify-center flex-1 gap-3.5 md:gap-1 pb-0.5 md:pb-2">
                        <div className="w-12 h-12 rounded-full bg-[#f4f7f9] flex items-center justify-center shrink-0 md:mb-1 group-hover:scale-105 transition-transform">
                          <FaShieldAlt className={`text-2xl ${deal.status === 'pending_approval' ? 'text-amber-500' : 'text-[#b48629]'}`} />
                        </div>
                        <div className="flex flex-col items-start md:items-center min-w-0">
                          <span className="font-bold text-gray-900 md:text-gray-800 text-[15px] md:text-sm text-left md:text-center line-clamp-1">{deal.name || 'Unnamed Deal'}</span>
                          {deal.storagePlan && (
                            <span className="text-xs md:text-[10px] text-gray-500 md:text-gray-400 font-medium mt-0.5 md:mt-0">
                              {deal.storagePlan}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )))}
              </div>
            )}

            {activeTab === 'permissions' && (() => {
              const filteredDeals = deals.filter(
                (d) =>
                  d.status !== 'trashed' &&
                  (!permissionsSearch.trim() ||
                    (d.name || 'Unnamed Deal').toLowerCase().includes(permissionsSearch.trim().toLowerCase()))
              );

              return (
                <div className="w-full">
                  <div className="mb-4 md:mb-6 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#e6fbf2] text-[#00c875] flex items-center justify-center shrink-0 mt-0.5">
                      <FaShieldAlt className="text-lg" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900">Deal Permissions</h2>
                      <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-snug">
                        Manage module access and granular guest permissions for each deal workspace.
                      </p>
                    </div>
                  </div>

                  {/* Search Input */}
                  <div className="relative mb-4 md:mb-5">
                    <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs sm:text-sm" />
                    <input
                      type="text"
                      value={permissionsSearch}
                      onChange={(e) => setPermissionsSearch(e.target.value)}
                      placeholder="Search deals..."
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00c875]/30 focus:border-[#00c875]"
                    />
                  </div>

                  {/* Mobile Card List */}
                  <div className="md:hidden space-y-3.5">
                    {filteredDeals.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-gray-200/80 py-8 text-center text-xs sm:text-sm text-gray-500">
                        No active deals found.
                      </div>
                    ) : (
                      filteredDeals.map((deal) => (
                        <div
                          key={deal.id}
                          onClick={() => setSelectedDealForPermissions(deal)}
                          className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] cursor-pointer active:scale-[0.99] transition-transform"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 rounded-xl bg-[#fdf8ed] flex items-center justify-center shrink-0">
                                <FaShieldAlt className="text-xl text-[#b48629]" />
                              </div>
                              <span className="font-bold text-gray-900 text-[15px] truncate">{deal.name || 'Unnamed Deal'}</span>
                            </div>
                            <FaChevronRight className="text-gray-400 text-xs shrink-0" />
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDealForPermissions(deal);
                            }}
                            className="mt-3.5 w-full py-2.5 bg-[#eef5fb] hover:bg-[#e1effa] text-[#17466e] text-xs sm:text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <FaCog /> Edit Permissions
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block bg-white rounded-xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[800px] text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-100">
                            <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest">Deal Name</th>
                            <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-widest text-center">Permissions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {filteredDeals.length === 0 ? (
                            <tr>
                              <td colSpan="2" className="py-8 text-center text-sm text-gray-500">No active deals found.</td>
                            </tr>
                          ) : (
                            filteredDeals.map((deal) => (
                              <tr key={deal.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-[#f4f7f9] flex items-center justify-center">
                                      <FaShieldAlt className="text-[#b48629]" />
                                    </div>
                                    <span className="font-bold text-gray-900 text-sm">{deal.name || 'Unnamed Deal'}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-center">
                                  <button
                                    onClick={() => setSelectedDealForPermissions(deal)}
                                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2 mx-auto cursor-pointer"
                                  >
                                    <FaCog /> Edit Permissions
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {activeTab === 'proposals' && (() => {
              const filteredRequests = requests.filter((req) => {
                const q = proposalsSearch.trim().toLowerCase();
                const matchesSearch =
                  !q ||
                  (req.fullName || '').toLowerCase().includes(q) ||
                  (req.company || '').toLowerCase().includes(q);
                const statusLower = (req.status || '').toLowerCase();
                const normalizedStatus = statusLower === 'accepted' ? 'approved' : statusLower;
                const matchesStatus =
                  proposalsStatusFilter === 'all' || normalizedStatus === proposalsStatusFilter;
                return matchesSearch && matchesStatus;
              });

              const cardTints = [
                'bg-[#eaf3fc] text-[#285a8c]',
                'bg-[#f2eefa] text-[#55477e]',
                'bg-[#fdf2e6] text-[#8a6539]'
              ];

              const renderProposalActions = (req) => (
                <div className="relative inline-block text-left">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenProposalDropdownId(openProposalDropdownId === req.id ? null : req.id);
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 opacity-80 md:opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <FaEllipsisV />
                  </button>

                  {openProposalDropdownId === req.id && (
                    <div className="hidden md:block absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setStorageModal({
                            isOpen: true,
                            proposal: req
                          });
                          setOpenProposalDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs sm:text-sm text-[var(--brand)] hover:bg-[var(--brand)]/10 transition-colors font-medium cursor-pointer"
                      >
                        Approve &amp; Assign Storage
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRequest(req);
                          setOpenProposalDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs sm:text-sm text-red-600 hover:bg-red-50 transition-colors font-medium border-t border-gray-100 cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            const res = await fetch('/api/dms/proposals', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ proposalId: req.id, action: 'revoke', projectId })
                            });
                            if (res.ok) {
                              const updatedReqs = requests.map(r => r.id === req.id ? { ...r, status: 'revoked' } : r);
                              setRequests(updatedReqs);
                              try { window.dispatchEvent(new Event('deal-proposal-submitted')); } catch(e){}
                            }
                          } catch (err) {
                            console.error("Failed to revoke proposal", err);
                          }
                          setOpenProposalDropdownId(null);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs sm:text-sm text-red-600 hover:bg-red-50 transition-colors font-medium border-t border-gray-100 cursor-pointer"
                      >
                        Revoke Access
                      </button>
                    </div>
                  )}
                </div>
              );

              return (
                <div className="w-full">
                  <div className="mb-4 md:mb-6 flex flex-col md:flex-row md:justify-between md:items-center gap-3.5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#e6fbf2] text-[#00c875] flex items-center justify-center shrink-0 mt-0.5">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl md:text-2xl font-bold text-gray-900">Deal Proposals</h2>
                          {unviewedCount > 0 && (
                            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#e6fbf2] text-[#008f70] border border-[#00c875]/30">
                              {unviewedCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                          Review and manage incoming investor proposals.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Search + Filter Row */}
                  <div className="flex items-center gap-2.5 mb-4 md:mb-5">
                    <div className="relative flex-1">
                      <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs sm:text-sm" />
                      <input
                        type="text"
                        value={proposalsSearch}
                        onChange={(e) => setProposalsSearch(e.target.value)}
                        placeholder="Search applicant, company..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00c875]/30 focus:border-[#00c875]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowProposalFilter((v) => !v)}
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        showProposalFilter || proposalsStatusFilter !== 'all'
                          ? 'bg-[#0f223d] text-white border-[#0f223d]'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                      aria-label="Filter proposals"
                    >
                      <Filter className="w-4 h-4" />
                    </button>
                  </div>

                  {showProposalFilter && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'approved', label: 'Approved' },
                        { id: 'pending', label: 'Pending' },
                        { id: 'rejected', label: 'Rejected' },
                        { id: 'revoked', label: 'Revoked' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setProposalsStatusFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            proposalsStatusFilter === tab.id
                              ? 'bg-[#0f223d] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Mobile Card List */}
                  <div className="md:hidden space-y-3.5">
                    {filteredRequests.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-gray-200/80 py-10 text-center text-xs sm:text-sm text-gray-400 font-medium">
                        No deal proposals found.
                      </div>
                    ) : (
                      filteredRequests.map((req, idx) => {
                        const statusLower = req.status?.toLowerCase();
                        const isApproved = statusLower === 'approved' || statusLower === 'accepted';
                        const isRejected = statusLower === 'rejected';
                        const isRevoked = statusLower === 'revoked';
                        const statusLabel = isApproved ? 'Approved' : (req.status || 'Pending');

                        return (
                          <div
                            key={req.id}
                            onClick={() => handleSelectRequest(req)}
                            className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] cursor-pointer transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${cardTints[idx % cardTints.length]}`}>
                                  <Building2 className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="font-bold text-gray-900 text-[15px] leading-snug truncate">{req.fullName}</h3>
                                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5 truncate">
                                    <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                    <span className="truncate">{req.company}</span>
                                  </p>
                                </div>
                              </div>
                              {renderProposalActions(req)}
                            </div>

                            <div className="mt-3.5 pt-3 border-t border-gray-100 grid grid-cols-3 divide-x divide-gray-100 gap-1">
                              <div className="flex items-start gap-1.5 pr-2 min-w-0">
                                <FaUser className="text-gray-400 text-[11px] mt-1 shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-[10px] text-gray-400 font-medium">Role</p>
                                  <p className="text-xs font-bold text-gray-900 truncate">{req.jobTitle || '-'}</p>
                                </div>
                              </div>

                              <div className="flex items-start gap-1.5 px-2 min-w-0">
                                <Layers className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-[10px] text-gray-400 font-medium">Investor Type</p>
                                  <p className="text-xs font-bold text-gray-900 truncate">{req.investorType || '-'}</p>
                                </div>
                              </div>

                              <div className="pl-2 min-w-0">
                                <p className="text-[10px] text-gray-400 font-medium mb-0.5">Status</p>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full capitalize ${
                                  isApproved
                                    ? 'bg-[#e6fbf2] text-[#00a86b]'
                                    : isRejected
                                      ? 'bg-red-50 text-red-600'
                                      : isRevoked
                                        ? 'bg-orange-50 text-orange-600'
                                        : 'bg-[#e6fbf2] text-[#008f70]'
                                }`}>
                                  {isApproved && <FaCheckCircle className="text-[10px] shrink-0" />}
                                  <span>{statusLabel}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block bg-white rounded-xl shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] border border-gray-100">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100 text-sm text-gray-500 font-bold uppercase tracking-wider">
                          <th className="py-5 px-6">Applicant Name</th>
                          <th className="py-5 px-6">Company</th>
                          <th className="py-5 px-6">Role</th>
                          <th className="py-5 px-6">Investor Type</th>
                          <th className="py-5 px-6">Status</th>
                          <th className="py-5 px-6 text-center w-16">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredRequests.map((req) => (
                          <tr
                            key={req.id}
                            onClick={() => handleSelectRequest(req)}
                            className="hover:bg-[#f4f7f9] cursor-pointer transition-colors group"
                          >
                            <td className="py-5 px-6 text-base font-bold text-gray-800 group-hover:text-[#00c875] transition-colors">{req.fullName}</td>
                            <td className="py-5 px-6 text-base text-gray-600 font-medium">{req.company}</td>
                            <td className="py-5 px-6 text-base text-gray-500">{req.jobTitle}</td>
                            <td className="py-5 px-6 text-base text-gray-500">{req.investorType}</td>
                            <td className="py-5 px-6">
                              <span className={`px-3 py-1.5 text-xs font-bold rounded-md tracking-wide capitalize ${req.status?.toLowerCase() === 'approved' || req.status?.toLowerCase() === 'accepted' ? 'bg-[#e6fbf2] text-[#00c875]' :
                                req.status?.toLowerCase() === 'rejected' ? 'bg-red-50 text-red-600' :
                                  req.status?.toLowerCase() === 'revoked' ? 'bg-orange-50 text-orange-600' :
                                    'bg-[#e6fbf2] text-[#008f70] border border-[#00c875]/30'
                                }`}>
                                {req.status?.toLowerCase() === 'accepted' ? 'Approved' : req.status}
                              </span>
                            </td>
                            <td className="py-5 px-6 text-center">
                              {renderProposalActions(req)}
                            </td>
                          </tr>
                        ))}
                        {filteredRequests.length === 0 && (
                          <tr>
                            <td colSpan="6" className="p-12 text-center text-gray-400 text-sm font-medium">No deal proposals found.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Deal Actions Bottom Sheet */}
                  {(() => {
                    const activeProposal = requests.find((r) => r.id === openProposalDropdownId);
                    if (!activeProposal) return null;
                    return (
                      <div
                        className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-end justify-center z-[70]"
                        onClick={() => setOpenProposalDropdownId(null)}
                      >
                        <div
                          className="bg-white rounded-t-3xl w-full shadow-2xl px-5 pt-3 pb-7 animate-in fade-in duration-200"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-center mb-3">
                            <div className="w-10 h-1 bg-slate-300 rounded-full" />
                          </div>

                          <div className="flex items-start justify-between gap-3 mb-5">
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">Deal Actions</h3>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Choose an action for {activeProposal.fullName}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setOpenProposalDropdownId(null)}
                              className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                              aria-label="Close actions"
                            >
                              <FaTimes className="text-lg" />
                            </button>
                          </div>

                          <div className="space-y-3">
                            <button
                              type="button"
                              onClick={() => {
                                setStorageModal({
                                  isOpen: true,
                                  proposal: activeProposal
                                });
                                setOpenProposalDropdownId(null);
                              }}
                              className="w-full flex items-center justify-between px-4 py-3.5 bg-[#eef6fa] hover:bg-[#e3f1f8] rounded-2xl transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-3.5">
                                <span className="w-9 h-9 rounded-full bg-[#dceef7] text-[#176b87] flex items-center justify-center shrink-0">
                                  <Database className="w-4 h-4" />
                                </span>
                                <span className="text-sm font-bold text-gray-900">Approve &amp; Assign Storage</span>
                              </span>
                              <FaChevronRight className="text-gray-500 text-xs shrink-0" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRequest(activeProposal);
                                setOpenProposalDropdownId(null);
                              }}
                              className="w-full flex items-center justify-between px-4 py-3.5 bg-[#fdf2f2] hover:bg-[#fbe8e8] rounded-2xl transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-3.5">
                                <span className="w-9 h-9 rounded-full bg-[#fae2e2] text-red-600 flex items-center justify-center shrink-0">
                                  <XCircle className="w-4 h-4" />
                                </span>
                                <span className="text-sm font-bold text-red-600">Reject</span>
                              </span>
                              <FaChevronRight className="text-gray-500 text-xs shrink-0" />
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const res = await fetch('/api/dms/proposals', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ proposalId: activeProposal.id, action: 'revoke', projectId })
                                  });
                                  if (res.ok) {
                                    const updatedReqs = requests.map((r) =>
                                      r.id === activeProposal.id ? { ...r, status: 'revoked' } : r
                                    );
                                    setRequests(updatedReqs);
                                    try { window.dispatchEvent(new Event('deal-proposal-submitted')); } catch (e) {}
                                  }
                                } catch (err) {
                                  console.error("Failed to revoke proposal", err);
                                }
                                setOpenProposalDropdownId(null);
                              }}
                              className="w-full flex items-center justify-between px-4 py-3.5 bg-[#fdf2f2] hover:bg-[#fbe8e8] rounded-2xl transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-3.5">
                                <span className="w-9 h-9 rounded-full bg-[#fae2e2] text-red-600 flex items-center justify-center shrink-0">
                                  <Lock className="w-4 h-4" />
                                </span>
                                <span className="text-sm font-bold text-red-600">Revoke Access</span>
                              </span>
                              <FaChevronRight className="text-gray-500 text-xs shrink-0" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()}

            {activeTab === 'bidding' && (
              <div className="w-full">
                <DealBiddingDetails dealId={projectId} dealName={projectName} />
              </div>
            )}

          </div>
        </div>

      </main>

      {/* Access Request Details Modal - Two-Column Split Layout matching Reference Design */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[60] p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col md:flex-row shadow-2xl relative overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
            
            {/* Left Sidebar: Firm Identity & Key Metrics with linear-gradient(135deg, #1f6fb2, #2ec4b6) */}
            <div 
              style={{ background: 'linear-gradient(135deg, #1f6fb2, #2ec4b6)' }}
              className="w-full md:w-72 lg:w-80 text-white p-7 md:p-8 border-b md:border-b-0 md:border-r border-white/10 shrink-0 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                {/* Logo Box */}
                <div className="w-14 h-14 rounded-xl border border-white/20 bg-white shadow-md flex flex-col items-center justify-center p-2">
                  <FaBuilding className="text-xl text-[#1f6fb2]" />
                  <span className="text-[10px] font-bold text-[#1f6fb2] tracking-wider uppercase mt-0.5 leading-none">
                    {selectedRequest.company ? selectedRequest.company.substring(0, 3).toUpperCase() : 'BKU'}
                  </span>
                </div>

                {/* Company Name */}
                <h2 className="text-lg font-bold text-white mt-4 leading-tight">
                  {selectedRequest.company || 'BKU Pvt Ltd'}
                </h2>

                {/* Headquarters Location */}
                <div className="flex items-center gap-1.5 text-xs text-white/80 font-medium mt-1">
                  <FaMapMarkerAlt className="text-xs text-white/70 shrink-0" />
                  <span>{selectedRequest.headquarters || 'Azerbaijan'}</span>
                </div>

                {/* Investor Type Subtitle */}
                <div className="mt-2.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white text-xs font-semibold border border-white/20 capitalize">
                    {selectedRequest.investorType 
                      ? (selectedRequest.investorType.toLowerCase().includes('investor') ? selectedRequest.investorType : `${selectedRequest.investorType} investor`) 
                      : 'M&A investor'}
                  </span>
                </div>

                {/* Divider Line */}
                <div className="w-full border-t border-white/20 my-6" />

                {/* Vertical Stacked Key Stats */}
                <div className="space-y-6">
                  {/* Investment range */}
                  <div>
                    <p className="text-xs text-white/75 font-medium mb-1">Investment range</p>
                    <p className="text-2xl font-bold text-white">{selectedRequest.investmentRange || '$5M – $20M'}</p>
                  </div>

                  {/* Time to close */}
                  <div>
                    <p className="text-xs text-white/75 font-medium mb-1">Time to close</p>
                    <div className="flex items-baseline">
                      <span className="text-2xl font-bold text-white">
                        {selectedRequest.timelineToCloseDays ? String(selectedRequest.timelineToCloseDays).replace(/days?/i, '').trim() : '30'}
                      </span>
                      <span className="text-sm font-medium text-white/80 ml-1.5">days</span>
                    </div>
                  </div>

                  {/* Team size */}
                  <div>
                    <p className="text-xs text-white/75 font-medium mb-1">Team size</p>
                    <div className="flex items-baseline">
                      <span className="text-2xl font-bold text-white">
                        {selectedRequest.teamSize ? String(selectedRequest.teamSize).replace(/people|members?/i, '').trim() : '148'}
                      </span>
                      <span className="text-sm font-medium text-white/80 ml-1.5">people</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* REQUEST ID at bottom */}
              <div className="mt-8 pt-4 border-t border-white/10">
                <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-0.5">REQUEST ID</p>
                <p className="text-xs font-medium text-white/90 font-mono tracking-wider break-all">
                  REQ-{selectedRequest.id || '0001'}
                </p>
              </div>
            </div>

            {/* Right Main Content Deck */}
            <div className="flex-1 flex flex-col justify-between overflow-hidden bg-white">
              
              {/* Top Navigation Tabs & Close Icon */}
              <div className="border-b border-gray-200 px-8 pt-5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-6">
                  <button
                    onClick={() => setRequestModalTab('overview')}
                    className={`pb-3 text-sm font-semibold transition-colors relative cursor-pointer ${
                      requestModalTab === 'overview'
                        ? 'text-gray-900 border-b-2 border-[#008f70]'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setRequestModalTab('activity')}
                    className={`pb-3 text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                      requestModalTab === 'activity'
                        ? 'text-gray-900 border-b-2 border-[#008f70]'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <span>Activity</span>
                    <span className="bg-gray-100 text-gray-500 text-[10px] px-1.5 py-0.5 rounded-full font-bold">1</span>
                  </button>
                </div>

                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-400 hover:text-gray-600 pb-3 transition-colors cursor-pointer"
                  title="Close"
                >
                  <FaTimes className="text-base" />
                </button>
              </div>

              {/* Scrollable Information Body */}
              <div className="p-8 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
                {requestModalTab === 'overview' ? (
                  <div className="space-y-6">
                    {/* Section 1: Applicant information */}
                    <div>
                      <div className="flex items-center gap-2 mb-4 text-gray-800">
                        <FaUser className="text-gray-400 text-xs" />
                        <h3 className="text-sm font-bold text-gray-900">Applicant information</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1.5">Full name</p>
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#e6fbf2] text-[#008f70] text-[10px] font-bold flex items-center justify-center shrink-0">
                              {getInitials(selectedRequest.fullName)}
                            </span>
                            <span className="text-sm font-semibold text-gray-900">{selectedRequest.fullName || 'kamal dha'}</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1.5">Work email</p>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-900">{selectedRequest.email || 'BKU@gmail.com'}</span>
                            <FaEnvelope className="text-gray-400 text-xs" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="w-full border-t border-gray-100" />

                    {/* Section 2: Company information */}
                    <div>
                      <div className="flex items-center gap-2 mb-4 text-gray-800">
                        <FaBuilding className="text-gray-400 text-xs" />
                        <h3 className="text-sm font-bold text-gray-900">Company information</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-y-5 gap-x-6">
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1">Company name</p>
                          <p className="text-sm font-semibold text-gray-900">{selectedRequest.company || 'BKU Pvt Ltd'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1">Headquarters</p>
                          <p className="text-sm font-semibold text-gray-900">{selectedRequest.headquarters || 'Azerbaijan'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1">Founded date</p>
                          <p className="text-sm font-semibold text-gray-900">{formatFoundedDate(selectedRequest.foundedYear)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-medium mb-1">Investor type</p>
                          <p className="text-sm font-semibold text-gray-900">{selectedRequest.investorType || 'Mergers & acquisitions'}</p>
                        </div>
                      </div>
                    </div>

                    <div className="w-full border-t border-gray-100" />

                    {/* Section 3: Company description */}
                    <div>
                      <div className="flex items-center gap-2 mb-2 text-gray-800">
                        <FaFileAlt className="text-gray-400 text-xs" />
                        <h3 className="text-sm font-bold text-gray-900">Company description</h3>
                      </div>
                      <p className="text-xs text-gray-500 font-normal leading-relaxed">
                        {(!selectedRequest.companyDescription || selectedRequest.companyDescription.toLowerCase() === 'none') ? 'Not provided' : selectedRequest.companyDescription}
                      </p>
                    </div>

                    <div className="w-full border-t border-gray-100" />

                    {/* Section 4: Deal breakers */}
                    <div>
                      <div className="flex items-center gap-2 mb-2 text-gray-800">
                        <FaSlidersH className="text-gray-400 text-xs" />
                        <h3 className="text-sm font-bold text-gray-900">Deal breakers</h3>
                      </div>
                      <p className="text-xs text-gray-500 font-normal leading-relaxed">
                        {(!selectedRequest.dealBreakers || selectedRequest.dealBreakers.toLowerCase() === 'none') ? 'None specified' : selectedRequest.dealBreakers}
                      </p>
                    </div>

                    {/* Optional Message if provided */}
                    {selectedRequest.message && (
                      <>
                        <div className="w-full border-t border-gray-100" />
                        <div>
                          <div className="flex items-center gap-2 mb-2 text-gray-800">
                            <FaCommentDots className="text-gray-400 text-xs" />
                            <h3 className="text-sm font-bold text-gray-900">Applicant message</h3>
                          </div>
                          <p className="text-xs text-gray-600 font-normal italic leading-relaxed bg-gray-50 p-3.5 rounded-lg border border-gray-100">
                            "{selectedRequest.message}"
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="py-4 space-y-4">
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="w-8 h-8 rounded-full bg-[#e6fbf2] text-[#008f70] flex items-center justify-center font-bold text-xs shrink-0">
                        <FaCheck className="text-xs" />
                      </div>
                      <div className="text-xs">
                        <p className="font-bold text-gray-900">Access Request Submitted</p>
                        <p className="text-gray-500 mt-0.5">{selectedRequest.fullName || 'Applicant'} requested data room access for {projectName}.</p>
                        <span className="text-[10px] text-gray-400 mt-1 inline-block">Status: {selectedRequest.status || 'Pending'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Action Buttons Dock */}
              <div className="px-8 py-4 border-t border-gray-100 flex justify-end items-center gap-3 bg-white shrink-0">
                {(selectedRequest.status?.toLowerCase() === 'approved' || selectedRequest.status?.toLowerCase() === 'accepted') ? (
                  <button
                    onClick={() => {
                      setNdaTarget({
                        projectName: projectName,
                        dealName: selectedRequest.company || "New Deal"
                      });
                      setSelectedRequest(null);
                      setShowNDAModal(true);
                    }}
                    className="px-6 py-2.5 bg-[#008f70] hover:bg-[#007058] text-white rounded-lg font-bold transition-colors text-sm shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <FaFolder /> Open Deal
                  </button>
                ) : (
                  <>
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/dms/proposals', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ proposalId: selectedRequest.id, action: 'reject', projectId })
                          });
                          if (res.ok) {
                            setRequests(requests.map(r => r.id === selectedRequest.id ? { ...r, status: 'rejected' } : r));
                            try { window.dispatchEvent(new Event('deal-proposal-submitted')); } catch(e){}
                            setSelectedRequest(null);
                          }
                        } catch (err) {
                          console.error(err);
                          alert("Failed to reject proposal");
                        }
                      }}
                      className="px-6 py-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg font-bold transition-colors text-sm cursor-pointer"
                    >
                      Reject Request
                    </button>
                    <button
                      onClick={() => {
                        setStorageModal({
                          isOpen: true,
                          proposal: selectedRequest
                        });
                      }}
                      className="px-6 py-2.5 bg-[#00c875] hover:bg-[#00b067] text-white rounded-lg font-bold transition-colors text-sm shadow-sm flex items-center gap-2 cursor-pointer"
                    >
                      <FaCheck className="text-xs" /> Accept & Choose Storage Plan
                    </button>
                  </>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Create New Deal Modal */}
      {isAddDealModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl relative animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Create New Deal</h2>
            <form onSubmit={handleCreateDeal}>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Select Buyer</label>
                <select
                  required
                  value={selectedBuyerId}
                  onChange={(e) => {
                    setSelectedBuyerId(e.target.value);
                    const buyer = buyersList.find(b => b.id.toString() === e.target.value);
                    if (buyer && buyer.companyName && !newDealName) {
                      setNewDealName(buyer.companyName);
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875] bg-white"
                >
                  <option value="">-- Select a Buyer --</option>
                  {buyersList.map(b => (
                    <option key={b.id} value={b.id}>{b.companyName || b.name} ({b.email})</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Deal Name</label>
                <input
                  type="text"
                  required
                  value={newDealName}
                  onChange={(e) => setNewDealName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]"
                  placeholder="Enter deal name..."
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Deal Description</label>
                <textarea
                  value={newDealDesc}
                  onChange={(e) => setNewDealDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00c875]"
                  rows="3"
                  placeholder="Enter deal description..."
                ></textarea>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddDealModalOpen(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#00c875] hover:bg-[#00a863] text-white rounded-lg font-medium transition-colors shadow-sm"
                >
                  Create Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Known Buyer Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in duration-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-bold text-gray-800">Invite Known Buyer</h2>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <FaTimes />
              </button>
            </div>

            <div className="p-6">
              {!inviteLink ? (
                <form onSubmit={handleInviteBuyer}>
                  <p className="text-sm text-gray-600 mb-5">
                    Send a direct registration link to a buyer. When they sign up, they will bypass the marketplace and automatically be granted access to this deal.
                  </p>
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Buyer's Email Address</label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
                      placeholder="buyer@example.com"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsInviteModalOpen(false)}
                      className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isInviting}
                      className="px-5 py-2 bg-[#0b1120] hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors shadow-sm"
                    >
                      {isInviting ? "Generating..." : "Generate Invite"}
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div className="w-12 h-12 rounded-full bg-[#e6fbf2] text-[#00c875] flex items-center justify-center mx-auto mb-4">
                    <FaCheck className="text-xl" />
                  </div>
                  <h3 className="text-center font-bold text-gray-900 mb-2">Invitation Ready!</h3>
                  <p className="text-center text-sm text-gray-600 mb-6">
                    An email has been sent to <strong>{inviteEmail}</strong> (if email is configured). You can also copy the direct link below:
                  </p>
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-6 relative">
                    <input
                      type="text"
                      readOnly
                      value={inviteLink}
                      className="w-full bg-transparent text-sm text-gray-600 outline-none pr-16"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(inviteLink);
                        alert("Link copied to clipboard!");
                      }}
                      className="absolute right-2 top-2 px-3 py-1 bg-white border border-gray-200 rounded text-xs font-bold text-gray-700 hover:bg-gray-50"
                    >
                      Copy
                    </button>
                  </div>
                  <button
                    onClick={() => setIsInviteModalOpen(false)}
                    className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NDA Modal */}
      <NDAModal
        isOpen={showNDAModal}
        onClose={() => {
          setShowNDAModal(false);
          if (userRole === 'buyer') {
            router.push('/dms/marketplace/workspace');
          }
        }}
        projectName={ndaTarget?.projectName || projectName}
        companyName={ndaTarget?.dealName || 'Buyer'}
        onAccept={async (signatureData) => {
          try {
            const buyerId = localStorage.getItem('userId');
            const res = await fetch('/api/dms/tracker/sign-nda', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                proposalId: ndaTarget?.proposalId,
                dealId: ndaTarget?.dealId,
                projectId: projectId,
                buyerId: buyerId,
                signatureData
              })
            });

            if (res.ok) {
              setDeals(prev => prev.map(d => ({ ...d, ndaStatus: 'signed' })));
              setShowNDAModal(false);
              setNdaTarget(null);
            } else {
              alert("Failed to save NDA signature. Please try again.");
            }
          } catch (err) {
            console.error("Error signing NDA:", err);
            alert("Error signing NDA.");
          }
        }}
      />

      {/* Deal Preparation Stage Blocking Modal */}
      {stageBlockModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-300">
          <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 max-w-md w-full flex flex-col items-center text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4 shadow-inner text-amber-600">
              <FaLock size={26} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Deal in Preparation</h3>
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 mb-6 text-left">
              <p className="text-slate-700 font-medium text-[14px] leading-relaxed">
                Your deal is now in <span className="font-bold text-amber-800 uppercase tracking-wide">preparation stage</span>. Once the preparation stage is completed, it is moved to the <span className="font-bold text-emerald-700 uppercase tracking-wide">due diligence stage</span>, then only you will be able to enter the deal.
              </p>
            </div>
            <button
              onClick={() => setStageBlockModal({ isOpen: false, dealName: '' })}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors duration-200 shadow-md cursor-pointer"
            >
              Understood
            </button>
          </div>
        </div>
      )}

      {/* Granular Permissions Modal */}
      {selectedDealForPermissions && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-end md:items-center justify-center z-[70] p-0 md:p-4"
          onClick={() => setSelectedDealForPermissions(null)}
        >
          <div
            className="bg-white rounded-t-3xl md:rounded-2xl w-full max-w-2xl shadow-2xl relative animate-in fade-in duration-200 overflow-hidden flex flex-col max-h-[92vh] md:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="md:hidden flex justify-center pt-3 pb-1 shrink-0">
              <div className="w-10 h-1 bg-slate-300 rounded-full" />
            </div>

            <div className="px-5 pt-3 pb-4 md:p-6 border-b border-gray-100 flex justify-between items-start gap-3 md:bg-gray-50 flex-shrink-0">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 md:w-11 md:h-11 rounded-xl bg-[#e6fbf2] text-[#00c875] flex items-center justify-center shrink-0 mt-0.5">
                  <FaShieldAlt className="text-lg md:text-xl" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 leading-snug">
                    Deal Permissions: {selectedDealForPermissions.name || 'Unnamed Deal'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                    Configure module access and Guest Admin capabilities.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDealForPermissions(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 shrink-0 cursor-pointer"
                aria-label="Close modal"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            <div className="px-5 py-4 md:p-6 overflow-y-auto flex-1">
              {/* Modules Section */}
              <div>
                <h3 className="text-sm md:text-base font-bold text-gray-900 mb-3.5 md:mb-4">Enabled Modules</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {[
                    { key: 'featureQa', label: 'Q&A Module', Icon: HelpCircle },
                    { key: 'featureBidding', label: 'Bidding Module', Icon: Gavel },
                    { key: 'featureTasks', label: 'Tasks & Workflow', Icon: ClipboardCheck },
                    { key: 'featureGroups', label: 'Groups Management', Icon: Users },
                    { key: 'featureCommunication', label: 'Communication', Icon: MessagesSquare }
                  ].map((mod) => {
                    const ModIcon = mod.Icon;
                    return (
                      <label key={mod.key} className="flex items-center justify-between px-4 py-3.5 md:p-3.5 border border-gray-200/80 md:border-gray-100 rounded-2xl md:rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                        <span className="flex items-center gap-3 min-w-0">
                          <ModIcon className="w-[18px] h-[18px] text-slate-500 shrink-0" strokeWidth={1.8} />
                          <span className="text-sm font-semibold md:font-medium text-gray-800 truncate">{mod.label}</span>
                        </span>
                        <div className="relative inline-flex items-center shrink-0 ml-3">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={selectedDealForPermissions[mod.key] || false}
                            onChange={(e) => {
                              setSelectedDealForPermissions({
                                ...selectedDealForPermissions,
                                [mod.key]: e.target.checked
                              });
                            }}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:bg-[#00c875]"></div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-5 py-4 md:p-4 bg-white md:bg-gray-50 border-t border-gray-100 grid grid-cols-2 md:flex md:justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setSelectedDealForPermissions(null)}
                className="w-full md:w-auto px-5 py-3 md:py-2 text-[#0f223d] md:text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl md:rounded-lg font-bold transition-colors text-sm shadow-2xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/dms/deals/features', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        dealId: selectedDealForPermissions.id,
                        featureQa: selectedDealForPermissions.featureQa,
                        featureBidding: selectedDealForPermissions.featureBidding,
                        featureTasks: selectedDealForPermissions.featureTasks,
                        featureGroups: selectedDealForPermissions.featureGroups,
                        featureCommunication: selectedDealForPermissions.featureCommunication
                      })
                    });

                    if (res.ok) {
                      setDeals(deals.map(d => d.id === selectedDealForPermissions.id ? selectedDealForPermissions : d));
                      setSelectedDealForPermissions(null);
                    } else {
                      alert('Failed to update deal permissions.');
                    }
                  } catch (err) {
                    console.error('Failed to update deal permissions', err);
                    alert('An error occurred while saving.');
                  }
                }}
                className="w-full md:w-auto px-5 py-3 md:py-2 bg-[#0f223d] md:bg-[#0b1120] hover:bg-[#162d4f] md:hover:bg-gray-800 text-white rounded-xl md:rounded-lg font-bold transition-colors text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaCheck className="text-xs" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select Storage Plan Modal (Proposal Approval) */}
      {storageModal.isOpen && storageModal.proposal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[80] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-xl text-[#00c875]">
                  <FaShieldAlt />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Initialize Deal VDR Vault</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Select a storage quota for <strong className="text-white">{storageModal.proposal.company || storageModal.proposal.fullName}</strong> to submit for Business Owner approval.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setStorageModal({ isOpen: false, proposal: null })}
                className="text-gray-400 hover:text-white transition-colors p-1"
              >
                <FaTimes />
              </button>
            </div>

            {/* Plan Cards Grid */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {VAULT_STORAGE_PLANS.map((plan) => {
                  const isSelected = selectedPlanId === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`cursor-pointer rounded-xl p-4 border transition-all flex flex-col justify-between relative ${
                        isSelected
                          ? 'border-[#00c875] bg-[#e6fbf2]/40 shadow-md ring-2 ring-[#00c875]/20'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-xs'
                      }`}
                    >
                      {plan.tag && (
                        <span className={`absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          plan.isPopular ? 'bg-[#00c875] text-white shadow-xs' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {plan.tag}
                        </span>
                      )}
                      <div>
                        <h4 className="text-sm font-bold text-gray-900 mb-1">{plan.name}</h4>
                        <div className="flex items-baseline gap-1 mb-2">
                          <span className="text-2xl font-extrabold text-gray-900">{plan.price}</span>
                          <span className="text-xs text-gray-500">{plan.period}</span>
                        </div>
                        <div className="inline-block px-2.5 py-1 rounded-md bg-gray-100 text-gray-800 text-xs font-bold mb-3">
                          <FaDatabase className="inline mr-1 text-[10px] text-gray-500" />
                          {plan.storageDisplay} Vault Quota
                        </div>
                        <p className="text-[11px] text-gray-500 mb-3">{plan.description}</p>
                        <ul className="space-y-1.5 text-[11px] text-gray-600">
                          {plan.features.map((feat, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <FaCheck className="text-[#00c875] text-[10px] shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-4 pt-3 border-t border-gray-100">
                        <span className={`w-full py-1.5 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${
                          isSelected ? 'bg-[#00c875] text-white shadow-xs' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {isSelected ? 'Selected' : 'Select Plan'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Business Owner Approval Notice */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-800">
                <FaClock className="text-amber-500 text-sm shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Business Owner Authorization Required:</span> After submitting, this deal vault request will appear under <strong className="text-amber-900 font-semibold">"Pending Workspace Requests"</strong> in the Business Owner Command Center. The Data Room documents and buyer NDA signing will remain securely locked until executive approval is completed.
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end items-center gap-3">
              <button
                type="button"
                onClick={() => setStorageModal({ isOpen: false, proposal: null })}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-semibold text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingVaultRequest}
                onClick={() => {
                  const plan = VAULT_STORAGE_PLANS.find(p => p.id === selectedPlanId) || VAULT_STORAGE_PLANS[1];
                  handleAcceptProposalWithStorage(storageModal.proposal, plan);
                }}
                className="px-6 py-2.5 bg-[#00c875] hover:bg-[#00b067] disabled:opacity-50 text-white rounded-lg font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                {isSubmittingVaultRequest ? (
                  <>
                    <FaSpinner className="animate-spin text-xs" /> Submitting Request...
                  </>
                ) : (
                  <>
                    <FaCheck className="text-xs" /> Submit for Business Owner Approval
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Sleek Vault Request Alert Modal */}
      {vaultSuccessModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[80] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-gray-100 p-6 md:p-8 text-center space-y-6 relative animate-in zoom-in-95 duration-200">
            {/* Close X */}
            <button
              onClick={() => setVaultSuccessModal(prev => ({ ...prev, isOpen: false }))}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <FaTimes />
            </button>

            {vaultSuccessModal.error ? (
              <>
                <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-red-500 flex items-center justify-center mx-auto text-2xl shadow-xs">
                  <FaExclamationTriangle />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Request Failed</h3>
                  <p className="text-xs text-red-500 mt-2 max-w-sm mx-auto leading-relaxed">
                    {vaultSuccessModal.error}
                  </p>
                </div>
                <div className="flex justify-center pt-2">
                  <button
                    onClick={() => setVaultSuccessModal(prev => ({ ...prev, isOpen: false }))}
                    className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Header Icon & Status Pill */}
                <div className="space-y-3">
                  <div className="relative inline-flex items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#00c875] flex items-center justify-center text-3xl shadow-sm">
                      <FaCheckCircle className="animate-in zoom-in duration-300" />
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Storage Plan Requested
                    </span>
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Deal Vault Created!</h3>
                  <p className="text-xs text-gray-500 mt-1.5 max-w-md mx-auto leading-relaxed">
                    The proposal has been accepted and storage has been reserved. The deal is currently in <strong className="text-amber-600 font-semibold">Pending BO Approval</strong> status and will unlock automatically once approved.
                  </p>
                </div>

                {/* Request Overview Card */}
                <div className="bg-gray-50/80 rounded-xl p-4 border border-gray-200/70 text-xs text-left space-y-3">
                  <div className="flex justify-between items-center pb-2.5 border-b border-gray-200/50">
                    <span className="text-gray-500 font-medium flex items-center gap-1.5">
                      <FaBuilding className="text-gray-400" /> Buyer Organization
                    </span>
                    <span className="font-bold text-gray-900">{vaultSuccessModal.buyerCompany}</span>
                  </div>

                  <div className="flex justify-between items-center pb-2.5 border-b border-gray-200/50">
                    <span className="text-gray-500 font-medium flex items-center gap-1.5">
                      <FaDatabase className="text-gray-400" /> Requested Plan
                    </span>
                    <span className="font-bold text-[#00c875] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {vaultSuccessModal.planName} ({vaultSuccessModal.storageDisplay})
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 font-medium flex items-center gap-1.5">
                      <FaClock className="text-gray-400" /> Approval Status
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      Pending Business Owner
                    </span>
                  </div>
                </div>

                {/* Step Flow indicator */}
                <div className="bg-slate-900 text-white rounded-xl p-3.5 text-left text-xs space-y-2">
                  <p className="font-semibold text-slate-300 text-[11px] uppercase tracking-wider">Workflow Progress:</p>
                  <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                    <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[10px]">✓</span>
                    <span>Proposal accepted & storage quota requested</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-300 text-[11px] font-medium">
                    <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-[10px]">2</span>
                    <span>Business Owner authorizes vault quota in Command Center</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                    <span className="w-4 h-4 rounded-full bg-slate-800 text-slate-500 font-bold flex items-center justify-center text-[10px]">3</span>
                    <span>Data Room documents & buyer NDA automatically unlock</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                  <Link
                    href="/business-owner/workspace-requests"
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    View in Command Center <FaExternalLinkAlt className="text-[10px]" />
                  </Link>
                  <button
                    onClick={() => {
                      setVaultSuccessModal(prev => ({ ...prev, isOpen: false }));
                      setActiveTab('deals');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#00c875] hover:bg-[#00b067] text-white rounded-xl font-bold text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FaCheck className="text-xs" /> View Deals Dashboard
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Pending Vault Modal (When clicking a locked deal) */}
      {pendingVaultModal.isOpen && pendingVaultModal.deal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[80] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100 p-6 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto text-2xl shadow-xs">
              <FaClock className="animate-pulse" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900">VDR Vault Pending Approval</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">
                {pendingVaultModal.isBuyer ? (
                  <>
                    The seller is currently provisioning the Virtual Data Room storage for <strong className="text-gray-800">{pendingVaultModal.deal.name}</strong>. Access to documents and NDA signing will unlock as soon as vault initialization is approved by the Business Owner.
                  </>
                ) : (
                  <>
                    Your storage quota request for <strong className="text-gray-800">{pendingVaultModal.deal.name}</strong> has been submitted. The data room vault is currently locked awaiting executive approval from the Business Owner.
                  </>
                )}
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 text-xs text-left space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Deal Name:</span>
                <span className="font-bold text-gray-800">{pendingVaultModal.deal.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Requested Plan:</span>
                <span className="font-bold text-[#00c875]">{pendingVaultModal.deal.storagePlan || 'Pro Deal Vault (50 GB)'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Vault Status:</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Under Executive Review
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              {!pendingVaultModal.isBuyer && (
                <Link
                  href="/business-owner/workspace-requests"
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  Open in Command Center <FaExternalLinkAlt className="text-[10px]" />
                </Link>
              )}
              <button
                onClick={() => setPendingVaultModal({ isOpen: false, deal: null, isBuyer: false })}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DealDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA] flex justify-center items-center text-gray-500 font-medium">Loading...</div>}>
      <DealDashboardContent />
    </Suspense>
  );
}
