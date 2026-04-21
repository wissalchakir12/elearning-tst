-- Add private course image fields (R2 object key + metadata).

ALTER TABLE "Course"
  ADD COLUMN "imageStorageKey" TEXT,
  ADD COLUMN "imageMimeType" TEXT,
  ADD COLUMN "imageSizeBytes" INTEGER,
  ADD COLUMN "imageUpdatedAt" TIMESTAMP(3);

