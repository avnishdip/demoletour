import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const operator = await prisma.organization.upsert({
    where: { id: "org_operator_demo" },
    update: {},
    create: { id: "org_operator_demo", type: "TOUR_OPERATOR", name: "Demo Tour Operator" },
  });

  // Test operator account
  const testOperator = await prisma.organization.upsert({
    where: { id: "org_test_operator" },
    update: {},
    create: { id: "org_test_operator", type: "TOUR_OPERATOR", name: "Test Operator Account" },
  });

  const company = await prisma.organization.upsert({
    where: { id: "org_company_demo" },
    update: {},
    create: { id: "org_company_demo", type: "VEHICLE_COMPANY", name: "Demo Vehicle Company" },
  });

  await prisma.vehicle.create({
    data: {
      id: "veh_demo_1",
      companyOrgId: company.id,
      type: "VAN",
      seats: 7,
      luggageCapacity: 6,
      plateNo: "1234-AB-01",
    },
  });

  await prisma.vehicle.create({
    data: {
      id: "veh_demo_2",
      companyOrgId: company.id,
      type: "SEDAN",
      seats: 4,
      luggageCapacity: 2,
      plateNo: "5678-CD-02",
    },
  });

  console.log({ operator, testOperator, company });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

