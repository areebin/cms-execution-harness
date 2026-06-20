import { S3Client } from '@aws-sdk/client-s3';
import { PrismaClient } from '@prisma/client';

import { PrismaMediaVariantJobRepository } from './modules/media/adapters/out/persistence/prisma-media-variant-job.repository.js';
import { SharpImageVariantProcessor } from './modules/media/adapters/out/processing/sharp-image-variant.processor.js';
import { S3ObjectStorage } from './modules/media/adapters/out/storage/s3-object-storage.js';
import { GenerateMediaVariantsUseCase } from './modules/media/application/use-cases/generate-media-variants.use-case.js';
import { parseRuntimeConfig } from './composition/runtime-config.js';

const config = parseRuntimeConfig(process.env);
const prisma = new PrismaClient({ datasourceUrl: config.databaseUrl });
const s3 = new S3Client({
  endpoint: config.objectStorage.endpoint,
  region: config.objectStorage.region,
  forcePathStyle: config.objectStorage.forcePathStyle,
  credentials: {
    accessKeyId: config.objectStorage.accessKey,
    secretAccessKey: config.objectStorage.secretKey
  }
});
const storage = new S3ObjectStorage(
  s3,
  config.objectStorage.bucket,
  () => Promise.reject(new Error('Upload signing is unavailable in the worker')),
  () => new Date()
);
const jobs = new PrismaMediaVariantJobRepository({
  mediaVariantJob: {
    findFirst: (query) => prisma.mediaVariantJob.findFirst(query),
    updateMany: (query) => prisma.mediaVariantJob.updateMany(query),
    update: (query) => prisma.mediaVariantJob.update(query)
  },
  $transaction: (work) => prisma.$transaction(async (transaction) => work({
    media: { update: (query) => transaction.media.update(query) },
    mediaVariantJob: { update: (query) => transaction.mediaVariantJob.update(query) }
  }))
});
const generateVariants = new GenerateMediaVariantsUseCase({
  jobs,
  storage,
  processor: new SharpImageVariantProcessor()
});

let running = true;
const stop = (): void => { running = false; };
process.once('SIGINT', stop);
process.once('SIGTERM', stop);

try {
  while (running) {
    const handled = await generateVariants.executeNext();
    if (!handled) await delay(1000);
  }
} finally {
  await prisma.$disconnect();
  s3.destroy();
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
