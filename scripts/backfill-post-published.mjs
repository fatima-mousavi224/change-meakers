import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const posts = await prisma.post.findMany({ select: { id: true } });
  let updated = 0;

  for (const post of posts) {
    await prisma.post.update({
      where: { id: post.id },
      data: { published: true },
    });
    updated += 1;
  }

  const visible = await prisma.post.count({
    where: { NOT: { published: false } },
  });

  console.log(`Backfilled published=true on ${updated} post(s).`);
  console.log(`Visible with published filter: ${visible}`);
} catch (error) {
  console.error(error);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
