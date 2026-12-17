import { Readable } from "node:stream";
import legacyRequestHandler from "../../../../server.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type LegacyResponse = {
  statusCode: number;
  headers: Headers;
  chunks: Buffer[];
  setHeader: (name: string, value: string | number | readonly string[]) => void;
  writeHead: (status: number, headers?: Record<string, string | number>) => LegacyResponse;
  end: (chunk?: string | Uint8Array) => void;
};

async function bridge(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD" ? Buffer.alloc(0) : Buffer.from(await request.arrayBuffer());
  const headers = Object.fromEntries(request.headers.entries());
  headers.host = url.host;

  const nodeRequest = Readable.from(body.length ? [body] : []) as Readable & {
    url: string;
    method: string;
    headers: Record<string, string>;
    socket: { remoteAddress: string };
  };
  nodeRequest.url = url.pathname + url.search;
  nodeRequest.method = method;
  nodeRequest.headers = headers;
  nodeRequest.socket = { remoteAddress: (headers["x-forwarded-for"] || "127.0.0.1").split(",")[0].trim() };

  const response: LegacyResponse = {
    statusCode: 200,
    headers: new Headers(),
    chunks: [],
    setHeader(name, value) {
      this.headers.set(name, Array.isArray(value) ? value.join(", ") : String(value));
    },
    writeHead(status, responseHeaders = {}) {
      this.statusCode = status;
      for (const [name, value] of Object.entries(responseHeaders)) this.headers.set(name, String(value));
      return this;
    },
    end(chunk) {
      if (chunk !== undefined) this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
  };

  await legacyRequestHandler(nodeRequest, response);
  return new Response(response.chunks.length ? Buffer.concat(response.chunks) : null, {
    status: response.statusCode,
    headers: response.headers
  });
}

export const GET = bridge;
export const POST = bridge;
export const PUT = bridge;
export const PATCH = bridge;
export const DELETE = bridge;
