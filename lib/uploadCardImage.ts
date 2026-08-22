import { compressImageForApiFallback } from "./compressImageClient";
import { uploadImageViaApi } from "./uploadImageViaApi";

/** Admin uploads go to /api/upload → Vercel Blob on the owner production project. */
export async function uploadCardImage(
  file: File,
  folder = "card-images"
): Promise<string> {
  const preparedFile =
    typeof window !== "undefined"
      ? await compressImageForApiFallback(file)
      : file;

  return uploadImageViaApi(preparedFile, folder);
}
