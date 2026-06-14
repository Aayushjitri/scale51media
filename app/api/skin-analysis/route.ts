import { NextRequest, NextResponse } from "next/server";
import {
  interpretVisionResponse,
  calculateSkinScore,
} from "@/lib/skin-analysis";

export async function POST(request: NextRequest) {
  const apiKey = process.env.GOOGLE_CLOUD_VISION_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GOOGLE_CLOUD_VISION_API_KEY is not configured" },
      { status: 501 }
    );
  }

  let image: string;
  try {
    ({ image } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!image || typeof image !== "string") {
    return NextResponse.json({ error: "'image' field required" }, { status: 400 });
  }

  // Strip the data-URL prefix — Vision API wants raw base64
  const base64 = image.replace(/^data:image\/[a-z+]+;base64,/, "");

  let visionData: {
    responses?: {
      labelAnnotations?: { description: string; score: number; topicality?: number }[];
      imagePropertiesAnnotation?: {
        dominantColors?: {
          colors?: {
            color: { red?: number; green?: number; blue?: number };
            pixelFraction: number;
            score: number;
          }[];
        };
      };
      error?: { message: string };
    }[];
  };

  try {
    const res = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: [
            {
              image: { content: base64 },
              features: [
                { type: "LABEL_DETECTION",  maxResults: 30 },
                { type: "IMAGE_PROPERTIES" },
                { type: "FACE_DETECTION",   maxResults: 1 },
              ],
            },
          ],
        }),
      }
    );

    if (!res.ok) {
      const body = await res.text();
      return NextResponse.json(
        { error: `Vision API HTTP ${res.status}: ${body}` },
        { status: 502 }
      );
    }

    visionData = await res.json();
  } catch (err) {
    return NextResponse.json(
      { error: `Network error calling Vision API: ${(err as Error).message}` },
      { status: 502 }
    );
  }

  const result = visionData.responses?.[0];
  if (!result || result.error) {
    return NextResponse.json(
      { error: result?.error?.message ?? "Empty Vision API response" },
      { status: 502 }
    );
  }

  const labels = result.labelAnnotations ?? [];
  const colors = result.imagePropertiesAnnotation?.dominantColors?.colors ?? [];

  const partial = interpretVisionResponse(labels, colors);
  const skinScore = calculateSkinScore(partial);

  return NextResponse.json({ ...partial, skinScore });
}
