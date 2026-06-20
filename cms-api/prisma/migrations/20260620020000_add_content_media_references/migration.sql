ALTER TABLE "content"
  ADD COLUMN "featured_image_id" UUID,
  ADD COLUMN "social_image_id" UUID;

CREATE TABLE "content_media_refs" (
  "content_id" UUID NOT NULL,
  "media_id" UUID NOT NULL,
  CONSTRAINT "content_media_refs_pkey" PRIMARY KEY ("content_id", "media_id")
);

CREATE INDEX "content_media_refs_media_id_idx" ON "content_media_refs"("media_id");

ALTER TABLE "content"
  ADD CONSTRAINT "content_featured_image_id_fkey"
  FOREIGN KEY ("featured_image_id") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "content_social_image_id_fkey"
  FOREIGN KEY ("social_image_id") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "content_media_refs"
  ADD CONSTRAINT "content_media_refs_content_id_fkey"
  FOREIGN KEY ("content_id") REFERENCES "content"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "content_media_refs_media_id_fkey"
  FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
