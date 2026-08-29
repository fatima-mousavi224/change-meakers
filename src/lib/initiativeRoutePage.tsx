import InitiativeDetails from "@/components/initiatives/InitiativeDetails";
import { getInitiativeDetailPath } from "@/constant/initiatives";
import { getInitiativeDetail } from "@/lib/initiativeDetails";
import { buildShareMetadata } from "@/lib/shareMetadata";
import type { Metadata } from "next";

export function createInitiativePage(initiativeId: string) {
  async function generateMetadata(): Promise<Metadata> {
    const initiative = getInitiativeDetail(initiativeId);

    if (!initiative) {
      return { title: "Not Found" };
    }

    return buildShareMetadata({
      title: initiative.title,
      description: initiative.description,
      path: getInitiativeDetailPath(initiativeId),
      ogImagePath: `/api/og/initiative/${initiativeId}`,
      cardImage: initiative.image || initiative.heroImage,
      type: "website",
    });
  }

  function InitiativePage() {
    return <InitiativeDetails id={initiativeId} />;
  }

  return {
    generateMetadata,
    Page: InitiativePage,
  };
}
