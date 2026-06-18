export class InvalidSlugError extends Error {
  constructor(value: string) {
    super(`Invalid slug: ${value}`);
    this.name = 'InvalidSlugError';
  }
}

export class Slug {
  private constructor(public readonly value: string) {
    Object.freeze(this);
  }

  static create(input: string): Slug {
    const normalized = input.trim().toLowerCase().replace(/\s+/g, '-');

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(normalized)) {
      throw new InvalidSlugError(input);
    }

    return new Slug(normalized);
  }
}
