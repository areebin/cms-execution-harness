import type { GetPublicMedia, PublicMedia } from '../ports/in/get-public-media.port.js';
import type {
  MediaDeliverySigner,
  PublicMediaRepository
} from '../ports/out/media-delivery-dependencies.port.js';

export class PublicMediaNotFoundError extends Error {}

export class GetPublicMediaUseCase implements GetPublicMedia {
  constructor(private readonly dependencies: {
    repository: PublicMediaRepository;
    signer: MediaDeliverySigner;
  }) {}

  async execute(command: { mediaId: string }): Promise<PublicMedia> {
    const media = await this.dependencies.repository.findById(command.mediaId);
    if (media === null) throw new PublicMediaNotFoundError();
    const variantEntries = await Promise.all(Object.entries(media.variants).map(async ([name, variant]) => [
      name,
      { url: await this.dependencies.signer.sign(variant.storageKey), width: variant.width, height: variant.height }
    ] as const));
    return {
      id: media.id,
      filename: media.filename,
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
      ...(media.width === undefined ? {} : { width: media.width }),
      ...(media.height === undefined ? {} : { height: media.height }),
      altText: media.altText,
      caption: media.caption,
      url: await this.dependencies.signer.sign(media.storageKey),
      variants: Object.fromEntries(variantEntries)
    };
  }
}
