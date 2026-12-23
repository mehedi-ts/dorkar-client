"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export function Dropdown({
  triggerLabel,
  items = [],
  align = "right",
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingFocusTarget, setPendingFocusTarget] = useState(null);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);

  const enabledIndices = useMemo(
    () =>
      items
        .map((item, idx) => (!item.disabled ? idx : -1))
        .filter((idx) => idx !== -1),
    [items]
  );

  useEffect(() => {
    if (!isOpen) return;

    if (pendingFocusTarget !== null && enabledIndices.length > 0) {
      const targetIndex =
        pendingFocusTarget === "last"
          ? enabledIndices[enabledIndices.length - 1]
          : enabledIndices[0];
      requestAnimationFrame(() => {
        itemRefs.current[targetIndex]?.focus();
        setPendingFocusTarget(null);
      });
    }

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, pendingFocusTarget, enabledIndices]);

  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setPendingFocusTarget("first");
      setIsOpen(true);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setPendingFocusTarget("last");
      setIsOpen(true);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  const handleMenuKeyDown = (event, currentIndex) => {
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(currentIndex);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIdx = enabledIndices[(currentPos + 1) % enabledIndices.length];
      itemRefs.current[nextIdx]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIdx =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
      itemRefs.current[prevIdx]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      itemRefs.current[enabledIndices[0]]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      itemRefs.current[enabledIndices[enabledIndices.length - 1]]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => {
          setPendingFocusTarget(isOpen ? null : "first");
          setIsOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center gap-2 h-9 px-3 text-sm font-medium text-navy bg-surface border border-mist rounded-md hover:border-charcoal/40 transition-colors duration-150 cursor-pointer"
      >
        <span>{triggerLabel}</span>
        <span
          aria-hidden="true"
          className={`text-xs text-charcoal transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          ▾
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          className={`absolute z-20 mt-1.5 min-w-44 bg-surface border border-mist rounded-md shadow-md py-1 animate-scale-in ${
            align === "left" ? "left-0" : "right-0"
          }`}
        >
          {items.map((item, idx) => (
            <button
              key={item.id || item.label}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setIsOpen(false);
                item.onSelect?.();
                triggerRef.current?.focus();
              }}
              onKeyDown={(e) => handleMenuKeyDown(e, idx)}
              className="w-full text-left px-3.5 py-2 text-sm text-navy hover:bg-warm-white focus:bg-warm-white disabled:opacity-50 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
