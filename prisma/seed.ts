import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Starting database seed...");

  // Remove old development data
  await prisma.savedCollege.deleteMany();
  await prisma.review.deleteMany();
  await prisma.placement.deleteMany();
  await prisma.course.deleteMany();
  await prisma.college.deleteMany();
  await prisma.user.deleteMany();

  // Create colleges
  const college1 = await prisma.college.create({
    data: {
      name: "KIET Group of Institutions",
      location: "Ghaziabad, Uttar Pradesh",
      fees: 180000,
      rating: 4.2,
      overview:
        "A private engineering institute offering undergraduate and postgraduate programs in engineering, technology and management.",
    },
  });

  const college2 = await prisma.college.create({
    data: {
      name: "Jaypee Institute of Information Technology",
      location: "Noida, Uttar Pradesh",
      fees: 350000,
      rating: 4.4,
      overview:
        "A technology-focused institute known for engineering, computer science and research programs.",
    },
  });

  const college3 = await prisma.college.create({
    data: {
      name: "Ajay Kumar Garg Engineering College",
      location: "Ghaziabad, Uttar Pradesh",
      fees: 160000,
      rating: 4.1,
      overview:
        "An engineering college offering undergraduate and postgraduate programs across several technical disciplines.",
    },
  });

  const college4 = await prisma.college.create({
    data: {
      name: "Galgotias University",
      location: "Greater Noida, Uttar Pradesh",
      fees: 220000,
      rating: 4.0,
      overview:
        "A multidisciplinary university offering engineering, management, computer science and other programs.",
    },
  });

  const college5 = await prisma.college.create({
    data: {
      name: "Amity University Noida",
      location: "Noida, Uttar Pradesh",
      fees: 320000,
      rating: 4.3,
      overview:
        "A private university offering a wide range of undergraduate and postgraduate programs.",
    },
  });

  // Courses
  await prisma.course.createMany({
    data: [
      {
        name: "B.Tech Computer Science",
        collegeId: college1.id,
      },
      {
        name: "B.Tech Information Technology",
        collegeId: college1.id,
      },
      {
        name: "B.Tech Computer Science",
        collegeId: college2.id,
      },
      {
        name: "B.Tech Electronics and Communication",
        collegeId: college2.id,
      },
      {
        name: "B.Tech Computer Science",
        collegeId: college3.id,
      },
      {
        name: "B.Tech Mechanical Engineering",
        collegeId: college3.id,
      },
      {
        name: "B.Tech Computer Science",
        collegeId: college4.id,
      },
      {
        name: "B.Tech Artificial Intelligence",
        collegeId: college4.id,
      },
      {
        name: "B.Tech Computer Science",
        collegeId: college5.id,
      },
      {
        name: "B.Tech Artificial Intelligence",
        collegeId: college5.id,
      },
    ],
  });

  // Placements
  await prisma.placement.createMany({
    data: [
      {
        year: 2025,
        averagePackage: 650000,
        highestPackage: 5000000,
        collegeId: college1.id,
      },
      {
        year: 2025,
        averagePackage: 850000,
        highestPackage: 5100000,
        collegeId: college2.id,
      },
      {
        year: 2025,
        averagePackage: 600000,
        highestPackage: 4400000,
        collegeId: college3.id,
      },
      {
        year: 2025,
        averagePackage: 650000,
        highestPackage: 4000000,
        collegeId: college4.id,
      },
      {
        year: 2025,
        averagePackage: 750000,
        highestPackage: 4500000,
        collegeId: college5.id,
      },
    ],
  });

  // Development user
  const user = await prisma.user.create({
    data: {
      name: "Demo Student",
      email: "student@example.com",
      password: "temporary-password",
    },
  });

  // Reviews
  await prisma.review.createMany({
    data: [
      {
        rating: 5,
        comment: "Good infrastructure and good opportunities for students.",
        userId: user.id,
        collegeId: college1.id,
      },
      {
        rating: 4,
        comment: "Good academic environment and faculty.",
        userId: user.id,
        collegeId: college2.id,
      },
      {
        rating: 4,
        comment: "Good option for engineering students.",
        userId: user.id,
        collegeId: college3.id,
      },
    ],
  });

  // Saved college
  await prisma.savedCollege.create({
    data: {
      userId: user.id,
      collegeId: college1.id,
    },
  });

  console.log("✅ Database seeded successfully!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });