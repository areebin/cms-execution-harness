// @ts-nocheck
import { describe, expect, it } from 'vitest';

import { Email } from '../../../src/modules/auth/domain/email.js';

describe('Email', () => {
  it('normalizes valid email addresses', () => {
    const email = Email.create('  Editor@Example.COM  ');

    expect(email.value).toBe('editor@example.com');
  });

  it('rejects invalid email addresses', () => {
    expect(() => Email.create('not-an-email')).toThrow('Invalid email address');
  });
});
