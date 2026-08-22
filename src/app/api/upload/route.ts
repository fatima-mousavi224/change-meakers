import { NextResponse } from "next/server";

import { saveUploadedImage } from "@/lib/uploadImageServer";
import { requireAdmin } from "@/utilities/requireAdmin";

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = (formData.get("folder") as string | null) ?? "uploads";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const url = await saveUploadedImage(file, folder);

    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    console.error("Upload failed:", err);
    let message =
      err instanceof Error ? err.message : "Failed to upload image";

    if (message.includes("Cannot use public access on a private store")) {
      message =
        "The Blob store must be Public so site images load for everyone. In the owner Vercel account: Storage → create a Public Blob store → connect to the cmworld.org project → redeploy.";
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
