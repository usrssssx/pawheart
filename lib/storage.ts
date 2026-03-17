import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";

const MAX_SIZE_BYTES = 50 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];

export type StoredMedia = {
  url: string;
  previewUrl: string;
  type: "IMAGE" | "VIDEO";
};

export async function storeUpload(file: File): Promise<StoredMedia> {
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("FILE_TOO_LARGE");
  }

  const isImage = IMAGE_TYPES.includes(file.type);
  const isVideo = VIDEO_TYPES.includes(file.type);

  if (!isImage && !isVideo) {
    throw new Error("UNSUPPORTED_TYPE");
  }

  const ext = path.extname(file.name) || (isImage ? ".jpg" : ".mp4");
  const filename = `${Date.now()}-${nanoid(6)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  const url = `/uploads/${filename}`;
  return {
    url,
    previewUrl: url,
    type: isImage ? "IMAGE" : "VIDEO"
  };
}
