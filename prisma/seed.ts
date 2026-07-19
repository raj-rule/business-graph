import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  MembershipState,
  OrganisationKind,
  OrganisationRole,
  PrismaClient,
} from "../src/generated/prisma/client";

config({ path: ".env.local", quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The development seed must not run in production");
  }

  const user = await prisma.user.upsert({
    where: { email: "founder@example.test" },
    update: {},
    create: {
      email: "founder@example.test",
      name: "Prototype Founder",
      emailVerifiedAt: new Date(),
    },
  });

  const existingBusiness = await prisma.business.findUnique({
    where: { slug: "northstar-industrial" },
    select: { organisationId: true },
  });

  if (existingBusiness) {
    console.log(
      `Development organisation ${existingBusiness.organisationId} is already seeded`,
    );
    return;
  }

  const organisation = await prisma.organisation.create({
    data: {
      legalName: "Northstar Industrial Systems Private Limited",
      kind: OrganisationKind.COMPANY,
      memberships: {
        create: {
          userId: user.id,
          state: MembershipState.ACTIVE,
          activatedAt: new Date(),
          roleAssignments: {
            create: { role: OrganisationRole.OWNER },
          },
        },
      },
      business: {
        create: {
          legalName: "Northstar Industrial Systems Private Limited",
          displayName: "Northstar Industrial Systems",
          slug: "northstar-industrial",
          websiteDomain: "northstar.example.test",
          businessType: "Manufacturer",
          industry: "Industrial Automation",
          city: "New Delhi",
          state: "Delhi",
        },
      },
    },
  });

  console.log(`Seeded development organisation ${organisation.id}`);
}

main().finally(async () => {
  await prisma.$disconnect();
});
