"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { HERO_SLIDES } from "@/data/heroSlides";

const AUTOPLAY_INTERVAL_MS = 5000;

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const slideCount = HERO_SLIDES.length;

  const goToSlide = useCallback(
    (index: number) => {
      setActiveIndex(((index % slideCount) + slideCount) % slideCount);
    },
    [slideCount]
  );

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPrefersReducedMotion(mediaQuery.matches);
    updateMotion();
    mediaQuery.addEventListener("change", updateMotion);

    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      mediaQuery.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (isPaused || isTabHidden || prefersReducedMotion || slideCount <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTOPLAY_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused, isTabHidden, prefersReducedMotion, slideCount]);

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label="Promotional highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          prevSlide();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          nextSlide();
        }
      }}
      className="relative overflow-hidden bg-[#0F1E3D] text-white"
    >
      {/* Slides Viewport */}
      <div className="relative h-[460px] w-full overflow-hidden sm:h-[520px] lg:h-[560px]">
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          const isCentered = slide.align === "center";

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
                isActive
                  ? "visible z-10 opacity-100"
                  : "invisible pointer-events-none z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.imageUrl}
                alt={slide.imageAlt}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover object-center"
              />

              {/* Brand Navy Scrim Overlay */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 ${
                  isCentered
                    ? "bg-[#0F1E3D]/75"
                    : slide.overlayStrength === "strong"
                      ? "bg-gradient-to-r from-[#0F1E3D]/95 via-[#0F1E3D]/75 to-[#0F1E3D]/35"
                      : "bg-gradient-to-r from-[#0F1E3D]/85 via-[#0F1E3D]/60 to-transparent"
                }`}
              />

              {/* Slide Content */}
              <div className="relative mx-auto flex h-full max-w-7xl items-center px-4 py-14 sm:px-6 lg:px-8">
                <div
                  className={`w-full space-y-5 ${
                    isCentered
                      ? "mx-auto max-w-2xl text-center"
                      : "max-w-xl text-left"
                  }`}
                >
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-300 backdrop-blur-sm ${
                      isCentered ? "mx-auto" : ""
                    }`}
                  >
                    <Sparkles
                      className="h-3.5 w-3.5 text-[#F97316]"
                      aria-hidden="true"
                    />
                    <span>{slide.badge}</span>
                  </div>

                  <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                    {slide.heading}
                  </h1>

                  <p className="text-sm leading-relaxed text-zinc-200 sm:text-base lg:text-lg">
                    {slide.description}
                  </p>

                  <div
                    className={`flex flex-wrap items-center gap-3 pt-1 ${
                      isCentered ? "justify-center" : "justify-start"
                    }`}
                  >
                    <Link
                      href={slide.ctaHref}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F97316] px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {slide.secondaryCtaLabel && slide.secondaryCtaHref && (
                      <Link
                        href={slide.secondaryCtaHref}
                        tabIndex={isActive ? 0 : -1}
                        className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {slide.secondaryCtaLabel}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Prev / Next Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#0F1E3D]/70 text-white backdrop-blur-sm transition-colors hover:bg-[#F97316] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex lg:left-6"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#0F1E3D]/70 text-white backdrop-blur-sm transition-colors hover:bg-[#F97316] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex lg:right-6"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Bottom Controls: Dots & Mobile Arrows */}
        <div className="absolute inset-x-0 bottom-4 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:justify-center sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#0F1E3D]/75 text-white sm:hidden"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            role="tablist"
            aria-label="Slide navigation"
            className="flex items-center gap-2 rounded-full bg-[#0F1E3D]/60 px-3 py-1.5 backdrop-blur-sm"
          >
            {HERO_SLIDES.map((slide, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Go to slide ${index + 1}: ${slide.badge}`}
                  onClick={() => goToSlide(index)}
                  className={`h-2 rounded-full transition-all motion-reduce:transition-none ${
                    selected
                      ? "w-7 bg-[#F97316]"
                      : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#0F1E3D]/75 text-white sm:hidden"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Storefront Trust Strip */}
      <div className="relative z-20 border-t border-white/10 bg-[#0A1429]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-3 text-xs font-medium text-zinc-300 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2">
            <Truck className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            <span>Free shipping on orders ৳2,000+</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[#F97316]"
              aria-hidden="true"
            />
            <span>Cash on Delivery (COD) nationwide</span>
          </span>
        </div>
      </div>
    </section>
  );
}
