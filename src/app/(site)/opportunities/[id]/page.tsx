import { Metadata } from "next";
import { redirect } from "next/navigation";

import OpportunityDetails, {
  loadOpportunityDetails,
} from "@/components/opportunities/OpportunityDetails";
import { getOpportunityHref } from "@/constant/opportunities";
import { getOpportunityByParam } from "@/lib/opportunities";
import {
  buildShareMetadata,
  firstContentBlockImage,
} from "@/lib/shareMetadata";

type OpportunityDetailPageProps = {
  params: {
    id: string;
  };
};

export async function generateMetadata({
  params,
}: OpportunityDetailPageProps): Promise<Metadata> {
  const opportunity = await getOpportunityByParam(params.id);

  if (!opportunity) {
    return { title: "Opportunity Not Found" };
  }

  return buildShareMetadata({
    title: opportunity.title,
    description: opportunity.excerpt,
    path: getOpportunityHref(opportunity),
    ogImagePath: `/api/og/opportunity/${params.id}`,
    cardImage:
      opportunity.image ||
      opportunity.detailImage ||
      firstContentBlockImage(opportunity.contentBlocks),
    type: "article",
    publishedTime: opportunity.postedDate,
  });
}

export default async function OpportunityDetailPage({
  params,
}: OpportunityDetailPageProps) {
  const opportunity = await loadOpportunityDetails(params.id);

  const canonicalSegment = getOpportunityHref(opportunity).replace(
    "/opportunities/",
    "",
  );

  if (params.id !== canonicalSegment) {
    redirect(getOpportunityHref(opportunity));
  }

  return <OpportunityDetails opportunity={opportunity} />;
}
