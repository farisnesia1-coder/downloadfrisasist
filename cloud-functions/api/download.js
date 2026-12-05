import { getStore } from "@edgeone/pages-blob";

export async function onRequest() {
  const store = getStore("fris");
  const m = await store.get("meta.json", { type: "json" });
  const s = await store.get("app/FRIS-ASIST.apk", { type: "stream" });
  if (!s) return new Response("APK belum diunggah admin", { status: 404 });
  const h = {
    "content-type": "application/vnd.android.package-archive",
    "content-disposition": `attachment; filename="FRIS-ASIST-v${(m && m.ver) || "latest"}.apk"`,
    "cache-control": "no-store",
  };
  if (m && m.size) h["content-length"] = String(m.size);
  return new Response(s, { headers: h });
}
