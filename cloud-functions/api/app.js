import { getStore } from "@edgeone/pages-blob";

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
// Kata sandi dicek di server. Ganti lewat Environment Variable ADMIN_PASS di EdgeOne bila perlu.
const authed = (r) => r.headers.get("x-admin-key") === (process.env.ADMIN_PASS || "frissadmin");

export async function onRequest({ request }) {
  const store = getStore("fris");
  const url = new URL(request.url);

  if (request.method === "GET") {
    // Potongan file untuk unduhan: GET /api/app?c=<nomor>  (balasan kecil, di bawah batas 6 MB)
    if (url.searchParams.has("c")) {
      const i = parseInt(url.searchParams.get("c"), 10);
      if (!(i >= 0 && i < 5000)) return json({ e: "bad index" }, 400);
      const k = "chunks/" + String(i).padStart(4, "0");
      const b =
        (await store.get(k, { type: "arrayBuffer" })) ||
        (await store.get(k, { type: "arrayBuffer", consistency: "strong" }));
      if (!b) return json({ e: "potongan tidak ada" }, 404);
      return new Response(b, { headers: { "content-type": "application/octet-stream", "cache-control": "no-store" } });
    }
    const m = await store.get("meta.json", { type: "json", consistency: "strong" });
    return json(m || { has: false });
  }
  if (request.method !== "POST") return json({ e: "method" }, 405);
  if (!authed(request)) return json({ e: "unauthorized" }, 401);

  // Terima satu potongan file: POST /api/app?c=<nomor>  (isi = byte file)
  if (url.searchParams.has("c")) {
    const i = parseInt(url.searchParams.get("c"), 10);
    if (!(i >= 0 && i < 5000)) return json({ e: "bad index" }, 400);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return json({ e: "kosong" }, 400);
    await store.set("chunks/" + String(i).padStart(4, "0"), buf);
    return json({ ok: 1, i, len: buf.byteLength });
  }

  // Simpan info versi setelah semua potongan terkirim
  const b = await request.json().catch(() => ({}));
  if (b.a === "meta") {
    const m = {
      has: true,
      ver: String(b.ver || "").replace(/[^\w.\-]/g, "").slice(0, 20),
      size: Number(b.size) || 0,
      chunks: Math.min(Number(b.chunks) || 0, 5000),
      time: Date.now(),
    };
    await store.set("meta.json", JSON.stringify(m));
    return json(m);
  }
  return json({ e: "bad" }, 400);
}
