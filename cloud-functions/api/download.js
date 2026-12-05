import { getStore } from "@edgeone/pages-blob";

export async function onRequest() {
  const store = getStore("fris");
  const m = await store.get("meta.json", { type: "json", consistency: "strong" });
  if (!m || !m.chunks) return new Response("APK belum diunggah admin", { status: 404 });

  const key = (i) => "chunks/" + String(i).padStart(4, "0");
  const read = async (i) =>
    (await store.get(key(i), { type: "arrayBuffer" })) ||
    (await store.get(key(i), { type: "arrayBuffer", consistency: "strong" }));

  let i = 0;
  const stream = new ReadableStream({
    async pull(c) {
      if (i >= m.chunks) return c.close();
      const b = await read(i++);
      if (!b) return c.error(new Error("potongan file hilang"));
      c.enqueue(new Uint8Array(b));
    },
  });

  const h = {
    "content-type": "application/vnd.android.package-archive",
    "content-disposition": `attachment; filename="FRIS-ASIST-v${m.ver || "latest"}.apk"`,
    "cache-control": "no-store",
  };
  if (m.size) h["content-length"] = String(m.size);
  return new Response(stream, { headers: h });
}
