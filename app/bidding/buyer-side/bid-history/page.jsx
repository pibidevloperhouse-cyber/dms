"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BiddingHeaderNav from '@/components/bidding/BiddingHeaderNav';

export default function BidHistoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [bid, setBid] = useState(null);
  const [round, setRound] = useState(null);

  const fetchBidHistory = async () => {
    try {
      let buyerId = '';
      try {
        const raw = localStorage.getItem('vdr_session');
        if (raw) {
          const user = JSON.parse(raw);
          if (user.id) buyerId = user.id;
        }
      } catch (e) {}

      const res = await fetch(`/api/bidding/bids?role=guest_admin${buyerId ? `&buyerId=${encodeURIComponent(buyerId)}` : ''}`);
      if (res.ok) {
        const data = await res.json();
        setBid(data.myBid || null);
        if (data.round) setRound(data.round);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBidHistory();
  }, []);

  const handleMatchCounter = async () => {
    const targetBidId = bid?.id || bid?.buyerId;
    if (!targetBidId) return;
    const counterAmountFormatted = bid?.counterOffer?.amountFormatted || '';
    try {
      const res = await fetch(`/api/bidding/bids/${targetBidId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MATCH_COUNTER', requesterRole: 'guest_admin' })
      });
      if (res.ok) {
        alert(`Counter-offer matched at ${counterAmountFormatted}!`);
        router.push('/bidding/buyer-side/my-bid');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const historyItems = (bid?.history || []).slice().reverse();
  const dealName = round?.dealName || 'Active Deal';

  return (
    <div className="bg-[#F8F9FB] text-slate-900 font-sans text-[14px] leading-relaxed min-h-screen antialiased">
      <BiddingHeaderNav portal="buyer" activeTab="bid-history" />

      <div className="max-w-[1280px] mx-auto pb-8">
        <div className="pt-4 sm:pt-6 px-3.5 sm:px-7 flex justify-between items-start">
          <div>
            <h1 className="text-lg sm:text-[22px] font-bold text-slate-900 m-0 tracking-tight">Bid history</h1>
            <div className="text-xs sm:text-[13px] text-slate-500 font-normal mt-1">Every version you've submitted on {dealName}, in order</div>
          </div>
        </div>

        <div className="mt-3 sm:mt-5 ml-3 mr-5 sm:mx-7">
          {!bid ? (
            <div className="bg-white border-2 border-gray-300 rounded-xl p-5 sm:p-6 text-center shadow-md shadow-gray-300/80">
              <div className="text-sm sm:text-[15px] font-bold text-slate-900">No bid proposals submitted yet</div>
              <div className="text-xs sm:text-[13px] text-slate-500 mt-1">
                Submit your initial proposal in the My Bid section to view your timeline here.
              </div>
            </div>
          ) : historyItems.length === 0 ? (
            <div className="flex gap-2.5 sm:gap-4 py-1.5 sm:py-2.5">
              <div className="flex flex-col items-center shrink-0 w-4 sm:w-5 pt-1">
                <div className="w-3 h-3 rounded-full bg-amber-50 border-2 border-amber-500"></div>
              </div>
              <div className="flex-1 min-w-0 bg-white border-2 border-gray-300 rounded-xl p-3 sm:p-4 shadow-md shadow-gray-300/80">
                <div className="flex flex-wrap justify-between items-center gap-1">
                  <span className="text-[13px] sm:text-[14px] font-bold text-slate-900">Current offer — {bid.offer || '—'}</span>
                  <span className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium">Latest</span>
                </div>
                <div className="text-[11.5px] sm:text-xs text-slate-600 mt-1">
                  {bid.cash || '—'} cash / {bid.stock || '—'} stock{bid.close ? ` · Expected close ${bid.close}` : ''}
                </div>
              </div>
            </div>
          ) : (
            historyItems.map((item, idx) => {
              const isLatest = idx === 0;
              const isCounter = item.event?.includes('Counter');

              return (
                <div key={idx} className="flex gap-2.5 sm:gap-4 py-1.5 sm:py-2.5">
                  <div className="flex flex-col items-center shrink-0 w-4 sm:w-5 pt-1">
                    <div className={`w-3 h-3 rounded-full border-2 ${
                      isCounter ? 'bg-amber-50 border-amber-500' : isLatest ? 'bg-teal-50 border-[#006666]' : 'bg-white border-slate-300'
                    }`}></div>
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
                    <div className="text-[11.5px] sm:text-xs text-slate-600 mt-1 leading-snug">{item.note}</div>
                    {isCounter && (
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        <button
                          onClick={handleMatchCounter}
                          className="text-[12.5px] font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer border border-slate-900 bg-slate-900 text-white hover:opacity-90 transition-opacity shadow-xs"
                        >
                          Match counter
                        </button>
                        <Link
                          href="/bidding/buyer-side/my-bid"
                          className="text-[12.5px] font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer border border-slate-200 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900 transition-colors shadow-xs"
                        >
                          Send revised offer
                        </Link>
                      </div>
                    )}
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
