import { renderHomeOgImage } from "@/lib/renderShareOgImage";

export const runtime = "nodejs";
export const revalidate = 86400;

export async function GET() {
  const response = await renderHomeOgImage();
  response.headers.set("Content-Type", "image/png");
  response.headers.set(
    "Cache-Control",
    "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
  );
  return response;
}
