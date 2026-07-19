import { serverEnvironment } from "@/lib/env/server";

type LogLevel = "debug" | "info" | "warn" | "error";
type LogContext = Record<string, unknown>;

const levelPriority: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const blockedKeys = new Set([
  "authorization",
  "cookie",
  "email",
  "phone",
  "token",
  "valueCiphertext",
]);

function sanitise(value: unknown): unknown {
  if (value instanceof Error) {
    return { name: value.name, message: value.message };
  }

  if (Array.isArray(value)) {
    return value.map(sanitise);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key,
        blockedKeys.has(key) ? "[REDACTED]" : sanitise(child),
      ]),
    );
  }

  return value;
}

function write(level: LogLevel, event: string, context: LogContext = {}) {
  if (levelPriority[level] < levelPriority[serverEnvironment.LOG_LEVEL]) return;

  const sanitisedContext = sanitise(context) as LogContext;

  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...sanitisedContext,
  });

  if (level === "error") console.error(entry);
  else if (level === "warn") console.warn(entry);
  else console.log(entry);
}

export const logger = {
  debug: (event: string, context?: LogContext) =>
    write("debug", event, context),
  info: (event: string, context?: LogContext) => write("info", event, context),
  warn: (event: string, context?: LogContext) => write("warn", event, context),
  error: (event: string, context?: LogContext) =>
    write("error", event, context),
};
