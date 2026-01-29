// POST /api/pastes

import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { content, ttl_seconds, max_views } = body;

    // -------- Validation --------
    if (typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json(
        { error: "content is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    if (
      ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
    ) {
      return NextResponse.json(
        { error: "ttl_seconds must be an integer >= 1" },
        { status: 400 }
      );
    }

    if (
      max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1)
    ) {
      return NextResponse.json(
        { error: "max_views must be an integer >= 1" },
        { status: 400 }
      );
    }

    // -------- Create Paste --------
    const id = nanoid();
    const now = Date.now();

    const expires_at =
      ttl_seconds !== undefined ? now + ttl_seconds * 1000 : null;

    const paste = {
      id,
      content,
      created_at: now,
      expires_at,
      remaining_views: max_views ?? null,
    };

    // -------- Store in Redis --------
    await redis.set(`paste:${id}`, paste);

    const url = `${process.env.NEXT_PUBLIC_BASE_URL}/p/${id}`;


    return NextResponse.json(
      {
        id,
        url,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }
}
