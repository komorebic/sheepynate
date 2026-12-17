import { ASSET_NAMES } from "../../_asset-names.js";

const ALLOWED = new Set(ASSET_NAMES);
const PREFIX = "/manus-storage/public/";
const RELEASE_BASE = "https://github.com/komorebic/sheepynate/releases/download/assets-v1/";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range, If-Range, If-None-Match, If-Modified-Since, Content-Type",
    "Access-Control-Expose-Headers": "Accept-Ranges, Content-Range, Content-Length, ETag, Last-Modified",
    "Access-Control-Max-Age": "86400",
  };
}

export async function onRequest({ request }) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { ...corsHeaders(), Allow: "GET, HEAD, OPTIONS" },
    });
  }

  const url = new URL(request.url);
  if (!url.pathname.startsWith(PREFIX)) {
    return new Response("Not found", { status: 404, headers: corsHeaders() });
  }

  let name;
  try {
    name = decodeURIComponent(url.pathname.slice(PREFIX.length));
  } catch {
    return new Response("Invalid asset path", { status: 400, headers: corsHeaders() });
  }
  if (!name || name.includes("/") || name.includes("\\") || name.split("/").includes("..") || !ALLOWED.has(name)) {
    return new Response("Asset not found", { status: 404, headers: corsHeaders() });
  }

  const upstreamHeaders = new Headers();
  for (const header of ["Range", "If-Range", "If-None-Match", "If-Modified-Since"]) {
    const value = request.headers.get(header);
    if (value) upstreamHeaders.set(header, value);
  }

  const releaseName = name.replace(/[ ()]/g, ".");
  const upstreamUrl = RELEASE_BASE + encodeURIComponent(releaseName);
  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers: upstreamHeaders,
    redirect: "follow",
  });

  const headers = new Headers();
  for (const header of [
    "Accept-Ranges",
    "Content-Length",
    "Content-Range",
    "Content-Type",
    "ETag",
    "Last-Modified",
    "Content-Encoding",
  ]) {
    const value = upstream.headers.get(header);
    if (value) headers.set(header, value);
  }
  if (name.endsWith(".wasm")) headers.set("Content-Type", "application/wasm");
  if (name.endsWith(".webm")) headers.set("Content-Type", "video/webm");
  headers.set("Accept-Ranges", upstream.headers.get("Accept-Ranges") || "bytes");
  headers.set("Cache-Control", upstream.ok ? "public, max-age=31536000, immutable" : "no-store");
  for (const [key, value] of Object.entries(corsHeaders())) headers.set(key, value);

  return new Response(request.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}
