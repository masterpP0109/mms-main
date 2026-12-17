"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useModalFocus } from "./useModalFocus";
import FitImage from "./FitImage";

export interface LightboxItem {
  src: string;
  alt: string;
  caption?: string;
}

export function deduplicateLightboxItems(items: LightboxItem[]): LightboxItem[] {
  const seen = new Set<string>();
  const result: LightboxItem[] = [];
  for (const item of items) {
    if (!item.src || seen.has(item.src)) continue;
    seen.add(item.src);
    result.push(item);
  }
  return result;
}

export default function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  ariaLabel = "Image gallery viewer",
}: {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  ariaLabel?: string;
}) {
  const modalRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const isOpen = activeIndex !== null && items.length > 0;

  useModalFocus(isOpen, modalRef, onClose);

  useEffect(() => {
    if (activeIndex === null || items.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length, onChangeIndex]);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;

  return (
    <AnimatePresence>
      {activeItem && activeIndex !== null && (
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          className="fixed inset-0 z-[260]"
        >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full h-full bg-black/92 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6"
          onClick={onClose}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStartX.current;
            const end = e.changedTouches[0]?.clientX;
            touchStartX.current = null;
            if (start !== null && end !== undefined && items.length > 1) {
              const delta = end - start;
              if (Math.abs(delta) > 45) {
                onChangeIndex(
                  delta < 0
                    ? (activeIndex + 1) % items.length
                    : (activeIndex - 1 + items.length) % items.length
                );
              }
            }
          }}
        >
          {/* Top bar: counter + close */}
          <div
            className="w-full max-w-6xl flex items-center justify-between z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-white/80 bg-white/10 px-3.5 py-1.5 rounded-full">
              {activeIndex + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close image viewer"
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Main image + Prev / Next controls */}
          <div className="relative flex-1 w-full max-w-6xl flex items-center justify-center my-2 min-h-0">
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex - 1 + items.length) % items.length);
                }}
                aria-label="Previous image"
                className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-full bg-white/12 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shadow-lg"
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
            )}

            <div
              className="flex flex-col items-center justify-center max-w-full max-h-full px-12 sm:px-16"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain shadow-2xl select-none"
              />
              {(activeItem.caption || activeItem.alt) && (
                <p className="mt-3 text-xs sm:text-sm text-white/85 text-center max-w-2xl line-clamp-2">
                  {activeItem.caption || activeItem.alt}
                </p>
              )}
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex + 1) % items.length);
                }}
                aria-label="Next image"
                className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-full bg-white/12 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shadow-lg"
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Thumbnail filmstrip */}
          {items.length > 1 ? (
            <div
              className="w-full max-w-3xl flex items-center justify-center gap-2 overflow-x-auto py-1 z-10"
              onClick={(e) => e.stopPropagation()}
              role="group"
              aria-label="Image thumbnails"
            >
              {items.map((thumb, idx) => (
                <button
                  key={`${thumb.src}-${idx}`}
                  type="button"
                  onClick={() => onChangeIndex(idx)}
                  aria-label={`View image ${idx + 1}: ${thumb.alt}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "border-[#fda4af] opacity-100 scale-105"
                      : "border-transparent opacity-55 hover:opacity-90"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb.src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div className="h-2" />
          )}
        </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function InteractiveGalleryGrid({
  items,
  lightboxItems,
  variant = "service",
}: {
  items: LightboxItem[];
  lightboxItems?: LightboxItem[];
  variant?: "service" | "project";
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const pool = deduplicateLightboxItems(lightboxItems && lightboxItems.length > 0 ? lightboxItems : items);

  const openForSrc = (src: string, fallbackIdx: number) => {
    const found = pool.findIndex((item) => item.src === src);
    setActiveIndex(found >= 0 ? found : Math.min(fallbackIdx, Math.max(0, pool.length - 1)));
  };

  return (
    <>
      <div data-stagger className="grid gap-4 sm:grid-cols-2">
        {items.map((item, index) => {
          const spanFirst =
            variant === "service"
              ? index === 0
              : index === 0 && items.length > 2;
          const aspectClass =
            variant === "service"
              ? spanFirst
                ? "aspect-[16/10] sm:col-span-2"
                : "aspect-[4/3]"
              : spanFirst
                ? "sm:col-span-2 aspect-[16/9]"
                : "aspect-[4/3]";

          return (
            <button
              key={`${item.src}-${index}`}
              type="button"
              onClick={() => openForSrc(item.src, index)}
              aria-label={`View ${item.alt}`}
              className={`group relative overflow-hidden rounded-2xl border border-[#050507]/12 bg-[#efefef] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#981b28] focus-visible:outline-offset-2 ${aspectClass}`}
            >
              {variant === "service" ? (
                <FitImage
                  src={item.src}
                  alt={item.alt}
                  sizes={
                    index === 0
                      ? "(max-width:1023px) 100vw, 60vw"
                      : "(max-width:639px) 100vw, (max-width:1023px) 50vw, 30vw"
                  }
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={
                    index === 0
                      ? "(max-width:1023px) 100vw, 60vw"
                      : "(max-width:639px) 100vw, (max-width:1023px) 50vw, 30vw"
                  }
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <span className="pointer-events-none absolute inset-0 bg-[#050507]/0 group-hover:bg-[#050507]/20 transition-colors duration-300 flex items-end justify-end p-3 z-20">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 text-[#050507] shadow">
                  <ZoomIn size={16} aria-hidden="true" />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <ImageLightbox
        items={pool}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </>
  );
}

const PageLightboxContext = createContext<{
  openBySrc: (src: string) => void;
} | null>(null);

export function PageLightboxProvider({
  items,
  children,
}: {
  items: LightboxItem[];
  children: React.ReactNode;
}) {
  const pool = deduplicateLightboxItems(items);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openBySrc = (src: string) => {
    const idx = pool.findIndex((item) => item.src === src);
    setActiveIndex(idx >= 0 ? idx : 0);
  };

  return (
    <PageLightboxContext.Provider value={{ openBySrc }}>
      {children}
      <ImageLightbox
        items={pool}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </PageLightboxContext.Provider>
  );
}

export function LightboxTrigger({
  src,
  label,
  className = "",
  children,
}: {
  src: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = useContext(PageLightboxContext);
  return (
    <button
      type="button"
      onClick={() => ctx?.openBySrc(src)}
      aria-label={`View ${label}`}
      className={`group relative block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#981b28] focus-visible:outline-offset-2 ${className}`}
    >
      {children}
      <span className="pointer-events-none absolute inset-0 bg-[#050507]/0 group-hover:bg-[#050507]/15 transition-colors duration-300 flex items-end justify-end p-3 z-20">
        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 text-[#050507] shadow">
          <ZoomIn size={16} aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}
