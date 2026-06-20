import type {
  ImageVariantProcessor,
  MediaVariantJobRepository,
  MediaVariantStorage
} from '../ports/out/media-variant-dependencies.port.js';
import type { MediaVariant } from '../ports/out/media-management-dependencies.port.js';

type Dependencies = {
  jobs: MediaVariantJobRepository;
  storage: MediaVariantStorage;
  processor: ImageVariantProcessor;
};

export class GenerateMediaVariantsUseCase {
  constructor(private readonly dependencies: Dependencies) {}

  async executeNext(): Promise<boolean> {
    const job = await this.dependencies.jobs.claimNext();
    if (job === null) return false;
    try {
      const source = await this.dependencies.storage.readObject(job.storageKey);
      const generated = await this.dependencies.processor.generate(source, job.mimeType);
      const variants: Record<string, MediaVariant> = {};
      for (const variant of generated) {
        const storageKey = `variants/${job.mediaId}/${variant.name}.webp`;
        await this.dependencies.storage.writeObject(storageKey, variant.bytes, variant.mimeType);
        variants[variant.name] = { storageKey, width: variant.width, height: variant.height };
      }
      await this.dependencies.jobs.complete(job.jobId, variants);
      return true;
    } catch (error: unknown) {
      await this.dependencies.jobs.fail(job.jobId, error instanceof Error ? error.message : 'Variant generation failed');
      return true;
    }
  }
}
