const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("39dn__dindun37", 12);

  await prisma.user.upsert({
    where: { username: "varialbe" },
    update: { password_hash: passwordHash },
    create: {
      username: "varialbe",
      password_hash: passwordHash
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
