import { redis } from "@/lib/redis";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PastePage({ params }: PageProps) {
  const { id } = await params;

  const paste = await redis.get<any>(`paste:${id}`);

  // Paste not found
  if (!paste) {
    return (
      <h1 style={{ padding: "20px" }}>
        404 — Paste not found
      </h1>
    );
  }

  const now = Date.now();

  // Expired paste
  if (paste.expires_at !== null && now > paste.expires_at) {
    return (
      <h1 style={{ padding: "20px" }}>
        404 — Paste expired
      </h1>
    );
  }

  return (
    <main style={{ padding: "20px" }}>
      <h1>Paste</h1>
      <pre
        style={{
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          background: "#40238aff",
          padding: "16px",
          borderRadius: "6px",
        }}
      >
        {paste.content}
      </pre>
    </main>
  );
}
