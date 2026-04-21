import DataLoader = require('dataloader');
import type { PrismaService } from '../prisma/prisma.service';

export type GraphqlLoaders = {
  quizByLessonId: DataLoader<string, unknown>;
};

export function createGraphqlLoaders(prisma: PrismaService): GraphqlLoaders {
  return {
    quizByLessonId: new DataLoader(async (lessonIds: readonly string[]) => {
      const rows = await prisma.quiz.findMany({
        where: { lessonId: { in: [...lessonIds] } },
        include: { questions: true },
      });
      const byLesson = new Map(rows.map((q) => [q.lessonId, q]));
      return lessonIds.map((id) => byLesson.get(id) ?? null);
    }),
  };
}
