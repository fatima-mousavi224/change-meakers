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
            <div className="absolute bottom-4 right-5 z-20 flex items-center gap-2 sm:bottom-5 sm:right-6">
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`rounded-full transition-all duration-300 ${
                    index === activeIndex
                      ? "size-3 bg-white"
                      : "size-2 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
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
