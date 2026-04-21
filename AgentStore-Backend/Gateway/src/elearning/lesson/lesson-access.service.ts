import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CourseAccessService } from '../course/course-access.service';
import { PrismaService } from '../prisma/prisma.service';

export type LessonViewer = { id: string; role: Role };

/**
 * **Règle d'accès aux contenus de leçon** (détail JSON + presign PDF, etc.) — une seule source de vérité.
 *
 * - **Option stricte (spec produit)** : utilisateur authentifié ; la leçon doit exister.
 * - **Accès graduel** : les LEARNERs ne peuvent accéder aux leçons d'un cours que si le cours
 *   précédent (par ordre séquentiel) a été passé avec une moyenne de quiz ≥ 80 %.
 *   Un cours avec order = 0 est toujours accessible (aucune contrainte de séquençage).
 * - Les **ADMIN** peuvent toujours consulter toute leçon existante (back-office / prévisualisation).
 */
@Injectable()
export class LessonAccessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly courseAccessService: CourseAccessService,
  ) {}

  async assertCanViewLesson(
    user: LessonViewer,
    lessonId: string,
  ): Promise<void> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        module: { select: { courseId: true } },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    if (user.role === Role.ADMIN) {
      return;
    }

    const accessResult = await this.courseAccessService.isCourseAccessibleForUser(
      user.id,
      lesson.module.courseId,
    );

    if (!accessResult.accessible) {
      const pct = Math.round(accessResult.blockedByCourse.avgQuizScore * 100);
      throw new ForbiddenException(
        `Complete "${accessResult.blockedByCourse.title}" with at least 80% quiz average to unlock this course. Your current average: ${pct}%.`,
      );
    }
  }
}
