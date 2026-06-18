export class InvalidRichTextBodyError extends Error {
  constructor() {
    super('Rich text body must not be empty');
    this.name = 'InvalidRichTextBodyError';
  }
}

export class RichTextBody {
  private constructor(public readonly value: string) {
    Object.freeze(this);
  }

  static create(input: string): RichTextBody {
    const normalized = input.trim();

    if (normalized.length === 0) {
      throw new InvalidRichTextBodyError();
    }

    return new RichTextBody(normalized);
  }
}
