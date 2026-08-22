"use client";

import Image from "next/image";

type ContentBlockImageProps = {
  src: string;
  caption?: string;
};

function isRemoteImage(src: string) {
  return src.startsWith("http");
}

export default function ContentBlockImage({ src, caption }: ContentBlockImageProps) {
  return (
    <figure className="w-full">
      <div className="relative aspect-[16/9] w-full min-h-[240px] overflow-hidden rounded-[20px] bg-[#F2F4F7] sm:min-h-[360px] lg:min-h-[480px]">
        <Image
          src={src}
          alt={caption ?? "Content image"}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px"
          unoptimized={isRemoteImage(src) || src.startsWith("/")}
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
