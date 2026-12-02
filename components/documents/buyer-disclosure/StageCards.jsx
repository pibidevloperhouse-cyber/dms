"use client";

import React from 'react';

export default function StageCards({
    stages = [],
    activeStageId,
    onSelectStage,
    onOpenAccessModal
}) {
    // Deduplicate stages to guarantee no duplicate stage cards render (fixes img1)
    const uniqueStages = React.useMemo(() => {
        const result = [];
        const seen = new Set();
        for (const stage of (stages || [])) {
            const key = stage.stageNumber ?? stage.name ?? stage.id;
            if (!seen.has(key)) {
                seen.add(key);
                result.push(stage);
            }
        }
        return result;
    }, [stages]);

    const activeStage = uniqueStages.find((s) => s.id === activeStageId || s.stageNumber === activeStageId) || uniqueStages[0];

    return (
        <>
            {/* Mobile Compact Stage Stepper + Active Stage Access */}
            <div className="md:hidden space-y-2">
                <div className="relative bg-white rounded-xl border border-slate-200 px-4 py-2.5 shadow-2xs">
                    {/* Connecting line behind 1, 2, 3 circles */}
                    {uniqueStages.length > 1 && (
                        <div
                            aria-hidden="true"
                            className="absolute top-[24px] left-12 right-12 h-[2px] bg-slate-200"
                        />
                    )}
                    <div className="relative z-10 flex items-start justify-between gap-2">
                        {uniqueStages.map((stage, idx) => {
                            const isActive = stage.id === activeStage?.id;
                            const num = stage.stageNumber || idx + 1;
                            return (
                                <button
                                    key={`m-${stage.id}`}
                                    type="button"
                                    onClick={() => onSelectStage?.(stage.id)}
                                    className="flex flex-col items-center gap-1 flex-1 min-w-0 cursor-pointer"
                                >
                                    <span
                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                            isActive
                                                ? 'bg-brand text-white ring-4 ring-[var(--brand-soft)] shadow-xs'
                                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                                        }`}
                                    >
                                        {num}
                                    </span>
                                    <span className={`text-[10.5px] font-bold truncate max-w-full ${isActive ? 'text-brand' : 'text-slate-500'}`}>
                                        {stage.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {activeStage && (
                    <div className="bg-white rounded-xl border border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2 shadow-2xs">
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 rounded-full bg-brand-soft text-brand flex items-center justify-center font-bold text-[11px] shrink-0">
                                {activeStage.stageNumber || '1'}
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate">{activeStage.name}</p>
                                <p className="text-[10.5px] text-slate-400 font-medium">
                                    {activeStage.buyerAccess === 'can_view' ? 'Buyer access enabled' : 'Buyer access locked'}
                                </p>
                            </div>
                        </div>
                        {activeStage.buyerAccess === 'can_view' ? (
                            <button
                                type="button"
                                onClick={() => onOpenAccessModal?.(activeStage, 'revoke')}
                                className="px-3 py-1.5 text-[11px] font-bold text-rose-700 bg-white border border-rose-300 rounded-lg shrink-0"
                            >
                                Revoke access
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => onOpenAccessModal?.(activeStage, 'grant')}
                                className="px-3 py-1.5 text-[11px] font-bold text-white bg-brand rounded-lg shrink-0"
                            >
                                Grant access
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Desktop Stage Cards Grid */}
            <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 my-2">
            {uniqueStages.map((stage) => {
                const isActive = stage.id === activeStageId || stage.stageNumber === activeStageId;
                const canBuyerAccess = stage.buyerAccess === 'can_view';
                const count = stage.itemCount ?? (stage.items ? stage.items.length : 0);

                return (
                    <div
                        key={stage.id}
                        onClick={() => onSelectStage?.(stage.id)}
                        className={`bg-white rounded-xl p-4 flex items-center justify-between cursor-pointer transition-all duration-150 shadow-2xs hover:shadow-xs ${isActive
                            ? 'border-2 border-[#0e7490] ring-1 ring-[#0e7490]/20'
                            : 'border border-slate-200 hover:border-slate-300'
                            }`}
                    >
                        {/* Left: Icon + Title & items count */}
                        <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                                {stage.stageNumber || '1'}
                            </div>

                            <div>
                                <h3 className="text-[14px] font-bold text-slate-900 leading-tight">
                                    {stage.name}
                                </h3>
                                <p className="text-[12px] font-medium text-slate-400 mt-0.5">
                                    {count} {count === 1 ? 'item' : 'items'}
                                </p>
                            </div>
                        </div>

                        {/* Right: Action Button (matching img2 exactly) */}
                        <div className="shrink-0 pl-3">
                            {canBuyerAccess ? (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenAccessModal?.(stage, 'revoke');
                                    }}
                                    className="px-3.5 py-1.5 text-xs font-semibold text-[#8B0000] bg-white border border-rose-300 hover:bg-rose-50 rounded-lg transition-colors shadow-2xs"
                                >
                                    Revoke access
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenAccessModal?.(stage, 'grant');
                                    }}
                                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0e6f7c] hover:bg-[#09525c] active:bg-[#073c44] rounded-lg transition-colors shadow-2xs"
                                >
                                    Grant access
                                </button>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
        </>
    );
}
