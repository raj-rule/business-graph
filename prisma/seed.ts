import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  EvidenceSourceKind,
  EvidenceType,
  EvidenceVerificationState,
  ExtractionState,
  MalwareScanState,
  MembershipState,
  OrganisationKind,
  OrganisationRole,
  PassportPublicationState,
  PassportRevisionState,
  ProductOrServiceType,
  ProposedFieldOperation,
  ProvenanceApprovalState,
  PrismaClient,
  Visibility,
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

  if (!existingBusiness) {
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

  let waaree = await prisma.business.findUnique({
    where: { slug: "waaree-energies" },
    select: { id: true },
  });

  if (!waaree) {
    const organisation = await prisma.organisation.create({
      data: {
        legalName: "Waaree Energies Limited",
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
            legalName: "Waaree Energies Limited",
            displayName: "Waaree Energies",
            slug: "waaree-energies",
            websiteDomain: "waaree.com",
            businessType: "Listed integrated clean-energy company",
            industry: "Renewable Energy",
            city: "Mumbai",
            state: "Maharashtra",
            status: "ACTIVE",
          },
        },
      },
    });
    waaree = await prisma.business.findUniqueOrThrow({
      where: { organisationId: organisation.id },
      select: { id: true },
    });
  }

  const existingPassport = await prisma.businessPassport.findUnique({
    where: { businessId: waaree.id },
    select: { id: true },
  });

  if (!existingPassport) {
    const passport = await prisma.businessPassport.create({
      data: {
        businessId: waaree.id,
        publicationState: PassportPublicationState.PRIVATE_DRAFT,
        completenessScore: 100,
      },
    });
    const revision = await prisma.passportRevision.create({
      data: {
        passportId: passport.id,
        revisionNumber: 1,
        state: PassportRevisionState.DRAFT,
        headline:
          "Integrated clean-energy solutions from solar manufacturing to storage.",
        summary:
          "Waaree Energies is a global clean-energy company spanning solar modules, cells, EPC, inverters, battery energy storage and green hydrogen. This source-linked draft is structured for buyers, suppliers and delivery partners to understand fit, proof and current openings.",
        websiteUrl: "https://www.waaree.com",
        overviewVisibility: Visibility.PUBLIC,
        createdById: user.id,
        capabilities: {
          create: [
            {
              name: "Integrated solar manufacturing",
              description:
                "Manufactures solar cells and modules across an integrated value chain, including N-type TOPCon and other PV module technologies.",
              categories: ["Solar modules", "Solar cells", "Manufacturing"],
              industriesServed: ["Utility energy", "Commercial & industrial"],
              capacityStatement:
                "21.15 GW module capacity and 5.4 GW cell capacity",
              visibility: Visibility.PUBLIC,
            },
            {
              name: "Turnkey solar EPC",
              description:
                "Delivers utility-scale and commercial & industrial renewable-energy projects through engineering, procurement, construction and operations support.",
              categories: ["EPC", "Project delivery", "O&M"],
              industriesServed: ["Utilities", "Infrastructure", "Industry"],
              capacityStatement: "7.5 GW+ renewable EPC portfolio",
              visibility: Visibility.PUBLIC,
            },
            {
              name: "Energy storage systems",
              description:
                "Extends solar generation into utility and C&I storage applications, with an automated BESS container manufacturing facility commenced in July 2026.",
              categories: ["BESS", "Energy storage", "System integration"],
              industriesServed: ["Utilities", "Commercial & industrial"],
              capacityStatement:
                "India manufacturing facility commenced 16 July 2026",
              visibility: Visibility.PUBLIC,
            },
            {
              name: "Green hydrogen solutions",
              description:
                "Develops electrolyser and green-hydrogen solutions for industrial decarbonisation and renewable-energy transition pathways.",
              categories: [
                "Green hydrogen",
                "Electrolysers",
                "Decarbonisation",
              ],
              industriesServed: [
                "Industrial manufacturing",
                "Chemicals",
                "Energy",
              ],
              capacityStatement: "Solution line currently presented by Waaree",
              visibility: Visibility.PUBLIC,
            },
          ],
        },
        productsOrServices: {
          create: [
            {
              type: ProductOrServiceType.PRODUCT,
              name: "N-type TOPCon solar modules",
              description:
                "High-volume PV modules for utility-scale, commercial and industrial generation projects.",
              category: "Solar modules",
              visibility: Visibility.PUBLIC,
            },
            {
              type: ProductOrServiceType.PRODUCT,
              name: "Solar cells and wafers",
              description:
                "Backward-integrated solar manufacturing supporting cell and module supply at scale.",
              category: "Solar manufacturing",
              visibility: Visibility.PUBLIC,
            },
            {
              type: ProductOrServiceType.SERVICE,
              name: "Turnkey solar EPC",
              description:
                "Engineering, procurement, construction and operations support for renewable-energy assets.",
              category: "EPC",
              visibility: Visibility.PUBLIC,
            },
            {
              type: ProductOrServiceType.PRODUCT,
              name: "Battery energy storage systems",
              description:
                "Utility and C&I storage solutions supported by an automated BESS container manufacturing facility.",
              category: "Energy storage",
              visibility: Visibility.PUBLIC,
            },
          ],
        },
      },
    });

    const offer = await prisma.offer.create({
      data: {
        businessId: waaree.id,
        type: "Delivery partnership",
        description:
          "Explore qualified partnerships for C&I project delivery, storage integration and international EPC support.",
        geography: "India and selected international markets",
        status: "DRAFT",
        visibility: Visibility.PUBLIC,
      },
    });
    await prisma.passportRevisionOffer.create({
      data: { revisionId: revision.id, offerId: offer.id },
    });

    const requirement = await prisma.requirement.create({
      data: {
        businessId: waaree.id,
        type: "Capability partner",
        description:
          "Partners with delivery depth in EPC execution, balance-of-system supply, energy storage integration or clean-energy project development.",
        geography: "India, United States and 20+ country network",
        status: "DRAFT",
        visibility: Visibility.PUBLIC,
      },
    });
    await prisma.passportRevisionRequirement.create({
      data: { revisionId: revision.id, requirementId: requirement.id },
    });
    await prisma.businessPassport.update({
      where: { id: passport.id },
      data: { draftRevisionId: revision.id },
    });

    const source = await prisma.evidenceDocument.create({
      data: {
        businessId: waaree.id,
        uploadedById: user.id,
        sourceKind: EvidenceSourceKind.WEBSITE,
        sourceUrl: "https://www.waaree.com/about-us/",
        originalFilename: "waaree-about-us.html",
        mediaType: "text/html",
        size: 0,
        sha256: "0".repeat(64),
        evidenceType: EvidenceType.WEBSITE,
        isDemonstration: true,
        malwareScanState: MalwareScanState.NOT_REQUIRED,
        extractionState: ExtractionState.READY,
        verificationState: EvidenceVerificationState.SOURCE_SUPPORTED,
        extractedText:
          "Waaree Energies is a leading global energy transition company established in 1990, operating across 20+ countries with solar modules, EPC, inverters, storage and green hydrogen solutions.",
      },
    });
    await prisma.passportFieldProvenance.createMany({
      data: [
        {
          businessId: waaree.id,
          evidenceDocumentId: source.id,
          targetRevisionId: revision.id,
          targetField: "overview.summary",
          operation: ProposedFieldOperation.REPLACE,
          proposedValue:
            "Integrated clean-energy solutions from solar manufacturing to storage.",
          sourceExcerpt:
            "Waaree Energies is a leading global energy transition company operating across 20+ countries.",
          sourceLocation: "Official website · About Us",
          extractionConfidence: 0.96,
          approvalState: ProvenanceApprovalState.PROPOSED,
        },
        {
          businessId: waaree.id,
          evidenceDocumentId: source.id,
          targetRevisionId: revision.id,
          targetField: "capabilities",
          operation: ProposedFieldOperation.ADD,
          proposedValue: [
            "Solar modules",
            "EPC",
            "Energy storage",
            "Green hydrogen",
          ],
          sourceExcerpt:
            "Our integrated portfolio spans solar modules, EPC, inverters, energy storage systems, and green hydrogen.",
          sourceLocation: "Official website · About Us",
          extractionConfidence: 0.94,
          approvalState: ProvenanceApprovalState.PROPOSED,
        },
      ],
    });
    console.log("Seeded Waaree Energies source-linked draft profile");
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
