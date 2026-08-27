import { buildCategoryFilter } from "@/lib/updatesListing";
import {
  ensureLegacyPostsPublished,
  publishedPostWhere,
} from "@/lib/postPublishedFilter";
import prisma from "@/lib/prismaDB";

const postInclude = { Category: true } as const;

async function fetchPosts(
  where: Record<string, unknown> | undefined,
  limit?: number,
) {
  await ensureLegacyPostsPublished();

  return prisma.post.findMany({
    where: {
      ...publishedPostWhere,
      ...(where ?? {}),
    },
    ...(limit ? { take: limit } : {}),
    orderBy: [{ postDate: "desc" }, { createdAt: "desc" }],
    include: postInclude,
  });
}

export async function getLatestPosts(limit?: number) {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  try {
    return await fetchPosts({ showInHome: true }, limit);
  } catch (error) {
    console.error("Failed to load posts:", error);
    return [];
  }
}

export async function getLatestPostsByCategory(category: string, limit = 12) {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  try {
    return await fetchPosts(await buildCategoryFilter(category), limit);
  } catch (error) {
    console.error("Failed to load posts by category:", error);
    return [];
  }
}
