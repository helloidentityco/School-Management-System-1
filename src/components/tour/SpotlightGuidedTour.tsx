import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { useGuidedTour } from '../../context/GuidedTourContext';
import { useTheme } from '../../context/ThemeContext';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

type TooltipPlacement = 'bottom' | 'top' | 'left' | 'right' | 'center';

interface TooltipLayout {
  top: number;
  left: number;
  width: number;
  placement: TooltipPlacement;
  arrowLeft?: number;
  arrowTop?: number;
}

const PAD = 6;
const GAP = 14;
const VIEWPORT_MARGIN = 12;
const DOCK_CLEARANCE = 94;
const ESTIMATED_TOOLTIP_H = 104;

function measureElementRect(el: HTMLElement): RectBox {
  const r = el.getBoundingClientRect();
  return {
    top: r.top,
    left: r.left,
    width: r.width,
    height: r.height,
    right: r.right,
    bottom: r.bottom,
  };
}

function computeTooltipLayout(rect: RectBox | null): TooltipLayout {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const width = vw < 640 ? Math.min(276, vw - VIEWPORT_MARGIN * 2) : 300;
  const maxBottom = vh - DOCK_CLEARANCE;

  if (!rect) {
    return {
      top: Math.max(VIEWPORT_MARGIN + 64, Math.min(maxBottom - ESTIMATED_TOOLTIP_H, vh / 2 - 60)),
      left: Math.max(VIEWPORT_MARGIN, (vw - width) / 2),
      width,
      placement: 'center',
    };
  }

  const targetCx = rect.left + rect.width / 2;
  const targetCy = rect.top + rect.height / 2;
  const spotTop = rect.top - PAD;
  const spotBottom = rect.bottom + PAD;
  const spotLeft = rect.left - PAD;
  const spotRight = rect.right + PAD;

  const clampLeft = (ideal: number) =>
    Math.max(VIEWPORT_MARGIN, Math.min(vw - width - VIEWPORT_MARGIN, ideal));
  const clampTop = (ideal: number) =>
    Math.max(VIEWPORT_MARGIN + 58, Math.min(maxBottom - ESTIMATED_TOOLTIP_H, ideal));

  const spaceBelow = maxBottom - spotBottom - GAP;
  const spaceAbove = spotTop - (VIEWPORT_MARGIN + 58) - GAP;
  const spaceLeft = spotLeft - VIEWPORT_MARGIN - GAP;
  const spaceRight = vw - spotRight - VIEWPORT_MARGIN - GAP;

  // Prefer bottom -> top -> left -> right
  if (spaceBelow >= ESTIMATED_TOOLTIP_H) {
    const left = clampLeft(targetCx - width / 2);
    const arrowLeft = Math.max(18, Math.min(width - 18, targetCx - left));
    return {
      top: spotBottom + GAP,
      left,
      width,
      placement: 'bottom',
      arrowLeft,
    };
  }

  if (spaceAbove >= ESTIMATED_TOOLTIP_H) {
    const left = clampLeft(targetCx - width / 2);
    const arrowLeft = Math.max(18, Math.min(width - 18, targetCx - left));
    return {
      top: Math.max(VIEWPORT_MARGIN, spotTop - GAP - ESTIMATED_TOOLTIP_H),
      left,
      width,
      placement: 'top',
      arrowLeft,
    };
  }

  if (spaceLeft >= width) {
    const top = clampTop(targetCy - ESTIMATED_TOOLTIP_H / 2);
    const arrowTop = Math.max(18, Math.min(ESTIMATED_TOOLTIP_H - 18, targetCy - top));
    return {
      top,
      left: spotLeft - GAP - width,
      width,
      placement: 'left',
      arrowTop,
    };
  }

  if (spaceRight >= width) {
    const top = clampTop(targetCy - ESTIMATED_TOOLTIP_H / 2);
    const arrowTop = Math.max(18, Math.min(ESTIMATED_TOOLTIP_H - 18, targetCy - top));
    return {
      top,
      left: spotRight + GAP,
      width,
      placement: 'right',
      arrowTop,
    };
  }

  // Safe clamped fallback near target without colliding with bottom dock
  const left = clampLeft(targetCx - width / 2);
  const arrowLeft = Math.max(18, Math.min(width - 18, targetCx - left));
  return {
    top: clampTop(spotBottom + GAP),
    left,
    width,
    placement: 'bottom',
    arrowLeft,
  };
}

