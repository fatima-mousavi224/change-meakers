"use client";

import NoDataMessage from "@/components/common/NoDataMessage";
import SectionHeading from "@/components/common/SectionHeading";
import LatestUpdateCard, {
  type UpdatePost,
} from "@/components/home/latest-updates/LatestUpdateCard";
import { cn } from "@/utilities/cn";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const AUTO_PLAY_MS = 4000;
const MOBILE_BREAKPOINT = 768;
const MOBILE_GAP_PX = 16;
const DESKTOP_GAP_PX = 20;
const DESKTOP_CARDS_PER_PAGE = 3;
const DESKTOP_PAGE_STEP = 1;
const DESKTOP_DRAG_THRESHOLD_PX = 8;

type LatestUpdatesProps = {
  posts: UpdatePost[];
  title?: string;
  viewAllText?: string;
  collapseText?: string;
  className?: string;
  viewAllClassName?: string;
  initialVisibleCount?: number;
  viewAllMode?: "link" | "expand";
  /** When set, expand mode loads posts for this update category only. */
  expandCategory?: string;
};

function getDesktopTotalPages(count: number) {
  if (count <= DESKTOP_CARDS_PER_PAGE) return 1;
  return Math.floor((count - DESKTOP_CARDS_PER_PAGE) / DESKTOP_PAGE_STEP) + 1;
}

