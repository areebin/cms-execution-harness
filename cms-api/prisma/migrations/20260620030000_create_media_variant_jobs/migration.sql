CREATE TYPE "MediaVariantJobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

CREATE TABLE "media_variant_jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "media_id" UUID NOT NULL,
  "status" "MediaVariantJobStatus" NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "last_error" TEXT,
  "started_at" TIMESTAMPTZ(3),
  "completed_at" TIMESTAMPTZ(3),
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "media_variant_jobs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "media_variant_jobs_status_created_at_idx"
  ON "media_variant_jobs"("status", "created_at");

ALTER TABLE "media_variant_jobs"
  ADD CONSTRAINT "media_variant_jobs_media_id_fkey"
  FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
