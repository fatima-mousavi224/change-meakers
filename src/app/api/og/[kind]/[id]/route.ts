import { NextResponse } from "next/server";

import { resolveInitiativeId } from "@/constant/initiatives";
import { getInitiativeDetail } from "@/lib/initiativeDetails";
import { getOpportunityByParam } from "@/lib/opportunities";
import { renderShareOgImage } from "@/lib/renderShareOgImage";
import { firstContentBlockImage } from "@/lib/shareMetadata";
import { getUpdateByParam } from "@/lib/updateDetails";

export const runtime = "nodejs";
export const revalidate = 3600;

function withCache(response: Response) {
  response.headers.set("Content-Type", "image/png");
  response.headers.set(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
  );
  return response;
}

export async function GET(
  _request: Request,
  { params }: { params: { kind: string; id: string } },
) {
  const kind = params.kind;
  const id = decodeURIComponent(params.id);

  try {
    if (kind === "update") {
      const initiative = getInitiativeDetail(resolveInitiativeId(id));

      if (initiative) {
        return withCache(
          await renderShareOgImage({
            title: initiative.title,
            imageSrc: initiative.image || initiative.heroImage,
          }),
        );
      }

      const post = await getUpdateByParam(id);
      if (!post) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      return withCache(
        await renderShareOgImage({
          title: post.title,
          imageSrc:
            post.authorImage || firstContentBlockImage(post.contentBlocks),
        }),
      );
    }

    if (kind === "opportunity") {
      const opportunity = await getOpportunityByParam(id);
      if (!opportunity) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      return withCache(
        await renderShareOgImage({
          title: opportunity.title,
          imageSrc:
            opportunity.image ||
            opportunity.detailImage ||
            firstContentBlockImage(opportunity.contentBlocks),
        }),
      );
    }

    if (kind === "initiative") {
      const initiative = getInitiativeDetail(resolveInitiativeId(id));
      if (!initiative) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      return withCache(
        await renderShareOgImage({
          title: initiative.title,
          imageSrc: initiative.image || initiative.heroImage,
        }),
      );
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("Failed to render share image:", error);
    return NextResponse.json(
      { error: "Failed to render share image" },
      { status: 500 },
    );
  }
}
