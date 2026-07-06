import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/client.js";

const connectionString =
  process.env.DATABASE_URL ||
  "postgresql://postgres:password@127.0.0.1:5432/cparena?schema=public";

console.log("[db] Database URL configured:", Boolean(connectionString));

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

try {
    await prisma.$connect();
    console.log("[db] Connected to PostgreSQL successfully");
} catch (err) {
    console.error("[db] Failed to connect:", err);
}

export default prisma;