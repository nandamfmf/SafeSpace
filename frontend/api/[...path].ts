import type { IncomingMessage, ServerResponse } from "node:http";

type ProxyRequest = IncomingMessage & { body?: unknown };

function respond(
  response: ServerResponse,
  statusCode: number,
  message: string,
) {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify({ error: message }));
}

export default async function handler(
  request: ProxyRequest,
  response: ServerResponse,
) {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    respond(response, 503, "The API server is not configured.");
    return;
  }

  const requestUrl = new URL(request.url ?? "/", "http://vercel.local");
  if (!requestUrl.pathname.startsWith("/api/")) {
    respond(response, 404, "Not found.");
    return;
  }

  const method = request.method ?? "GET";
  if (!["GET", "POST", "OPTIONS"].includes(method)) {
    respond(response, 405, "Method not allowed.");
    return;
  }
  if (method === "OPTIONS") {
    response.statusCode = 204;
    response.end();
    return;
  }

  let upstreamUrl: URL;
  try {
    const backend = new URL(backendUrl);
    if (
      backend.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(backend.hostname)
    ) {
      respond(response, 500, "BACKEND_URL must use HTTPS.");
      return;
    }
    upstreamUrl = new URL(
      `${requestUrl.pathname}${requestUrl.search}`,
      backend.origin,
    );
  } catch {
    respond(response, 500, "BACKEND_URL must be a valid absolute URL.");
    return;
  }

  const headers = new Headers();
  for (const headerName of ["accept", "content-type", "cookie"]) {
    const value = request.headers[headerName];
    if (typeof value === "string") {
      headers.set(headerName, value);
    }
  }

  let body: string | undefined;
  if (method === "POST" && request.body !== undefined) {
    body =
      typeof request.body === "string"
        ? request.body
        : JSON.stringify(request.body);
  }

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method,
      headers,
      body,
      cache: "no-store",
    });

    response.statusCode = upstreamResponse.status;
    response.setHeader(
      "Content-Type",
      upstreamResponse.headers.get("content-type") ?? "application/json",
    );
    response.setHeader("Cache-Control", "no-store");

    const setCookie = upstreamResponse.headers.get("set-cookie");
    if (setCookie) {
      response.setHeader("Set-Cookie", setCookie);
    }

    response.end(Buffer.from(await upstreamResponse.arrayBuffer()));
  } catch (error) {
    console.error("SafeSpace API proxy request failed", error);
    respond(response, 502, "The API server could not be reached.");
  }
}
