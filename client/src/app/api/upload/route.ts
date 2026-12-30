import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "Choose an image file to upload." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: "Please upload a JPG, PNG, WEBP or GIF image." },
        { status: 415 },
      );
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, message: "That image is larger than 5 MB. Please choose a smaller one." },
        { status: 413 },
      );
    }

    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Image uploads are not configured yet. Add IMGBB_API_KEY to the frontend server environment, or skip the photo to use an initials avatar.",
        },
        { status: 503 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadBody = new FormData();
    uploadBody.append("image", buffer.toString("base64"));
    uploadBody.append("name", `pulselink-${Date.now()}`);

    const imgbbResponse = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadBody,
        signal: AbortSignal.timeout(25000),
        cache: "no-store",
      },
    );

    const payload = (await imgbbResponse.json().catch(() => ({}))) as {
      success?: boolean;
      data?: { url?: string; display_url?: string; error?: { message?: string } };
      error?: { message?: string };
    };

    if (!imgbbResponse.ok || !payload.success || !payload.data?.url) {
      return NextResponse.json(
        {
          success: false,
          message: payload.error?.message || "ImageBB could not store that image. Please try again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      data: { url: payload.data.url, displayUrl: payload.data.display_url || payload.data.url },
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        success: false,
        message: timedOut
          ? "ImageBB took too long to respond. Please try again."
          : "We could not upload that image right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
