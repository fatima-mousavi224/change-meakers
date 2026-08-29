"use client";

import { motionEase } from "@/lib/motionPresets";
import {
  CONTENT_BLOCK_MEDIA_HEIGHT_CLASS,
  CONTENT_BLOCK_MEDIA_RADIUS_CLASS,
} from "@/constant/opportunityDetailLayout";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { TouchEvent, useEffect, useState } from "react";

type ContentImageSliderProps = {
  images: string[];
  altPrefix?: string;
  caption?: string;
};

function isRemoteImage(src: string) {
  return src.startsWith("http");
}

export default function ContentImageSlider({
  images,
  altPrefix = "Slide",
  caption,
}: ContentImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [images.length]);

  if (!images.length) return null;

  const goTo = (index: number) => {
    setActiveIndex((index + images.length) % images.length);
  };

  const handleTouchStart = (event: TouchEvent) => {
    setTouchStart(event.targetTouches[0].clientX);
  };

  const handleTouchMove = (event: TouchEvent) => {
    setTouchEnd(event.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;

    const distance = touchStart - touchEnd;
    if (distance > 50) goTo(activeIndex + 1);
    if (distance < -50) goTo(activeIndex - 1);

    setTouchStart(null);
    setTouchEnd(null);
  };

  return (
    <figure className="w-full">
      <div className="relative w-full">
        <div
          className={`relative overflow-hidden shadow-md ${CONTENT_BLOCK_MEDIA_RADIUS_CLASS}`}
        >
          <div
            className={CONTENT_BLOCK_MEDIA_HEIGHT_CLASS}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {images.map((src, index) => {
              const isActive = index === activeIndex;

              return (
                <motion.div
                  key={`${src}-${index}`}
                  className="absolute inset-0"
                  initial={false}
                  animate={
                    isActive
                      ? {
                          opacity: 1,
                          y: prefersReducedMotion ? "0%" : ["-1.5%", "0%"],
                        }
                      : { opacity: 0 }
                  }
                  transition={{
                    opacity: { duration: 0.5, ease: motionEase },
                    y: { duration: 0.7, ease: motionEase },
                  }}
                  style={{ zIndex: isActive ? 1 : 0 }}
                >
                  <Image
                    src={src}
                    alt={`${altPrefix} ${index + 1}`}
                    fill
                    priority={index === 0}
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px"
                    unoptimized={isRemoteImage(src) || src.startsWith("/")}
                  />
                </motion.div>
              );
            })}
          </div>

          {images.length > 1 ? (
            <div className="absolute inset-x-3 bottom-3 z-20 flex items-center gap-3 sm:inset-x-5 sm:bottom-5">
              <div
                className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-white/30"
                aria-hidden
              >
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-300 ease-out"
                  style={{
                    width: `${((activeIndex + 1) / images.length) * 100}%`,
                  }}
                />
              </div>
              <p
                className="shrink-0 rounded-full bg-black/45 px-2.5 py-1 font-plusJakartaSans text-[11px] font-medium tabular-nums text-white backdrop-blur-md sm:px-3 sm:text-[12px]"
                aria-live="polite"
              >
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </p>
            </div>
          ) : null}
        </div>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous slide"
              className="absolute -left-4 top-1/2 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-[10px] border border-white/40 bg-white/60 shadow-lg backdrop-blur-md transition hover:bg-white sm:flex md:-left-5 md:size-11"
            >
              <ChevronLeft className="size-6 text-[#134C83]" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next slide"
              className="absolute -right-4 top-1/2 z-20 hidden size-9 -translate-y-1/2 items-center justify-center rounded-[10px] border border-white/40 bg-white/60 shadow-lg backdrop-blur-md transition hover:bg-white sm:flex md:-right-5 md:size-11"
            >
              <ChevronRight className="size-6 text-[#134C83]" />
            </button>
          </>
        ) : null}
      </div>

      {caption ? (
        <figcaption className="mt-3 font-plusJakartaSans text-[13px] leading-relaxed text-[#667085] sm:text-[14px]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
