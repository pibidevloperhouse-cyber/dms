"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft, FaSearch, FaEllipsisV, FaDownload, FaTimes, FaRegClock, FaFolder, FaFolderOpen, FaPowerOff, FaLock, FaCheckCircle, FaRegCircle, FaThLarge, FaBriefcase, FaUser, FaChartLine, FaRegBell } from "react-icons/fa";
import { Calendar, Folder, Building2 } from "lucide-react";
import { useRouter } from "next/navigation";
import NDAModal from "../../../../components/NDAModal";

export default function TrackerPage() {
  const [requests, setRequests] = useState([]);
  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const router = useRouter();

  // NDA Modal State
  const [showNDAModal, setShowNDAModal] = useState(false);
  const [ndaTarget, setNdaTarget] = useState(null);

  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    setIsMounted(true);
    const role = localStorage.getItem('userRole');
    if (!role) {
      router.push('/dms/login');
      return;
    }
    const fetchRequests = async () => {
      const buyerId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      if (!buyerId) return;
      try {
        const res = await fetch(`/api/dms/tracker?buyerId=${buyerId}&role=${userRole || ''}`);
        if (res.ok) {
          const data = await res.json();
          let serverReqs = data.requests || [];

          try {
            localStorage.removeItem('my_requested_teasers');
          } catch (e) {}

          setRequests(serverReqs);
        }
      } catch (err) {
        console.error("Failed to fetch tracker requests:", err);
      }
    };
    fetchRequests();
  }, [router]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const getStatusDot = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-yellow-500';
    }
  };

  const filteredRequests = requests.filter(r => {
    const matchesSearch =
      (r.fullName || '')?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.company || '')?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.projectName || '')?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const pendingCount = requests.filter(r => r.status?.toLowerCase() === 'pending').length;

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('companyId');
    localStorage.removeItem('userName');
    router.push('/dms/login');
  };

  if (!isMounted) {
    return (
      <div className="flex min-h-screen bg-[#f8fafc]">
        
        <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc]"></div>
      </div>
    );
  }

  return (
    <div className="w-full">
        
        {/* Top Header */}
        

        <div className="pt-8 px-4 md:px-8 pb-12 max-w-[1400px] w-full mx-auto">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 md:mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 mb-1.5 md:mb-2">Deal Access Requests</h1>
            <p className="text-gray-500 text-xs sm:text-sm">Review investor profiles and control access to the data room.</p>
          </div>

          <div className="flex flex-col sm:flex-row md:items-center gap-2.5 md:gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <FaSearch className="absolute left-3.5 md:left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search investors or companies..."
                className="pl-10 md:pl-9 pr-4 py-2.5 md:py-2 bg-white border border-gray-200 rounded-xl md:rounded text-xs sm:text-sm focus:outline-none focus:border-[#b48629] focus:ring-1 focus:ring-[#b48629] w-full"
              />
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 md:gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-auto bg-white border border-gray-200 rounded-xl md:rounded py-2.5 md:py-2 px-3 text-xs sm:text-sm font-medium text-gray-700 focus:outline-none focus:border-[#b48629]"
              >
                <option value="All">All statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <button
                type="button"
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-xl md:rounded py-2.5 md:py-2 px-4 text-xs sm:text-sm font-semibold md:font-medium text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <FaDownload className="text-gray-500 text-xs" /> Export
              </button>
            </div>
          </div>
        </div>

        {/* Table / Cards Container */}
        <div className="bg-white border border-gray-200 rounded-2xl md:rounded-lg shadow-sm overflow-hidden">

          {/* Toolbar */}
          <div className="px-4 sm:px-6 py-3.5 md:py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
            <div className="flex items-center gap-2.5 md:gap-3">
              <span className="font-bold text-sm text-gray-900">All requests</span>
              <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2.5 py-0.5 rounded-full">{requests.length}</span>
            </div>
            {pendingCount > 0 && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                <FaRegClock /> {pendingCount} awaiting review
              </div>
            )}
          </div>

          {/* Mobile Request Cards */}
          <div className="md:hidden p-3.5 space-y-3 bg-[#fcfdfe]">
            {filteredRequests.length === 0 ? (
              <div className="py-10 text-center text-gray-500 text-xs sm:text-sm">
                No access requests found.
              </div>
            ) : (
              filteredRequests.map((req) => {
                const isApproved = req.status?.toLowerCase() === 'approved' || req.status?.toLowerCase() === 'accepted';
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="flex items-center gap-1.5 text-xs text-gray-600 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{req.dateSubmitted || 'Just now'}</span>
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusColor(req.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(req.status)}`}></span>
                        {req.status}
                      </span>
                    </div>

                    <div className="mb-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (isApproved) {
                            sessionStorage.setItem('marketplaceTab', 'workspace');
                            router.push('/dms/marketplace/workspace');
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold text-gray-900 bg-slate-100 px-2.5 py-1 rounded-lg transition-all ${
                          isApproved ? 'hover:bg-[#00c875]/10 hover:text-[#008f70] cursor-pointer' : ''
                        }`}
                      >
                        <Folder className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                        <span>{req.projectName || 'Unknown'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                        {req.fullName?.split(' ').map(n => n[0]).join('') || '??'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{req.fullName}</p>
                        <p className="text-xs text-gray-500 truncate">{req.email}</p>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-gray-100 grid grid-cols-3 divide-x divide-gray-100 items-center">
                      <div className="flex items-start gap-2 pr-2 min-w-0">
                        <Building2 className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-900 truncate">{req.company}</p>
                          <p className="text-[11px] text-gray-500 truncate">{req.investorType || req.jobTitle}</p>
                        </div>
                      </div>

                      <div
                        onClick={() => {
                          if (req.ndaStatus !== 'signed' && isApproved) {
                            setNdaTarget({
                              proposalId: req.id,
                              dealId: req.dealId,
                              projectId: req.projectId,
                              projectName: req.projectName,
                              dealName: req.company
                            });
                            setShowNDAModal(true);
                          }
                        }}
                        className={`flex items-center justify-center gap-2 px-2 ${
                          req.ndaStatus !== 'signed' && isApproved ? 'cursor-pointer' : ''
                        }`}
                      >
                        <Image
                          src={req.ndaStatus === 'signed' ? '/images/verifyed_nda.jpeg' : '/images/lock nda.png'}
                          alt={req.ndaStatus === 'signed' ? 'NDA Signed' : 'NDA Pending'}
                          width={26}
                          height={26}
                          className="rounded-md shrink-0"
                        />
                        <span className="text-xs font-semibold text-gray-700">NDA</span>
                      </div>

                      <div className="flex items-center justify-center pl-2">
                        {isApproved ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (req.ndaStatus === 'signed') {
                                sessionStorage.removeItem(`deal_activeTab_${req.projectId}`);
                                router.push(`/dms/deal?projectId=${req.projectId}&projectName=${encodeURIComponent(req.projectName || 'Project')}`);
                              } else {
                                sessionStorage.setItem('marketplaceTab', 'workspace');
                                router.push('/dms/marketplace/workspace');
                              }
                            }}
                            className="flex items-center gap-1.5 text-xs font-bold text-gray-800 hover:text-[#008f70] transition-colors cursor-pointer"
                          >
                            <FaFolder className="text-[#00c875] text-base shrink-0" />
                            <span>Deal</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                            <FaLock className="text-sm shrink-0" />
                            <span>Deal</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-gray-200 text-[10px] uppercase tracking-widest text-gray-500">
                  <th className="py-4 px-6 font-bold">Date Submitted</th>
                  <th className="py-4 px-6 font-bold">Deal / Project</th>
                  <th className="py-4 px-6 font-bold">Full Name & Email</th>
                  <th className="py-4 px-6 font-bold">Company & Title</th>
                  <th className="py-4 px-6 font-bold">Investor Type</th>
                  <th className="py-4 px-6 font-bold">Status</th>
                  <th className="py-4 px-6 font-bold text-center">NDA</th>
                  <th className="py-4 px-6 font-bold text-center">Deal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-gray-500 text-sm">
                      No access requests found.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => (
                    <tr
                      key={req.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6 text-sm text-gray-600 whitespace-nowrap">
                        {req.dateSubmitted || 'Just now'}
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={() => {
                            if (req.status?.toLowerCase() === 'approved' || req.status?.toLowerCase() === 'accepted') {
                              sessionStorage.setItem('marketplaceTab', 'workspace');
                              router.push('/dms/marketplace/workspace');
                            }
                          }}
                          className={`text-xs font-bold text-gray-900 bg-gray-100 px-2.5 py-1.5 rounded transition-all text-left ${(req.status?.toLowerCase() === 'approved' || req.status?.toLowerCase() === 'accepted') ? 'hover:bg-[#00c875]/10 hover:text-[#008f70] cursor-pointer' : ''}`}
                        >
                          {req.projectName || 'Unknown'}
                        </button>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {req.fullName?.split(' ').map(n => n[0]).join('') || '??'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{req.fullName}</p>
                            <p className="text-xs text-gray-500">{req.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm font-bold text-gray-900">{req.company}</p>
                        <p className="text-xs text-gray-500">{req.jobTitle}</p>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-700">
                        {req.investorType}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(req.status)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(req.status)}`}></span>
                          {req.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        {req.ndaStatus === 'signed' ? (
                          <div className="flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity" title="NDA Signed">
                            <Image src="/images/verifyed_nda.jpeg" alt="NDA Signed" width={32} height={32} className="rounded-md" />
                          </div>
                        ) : (
                          <div
                            className="flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                            title="Sign NDA"
                            onClick={() => {
                              if (req.status?.toLowerCase() === 'approved' || req.status?.toLowerCase() === 'accepted') {
                                setNdaTarget({
                                  proposalId: req.id,
                                  dealId: req.dealId,
                                  projectId: req.projectId,
                                  projectName: req.projectName,
                                  dealName: req.company
                                });
                                setShowNDAModal(true);
                              }
                            }}
                          >
                            <Image src="/images/lock nda.png" alt="NDA Pending" width={32} height={32} className="rounded-md" />
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {req.status?.toLowerCase() === 'approved' || req.status?.toLowerCase() === 'accepted' ? (
                          <button
                            onClick={() => {
                              if (req.ndaStatus === 'signed') {
                                sessionStorage.removeItem(`deal_activeTab_${req.projectId}`);
                                router.push(`/dms/deal?projectId=${req.projectId}&projectName=${encodeURIComponent(req.projectName || 'Project')}`);
                              } else {
                                sessionStorage.setItem('marketplaceTab', 'workspace');
                                router.push('/dms/marketplace/workspace');
                              }
                            }}
                            title={req.ndaStatus === 'signed' ? "Open Deal" : "Go to Workspace"}
                            className="p-2 text-[#00c875] hover:bg-[#00c875]/10 rounded-full transition-colors flex items-center justify-center mx-auto cursor-pointer"
                          >
                            <FaFolderOpen className="text-lg" />
                          </button>
                        ) : (
                          <div className="p-2 text-gray-300 flex items-center justify-center mx-auto" title="Locked until approved">
                            <FaLock className="text-lg" />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* NDA Modal */}
      <NDAModal
        isOpen={showNDAModal}
        onClose={() => setShowNDAModal(false)}
        projectName={ndaTarget?.projectName}
        companyName={ndaTarget?.dealName}
        onAccept={async (signatureData) => {
          if (ndaTarget && (ndaTarget.proposalId || ndaTarget.projectId)) {
            try {
              const res = await fetch('/api/dms/tracker/sign-nda', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  proposalId: ndaTarget.proposalId,
                  projectId: ndaTarget.projectId,
                  dealId: ndaTarget.dealId,
                  buyerId: localStorage.getItem('userId'),
                  signatureData
                })
              });

              if (res.ok) {
                // Update local state to show signed status immediately
                setRequests(prev => prev.map(r => 
                  (r.id === ndaTarget.proposalId || (ndaTarget.projectId && r.projectId === ndaTarget.projectId)) 
                    ? { ...r, ndaStatus: 'signed' } 
                    : r
                ));
                setShowNDAModal(false);
                sessionStorage.setItem('marketplaceTab', 'workspace');
                router.push('/dms/marketplace/workspace');
              } else {
                console.error("Failed to sign NDA");
                alert("Failed to save signature. Please try again.");
              }
            } catch (err) {
              console.error("Error signing NDA:", err);
            }
          }
        }}
      />
    </div>
  );
}