export function SpotlightGuidedTour() {
  const { isOpen, stepIndex, totalSteps, currentStep, nextStep, prevStep, skipTour } =
    useGuidedTour();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [hasScrolledForStep, setHasScrolledForStep] = useState<string | null>(null);

  const findAndMeasureTarget = useCallback(
    (allowScroll: boolean) => {
      if (!currentStep) {
        setTargetRect(null);
        return false;
      }
      const el = document.querySelector<HTMLElement>(
        `[data-tour-target="${currentStep.targetId}"]`
      );
      if (!el) {
        setTargetRect(null);
        return false;
      }

      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setTargetRect(null);
        return false;
      }

      if (allowScroll && hasScrolledForStep !== currentStep.id) {
        const vh = window.innerHeight;
        if (r.top < 76 || r.bottom > vh - DOCK_CLEARANCE - 24) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        }
        setHasScrolledForStep(currentStep.id);
      }

      setTargetRect(measureElementRect(el));
      return true;
    },
    [currentStep, hasScrolledForStep]
  );

  // Reset scroll tracking on step change
  useEffect(() => {
    setHasScrolledForStep(null);
    setTargetRect(null);
  }, [currentStep?.id]);

  // Observe DOM, resize, scroll, and retry briefly after route navigation
  useLayoutEffect(() => {
    if (!isOpen || !currentStep) return;

    let attempts = 0;
    const maxAttempts = 20;
    let timerId: number | undefined;

    const tryMeasure = () => {
      const found = findAndMeasureTarget(attempts <= 4);
      attempts += 1;
      if (!found && attempts < maxAttempts) {
        timerId = window.setTimeout(tryMeasure, 90);
      }
    };

    tryMeasure();

    // Also do a couple settled re-measurements in case smooth scroll finishes
    const settle1 = window.setTimeout(() => findAndMeasureTarget(false), 320);
    const settle2 = window.setTimeout(() => findAndMeasureTarget(false), 700);

    const handleSync = () => {
      findAndMeasureTarget(false);
    };

    window.addEventListener('resize', handleSync);
    window.addEventListener('scroll', handleSync, true);

    const observer = new MutationObserver(handleSync);
    observer.observe(document.body, { childList: true, subtree: true });

    const resizeObserver = new ResizeObserver(handleSync);
    resizeObserver.observe(document.body);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      window.clearTimeout(settle1);
      window.clearTimeout(settle2);
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('scroll', handleSync, true);
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, [isOpen, currentStep, findAndMeasureTarget]);

  // Keyboard shortcuts (Escape, ArrowRight, ArrowLeft)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        skipTour();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft' && stepIndex > 0) {
        e.preventDefault();
        prevStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, stepIndex, skipTour, nextStep, prevStep]);

  if (!isOpen || !currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);
  const backdropColor = isDark ? 'rgba(5, 12, 36, 0.58)' : 'rgba(15, 23, 42, 0.42)';
  const ringColor = isDark ? '#B4F73E' : '#2F5BFF';

  const layout = computeTooltipLayout(targetRect);

  const spotTop = targetRect ? Math.max(0, targetRect.top - PAD) : 0;
  const spotLeft = targetRect ? Math.max(0, targetRect.left - PAD) : 0;
  const spotRight = targetRect ? targetRect.right + PAD : 0;
  const spotBottom = targetRect ? targetRect.bottom + PAD : 0;
  const spotW = targetRect ? Math.max(0, spotRight - spotLeft) : 0;
  const spotH = targetRect ? Math.max(0, spotBottom - spotTop) : 0;

  return (
    <div
      className="print:hidden"
      aria-live="polite"
      role="region"
      aria-label="Interactive Spotlight Guided Tour"
    >
      {/* 4-slice translucent dimmed backdrop — leaves target button natively clickable! */}
      {targetRect ? (
        <>
          <div
            className="fixed left-0 right-0 top-0 z-40 transition-all duration-150"
            style={{ height: `${spotTop}px`, backgroundColor: backdropColor }}
            aria-hidden="true"
          />
          <div
            className="fixed left-0 right-0 bottom-0 z-40 transition-all duration-150"
            style={{ top: `${spotBottom}px`, backgroundColor: backdropColor }}
            aria-hidden="true"
          />
          <div
            className="fixed left-0 z-40 transition-all duration-150"
            style={{
              top: `${spotTop}px`,
              width: `${spotLeft}px`,
              height: `${spotH}px`,
              backgroundColor: backdropColor,
            }}
            aria-hidden="true"
          />
          <div
            className="fixed right-0 z-40 transition-all duration-150"
            style={{
              top: `${spotTop}px`,
              left: `${spotRight}px`,
              height: `${spotH}px`,
              backgroundColor: backdropColor,
            }}
            aria-hidden="true"
          />

          {/* Highlight Spotlight Ring (pointer-events-none so target button remains clickable) */}
          <div
            className="pointer-events-none fixed z-50 rounded-xl transition-all duration-200"
            style={{
              top: `${spotTop}px`,
              left: `${spotLeft}px`,
              width: `${spotW}px`,
              height: `${spotH}px`,
              boxShadow: isDark
                ? `0 0 0 2.5px ${ringColor}, 0 0 0 6px rgba(180, 247, 62, 0.22), 0 10px 28px rgba(0, 0, 0, 0.35)`
                : `0 0 0 2.5px ${ringColor}, 0 0 0 6px rgba(47, 91, 255, 0.2), 0 10px 28px rgba(11, 30, 91, 0.2)`,
            }}
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="fixed inset-0 z-40"
          style={{ backgroundColor: backdropColor }}
          aria-hidden="true"
        />
      )}

      {/* Compact Floating Tooltip Popup + Directional Arrow */}
      <div
        className={`fixed z-50 rounded-2xl border p-3.5 shadow-2xl transition-all duration-200 ${
          isDark
            ? 'border-[#4F75FF]/35 bg-[#0A1438] text-[#F8FAFC]'
            : 'border-[#D4D8E8] bg-white text-[#0F172A]'
        }`}
        style={{
          top: `${layout.top}px`,
          left: `${layout.left}px`,
          width: `${layout.width}px`,
        }}
      >
        {/* Directional Arrow */}
        {layout.placement === 'bottom' && (
          <span
            aria-hidden="true"
            className={`absolute -top-2 h-3.5 w-3.5 rotate-45 border-l border-t ${
              isDark
                ? 'border-[#4F75FF]/35 bg-[#0A1438]'
                : 'border-[#D4D8E8] bg-white'
            }`}
            style={{ left: `${(layout.arrowLeft ?? 40) - 7}px` }}
          />
        )}
        {layout.placement === 'top' && (
          <span
            aria-hidden="true"
            className={`absolute -bottom-2 h-3.5 w-3.5 rotate-45 border-b border-r ${
              isDark
                ? 'border-[#4F75FF]/35 bg-[#0A1438]'
                : 'border-[#D4D8E8] bg-white'
            }`}
            style={{ left: `${(layout.arrowLeft ?? 40) - 7}px` }}
          />
        )}
        {layout.placement === 'left' && (
          <span
            aria-hidden="true"
            className={`absolute -right-2 h-3.5 w-3.5 rotate-45 border-r border-t ${
              isDark
                ? 'border-[#4F75FF]/35 bg-[#0A1438]'
                : 'border-[#D4D8E8] bg-white'
            }`}
            style={{ top: `${(layout.arrowTop ?? 40) - 7}px` }}
          />
        )}
        {layout.placement === 'right' && (
          <span
            aria-hidden="true"
            className={`absolute -left-2 h-3.5 w-3.5 rotate-45 border-b border-l ${
              isDark
                ? 'border-[#4F75FF]/35 bg-[#0A1438]'
                : 'border-[#D4D8E8] bg-white'
            }`}
            style={{ top: `${(layout.arrowTop ?? 40) - 7}px` }}
          />
        )}

        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isDark
                ? 'bg-[#B4F73E]/15 text-[#B4F73E] border border-[#B4F73E]/30'
                : 'bg-[#EEF2FF] text-[#0023BC] border border-[#C7D2FE]'
            }`}
          >
            {currentStep.badge}
          </span>
          <button
            type="button"
            onClick={skipTour}
            aria-label="Close guided tour"
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition cursor-pointer ${
              isDark
                ? 'text-slate-400 hover:bg-white/10 hover:text-white'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <p
          className={`mt-2 text-xs sm:text-[13px] font-medium leading-snug ${
            isDark ? 'text-[#F8FAFC]' : 'text-[#0F172A]'
          }`}
        >
          {currentStep.message}
        </p>
      </div>

      {/* Premium Bottom Control Pill Dock */}
      <div
        className={`fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-24px)] max-w-[540px] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 shadow-2xl backdrop-blur-xl sm:flex-nowrap sm:rounded-full sm:px-4 ${
          isDark
            ? 'border-[#4F75FF]/35 bg-[#050C24]/92 text-[#F8FAFC]'
            : 'border-[#D4D8E8] bg-white/95 text-[#0F172A]'
        }`}
      >
        {/* Left: Step Counter + Mini Progress Bar */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`rounded-lg px-2 py-1 text-[11px] font-bold tabular-nums whitespace-nowrap ${
              isDark
                ? 'bg-[#B4F73E]/15 text-[#B4F73E]'
                : 'bg-[#EEF2FF] text-[#0023BC]'
            }`}
          >
            Step {stepIndex + 1} / {totalSteps}
          </span>
          <div
            className={`hidden h-1.5 w-14 overflow-hidden rounded-full sm:block ${
              isDark ? 'bg-white/12' : 'bg-slate-200'
            }`}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: isDark ? '#B4F73E' : '#2F5BFF',
              }}
            />
          </div>
        </div>

        {/* Center: Back & Next Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={prevStep}
            disabled={isFirst}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-semibold transition whitespace-nowrap ${
              isFirst
                ? isDark
                  ? 'cursor-not-allowed border-white/10 text-slate-500 opacity-50'
                  : 'cursor-not-allowed border-slate-200 text-slate-400 opacity-60'
                : isDark
                ? 'cursor-pointer border-[#4F75FF]/30 bg-white/5 text-[#F8FAFC] hover:bg-white/12'
                : 'cursor-pointer border-[#D4D8E8] bg-white text-[#0F172A] hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={nextStep}
            className="identity-btn-primary inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl bg-[#B4F73E] px-3.5 text-xs font-bold text-[#04071A] transition hover:brightness-95 whitespace-nowrap cursor-pointer"
          >
            <span>{isLast ? 'Finish Tour' : 'Next'}</span>
            {isLast ? (
              <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
            ) : (
              <ArrowRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
            )}
          </button>
        </div>

        {/* Right: Skip All */}
        <button
          type="button"
          onClick={skipTour}
          className={`inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-xl border px-3 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
            isDark
              ? 'border-white/20 bg-white/5 text-slate-200 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200'
              : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
          }`}
        >
          Skip All
        </button>
      </div>
    </div>
  );
}
