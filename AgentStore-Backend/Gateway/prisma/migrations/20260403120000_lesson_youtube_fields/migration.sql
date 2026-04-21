-- Remove Mux playback id; add YouTube fields (unlisted embed flow).

ALTER TABLE "Lesson" DROP COLUMN IF EXISTS "videoPlaybackId";

ALTER TABLE "Lesson" ADD COLUMN "youtubeVideoId" TEXT;
ALTER TABLE "Lesson" ADD COLUMN "youtubeUrl" TEXT;
ALTER TABLE "Lesson" ADD COLUMN "videoCompletionAtSeconds" INTEGER;
