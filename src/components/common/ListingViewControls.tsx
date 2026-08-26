"use client";

import OpportunityPagination from "@/components/opportunities/OpportunityPagination";
import { cn } from "@/utilities/cn";
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
} from "@heroicons/react/24/outline";

export type ListingViewMode = "pages" | "all";

type ListingViewControlsProps = {
  mode: ListingViewMode;
  page: number;
  totalPages: number;
  totalItems: number;
  itemLabel: string;
  loading?: boolean;
  onModeChange: (mode: ListingViewMode) => void;
  onPageChange: (page: number) => void;
  className?: string;
};

export default function ListingViewControls({
  mode,
  page,
  totalPages,
  totalItems,
  itemLabel,
  loading = false,
  onModeChange,
  onPageChange,
  className,
}: ListingViewControlsProps) {
  if (totalItems <= 0) {
    return null;
  }

  const showPagination = mode === "pages" && totalPages > 1;
  const canShowAll = totalItems > 4;

  if (!showPagination && !canShowAll && mode === "pages") {
    return null;
  }

  return (
    <div className={cn("flex justify-center", className)}>
      <div className="flex w-full max-w-xl flex-col items-center gap-4 rounded-[20px] border border-[#E8E8EA] bg-[#FAFAFA] px-5 py-5 sm:px-8 sm:py-6">
        {mode === "pages" ? (
          <>
            {showPagination ? (
              <OpportunityPagination
                page={page}
                totalPages={totalPages}
                onPageChange={onPageChange}
              />
            ) : null}

            <p className="font-plusJakartaSans text-[13px] text-[#667085]">
              {showPagination ? (
                <>
                  Page{" "}
                  <span className="font-semibold text-[#252525]">{page}</span> of{" "}
                  <span className="font-semibold text-[#252525]">
                    {totalPages}
                  </span>
                  <span className="mx-2 text-[#D0D5DD]">·</span>
                </>
              ) : null}
              <span className="font-semibold text-[#252525]">{totalItems}</span>{" "}
              {itemLabel}
            </p>

            {canShowAll ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => onModeChange("all")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border border-[#094181]/20 bg-white px-5 py-2.5 font-plusJakartaSans text-[14px] font-semibold text-[#094181] shadow-sm transition-all hover:border-[#094181] hover:bg-[#094181] hover:text-white",
                  loading && "cursor-wait opacity-60",
                )}
              >
                <ArrowsPointingOutIcon className="size-4" aria-hidden />
                Show all {totalItems} {itemLabel}
              </button>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-center font-plusJakartaSans text-[14px] text-[#667085]">
              Showing all{" "}
              <span className="font-semibold text-[#252525]">{totalItems}</span>{" "}
              {itemLabel}
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => onModeChange("pages")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border border-[#E4E7EC] bg-white px-5 py-2.5 font-plusJakartaSans text-[14px] font-semibold text-[#252525] shadow-sm transition-all hover:border-[#094181] hover:text-[#094181]",
                loading && "cursor-wait opacity-60",
              )}
            >
              <ArrowsPointingInIcon className="size-4" aria-hidden />
              Show less
            </button>
          </>
        )}
      </div>
    </div>
  );
}
