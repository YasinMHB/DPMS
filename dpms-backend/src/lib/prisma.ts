import { PrismaClient } from "../generated/prisma/client";
import { createDatabaseAdapter } from "../config/database";

// Lazy initialization keeps /health independent from database availability.
let client: PrismaClient | undefined;
export function getPrisma(): PrismaClient {
  return client ??= new PrismaClient({ adapter: createDatabaseAdapter() });
}
export async function disconnectDatabase(): Promise<void> {
  await client?.$disconnect();
  client = undefined;
}
