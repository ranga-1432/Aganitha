import { redis } from "@/lib/redis";

function now(req) {
  if (process.env.TEST_MODE === "1") {
    const t = req.headers.get("x-test-now-ms");
    if (t) return Number(t);
  }
  return Date.now();
}

export async function GET(req, { params }) {
  const paste = await redis.get(`paste:${params.id}`);
  if (!paste) return Response.json({ error: "Not found" }, { status: 404 });

  const current = now(req);

  if (paste.expires_at && current >= paste.expires_at) {
    await redis.del(`paste:${params.id}`);
    return Response.json({ error: "Expired" }, { status: 404 });
  }

  if (paste.max_views !== null && paste.views >= paste.max_views) {
    return Response.json({ error: "Limit reached" }, { status: 404 });
  }

  paste.views += 1;
  await redis.set(`paste:${params.id}`, paste);

  return Response.json({
    content: paste.content,
    remaining_views: paste.max_views === null ? null : paste.max_views - paste.views,
    expires_at: paste.expires_at ? new Date(paste.expires_at).toISOString() : null
  });
}