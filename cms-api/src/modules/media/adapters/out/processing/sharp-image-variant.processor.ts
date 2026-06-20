import sharp from 'sharp';

import type {
  GeneratedVariant,
  ImageVariantProcessor
} from '../../../application/ports/out/media-variant-dependencies.port.js';

const targets = [
  { name: 'thumbnail' as const, width: 320 },
  { name: 'medium' as const, width: 1024 }
];

export class SharpImageVariantProcessor implements ImageVariantProcessor {
  async generate(source: Uint8Array): Promise<GeneratedVariant[]> {
    return Promise.all(targets.map(async (target) => {
      const { data, info } = await sharp(source)
        .rotate()
        .resize({ width: target.width, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      return {
        name: target.name,
        bytes: data,
        width: info.width,
        height: info.height,
        mimeType: 'image/webp'
      };
    }));
  }
}
