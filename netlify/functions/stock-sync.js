// Save as: netlify/functions/stock-sync.js
// Uses Netlify Blobs for multi-device stock sync across mobile & desktop.
import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const url = new URL(req.url);
  const room = (url.searchParams.get("room") || "hm-agro-main").replace(/[^a-zA-Z0-9_-]/g, "");
  const store = getStore("hm-agro-stock-sync");

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }

  if (req.method === "GET") {
    const data = await store.get(room, { type: "json" });
    return new Response(JSON.stringify({ ok: true, room, data: data || null }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }

  if (req.method === "POST") {
    const body = await req.json();
    await store.setJSON(room, body);
    return new Response(JSON.stringify({ ok: true, room, updatedAt: Date.now() }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }

  return new Response("Method Not Allowed", { status: 405 });
};
