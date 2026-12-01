"use client";

import React, { useState, useMemo } from "react";
import {
  METRIC_CONFIGS,
  TIMEFRAMES,
  getMetricTrendData
} from "../../services/overviewAnalyticsService";
import LineChartAnalysis from "./LineChartAnalysis";

/**
 * AnalysisBoard - Clean, Realistic Deal Flow Analysis Board
 * 
 * Dynamically presents line chart trends based on card selection
 * without visual clutter or redundant metrics.
 */
export default function AnalysisBoard({
  selectedMetric,
  counts = {},
  onSelectMetric
}) {
  const [timeframe, setTimeframe] = useState(TIMEFRAMES.MONTHLY);

  const metricConfig = METRIC_CONFIGS[selectedMetric] || METRIC_CONFIGS.matching_opportunities;

  const currentCount = useMemo(() => {
    switch (selectedMetric) {
      case 'matching_opportunities':
        return counts.opportunitiesCount ?? 2;
      case 'active_pipelines':
        return counts.pipelinesCount ?? 2;
      case 'pending_nda':
        return counts.pendingNdaCount ?? 0;
      case 'completed_nda':
        return counts.completedNdaCount ?? 4;
      default:
        return 0;
    }
  }, [selectedMetric, counts]);

  const trendData = useMemo(() => {
    return getMetricTrendData(selectedMetric, timeframe, currentCount);
  }, [selectedMetric, timeframe, currentCount]);

  const accentColor = metricConfig.accentColor;

  return (
    <div
      className="bg-white rounded-2xl border border-gray-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-4 sm:p-6 md:p-8 mb-8 md:mb-10 transition-all duration-300"
      style={{ borderTop: `3px solid ${accentColor}` }}
    >
      {/* Header with Title and Timeframe Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 md:mb-6">
        <div>
          <h2 className="text-lg md:text-xl font-extrabold text-gray-900 tracking-tight">
            {metricConfig.chartTitle}
          </h2>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {metricConfig.subtitle}
          </p>
        </div>

        {/* Timeframe Tabs */}
        <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center bg-gray-100 p-1 rounded-xl gap-1">
          {[TIMEFRAMES.WEEKLY, TIMEFRAMES.MONTHLY, TIMEFRAMES.QUARTERLY].map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                timeframe === tf
                  ? "text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              style={timeframe === tf ? { backgroundColor: accentColor } : {}}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Realistic Line Chart */}
      <div className="w-full">
        <LineChartAnalysis
          data={trendData}
          metricConfig={metricConfig}
          height={220}
        />
      </div>
    </div>
  );
}
