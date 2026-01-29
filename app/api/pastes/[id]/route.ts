import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { getNow } from "@/lib/time";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const key = `paste:${id}`;
  const paste = await redis.get<any>(key);

  // 1. Missing paste
  if (!paste) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const now = getNow(req);

  // 2. Expired paste
  if (paste.expires_at !== null && now > paste.expires_at) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // 3. View limit exceeded
  if (paste.remaining_views !== null && paste.remaining_views <= 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // 4. Decrement views
  let updatedRemainingViews = paste.remaining_views;

  if (paste.remaining_views !== null) {
    updatedRemainingViews = paste.remaining_views - 1;

    if (updatedRemainingViews < 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    paste.remaining_views = updatedRemainingViews;
    await redis.set(key, paste);
  }

  return NextResponse.json(
    {
      content: paste.content,
      remaining_views: updatedRemainingViews,
      expires_at: paste.expires_at,
    },
    { status: 200 }
  );
}
