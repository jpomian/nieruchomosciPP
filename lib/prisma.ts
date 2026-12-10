import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  // Fail fast (5s) instead of hanging until the proxy returns a 504.
  connectionTimeoutMillis: 5000,
});
const prisma = new PrismaClient({ adapter });

export { prisma };