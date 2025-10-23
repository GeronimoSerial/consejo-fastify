import { PrismaClient } from "../../generated/prisma/client";

export const prisma = new PrismaClient();

process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
})

