"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import BiddingHeaderNav from '@/components/bidding/BiddingHeaderNav';

export default function SellerBidHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [bidsList, setBidsList] = useState([]);
  const [selectedBidId, setSelectedBidId] = useState(null);
  const [activeBid, setActiveBid] = useState(null);
  const [round, setRound] = useState(null);

  const fetchBidHistory = async () => {
    try {
      const res = await fetch('/api/bidding/bids?role=super_admin');
      if (res.ok) {
        const data = await res.json();
        if (data.bids) {
          const list = Object.values(data.bids || {});
          setBidsList(list);
          if (list.length > 0) {
            let target = null;
            if (selectedBidId) {
              target = list.find((b) => b.id === selectedBidId || b.buyerId === selectedBidId);
            }
            if (!target) {
              target = list[0];
            }
            setActiveBid(target);
          }
        }
        if (data.round) setRound(data.round);
      }
    } catch (e) {
      console.error('Error fetching bid history on seller side:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBidHistory();

    const handleBidUpdate = () => fetchBidHistory();
    const interval = setInterval(fetchBidHistory, 4000);

    if (typeof window !== 'undefined') {
      window.addEventListener('bid_submitted', handleBidUpdate);
      window.addEventListener('focus', handleBidUpdate);
      return () => {
        clearInterval(interval);
        window.removeEventListener('bid_submitted', handleBidUpdate);
        window.removeEventListener('focus', handleBidUpdate);
      };
    }
    return () => clearInterval(interval);
  }, [selectedBidId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#F8F9FB]">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const historyItems = (activeBid?.history || []).slice().reverse();
  const dealName = round?.dealName || 'Active Deal';

  return (
    <div className="bg-[#F8F9FB] text-slate-900 font-sans text-[14px] leading-relaxed min-h-screen antialiased pb-12">
      {/* Top Bidding Navigation Tabs + Right Corner Notification Bell */}
      <BiddingHeaderNav portal="seller" activeTab="bid-history" />

      <div className="max-w-[1280px] mx-auto pb-8">
        {/* Page Title & Subtitle matching buyer side */}
        <div className="pt-4 sm:pt-6 px-3.5 sm:px-7 flex justify-between items-start flex-wrap gap-3">
          <div>
            <h1 className="text-lg sm:text-[22px] font-bold text-slate-900 m-0 tracking-tight">Bid history</h1>
            <div className="text-xs sm:text-[13px] text-slate-500 font-normal mt-1">
              Every version submitted by <strong className="font-semibold text-slate-700">{activeBid?.name || 'Buyer'}</strong> on {dealName}, in order
            </div>
          </div>
        </div>

        {/* Timeline List matching buyer side structure */}
        <div className="mt-3 sm:mt-5 ml-3 mr-5 sm:mx-7">
          {!activeBid ? (
            <div className="bg-white border-2 border-gray-300 rounded-xl p-5 sm:p-6 text-center shadow-md shadow-gray-300/80">
              <div className="text-sm sm:text-[15px] font-bold text-slate-900">No Active Proposals Found</div>
              <div className="text-xs sm:text-[13px] text-slate-500 mt-1">
                Awaiting initial proposal submission from invited buyers.
              </div>
            </div>
          ) : historyItems.length === 0 ? (
            <div className="flex gap-2.5 sm:gap-4 py-1.5 sm:py-2.5">
              <div className="flex flex-col items-center shrink-0 w-4 sm:w-5 pt-1">
                <div className="w-3 h-3 rounded-full bg-teal-50 border-2 border-[#006666]"></div>
              </div>
              <div className="flex-1 min-w-0 bg-white border-2 border-gray-300 rounded-xl p-3 sm:p-4 shadow-md shadow-gray-300/80">
                <div className="flex flex-wrap justify-between items-center gap-1">
                  <span className="text-[13px] sm:text-[14px] font-bold text-slate-900">
                    Current offer — {activeBid.offer || '—'}
                  </span>
                  <span className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium">Latest</span>
                </div>
                <div className="text-[11.5px] sm:text-xs text-slate-600 mt-1">
                  {activeBid.cash || '—'} cash / {activeBid.stock || '—'} stock{activeBid.close ? ` · Expected close ${activeBid.close}` : ''}
                </div>
              </div>
            </div>
          ) : (
            historyItems.map((item, idx) => {
              const isLatest = idx === 0;
              const isCounter = item.event?.toLowerCase().includes('counter');

              return (
                <div key={idx} className="flex gap-2.5 sm:gap-4 py-1.5 sm:py-2.5">
                  <div className="flex flex-col items-center shrink-0 w-4 sm:w-5 pt-1">
                    <div
                      className={`w-3 h-3 rounded-full border-2 ${isCounter
                          ? 'bg-amber-50 border-amber-500'
                          : isLatest
                            ? 'bg-teal-50 border-[#006666]'
                            : 'bg-white border-slate-300'
                        }`}
                    ></div>
                    {idx < historyItems.length - 1 && (
                      <div className="w-[1.5px] flex-1 bg-slate-200 mt-1.5 -mb-3 sm:-mb-4"></div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 bg-white border-2 border-gray-300 rounded-xl p-3 sm:p-4 shadow-md shadow-gray-300/80">
                    <div className="flex flex-wrap justify-between items-center gap-1">
                      <span className="text-[13px] sm:text-[14px] font-bold text-slate-900">{item.event}</span>
                      <span className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium">{item.date}</span>
                    </div>

                    {item.amount && (
                      <div className="text-base sm:text-[18px] font-bold mt-1 text-slate-900 flex flex-wrap items-center gap-2 tracking-tight">
                        {item.amount}
                        {isCounter && (
                          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            Seller counter
                          </span>
                        )}
                      </div>
                    )}

                    <div className="text-[11.5px] sm:text-xs text-slate-600 mt-1 leading-snug">
                      {item.note || `${activeBid?.cash || '75%'} cash / ${activeBid?.stock || '25%'} stock · Expected close ${activeBid?.close || 'Dec 2026'}`}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
