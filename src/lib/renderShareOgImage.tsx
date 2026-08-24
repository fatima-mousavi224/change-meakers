import { readFile } from "fs/promises";
import { join } from "path";
import { ImageResponse } from "next/og";

import { toAbsoluteMediaUrl } from "@/lib/shareMetadata";

const WIDTH = 1200;
const HEIGHT = 630;
const BRAND = "#094181";

async function toEmbeddableImageSrc(src: string): Promise<string | null> {
  const url = toAbsoluteMediaUrl(src);
  if (!url) {
    return null;
  }

  try {
    const response = await fetch(url, { cache: "force-cache" });
    if (!response.ok) {
      return url;
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return url;
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > 8 * 1024 * 1024) {
      return url;
    }

    return `data:${contentType};base64,${Buffer.from(buffer).toString("base64")}`;
  } catch {
    return url;
  }
}

export async function renderShareOgImage({
  title,
  imageSrc,
}: {
  title: string;
  imageSrc?: string | null;
}) {
  const photo = imageSrc ? await toEmbeddableImageSrc(imageSrc) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          backgroundColor: BRAND,
          overflow: "hidden",
        }}
      >
        {photo ? (
          <img
            src={photo}
            alt=""
            width={WIDTH}
            height={HEIGHT}
            style={{
              width: WIDTH,
              height: HEIGHT,
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              width: "100%",
              height: "100%",
              padding: 72,
              backgroundImage:
                "linear-gradient(180deg, #0B4F8A 0%, #062A52 100%)",
            }}
          >
            <div
              style={{
                color: "rgba(255,255,255,0.78)",
                fontSize: 22,
                letterSpacing: 1,
              }}
            >
              Change Makers of the World
            </div>
            <div
              style={{
                color: "white",
                fontSize: 52,
                fontWeight: 700,
                marginTop: 16,
                lineHeight: 1.15,
              }}
            >
              {title}
            </div>
          </div>
        )}
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
}

export async function renderHomeOgImage() {
  const logoPath = join(process.cwd(), "public", "images", "logo.jpg");
  const logoSrc = `data:image/jpeg;base64,${(await readFile(logoPath)).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
          backgroundImage:
            "linear-gradient(180deg, #F4F7FB 0%, #FFFFFF 45%, #E8EEF6 100%)",
        }}
      >
        <img
          src={logoSrc}
          alt="Change Makers of the World"
          width={520}
          height={520}
          style={{
            width: 520,
            height: 520,
            objectFit: "contain",
          }}
        />
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
}
