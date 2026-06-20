CREATE TABLE "pending_media_uploads" (
    "upload_id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "uploaded_by" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pending_media_uploads_pkey" PRIMARY KEY ("upload_id")
);

CREATE TABLE "media" (
    "id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "alt_text" VARCHAR(500) NOT NULL DEFAULT '',
    "caption" TEXT NOT NULL DEFAULT '',
    "variants" JSONB NOT NULL DEFAULT '{}',
    "uploaded_by" UUID NOT NULL,
    "uploaded_at" TIMESTAMPTZ(3) NOT NULL,
    "deleted_at" TIMESTAMPTZ(3),
    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "pending_media_uploads_storage_key_key" ON "pending_media_uploads"("storage_key");
CREATE INDEX "pending_media_uploads_uploaded_by_idx" ON "pending_media_uploads"("uploaded_by");
CREATE INDEX "pending_media_uploads_expires_at_idx" ON "pending_media_uploads"("expires_at");
CREATE UNIQUE INDEX "media_storage_key_key" ON "media"("storage_key");
CREATE INDEX "media_uploaded_by_uploaded_at_idx" ON "media"("uploaded_by", "uploaded_at");
CREATE INDEX "media_filename_idx" ON "media"("filename");

ALTER TABLE "pending_media_uploads" ADD CONSTRAINT "pending_media_uploads_uploaded_by_fkey"
FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "media" ADD CONSTRAINT "media_uploaded_by_fkey"
FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
