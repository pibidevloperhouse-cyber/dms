"use client";

import React, { useState, useRef, useMemo } from "react";
import { buildSmoothSvgPath, buildSmoothSvgAreaPath } from "../../services/overviewAnalyticsService";

/**
 * LineChartAnalysis - Realistic, minimalist M&A activity line chart
 */
export default function LineChartAnalysis({
  data = [],
  metricConfig,
  height = 230
}) {
  const svgRef = useRef(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const W = 900;
  const H = height;
  const PL = 45; // Padding Left
  const PR = 25; // Padding Right
  const PT = 20; // Padding Top
  const PB = 35; // Padding Bottom

  const chartW = W - PL - PR;
  const chartH = H - PT - PB;

  // Determine Y-axis max with clean integer steps
  const { maxVal, minVal, yTicks } = useMemo(() => {
    if (!data || data.length === 0) return { maxVal: 5, minVal: 0, yTicks: [0, 1, 2, 3, 4, 5] };

    let m = 0;
    data.forEach((d) => {
      if (d.value > m) m = d.value;
    });

    const calculatedMax = Math.max(m + 1, 4);
    const tickStep = calculatedMax <= 6 ? 1 : Math.ceil(calculatedMax / 4);
    const ticks = [];
    for (let v = 0; v <= calculatedMax; v += tickStep) {
      ticks.push(v);
    }
    return { maxVal: ticks[ticks.length - 1], minVal: 0, yTicks: ticks };
  }, [data]);

  // Map coordinates
  const points = useMemo(() => {
    if (!data || data.length === 0) return [];
    const step = chartW / Math.max(data.length - 1, 1);

    return data.map((d, i) => {
      const x = PL + i * step;
      const normalizedY = (d.value - minVal) / (maxVal - minVal || 1);
      const y = PT + chartH - normalizedY * chartH;
      return { x, y, data: d, index: i };
    });
  }, [data, chartW, chartH, maxVal, minVal]);

  const linePath = useMemo(() => buildSmoothSvgPath(points), [points]);
  const areaPath = useMemo(() => buildSmoothSvgAreaPath(points, PT + chartH), [points, PT, chartH]);

  const handleMouseMove = (e) => {
    const svg = svgRef.current;
    if (!svg || points.length === 0) return;

    const rect = svg.getBoundingClientRect();
    const scaleX = W / rect.width;
    const mouseX = (e.clientX - rect.left) * scaleX;

    let closest = points[0];
    let minDist = Math.abs(mouseX - points[0].x);

    for (let i = 1; i < points.length; i++) {
      const dist = Math.abs(mouseX - points[i].x);
      if (dist < minDist) {
        minDist = dist;
        closest = points[i];
      }
    }

    const screenX = (closest.x / W) * 100;
    const screenY = (closest.y / H) * 100;

    setHoveredPoint({
      ...closest,
      percentX: screenX,
      percentY: screenY
    });
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  const accent = metricConfig?.accentColor || "#008f70";
  const gradientId = `grad_${metricConfig?.id || 'default'}`;

  const renderChart = (svgW, svgH, labelFontSize, isMobile = false) => {
    const padL = isMobile ? 34 : PL;
    const padR = isMobile ? 16 : PR;
    const padT = isMobile ? 18 : PT;
    const padB = isMobile ? 32 : PB;
    const cW = svgW - padL - padR;
    const cH = svgH - padT - padB;
    const step = cW / Math.max(data.length - 1, 1);

    const pts = data.map((d, i) => {
      const x = padL + i * step;
      const normalizedY = (d.value - minVal) / (maxVal - minVal || 1);
      const y = padT + cH - normalizedY * cH;
      return { x, y, data: d, index: i };
    });

    const lPath = buildSmoothSvgPath(pts);
    const aPath = buildSmoothSvgAreaPath(pts, padT + cH);
    const gradId = `${gradientId}_${isMobile ? 'm' : 'd'}`;

    const updateHoveredFromClientX = (svg, clientX) => {
      if (!svg || pts.length === 0) return;
      const rect = svg.getBoundingClientRect();
      const scaleX = svgW / rect.width;
      const mouseX = (clientX - rect.left) * scaleX;
      let closest = pts[0];
      let minDist = Math.abs(mouseX - pts[0].x);
      for (let i = 1; i < pts.length; i++) {
        const dist = Math.abs(mouseX - pts[i].x);
        if (dist < minDist) {
          minDist = dist;
          closest = pts[i];
        }
      }
      setHoveredPoint({
        ...closest,
        percentX: (closest.x / svgW) * 100,
        percentY: (closest.y / svgH) * 100
      });
    };

    const tooltipHorizontalStyle = hoveredPoint
      ? hoveredPoint.percentX < 18
        ? { left: "0px" }
        : hoveredPoint.percentX > 82
          ? { right: "0px" }
          : { left: `${hoveredPoint.percentX}%`, transform: "translateX(-50%)" }
      : {};

    const showBelow = hoveredPoint ? hoveredPoint.percentY < 35 : false;

    return (
      <div className="relative w-full overflow-visible">
        <svg
          ref={!isMobile ? svgRef : undefined}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto cursor-crosshair overflow-visible"
          onMouseMove={(e) => updateHoveredFromClientX(e.currentTarget, e.clientX)}
          onClick={(e) => updateHoveredFromClientX(e.currentTarget, e.clientX)}
          onTouchStart={(e) => {
            if (e.touches && e.touches[0]) {
              updateHoveredFromClientX(e.currentTarget, e.touches[0].clientX);
            }
          }}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.32" />
              <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Grid lines and Y-axis labels */}
          {yTicks.map((val) => {
            const y = padT + cH - ((val - minVal) / (maxVal - minVal || 1)) * cH;
            return (
              <g key={`y-${val}`}>
                <line
                  x1={padL}
                  x2={svgW - padR}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={labelFontSize}
                  fontWeight="600"
                  fill="#64748b"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          {aPath && (
            <path
              d={aPath}
              fill={`url(#${gradId})`}
              className="transition-all duration-300 ease-out"
            />
          )}

          {/* Main Line */}
          {lPath && (
            <path
              d={lPath}
              fill="none"
              stroke={accent}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300 ease-out"
            />
          )}

          {/* Points */}
          {pts.map((pt, idx) => (
            <circle
              key={`pt-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={hoveredPoint?.index === idx ? 6 : 4}
              fill="#ffffff"
              stroke={accent}
              strokeWidth={hoveredPoint?.index === idx ? 3 : 2.25}
              className="transition-all duration-150"
            />
          ))}

          {/* Hover Crosshair indicator */}
          {hoveredPoint && pts[hoveredPoint.index] && (
            <g className="pointer-events-none">
              <line
                x1={pts[hoveredPoint.index].x}
                x2={pts[hoveredPoint.index].x}
                y1={padT}
                y2={padT + cH}
                stroke={accent}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.6"
              />
              <circle
                cx={pts[hoveredPoint.index].x}
                cy={pts[hoveredPoint.index].y}
                r="5.5"
                fill={accent}
                stroke="#ffffff"
                strokeWidth="2.5"
              />
            </g>
          )}

          {/* X-axis labels */}
          {pts.map((pt, idx) => (
            <text
              key={`x-${idx}`}
              x={pt.x}
              y={svgH - 10}
              textAnchor="middle"
              fontSize={labelFontSize}
              fontWeight="600"
              fill={hoveredPoint?.index === idx ? accent : "#64748b"}
              className="transition-colors duration-150"
            >
              {pt.data.label}
            </text>
          ))}
        </svg>

        {/* Clean, minimalist tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-30 pointer-events-none px-3 py-1.5 bg-gray-900 text-white rounded-lg shadow-lg text-xs whitespace-nowrap transition-all duration-75"
            style={{
              ...tooltipHorizontalStyle,
              top: `${hoveredPoint.percentY}%`,
              marginTop: showBelow ? "12px" : "-12px",
              transform: `${tooltipHorizontalStyle.transform || ""} ${showBelow ? "translateY(0)" : "translateY(-100%)"}`.trim()
            }}
          >
            <div className="font-semibold text-gray-300 text-[10px]">
              {hoveredPoint.data.label}
            </div>
            <div className="font-extrabold text-sm text-white">
              {hoveredPoint.data.value} {metricConfig?.unit || ''}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative w-full select-none">
      <div className="sm:hidden">{renderChart(400, 195, 11, true)}</div>
      <div className="hidden sm:block">{renderChart(W, H, 11, false)}</div>
    </div>
  );
}
