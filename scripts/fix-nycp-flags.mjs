import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const dir = path.join("public", "images", "initiatives-datils");
const W = 363;
const H = 256;
const R = 12;

async function roundedFlag(inputBuffer, outName) {
  const resized = await sharp(inputBuffer)
    .resize(W, H, { fit: "cover", position: "centre" })
    .png()
    .toBuffer();

  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="${R}" ry="${R}" fill="white"/></svg>`,
  );

  await sharp(resized)
    .composite([
      {
        input: await sharp(mask).png().toBuffer(),
        blend: "dest-in",
      },
    ])
    .png()
    .toFile(path.join(dir, outName));
}

async function main() {
  const urls = [
    ["https://flagcdn.com/w640/us.png", "amerca-flag.png"],
    ["https://flagcdn.com/w640/de.png", "germany-flag.png"],
  ];

  for (const [url, name] of urls) {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to download ${url}: ${response.status}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    await roundedFlag(buffer, name);
    console.log(`Wrote ${name}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
