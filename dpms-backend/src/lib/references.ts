import type { Prisma } from "../generated/prisma/client";

/** Call inside the SAME transaction that inserts the referenced business record. */
export async function nextReference(tx: Prisma.TransactionClient, prefix: string, year = new Date().getUTCFullYear()): Promise<string> {
  if (!/^[A-Z][A-Z-]{1,19}$/.test(prefix) || !Number.isInteger(year) || year < 2000 || year > 9999) {
    throw new Error("Invalid reference prefix or year");
  }
  // PostgreSQL upsert serializes concurrent updates to the same prefix/year row.
  const row = await tx.referenceCounter.upsert({
    where: { prefix_year: { prefix, year } },
    create: { prefix, year, value: 1 },
    update: { value: { increment: 1 } },
  });
  return `${prefix}-${year}-${String(row.value).padStart(4, "0")}`;
}
