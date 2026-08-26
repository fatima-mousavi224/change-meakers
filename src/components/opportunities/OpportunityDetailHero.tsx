import Link from "next/link";

import DetailCardHeroBackground from "@/components/common/DetailCardHeroBackground";
import SiteContainer from "@/components/common/SiteContainer";
import type { OpportunityItem } from "@/constant/opportunities";
import { OPPORTUNITIES_BASE_PATH } from "@/constant/opportunities";
import { OPPORTUNITY_DETAIL_SECTION_CLASS } from "@/constant/opportunityDetailLayout";
import { dariPashtoFontClassName } from "@/lib/dariPashtoFont";
import { cn } from "@/utilities/cn";
import { getTextDirection } from "@/utilities/textDirection";

type OpportunityDetailHeroProps = {
  opportunity: OpportunityItem;
};

function formatPostedDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatDeadline(deadline: string) {
  return new Date(deadline).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function isDeadlineExpired(deadline: string) {
  return new Date(deadline).getTime() < Date.now();
}

function formatSourceLabel(url: string) {
  return url.replace(/^https?:\/\//, "");
}

function normalizeExternalUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("mailto:")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function DetailField({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "min-w-0 max-w-full break-words font-plusJakartaSans text-[15px] leading-relaxed text-white sm:text-[16px]",
        className,
      )}
    >
      <span className="font-bold">{label}: </span>
      {children}
    </p>
  );
}

export default function OpportunityDetailHero({
  opportunity,
}: OpportunityDetailHeroProps) {
  const postedDate = opportunity.postedDate ?? opportunity.createdAt;
  const applicationUrl = opportunity.applicationUrl
    ? normalizeExternalUrl(opportunity.applicationUrl)
    : null;
  const mainSource = opportunity.mainSource
    ? normalizeExternalUrl(opportunity.mainSource)
    : null;
  const deadlineExpired = isDeadlineExpired(opportunity.deadline);
  const titleDirection = getTextDirection(opportunity.title);
  const excerptDirection = getTextDirection(opportunity.excerpt);
  const isRtlTitle = titleDirection === "rtl";
  const isRtlExcerpt = excerptDirection === "rtl";

  return (
    <section className="relative overflow-hidden">
      <div className="relative min-h-[480px] sm:min-h-[520px] lg:min-h-[590px]">
        <DetailCardHeroBackground />

        <SiteContainer
          className={`relative py-10 sm:py-12 lg:py-16 ${OPPORTUNITY_DETAIL_SECTION_CLASS}`}
        >
          <Link
            href={OPPORTUNITIES_BASE_PATH}
            className="inline-flex items-center gap-2 font-plusJakartaSans text-[15px] font-medium text-white transition-opacity hover:opacity-80 sm:text-[16px]"
          >
            <span aria-hidden>←</span>
            <span>Back</span>
          </Link>

          <p className="mt-8 font-plusJakartaSans text-[15px] font-medium text-white sm:text-[16px]">
            {opportunity.category}
          </p>

          <div className="mt-5 border-t border-white/80" />

          <time
            dateTime={postedDate}
            className="mt-6 block font-plusJakartaSans text-[15px] font-normal text-white sm:text-[20px]"
          >
            {formatPostedDate(postedDate)}
          </time>

          <h1
            dir={titleDirection}
            lang={isRtlTitle ? "fa" : undefined}
            className={cn(
              "mt-8 max-w-5xl font-bold text-white sm:mt-10",
              isRtlTitle
                ? cn(
                    dariPashtoFontClassName,
                    "text-left text-[28px] font-semibold leading-[1.65] sm:text-[36px] sm:leading-[1.7] lg:text-[44px] lg:leading-[1.75]",
                  )
                : "font-plusJakartaSans text-[30px] leading-[1.2] sm:text-[36px] lg:text-[48px]",
            )}
          >
            {opportunity.title}
          </h1>

          {opportunity.excerpt ? (
            <p
              dir={excerptDirection}
              lang={isRtlExcerpt ? "fa" : undefined}
              className={cn(
                "mt-5 max-w-5xl text-white/90",
                isRtlExcerpt
                  ? cn(
                      dariPashtoFontClassName,
                      "text-left text-[16px] leading-[1.9] sm:text-[18px] sm:leading-[1.95]",
                    )
                  : "font-plusJakartaSans text-[16px] leading-relaxed sm:text-[20px]",
              )}
            >
              {opportunity.excerpt}
            </p>
          ) : null}

          <div className="mt-10 flex min-w-0 flex-col gap-3 sm:gap-4 lg:flex-row lg:flex-wrap lg:gap-x-10">
            {opportunity.resourceProvider ? (
              <DetailField label="Resource Provider">
                {opportunity.resourceProvider}
              </DetailField>
            ) : null}

            <DetailField label="Location">{opportunity.location}</DetailField>

            <DetailField label="Deadline">
              <span
                className={cn(
                  deadlineExpired
                    ? "font-medium text-[#FF4D4F]"
                    : "text-white/90",
                )}
              >
                {deadlineExpired
                  ? "No longer available"
                  : formatDeadline(opportunity.deadline)}
              </span>
            </DetailField>

            {applicationUrl ? (
              <DetailField label="Application URL" className="w-full lg:basis-full">
                <a
                  href={applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all underline underline-offset-2 transition-opacity hover:opacity-80"
                >
                  {formatSourceLabel(applicationUrl)}
                </a>
              </DetailField>
            ) : null}

            {mainSource ? (
              <DetailField label="Main Source" className="w-full lg:basis-full">
                <a
                  href={mainSource}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all underline underline-offset-2 transition-opacity hover:opacity-80"
                >
                  {formatSourceLabel(mainSource)}
                </a>
              </DetailField>
            ) : null}
          </div>

          {applicationUrl && !deadlineExpired ? (
            <a
              href={applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex rounded-[12px] bg-white px-6 py-3 font-plusJakartaSans text-[14px] font-semibold text-primary-50 transition-colors hover:bg-white/90"
            >
              Apply Now
            </a>
          ) : null}
        </SiteContainer>
      </div>
    </section>
  );
}
