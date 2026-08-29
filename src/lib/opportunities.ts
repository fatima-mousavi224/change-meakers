import {
  OPPORTUNITIES_PER_PAGE,
  OPPORTUNITY_SOURCE_CMW,
  type OpportunityItem,
  type OpportunityListResponse,
  type OpportunitySort,
  type OpportunitySourceFilter,
} from "@/constant/opportunities";
import {
  legacyContentToBlocks,
  parseOpportunityContentBlocks,
  type OpportunityContentBlock,
} from "@/constant/opportunityContentBlocks";
import prisma from "@/lib/prismaDB";
import {
  ensureOpportunityShortId,
  isNumericShortId,
  isObjectId,
  isPublicCode,
} from "@/lib/contentSlug";

type GetOpportunitiesParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  location?: string;
  opportunitySource?: OpportunitySourceFilter;
  sort?: OpportunitySort;
};

function serializeOpportunity(
  opportunity: {
    id: string;
    shortId?: string | null;
    slug?: string | null;
    title: string;
    excerpt: string;
    content: string;
    contentBlocks: unknown;
    category: string;
    location: string;
    image: string;
    detailImage: string | null;
    videoUrl: string | null;
    deadline: Date;
    applicationUrl: string | null;
    resourceProvider: string | null;
    mainSource: string | null;
    opportunitySource?: string | null;
    postedDate: Date | null;
    published: boolean;
    createdAt: Date;
    updatedAt: Date;
  },
  resolvedBlocks?: OpportunityContentBlock[],
): OpportunityItem {
  const parsedBlocks = parseOpportunityContentBlocks(opportunity.contentBlocks);
  const contentBlocks =
    resolvedBlocks ??
    (parsedBlocks.length ? parsedBlocks : legacyContentToBlocks(opportunity.content));

  return {
    id: opportunity.id,
    shortId: opportunity.shortId ?? null,
    slug: opportunity.slug ?? null,
    title: opportunity.title,
    excerpt: opportunity.excerpt,
    content: opportunity.content,
    contentBlocks,
    category: opportunity.category,
    location: opportunity.location,
    image: opportunity.image,
    detailImage: opportunity.detailImage ?? null,
    videoUrl: opportunity.videoUrl ?? null,
    deadline: opportunity.deadline.toISOString(),
    applicationUrl: opportunity.applicationUrl,
    resourceProvider: opportunity.resourceProvider,
    mainSource: opportunity.mainSource,
    opportunitySource: opportunity.opportunitySource ?? null,
    postedDate: opportunity.postedDate?.toISOString() ?? null,
    published: opportunity.published,
    createdAt: opportunity.createdAt.toISOString(),
    updatedAt: opportunity.updatedAt.toISOString(),
  };
}

async function resolveContentBlocks(
  id: string,
  contentBlocks: unknown,
  content: string,
) {
  const parsed = parseOpportunityContentBlocks(contentBlocks);
  if (parsed.length) {
    return parsed;
  }

  try {
    const raw = await prisma.opportunity.findRaw({
      filter: {
        _id: { $eq: { $oid: id } },
      },
      options: {
        projection: { contentBlocks: 1 },
      },
    });

    if (Array.isArray(raw) && raw[0]) {
      const fromDb = (raw[0] as { contentBlocks?: unknown }).contentBlocks;
      const parsedFromDb = parseOpportunityContentBlocks(fromDb);
      if (parsedFromDb.length) {
        return parsedFromDb;
      }
    }
  } catch (error) {
    console.error("Failed to load opportunity content blocks:", error);
  }

  return legacyContentToBlocks(content);
}

function getOpportunityOrderBy(sort: OpportunitySort) {
  if (sort === "deadline") {
    return { deadline: "asc" as const };
  }

  if (sort === "oldest") {
    return [
      { postedDate: "asc" as const },
      { createdAt: "asc" as const },
    ];
  }

  return [
    { postedDate: "desc" as const },
    { createdAt: "desc" as const },
  ];
}

export async function getOpportunities({
  page = 1,
  limit = OPPORTUNITIES_PER_PAGE,
  search = "",
  category = "All Opportunities",
  location = "All Locations",
  opportunitySource = "All Opportunities",
  sort = "recent",
}: GetOpportunitiesParams = {}): Promise<OpportunityListResponse> {
  const sourceFilter =
    opportunitySource === "All Opportunities"
      ? {}
      : opportunitySource === OPPORTUNITY_SOURCE_CMW
        ? {
            OR: [
              { opportunitySource: OPPORTUNITY_SOURCE_CMW },
              { opportunitySource: null },
              { opportunitySource: { isSet: false } },
            ],
          }
        : { opportunitySource };

  const where = {
    AND: [
      { published: true },
      ...(category !== "All Opportunities" ? [{ category }] : []),
      ...(location !== "All Locations" ? [{ location }] : []),
      ...(Object.keys(sourceFilter).length ? [sourceFilter] : []),
      ...(search
        ? [
            {
              OR: [
                { title: { contains: search } },
                { excerpt: { contains: search } },
                { content: { contains: search } },
                { location: { contains: search } },
              ],
            },
          ]
        : []),
    ],
  };

  const orderBy = getOpportunityOrderBy(sort);

  const [total, items] = await Promise.all([
    prisma.opportunity.count({ where }),
    prisma.opportunity.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    items: items.map((item) => serializeOpportunity(item)),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOpportunityById(id: string) {
  const opportunity = await prisma.opportunity.findFirst({
    where: { id, published: true },
  });

  if (!opportunity) {
    return null;
  }

  const shortId = await ensureOpportunityShortId(opportunity);

  const contentBlocks = await resolveContentBlocks(
    opportunity.id,
    (opportunity as { contentBlocks?: unknown }).contentBlocks,
    opportunity.content,
  );

  return serializeOpportunity({ ...opportunity, shortId }, contentBlocks);
}

async function findOpportunityByParam(param: string, publishedOnly: boolean) {
  const publishedFilter = publishedOnly ? { published: true as const } : {};

  if (isObjectId(param)) {
    return prisma.opportunity.findFirst({
      where: { id: param, ...publishedFilter },
    });
  }

  if (isNumericShortId(param) || isPublicCode(param)) {
    return prisma.opportunity.findFirst({
      where: { shortId: param, ...publishedFilter },
    });
  }

  return prisma.opportunity.findFirst({
    where: { slug: param, ...publishedFilter },
  });
}

export async function getOpportunityByParam(param: string) {
  const opportunity = await findOpportunityByParam(param, true);

  if (!opportunity) {
    return null;
  }

  const shortId = await ensureOpportunityShortId(opportunity);

  const contentBlocks = await resolveContentBlocks(
    opportunity.id,
    (opportunity as { contentBlocks?: unknown }).contentBlocks,
    opportunity.content,
  );

  return serializeOpportunity({ ...opportunity, shortId }, contentBlocks);
}

export async function getAllOpportunitiesForAdmin() {
  const items = await prisma.opportunity.findMany({
    orderBy: getOpportunityOrderBy("recent"),
  });

  return items.map((item) => serializeOpportunity(item));
}

export async function getOpportunityByIdForAdmin(id: string) {
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
  });

  if (!opportunity) {
    return null;
  }

  const shortId = opportunity.shortId ?? null;

  const contentBlocks = await resolveContentBlocks(
    opportunity.id,
    (opportunity as { contentBlocks?: unknown }).contentBlocks,
    opportunity.content,
  );

  return serializeOpportunity({ ...opportunity, shortId }, contentBlocks);
}
