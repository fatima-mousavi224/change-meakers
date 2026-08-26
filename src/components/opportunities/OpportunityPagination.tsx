import { cn } from "@/utilities/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

type OpportunityPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function getVisiblePages(page: number, totalPages: number) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (page <= 3) {
    return [1, 2, 3, "ellipsis", totalPages] as const;
  }

  if (page >= totalPages - 2) {
    return [1, "ellipsis", totalPages - 2, totalPages - 1, totalPages] as const;
  }

  return [1, "ellipsis", page, "ellipsis", totalPages] as const;
}

export default function OpportunityPagination({
  page,
  totalPages,
  onPageChange,
}: OpportunityPaginationProps) {
  const visiblePages = getVisiblePages(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="inline-flex items-center gap-1 rounded-full border border-[#E4E7EC] bg-white p-1.5 shadow-sm"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="flex size-9 items-center justify-center rounded-full text-[#667085] transition-colors hover:bg-[#F2F4F7] hover:text-[#252525] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ChevronLeftIcon className="size-4" />
      </button>

      {visiblePages.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="flex size-9 items-center justify-center font-plusJakartaSans text-[13px] text-[#98A2B3]"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPageChange(item)}
            className={cn(
              "flex size-9 items-center justify-center rounded-full font-plusJakartaSans text-[14px] font-semibold transition-colors",
              item === page
                ? "bg-primary-50 text-white shadow-sm"
                : "text-[#344054] hover:bg-[#F2F4F7]",
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="flex size-9 items-center justify-center rounded-full text-[#667085] transition-colors hover:bg-[#F2F4F7] hover:text-[#252525] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </nav>
  );
}
