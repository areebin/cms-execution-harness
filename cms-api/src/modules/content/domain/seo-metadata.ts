export class InvalidSeoMetadataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidSeoMetadataError';
  }
}

export type SeoMetadataInput = {
  title: string;
  description: string;
};

export class SeoMetadata {
  private constructor(
    public readonly title: string,
    public readonly description: string
  ) {
    Object.freeze(this);
  }

  static create(input: SeoMetadataInput): SeoMetadata {
    const title = input.title.trim();
    const description = input.description.trim();

    if (title.length > 70) {
      throw new InvalidSeoMetadataError('SEO title must be 70 characters or fewer');
    }

    if (description.length > 160) {
      throw new InvalidSeoMetadataError('SEO description must be 160 characters or fewer');
    }

    return new SeoMetadata(title, description);
  }
}
