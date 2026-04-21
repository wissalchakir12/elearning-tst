import { PrismaClient, Role } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Keep seed idempotent for testing.
  await prisma.user.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? 'admin@tp.local';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin12345';
  const learnerEmail =
    process.env.LEARNER_EMAIL?.trim().toLowerCase() ?? 'learner@tp.local';
  const learnerPassword = process.env.LEARNER_PASSWORD ?? 'learner12345';

  await prisma.user.createMany({
    data: [
      {
        email: adminEmail,
        passwordHash: await hash(adminPassword, 10),
        role: Role.ADMIN,
      },
      {
        email: learnerEmail,
        passwordHash: await hash(learnerPassword, 10),
        role: Role.LEARNER,
      },
    ],
  });

  await prisma.course.create({
    data: {
      title: 'Demo Course',
      description: 'Seeded demo course',
      modules: {
        create: [
          {
            title: 'Module 1',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Lesson 1.1',
                  order: 1,
                  quiz: {
                    create: {
                      questions: {
                        create: [
                          {
                            questionText: '2 + 2 = ? (A)3 (B)4 (C)5 (D)6',
                            correctAnswer: 'B',
                          },
                          {
                            questionText: '10 - 7 = ? (A)1 (B)2 (C)3 (D)4',
                            correctAnswer: 'C',
                          },
                        ],
                      },
                    },
                  },
                },
                { title: 'Lesson 1.2', order: 2 },
              ],
            },
          },
          {
            title: 'Module 2',
            order: 2,
            lessons: {
              create: [
                { title: 'Lesson 2.1', order: 1 },
                { title: 'Lesson 2.2', order: 2 },
              ],
            },
          },
        ],
      },
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
