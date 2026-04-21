-- AddColumn: sequential order for gradual course access (0 = no constraint)
ALTER TABLE "Course" ADD COLUMN "order" INTEGER NOT NULL DEFAULT 0;
