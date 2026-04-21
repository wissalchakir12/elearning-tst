import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ProgressService } from '../progress/progress.service';

function requireNonEmptyString(value: unknown, field: string): string {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s) throw new BadRequestException(`${field} is required`);
  return s;
}

function normalizeUrl(raw: string): string {
  const url = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new BadRequestException('url must be a valid URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new BadRequestException('url must start with http:// or https://');
  }
  return parsed.toString();
}

@Injectable()
export class LessonResourceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly progressService: ProgressService,
  ) {}

  listLessonResources(lessonId: string) {
    return this.prisma.lessonResource.findMany({
      where: { lessonId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createExternalLink(lessonId: string, input: { title: unknown; url: unknown }) {
    const title = requireNonEmptyString(input.title, 'title');
    const url = normalizeUrl(requireNonEmptyString(input.url, 'url'));

    const agg = await this.prisma.lessonResource.aggregate({
      where: { lessonId },
      _max: { sortOrder: true },
    });
    const sortOrder = (agg._max.sortOrder ?? -1) + 1;

    return this.prisma.lessonResource.create({
      data: {
        id: randomUUID(),
        lessonId,
        type: 'EXTERNAL_LINK',
        title,
        url,
        openMode: 'NEW_TAB',
        sortOrder,
      },
    });
  }

  async deleteResource(lessonId: string, resourceId: string) {
    const row = await this.prisma.lessonResource.findUnique({
      where: { id: resourceId },
      select: { id: true, lessonId: true },
    });
    if (!row || row.lessonId !== lessonId) {
      throw new NotFoundException('Resource not found');
    }
    await this.prisma.lessonResource.delete({ where: { id: resourceId } });
    return { ok: true };
  }

  async trackClick(userId: string, lessonId: string, resourceId: string) {
    const res = await this.prisma.lessonResource.findUnique({
      where: { id: resourceId },
      select: { id: true, lessonId: true },
    });
    if (!res || res.lessonId !== lessonId) {
      throw new NotFoundException('Resource not found');
    }

    await this.prisma.lessonResourceClick.upsert({
      where: { userId_resourceId: { userId, resourceId } },
      update: {},
      create: {
        id: randomUUID(),
        userId,
        resourceId,
      },
    });

    await this.progressService.refreshLessonCompletion(userId, lessonId);
    return { ok: true };
  }
}

