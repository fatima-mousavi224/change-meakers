import {
  CONTENT_BLOCK_MEDIA_HEIGHT_CLASS,
  CONTENT_BLOCK_MEDIA_RADIUS_CLASS,
} from "@/constant/opportunityDetailLayout";
import { textBlockBodyToHtml } from "@/constant/opportunityContentBlocks";
import type { OpportunityContentBlock } from "@/constant/opportunityContentBlocks";
import { getVideoEmbedUrl } from "@/utilities/getVideoEmbedUrl";
import { dariPashtoFontClassName } from "@/lib/dariPashtoFont";
import { getTextDirection } from "@/utilities/textDirection";
import { cn } from "@/utilities/cn";
import ContentBlockImage from "@/components/common/ContentBlockImage";
import ContentImageSlider from "@/components/common/ContentImageSlider";

type OpportunityContentBlocksProps = {
  blocks: OpportunityContentBlock[];
};

const RICH_TEXT_CLASS =
  "content-rich-text break-words font-plusJakartaSans text-[16px] leading-[28px] text-[#252525] sm:text-[17px] sm:leading-[30px] [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:block [&_h1]:text-[28px] [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:text-[#111827] sm:[&_h1]:text-[32px] [&_h1:first-child]:mt-0 [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:block [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:leading-snug [&_h2]:text-[#111827] sm:[&_h2]:text-[26px] [&_h2:first-child]:mt-0 [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:block [&_h3]:text-[18px] [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:text-[#1f2937] sm:[&_h3]:text-[20px] [&_h3:first-child]:mt-0 [&_p]:mb-4 [&_p:last-child]:mb-0 [&_a]:break-all [&_a]:font-medium [&_a]:text-primary-50 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-primary-100 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:ps-6 [&_strong]:font-semibold [&_em]:italic";

const RICH_TEXT_RTL_CLASS =
  "content-rich-text break-words text-[16px] leading-[1.9] text-[#333333] sm:text-[17px] sm:leading-[2] [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:block [&_h1]:text-[28px] [&_h1]:font-bold [&_h1]:leading-[1.55] [&_h1]:text-[#111827] sm:[&_h1]:text-[32px] [&_h1:first-child]:mt-0 [&_h2]:mb-3 [&_h2]:mt-5 [&_h2]:block [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:leading-[1.55] [&_h2]:text-[#111827] sm:[&_h2]:text-[26px] [&_h2:first-child]:mt-0 [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:block [&_h3]:text-[18px] [&_h3]:font-semibold [&_h3]:leading-[1.55] [&_h3]:text-[#1f2937] sm:[&_h3]:text-[20px] [&_h3:first-child]:mt-0 [&_p]:mb-5 [&_p:last-child]:mb-0 [&_a]:break-all [&_a]:font-medium [&_a]:text-primary-50 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-primary-100 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:ps-6 [&_strong]:font-semibold [&_em]:italic";

function TextBlock({ body }: { body: string }) {
  const direction = getTextDirection(body);
  const isRtl = direction === "rtl";

  return (
    <div
      dir={direction}
      lang={isRtl ? "fa" : undefined}
      className={cn(
        isRtl
          ? cn(dariPashtoFontClassName, RICH_TEXT_RTL_CLASS, "text-right")
          : RICH_TEXT_CLASS,
      )}
      dangerouslySetInnerHTML={{ __html: textBlockBodyToHtml(body) }}
    />
  );
}

function ImageBlock({
  src,
  caption,
}: {
  src: string;
  caption?: string;
}) {
  return <ContentBlockImage src={src} caption={caption} />;
}

function VideoBlock({
  url,
  caption,
}: {
  url: string;
  caption?: string;
}) {
  const embedUrl = getVideoEmbedUrl(url);

  if (!embedUrl) {
    return (
      <figure>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex rounded-[12px] bg-primary-50 px-5 py-3 font-plusJakartaSans text-[14px] font-medium text-white hover:bg-primary-100"
        >
          Watch video
        </a>
        {caption ? (
          <figcaption className="mt-3 font-plusJakartaSans text-[13px] leading-relaxed text-[#667085] sm:text-[14px]">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  return (
    <figure className="w-full">
      <div
        className={`${CONTENT_BLOCK_MEDIA_HEIGHT_CLASS} ${CONTENT_BLOCK_MEDIA_RADIUS_CLASS} bg-black`}
      >
        <iframe
          src={embedUrl}
          title={caption ?? "Opportunity video"}
          className="absolute inset-0 size-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 font-plusJakartaSans text-[13px] leading-relaxed text-[#667085] sm:text-[14px]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export default function OpportunityContentBlocks({
  blocks,
}: OpportunityContentBlocksProps) {
  if (!blocks.length) {
    return null;
  }

  return (
    <div className="space-y-10 sm:space-y-12 lg:space-y-14">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "text":
            return <TextBlock key={`text-${index}`} body={block.body} />;
          case "image":
            return (
              <ImageBlock
                key={`image-${index}`}
                src={block.src}
                caption={block.caption}
              />
            );
          case "video":
            return (
              <VideoBlock
                key={`video-${index}`}
                url={block.url}
                caption={block.caption}
              />
            );
          case "slider":
            return (
              <ContentImageSlider
                key={`slider-${index}`}
                images={block.images}
                caption={block.caption}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
