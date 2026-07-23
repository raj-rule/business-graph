import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_WEBSITE_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;

export class UnsafeWebsiteUrlError extends Error {
  constructor(message = "The website URL is not allowed") {
    super(message);
    this.name = "UnsafeWebsiteUrlError";
  }
}

function isPrivateIpv4(address: string): boolean {
  const octets = address.split(".").map(Number);
  const [a, b] = octets;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

export function isPublicIpAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return !isPrivateIpv4(address);
  if (version !== 6) return false;
  const normalised = address.toLowerCase();
  if (
    normalised === "::" ||
    normalised === "::1" ||
    normalised.startsWith("fc") ||
    normalised.startsWith("fd") ||
    /^fe[89ab]/.test(normalised) ||
    normalised.startsWith("ff")
  ) {
    return false;
  }
  const mapped = normalised.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/)?.[1];
  return mapped ? !isPrivateIpv4(mapped) : true;
}

export async function validateWebsiteUrl(
  unsafeUrl: string,
  resolveHost: typeof lookup = lookup,
): Promise<URL> {
  let url: URL;
  try {
    url = new URL(unsafeUrl);
  } catch {
    throw new UnsafeWebsiteUrlError("Enter a valid HTTPS website URL");
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    (url.port && url.port !== "443")
  ) {
    throw new UnsafeWebsiteUrlError("Only public HTTPS websites are allowed");
  }
  if (url.hostname === "localhost" || url.hostname.endsWith(".local")) {
    throw new UnsafeWebsiteUrlError();
  }
  const addresses = await resolveHost(url.hostname, { all: true });
  if (
    !addresses.length ||
    addresses.some(({ address }) => !isPublicIpAddress(address))
  ) {
    throw new UnsafeWebsiteUrlError();
  }
  url.hash = "";
  return url;
}

export type FetchedWebsite = {
  finalUrl: string;
  contentType: string;
  body: Uint8Array;
};

export async function fetchPublicWebsite(
  unsafeUrl: string,
  fetcher: typeof fetch = fetch,
): Promise<FetchedWebsite> {
  let current = await validateWebsiteUrl(unsafeUrl);
  for (let redirect = 0; redirect <= MAX_REDIRECTS; redirect += 1) {
    const response = await fetcher(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: { "User-Agent": "BusinessGraphBot/0.1" },
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || redirect === MAX_REDIRECTS) {
        throw new UnsafeWebsiteUrlError("The website redirected unsafely");
      }
      current = await validateWebsiteUrl(new URL(location, current).toString());
      continue;
    }
    if (!response.ok) throw new Error(`WEBSITE_HTTP_${response.status}`);
    const contentType =
      response.headers.get("content-type")?.split(";")[0] ?? "";
    if (!new Set(["text/html", "text/plain"]).has(contentType)) {
      throw new Error("WEBSITE_UNSUPPORTED_TYPE");
    }
    const declaredSize = Number(response.headers.get("content-length") ?? 0);
    if (declaredSize > MAX_WEBSITE_BYTES) throw new Error("WEBSITE_TOO_LARGE");
    const reader = response.body?.getReader();
    if (!reader) throw new Error("WEBSITE_EMPTY");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_WEBSITE_BYTES) throw new Error("WEBSITE_TOO_LARGE");
      chunks.push(value);
    }
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { finalUrl: current.toString(), contentType, body };
  }
  throw new Error("WEBSITE_REDIRECT_LIMIT");
}
