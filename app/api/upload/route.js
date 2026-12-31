import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Sign in required to upload images." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const apiKey = process.env.IMGBB_API_KEY;

    // Try ImgBB first when configured
    if (apiKey) {
      const imgbbBody = new FormData();
      imgbbBody.append("image", buffer.toString("base64"));

      const imgbbRes = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          body: imgbbBody,
        }
      );

      const imgbbData = await imgbbRes.json().catch(() => ({}));

      if (imgbbRes.ok && imgbbData?.success) {
        const url = imgbbData.data?.display_url || imgbbData.data?.url;
        return NextResponse.json({ url, provider: "imgbb" });
      }

      // If ImgBB blocks this IP (code 103) in local dev, fall back to public/uploads
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { error: imgbbData?.error?.message || "ImgBB upload failed." },
          { status: 502 }
        );
      }
    }

    // Local development fallback when ImgBB blocks your local IP
    const ext = (file.type.split("/")[1] || "png").replace(/[^a-z0-9]/gi, "");
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), buffer);

    return NextResponse.json({
      url: `/uploads/${filename}`,
      provider: "local",
    });
  } catch (error) {
    console.error("Image upload error:", error);
    return NextResponse.json(
      { error: "Could not upload image." },
      { status: 500 }
    );
  }
}
