// @ts-nocheck
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('PostgreSQL persistence schema', () => {
  it('defines the persisted user identity and authentication fields', () => {
    const schemaPath = resolve(process.cwd(), 'prisma/schema.prisma');

    expect(existsSync(schemaPath)).toBe(true);
    const schema = readFileSync(schemaPath, 'utf8');
    expect(schema).toContain('provider = "postgresql"');
    expect(schema).toContain('enum UserRole');
    expect(schema).toContain('enum UserStatus');
    expect(schema).toContain('model User');
    expect(schema).toMatch(/email\s+String\s+@unique/u);
    expect(schema).toContain('passwordHash');
    expect(schema).toContain('failedLoginCount');
    expect(schema).toContain('lockedUntil');
  });

  it('commits a forward migration for the users table', () => {
    const migrationPath = resolve(
      process.cwd(),
      'prisma/migrations/20260618140000_create_users/migration.sql'
    );

    expect(existsSync(migrationPath)).toBe(true);
    const migration = readFileSync(migrationPath, 'utf8');
    expect(migration).toContain('CREATE TABLE "users"');
    expect(migration).toContain('CREATE UNIQUE INDEX "users_email_key"');
  });

  it('defines persisted refresh sessions and a forward migration', () => {
    const schema = readFileSync(resolve(process.cwd(), 'prisma/schema.prisma'), 'utf8');
    const migrationPath = resolve(
      process.cwd(),
      'prisma/migrations/20260618150000_create_refresh_tokens/migration.sql'
    );

    expect(schema).toContain('model RefreshToken');
    expect(schema).toContain('tokenHash');
    expect(schema).toContain('expiresAt');
    expect(existsSync(migrationPath)).toBe(true);
    expect(readFileSync(migrationPath, 'utf8')).toContain('CREATE TABLE "refresh_tokens"');
  });

  it('defines transactional content, initial versions, and append-only audit persistence', () => {
    const schema = readFileSync(resolve(process.cwd(), 'prisma/schema.prisma'), 'utf8');
    const migrationPath = resolve(
      process.cwd(),
      'prisma/migrations/20260618160000_create_content_versions_audit/migration.sql'
    );

    expect(schema).toContain('model Content');
    expect(schema).toContain('model ContentVersion');
    expect(schema).toContain('model AuditEvent');
    expect(schema).toContain('@@unique([type, slug])');
    expect(schema).toMatch(/revision\s+Int\s+@default\(1\)/u);
    expect(existsSync(migrationPath)).toBe(true);
    const migration = readFileSync(migrationPath, 'utf8');
    expect(migration).toContain('CREATE TABLE "content"');
    expect(migration).toContain('CREATE TABLE "content_versions"');
    expect(migration).toContain('CREATE TABLE "audit_events"');
    expect(migration).not.toMatch(/\b(?:UPDATE|DELETE FROM)\s+"audit_events"/u);
  });
});
