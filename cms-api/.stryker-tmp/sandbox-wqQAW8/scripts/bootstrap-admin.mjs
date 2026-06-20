/* global console, process */
// @ts-nocheck

import { PrismaClient } from '@prisma/client';
import { argon2id, hash } from 'argon2';
import { z } from 'zod';

const pwd = process.env.CMS_BOOTSTRAP_ADMIN_PASSWORD;
const configuration = z
  .object({
    databaseUrl: z.string().url(),
    email: z.string().email(),
    name: z.string().min(1).max(200),
    password: z
      .string()
      .min(12)
      .regex(/[A-Za-z]/u)
      .regex(/[0-9]/u)
  })
  .safeParse({
    databaseUrl: process.env.DATABASE_URL,
    email: process.env.CMS_BOOTSTRAP_ADMIN_EMAIL,
    name: process.env.CMS_BOOTSTRAP_ADMIN_NAME,
    password: pwd
  });

if (!configuration.success) {
  console.error('Bootstrap admin configuration is invalid');
  process.exit(1);
}

const prisma = new PrismaClient({ datasourceUrl: configuration.data.databaseUrl });

try {
  const existing = await prisma.user.findUnique({ where: { email: configuration.data.email } });
  if (existing !== null) {
    throw new Error('A user with the bootstrap email already exists');
  }

  const passwordHash = await hash(configuration.data.password, {
    type: argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1
  });
  await prisma.user.create({
    data: {
      email: configuration.data.email,
      name: configuration.data.name,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE'
    }
  });
  console.log(`Bootstrap admin created: ${configuration.data.email}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Bootstrap admin creation failed');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
