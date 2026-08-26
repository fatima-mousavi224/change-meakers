"use client";

import OpportunityPagination from "@/components/opportunities/OpportunityPagination";
import { cn } from "@/utilities/cn";
import { Squares2X2Icon, ViewColumnsIcon } from "@heroicons/react/24/outline";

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
    <div className={cn("flex flex-col items-center gap-5", className)}>
      {mode === "all" ? (
        <p className="font-plusJakartaSans text-[13px] font-medium text-[#667085] sm:text-[14px]">
          Showing all {totalItems} {itemLabel}
        </p>
      ) : null}

      {showPagination ? (
        <OpportunityPagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      ) : null}

      {canShowAll || mode === "all" ? (
        <div className="inline-flex rounded-[14px] border border-[#E4E7EC] bg-[#F8FAFC] p-1 shadow-sm">
          <button
            type="button"
            disabled={loading}
            onClick={() => onModeChange("pages")}
            className={cn(
              "inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 font-plusJakartaSans text-[13px] font-semibold transition-all sm:text-[14px]",
              mode === "pages"
                ? "bg-white text-[#094181] shadow-sm"
                : "text-[#667085] hover:text-[#252525]",
              loading && "cursor-wait opacity-60",
            )}
          >
            <ViewColumnsIcon className="size-4" />
            Pages
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onModeChange("all")}
            className={cn(
              "inline-flex items-center gap-2 rounded-[10px] px-4 py-2.5 font-plusJakartaSans text-[13px] font-semibold transition-all sm:text-[14px]",
              mode === "all"
                ? "bg-[#094181] text-white shadow-sm"
                : "text-[#667085] hover:text-[#252525]",
              loading && "cursor-wait opacity-60",
            )}
          >
            <Squares2X2Icon className="size-4" />
            Show all
          </button>
        </div>
      ) : null}
    </div>
  );
}
