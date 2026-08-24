import type { Metadata } from "next";

import { siteConfig } from "@/constant/config";
import type { OpportunityContentBlock } from "@/constant/opportunityContentBlocks";

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const DESCRIPTION_LIMIT = 200;
const OG_IMAGE_TYPE = "image/png";

export function toAbsoluteMediaUrl(src?: string | null): string | null {
  if (!src?.trim()) {
    return null;
  }

  const value = src.trim();

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (value.startsWith("//")) {
    return `https:${value}`;
  }

  const path = value.startsWith("/") ? value : `/${value}`;
  return `${siteConfig.url}${path}`;
}

export function firstContentBlockImage(
  blocks?: OpportunityContentBlock[] | null,
): string | null {
  if (!blocks?.length) {
    return null;
  }

  for (const block of blocks) {
    if (block.type === "image" && block.src.trim()) {
      return block.src.trim();
    }

    if (block.type === "slider") {
      const first = block.images.find((image) => image.trim());
      if (first) {
        return first.trim();
      }
    }
  }

  return null;
}

function clipDescription(description: string) {
  return description.replace(/\s+/g, " ").trim().slice(0, DESCRIPTION_LIMIT);
}

function shareImage(url: string, alt: string) {
  const absolute = toAbsoluteMediaUrl(url) ?? url;

  return {
    url: absolute,
    secureUrl: absolute,
    type: OG_IMAGE_TYPE,
    width: OG_WIDTH,
    height: OG_HEIGHT,
    alt,
  };
}

type ShareMetadataInput = {
  title: string;
  description: string;
  path: string;
  ogImagePath: string;
  cardImage?: string | null;
  type?: "article" | "website";
  publishedTime?: string | null;
};

export function buildShareMetadata({
  title,
  description,
  path,
  ogImagePath,
  cardImage,
  type = "article",
  publishedTime,
}: ShareMetadataInput): Metadata {
  const url = `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
  const excerpt = clipDescription(description);
  const imageUrl =
    toAbsoluteMediaUrl(ogImagePath) || toAbsoluteMediaUrl(cardImage);
  const image = imageUrl ? shareImage(imageUrl, title) : null;

  return {
    metadataBase: new URL(siteConfig.url),
    title,
    description: excerpt,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: excerpt,
      url,
      siteName: siteConfig.title,
      type,
      locale: "en_US",
      images: image ? [image] : undefined,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: excerpt,
      images: image ? [image.url] : undefined,
    },
  };
}

export function buildHomeShareMetadata(): Metadata {
  const image = shareImage("/api/og/site", siteConfig.title);

  return {
    metadataBase: new URL(siteConfig.url),
    title: siteConfig.title,
    description: siteConfig.description,
    alternates: { canonical: siteConfig.url },
    openGraph: {
      url: siteConfig.url,
      title: siteConfig.title,
      description: siteConfig.description,
      siteName: siteConfig.title,
      type: "website",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.title,
      description: siteConfig.description,
      images: [image.url],
    },
  };
}
