import prisma from "@/lib/prismaDB";

let legacyPublishedEnsured = false;

/** Existing MongoDB posts may predate the published field; backfill once so public queries work. */
export async function ensureLegacyPostsPublished() {
  if (legacyPublishedEnsured || !process.env.DATABASE_URL) {
    return;
  }

  const total = await prisma.post.count();

  if (total === 0) {
    legacyPublishedEnsured = true;
    return;
  }

  const visible = await prisma.post.count({
    where: { NOT: { published: false } },
  });

  if (visible > 0) {
    legacyPublishedEnsured = true;
    return;
  }

  const posts = await prisma.post.findMany({ select: { id: true } });

  await Promise.all(
    posts.map((post) =>
      prisma.post.update({
        where: { id: post.id },
        data: { published: true },
      }),
    ),
  );

  legacyPublishedEnsured = true;
}

export const publishedPostWhere = {
  NOT: { published: false },
} as const;
