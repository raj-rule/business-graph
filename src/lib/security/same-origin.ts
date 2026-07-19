import { serverEnvironment } from "@/lib/env/server";

export class InvalidOriginError extends Error {
  constructor() {
    super("The request origin is not allowed");
    this.name = "InvalidOriginError";
  }
}

export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin) return;

  const submittedOrigin = new URL(origin).origin;
  const configuredOrigin = new URL(serverEnvironment.NEXT_PUBLIC_APP_URL)
    .origin;
  const requestOrigin = new URL(request.url).origin;
  const developmentLoopbackAlias =
    serverEnvironment.NODE_ENV !== "production" &&
    isEquivalentLoopbackOrigin(submittedOrigin, configuredOrigin);
  if (
    submittedOrigin !== configuredOrigin &&
    submittedOrigin !== requestOrigin &&
    !developmentLoopbackAlias
  ) {
    throw new InvalidOriginError();
  }
}

function isEquivalentLoopbackOrigin(left: string, right: string): boolean {
  const leftUrl = new URL(left);
  const rightUrl = new URL(right);
  const loopbackHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
  return (
    loopbackHosts.has(leftUrl.hostname) &&
    loopbackHosts.has(rightUrl.hostname) &&
    leftUrl.protocol === rightUrl.protocol &&
    leftUrl.port === rightUrl.port
  );
}
