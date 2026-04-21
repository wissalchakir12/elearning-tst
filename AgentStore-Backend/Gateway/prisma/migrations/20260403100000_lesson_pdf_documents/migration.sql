-- CreateTable
CREATE TABLE "LessonPdfDocument" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "sizeBytes" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonPdfDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LessonPdfDocument_storageKey_key" ON "LessonPdfDocument"("storageKey");

-- CreateIndex
CREATE INDEX "LessonPdfDocument_lessonId_sortOrder_idx" ON "LessonPdfDocument"("lessonId", "sortOrder");

-- AddForeignKey
ALTER TABLE "LessonPdfDocument" ADD CONSTRAINT "LessonPdfDocument_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
