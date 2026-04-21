-- CreateTable
CREATE TABLE "CourseBookmark" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CourseBookmark_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CourseBookmark_userId_courseId_key" ON "CourseBookmark"("userId", "courseId");

-- CreateIndex
CREATE INDEX "CourseBookmark_userId_idx" ON "CourseBookmark"("userId");

-- CreateIndex
CREATE INDEX "CourseBookmark_courseId_idx" ON "CourseBookmark"("courseId");

-- AddForeignKey
ALTER TABLE "CourseBookmark" ADD CONSTRAINT "CourseBookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CourseBookmark" ADD CONSTRAINT "CourseBookmark_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