export default function LatestUpdates({
  posts,
  title = "Highlighted Updates",
  viewAllText = "View all Updates",
  collapseText = "Show Less",
  className,
  viewAllClassName,
  initialVisibleCount = 3,
  viewAllMode = "link",
  expandCategory,
}: LatestUpdatesProps) {
  const [showAll, setShowAll] = useState(false);
  const [allPosts, setAllPosts] = useState(posts);
  const [currentPage, setCurrentPage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [desktopStepPx, setDesktopStepPx] = useState(0);
  const [desktopCardWidthPx, setDesktopCardWidthPx] = useState(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDraggingDesktop, setIsDraggingDesktop] = useState(false);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const desktopViewportRef = useRef<HTMLDivElement>(null);
  const isSyncingScrollRef = useRef(false);
  const desktopDragRef = useRef({ startX: 0, active: false });
  const suppressClickRef = useRef(false);

  useEffect(() => {
    setAllPosts(posts);
    setShowAll(false);
    setCurrentPage(0);
  }, [posts]);

  useEffect(() => {
    if (viewAllMode !== "expand") return;

    let cancelled = false;
    const params = new URLSearchParams();

    if (expandCategory) {
      params.set("categoryTitle", expandCategory);
    }

    const query = params.toString();
    const url = query ? `/api/post?${query}` : "/api/post";

    fetch(url)
      .then((response) => response.json())
      .then((data: UpdatePost[]) => {
        if (cancelled || !Array.isArray(data)) return;

        const sorted = [...data].sort(
          (a, b) =>
            new Date(b.postDate ?? 0).getTime() -
            new Date(a.postDate ?? 0).getTime(),
        );

        setAllPosts(sorted);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [viewAllMode, expandCategory]);

  const sourcePosts = viewAllMode === "expand" ? allPosts : posts;
  const displayPosts =
    viewAllMode === "expand"
      ? showAll
        ? sourcePosts
        : sourcePosts.slice(0, initialVisibleCount)
      : sourcePosts;

  const useCarousel =
    viewAllMode === "link" && displayPosts.length > DESKTOP_CARDS_PER_PAGE;
  const useDesktopSlider = useCarousel && !isMobile;

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`,
    );
    const updateLayout = () => setIsMobile(mediaQuery.matches);

    updateLayout();
    mediaQuery.addEventListener("change", updateLayout);

    return () => mediaQuery.removeEventListener("change", updateLayout);
  }, []);

  useEffect(() => {
    if (!useDesktopSlider || !desktopViewportRef.current) return;

    const measureDesktopTrack = () => {
      const viewport = desktopViewportRef.current;
      if (!viewport) return;

      const viewportWidth = viewport.offsetWidth;
      const cardWidth =
        (viewportWidth -
          DESKTOP_GAP_PX * (DESKTOP_CARDS_PER_PAGE - 1)) /
        DESKTOP_CARDS_PER_PAGE;

      setDesktopCardWidthPx(cardWidth);
      setDesktopStepPx(DESKTOP_PAGE_STEP * (cardWidth + DESKTOP_GAP_PX));
    };

    measureDesktopTrack();

    const observer = new ResizeObserver(measureDesktopTrack);
    observer.observe(desktopViewportRef.current);

    return () => observer.disconnect();
  }, [useDesktopSlider, displayPosts.length]);

  const totalPages = isMobile
    ? displayPosts.length
    : getDesktopTotalPages(displayPosts.length);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, Math.max(totalPages - 1, 0)));
  }, [totalPages]);

  useEffect(() => {
    if (!useCarousel || totalPages <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentPage((page) => (page + 1) % totalPages);
    }, AUTO_PLAY_MS);

    return () => clearInterval(interval);
  }, [useCarousel, totalPages, isPaused]);

  useEffect(() => {
    if (!useCarousel || !isMobile || !mobileScrollRef.current) return;

    const container = mobileScrollRef.current;

    const handleScroll = () => {
      if (isSyncingScrollRef.current) return;

      const card = container.querySelector<HTMLElement>("[data-update-slide]");
      if (!card) return;

      const slideStride = card.offsetWidth + MOBILE_GAP_PX;
      const nextPage = Math.round(container.scrollLeft / slideStride);
      const clampedPage = Math.max(0, Math.min(nextPage, totalPages - 1));

      setCurrentPage((page) => (page === clampedPage ? page : clampedPage));
    };

    container.addEventListener("scroll", handleScroll, { passive: true });

    return () => container.removeEventListener("scroll", handleScroll);
  }, [useCarousel, isMobile, totalPages]);

  useEffect(() => {
    if (!useCarousel || !isMobile || !mobileScrollRef.current) return;

    const container = mobileScrollRef.current;
    const card = container.querySelector<HTMLElement>("[data-update-slide]");
    if (!card) return;

    const targetLeft = currentPage * (card.offsetWidth + MOBILE_GAP_PX);
    if (Math.abs(container.scrollLeft - targetLeft) <= 2) return;

    isSyncingScrollRef.current = true;
    container.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });

    const timeout = window.setTimeout(() => {
      isSyncingScrollRef.current = false;
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [currentPage, isMobile, useCarousel]);

  const getDesktopTranslatePx = () => {
    const maxOffset = Math.max(0, (totalPages - 1) * desktopStepPx);
    const rawOffset = currentPage * desktopStepPx - dragOffsetPx;

    return Math.max(0, Math.min(maxOffset, rawOffset));
  };

  const handleDesktopPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (!useDesktopSlider || event.button !== 0 || desktopStepPx <= 0) return;

    const target = event.target as HTMLElement;
    if (target.closest("a, button")) return;

    desktopDragRef.current = {
      startX: event.clientX,
      active: true,
    };
    suppressClickRef.current = false;
    setIsDraggingDesktop(true);
    setDragOffsetPx(0);
    setIsPaused(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleDesktopPointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (!desktopDragRef.current.active) return;

    const delta = event.clientX - desktopDragRef.current.startX;

    if (Math.abs(delta) > DESKTOP_DRAG_THRESHOLD_PX) {
      suppressClickRef.current = true;
    }

    setDragOffsetPx(delta);
  };

  const finishDesktopDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!desktopDragRef.current.active) return;

    const delta = event.clientX - desktopDragRef.current.startX;
    const didDrag = suppressClickRef.current;

    desktopDragRef.current.active = false;
    setIsDraggingDesktop(false);

    if (didDrag && desktopStepPx > 0) {
      const maxOffset = Math.max(0, (totalPages - 1) * desktopStepPx);
      const nextOffset = Math.max(
        0,
        Math.min(maxOffset, currentPage * desktopStepPx - delta),
      );
      const nextPage = Math.round(nextOffset / desktopStepPx);

      setCurrentPage(nextPage);
    }

    setDragOffsetPx(0);
    setIsPaused(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleDesktopClickCapture = (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (!suppressClickRef.current) return;

    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  };

  const showExpandButton =
    viewAllMode === "expand" && sourcePosts.length > 0;

  if (!sourcePosts.length) {
    return <NoDataMessage />;
  }

  const pauseCarousel = () => setIsPaused(true);
  const resumeCarousel = () => setIsPaused(false);

  const renderCarouselDots = () =>
    useCarousel && totalPages > 1 ? (
      <div
        className="mt-8 flex items-center justify-center gap-2"
        role="tablist"
        aria-label="Updates carousel pages"
      >
        {Array.from({ length: totalPages }).map((_, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            aria-label={`Go to updates page ${index + 1}`}
            aria-selected={index === currentPage}
            onClick={() => setCurrentPage(index)}
            className={cn(
              "h-2 rounded-full transition-all duration-300 ease-out",
              index === currentPage
                ? "w-7 bg-primary-50"
                : "w-2 bg-[#D0D5DD] hover:bg-primary-50/45",
            )}
          />
        ))}
      </div>
    ) : null;

  return (
    <section className={cn("py-8 lg:py-12", className)}>
      <SectionHeading title={title} />

      <div
        onMouseEnter={useCarousel ? pauseCarousel : undefined}
        onMouseLeave={useCarousel ? resumeCarousel : undefined}
        onTouchStart={useCarousel ? pauseCarousel : undefined}
        onTouchEnd={useCarousel ? resumeCarousel : undefined}
        onTouchCancel={useCarousel ? resumeCarousel : undefined}
      >
        {useCarousel ? (
          <>
            {/* Mobile swipe: all home-selected cards */}
            <div className="md:hidden w-full overflow-hidden">
              <div
                ref={mobileScrollRef}
                className="flex flex-nowrap gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {displayPosts.map((post) => (
                  <div
                    key={post.id}
                    data-update-slide
                    className="w-[calc((100%-1rem)/1.22)] max-w-[380px] shrink-0 snap-start"
                  >
                    <LatestUpdateCard post={post} />
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop swipe: 3 cards visible, drag to browse all */}
            <div
              ref={desktopViewportRef}
              className="hidden md:block w-full overflow-hidden"
              onPointerDown={handleDesktopPointerDown}
              onPointerMove={handleDesktopPointerMove}
              onPointerUp={finishDesktopDrag}
              onPointerCancel={finishDesktopDrag}
              onClickCapture={handleDesktopClickCapture}
            >
              <div
                className={cn(
                  "flex gap-5 will-change-transform",
                  isDraggingDesktop
                    ? "transition-none"
                    : "transition-transform duration-500 ease-in-out",
                )}
                style={{
                  transform: `translate3d(-${getDesktopTranslatePx()}px, 0, 0)`,
                }}
              >
                {displayPosts.map((post) => (
                  <div
                    key={post.id}
                    className="shrink-0"
                    style={
                      desktopCardWidthPx
                        ? { width: `${desktopCardWidthPx}px` }
                        : undefined
                    }
                  >
                    <LatestUpdateCard post={post} />
                  </div>
                ))}
              </div>
            </div>

            {renderCarouselDots()}
          </>
        ) : (
          <>
            {/* Mobile: static row when 3 or fewer cards */}
            <div className="md:hidden w-full overflow-hidden">
              <div className="flex flex-nowrap gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {displayPosts.map((post) => (
                  <div
                    key={post.id}
                    data-update-slide
                    className="w-[calc((100%-1rem)/1.22)] max-w-[380px] shrink-0 snap-start"
                  >
                    <LatestUpdateCard post={post} />
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop: grid when 3 or fewer cards */}
            <div
              className={cn(
                "hidden md:grid md:gap-5",
                displayPosts.length === 1 && "md:grid-cols-1 md:max-w-[380px]",
                displayPosts.length === 2 && "md:grid-cols-2",
                displayPosts.length >= 3 && "md:grid-cols-3",
              )}
            >
              {displayPosts.map((post) => (
                <LatestUpdateCard key={post.id} post={post} />
              ))}
            </div>
          </>
        )}
      </div>

      {(viewAllMode === "link" || showExpandButton) && (
        <div className={cn("mt-10 flex justify-center", viewAllClassName)}>
          {viewAllMode === "link" ? (
            <Link
              href="/updates"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#D0D5DD] px-6 py-3 font-plusJakartaSans text-[14px] font-medium text-black_color transition-colors duration-200 hover:border-primary-50 hover:bg-primary-50 hover:text-white sm:text-[16px]"
            >
              <span>{viewAllText}</span>
              <ArrowRightIcon
                className="size-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setShowAll((current) => !current)}
              className="group inline-flex w-fit items-center gap-2 rounded-xl border border-[#D0D5DD] px-5 py-2.5 font-plusJakartaSans text-[13px] font-medium text-black_color transition-colors duration-200 hover:border-primary-50 hover:bg-primary-50 hover:text-white sm:text-[14px]"
            >
              <span>{showAll ? collapseText : viewAllText}</span>
              <ArrowRightIcon
                className={cn(
                  "size-4 stroke-[2] transition-transform duration-200",
                  showAll
                    ? "rotate-[-90deg] group-hover:-translate-y-1"
                    : "group-hover:translate-x-1",
                )}
                aria-hidden
              />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
