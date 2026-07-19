import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { serverEnvironment } from "@/lib/env/server";

const globalDatabase = globalThis as unknown as {
  prisma?: PrismaClient;
};

export function getPrisma(): PrismaClient {
  if (!globalDatabase.prisma) {
    const adapter = new PrismaPg({
      connectionString: serverEnvironment.DATABASE_URL,
    });

    globalDatabase.prisma = new PrismaClient({
      adapter,
      log:
        serverEnvironment.NODE_ENV === "development"
          ? ["warn", "error"]
          : ["error"],
    });
  }

  return globalDatabase.prisma;
}

export async function checkDatabaseConnection(): Promise<void> {
  await getPrisma().$queryRaw`SELECT 1`;
}
