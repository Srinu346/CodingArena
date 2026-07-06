import { prisma } from "@repo/db";

try {
    await prisma.$connect();
    console.log("✅ Connected to PostgreSQL");
} catch (err) {
    console.error("❌ Connection failed");
    console.error(err);
}