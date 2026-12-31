import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;
const globalForPrisma = globalThis;

const adapter = new PrismaPg({ connectionString });
const prismaDb = globalThis.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prismaDb;
}

export { prismaDb };

const dbCheck = async() =>
{
    try 
    {
       const connect = await prismaDb.$connect();
       console.log("DB is connected successfully!!🔥");
    } 
    catch (error) 
    {
        console.log("DB is connection failed😥😥"); 
    }
}
dbCheck();


// Prisma Client is an auto-generated, type-safe database **query builder** that provides APIs to perform CRUD operations on database models using JavaScript or TypeScript.


// Now here's what happens:
// 1. index.js imports authRoutes.js.
// 2. authRoutes.js imports authController.js.
// 3. authController.js imports prisma.js.
// 4. Node.js evaluates the prisma.js module.
// 5. dbCheck() executes because it is explicitly invoked inside that module.
// ******This is called transitive module importing**********.