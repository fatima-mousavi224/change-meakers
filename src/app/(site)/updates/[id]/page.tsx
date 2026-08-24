import { Metadata } from "next";
import { redirect } from "next/navigation";

import InitiativeDetails from "@/components/initiatives/InitiativeDetails";
import UpdateDetails, {
  loadUpdateDetails,
} from "@/components/updates/UpdateDetails";
import {
  getInitiativeDetailPath,
  getInitiativePublicSlug,
  INITIATIVES,
  resolveInitiativeId,
} from "@/constant/initiatives";
import { getInitiativeDetail } from "@/lib/initiativeDetails";
import { buildShareMetadata, firstContentBlockImage } from "@/lib/shareMetadata";
import { getUpdateByParam } from "@/lib/updateDetails";
import {
  buildUpdateDetailHref,
  getUpdateDetailPath,
} from "@/utilities/updateDetailHref";

type UpdateDetailPageProps = {
  params: {
    id: string;
  };
  searchParams?: {
    from?: string;
  };
};

export function generateStaticParams() {
  return INITIATIVES.map((initiative) => ({
    id: initiative.id,
  }));
}

export async function generateMetadata({
  params,
}: UpdateDetailPageProps): Promise<Metadata> {
  const initiativeId = resolveInitiativeId(params.id);
  const initiative = getInitiativeDetail(initiativeId);

  if (initiative) {
    return buildShareMetadata({
      title: initiative.title,
      description: initiative.description,
      path: getInitiativeDetailPath(initiativeId),
      ogImagePath: `/api/og/update/${params.id}`,
      cardImage: initiative.image || initiative.heroImage,
      type: "website",
    });
  }

  const post = await getUpdateByParam(params.id);

  if (!post) {
    return { title: "Not Found" };
  }

  return buildShareMetadata({
    title: post.title,
    description: post.excerpt,
    path: getUpdateDetailPath(post),
    ogImagePath: `/api/og/update/${params.id}`,
    cardImage:
      post.authorImage || firstContentBlockImage(post.contentBlocks),
    type: "article",
    publishedTime: post.postDate,
  });
}

export default async function UpdateDetailPage({
  params,
  searchParams,
}: UpdateDetailPageProps) {
  const initiativeId = resolveInitiativeId(params.id);
  const initiative = getInitiativeDetail(initiativeId);

  if (initiative) {
    const publicSlug = getInitiativePublicSlug(initiativeId);

    if (params.id !== publicSlug) {
      redirect(getInitiativeDetailPath(initiativeId));
    }

    return <InitiativeDetails id={initiativeId} />;
  }

  const update = await loadUpdateDetails(params.id);
  const returnTo = searchParams?.from ?? null;

  if (params.id !== getUpdateDetailPath(update).replace("/updates/", "")) {
    redirect(buildUpdateDetailHref(update, returnTo));
  }

  return <UpdateDetails update={update} returnTo={returnTo} />;
}
