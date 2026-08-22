import ContentBlockImage from "@/components/common/ContentBlockImage";
import ContentImageSlider from "@/components/common/ContentImageSlider";
import type { OpportunityContentBlock } from "@/constant/opportunityContentBlocks";
import { textBlockBodyToHtml } from "@/constant/opportunityContentBlocks";
import { getVideoEmbedUrl } from "@/utilities/getVideoEmbedUrl";

type OpportunityContentBlocksProps = {
  blocks: OpportunityContentBlock[];
};

const RICH_TEXT_CLASS =
  "content-rich-text font-plusJakartaSans text-[16px] leading-[28px] text-[#252525] sm:text-[17px] sm:leading-[30px] [&_p]:mb-4 [&_p:last-child]:mb-0 [&_a]:font-medium [&_a]:text-primary-50 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-primary-100 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:font-semibold [&_em]:italic";

function TextBlock({ body }: { body: string }) {
  return (
    <div
      className={RICH_TEXT_CLASS}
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
      <div className="relative aspect-[16/9] w-full min-h-[240px] overflow-hidden rounded-[20px] bg-black sm:min-h-[360px] lg:min-h-[480px]">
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
