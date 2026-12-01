"use client";

import React from "react";

/**
 * OverviewStatCard - Clean, Realistic KPI Card
 * 
 * Preserves the pristine look from the overview page while supporting
 * interactive click selection to switch the line chart analysis.
 */
export default function OverviewStatCard({
  id,
  title,
  value,
  isSelected = false,
  onClick,
  accentColor = "#008f70"
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(id)}
      aria-pressed={isSelected}
      className={`bg-white py-5 px-4 sm:py-6 md:py-7 rounded-xl flex flex-col items-center justify-center text-center transition-all duration-200 cursor-pointer w-full focus:outline-none ${
        isSelected
          ? "border-2 shadow-md ring-2 ring-opacity-20"
          : "border border-gray-200 shadow-[0_2px_15px_rgb(0,0,0,0.02)] hover:shadow-md hover:border-gray-300"
      }`}
      style={{
        borderColor: isSelected ? accentColor : undefined,
        ...(isSelected ? { boxShadow: `0 4px 18px -2px ${accentColor}20` } : {})
      }}
    >
      <h3 className="text-3xl md:text-4xl font-black text-gray-900 mb-1">{value}</h3>
      <p className="text-xs md:text-sm font-bold text-gray-500 leading-snug">{title}</p>
    </button>
  );
}
