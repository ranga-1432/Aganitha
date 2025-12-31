import { redis } from "@/lib/redis";
import { notFound } from "next/navigation";

export default async function PastePage({ params }) {
  const paste = await redis.get(`paste:${params.id}`);
  if (!paste) notFound();

  if (paste.expires_at && Date.now() >= paste.expires_at) notFound();
  if (paste.max_views !== null && paste.views >= paste.max_views) notFound();

  return (
    <main style={{ padding: "20px", whiteSpace: "pre-wrap" }}>
      {paste.content}
    </main>
  );
}