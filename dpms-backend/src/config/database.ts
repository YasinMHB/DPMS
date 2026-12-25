import { PrismaPg } from "@prisma/adapter-pg";
import { databaseUrl } from "./env";

export const createDatabaseAdapter = () => new PrismaPg({ connectionString: databaseUrl() });
