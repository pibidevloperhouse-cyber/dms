"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Gavel, History, MessageSquare, FileText, FileCheck2 } from 'lucide-react';
import BiddingNotificationBell from './BiddingNotificationBell';

export default function BiddingHeaderNav({ portal = 'buyer', activeTab = 'bidding' }) {
  const isBuyer = portal === 'buyer';
  const [isTermSheetTransmitted, setIsTermSheetTransmitted] = useState(false);
  const [isSpaVisible, setIsSpaVisible] = useState(false);

  useEffect(() => {
    if (!isBuyer) return;

    let isMounted = true;
    const checkStatus = async () => {
      try {
        const [tsRes, spaRes] = await Promise.all([
          fetch('/api/bidding/term-sheet'),
          fetch('/api/bidding/spa')
        ]);

        if (tsRes.ok) {
          const data = await tsRes.json();
          const ts = data?.termSheet;
          const transmitted = Boolean(
            ts && (
              ts.status === 'sent_to_buyer' ||
              ts.status === 'signed' ||
              ts.status === 'signed_by_buyer' ||
              ts.status === 'executed' ||
              ts.signatures?.buyer
            )
          );
          const isTSSigned = Boolean(
            ts && (
              ts.status === 'signed' ||
              ts.status === 'signed_by_buyer' ||
              ts.status === 'executed' ||
              ts.signatures?.buyer
            )
          );
          if (isMounted) {
            setIsTermSheetTransmitted(transmitted);
            if (isTSSigned) setIsSpaVisible(true);
          }
        }

        if (spaRes.ok) {
          const spaData = await spaRes.json();
          if (spaData?.spa && (spaData.spa.status === 'dispatched' || spaData.spa.status === 'executed')) {
            if (isMounted) setIsSpaVisible(true);
          }
        }

        try {
          const rawSpa = localStorage.getItem('dms_spa_agreement_dispatched');
          if (rawSpa && isMounted) {
            setIsSpaVisible(true);
          }
        } catch (_) { }
      } catch (err) {
        // silent catch
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 8000);
    const handleEvents = () => checkStatus();

    window.addEventListener('storage', handleEvents);
    window.addEventListener('bid_submitted', handleEvents);
    window.addEventListener('focus', handleEvents);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener('storage', handleEvents);
      window.removeEventListener('bid_submitted', handleEvents);
      window.removeEventListener('focus', handleEvents);
    };
  }, [isBuyer]);

  const buyerTabs = [
    { id: 'my-bid', label: 'My Bid & Proposal', mobileLabel: 'My Bid', icon: Gavel, href: '/bidding/buyer-side/my-bid' },
    { id: 'bid-history', label: 'Bid History', mobileLabel: 'History', icon: History, href: '/bidding/buyer-side/bid-history' },
    { id: 'messages', label: 'Messages', mobileLabel: 'Messages', icon: MessageSquare, href: '/bidding/buyer-side/messages' },
    ...(isTermSheetTransmitted
      ? [{ id: 'term-sheet', label: 'Term Sheet', mobileLabel: 'Term Sheet', icon: FileText, href: '/bidding/buyer-side/term-sheet' }]
      : []),
    ...(isSpaVisible
      ? [{ id: 'spa', label: 'SPA Agreement', mobileLabel: 'SPA', icon: FileCheck2, href: '/bidding/buyer-side/spa' }]
      : [])
  ];

  const sellerTabs = [
    { id: 'bidding', label: 'Bidding Ledger', mobileLabel: 'Ledger', icon: Gavel, href: '/bidding/seller-side' },
    { id: 'bid-history', label: 'Bid History', mobileLabel: 'History', icon: History, href: '/bidding/seller-side/bid-history' },
    { id: 'messages', label: 'Messages', mobileLabel: 'Messages', icon: MessageSquare, href: '/bidding/seller-side/messages' },
    { id: 'term-sheet', label: 'Term Sheet', mobileLabel: 'Term Sheet', icon: FileText, href: '/bidding/seller-side/term-sheet' },
    { id: 'spa', label: 'SPA Agreement', mobileLabel: 'SPA', icon: FileCheck2, href: '/bidding/seller-side/spa' }
  ];

  const tabs = isBuyer ? buyerTabs : sellerTabs;

  return (
    <>
      <div className="sticky top-0 z-40 sm:min-h-[72px] flex flex-col sm:flex-row sm:items-stretch justify-between px-3 sm:px-8 border-b border-slate-200 bg-white shadow-2xs">
        {/* Mobile Top Bar / Desktop Left Nav */}
        <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-4 py-2 sm:py-0 sm:overflow-x-auto">
          {/* Back Link to Deal Workflow */}
          <Link
            href="/deal-workflow"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] font-semibold text-slate-700 sm:text-slate-600 hover:text-[#006666] px-2.5 py-1.5 sm:px-0 sm:py-3 sm:pr-4 rounded-lg sm:rounded-none bg-slate-50 sm:bg-transparent border border-slate-200/80 sm:border-0 sm:border-r sm:border-slate-200 transition-colors shrink-0"
            title="Return to Deal Workflow & Negotiation"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Deal Workflow</span>
          </Link>

          {/* Mobile-only Role Pill & Notification Bell */}
          <div className="flex sm:hidden items-center gap-2 shrink-0">
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
              {isBuyer ? 'Buyer Portal' : 'Seller Board'}
            </span>
            <BiddingNotificationBell role={isBuyer ? 'buyer' : 'seller'} />
          </div>

          {/* Desktop Bidding Navigation Tabs */}
          <div className="hidden sm:flex items-stretch gap-1.5 h-full overflow-x-auto">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={`inline-flex items-center px-4 py-6 text-[13.5px] font-semibold transition-all relative shrink-0 whitespace-nowrap ${isActive
                      ? 'text-[#006666]'
                      : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#006666] rounded-t-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Desktop Right Corner: Role Pill & Notification Bell */}
        <div className="hidden sm:flex items-center gap-3.5 py-0 shrink-0 self-center">
          <span className="text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
            {isBuyer ? 'Buyer Portal' : 'Seller Board'}
          </span>
          <BiddingNotificationBell role={isBuyer ? 'buyer' : 'seller'} />
        </div>
      </div>

      {/* Mobile-only Bottom Icon Navigation Bar */}
      <nav
        aria-label="Bidding navigation"
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] px-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-stretch justify-around h-[60px]">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-1 py-1.5 px-1 transition-colors relative ${isActive
                    ? 'text-[#006666]'
                    : 'text-slate-500 hover:text-slate-800'
                  }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-[#006666] rounded-b-full" />
                )}
                <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={isActive ? 2.4 : 1.8} />
                <span className={`text-[10px] leading-tight truncate max-w-full ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {tab.mobileLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
