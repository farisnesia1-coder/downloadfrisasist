import { getStore } from "@edgeone/pages-blob";

const KEY = "app/FRIS-ASIST.apk";
const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
// Kata sandi dicek di server. Ganti lewat Environment Variable ADMIN_PASS di EdgeOne bila perlu.
const authed = (r) => r.headers.get("x-admin-key") === (process.env.ADMIN_PASS || "frissadmin");

export async function onRequest({ request }) {
  const store = getStore("fris");
  if (request.method === "GET") {
    const m = await store.get("meta.json", { type: "json" });
    return json(m || { has: false });
  }
  if (request.method !== "POST") return json({ e: "method" }, 405);
  if (!authed(request)) return json({ e: "unauthorized" }, 401);
  const b = await request.json().catch(() => ({}));
  if (b.a === "url") {
    const u = await store.createUploadUrl(KEY);
    return json({ url: u.url });
  }
  if (b.a === "meta") {
    const m = { has: true, ver: String(b.ver || "").replace(/[^\w.\-]/g, "").slice(0, 20), size: Number(b.size) || 0, time: Date.now() };
    await store.set("meta.json", JSON.stringify(m));
    return json(m);
  }
  return json({ e: "bad" }, 400);
}

