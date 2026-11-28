export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

const MIME_TO_EXT: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

/**
 * Verifies video file size, declared MIME type, and container magic bytes.
 */
export async function verifyVideoUpload(
  file: File
): Promise<{ ok: true; ext: string } | { ok: false; error: string }> {
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    return {
      ok: false,
      error: "Please upload an MP4, WebM, or MOV video file.",
    };
  }

  if (file.size === 0 || file.size > MAX_VIDEO_BYTES) {
    return {
      ok: false,
      error: "Video must be between 1 byte and 100 MB.",
    };
  }

  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (header.length < 12) {
    return { ok: false, error: "Invalid or truncated video file." };
  }

  if (file.type === "video/webm") {
    const isEbml =
      header[0] === 0x1a &&
      header[1] === 0x45 &&
      header[2] === 0xdf &&
      header[3] === 0xa3;
    if (!isEbml) {
      return { ok: false, error: "File contents do not match WebM format." };
    }
    return { ok: true, ext };
  }

  // MP4 / MOV ISO Base Media File Format: bytes 4..7 must be 'ftyp'
  const isFtyp =
    header[4] === 0x66 &&
    header[5] === 0x74 &&
    header[6] === 0x79 &&
    header[7] === 0x70;
  if (!isFtyp) {
    return {
      ok: false,
      error: "File contents do not match MP4/MOV format.",
    };
  }

  return { ok: true, ext };
}
