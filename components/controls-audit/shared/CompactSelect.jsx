"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronDown, Check } from "lucide-react";
import ModalPortal from "@/components/ui/ModalPortal";

/**
 * Compact custom select dropdown tailored for mobile and desktop app UI,
 * replacing oversized OS-native <select> popups while keeping existing theme colors.
 */
export default function CompactSelect({
  value,
  onChange,
  options = [], // Array of { label, value } or strings
  placeholder = "Select...",
  className = "",
  buttonClassName = "",
  ariaLabel = "Select option",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "object" && opt !== null
      ? { value: String(opt.value), label: opt.label }
      : { value: String(opt), label: String(opt) }
  );

  const selectedOption = normalizedOptions.find(
    (opt) => opt.value === String(value)
  );

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxAllowedW = Math.min(270, vw - 24);
    const minW = Math.min(Math.max(rect.width, 155), maxAllowedW);
    const spaceBelow = vh - rect.bottom;
    const openUpward = spaceBelow < 210 && rect.top > spaceBelow;

    let left = rect.left;
    if (left + minW > vw - 12) {
      left = Math.max(12, rect.right - minW);
    }
    if (left < 12) left = 12;

    setMenuStyle({
      position: "fixed",
      left: `${left}px`,
      minWidth: `${minW}px`,
      maxWidth: `${maxAllowedW}px`,
      ...(openUpward
        ? { bottom: `${vh - rect.top + 6}px` }
        : { top: `${rect.bottom + 6}px` }),
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handlePointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      setIsOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, updatePosition]);

  const handleToggle = () => {
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen((prev) => !prev);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={handleToggle}
        className={`w-full flex items-center justify-between gap-2 text-left text-xs font-semibold rounded-xl border transition-all cursor-pointer select-none ${
          isOpen
            ? "border-[var(--brand)] ring-2 ring-[var(--brand)]/15 bg-white text-slate-800"
            : "border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700"
        } ${buttonClassName || "h-9.5 sm:h-9 px-3"}`}
      >
        <span className="truncate">{selectedOption?.label || placeholder}</span>
        <ChevronDown
          size={14}
          className={`text-slate-400 shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180 text-[var(--brand)]" : ""
          }`}
        />
      </button>

      {isOpen && menuStyle && (
        <ModalPortal>
          <div
            ref={menuRef}
            role="listbox"
            style={menuStyle}
            className="z-[300] bg-white border border-slate-200/90 rounded-xl shadow-[0_10px_28px_rgba(15,23,42,0.14)] py-1 max-h-56 overflow-y-auto font-sans animate-in fade-in zoom-in-95 duration-100"
          >
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === String(value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (onChange) onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[var(--brand-50)] text-[var(--brand)] font-bold"
                      : "text-slate-700 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <span className="truncate leading-snug">{opt.label}</span>
                  {isSelected && (
                    <Check size={13} className="text-[var(--brand)] shrink-0 stroke-[2.5]" />
                  )}
                </button>
              );
            })}
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
